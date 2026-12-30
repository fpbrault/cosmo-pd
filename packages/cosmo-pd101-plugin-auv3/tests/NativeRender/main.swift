import AVFoundation
import AudioToolbox
import CosmoPd101AUv3Support
import Foundation

typealias Instrument = CosmoPD101AUv3Ext_macOSExtensionAudioUnit

// Check the tree before a factory preset or document overrides its initial values.
let tree = makeCosmoParameterTree()
precondition(tree.allParameters.count == cosmoParameterSpecs.count)
for spec in cosmoParameterSpecs {
    let parameter = tree.parameter(withAddress: spec.id)!
    precondition(parameter.identifier == spec.key && parameter.value == spec.defaultValue)
    precondition(parameter.minValue == spec.min && parameter.maxValue == spec.max)
    precondition(parameter.flags.contains(.flag_CanRamp) == spec.flags.contains(.flag_CanRamp))
}

func makeUnit() throws -> Instrument {
    try Instrument(componentDescription: AudioComponentDescription(
        componentType: kAudioUnitType_MusicDevice, componentSubType: 0x43706433,
        componentManufacturer: 0x50757241, componentFlags: 0, componentFlagsMask: 0))
}

func render(_ unit: Instrument, start: Int, frames: Int, events: [AURenderEvent]) -> [Float] {
    let buffer = AVAudioPCMBuffer(pcmFormat: unit.outputBusses[0].format, frameCapacity: UInt32(frames))!
    buffer.frameLength = UInt32(frames)
    var stamp = AudioTimeStamp()
    stamp.mSampleTime = Double(start)
    stamp.mFlags = .sampleTimeValid
    var flags: AudioUnitRenderActionFlags = []
    var list = events
    let result = list.withUnsafeMutableBufferPointer { storage in
        for i in storage.indices {
            storage[i].head.next = i + 1 < storage.count ? storage.baseAddress! + i + 1 : nil
        }
        return unit.internalRenderBlock(&flags, &stamp, UInt32(frames), 0,
            buffer.mutableAudioBufferList, storage.isEmpty ? nil : storage.baseAddress, nil)
    }
    precondition(result == noErr)
    return Array(UnsafeBufferPointer(start: buffer.floatChannelData![0], count: frames))
}

func sequence(block: Int, offline: Bool) throws -> [Float] {
    let unit = try makeUnit()
    unit.isRenderingOffline = offline
    try unit.allocateRenderResources()
    defer { unit.deallocateRenderResources() }
    let origin = 123456
    var events: [AURenderEvent] = []
    for (offset, status) in [(37, 0x90), (93, 0x80)] {
        var event = AURenderEvent()
        event.MIDI.eventType = .MIDI
        event.MIDI.eventSampleTime = Int64(origin + offset)
        event.MIDI.length = 3
        event.MIDI.data = (UInt8(status), 60, 120)
        events.append(event)
    }
    for (offset, duration, value) in [(0, 0, 0.8), (56, 111, 0.25)] {
        var event = AURenderEvent()
        event.parameter.eventType = duration == 0 ? .parameter : .parameterRamp
        event.parameter.parameterAddress = 1
        event.parameter.eventSampleTime = Int64(origin + offset)
        event.parameter.value = Float(value)
        event.parameter.rampDurationSampleFrames = UInt32(duration)
        events.append(event)
    }
    events.sort { $0.head.eventSampleTime < $1.head.eventSampleTime }
    var samples: [Float] = []
    for start in stride(from: origin, to: origin + 512, by: block) {
        let slice = events.filter { (start..<(start + block)).contains(Int($0.head.eventSampleTime)) }
        samples += render(unit, start: start, frames: block, events: slice)
    }
    let params = try JSONSerialization.jsonObject(with: Data(unit.paramsJson()!.utf8)) as! [String: Any]
    precondition(params["volume"] as? Double == 0.25)
    return samples
}

let reference = try sequence(block: 512, offline: false)
precondition(reference[..<37].allSatisfy { $0 == 0 })
precondition(reference[37..<93].contains { $0 != 0 })
for size in [16, 64, 128, 512] {
    let offline = try sequence(block: size, offline: true)
    let error = zip(reference, offline).map { abs($0 - $1) }.max()!
    print("Offline block", size, "maximum difference", error)
    precondition(error < 0.000001)
}

