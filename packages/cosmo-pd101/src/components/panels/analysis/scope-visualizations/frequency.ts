import { computeFftMagnitudes } from "./fft";
import type { ScopeThemePalette } from "./types";

export const SPECTROGRAM_BINS = 56;

type Rgb = { r: number; g: number; b: number };

const hexRgbCache = new Map<string, Rgb>();

function parseHexColor(color: string): Rgb {
	const cached = hexRgbCache.get(color);
	if (cached) return cached;

	const hex = color.startsWith("#") ? color.slice(1) : color;
	let parsed: Rgb;
	if (hex.length === 3) {
		parsed = {
			r: Number.parseInt(hex[0] + hex[0], 16),
			g: Number.parseInt(hex[1] + hex[1], 16),
			b: Number.parseInt(hex[2] + hex[2], 16),
		};
	} else if (hex.length >= 6) {
		parsed = {
			r: Number.parseInt(hex.slice(0, 2), 16),
			g: Number.parseInt(hex.slice(2, 4), 16),
			b: Number.parseInt(hex.slice(4, 6), 16),
		};
	} else {
		parsed = { r: 0, g: 0, b: 0 };
	}
	hexRgbCache.set(color, parsed);
	return parsed;
}

function mixChannel(a: number, b: number, t: number): number {
	return Math.round(a + (b - a) * t);
}

type SpectrogramColorLut = {
	css: string[];
	rgba32: Uint32Array;
};

const spectrogramLutCache = new Map<string, SpectrogramColorLut>();

function buildSpectrogramLut(palette: ScopeThemePalette): SpectrogramColorLut {
	const key = `${palette.background}|${palette.spectrogramLow}|${palette.spectrogramMid}|${palette.spectrogramHigh}`;
	const existing = spectrogramLutCache.get(key);
	if (existing) return existing;

	const bg = parseHexColor(palette.background);
	const low = parseHexColor(palette.spectrogramLow);
	const mid = parseHexColor(palette.spectrogramMid);
	const high = parseHexColor(palette.spectrogramHigh);

	const css = new Array<string>(256);
	const rgba32 = new Uint32Array(256);

	for (let v = 0; v < 256; v++) {
		if (v < 2) {
			css[v] = palette.background;
			rgba32[v] = (255 << 24) | (bg.b << 16) | (bg.g << 8) | bg.r;
			continue;
		}
		const t = v / 255;
		const eased = t * t * (3 - 2 * t);
		let r: number;
		let g: number;
		let b: number;
		let alpha: number;
		if (eased <= 0.5) {
			const localT = eased / 0.5;
			r = mixChannel(low.r, mid.r, localT);
			g = mixChannel(low.g, mid.g, localT);
			b = mixChannel(low.b, mid.b, localT);
			alpha = 0.46 + localT * 0.3;
		} else {
			const localT = (eased - 0.5) / 0.5;
			r = mixChannel(mid.r, high.r, localT);
			g = mixChannel(mid.g, high.g, localT);
			b = mixChannel(mid.b, high.b, localT);
			alpha = 0.76 + localT * 0.18;
		}
		css[v] = `rgba(${r}, ${g}, ${b}, ${alpha})`;
		// Pre-composite over palette background for opaque offscreen ImageData blits.
		const outR = Math.round(bg.r + (r - bg.r) * alpha);
		const outG = Math.round(bg.g + (g - bg.g) * alpha);
		const outB = Math.round(bg.b + (b - bg.b) * alpha);
		rgba32[v] = (255 << 24) | (outB << 16) | (outG << 8) | outR;
	}

	const lut = { css, rgba32 };
	spectrogramLutCache.set(key, lut);
	return lut;
}

export function getSpectrogramLut(
	palette: ScopeThemePalette,
): SpectrogramColorLut {
	return buildSpectrogramLut(palette);
}

export function downsampleBins(
	source: Uint8Array<ArrayBufferLike>,
	targetBins: number,
	output?: Uint8Array,
) {
	if (source.length === targetBins && !output) return source;
	const out =
		output && output.length === targetBins
			? output
			: new Uint8Array(targetBins);
	if (source.length === targetBins) {
		out.set(source);
		return out;
	}
	for (let i = 0; i < targetBins; i++) {
		const start = Math.floor((i / targetBins) * source.length);
		const end = Math.floor(((i + 1) / targetBins) * source.length);
		let sum = 0;
		let count = 0;
		for (let j = start; j < Math.max(start + 1, end); j++) {
			sum += source[j] ?? 0;
			count++;
		}
		out[i] = Math.round(sum / Math.max(1, count));
	}
	return out;
}

export function computeDftBins(
	samples: Uint8Array | Float32Array,
	binCount: number,
	maxFftSize = 256,
	output?: Uint8Array,
): Uint8Array {
	const out =
		output && output.length === binCount ? output : new Uint8Array(binCount);
	if (samples.length < 32 || binCount <= 0) {
		out.fill(0);
		return out;
	}

	const magnitudes = computeFftMagnitudes(samples, maxFftSize);
	const fftSize = magnitudes.length * 2;
	const maxBin = magnitudes.length - 1;
	const minNorm = 1 / fftSize;
	const maxNorm = 0.5;
	const normRatio = maxNorm / minNorm;

	for (let bin = 0; bin < binCount; bin++) {
		const t = binCount <= 1 ? 0 : bin / (binCount - 1);
		const normFreq = minNorm * normRatio ** t;
		const k = Math.max(1, Math.min(maxBin, Math.round(normFreq * fftSize)));
		const magnitude = magnitudes[k] ?? 0;
		const db = 20 * Math.log10(Math.max(1e-6, magnitude));
		const normalized = (db + 72) / 72;
		out[bin] = Math.max(0, Math.min(255, Math.round(normalized * 255)));
	}
	return out;
}

export function spectrogramColor(
	value: number,
	palette: ScopeThemePalette,
): string {
	const v = Math.max(0, Math.min(255, Math.round(value)));
	return buildSpectrogramLut(palette).css[v] ?? palette.background;
}
