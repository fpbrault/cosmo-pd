import CoreAudioKit
import CosmoPd101AUv3Support
import Foundation
import os
import WebKit

private let czVCLog = OSLog(subsystem: "com.cosmo.pd101.auv3", category: "CzVC")
private let czWebViewLog = OSLog(subsystem: "com.cosmo.pd101.auv3", category: "CzWebView")

#if os(iOS)
import UIKit
#endif

private enum StandaloneAppSettings {
	static let groupId = "group.dev.purraudio.cosmo-pd101"
	static let midiChannelKey = "com.cosmo.pd101.standalone.midiChannel"
	static let keepRunningInBackgroundKey = "com.cosmo.pd101.standalone.keepRunningInBackground"
	static let bufferSizeKey = "com.cosmo.pd101.standalone.bufferSize"
	static let activeBufferSizeKey = "com.cosmo.pd101.standalone.activeBufferSize"
	static let activeSampleRateKey = "com.cosmo.pd101.standalone.activeSampleRate"
	static let settingsChangedNotification = "group.dev.purraudio.cosmo-pd101.standaloneSettingsChanged"
	static let audioStatusChangedNotification = "group.dev.purraudio.cosmo-pd101.standaloneAudioStatusChanged"
	static let defaultMidiChannel = 0
	static let defaultKeepRunningInBackground = false
	static let defaultBufferSize = 128
	static let allowedBufferSizes = [64, 128, 256, 512, 1024]

	private static var defaults: UserDefaults {
		UserDefaults(suiteName: groupId) ?? .standard
	}

	static func clampMidiChannel(_ value: Int) -> Int {
		max(0, min(value, 16))
	}

	static func clampBufferSize(_ value: Int) -> Int {
		allowedBufferSizes.contains(value) ? value : defaultBufferSize
	}

	static func load() -> [String: Any] {
		let storedMidiChannel = defaults.object(forKey: midiChannelKey) as? Int
		let storedBufferSize = defaults.object(forKey: bufferSizeKey) as? Int
		var payload: [String: Any] = [
			"midiChannel": clampMidiChannel(storedMidiChannel ?? defaultMidiChannel),
			"keepRunningInBackground": defaults.object(forKey: keepRunningInBackgroundKey) as? Bool ?? defaultKeepRunningInBackground,
			"bufferSize": clampBufferSize(storedBufferSize ?? defaultBufferSize),
		]
		if let activeBufferSize = defaults.object(forKey: activeBufferSizeKey) as? Int, activeBufferSize > 0 {
			payload["activeBufferSize"] = activeBufferSize
		}
		if let activeSampleRate = defaults.object(forKey: activeSampleRateKey) as? Int, activeSampleRate > 0 {
			payload["activeSampleRate"] = activeSampleRate
		}
		return payload
	}

	static func save(_ payload: [String: Any]) -> [String: Any] {
		let midiChannel = clampMidiChannel(payload["midiChannel"] as? Int ?? defaultMidiChannel)
		let keepRunningInBackground = payload["keepRunningInBackground"] as? Bool ?? defaultKeepRunningInBackground
		let bufferSize = clampBufferSize(payload["bufferSize"] as? Int ?? defaultBufferSize)
		defaults.set(midiChannel, forKey: midiChannelKey)
		defaults.set(keepRunningInBackground, forKey: keepRunningInBackgroundKey)
		defaults.set(bufferSize, forKey: bufferSizeKey)
		notify_post(settingsChangedNotification)
		return load()
	}
}

public class AudioUnitViewController: AUViewController, AUAudioUnitFactory, WebEditorSessionDelegate {
	private static let minimumWidth: CGFloat = 640
	private static let minimumHeight: CGFloat = 480
	#if DEBUG
	private static let isSizingDebugEnabled = true
	#else
	private static let isSizingDebugEnabled = false
	#endif
	private var midiLearnState = MidiLearnState()
	private let instanceID = UUID().uuidString

	@objc public var cosmoAuv3FitMode: String = "fit-width" {
		didSet { currentSession?.publishHostContext(currentHostContext(), reason: "fitMode") }
	}
	@objc public var cosmoAuv3RuntimeMode: String = "auv3-hosted" {
		didSet { currentSession?.publishHostContext(currentHostContext(), reason: "runtimeMode") }
	}
	@objc public var cosmoAuv3SupportsStandaloneAppSettings = false {
		didSet {
			currentSession?.publishHostContext(currentHostContext(), reason: "standaloneAppSettingsSupport")
			if cosmoAuv3SupportsStandaloneAppSettings,
				let unit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit
			{
				applyStandaloneAppSettings(StandaloneAppSettings.load(), to: unit)
			}
		}
	}

	nonisolated(unsafe) var audioUnit: AUAudioUnit?
	private var currentSession: WebEditorSession?
	private static let libraryQueue = DispatchQueue(label: "dev.purraudio.presetLibrary", qos: .userInitiated)
	private static let libraryNotification = "group.dev.purraudio.cosmo-pd101.libraryChanged"
	private var libraryToken: Int32 = -1
	private var globalSettingsToken: Int32 = -1
	private var midiLearnToken: Int32 = -1
	private var standaloneAudioStatusToken: Int32 = -1
	private var inactiveSnapshotView: WebEditorHostView?
	private var hostInactiveAt: Date?
	private var pushStateCount = 0
	private var lastWebViewRecreateAt: Date?
	private var webViewRecreateCountInWindow = 0

