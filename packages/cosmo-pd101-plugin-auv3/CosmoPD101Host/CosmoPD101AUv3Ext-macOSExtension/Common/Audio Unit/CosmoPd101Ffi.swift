import Foundation

public typealias CosmoPd101FfiEngineRef = OpaquePointer

public extension CosmoPd101FfiStatus {
	static var ok: Self { CosmoPd101FfiStatusOk }
	static var nullPointer: Self { CosmoPd101FfiStatusNullPointer }
	static var invalidArgument: Self { CosmoPd101FfiStatusInvalidArgument }
	static var bufferTooSmall: Self { CosmoPd101FfiStatusBufferTooSmall }
	static var jsonError: Self { CosmoPd101FfiStatusJsonError }
	static var queueFull: Self { CosmoPd101FfiStatusQueueFull }
	static var concurrentRender: Self { CosmoPd101FfiStatusConcurrentRender }
}
