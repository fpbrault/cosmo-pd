import type { ScopeFrameMetadata, ScopeRequestHint } from "@cosmo/cosmo-pd101";

/** 4-byte ASCII magic `"CS02"` in little-endian (`0x32305343`). */
export const SCOPE_V2_MAGIC = 0x32305343;
export const SCOPE_V2_HEADER_BYTES = 32;

export const SCOPE_V2_FLAG_SILENT = 1 << 0;
export const SCOPE_V2_FLAG_LOCKED = 1 << 1;
export const SCOPE_V2_FLAG_HOLD = 1 << 2;
export const SCOPE_V2_FLAG_PREWINDOWED = 1 << 3;

export type DecodedScopeFrame = {
	samples: Float32Array;
	sampleRate: number;
	hz: number;
	meta?: ScopeFrameMetadata;
};

/**
 * Decodes either Binary Scope Frame v2 (`CS02`, 32-byte header + optional
 * pre-windowed waveform + optional log-spaced spectrum bins) or legacy v1
 * (`[sampleRate: f32, hz: f32, samples...: f32]`).
 */
export function decodeBinaryScopeFrame(
	buffer: ArrayBuffer,
): DecodedScopeFrame | null {
	if (buffer.byteLength < 8) {
		return null;
	}

	const view = new DataView(buffer);
	if (
		buffer.byteLength >= SCOPE_V2_HEADER_BYTES &&
		view.getUint32(0, true) === SCOPE_V2_MAGIC
	) {
		const seq = view.getUint32(4, true);
		const sampleRate = view.getFloat32(8, true);
		const hz = view.getFloat32(12, true);
		const peak = view.getFloat32(16, true);
		const flags = view.getUint32(20, true);
		const waveformLen = view.getUint16(24, true);
		const spectrumLen = view.getUint16(26, true);
		const waveformCycles = view.getFloat32(28, true);

		const waveformBytes = waveformLen * 4;
		const expectedBytes = SCOPE_V2_HEADER_BYTES + waveformBytes + spectrumLen;
		if (buffer.byteLength < expectedBytes) {
			return null;
		}

		const samples =
			waveformLen > 0
				? new Float32Array(buffer, SCOPE_V2_HEADER_BYTES, waveformLen)
				: new Float32Array(0);
		const logSpectrumBins =
			spectrumLen > 0
				? new Uint8Array(
						buffer,
						SCOPE_V2_HEADER_BYTES + waveformBytes,
						spectrumLen,
					)
				: undefined;

		return {
			samples,
			sampleRate,
			hz,
			meta: {
				seq,
				peak,
				silent: (flags & SCOPE_V2_FLAG_SILENT) !== 0,
				prewindowed: (flags & SCOPE_V2_FLAG_PREWINDOWED) !== 0,
				waveformCycles:
					Number.isFinite(waveformCycles) && waveformCycles > 0
						? waveformCycles
						: undefined,
				logSpectrumBins,
			},
		};
	}

	// Legacy v1 layout: `[sampleRate: f32, hz: f32, f32 samples...]`
	if ((buffer.byteLength - 8) % 4 !== 0) {
		return null;
	}
	const sampleRate = view.getFloat32(0, true);
	const hz = view.getFloat32(4, true);
	const sampleCount = (buffer.byteLength - 8) / 4;
	return {
		samples: new Float32Array(buffer, 8, sampleCount),
		sampleRate,
		hz,
	};
}

export function buildScopeRequestUrl(
	baseUrl: string,
	hint: ScopeRequestHint | undefined = window.__czScopeRequest,
): string {
	if (!hint) {
		return baseUrl;
	}
	const need =
		hint.needWaveform && hint.needSpectrum
			? "both"
			: hint.needSpectrum
				? "spec"
				: "wave";
	const cycles = Number.isFinite(hint.cycles) ? hint.cycles : 2;
	const points = Math.max(64, Math.min(1024, Math.round(hint.waveformPoints)));
	const bins = Math.max(16, Math.min(128, Math.round(hint.spectrumBins)));
	return `${baseUrl}?v=2&cycles=${cycles}&need=${need}&points=${points}&bins=${bins}`;
}
