import CosmoPd101AUv3Support
import AudioToolbox
import AVFoundation
import CoreAudioKit
import Foundation
import notify
import os

private let czAULog = OSLog(subsystem: "com.cosmo.pd101.auv3", category: "CzAU")

public final class CosmoPD101AUv3Ext_macOSExtensionAudioUnit: AUAudioUnit, @unchecked Sendable {
	static let maxSupportedFrameCount = 4096
	static let standaloneHostPresentationStateKey = "CosmoStandaloneHostPresentation"

	let libraryRoot: String?
	let instrumentSession = InstrumentSession()
	var documentRestored: (() -> Void)?
	private let outputBus: AUAudioUnitBus
	private var outputBusArrayStorage: AUAudioUnitBusArray!
	private var inputBusArrayStorage: AUAudioUnitBusArray!
	private let engineLock = NSLock()
	private var engine: CosmoPd101FfiEngineRef?
	private var maxFrames: Int = 4096
	private var midiChannel: Int = 0
	private var installedMidiBindings: [String: Int32] = [:]
	private var globalSettingsToken: Int32 = -1
	private var midiLearnToken: Int32 = -1
	private var clock = HostClock()
	private let transportLock = NSLock()
	private var lastTransport = HostTransport()

	func transportInfo() -> [String: Any] {
		let snapshot = transportLock.withLock { lastTransport }
		return snapshot.payload
	}
	private var parameterObserverToken: AUParameterObserverToken?
	/// Full-state JSON buffered when `fullStateForDocument` is set before `allocateRenderResources`.
	private var pendingParamsJson: String?
	private var pendingFactoryPresetIndex: Int?
	private var selectedFactoryPreset: AUAudioUnitPreset?
	private var savedStateJson: String?
	private(set) var isStandaloneHostPresentation = false
	private lazy var availableFactoryPresets: [AUAudioUnitPreset] = buildFactoryPresets()
	/// Called on the main thread when engine state changes from the native side (preset load, state restore).
	/// The ViewController sets this to push params and optional preset metadata to the WebView.
	var paramsChangedHandler: ((String, String?) -> Void)?

	public override var parameterTree: AUParameterTree? {
		get { internalParameterTree }
		set { internalParameterTree = newValue }
	}

	private var internalParameterTree: AUParameterTree?

	public override var outputBusses: AUAudioUnitBusArray { outputBusArrayStorage }
	public override var inputBusses: AUAudioUnitBusArray { inputBusArrayStorage }

	public override var supportsUserPresets: Bool { true }
	public override var factoryPresets: [AUAudioUnitPreset]? { availableFactoryPresets }

	public override func supportedViewConfigurations(_ availableViewConfigurations: [AUAudioUnitViewConfiguration]) -> IndexSet {
		if availableViewConfigurations.isEmpty {
			os_log(.error, log: czAULog, "[CzAU] supportedViewConfigurations: no host configurations provided")
			return IndexSet()
		}

		for config in availableViewConfigurations {
		os_log(.default, log: czAULog, "[CzAU] host view config: %.0fx%.0f hostHasController=%@", config.width, config.height, config.hostHasController ? "yes" : "no")
		}

		// Accept all host-proposed configurations; the view controller handles responsive layout.
		return IndexSet(integersIn: availableViewConfigurations.indices)
	}

	public override func select(_ viewConfiguration: AUAudioUnitViewConfiguration) {
		super.select(viewConfiguration)
		os_log(.default, log: czAULog, "[CzAU] selected view config: %.0fx%.0f hostHasController=%@", viewConfiguration.width, viewConfiguration.height, viewConfiguration.hostHasController ? "yes" : "no")
	}

	public override var currentPreset: AUAudioUnitPreset? {
		get { selectedFactoryPreset ?? super.currentPreset }
		set {
			guard let preset = newValue else {
				selectedFactoryPreset = nil
				super.currentPreset = nil
				return
			}

			if preset.number >= 0 {
				let index = Int(preset.number)
				let normalized = availableFactoryPresets.first(where: { $0.number == preset.number }) ?? preset
				selectedFactoryPreset = normalized
				super.currentPreset = normalized
				if hasAllocatedEngine {
					if !applyFactoryPreset(index: index) {
						os_log(.error, log: czAULog, "[CzAU] currentPreset set failed: index=%d", index)
					}
				} else {
					pendingParamsJson = nil
					savedStateJson = nil
					pendingFactoryPresetIndex = index
					os_log(.default, log: czAULog, "[CzAU] currentPreset deferred: engine nil index=%d", index)
				}
				return
			}

			selectedFactoryPreset = nil
			super.currentPreset = preset
		}
	}

