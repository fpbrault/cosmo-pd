import type { ScopeWindow } from "./types";

export type ScopeLockState = "locked" | "fallback" | "hold";

export type ScopeLockResult = {
	state: ScopeLockState;
	window: ScopeWindow;
	/** A stable, already-windowed frame used when the renderer is holding. */
	heldSamples?: Float32Array;
};

const TEMPLATE_SIZE = 64;
const MIN_PERIOD_SAMPLES = 8;
const MAX_PERIOD_SEARCH_RATIO = 2;
const MIN_PERIOD_SEARCH_RATIO = 0.5;
const MIN_SIGNAL_RANGE = 0.0001;
const MIN_LOCK_SCORE = 0.58;
const MIN_PERIOD_CORRELATION = 0.25;
const HOLD_FRAMES = 3;
const MAX_TEMPLATE_CANDIDATES = 64;

type SignalStats = {
	mean: number;
	range: number;
};

type PeriodEstimate = {
	period: number;
	correlation: number;
};

/**
 * Keeps a rolling oscilloscope display locked to the same landmark in a
 * repeating waveform. The pitch-derived period remains the display period;
 * autocorrelation is only used to decide whether phase locking is reliable.
 *
 * Uses coarse-to-fine lag search and preallocated scratch buffers so it runs
 * with zero per-frame typed-array allocations on the hot path.
 */
export class AutoScopePhaseLock {
	private template: Float32Array | null = null;
	private period: number | null = null;
	private missedFrames = 0;
	private lastStableWindow: ScopeWindow | null = null;
	private lastStableSamples: Float32Array | null = null;
	private heldBuffer: Float32Array = new Float32Array(0);
	private floatScratch: Float32Array = new Float32Array(0);
	private readonly templateScratch = new Float32Array(TEMPLATE_SIZE);
	private readonly candidateScratch = new Float32Array(TEMPLATE_SIZE);
	private readonly crossingsScratch: number[] = [];
	private readonly spacedScratch: number[] = [];
	private readonly limitedScratch: number[] = [];

	reset(): void {
		this.template = null;
		this.period = null;
		this.missedFrames = 0;
		this.lastStableWindow = null;
		this.lastStableSamples = null;
	}

	resolve(
		samples: Uint8Array | Float32Array,
		hz: number,
		sampleRate: number,
		cycles: number,
	): ScopeLockResult {
		const hintedPeriod = Math.max(
			MIN_PERIOD_SAMPLES,
			sampleRate / Math.max(1, hz),
		);
		const displayWindow = createScopeWindow(
			samples.length,
			hintedPeriod,
			cycles,
		);

		if (samples.length < MIN_PERIOD_SAMPLES + 3) {
			this.reset();
			return fallbackResult(displayWindow);
		}

		// Convert Uint8Array once into reusable float scratch so all hot loops
		// operate on raw Float32Array indexing with zero instanceof checks.
		const floatSamples = this.asFloatSamples(samples);
		const sampleCount = samples.length;

		const stats = calculateSignalStats(floatSamples, sampleCount);
		if (stats.range < MIN_SIGNAL_RANGE) {
			this.reset();
			return fallbackResult(displayWindow);
		}

		const maxEstimableLag = Math.floor((sampleCount - 2) / 2);
		if (hintedPeriod > maxEstimableLag) {
			this.reset();
			return fallbackResult(
				this.chooseFallbackWindow(
					floatSamples,
					sampleCount,
					stats,
					displayWindow,
				),
			);
		}

		const estimate = estimateSignalPeriodCoarseToFine(
			floatSamples,
			sampleCount,
			stats.mean,
			hintedPeriod,
		);
		if (!estimate || estimate.correlation < MIN_PERIOD_CORRELATION) {
			this.template = null;
			this.period = hintedPeriod;
			this.missedFrames = 0;
			return fallbackResult(
				this.chooseFallbackWindow(
					floatSamples,
					sampleCount,
					stats,
					displayWindow,
				),
			);
		}

		const periodChangedSharply =
			this.period != null &&
			Math.abs(Math.log(estimate.period / this.period)) > Math.log(1.35);
		if (periodChangedSharply) {
			this.template = null;
		}
		this.period =
			this.period == null || periodChangedSharply
				? estimate.period
				: this.period + 0.28 * (estimate.period - this.period);

		const maxTemplateStart = Math.max(
			0,
			Math.min(
				sampleCount - Math.ceil(this.period) - 1,
				sampleCount - displayWindow.count - 1,
			),
		);
		const candidates = findRisingMeanCrossings(
			floatSamples,
			stats.mean,
			maxTemplateStart,
			this.crossingsScratch,
		);

		if (this.template == null) {
			const start = chooseStrongestLandmark(
				floatSamples,
				sampleCount,
				stats,
				candidates,
				maxTemplateStart,
				this.period,
			);
			captureTemplateInto(
				floatSamples,
				sampleCount,
				start,
				this.period,
				stats.mean,
				this.templateScratch,
			);
			this.template = this.templateScratch;
			this.missedFrames = 0;
			return this.lockedResult(floatSamples, sampleCount, {
				...displayWindow,
				start,
			});
		}

		const limitedCandidates = limitTemplateCandidates(
			candidates,
			this.period,
			this.spacedScratch,
			this.limitedScratch,
		);
		const match = findBestTemplateMatch(
			floatSamples,
			sampleCount,
			stats.mean,
			this.period,
			this.template,
			limitedCandidates,
			maxTemplateStart,
			this.candidateScratch,
		);
		if (match && match.score >= MIN_LOCK_SCORE) {
			captureTemplateInto(
				floatSamples,
				sampleCount,
				match.start,
				this.period,
				stats.mean,
				this.candidateScratch,
			);
			blendTemplate(
				this.template,
				this.candidateScratch,
				estimate.correlation > 0.8 ? 0.12 : 0.04,
			);
			this.missedFrames = 0;
			return this.lockedResult(floatSamples, sampleCount, {
				...displayWindow,
				start: match.start,
			});
		}

		this.missedFrames++;
		if (this.missedFrames <= HOLD_FRAMES && this.lastStableSamples) {
			return {
				state: "hold",
				window: {
					start: 0,
					count:
						this.lastStableWindow?.count ?? this.lastStableSamples.length - 2,
					samplesPerCycle:
						this.lastStableWindow?.samplesPerCycle ?? hintedPeriod,
				},
				heldSamples: this.lastStableSamples,
			};
		}

		this.template = null;
		this.period = hintedPeriod;
		this.missedFrames = 0;
		this.lastStableWindow = null;
		this.lastStableSamples = null;
		return fallbackResult(
			this.chooseFallbackWindow(
				floatSamples,
				sampleCount,
				stats,
				displayWindow,
			),
		);
	}