	#if os(iOS)
	public override var prefersStatusBarHidden: Bool { true }
	public override var prefersHomeIndicatorAutoHidden: Bool { true }
	public override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
	#endif


	deinit {
		if libraryToken >= 0 { notify_cancel(libraryToken) }
		if globalSettingsToken >= 0 { notify_cancel(globalSettingsToken) }
		if midiLearnToken >= 0 { notify_cancel(midiLearnToken) }
		if standaloneAudioStatusToken >= 0 { notify_cancel(standaloneAudioStatusToken) }
		currentSession?.destroy(reason: "deinit")
		#if os(iOS)
        NotificationCenter.default.removeObserver(self, name: NSNotification.Name.NSExtensionHostDidBecomeActive, object: nil)
        NotificationCenter.default.removeObserver(self, name: NSNotification.Name.NSExtensionHostWillResignActive, object: nil)
		#endif
		os_log("deinit (instance=%@)", log: czVCLog, type: .default, instanceID)
	}

	public override func loadView() {
		os_log("loadView", log: czVCLog, type: .default)

		#if os(iOS)
		view = UIView(frame: CGRect(x: 0, y: 0, width: Self.minimumWidth, height: Self.minimumHeight))
		view.backgroundColor = UIColor(red: 0.15, green: 0.15, blue: 0.15, alpha: 1)
		preferredContentSize = CGSize(width: Self.minimumWidth, height: Self.minimumHeight)
		#else
		view = NSView(frame: NSRect(x: 0, y: 0, width: Self.minimumWidth, height: Self.minimumHeight))
		
		view.wantsLayer = true
		view.layer?.backgroundColor = NSColor(red: 0.15, green: 0.15, blue: 0.15, alpha: 1).cgColor
		preferredContentSize = NSSize(width: Self.minimumWidth, height: Self.minimumHeight)
		#endif
		logSizing("loadView")

		#if os(iOS)
        NotificationCenter.default.addObserver(self, selector: #selector(handleHostDidBecomeActive(_:)), name: NSNotification.Name.NSExtensionHostDidBecomeActive, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(handleHostWillResignActive(_:)), name: NSNotification.Name.NSExtensionHostWillResignActive, object: nil)
		#endif
	}

	#if os(iOS)
	public override func viewDidLayoutSubviews() {
		super.viewDidLayoutSubviews()
		currentSession?.layout(bounds: view.bounds, reason: "viewDidLayoutSubviews")
		inactiveSnapshotView?.frame = view.bounds
		logSizing("viewDidLayoutSubviews")
	}

	public override func viewWillTransition(to size: CGSize, with coordinator: UIViewControllerTransitionCoordinator) {
		super.viewWillTransition(to: size, with: coordinator)
		logSizing("viewWillTransition")
		coordinator.animate(alongsideTransition: nil) { [weak self] _ in
			guard let self else { return }
			self.currentSession?.layout(bounds: self.view.bounds, reason: "viewWillTransitionComplete")
			self.inactiveSnapshotView?.frame = self.view.bounds
			self.logSizing("viewWillTransitionComplete")
		}
	}

	public override func viewWillAppear(_ animated: Bool) {
		super.viewWillAppear(animated)
		os_log("viewWillAppear (instance=%@)", log: czVCLog, type: .default, instanceID)
		installEditorSession(reason: "viewWillAppear")
	}

	public override func viewDidDisappear(_ animated: Bool) {
		super.viewDidDisappear(animated)
		os_log("viewDidDisappear (instance=%@)", log: czVCLog, type: .default, instanceID)
		hostInactiveAt = Date()
		destroyEditorSession(reason: "viewDidDisappear")
		removeInactiveSnapshot(reason: "viewDidDisappear")
	}

	#else
	public override func viewDidAppear() {
		super.viewDidAppear()
		os_log("viewDidAppear", log: czVCLog, type: .default)
		guard let window = view.window else { return }
		window.contentMinSize = NSSize(width: Self.minimumWidth, height: Self.minimumHeight)
		logSizing("viewDidAppear")
	}

	public override func viewWillAppear() {
		super.viewWillAppear()
		os_log("viewWillAppear (instance=%@)", log: czVCLog, type: .default, instanceID)
		installEditorSession(reason: "viewWillAppear")
	}

	public override func viewDidDisappear() {
		super.viewDidDisappear()
		os_log("viewDidDisappear (instance=%@)", log: czVCLog, type: .default, instanceID)
		hostInactiveAt = Date()
		destroyEditorSession(reason: "viewDidDisappear")
		removeInactiveSnapshot(reason: "viewDidDisappear")
	}

	public override func viewDidLayout() {
		super.viewDidLayout()
		currentSession?.layout(bounds: view.bounds, reason: "viewDidLayout")
		inactiveSnapshotView?.frame = view.bounds
		logSizing("viewDidLayout")
	}
	#endif

	nonisolated public func createAudioUnit(with componentDescription: AudioComponentDescription) throws -> AUAudioUnit {
		let unit = try CosmoPD101AUv3Ext_macOSExtensionAudioUnit(componentDescription: componentDescription, options: [])
		audioUnit = unit
		unit.documentRestored = { [weak self] in
			DispatchQueue.main.async { [weak self] in
				self?.currentSession?.documentRestored()
			}
		}
		unit.paramsChangedHandler = { [weak self] json, presetName in
			DispatchQueue.main.async { [weak self] in
				self?.pushStateToCurrentSession(json, selectedPresetName: presetName)
			}
		}
		os_log("createAudioUnit: unit created", log: czVCLog, type: .default)
		return unit
	}

	private func handleSessionMessage(_ session: WebEditorSession, payload: [String: Any]) {
		guard session === currentSession else { return }

		let id = payload["id"] as? Int ?? 0
		let method = payload["method"] as? String ?? ""
		let methodPayload = payload["payload"]

		os_log(
			"ipc from JS method=%{public}@ id=%{public}d instance=%{public}@ session=%{public}@",
			log: czVCLog,
			type: .debug,
			method,
			id,
			instanceID,
			session.id.uuidString
		)

		guard let audioUnit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit else {
			// Audio unit not yet assigned — respond with an error so JS promises
			// reject immediately rather than hanging forever.
			sendError(session: session, id: id, message: "audioUnit not ready")
			return
		}

		switch method {
		case "getParams":
			guard let json = audioUnit.paramsJson() else {
				sendError(session: session, id: id, message: "audioUnit not ready")
				return
			}
			sendResponse(session: session, id: id, result: json)
		case "getParamsVersion":
			sendResponse(session: session, id: id, result: audioUnit.paramsVersion)
		case "setParams":
			if
				let params = methodPayload as? [String: Any],
				let data = try? JSONSerialization.data(withJSONObject: params),
				let json = String(data: data, encoding: .utf8),
				audioUnit.setParamsJson(json, editorBaseline: params["__editorBaseline"] as? String)
			{
				sendResponse(session: session, id: id, result: NSNull())
			} else {
				os_log("setParams FAILED: invalid object payload", log: czVCLog, type: .error)
				sendError(session: session, id: id, message: "invalid setParams payload")
			}
		case "getTransportInfo":
			sendResponse(session: session, id: id, result: audioUnit.transportInfo())
		case "getScopeData":
			let scope = audioUnit.scopeData()
			sendResponse(session: session, id: id, result: [
				"samples": scope.samples,
				"sampleRate": scope.sampleRate,
				"hz": scope.hz,
			])
		case "getRuntimeVoiceStates":
			sendResponse(session: session, id: id, result: audioUnit.runtimeVoiceStatesJson() ?? "[]")
		case "getRuntimeModSources":
			sendResponse(session: session, id: id, result: audioUnit.runtimeModSourcesJson() ?? "{}")
		case "subscribeRuntimeVoiceStates":
			setTelemetrySubscription(.runtimeVoiceStates, active: true, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "unsubscribeRuntimeVoiceStates":
			setTelemetrySubscription(.runtimeVoiceStates, active: false, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "subscribeRuntimeModSources":
			setTelemetrySubscription(.runtimeModSources, active: true, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "unsubscribeRuntimeModSources":
			setTelemetrySubscription(.runtimeModSources, active: false, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "subscribeTransport":
			setTelemetrySubscription(.transport, active: true, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "unsubscribeTransport":
			setTelemetrySubscription(.transport, active: false, session: session)
			sendResponse(session: session, id: id, result: NSNull())
		case "getPresetSession":
			sendResponse(session: session, id: id, result: currentPresetSession(for: audioUnit))
		case "setPresetSession":
			audioUnit.instrumentSession.presetSession = methodPayload as? [String: Any] ?? [:]
			sendResponse(session: session, id: id, result: NSNull())
		case "getPresetLibrary":
			#if os(iOS)
			handleLibrary(session, unit: audioUnit, id: id, method: method, payload: methodPayload)
			#else
			sendResponse(session: session, id: id, result: [
				"entries": presetLibraryEntries(for: audioUnit),
				"status": ["state": "ready", "message": NSNull()],
			])
			#endif
		case "loadPreset":
			#if os(iOS)
			handleLibrary(session, unit: audioUnit, id: id, method: method, payload: methodPayload)
			#else
			guard
				let payload = methodPayload as? [String: Any],
				let presetId = payload["presetId"] as? String,
				let preset = preset(for: audioUnit, id: presetId)
			else {
				sendError(session: session, id: id, message: "invalid loadPreset payload")
				return
			}
			audioUnit.currentPreset = preset
			sendResponse(session: session, id: id, result: ["presetName": preset.name])
			#endif
		case "setEditorState":
			audioUnit.instrumentSession.editorState = methodPayload as? [String: Any] ?? [:]
			sendResponse(session: session, id: id, result: NSNull())
		case "getEditorState":
			sendResponse(session: session, id: id, result: audioUnit.instrumentSession.editorState)
		case "getMidiLearnState":
			midiLearnState.pendingParamKey = audioUnit.collectMidiBindings()
			sendResponse(session: session, id: id, result: midiLearnState.payload())
		case "setMidiLearnMode":
			midiLearnState.learnMode = methodPayload as? Bool ?? false
			if !midiLearnState.learnMode {
				audioUnit.armMidiLearn(nil)
				midiLearnState.pendingParamKey = nil
			}
			midiLearnState.version += 1
			sendResponse(session: session, id: id, result: NSNull())
		case "setPendingMidiLearnParam":
			let key = methodPayload as? String
			guard (key == nil || midiLearnState.learnMode), audioUnit.armMidiLearn(key) else {
				sendError(session: session, id: id, message: "MIDI learn target unavailable")
				return
			}
			midiLearnState.pendingParamKey = key
			midiLearnState.version += 1
			sendResponse(session: session, id: id, result: NSNull())
		case "addMidiBinding":
			guard
				let payload = methodPayload as? [String: Any],
				let paramKey = payload["paramKey"] as? String,
				let channel = payload["channel"] as? Int,
				let cc = payload["cc"] as? Int,
				(-1...15).contains(channel), (0...127).contains(cc),
				cosmoParameterSpecs.contains(where: { $0.key == paramKey })
			else {
				sendError(session: session, id: id, message: "invalid addMidiBinding payload")
				return
			}
			audioUnit.collectMidiBindings()
			var bindings = GlobalSettingsStore.shared.loadMidiBindings()
			bindings.removeAll { $0["paramKey"] as? String == paramKey }
			bindings.append(MidiLearnBinding(paramKey: paramKey, channel: channel, cc: cc).payload)
			guard audioUnit.installMidiBindings(bindings) else {
				sendError(session: session, id: id, message: "MIDI engine unavailable")
				return
			}
			midiLearnState.version += 1
			sendResponse(session: session, id: id, result: NSNull())
		case "removeMidiBinding":
			guard let payload = methodPayload as? [String: Any], let binding = MidiLearnBinding(payload: payload) else {
				sendError(session: session, id: id, message: "invalid removeMidiBinding payload")
				return
			}
			audioUnit.collectMidiBindings()
			let retained = GlobalSettingsStore.shared.loadMidiBindings().filter { MidiLearnBinding(payload: $0) != binding }
			guard audioUnit.installMidiBindings(retained) else {
				sendError(session: session, id: id, message: "MIDI engine unavailable")
				return
			}
			midiLearnState.version += 1
			sendResponse(session: session, id: id, result: NSNull())
		case "clearMidiLearnBindings":
			guard audioUnit.installMidiBindings([]) else {
				sendError(session: session, id: id, message: "MIDI engine unavailable")
				return
			}
			midiLearnState.version += 1
			sendResponse(session: session, id: id, result: NSNull())
		case "getGlobalSettings":
			sendResponse(session: session, id: id, result: GlobalSettingsStore.shared.loadUiSettings())
		case "updateGlobalSettings":
			let updated = GlobalSettingsStore.shared.updateUiSettings(patch: methodPayload as? [String: Any] ?? [:])
			audioUnit.setGlobalVelocityCurve(GlobalSettingsStore.shared.loadVelocityCurve())
			notify_post(GlobalSettingsStore.globalSettingsNotification)
			sendResponse(session: session, id: id, result: updated)
		case "getStandaloneAppSettings":
			sendResponse(session: session, id: id, result: StandaloneAppSettings.load())
		case "setStandaloneAppSettings":
			let settings = StandaloneAppSettings.save(methodPayload as? [String: Any] ?? [:])
			applyStandaloneAppSettings(settings, to: audioUnit)
			sendResponse(session: session, id: id, result: settings)
		case "addPreset":
			sendError(session: session, id: id, message: "Use savePreset with a complete sound")
		case "migrateWebLibrary", "retryPresetLibrary", "repairPresetLibrary", "rebuildPresetLibrary", "savePreset", "deletePreset", "renamePreset", "toggleStarred", "setPresetAuthor", "setPresetDescription", "setPresetTags", "exportPreset", "importPresetBank", "listFxModulePresets", "saveFxModulePreset", "deleteFxModulePreset":
			#if os(iOS)
			handleLibrary(session, unit: audioUnit, id: id, method: method, payload: methodPayload)
			#else
			sendError(session: session, id: id, message: "Native library unavailable on macOS AUv3")
			#endif
		case "clientLog":
			let logPayload = methodPayload as? [String: Any]
			let logLevel = logPayload?["level"] as? String ?? "info"
			let logMessage = logPayload?["message"] as? String ?? ""
			os_log("%{public}@: %{public}@", log: czWebViewLog, type: .default, logLevel, logMessage)
			sendResponse(session: session, id: id, result: NSNull())
		case "macroValue":
			guard let payload = methodPayload as? [String: Any], audioUnit.setMacro(payload) else {
				sendError(session: session, id: id, message: "macroValue requires an available engine, index 0–3 and value 0–1")
				return
			}
			sendResponse(session: session, id: id, result: NSNull())
		case "noteOn", "noteOff", "sustain", "pitchBend", "modWheel", "aftertouch", "polyAftertouch", "panic":
			audioUnit.handleEngineEvent(type: method, payload: methodPayload as? [String: Any] ?? [:])
			sendResponse(session: session, id: id, result: NSNull())
		default:
			sendError(session: session, id: id, message: "unknown method: \(method)")
		}
	}

	#if os(iOS)
	private func handleLibrary(_ session: WebEditorSession, unit: CosmoPD101AUv3Ext_macOSExtensionAudioUnit,
		id: Int, method: String, payload: Any?) {
		var request: [String: Any] = ["method": method]
		request["payload"] = payload
		guard let root = unit.libraryRoot,
			let data = try? JSONSerialization.data(withJSONObject: request),
			let message = String(data: data, encoding: .utf8) else {
			sendError(session: session, id: id, message: "Shared preset library unavailable")
			return
		}
		let notification = Self.libraryNotification
		Self.libraryQueue.async { [weak self, weak session] in
			let response = root.withCString { path in
				message.withCString { cosmo_pd101_ffi_library(path, $0) }
			}
			let bytes = response.map { Data(bytes: $0, count: strlen($0)) }
			if let response { cosmo_pd101_ffi_free_library_response(response) }
			DispatchQueue.main.async {
				let reply = bytes.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
				guard let result = reply?["result"] else {
					if let self, let session {
						self.sendError(session: session, id: id, message: reply?["error"] as? String ?? "Preset library operation failed")
					}
					return
				}
				let reads = ["getPresetLibrary", "loadPreset", "exportPreset", "listFxModulePresets"]
				if !reads.contains(method), method != "migrateWebLibrary" || result as? Bool == true {
					notify_post(notification)
				}
				guard let self, let session, session === self.currentSession else { return }
				if method == "loadPreset" {
					guard let entry = result as? [String: Any], let params = entry["params"],
						let name = entry["presetName"] as? String,
						let data = try? JSONSerialization.data(withJSONObject: params),
						let json = String(data: data, encoding: .utf8),
						unit.setParamsJson(json, notifyWebView: true, cutVoices: true) else {
						self.sendError(session: session, id: id, message: "Could not apply preset")
						return
					}
					unit.currentPreset = nil
					unit.instrumentSession.presetSession = ["loadedPresetId": entry["id"] ?? NSNull(), "activePresetNameBase": name, "isDirty": false]
					self.sendResponse(session: session, id: id, result: ["presetName": name])
				} else {
					self.sendResponse(session: session, id: id, result: result)
				}
			}
		}
	}
	#endif

	private func installEditorSession(reason: String) {
		guard isViewLoaded else { return }
		if let currentSession {
			currentSession.layout(bounds: view.bounds, reason: reason)
			return
		}

		let session = WebEditorSession(
			delegate: self,
			hostContext: currentHostContext(),
			bundle: Bundle(for: AudioUnitViewController.self),
			log: czVCLog
		)
		currentSession = session
		#if os(iOS)
		if libraryToken < 0 {
			notify_register_dispatch(Self.libraryNotification, &libraryToken, .main) { [weak self] _ in
				self?.currentSession?.libraryChanged()
			}
		}
		#endif
		if globalSettingsToken < 0 {
			notify_register_dispatch(GlobalSettingsStore.globalSettingsNotification, &globalSettingsToken, .main) { [weak self] _ in
				self?.currentSession?.pushGlobalSettings(GlobalSettingsStore.shared.loadUiSettings())
			}
		}
		if standaloneAudioStatusToken < 0 {
			notify_register_dispatch(StandaloneAppSettings.audioStatusChangedNotification, &standaloneAudioStatusToken, .main) { [weak self] _ in
				guard let self, self.currentHostContext().supportsStandaloneAppSettings else { return }
				self.currentSession?.pushStandaloneAppSettings(StandaloneAppSettings.load())
			}
		}
		if midiLearnToken < 0 {
			notify_register_dispatch(GlobalSettingsStore.midiLearnNotification, &midiLearnToken, .main) { [weak self] _ in
				guard let self else { return }
				self.midiLearnState.version += 1
				self.currentSession?.pushMidiLearnState(self.midiLearnState.payload())
			}
		}
		session.install(in: view, bounds: view.bounds)
		logSizing(reason)
	}

	private func destroyEditorSession(reason: String) {
		(audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit)?.armMidiLearn(nil)
		midiLearnState = MidiLearnState()
		currentSession?.destroy(reason: reason)
		currentSession = nil
	}

	private func replaceEditorSession(_ session: WebEditorSession, reason: String) {
		guard session === currentSession else { return }
		guard shouldRecreateWebView(reason: reason) else {
			destroyEditorSession(reason: "\(reason):recreateLimit")
			return
		}
		destroyEditorSession(reason: reason)
		installEditorSession(reason: reason)
	}

	private func shouldRecreateWebView(reason: String) -> Bool {
		let now = Date()
		if let lastWebViewRecreateAt, now.timeIntervalSince(lastWebViewRecreateAt) <= 8 {
			webViewRecreateCountInWindow += 1
		} else {
			webViewRecreateCountInWindow = 1
		}
		lastWebViewRecreateAt = now

		guard webViewRecreateCountInWindow <= 3 else {
			os_log(
				"webEditorSession recreate suppressed reason=%{public}@ count=%{public}d instance=%{public}@",
				log: czVCLog,
				type: .fault,
				reason,
				webViewRecreateCountInWindow,
				instanceID
			)
			return false
		}

		return true
	}

	private func currentHostContext() -> WebEditorHostContext {
		if
			let cosmoAudioUnit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit,
			cosmoAudioUnit.isStandaloneHostPresentation
		{
			return WebEditorHostContext(
				runtimeMode: "standalone",
				fitMode: "fit-bounds",
				supportsStandaloneAppSettings: true
			)
		}
		return WebEditorHostContext(
			runtimeMode: cosmoAuv3RuntimeMode,
			fitMode: cosmoAuv3FitMode,
			supportsStandaloneAppSettings: cosmoAuv3SupportsStandaloneAppSettings
		)
	}

	func webEditorSessionDidReceiveMessage(_ session: WebEditorSession, payload: [String: Any]) {
		handleSessionMessage(session, payload: payload)
	}

	func webEditorSessionDidBecomeReady(_ session: WebEditorSession) {
		guard session === currentSession else { return }
		os_log(
			"webEditorSession ready instance=%{public}@ session=%{public}@",
			log: czVCLog,
			type: .default,
			instanceID,
			session.id.uuidString
		)
		session.publishHostContext(currentHostContext(), reason: "webReady")
		session.layout(bounds: view.bounds, reason: "webReady")
		logSizing("webReady")
		pushCurrentStateToSession(session, reason: "webReady")
		session.pushTelemetryUpdates()
		removeInactiveSnapshot(reason: "webReady")
	}

	func webEditorSessionDidRequestReplacement(_ session: WebEditorSession, reason: String) {
		replaceEditorSession(session, reason: reason)
	}

	func webEditorSessionNeedsScopeFrame(_ session: WebEditorSession) -> ScopeBinaryFrame? {
		guard session === currentSession else { return nil }
		guard let audioUnit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit else { return nil }
		let scope = audioUnit.scopeData()
		return ScopeBinaryFrame(samples: scope.samples, sampleRate: scope.sampleRate, hz: scope.hz)
	}

	func webEditorSessionNeedsTelemetryScript(
		_ session: WebEditorSession,
		telemetryController: TelemetryController,
		forceChannels: Set<TelemetryChannel>
	) -> String? {
		guard session === currentSession else { return nil }
		guard let audioUnit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit else { return nil }
		return telemetryScript(audioUnit: audioUnit, telemetryController: telemetryController, forceChannels: forceChannels)
	}

	private func logSizing(_ reason: String) {
		guard Self.isSizingDebugEnabled else { return }
		guard isViewLoaded else { return }

		#if os(iOS)
		let window = view.window
		let scene = window?.windowScene
		let screenBounds = scene?.screen.bounds ?? window?.screen.bounds ?? .zero
		let minSize = scene?.sizeRestrictions?.minimumSize ?? .zero
		let geometry: String
		if #available(iOS 16.0, *) {
			geometry = String(describing: scene?.effectiveGeometry)
		} else {
			geometry = "unavailable"
		}
		os_log(
			"size[%{public}@] view.bounds=%{public}@ view.frame=%{public}@ preferred=%{public}@ safeArea=%{public}@ window.bounds=%{public}@ window.frame=%{public}@ screen.bounds=%{public}@ effectiveGeometry=%{public}@ minSize=%{public}@",
			log: czVCLog,
			type: .default,
			reason,
			NSCoder.string(for: view.bounds),
			NSCoder.string(for: view.frame),
			NSCoder.string(for: preferredContentSize),
			NSCoder.string(for: view.safeAreaInsets),
			NSCoder.string(for: window?.bounds ?? .zero),
			NSCoder.string(for: window?.frame ?? .zero),
			NSCoder.string(for: screenBounds),
			geometry,
			NSCoder.string(for: minSize)
		)
		#else
		let window = view.window
		let screenFrame = window?.screen?.frame ?? .zero
		os_log(
			"size[%{public}@] view.bounds=%{public}@ view.frame=%{public}@ preferred=%{public}@ window.frame=%{public}@ screen.frame=%{public}@",
			log: czVCLog,
			type: .default,
			reason,
			NSStringFromRect(view.bounds),
			NSStringFromRect(view.frame),
			NSStringFromSize(preferredContentSize),
			NSStringFromRect(window?.frame ?? .zero),
			NSStringFromRect(screenFrame)
		)
		#endif
	}

	private func applyStandaloneAppSettings(_ settings: [String: Any], to audioUnit: CosmoPD101AUv3Ext_macOSExtensionAudioUnit) {
		guard currentHostContext().supportsStandaloneAppSettings else { return }
		let midiChannel = StandaloneAppSettings.clampMidiChannel(settings["midiChannel"] as? Int ?? StandaloneAppSettings.defaultMidiChannel)
		let bufferSize = StandaloneAppSettings.clampBufferSize(settings["bufferSize"] as? Int ?? StandaloneAppSettings.defaultBufferSize)
		audioUnit.setMidiChannel(midiChannel)
		os_log(
			.default,
			log: czVCLog,
			"standalone app settings applied midiChannel=%d bufferSize=%d keepBackground=%{public}@",
			midiChannel,
			bufferSize,
			(settings["keepRunningInBackground"] as? Bool ?? StandaloneAppSettings.defaultKeepRunningInBackground) ? "true" : "false"
		)
	}

	private func sendResponse(session: WebEditorSession, id: Int, result: Any) {
		guard session === currentSession else { return }
		session.sendResponse(id: id, result: result)
	}

	private func sendError(session: WebEditorSession, id: Int, message: String) {
		guard session === currentSession else { return }
		session.sendError(id: id, message: message)
	}

	private func freezeCurrentSessionForHostInactive() {
		guard isViewLoaded else {
			destroyEditorSession(reason: "hostWillResignActive")
			return
		}

		if let snapshot = currentSession?.makeSnapshotView() {
			removeInactiveSnapshot(reason: "replaceSnapshot")
			snapshot.frame = view.bounds
			#if os(macOS)
			snapshot.autoresizingMask = [.width, .height]
			#else
			snapshot.autoresizingMask = [.flexibleWidth, .flexibleHeight]
			#endif
			view.addSubview(snapshot)
			inactiveSnapshotView = snapshot
			os_log(
				"inactive snapshot installed instance=%{public}@",
				log: czVCLog,
				type: .default,
				instanceID
			)
		}

		destroyEditorSession(reason: "hostWillResignActive")
	}

	private func removeInactiveSnapshot(reason: String) {
		guard let inactiveSnapshotView else { return }
		inactiveSnapshotView.removeFromSuperview()
		self.inactiveSnapshotView = nil
		os_log(
			"inactive snapshot removed reason=%{public}@ instance=%{public}@",
			log: czVCLog,
			type: .default,
			reason,
			instanceID
		)
	}

	/// Pushes updated engine params and optional preset metadata to the WebView.
	/// Called when native-side state changes (factory preset selection, state restore).
	private func pushStateToCurrentSession(_ paramsJson: String, selectedPresetName: String? = nil) {
		guard let session = currentSession else { return }
		pushStateToSession(session, paramsJson: paramsJson, selectedPresetName: selectedPresetName)
	}

	private func pushStateToSession(_ session: WebEditorSession, paramsJson: String, selectedPresetName: String? = nil) {
		guard session === currentSession else { return }
		pushStateCount += 1

		os_log(
			"pushStateToSession #%{public}d instance=%{public}@ session=%{public}@ bytes=%{public}d preset=%{public}@",
			log: czVCLog,
			type: .default,
			pushStateCount,
			instanceID,
			session.id.uuidString,
			paramsJson.utf8.count,
			selectedPresetName ?? "nil"
		)

		session.pushParams(json: paramsJson, selectedPresetName: selectedPresetName)
	}

	private func setTelemetrySubscription(_ channel: TelemetryChannel, active: Bool, session: WebEditorSession) {
		guard session === currentSession else { return }
		let changed = session.setTelemetrySubscription(channel, active: active)
		os_log(
			"telemetry subscription channel=%{public}@ active=%{public}d changed=%{public}d instance=%{public}@ session=%{public}@",
			log: czVCLog,
			type: .default,
			channel.rawValue,
			active,
			changed,
			instanceID,
			session.id.uuidString
		)
	}

	@objc private func handleHostDidBecomeActive(_ notification: Notification) {
		DispatchQueue.main.async { [weak self] in
			guard let self else { return }

			let inactiveSeconds = self.hostInactiveAt.map { Date().timeIntervalSince($0) } ?? -1

			os_log(
				"host did become active instance=%{public}@ inactiveSeconds=%{public}.2f",
				log: czVCLog,
				type: .default,
				self.instanceID,
				inactiveSeconds
			)

			if self.isViewLoaded {
				self.installEditorSession(reason: "hostDidBecomeActive")
			}
			let resumedSession = self.currentSession
			// Short hold allows WebKit to resume WebContent before any JS eval.
			DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { [weak self, weak resumedSession] in
				guard let self, let resumedSession, resumedSession === self.currentSession else { return }
				resumedSession.clearResumeHold()
				os_log(
					"host active resume hold cleared instance=%{public}@ session=%{public}@",
					log: czVCLog,
					type: .default,
					self.instanceID,
					resumedSession.id.uuidString
				)
			}
		}
	}

	@objc private func handleHostWillResignActive(_ notification: Notification) {
		DispatchQueue.main.async { [weak self] in
			guard let self else { return }

			self.hostInactiveAt = Date()
			os_log(
				"host will resign active instance=%{public}@",
				log: czVCLog,
				type: .default,
				self.instanceID
			)
			self.freezeCurrentSessionForHostInactive()
		}
	}

	private func pushCurrentStateToSession(_ session: WebEditorSession, reason: String) {
		guard session === currentSession else { return }
		guard let audioUnit = audioUnit as? CosmoPD101AUv3Ext_macOSExtensionAudioUnit else { return }
		guard let json = audioUnit.paramsJson() else { return }

		os_log(
			"pushCurrentStateToSession reason=%{public}@ instance=%{public}@ session=%{public}@",
			log: czVCLog,
			type: .default,
			reason,
			instanceID,
			session.id.uuidString
		)

		pushStateToSession(session, paramsJson: json)
	}

	private func telemetryScript(
		audioUnit: CosmoPD101AUv3Ext_macOSExtensionAudioUnit,
		telemetryController: TelemetryController,
		forceChannels: Set<TelemetryChannel> = []
	) -> String? {
		guard !telemetryController.activeChannels.isEmpty else {
			return nil
		}

		var script = ""

		if telemetryController.hasChannel(.runtimeVoiceStates) {
			let next = audioUnit.runtimeVoiceStatesJson() ?? "[]"
			if telemetryController.shouldPush(channel: .runtimeVoiceStates, value: next, force: forceChannels.contains(.runtimeVoiceStates)) {
				appendJavascriptJsonCallback(&script, functionName: "__czOnRuntimeVoiceStates", json: next)
			}
		}

		if telemetryController.hasChannel(.runtimeModSources) {
			let next = audioUnit.runtimeModSourcesJson() ?? "{}"
			if telemetryController.shouldPush(channel: .runtimeModSources, value: next, force: forceChannels.contains(.runtimeModSources)) {
				appendJavascriptJsonCallback(&script, functionName: "__czOnRuntimeModSources", json: next)
			}
		}

		if telemetryController.hasChannel(.transport), let next = transportInfoJson(audioUnit) {
			if telemetryController.shouldPush(channel: .transport, value: next, force: forceChannels.contains(.transport)) {
				appendJavascriptJsonCallback(&script, functionName: "__czOnTransport", json: next)
			}
		}

		guard !script.isEmpty else {
			return nil
		}
		return script
	}

	private func appendJavascriptJsonCallback(_ script: inout String, functionName: String, json: String) {
		let container = ["payload": json]
		guard let data = try? JSONSerialization.data(withJSONObject: container, options: [.sortedKeys]),
			let encoded = String(data: data, encoding: .utf8) else {
			return
		}
		script += "window.\(functionName)?.(\(encoded).payload);"
	}

	private func transportInfoJson(_ audioUnit: CosmoPD101AUv3Ext_macOSExtensionAudioUnit) -> String? {
		guard let data = try? JSONSerialization.data(withJSONObject: audioUnit.transportInfo(), options: [.sortedKeys]),
			let json = String(data: data, encoding: .utf8) else {
			return nil
		}
		return json
	}

	private func currentPresetSession(for audioUnit: CosmoPD101AUv3Ext_macOSExtensionAudioUnit) -> [String: Any] {
		let stored = audioUnit.instrumentSession.presetSession
		let preset = audioUnit.currentPreset
		let fallback: Any = preset.map { audioUnit.factoryID(Int($0.number)) } as Any? ?? NSNull()
		let loaded = stored["loadedPresetId"] ?? fallback
		let active = stored["activePresetId"] ?? loaded
		let name = stored["activePresetNameBase"] as? String ?? preset?.name ?? "Current State"
		let dirty = stored["isDirty"] as? Bool ?? false
		return [
			"activePresetId": active,
			"loadedPresetId": loaded,
			"activePresetNameBase": name,
			"isDirty": dirty,
		]
	}

	private func presetLibraryEntries(for audioUnit: AUAudioUnit) -> [[String: Any]] {
		(audioUnit.factoryPresets ?? []).enumerated().map { index, preset in
			[
				"id": presetId(for: preset) ?? String(index),
				"name": preset.name,
				"source": "cosmo-factory",
				"author": "",
				"description": "",
				"starred": false,
				"sortIndex": index,
				"bankId": NSNull(),
				"bankName": NSNull(),
				"favorite": false,
				"tags": [],
			]
		}
	}

	private func preset(for audioUnit: AUAudioUnit, id: String) -> AUAudioUnitPreset? {
		(audioUnit.factoryPresets ?? []).first { presetId(for: $0) == id }
	}

	private func presetId(for preset: AUAudioUnitPreset?) -> String? {
		guard let preset else { return nil }
		return String(Int(preset.number))
	}
}

	private struct MidiLearnBinding: Equatable {
		let paramKey: String
		let channel: Int
		let cc: Int

		init(paramKey: String, channel: Int, cc: Int) {
			self.paramKey = paramKey
			self.channel = channel
			self.cc = cc
		}

		init?(payload: [String: Any]) {
			guard
				let paramKey = payload["paramKey"] as? String,
				let channel = payload["channel"] as? Int,
				let cc = payload["cc"] as? Int
			else {
				return nil
			}
			self.init(paramKey: paramKey, channel: channel, cc: cc)
		}

		var payload: [String: Any] {
			[
				"paramKey": paramKey,
				"channel": channel,
				"cc": cc,
			]
		}
	}

	private struct MidiLearnState {
		var learnMode = false
		var pendingParamKey: String?
		var version = 0

		func payload() -> [String: Any] {
			[
				"learnMode": learnMode,
				"pendingParamKey": pendingParamKey ?? NSNull(),
				"bindings": GlobalSettingsStore.shared.loadMidiBindings(),
				"version": version + GlobalSettingsStore.shared.midiBindingsVersion,
			]
		}
	}