	public override var fullStateForDocument: [String: Any]? {
		get {
			var state = super.fullStateForDocument ?? [:]
			if isStandaloneHostPresentation {
				state[Self.standaloneHostPresentationStateKey] = true
			}
			if let json = paramsJson() ?? savedStateJson {
				state["CzParamsJson"] = json
			}
			_ = collectMidiBindings()
			state[InstrumentSession.documentKey] = instrumentSession.documentData()
			return state
		}
		set {
			super.fullStateForDocument = newValue
			isStandaloneHostPresentation =
				newValue?[Self.standaloneHostPresentationStateKey] as? Bool ?? false
			if isStandaloneHostPresentation {
				let defaults = UserDefaults(suiteName: GlobalSettingsStore.appGroupId) ?? .standard
				let storedChannel = defaults.object(forKey: "com.cosmo.pd101.standalone.midiChannel") as? Int ?? 0
				setMidiChannel(storedChannel)
			} else {
				setMidiChannel(0)
			}
			if let json = newValue?["CzParamsJson"] as? String {
				pendingFactoryPresetIndex = nil
				currentPreset = nil
				instrumentSession.restore(newValue?[InstrumentSession.documentKey] as? Data)
				installMidiBindings(GlobalSettingsStore.shared.loadMidiBindings(), persist: false)
				defer { documentRestored?() }
				if hasAllocatedEngine {
					os_log(.default, log: czAULog, "[CzAU] fullStateForDocument set: applying json len=%d", json.count)
					_ = setParamsJson(json, notifyWebView: true, isRaw: true, cutVoices: true)
				} else {
					os_log(.default, log: czAULog, "[CzAU] fullStateForDocument set: engine nil, buffering len=%d", json.count)
					pendingParamsJson = json
					savedStateJson = json
				}
			}
		}
	}

	public override init(componentDescription: AudioComponentDescription, options: AudioComponentInstantiationOptions = []) throws {
		let groupId = "group.dev.purraudio.cosmo-pd101"
		let containerLookupStart = CFAbsoluteTimeGetCurrent()
		os_log(.default, log: czAULog, "[CzAU] resolving app group container: %@", groupId)
		if let containerURL = FileManager.default.containerURL(
			forSecurityApplicationGroupIdentifier: groupId
		) {
			let elapsedMs = (CFAbsoluteTimeGetCurrent() - containerLookupStart) * 1000
			os_log(.default, log: czAULog, "[CzAU] app group container resolved in %.1f ms: %@", elapsedMs, containerURL.path)
			libraryRoot = containerURL.path
		} else {
			let elapsedMs = (CFAbsoluteTimeGetCurrent() - containerLookupStart) * 1000
			libraryRoot = nil
			os_log(.error, log: czAULog, "[CzAU] app group container unavailable after %.1f ms: %@", elapsedMs, groupId)
		}

		let defaultSampleRate: Double = 48_000
		let format = AVAudioFormat(standardFormatWithSampleRate: defaultSampleRate, channels: 2)!
		outputBus = try AUAudioUnitBus(format: format)
		try super.init(componentDescription: componentDescription, options: options)
		maximumFramesToRender = AUAudioFrameCount(Self.maxSupportedFrameCount)
		outputBusArrayStorage = AUAudioUnitBusArray(audioUnit: self, busType: .output, busses: [outputBus])
		inputBusArrayStorage = AUAudioUnitBusArray(audioUnit: self, busType: .input, busses: [])

		internalParameterTree = makeCosmoParameterTree()
		parameterObserverToken = internalParameterTree?.token(byAddingParameterObserver: { [weak self] address, value in
			self?.setParameter(address: address, value: value)
		})

		notify_register_dispatch(
			GlobalSettingsStore.globalSettingsNotification,
			&globalSettingsToken,
			.main
		) { [weak self] _ in
			self?.setGlobalVelocityCurve(GlobalSettingsStore.shared.loadVelocityCurve())
		}
		notify_register_dispatch(
			GlobalSettingsStore.midiLearnNotification,
			&midiLearnToken,
			.main
		) { [weak self] _ in
			_ = self?.installMidiBindings(GlobalSettingsStore.shared.loadMidiBindings(), persist: false)
		}
	}

	deinit {
		if globalSettingsToken >= 0 { notify_cancel(globalSettingsToken) }
		if midiLearnToken >= 0 { notify_cancel(midiLearnToken) }
		if let token = parameterObserverToken {
			internalParameterTree?.removeParameterObserver(token)
		}
		let engineToDestroy = withEngineLock {
			let engineToDestroy = engine
			engine = nil
			return engineToDestroy
		}
		cosmo_pd101_ffi_engine_destroy(engineToDestroy)
	}

