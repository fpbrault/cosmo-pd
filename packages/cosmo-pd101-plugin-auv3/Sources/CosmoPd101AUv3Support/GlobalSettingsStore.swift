import Foundation

public final class GlobalSettingsStore: @unchecked Sendable {
    public static let appGroupId = "group.dev.purraudio.cosmo-pd101"
    public static let globalSettingsNotification = "group.dev.purraudio.cosmo-pd101.globalSettingsChanged"
    public static let midiLearnNotification = "group.dev.purraudio.cosmo-pd101.midiLearnChanged"

    public static let uiSettingsKey = "com.cosmo.pd101.globalSettings"
    public static let midiBindingsKey = "com.cosmo.pd101.midiLearnBindings"

    public static let defaultScopeColorTheme = "vintage"
    public static let defaultKeyboardInputMode = "velocity"
    public static let defaultPcKeyboardOverlayVisible = false
    public static let defaultVelocityCurve: Double = 0.0

    public static var defaultMidiBindings: [[String: Any]] {
        [
            ["paramKey": "macro1", "channel": 0, "cc": 8],
            ["paramKey": "macro2", "channel": 0, "cc": 41],
            ["paramKey": "macro3", "channel": 0, "cc": 42],
            ["paramKey": "macro4", "channel": 0, "cc": 43],
        ]
    }

    public static let shared = GlobalSettingsStore(
        defaults: UserDefaults(suiteName: appGroupId) ?? .standard
    )

    private static let validThemes: Set<String> = ["vintage", "amber", "plasma", "jade"]
    private static let validKeyboardInputModes: Set<String> = ["velocity", "aftertouch"]

    private let lock = NSLock()
    private let defaults: UserDefaults
    private var midiVersionCounter = 0

    public init(defaults: UserDefaults) {
        self.defaults = defaults
    }

    public var midiBindingsVersion: Int {
        lock.withLock { midiVersionCounter }
    }

    public static func normalizeScopeColorTheme(_ value: Any?) -> String {
        guard let raw = value as? String else { return defaultScopeColorTheme }
        if raw == "classic" { return "vintage" }
        return validThemes.contains(raw) ? raw : defaultScopeColorTheme
    }

    public static func normalizeKeyboardInputMode(_ value: Any?) -> String {
        guard let raw = value as? String else { return defaultKeyboardInputMode }
        return validKeyboardInputModes.contains(raw) ? raw : defaultKeyboardInputMode
    }

    public static func normalizeVelocityCurve(_ value: Any?) -> Double {
        guard let number = value as? NSNumber,
            CFGetTypeID(number) != CFBooleanGetTypeID()
        else {
            return defaultVelocityCurve
        }
        let raw = number.doubleValue
        guard raw.isFinite else { return defaultVelocityCurve }
        let clamped = max(-1.0, min(1.0, raw))
        return abs(clamped) < 1e-6 ? 0.0 : clamped
    }

    public func loadVelocityCurve() -> Float {
        Float(loadUiSettings()["velocityCurve"] as? Double ?? Self.defaultVelocityCurve)
    }

    public func loadUiSettings() -> [String: Any] {
        lock.withLock {
            loadUiSettingsLocked()
        }
    }

    @discardableResult
    public func updateUiSettings(patch: [String: Any]) -> [String: Any] {
        lock.withLock {
            var current = loadUiSettingsLocked()
            if let theme = patch["scopeColorTheme"] {
                current["scopeColorTheme"] = Self.normalizeScopeColorTheme(theme)
            }
            if let mode = patch["keyboardInputMode"] {
                current["keyboardInputMode"] = Self.normalizeKeyboardInputMode(mode)
            }
            if let visible = patch["pcKeyboardOverlayVisible"] as? Bool {
                current["pcKeyboardOverlayVisible"] = visible
            }
            if let curve = patch["velocityCurve"] {
                current["velocityCurve"] = Self.normalizeVelocityCurve(curve)
            }
            if JSONSerialization.isValidJSONObject(current),
                let data = try? JSONSerialization.data(withJSONObject: current)
            {
                defaults.set(data, forKey: Self.uiSettingsKey)
            }
            return current
        }
    }

    public func loadMidiBindings() -> [[String: Any]] {
        lock.withLock {
            guard let data = defaults.data(forKey: Self.midiBindingsKey) else {
                return Self.defaultMidiBindings
            }
            guard let decoded = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else {
                return Self.defaultMidiBindings
            }
            return Self.normalizeMidiBindings(decoded)
        }
    }

    public func saveMidiBindings(_ bindings: [[String: Any]]) {
        lock.withLock {
            let normalized = Self.normalizeMidiBindings(bindings)
            if JSONSerialization.isValidJSONObject(normalized),
                let data = try? JSONSerialization.data(withJSONObject: normalized)
            {
                defaults.set(data, forKey: Self.midiBindingsKey)
            }
            midiVersionCounter += 1
        }
    }

    private func loadUiSettingsLocked() -> [String: Any] {
        let decoded = defaults.data(forKey: Self.uiSettingsKey)
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
        return [
            "scopeColorTheme": Self.normalizeScopeColorTheme(decoded?["scopeColorTheme"]),
            "keyboardInputMode": Self.normalizeKeyboardInputMode(decoded?["keyboardInputMode"]),
            "pcKeyboardOverlayVisible": decoded?["pcKeyboardOverlayVisible"] as? Bool
                ?? Self.defaultPcKeyboardOverlayVisible,
            "velocityCurve": Self.normalizeVelocityCurve(decoded?["velocityCurve"]),
        ]
    }

    private static func normalizeMidiBindings(_ bindings: [[String: Any]]) -> [[String: Any]] {
        bindings.compactMap { entry in
            guard
                let paramKey = entry["paramKey"] as? String,
                let channel = entry["channel"] as? Int,
                let cc = entry["cc"] as? Int,
                (-1...15).contains(channel),
                (0...127).contains(cc)
            else {
                return nil
            }
            return [
                "paramKey": paramKey,
                "channel": channel,
                "cc": cc,
            ]
        }
    }
}