	private asFloatSamples(samples: Uint8Array | Float32Array): Float32Array {
		if (samples instanceof Float32Array) {
			return samples;
		}
		if (this.floatScratch.length < samples.length) {
			this.floatScratch = new Float32Array(samples.length);
		}
		const scratch = this.floatScratch;
		for (let i = 0; i < samples.length; i++) {
			scratch[i] = (samples[i] - 128) / 128;
		}
		return scratch;
	}

	private chooseFallbackWindow(
		samples: Float32Array,
		sampleCount: number,
		stats: SignalStats,
		window: ScopeWindow,
	): ScopeWindow {
		const maxStart = Math.max(1, sampleCount - window.count - 1);
		const candidates = findRisingMeanCrossings(
			samples,
			stats.mean,
			maxStart,
			this.crossingsScratch,
		);
		if (candidates.length === 0) return window;
		return {
			...window,
			start: chooseStrongestLandmark(
				samples,
				sampleCount,
				stats,
				candidates,
				maxStart,
				window.samplesPerCycle,
			),
		};
	}

	private lockedResult(
		samples: Float32Array,
		sampleCount: number,
		window: ScopeWindow,
	): ScopeLockResult {
		this.lastStableWindow = window;
		const count = Math.max(
			0,
			Math.min(sampleCount - window.start, window.count + 2),
		);
		if (this.heldBuffer.length < count) {
			this.heldBuffer = new Float32Array(count);
		}
		this.heldBuffer.set(
			samples.subarray(window.start, window.start + count),
			0,
		);
		this.lastStableSamples =
			this.heldBuffer.length === count
				? this.heldBuffer
				: this.heldBuffer.subarray(0, count);
		return { state: "locked", window };
	}
}

function fallbackResult(window: ScopeWindow): ScopeLockResult {
	return { state: "fallback", window };
}

function calculateSignalStats(
	samples: Float32Array,
	sampleCount: number,
): SignalStats {
	let sum = 0;
	let min = Number.POSITIVE_INFINITY;
	let max = Number.NEGATIVE_INFINITY;
	for (let index = 0; index < sampleCount; index++) {
		const sample = samples[index];
		sum += sample;
		if (sample < min) min = sample;
		if (sample > max) max = sample;
	}
	return { mean: sum / sampleCount, range: max - min };
}