	public override func allocateRenderResources() throws {
		try super.allocateRenderResources()
		maxFrames = max(Int(maximumFramesToRender), Self.maxSupportedFrameCount)
		let sampleRate = Float(outputBus.format.sampleRate)
		let createdEngine = cosmo_pd101_ffi_engine_create(sampleRate, maxFrames)
		guard createdEngine != nil else {
			throw NSError(domain: NSOSStatusErrorDomain, code: Int(kAudioUnitErr_FailedInitialization))
		}
		// AU host callback properties must be cached before rendering.
		let hostClock = HostClock(music: musicalContextBlock, transport: transportStateBlock, sampleRate: Double(sampleRate))
		let oldEngine = withEngineLock {
			clock = hostClock
			let oldEngine = engine
			engine = createdEngine
			return oldEngine
		}
		cosmo_pd101_ffi_engine_destroy(oldEngine)
		os_log(.default, log: czAULog, "[CzAU] allocateRenderResources: engine created sr=%.0f frames=%d pending=%@", sampleRate, maxFrames, pendingParamsJson != nil ? "yes" : "no")
		setGlobalVelocityCurve(GlobalSettingsStore.shared.loadVelocityCurve())
		installMidiBindings(GlobalSettingsStore.shared.loadMidiBindings(), persist: false)
		if let pending = pendingParamsJson {
			pendingParamsJson = nil
			_ = setParamsJson(pending, notifyWebView: true, isRaw: true)
		} else if let pendingIndex = pendingFactoryPresetIndex {
			pendingFactoryPresetIndex = nil
			_ = applyFactoryPreset(index: pendingIndex)
		} else if let saved = savedStateJson {
			savedStateJson = nil
			_ = setParamsJson(saved, notifyWebView: true, isRaw: true)
		} else if applyDefaultFactoryPresetIfNeeded() {
			// Applied fresh-start default factory preset.
		} else {
			syncParametersToEngine()
		}
	}

	// Snapshot the atomic assignments only on editor/document threads.
	// An armed slot retains its previous mapping until the first CC.
	// Only persist specs whose binding actually changed locally so unopened
	// instances can never overwrite newer global assignments with stale state.
	@discardableResult
	func collectMidiBindings() -> String? {
		withRetainedEngine { engine -> String? in
			var pending: String?
			let previousInstalled = withEngineLock { installedMidiBindings }
			var localChanges: [String: Int32] = [:]
			for spec in cosmoParameterSpecs {
				let packed = cosmo_pd101_ffi_midi_binding(engine, UInt32(spec.id))
				if packed == -2 { pending = spec.key; continue }
				let previous = previousInstalled[spec.key] ?? -1
				if packed != previous {
					localChanges[spec.key] = packed
				}
			}
			if !localChanges.isEmpty {
				var bindings = GlobalSettingsStore.shared.loadMidiBindings()
				for (paramKey, packed) in localChanges {
					bindings.removeAll { $0["paramKey"] as? String == paramKey }
					if packed >= 0 {
						let channel = Int(packed >> 8)
						bindings.append([
							"paramKey": paramKey,
							"channel": channel == 16 ? -1 : channel,
							"cc": Int(packed & 255),
						])
					}
				}
				withEngineLock {
					for (paramKey, packed) in localChanges {
						if packed >= 0 {
							installedMidiBindings[paramKey] = packed
						} else {
							installedMidiBindings.removeValue(forKey: paramKey)
						}
					}
				}
				GlobalSettingsStore.shared.saveMidiBindings(bindings)
				notify_post(GlobalSettingsStore.midiLearnNotification)
			}
			return pending
		} ?? nil
	}

	@discardableResult
	func installMidiBindings(_ bindings: [[String: Any]], persist: Bool = true) -> Bool {
		var nextInstalled: [String: Int32] = [:]
		let installed = withRetainedEngine { engine in
			for spec in cosmoParameterSpecs {
				let binding = bindings.last { $0["paramKey"] as? String == spec.key }
				let channel = binding?["channel"] as? Int ?? -1
				let cc = binding?["cc"] as? Int ?? -1
				let valid = (-1...15).contains(channel) && (0...127).contains(cc)
				_ = cosmo_pd101_ffi_midi_bind(engine, UInt32(spec.id), valid ? Int32(channel) : -1, valid ? Int32(cc) : -1)
				if valid {
					let packedChannel = channel == -1 ? 16 : channel
					nextInstalled[spec.key] = Int32((packedChannel << 8) | cc)
				}
			}
			return true
		} ?? false
		if installed {
			withEngineLock {
				installedMidiBindings = nextInstalled
			}
		}
		if persist && installed {
			GlobalSettingsStore.shared.saveMidiBindings(bindings)
			notify_post(GlobalSettingsStore.midiLearnNotification)
		}
		return installed
	}