// Exercise the actual AUHost blocks and the same snapshot read by the editor.
final class Host: @unchecked Sendable {
    var tempo = 90.0
    var beat = 8.25
    var moving = true
    var available = true
}
let host = Host()
let unit = try makeUnit()
unit.musicalContextBlock = { tempo, numerator, denominator, beats, _, downbeat in
    tempo?.pointee = host.tempo
    numerator?.pointee = 3
    denominator?.pointee = 4
    beats?.pointee = host.beat
    downbeat?.pointee = 6
    return host.available
}
unit.transportStateBlock = { flags, samples, start, end in
    flags?.pointee = host.moving ? [.moving, .cycling, .recording] : []
    samples?.pointee = 48000
    start?.pointee = 6
    end?.pointee = 9
    return host.available
}
try unit.allocateRenderResources()
var patch = try JSONSerialization.jsonObject(with: Data(unit.paramsJson()!.utf8)) as! [String: Any]
patch["tempoBpm"] = 111
let json = String(decoding: try JSONSerialization.data(withJSONObject: patch), as: UTF8.self)
precondition(unit.setParamsJson(json, isRaw: true))
for (index, beat) in [8.25, 6.0, 37.5].enumerated() {
    host.beat = beat
    host.tempo = index == 0 ? 90 : 147
    _ = render(unit, start: index * 64, frames: 64, events: [])
    let info = unit.transportInfo()
    precondition(info["tempo"] as? Double == host.tempo)
    precondition(info["positionBeats"] as? Double == beat)
    precondition(info["timeSigNum"] as? Int == 3)
    precondition(info["recording"] as? Bool == true)
    precondition(info["loopActive"] as? Bool == true)
    precondition(info["loopStartBeats"] as? Double == 6)
    precondition(info["positionSeconds"] as? Double == 48000 / unit.outputBusses[0].format.sampleRate)
}
host.moving = false
_ = render(unit, start: 192, frames: 64, events: [])
precondition(unit.transportInfo()["playing"] as? Bool == false)
host.available = false
_ = render(unit, start: 256, frames: 64, events: [])
precondition(unit.transportInfo()["tempo"] as? Double == 111)
precondition(unit.transportInfo()["loopActive"] as? Bool == false)
unit.deallocateRenderResources()
print("Host tempo, meter, loop, seek, stop and manual fallback passed")

func checkMacros() throws {
    let unit = try makeUnit()
    precondition(!unit.setMacro(["index": 0, "value": 1]))
    try unit.allocateRenderResources()
    defer { unit.deallocateRenderResources() }
    for invalid: [String: Any] in [[:], ["index": true, "value": 1], ["index": 0.5, "value": 0],
        ["index": 4, "value": 1], ["index": 0, "value": -1], ["index": 1, "value": Double.nan]] {
        precondition(!unit.setMacro(invalid))
    }
    for i in 0..<4 {
        precondition(unit.setMacro(["index": i, "value": Double(i + 1) / 4]))
    }
    _ = render(unit, start: 0, frames: 128, events: [])
    let sources = try JSONSerialization.jsonObject(with: Data(unit.runtimeModSourcesJson()!.utf8)) as! [String: Any]
    for i in 0..<4 {
        let expected = Float(i + 1) / 4
        precondition(sources["macro\(i + 1)"] as? Float == expected)
        precondition(unit.parameterTree?.parameter(withAddress: UInt64(i + 27))?.value == expected)
    }
}
try checkMacros()

func checkHostAutomationLanes() throws {
    let unit = try makeUnit()
    try unit.allocateRenderResources()
    defer { unit.deallocateRenderResources() }
    var expected = [AUParameterAddress: AUValue]()
    for (index, spec) in cosmoParameterSpecs.enumerated() {
        let parameter = unit.parameterTree!.parameter(withAddress: spec.id)!
        let target = parameter.value == spec.max ? spec.min : spec.max
        let start = index * 64
        var event = AURenderEvent()
        event.parameter.eventType = .parameter
        event.parameter.eventSampleTime = Int64(start)
        event.parameter.parameterAddress = spec.id
        event.parameter.value = target
        _ = render(unit, start: start, frames: 64, events: [event])
        expected[spec.id] = target
    }

    // Replay the captured document in a different instance to exercise persisted addresses.
    let restored = try makeUnit()
    restored.fullStateForDocument = unit.fullStateForDocument
    try restored.allocateRenderResources()
    defer { restored.deallocateRenderResources() }
    for spec in cosmoParameterSpecs {
        let parameter = restored.parameterTree!.parameter(withAddress: spec.id)!
        precondition(parameter.value == expected[spec.id], "Automation did not restore \(spec.key)")
    }
}
try checkHostAutomationLanes()

