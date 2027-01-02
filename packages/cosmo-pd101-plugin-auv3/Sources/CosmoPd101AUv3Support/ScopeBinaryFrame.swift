import Foundation

public struct ScopeBinaryFrame: Sendable {
	public let samples: [Float]
	public let sampleRate: Float
	public let hz: Float

	public init(samples: [Float], sampleRate: Float, hz: Float) {
		self.samples = samples
		self.sampleRate = sampleRate
		self.hz = hz
	}
}

public struct ScopeBinaryRequest: Equatable, Sendable {
	public static let flagWaveform: UInt32 = 1 << 0
	public static let flagSpectrum: UInt32 = 1 << 1

	public let cycles: Float
	public let flags: UInt32
	public let waveformPoints: UInt16
	public let spectrumBins: UInt16

	public init(
		cycles: Float = 2.0,
		flags: UInt32 = ScopeBinaryRequest.flagWaveform | ScopeBinaryRequest.flagSpectrum,
		waveformPoints: UInt16 = 512,
		spectrumBins: UInt16 = 64
	) {
		self.cycles = cycles.isFinite ? min(16.0, max(0.25, cycles)) : 2.0
		self.flags = flags == 0 ? Self.flagWaveform : flags
		self.waveformPoints = min(1024, max(64, waveformPoints))
		self.spectrumBins = min(128, max(16, spectrumBins))
	}

	public static func from(url: URL) -> ScopeBinaryRequest {
		guard let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
			let items = components.queryItems, !items.isEmpty
		else {
			return ScopeBinaryRequest()
		}

		var cycles: Float = 2.0
		var flags: UInt32 = Self.flagWaveform | Self.flagSpectrum
		var points: UInt16 = 512
		var bins: UInt16 = 64

		for item in items {
			guard let value = item.value else { continue }
			switch item.name {
			case "cycles":
				if let parsed = Float(value) { cycles = parsed }
			case "need":
				switch value {
				case "wave": flags = Self.flagWaveform
				case "spec": flags = Self.flagSpectrum
				case "both": flags = Self.flagWaveform | Self.flagSpectrum
				default: break
				}
			case "points":
				if let parsed = UInt16(value) { points = parsed }
			case "bins":
				if let parsed = UInt16(value) { bins = parsed }
			default:
				break
			}
		}

		return ScopeBinaryRequest(
			cycles: cycles,
			flags: flags,
			waveformPoints: points,
			spectrumBins: bins
		)
	}
}

public enum ScopeBinaryFrameEncoder {
	public static func encode(_ frame: ScopeBinaryFrame?) -> Data {
		guard let frame, !frame.samples.isEmpty else {
			return Data(count: 8)
		}

		var data = Data(capacity: 8 + frame.samples.count * MemoryLayout<Float>.size)
		appendFloat(frame.sampleRate, to: &data)
		appendFloat(frame.hz, to: &data)
		for sample in frame.samples {
			appendFloat(sample, to: &data)
		}
		return data
	}

	private static func appendFloat(_ value: Float, to data: inout Data) {
		var bits = value.bitPattern.littleEndian
		withUnsafeBytes(of: &bits) { bytes in
			data.append(contentsOf: bytes)
		}
	}
}