	@discardableResult
	func armMidiLearn(_ key: String?) -> Bool {
		withRetainedEngine { engine in
			for spec in cosmoParameterSpecs {
				_ = cosmo_pd101_ffi_midi_bind(engine, UInt32(spec.id), -1, -3)
			}
			collectMidiBindings()
			guard let key else { return true }
			guard let target = cosmoParameterSpecs.first(where: { $0.key == key }) else { return false }
			return cosmo_pd101_ffi_midi_bind(engine, UInt32(target.id), -1, -2) == 0
		} ?? false
	}

	public func setMidiChannel(_ channel: Int) {
		let nextChannel = max(0, min(channel, 16))
		guard nextChannel != withEngineLock({ midiChannel }) else { return }
		withRetainedEngine { engine in
			_ = cosmo_pd101_ffi_all_notes_off(engine)
		}
		withEngineLock {
			midiChannel = nextChannel
		}
	}

	public func setGlobalVelocityCurve(_ curve: Float) {
		withRetainedEngine { engine in
			_ = cosmo_pd101_ffi_set_velocity_curve(engine, curve)
		}
	}

	public override func deallocateRenderResources() {
		_ = collectMidiBindings()
		let engineToDestroy = withEngineLock {
			clock = HostClock()
			let engineToDestroy = engine
			engine = nil
			return engineToDestroy
		}
		if let engineToDestroy {
			savedStateJson = paramsJsonLocked(engineToDestroy)
		}
		cosmo_pd101_ffi_engine_destroy(engineToDestroy)
		super.deallocateRenderResources()
	}

	public override func reset() {
		withRetainedEngine { engine in
			_ = cosmo_pd101_ffi_reset_audio_state(engine)
		}
	}

	public override var internalRenderBlock: AUInternalRenderBlock {
		{ [weak self] _, timestamp, frameCount, _, outputData, realtimeEventListHead, _ in
			guard let self else {
				return kAudioUnitErr_Uninitialized
			}
			let buffers = UnsafeMutableAudioBufferListPointer(outputData)
			guard buffers.count >= 2,
				let leftData = buffers[0].mData,
				let rightData = buffers[1].mData else {
				return kAudioUnitErr_InvalidPropertyValue
			}

			let frames = Int(frameCount)
			let left = leftData.bindMemory(to: Float.self, capacity: frames)
			let right = rightData.bindMemory(to: Float.self, capacity: frames)
			guard self.engineLock.try() else {
				self.clearOutput(left: left, right: right, frames: frames)
				return noErr
			}
			guard let engine = self.engine else {
				self.engineLock.unlock()
				self.clearOutput(left: left, right: right, frames: frames)
				return noErr
			}
			cosmo_pd101_ffi_engine_retain(engine)
			let channel = self.midiChannel
			let clock = self.clock
			self.engineLock.unlock()
			defer { cosmo_pd101_ffi_engine_destroy(engine) }

			var events = RenderEvents(head: realtimeEventListHead, start: timestamp.pointee.mSampleTime, frames: frames, midiChannel: channel, transport: clock.read())
			let status = withUnsafeMutablePointer(to: &events) { eventsPtr in
				cosmo_pd101_ffi_render_events(engine, left, right, frames, eventsPtr) { context, timeline in
					guard let context, let timeline else { return }
					context.assumingMemoryBound(to: RenderEvents.self).pointee.deliver(to: timeline)
				}
			}
			guard status == .ok else { return kAudioUnitErr_FailedInitialization }
			// A busy editor may miss one snapshot but must never stall audio.
			if self.transportLock.try() {
				self.lastTransport = events.transport
				self.transportLock.unlock()
			}
			return noErr
		}
	}

	public func setParamsJson(_ json: String, notifyWebView: Bool = false, selectedPresetName: String? = nil, isRaw: Bool = false, cutVoices: Bool = false, editorBaseline: String? = nil) -> Bool {
		os_log(.default, log: czAULog, "[CzAU] setParamsJson: engine=%@ len=%d notify=%@ isRaw=%@", hasAllocatedEngine ? "ok" : "NIL", json.count, notifyWebView ? "yes" : "no", isRaw ? "yes" : "no")
		let didSet = withRetainedEngine { engine in
			if cutVoices {
				guard cosmo_pd101_ffi_cut_voices(engine) == .ok else { return false }
			}
			let didSet = json.withCString { pointer in
				let status: CosmoPd101FfiStatus
				if let editorBaseline {
					status = editorBaseline.withCString { cosmo_pd101_ffi_edit_params_json(engine, pointer, $0) }
				} else if isRaw {
					status = cosmo_pd101_ffi_set_params_json_raw(engine, pointer)
				} else {
					status = cosmo_pd101_ffi_set_params_json(engine, pointer)
				}
				return status == .ok
			}
			if didSet {
				syncParameterTreeFromEngineLocked(engine)
			}
			return didSet
		} ?? false
		os_log(.default, log: czAULog, "[CzAU] setParamsJson: didSet=%@", didSet ? "true" : "false")
		guard didSet else { return false }
		if notifyWebView {
			paramsChangedHandler?(json, selectedPresetName)
		}
		return true
	}