function estimateSignalPeriodCoarseToFine(
	samples: Float32Array,
	sampleCount: number,
	mean: number,
	hintedPeriod: number,
): PeriodEstimate | null {
	const maxLag = Math.min(
		Math.floor(hintedPeriod * MAX_PERIOD_SEARCH_RATIO),
		Math.floor((sampleCount - 2) / 2),
	);
	const minLag = Math.max(
		MIN_PERIOD_SAMPLES,
		Math.floor(hintedPeriod * MIN_PERIOD_SEARCH_RATIO),
	);
	if (minLag > maxLag) return null;

	const span = maxLag - minLag;
	const coarseStep = Math.max(1, Math.floor(span / 48));

	let bestPeriod = clamp(Math.round(hintedPeriod), minLag, maxLag);
	let bestCorrelation = -1;
	let bestScore = Number.NEGATIVE_INFINITY;
	let secondPeriod = bestPeriod;
	let secondScore = Number.NEGATIVE_INFINITY;

	const evaluate = (lag: number) => {
		const correlation = calculateLagCorrelation(
			samples,
			sampleCount,
			mean,
			lag,
		);
		const distancePenalty = Math.abs(Math.log(lag / hintedPeriod)) * 0.055;
		const score = correlation - distancePenalty;
		if (score > bestScore) {
			if (Math.abs(lag - bestPeriod) > coarseStep) {
				secondScore = bestScore;
				secondPeriod = bestPeriod;
			}
			bestScore = score;
			bestCorrelation = correlation;
			bestPeriod = lag;
		} else if (score > secondScore && Math.abs(lag - bestPeriod) > coarseStep) {
			secondScore = score;
			secondPeriod = lag;
		}
	};

	for (let lag = minLag; lag <= maxLag; lag += coarseStep) {
		evaluate(lag);
	}
	const roundedHint = clamp(Math.round(hintedPeriod), minLag, maxLag);
	evaluate(roundedHint);

	if (coarseStep > 1) {
		const refineRadius = coarseStep;
		const peaks =
			secondPeriod !== bestPeriod ? [bestPeriod, secondPeriod] : [bestPeriod];
		for (const center of peaks) {
			const start = Math.max(minLag, center - refineRadius);
			const end = Math.min(maxLag, center + refineRadius);
			for (let lag = start; lag <= end; lag++) {
				evaluate(lag);
			}
		}
	}

	return { period: bestPeriod, correlation: bestCorrelation };
}

function calculateLagCorrelation(
	samples: Float32Array,
	sampleCount: number,
	mean: number,
	lag: number,
): number {
	const available = sampleCount - lag;
	const stride = Math.max(1, Math.floor(available / 128));
	let product = 0;
	let energyA = 0;
	let energyB = 0;
	for (let index = 0; index < available; index += stride) {
		const a = samples[index] - mean;
		const b = samples[index + lag] - mean;
		product += a * b;
		energyA += a * a;
		energyB += b * b;
	}
	const denominator = Math.sqrt(energyA * energyB);
	return denominator > 1e-9 ? product / denominator : -1;
}

function createScopeWindow(
	sampleCount: number,
	period: number,
	cycles: number,
): ScopeWindow {
	if (sampleCount <= 2) {
		return {
			start: 0,
			count: Math.max(0, sampleCount),
			samplesPerCycle: period,
		};
	}
	const requested = Math.max(16, Math.round(period * cycles));
	const count = Math.max(8, Math.min(sampleCount - 2, requested));
	return {
		start: Math.max(1, Math.floor((sampleCount - count) / 2)),
		count,
		samplesPerCycle: period,
	};
}

function findRisingMeanCrossings(
	samples: Float32Array,
	mean: number,
	maxStart: number,
	out: number[],
): number[] {
	out.length = 0;
	for (let index = 1; index <= maxStart; index++) {
		if (samples[index - 1] < mean && samples[index] >= mean) {
			out.push(index);
		}
	}
	return out;
}

