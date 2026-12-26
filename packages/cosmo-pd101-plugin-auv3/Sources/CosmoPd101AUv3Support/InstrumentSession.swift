import Foundation

/// One per AU. Only document and editor threads access this lock.
public final class InstrumentSession: @unchecked Sendable {
    public static let documentKey = "CosmoSessionV1"
    private let lock = NSLock()
    private var preset: [String: Any] = [:]
    private var editor: [String: Any] = [:]
    private var bindings: [[String: Any]] = []
    private var revision = 0

    public init() {}

    public var presetSession: [String: Any] {
        get { lock.withLock { preset } }
        set { lock.withLock { preset = newValue } }
    }

    public var editorState: [String: Any] {
        get { lock.withLock { editor } }
        set { lock.withLock { editor = newValue } }
    }

    public var midiBindings: [[String: Any]] {
        get { lock.withLock { bindings } }
        set { lock.withLock { bindings = newValue; revision += 1 } }
    }

    public var midiVersion: Int { lock.withLock { revision } }

    // Encode JSON as Data so null IDs and editor values survive property-list hosts.
    public func documentData() -> Data? {
        let snapshot: [String: Any] = lock.withLock {
            ["presetSession": preset, "editorState": editor, "midiBindings": bindings]
        }
        guard JSONSerialization.isValidJSONObject(snapshot) else { return nil }
        return try? JSONSerialization.data(withJSONObject: snapshot)
    }

    public func restore(_ data: Data?) {
        let snapshot = data.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
        lock.withLock {
            preset = snapshot?["presetSession"] as? [String: Any] ?? [:]
            editor = snapshot?["editorState"] as? [String: Any] ?? [:]
            bindings = snapshot?["midiBindings"] as? [[String: Any]] ?? []
            revision += 1
        }
    }
}