	private var hasAllocatedEngine: Bool {
		withEngineLock { engine != nil }
	}

	private func withEngineLock<T>(_ body: () -> T) -> T {
		engineLock.lock()
		defer { engineLock.unlock() }
		return body()
	}

	@discardableResult
	private func withRetainedEngine<T>(_ body: (CosmoPd101FfiEngineRef) -> T) -> T? {
		guard let retainedEngine = withEngineLock({ () -> CosmoPd101FfiEngineRef? in
			guard let engine else { return nil }
			cosmo_pd101_ffi_engine_retain(engine)
			return engine
		}) else {
			return nil
		}
		defer { cosmo_pd101_ffi_engine_destroy(retainedEngine) }
		return body(retainedEngine)
	}

	private func clearOutput(left: UnsafeMutablePointer<Float>, right: UnsafeMutablePointer<Float>, frames: Int) {
		for index in 0..<frames {
			left[index] = 0
			right[index] = 0
		}
	}

	private func ffiString(engine: CosmoPd101FfiEngineRef, call: (CosmoPd101FfiEngineRef, UnsafeMutablePointer<UInt8>?, Int) -> Int) -> String? {
		let required = call(engine, nil, 0)
		guard required > 0 else { return nil }
		var bytes = [UInt8](repeating: 0, count: required)
		let written = bytes.withUnsafeMutableBufferPointer { buffer in
			call(engine, buffer.baseAddress, buffer.count)
		}
		guard written == required else { return nil }
		return String(bytes: bytes, encoding: .utf8)
	}

	private func paramsJsonLocked(_ engine: CosmoPd101FfiEngineRef) -> String? {
		ffiString(engine: engine, call: cosmo_pd101_ffi_get_params_json)
	}

	var paramsVersion: UInt64 {
		withRetainedEngine { cosmo_pd101_ffi_params_revision($0) } ?? 0
	}

	public func paramsJson() -> String? {
		withRetainedEngine { engine in
			paramsJsonLocked(engine)
		} ?? nil
	}

	public func runtimeVoiceStatesJson() -> String? {
		withRetainedEngine { engine in
			ffiString(engine: engine, call: cosmo_pd101_ffi_get_runtime_voice_states_json)
		} ?? nil
	}

	public func runtimeModSourcesJson() -> String? {
		withRetainedEngine { engine in
			ffiString(engine: engine, call: cosmo_pd101_ffi_get_runtime_mod_sources_json)
		} ?? nil
	}

	public func scopeData() -> (samples: [Float], sampleRate: Float, hz: Float) {
		withRetainedEngine { engine in
			var sampleRate: Float = 0
			var hz: Float = 0
			let required = cosmo_pd101_ffi_copy_scope_f32(engine, nil, 0, &sampleRate, &hz)
			guard required > 0 else { return ([], Float(outputBus.format.sampleRate), 0) }
			// Keep a bounded window for normal notes, but grow it when the true
			// period needs more history for phase locking. This retains the old
			// AUv3 fast path while avoiding the low-note cutoff caused by fixed
			// 512/1024-sample truncation.
			let period = sampleRate / max(hz, 1)
			let lockHistory = Int(ceil(period * 2.5))
			let maxScopeSamples = min(required, max(512, min(4096, lockHistory)))
			var samples = [Float](repeating: 0, count: maxScopeSamples)
			let copied = samples.withUnsafeMutableBufferPointer { buffer in
				cosmo_pd101_ffi_copy_scope_f32_tail(engine, buffer.baseAddress, buffer.count, &sampleRate, &hz)
			}
			if copied < samples.count {
				samples.removeSubrange(copied..<samples.count)
			}
			for index in samples.indices {
				let sample = samples[index]
				samples[index] = sample.isFinite ? min(1, max(-1, sample)) : 0
			}
			return (samples, sampleRate, hz)
		} ?? ([], Float(outputBus.format.sampleRate), 0)
	}

