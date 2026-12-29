import CosmoPd101AUv3Support
import Testing

private func decode(_ words: [UInt32]) -> [DecodedMidi1Message] {
	var messages: [DecodedMidi1Message] = []
	words.withUnsafeBufferPointer { buffer in
		guard let base = buffer.baseAddress else { return }
		UniversalMidiPacketDecoder.decodeWords(base, count: buffer.count) { message in
			messages.append(message)
		}
	}
	return messages
}

@Test func decodesMidi1UmpChannelVoice() {
	let noteOn: UInt32 = (0x2 << 28) | (0x90 << 16) | (60 << 8) | 100
	let noteOff: UInt32 = (0x2 << 28) | (0x80 << 16) | (60 << 8) | 0
	#expect(decode([noteOn, noteOff]) == [
		DecodedMidi1Message(status: 0x90, data1: 60, data2: 100),
		DecodedMidi1Message(status: 0x80, data1: 60, data2: 0),
	])
}

@Test func decodesMidi2NoteOnOffAndPreservesMinimumNonZeroVelocity() {
	// Channel 1 Note On, note 64, full 16-bit velocity (0xFFFF)
	let noteOnFull: [UInt32] = [(0x4 << 28) | (0x91 << 16) | (64 << 8), 0xFFFF_0000]
	// Very soft non-zero 16-bit velocity (0x0001) must clamp to 1, not 0.
	let noteOnSoft: [UInt32] = [(0x4 << 28) | (0x90 << 16) | (60 << 8), 0x0001_0000]
	// Note Off, note 64
	let noteOff: [UInt32] = [(0x4 << 28) | (0x81 << 16) | (64 << 8), 0x8000_0000]

	#expect(decode(noteOnFull + noteOnSoft + noteOff) == [
		DecodedMidi1Message(status: 0x91, data1: 64, data2: 127),
		DecodedMidi1Message(status: 0x90, data1: 60, data2: 1),
		DecodedMidi1Message(status: 0x81, data1: 64, data2: 64),
	])
}

@Test func decodesMidi2ControlChangeAftertouchAndPitchBend() {
	// CC 74 on ch 0, value ~50% (0x80000000 -> 64)
	let cc: [UInt32] = [(0x4 << 28) | (0xB0 << 16) | (74 << 8), 0x8000_0000]
	// Channel pressure on ch 2, max (0xFFFFFFFF -> 127)
	let pressure: [UInt32] = [(0x4 << 28) | (0xD2 << 16), 0xFFFF_FFFF]
	// Pitch bend center (0x80000000 -> 14-bit 0x2000 -> lsb=0, msb=64)
	let bendCenter: [UInt32] = [(0x4 << 28) | (0xE0 << 16), 0x8000_0000]

	#expect(decode(cc + pressure + bendCenter) == [
		DecodedMidi1Message(status: 0xB0, data1: 74, data2: 64),
		DecodedMidi1Message(status: 0xD2, data1: 127, data2: 0),
		DecodedMidi1Message(status: 0xE0, data1: 0, data2: 64),
	])
}

@Test func skipsMultiWordNonChannelPacketsWithoutMisaligningNextPacket() {
	// 2-word SysEx (type 0x3) whose second word happens to start with 0x2 (looks like MIDI 1.0 if misaligned)
	let sysex: [UInt32] = [0x3000_0000, (0x2 << 28) | (0x90 << 16) | (72 << 8) | 127]
	// Followed by a real MIDI 2.0 Note On (note 60)
	let noteOn: [UInt32] = [(0x4 << 28) | (0x90 << 16) | (60 << 8), 0x8000_0000]

	#expect(decode(sysex + noteOn) == [
		DecodedMidi1Message(status: 0x90, data1: 60, data2: 64),
	])
}