func checkEditorMerge() throws {
    let unit = try makeUnit()
    try unit.allocateRenderResources()
    defer { unit.deallocateRenderResources() }
    let baseline = unit.paramsJson()!
    let revision = unit.paramsVersion
    var event = AURenderEvent()
    event.parameter.eventType = .parameter
    event.parameter.parameterAddress = 1
    event.parameter.value = 0.3125
    _ = render(unit, start: 0, frames: 64, events: [event])
    precondition(unit.paramsVersion > revision)
    var edit = try JSONSerialization.jsonObject(with: Data(baseline.utf8)) as! [String: Any]
    edit["macro2"] = 0.75
    let json = String(decoding: try JSONSerialization.data(withJSONObject: edit), as: UTF8.self)
    precondition(unit.setParamsJson(json, editorBaseline: baseline))
    _ = render(unit, start: 64, frames: 64, events: [])
    let restored = try makeUnit()
    restored.fullStateForDocument = unit.fullStateForDocument
    try restored.allocateRenderResources()
    defer { restored.deallocateRenderResources() }
    let state = try JSONSerialization.jsonObject(with: Data(restored.paramsJson()!.utf8)) as! [String: Any]
    precondition(state["volume"] as? Float == 0.3125 && state["macro2"] as? Float == 0.75)
}
try checkEditorMerge()

func checkMidiLearn() throws {
    let unit = try makeUnit()
    try unit.allocateRenderResources()
    defer { unit.deallocateRenderResources() }
    func cc(_ target: Instrument, _ channel: UInt8, _ number: UInt8, _ value: UInt8) throws -> Float {
        var event = AURenderEvent()
        event.MIDI.eventType = .MIDI
        event.MIDI.eventSampleTime = 13
        event.MIDI.length = 3
        event.MIDI.data = (0xb0 | channel, number, value)
        _ = render(target, start: 0, frames: 64, events: [event])
        let sources = try JSONSerialization.jsonObject(with: Data(target.runtimeModSourcesJson()!.utf8)) as! [String: Any]
        return sources["macro3"] as! Float
    }
    precondition(!unit.armMidiLearn("unknown"))
    precondition(unit.armMidiLearn("macro3"))
    let first = try cc(unit, 3, 71, 127)
    precondition(first == 1 && unit.collectMidiBindings() == nil)
    let other = try cc(unit, 2, 71, 0)
    precondition(other == 1)
    let restored = try makeUnit()
    restored.fullStateForDocument = unit.fullStateForDocument
    try restored.allocateRenderResources()
    defer { restored.deallocateRenderResources() }
    let afterRestore = try cc(restored, 3, 71, 0)
    precondition(afterRestore == 0)
    precondition(restored.armMidiLearn("macro3"))
    let rebound = try cc(restored, 1, 22, 127)
    let stale = try cc(restored, 3, 71, 0)
    precondition(rebound == 1 && stale == 1)
    precondition(restored.installMidiBindings([]))
    let removed = try cc(restored, 1, 22, 0)
    precondition(removed == 1 && restored.instrumentSession.midiBindings.isEmpty)

    // Unopened sibling instance saving or deallocating must never overwrite a newer global binding.
    let instanceA = try makeUnit()
    let instanceB = try makeUnit()
    try instanceA.allocateRenderResources()
    try instanceB.allocateRenderResources()
    defer { instanceA.deallocateRenderResources() }
    precondition(instanceA.armMidiLearn("macro3"))
    _ = try cc(instanceA, 4, 74, 127)
    precondition(instanceA.collectMidiBindings() == nil)
    _ = instanceB.fullStateForDocument
    instanceB.deallocateRenderResources()
    let persistedAfterBUnload = GlobalSettingsStore.shared.loadMidiBindings()
    precondition(
        persistedAfterBUnload.contains {
            $0["paramKey"] as? String == "macro3"
                && $0["channel"] as? Int == 4
                && $0["cc"] as? Int == 74
        },
        "Unopened instance B overwrote global MIDI Learn bindings"
    )
    GlobalSettingsStore.shared.saveMidiBindings(GlobalSettingsStore.defaultMidiBindings)
    print("MIDI learn, channel isolation, document restore, rebind and removal passed")
}
try checkMidiLearn()