	public func scopeBinaryDataV2(request: ScopeBinaryRequest) -> Data {
		let maxBytes = 32 + Int(request.waveformPoints) * MemoryLayout<Float>.size + Int(request.spectrumBins)
		return withRetainedEngine { engine in
			var data = Data(count: maxBytes)
			let written = data.withUnsafeMutableBytes { rawBuffer -> Int in
				guard let base = rawBuffer.bindMemory(to: UInt8.self).baseAddress else {
					return 0
				}
				return cosmo_pd101_ffi_copy_scope_v2(
					engine,
					request.cycles,
					request.flags,
					request.waveformPoints,
					request.spectrumBins,
					base,
					maxBytes
				)
			}
			guard written > 0 else { return Data(count: 8) }
			if written < data.count {
				data.removeSubrange(written..<data.count)
			}
			return data
		} ?? Data(count: 8)
	}

	func setMacro(_ payload: [String: Any]) -> Bool {
		guard let index = payload["index"] as? NSNumber,
			CFGetTypeID(index) != CFBooleanGetTypeID(),
			let slot = Int(exactly: index.doubleValue), (0..<4).contains(slot),
			let value = payload["value"] as? NSNumber,
			CFGetTypeID(value) != CFBooleanGetTypeID(),
			(0...1).contains(value.doubleValue),
			let spec = cosmoParameterSpecs.first(where: { $0.key == "macro\(slot + 1)" })
		else { return false }
		return withRetainedEngine { engine in
			guard cosmo_pd101_ffi_set_parameter_value(engine, UInt32(spec.id), value.floatValue)
				== .ok else { return false }
			internalParameterTree?.parameter(withAddress: spec.id)?
				.setValue(value.floatValue, originator: parameterObserverToken)
			return true
		} ?? false
	}

	public func handleEngineEvent(type: String, payload: [String: Any]) {
		withRetainedEngine { engine in
			handleEngineEvent(type: type, payload: payload, engine: engine)
		}
	}

	private func handleEngineEvent(type: String, payload: [String: Any], engine: CosmoPd101FfiEngineRef) {
		switch type {
		case "noteOn":
			let note = UInt8(clamping: payload["note"] as? Int ?? 60)
			let frequency = Float(payload["frequency"] as? Double ?? 0)
			let velocity = Float(payload["velocity"] as? Double ?? 1)
			_ = cosmo_pd101_ffi_note_on(engine, note, frequency, velocity)
		case "noteOff":
			let note = UInt8(clamping: payload["note"] as? Int ?? 60)
			_ = cosmo_pd101_ffi_note_off(engine, note)
		case "sustain":
			_ = cosmo_pd101_ffi_set_sustain(engine, payload["on"] as? Bool ?? false)
		case "pitchBend":
			_ = cosmo_pd101_ffi_set_pitch_bend(engine, Float(payload["value"] as? Double ?? 0))
		case "modWheel":
			_ = cosmo_pd101_ffi_set_mod_wheel(engine, Float(payload["value"] as? Double ?? 0))
		case "aftertouch":
			_ = cosmo_pd101_ffi_set_aftertouch(engine, Float(payload["value"] as? Double ?? 0))
		case "polyAftertouch":
			let note = UInt8(clamping: payload["note"] as? Int ?? 60)
			_ = cosmo_pd101_ffi_set_poly_aftertouch(
				engine,
				note,
				Float(payload["value"] as? Double ?? 0)
			)
		case "panic":
			_ = cosmo_pd101_ffi_cut_voices(engine)
		default:
			break
		}
	}

	private func buildFactoryPresets() -> [AUAudioUnitPreset] {
		let count = max(0, cosmo_pd101_ffi_get_factory_preset_count())
		guard count > 0 else { return [] }

		var presets: [AUAudioUnitPreset] = []
		presets.reserveCapacity(count)
		for index in 0..<count {
			let preset = AUAudioUnitPreset()
			preset.number = index
			preset.name = factoryPresetName(index: index) ?? "Preset \(index + 1)"
			presets.append(preset)
		}
		return presets
	}

	func factoryID(_ index: Int) -> String {
		#if os(iOS)
		if let id = cosmo_pd101_ffi_factory_id(index) {
			defer { cosmo_pd101_ffi_free_library_response(id) }
			return String(cString: id)
		}
		#endif
		return String(index)
	}

	private func factoryPresetName(index: Int) -> String? {
		let required = cosmo_pd101_ffi_get_factory_preset_name(index, nil, 0)
		guard required > 0 else { return nil }
		var bytes = [UInt8](repeating: 0, count: required)
		let written = bytes.withUnsafeMutableBufferPointer { buffer in
			cosmo_pd101_ffi_get_factory_preset_name(index, buffer.baseAddress, buffer.count)
		}
		guard written == required else { return nil }
		return String(bytes: bytes, encoding: .utf8)
	}

