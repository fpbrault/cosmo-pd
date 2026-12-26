import Foundation
import Testing
@testable import CosmoPd101AUv3Support

@Test func documentRoundTripAndLegacyRestore() throws {
    let unit = InstrumentSession()
    unit.presetSession = ["loadedPresetId": "deleted", "activePresetNameBase": "Pad", "isDirty": true]
    unit.editorState = ["scopeCycles": 3, "keyboardVisible": false, "range": NSNull()]
    unit.midiBindings = [["paramKey": "macro1", "channel": 2, "cc": 44]]
    let state: [String: Any] = [InstrumentSession.documentKey: try #require(unit.documentData()), "CzParamsJson": "sound"]
    let plist = try PropertyListSerialization.data(fromPropertyList: state, format: .binary, options: 0)
    let decoded = try #require(PropertyListSerialization.propertyList(from: plist, format: nil) as? [String: Any])
    let restored = InstrumentSession()
    restored.restore(decoded[InstrumentSession.documentKey] as? Data)
    #expect(restored.presetSession["loadedPresetId"] as? String == "deleted")
    #expect(restored.presetSession["isDirty"] as? Bool == true)
    #expect(restored.editorState["scopeCycles"] as? Int == 3)
    #expect(restored.editorState["range"] is NSNull)
    #expect(restored.midiBindings.first?["cc"] as? Int == 44)
    restored.restore(nil)
    #expect(restored.editorState.isEmpty && restored.presetSession.isEmpty && restored.midiBindings.isEmpty)
    #expect(!unit.midiBindings.isEmpty)
    restored.restore(Data("broken".utf8))
    #expect(restored.editorState.isEmpty)
}