function chooseStrongestLandmark(
	samples: Float32Array,
	sampleCount: number,
	stats: SignalStats,
	candidates: number[],
	maxStart: number,
	period: number,
): number {
	if (candidates.length === 0) return Math.max(1, Math.floor(maxStart / 2));
	const slopeSpan = Math.max(1, Math.min(8, Math.round(period / 24)));
	const invRange = 1 / Math.max(stats.range, MIN_SIGNAL_RANGE);
	const halfMaxStart = Math.max(1, maxStart / 2);
	let bestStart = candidates[0] ?? 1;
	let bestScore = Number.NEGATIVE_INFINITY;
	for (let i = 0; i < candidates.length; i++) {
		const candidate = candidates[i];
		const before = samples[Math.max(0, candidate - slopeSpan)];
		const after = samples[Math.min(sampleCount - 1, candidate + slopeSpan)];
		const slope = (after - before) * invRange;
		const centerPreference =
			1 - Math.abs(candidate - halfMaxStart) / halfMaxStart;
		const score = slope + centerPreference * 0.015;
		if (score > bestScore) {
			bestScore = score;
			bestStart = candidate;
		}
	}
	return bestStart;
}

function findBestTemplateMatch(
	samples: Float32Array,
	sampleCount: number,
	mean: number,
	period: number,
	template: Float32Array,
	candidates: number[],
	maxStart: number,
	candidateScratch: Float32Array,
): { start: number; score: number } | null {
	const starts =
		candidates.length > 0
			? candidates
			: createCoarseCandidateStarts(maxStart, period);
	let bestStart = -1;
	let bestScore = Number.NEGATIVE_INFINITY;
	for (let i = 0; i < starts.length; i++) {
		const start = starts[i];
		captureTemplateInto(
			samples,
			sampleCount,
			start,
			period,
			mean,
			candidateScratch,
		);
		const score = calculateTemplateCorrelation(template, candidateScratch);
		if (score > bestScore) {
			bestScore = score;
			bestStart = start;
		}
	}
	return bestStart >= 0 ? { start: bestStart, score: bestScore } : null;
}

function limitTemplateCandidates(
	candidates: number[],
	period: number,
	spaced: number[],
	limited: number[],
): number[] {
	if (candidates.length <= MAX_TEMPLATE_CANDIDATES) return candidates;

	const minimumSpacing = Math.max(1, Math.round(period / 8));
	spaced.length = 0;
	let lastSpaced = -Infinity;
	for (let i = 0; i < candidates.length; i++) {
		const candidate = candidates[i];
		if (candidate - lastSpaced >= minimumSpacing) {
			spaced.push(candidate);
			lastSpaced = candidate;
		}
	}
	if (spaced.length <= MAX_TEMPLATE_CANDIDATES) return spaced;

	limited.length = 0;
	let lastLimited = -1;
	for (let index = 0; index < MAX_TEMPLATE_CANDIDATES; index++) {
		const sourceIndex = Math.round(
			(index * (spaced.length - 1)) / (MAX_TEMPLATE_CANDIDATES - 1),
		);
		const candidate = spaced[sourceIndex];
		if (candidate !== undefined && candidate !== lastLimited) {
			limited.push(candidate);
			lastLimited = candidate;
		}
	}
	return limited;
}

function createCoarseCandidateStarts(
	maxStart: number,
	period: number,
): number[] {
	const starts: number[] = [];
	const stride = Math.max(1, Math.round(period / 24));
	for (let start = 1; start <= maxStart; start += stride) starts.push(start);
	return starts;
}

function captureTemplateInto(
	samples: Float32Array,
	sampleCount: number,
	start: number,
	period: number,
	mean: number,
	out: Float32Array,
): void {
	const step = period / TEMPLATE_SIZE;
	const maxIdx = sampleCount - 1;
	for (let index = 0; index < TEMPLATE_SIZE; index++) {
		const sampleIndex = start + index * step;
		const lowerIndex = Math.max(0, Math.min(maxIdx, Math.floor(sampleIndex)));
		const upperIndex = Math.min(maxIdx, lowerIndex + 1);
		const fraction = sampleIndex - lowerIndex;
		const lower = samples[lowerIndex];
		out[index] = lower + (samples[upperIndex] - lower) * fraction - mean;
	}
}

function calculateTemplateCorrelation(
	a: Float32Array,
	b: Float32Array,
): number {
	let product = 0;
	let energyA = 0;
	let energyB = 0;
	for (let index = 0; index < a.length; index++) {
		const av = a[index];
		const bv = b[index];
		product += av * bv;
		energyA += av * av;
		energyB += bv * bv;
	}
	const denominator = Math.sqrt(energyA * energyB);
	return denominator > 1e-9 ? product / denominator : -1;
}

function blendTemplate(
	template: Float32Array,
	next: Float32Array,
	amount: number,
): void {
	for (let index = 0; index < template.length; index++) {
		template[index] += (next[index] - template[index]) * amount;
	}
}

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}