	private func factoryPresetParamsJson(index: Int) -> String? {
		let required = cosmo_pd101_ffi_get_factory_preset_params_json(index, nil, 0)
		guard required > 0 else { return nil }
		var bytes = [UInt8](repeating: 0, count: required)
		let written = bytes.withUnsafeMutableBufferPointer { buffer in
			cosmo_pd101_ffi_get_factory_preset_params_json(index, buffer.baseAddress, buffer.count)
		}
		guard written == required else { return nil }
		return String(bytes: bytes, encoding: .utf8)
	}

	private func applyFactoryPreset(index: Int) -> Bool {
		guard let json = factoryPresetParamsJson(index: index) else {
			os_log(.error, log: czAULog, "[CzAU] applyFactoryPreset missing JSON: index=%d", index)
			return false
		}
		NSLog("[CzAU] applyFactoryPreset index=%d", index)
		let presetName = availableFactoryPresets.first(where: { Int($0.number) == index })?.name
		guard setParamsJson(json, notifyWebView: true, selectedPresetName: presetName, cutVoices: true) else { return false }
		instrumentSession.presetSession = ["loadedPresetId": factoryID(index), "activePresetNameBase": presetName ?? "Current State", "isDirty": false]
		return true
	}

	/// Selects and applies the first factory preset on fresh startup when no
	/// document state or host-selected preset is pending. Returns `true` if a
	/// preset was applied, `false` if none was available or already selected.
	private func applyDefaultFactoryPresetIfNeeded() -> Bool {
		guard selectedFactoryPreset == nil, !availableFactoryPresets.isEmpty else {
			return false
		}
		let firstPreset = availableFactoryPresets[0]
		selectedFactoryPreset = firstPreset
		super.currentPreset = firstPreset
		return applyFactoryPreset(index: Int(firstPreset.number))
	}

	private func syncParametersToEngine() {
		for parameter in internalParameterTree?.allParameters ?? [] {
			setParameter(address: parameter.address, value: parameter.value)
		}
	}

	private func setParameter(address: AUParameterAddress, value: AUValue) {
		withRetainedEngine { engine in
			_ = cosmo_pd101_ffi_set_parameter_value(engine, UInt32(address), Float(value))
		}
	}

	private func syncParameterTreeFromEngineLocked(_ engine: CosmoPd101FfiEngineRef) {
		for parameter in internalParameterTree?.allParameters ?? [] {
			var value: Float = parameter.value
			let status = cosmo_pd101_ffi_get_parameter_value(engine, UInt32(parameter.address), &value)
			if status == .ok {
				// Use our own observer token as originator to suppress re-entrant setParameter callbacks
				parameter.setValue(value, originator: parameterObserverToken)
			}
		}
	}

}

// Stack-owned for one synchronous render. No queueing or event-count limit.
private struct RenderEvents {
	let head: UnsafePointer<AURenderEvent>?
	let start: Double
	let frames: Int
	let midiChannel: Int

	var transport: HostTransport

	mutating func deliver(to timeline: OpaquePointer) {
		transport.tempo = cosmo_pd101_ffi_transport(timeline, transport.tempo, transport.playing, transport.beats)
		var current = head
		while let event = current {
			let time = event.pointee.head.eventSampleTime
			let delta = Double(time) - start
			let offset = time == AUEventSampleTimeImmediate || !delta.isFinite ? 0 : Int(max(0, min(Double(frames), delta)))
			switch event.pointee.head.eventType {
			case .parameter, .parameterRamp:
				let parameter = event.pointee.parameter
				if let id = UInt32(exactly: parameter.parameterAddress) {
					cosmo_pd101_ffi_timed_parameter(timeline, offset, id, parameter.value, parameter.rampDurationSampleFrames)
				}
			case .MIDI:
				consumeLegacyMidiEvent(event, offset: offset, timeline: timeline)
			case .midiEventList:
				consumeMidiEventList(event, offset: offset, timeline: timeline)
			default:
				break
			}
			current = event.pointee.head.next.map { UnsafePointer($0) }
		}
	}

	private func consumeLegacyMidiEvent(_ event: UnsafePointer<AURenderEvent>, offset: Int, timeline: OpaquePointer) {
		let midiEvent = event.pointee.MIDI
		let length = min(Int(midiEvent.length), 3)
		guard length >= 1 else { return }
		handleMidi(
			status: midiEvent.data.0,
			data1: length >= 2 ? midiEvent.data.1 : 0,
			data2: length >= 3 ? midiEvent.data.2 : 0,
			offset: offset, timeline: timeline
		)
	}

