import { computeFftMagnitudes } from "@/components/panels/analysis/scope-visualizations/fft";

const MIN_FREQUENCY_HZ = 20;

function sampleToFloat(sample: number, byteSamples: boolean): number {
	return byteSamples ? (sample - 128) / 128 : sample;
}

export function calculateLogFrequencyBands(
	samples: Float32Array | Uint8Array,
	sampleRate: number,
	bandCount: number,
	output?: Float32Array,
): Float32Array {
	const count = Math.max(1, bandCount);
	const bands =
		output && output.length === count ? output : new Float32Array(count);
	if (samples.length < 32 || sampleRate <= 0) {
		bands.fill(0);
		return bands;
	}

	const magnitudes = computeFftMagnitudes(samples, 1024);
	const fftSize = magnitudes.length * 2;
	const nyquist = sampleRate / 2;
	const maxFrequency = Math.min(20_000, nyquist);
	const ratioSpan = maxFrequency / MIN_FREQUENCY_HZ;
	const binScale = fftSize / sampleRate;
	const maxBin = magnitudes.length - 1;

	for (let band = 0; band < count; band++) {
		const t0 = count <= 1 ? 0 : band / (count - 1);
		const tPrev = count <= 1 ? 0 : Math.max(0, (band - 0.5) / (count - 1));
		const tNext = count <= 1 ? 1 : Math.min(1, (band + 0.5) / (count - 1));
		const freqLo = MIN_FREQUENCY_HZ * ratioSpan ** tPrev;
		const freqHi = MIN_FREQUENCY_HZ * ratioSpan ** tNext;
		const freqCenter = MIN_FREQUENCY_HZ * ratioSpan ** t0;
		const binCenter = freqCenter * binScale;
		const binStart = Math.max(1, Math.floor(freqLo * binScale));
		const binEnd = Math.min(maxBin, Math.ceil(freqHi * binScale));

		let peak = 0;
		if (binEnd <= binStart) {
			// Linearly interpolate between adjacent FFT bins for low-frequency bands.
			const lo = Math.max(1, Math.min(maxBin, Math.floor(binCenter)));
			const hi = Math.min(maxBin, lo + 1);
			const frac = Math.max(0, Math.min(1, binCenter - lo));
			peak = magnitudes[lo] * (1 - frac) + magnitudes[hi] * frac;
		} else {
			for (let bin = binStart; bin <= binEnd; bin++) {
				const mag = magnitudes[bin];
				if (mag > peak) peak = mag;
			}
		}

		// Two-sided -> single-sided amplitude factor (2x) matches the previous DFT scaling.
		bands[band] = Math.min(1, Math.sqrt(Math.max(0, peak * 5)));
	}

	return bands;
}

export function resampleFrequencyBins(
	bins: Uint8Array,
	sampleRate: number,
	bandCount: number,
	output?: Float32Array,
): Float32Array {
	const count = Math.max(1, bandCount);
	const bands =
		output && output.length === count ? output : new Float32Array(count);
	if (bins.length === 0 || sampleRate <= 0) {
		bands.fill(0);
		return bands;
	}
	const maxFrequency = Math.min(20_000, sampleRate / 2);
	const ratioSpan = maxFrequency / MIN_FREQUENCY_HZ;
	const invNyquist = 1 / (sampleRate / 2);
	const maxIndex = bins.length - 1;

	for (let band = 0; band < count; band++) {
		const ratio = count <= 1 ? 0 : band / (count - 1);
		const frequency = MIN_FREQUENCY_HZ * ratioSpan ** ratio;
		const index = Math.min(
			maxIndex,
			Math.round(frequency * invNyquist * maxIndex),
		);
		bands[band] = (bins[index] ?? 0) / 255;
	}

	return bands;
}

/**
 * Resample already log-spaced `0..255` spectrum bins (e.g. from native Rust FFT)
 * directly to `[0, 1]` bands without re-applying a linear-to-log remap.
 */
export function resampleLogSpectrumBins(
	bins: Uint8Array,
	bandCount: number,
	output?: Float32Array,
): Float32Array {
	const count = Math.max(1, bandCount);
	const bands =
		output && output.length === count ? output : new Float32Array(count);
	if (bins.length === 0) {
		bands.fill(0);
		return bands;
	}
	if (bins.length === count) {
		for (let i = 0; i < count; i++) {
			bands[i] = bins[i] / 255;
		}
		return bands;
	}
	const maxIndex = bins.length - 1;
	for (let band = 0; band < count; band++) {
		const pos = count <= 1 ? 0 : (band / (count - 1)) * maxIndex;
		const lo = Math.floor(pos);
		const hi = Math.min(maxIndex, lo + 1);
		const frac = pos - lo;
		bands[band] = (bins[lo] * (1 - frac) + bins[hi] * frac) / 255;
	}
	return bands;
}

export function resampleWaveformWindow(
	samples: Float32Array | Uint8Array,
	start: number,
	count: number,
	pointCount: number,
	output?: Float32Array,
): Float32Array {
	const length = Math.max(1, pointCount);
	const points =
		output && output.length === length ? output : new Float32Array(length);
	if (samples.length === 0) {
		points.fill(0);
		return points;
	}

	const safeStart = Math.min(
		samples.length - 1,
		Math.max(0, Math.round(start)),
	);
	const safeCount = Math.max(
		1,
		Math.min(Math.round(count), samples.length - safeStart),
	);
	const byteSamples = samples instanceof Uint8Array;

	if (safeCount > length) {
		// Preserve narrow transients when downsampling by selecting the
		// peak-magnitude sample inside each output bucket.
		for (let point = 0; point < length; point++) {
			const bucketStart = safeStart + Math.floor((point * safeCount) / length);
			const bucketEnd = Math.min(
				safeStart + safeCount,
				Math.max(
					bucketStart + 1,
					safeStart + Math.floor(((point + 1) * safeCount) / length),
				),
			);
			let best = sampleToFloat(samples[bucketStart] ?? 0, byteSamples);
			let bestAbs = Math.abs(best);
			for (let idx = bucketStart + 1; idx < bucketEnd; idx++) {
				const candidate = sampleToFloat(samples[idx] ?? 0, byteSamples);
				const candidateAbs = Math.abs(candidate);
				if (candidateAbs > bestAbs) {
					best = candidate;
					bestAbs = candidateAbs;
				}
			}
			points[point] = Math.max(-1, Math.min(1, best));
		}
		return points;
	}

	const denom = Math.max(1, length - 1);
	const span = Math.max(0, safeCount - 1);
	for (let point = 0; point < length; point++) {
		const sampleIndex = safeStart + Math.floor((point / denom) * span);
		points[point] = Math.max(
			-1,
			Math.min(1, sampleToFloat(samples[sampleIndex] ?? 0, byteSamples)),
		);
	}

	return points;
}
