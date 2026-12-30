import Foundation
import Testing
@testable import CosmoPd101AUv3Support

private func makeIsolatedDefaults() -> (UserDefaults, String) {
    let suite = "dev.purraudio.cosmo-pd101.tests.\(UUID().uuidString)"
    let defaults = UserDefaults(suiteName: suite)!
    return (defaults, suite)
}

@Test func globalUiSettingsDefaultsPatchAndNormalization() {
    let (defaults, suite) = makeIsolatedDefaults()
    defer { defaults.removePersistentDomain(forName: suite) }

    let store = GlobalSettingsStore(defaults: defaults)
    let initial = store.loadUiSettings()
    #expect(initial["scopeColorTheme"] as? String == "vintage")
    #expect(initial["keyboardInputMode"] as? String == "velocity")
    #expect(initial["pcKeyboardOverlayVisible"] as? Bool == false)
    #expect(initial["velocityCurve"] as? Double == 0.0)
    #expect(store.loadVelocityCurve() == 0.0)

    let first = store.updateUiSettings(patch: ["scopeColorTheme": "jade"])
    #expect(first["scopeColorTheme"] as? String == "jade")
    #expect(first["keyboardInputMode"] as? String == "velocity")
    #expect(first["pcKeyboardOverlayVisible"] as? Bool == false)
    #expect(first["velocityCurve"] as? Double == 0.0)

    let second = store.updateUiSettings(patch: [
        "keyboardInputMode": "aftertouch",
        "pcKeyboardOverlayVisible": true,
        "velocityCurve": 0.5,
    ])
    #expect(second["scopeColorTheme"] as? String == "jade")
    #expect(second["keyboardInputMode"] as? String == "aftertouch")
    #expect(second["pcKeyboardOverlayVisible"] as? Bool == true)
    #expect(second["velocityCurve"] as? Double == 0.5)

    let reloaded = GlobalSettingsStore(defaults: defaults).loadUiSettings()
    #expect(reloaded["scopeColorTheme"] as? String == "jade")
    #expect(reloaded["keyboardInputMode"] as? String == "aftertouch")
    #expect(reloaded["pcKeyboardOverlayVisible"] as? Bool == true)
    #expect(reloaded["velocityCurve"] as? Double == 0.5)
    #expect(GlobalSettingsStore(defaults: defaults).loadVelocityCurve() == 0.5)

    let normalized = store.updateUiSettings(patch: [
        "scopeColorTheme": "classic",
        "keyboardInputMode": "unknown",
        "velocityCurve": 2.5,
    ])
    #expect(normalized["scopeColorTheme"] as? String == "vintage")
    #expect(normalized["keyboardInputMode"] as? String == "velocity")
    #expect(normalized["velocityCurve"] as? Double == 1.0)

    let nonFinite = store.updateUiSettings(patch: [
        "velocityCurve": Double.nan,
    ])
    #expect(nonFinite["velocityCurve"] as? Double == 0.0)
}

@Test func globalMidiBindingsDefaultPersistAndAllowEmptyClear() {
    let (defaults, suite) = makeIsolatedDefaults()
    defer { defaults.removePersistentDomain(forName: suite) }

    let store = GlobalSettingsStore(defaults: defaults)
    let initial = store.loadMidiBindings()
    #expect(initial.count == 4)
    #expect(initial.first?["paramKey"] as? String == "macro1")

    let custom: [[String: Any]] = [
        ["paramKey": "volume", "channel": 1, "cc": 7],
        ["paramKey": "invalid", "channel": 99, "cc": 7],
    ]
    store.saveMidiBindings(custom)
    let reloaded = GlobalSettingsStore(defaults: defaults).loadMidiBindings()
    #expect(reloaded.count == 1)
    #expect(reloaded.first?["paramKey"] as? String == "volume")
    #expect(reloaded.first?["cc"] as? Int == 7)

    store.saveMidiBindings([])
    let cleared = GlobalSettingsStore(defaults: defaults).loadMidiBindings()
    #expect(cleared.isEmpty)
}