	private func consumeMidiEventList(_ event: UnsafePointer<AURenderEvent>, offset: Int, timeline: OpaquePointer) {
		let eventListOffset = MemoryLayout<AUMIDIEventList>.offset(of: \AUMIDIEventList.eventList) ?? 20
		let numPacketsOffset = MemoryLayout<MIDIEventList>.offset(of: \MIDIEventList.numPackets) ?? 4
		let packetOffset = MemoryLayout<MIDIEventList>.offset(of: \MIDIEventList.packet) ?? 8
		let wordCountOffset = MemoryLayout<MIDIEventPacket>.offset(of: \MIDIEventPacket.wordCount) ?? 8
		let wordsOffset = MemoryLayout<MIDIEventPacket>.offset(of: \MIDIEventPacket.words) ?? 12

		let rawEventList = UnsafeRawPointer(event).advanced(by: eventListOffset)
		let packetCount = min(
			Int(rawEventList.loadUnaligned(fromByteOffset: numPacketsOffset, as: UInt32.self)),
			128
		)
		var rawPacket = rawEventList.advanced(by: packetOffset)

		for _ in 0..<packetCount {
			let rawWordCount = Int(rawPacket.loadUnaligned(fromByteOffset: wordCountOffset, as: UInt32.self))
			let wordCount = min(rawWordCount, 64)
			let rawWords = rawPacket.advanced(by: wordsOffset)
			UniversalMidiPacketDecoder.decodeRawWords(rawWords, count: wordCount) { message in
				handleMidi(
					status: message.status,
					data1: message.data1,
					data2: message.data2,
					offset: offset,
					timeline: timeline
				)
			}
			// Matches MIDIEventPacketNext: &pkt->words[pkt->wordCount]
			rawPacket = rawWords.advanced(by: rawWordCount * MemoryLayout<UInt32>.stride)
		}
	}

	private func handleMidi(status: UInt8, data1: UInt8, data2: UInt8, offset: Int, timeline: OpaquePointer) {
		let channel = Int(status & 0x0F) + 1
		guard midiChannel == 0 || channel == midiChannel else { return }
		cosmo_pd101_ffi_timed_midi(timeline, offset, status, data1, data2)
	}
}

private struct HostClock {
	var music: AUHostMusicalContextBlock?
	var transport: AUHostTransportStateBlock?
	var sampleRate: Double = 0

	// Swift imports the first AUHostTransportStateBlock argument as Int
	// with Objective-C++ interoperability and as the option set otherwise.
	private func readFlags(_ read: (UnsafeMutablePointer<Int>) -> Bool) -> AUHostTransportStateFlags? {
		var bits = 0
		guard read(&bits) else { return nil }
		return AUHostTransportStateFlags(rawValue: UInt(bitPattern: bits))
	}

	private func readFlags(_ read: (UnsafeMutablePointer<AUHostTransportStateFlags>) -> Bool) -> AUHostTransportStateFlags? {
		var flags: AUHostTransportStateFlags = []
		guard read(&flags) else { return nil }
		return flags
	}

	func read() -> HostTransport {
		var value = HostTransport()
		var tempo = 0.0, numerator = 4.0, denominator = 4
		var beats = Double.nan, bar = 0.0
		if music?(&tempo, &numerator, &denominator, &beats, nil, &bar) == true {
			value.tempo = tempo.isFinite && tempo > 0 ? tempo : 0
			if numerator.isFinite && (1...255).contains(numerator) { value.numerator = Int(numerator) }
			if (1...255).contains(denominator) { value.denominator = denominator }
			if beats.isFinite { value.beats = beats }
			if bar.isFinite { value.bar = bar }
		}
		var samples = 0.0, start = 0.0, end = 0.0
		if let transport, let flags = readFlags({ transport($0, &samples, &start, &end) }) {
			value.playing = flags.contains(.moving)
			value.recording = flags.contains(.recording)
			if samples.isFinite && sampleRate > 0 {
				value.samples = samples
				value.seconds = samples / sampleRate
			}
			if flags.contains(.cycling) && start.isFinite && end.isFinite && end > start {
				value.loopStart = start
				value.loopEnd = end
			}
		}
		return value
	}
}

private struct HostTransport {
	var tempo = 0.0
	var playing = false, recording = false
	var numerator = 4, denominator = 4
	var samples = 0.0, seconds = 0.0, beats = Double.nan, bar = 0.0
	var loopStart = 0.0, loopEnd = 0.0

	var payload: [String: Any] {
		[
			"playing": playing, "recording": recording, "tempo": tempo,
			"timeSigNum": numerator, "timeSigDen": denominator,
			"positionSamples": samples, "positionSeconds": seconds,
			"positionBeats": beats.isFinite ? beats : 0, "barStartBeats": bar,
			"loopActive": loopEnd > loopStart, "loopStartBeats": loopStart, "loopEndBeats": loopEnd,
		]
	}
}
