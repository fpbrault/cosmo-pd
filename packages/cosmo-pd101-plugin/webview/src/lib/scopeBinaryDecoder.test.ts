import { describe, expect, it } from "vitest";
import {
	buildScopeRequestUrl,
	decodeBinaryScopeFrame,
	SCOPE_V2_FLAG_LOCKED,
	SCOPE_V2_FLAG_PREWINDOWED,
	SCOPE_V2_FLAG_SILENT,
	SCOPE_V2_HEADER_BYTES,
	SCOPE_V2_MAGIC,
} from "./scopeBinaryDecoder";

function buildV2Buffer({
	seq = 7,
	sampleRate = 48_000,
	hz = 440,
	peak = 0.75,
	flags = SCOPE_V2_FLAG_LOCKED | SCOPE_V2_FLAG_PREWINDOWED,
	waveform = [0.25, -0.5, 0.5],
	spectrum = [10, 128, 255],
	cycles = 2,
}: {
	seq?: number;
	sampleRate?: number;
	hz?: number;
	peak?: number;
	flags?: number;
	waveform?: number[];
	spectrum?: number[];
	cycles?: number;
} = {}): ArrayBuffer {
	const total = SCOPE_V2_HEADER_BYTES + waveform.length * 4 + spectrum.length;
	const buffer = new ArrayBuffer(total);
	const view = new DataView(buffer);
	view.setUint32(0, SCOPE_V2_MAGIC, true);
	view.setUint32(4, seq, true);
	view.setFloat32(8, sampleRate, true);
	view.setFloat32(12, hz, true);
	view.setFloat32(16, peak, true);
	view.setUint32(20, flags, true);
	view.setUint16(24, waveform.length, true);
	view.setUint16(26, spectrum.length, true);
	view.setFloat32(28, cycles, true);

	for (const [i, sample] of waveform.entries()) {
		view.setFloat32(SCOPE_V2_HEADER_BYTES + i * 4, sample, true);
	}
	const specBytes = new Uint8Array(
		buffer,
		SCOPE_V2_HEADER_BYTES + waveform.length * 4,
		spectrum.length,
	);
	specBytes.set(spectrum);
	return buffer;
}

describe("scopeBinaryDecoder", () => {
	it("decodes Binary Scope Frame v2 with waveform, spectrum, and metadata", () => {
		const decoded = decodeBinaryScopeFrame(buildV2Buffer());
		expect(decoded).not.toBeNull();
		expect(decoded?.sampleRate).toBe(48_000);
		expect(decoded?.hz).toBe(440);
		expect(Array.from(decoded?.samples ?? [])).toEqual([0.25, -0.5, 0.5]);
		expect(Array.from(decoded?.meta?.logSpectrumBins ?? [])).toEqual([
			10, 128, 255,
		]);
		expect(decoded?.meta).toMatchObject({
			seq: 7,
			peak: 0.75,
			prewindowed: true,
			waveformCycles: 2,
			silent: false,
		});
	});

	it("decodes spectrum-only silent v2 frames", () => {
		const decoded = decodeBinaryScopeFrame(
			buildV2Buffer({
				flags: SCOPE_V2_FLAG_SILENT,
				waveform: [],
				spectrum: [0, 0, 0, 0],
				peak: 0,
			}),
		);
		expect(decoded?.samples.length).toBe(0);
		expect(decoded?.meta?.silent).toBe(true);
		expect(decoded?.meta?.prewindowed).toBe(false);
		expect(decoded?.meta?.logSpectrumBins?.length).toBe(4);
	});

	it("builds query hints only when a scope request hint is present", () => {
		expect(
			buildScopeRequestUrl("cosmo-ext://bundle/__scope__", undefined),
		).toBe("cosmo-ext://bundle/__scope__");
		expect(
			buildScopeRequestUrl("cosmo-ext://bundle/__scope__", {
				cycles: 4,
				needWaveform: false,
				needSpectrum: true,
				waveformPoints: 512,
				spectrumBins: 64,
			}),
		).toBe(
			"cosmo-ext://bundle/__scope__?v=2&cycles=4&need=spec&points=512&bins=64",
		);
	});
});
