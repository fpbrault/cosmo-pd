import AVFoundation
import AudioToolbox
import Foundation

typealias Instrument = CosmoPD101AUv3Ext_macOSExtensionAudioUnit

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
