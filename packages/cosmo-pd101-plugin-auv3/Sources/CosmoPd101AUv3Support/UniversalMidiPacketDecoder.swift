import Foundation

public struct DecodedMidi1Message: Equatable, Sendable {
	public let status: UInt8
	public let data1: UInt8
	public let data2: UInt8

	public init(status: UInt8, data1: UInt8, data2: UInt8) {
		self.status = status
		self.data1 = data1
		self.data2 = data2
	}
}

public enum UniversalMidiPacketDecoder {
	/// Word length (in 32-bit words) defined by the MIDI 2.0 UMP specification.
	public static func wordCount(forMessageType messageType: UInt32) -> Int {
		switch messageType & 0xF {
		case 0x0, 0x1, 0x2, 0x6, 0x7:
			return 1
		case 0x3, 0x4, 0x8, 0x9, 0xA:
			return 2
		case 0xB, 0xC:
			return 3
		default:
			return 4
		}
	}

	/// Decodes a sequence of 32-bit UMP words (both MIDI 1.0 `0x2` and MIDI 2.0
	/// Channel Voice `0x4`) from an arbitrarily aligned raw pointer without
	/// allocating. Required because `AUMIDIEventList.eventList` is only 4-byte
	/// aligned inside `AURenderEvent`.
	public static func decodeRawWords(
		_ rawWords: UnsafeRawPointer,
		count: Int,
		emit: (DecodedMidi1Message) -> Void
	) {
		var index = 0
		while index < count {
			let word0 = rawWords.loadUnaligned(
				fromByteOffset: index * MemoryLayout<UInt32>.stride,
				as: UInt32.self
			)
			let messageType = (word0 >> 28) & 0xF
			let packetWords = wordCount(forMessageType: messageType)
			guard index + packetWords <= count else { break }

			switch messageType {
			case 0x2:
				let status = UInt8((word0 >> 16) & 0xFF)
				let data1 = UInt8((word0 >> 8) & 0x7F)
				let data2 = UInt8(word0 & 0x7F)
				emit(DecodedMidi1Message(status: status, data1: data1, data2: data2))
			case 0x4:
				let word1 = rawWords.loadUnaligned(
					fromByteOffset: (index + 1) * MemoryLayout<UInt32>.stride,
					as: UInt32.self
				)
				if let decoded = decodeMidi2ChannelVoice(word0: word0, word1: word1) {
					emit(decoded)
				}
			default:
				break
			}

			index += packetWords
		}
	}

	/// Decodes a sequence of 32-bit UMP words (both MIDI 1.0 `0x2` and MIDI 2.0
	/// Channel Voice `0x4`) into MIDI 1.0 channel messages without allocating.
	public static func decodeWords(
		_ words: UnsafePointer<UInt32>,
		count: Int,
		emit: (DecodedMidi1Message) -> Void
	) {
		decodeRawWords(UnsafeRawPointer(words), count: count, emit: emit)
	}

	public static func decodeMidi2ChannelVoice(
		word0: UInt32,
		word1: UInt32
	) -> DecodedMidi1Message? {
		let status = UInt8((word0 >> 16) & 0xFF)
		let opcode = status & 0xF0
		let index = UInt8((word0 >> 8) & 0x7F)

		switch opcode {
		case 0x80:
			let vel7 = UInt8((word1 >> 25) & 0x7F)
			return DecodedMidi1Message(status: status, data1: index, data2: vel7)
		case 0x90:
			let vel16 = (word1 >> 16) & 0xFFFF
			var vel7 = UInt8(vel16 >> 9)
			// MIDI 2.0 spec: non-zero 16-bit Note On velocity must not downconvert to 0.
			if vel16 > 0 && vel7 == 0 {
				vel7 = 1
			}
			return DecodedMidi1Message(status: status, data1: index, data2: vel7)
		case 0xA0, 0xB0:
			let value7 = UInt8((word1 >> 25) & 0x7F)
			return DecodedMidi1Message(status: status, data1: index, data2: value7)
		case 0xD0:
			let pressure7 = UInt8((word1 >> 25) & 0x7F)
			return DecodedMidi1Message(status: status, data1: pressure7, data2: 0)
		case 0xE0:
			let bend14 = (word1 >> 18) & 0x3FFF
			let lsb = UInt8(bend14 & 0x7F)
			let msb = UInt8((bend14 >> 7) & 0x7F)
			return DecodedMidi1Message(status: status, data1: lsb, data2: msb)
		default:
			return nil
		}
	}
}
