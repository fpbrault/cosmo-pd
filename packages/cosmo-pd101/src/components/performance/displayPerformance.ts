export type PerformanceQualityTier = "high" | "balanced" | "low";

export { calculateCanvasBackingSize } from "@/lib/canvasRenderTarget";

export type PerformanceDisplayProfile = {
	bandCount: number;
	waveformPointCount: number;
	rowCount: number;
	historyInterval: number;
	maxPixelRatio: number;
	glowBlur: number;
};

const QUALITY_ORDER: PerformanceQualityTier[] = ["high", "balanced", "low"];

export const PERFORMANCE_DISPLAY_PROFILES: Record<
	PerformanceQualityTier,
	PerformanceDisplayProfile
> = {
	high: {
		bandCount: 64,
		waveformPointCount: 256,
		rowCount: 40,
		historyInterval: 25,
		maxPixelRatio: 2,
		glowBlur: 8,
	},
	balanced: {
		bandCount: 48,
		waveformPointCount: 192,
		rowCount: 28,
		historyInterval: 33,
		maxPixelRatio: 1.5,
		glowBlur: 4,
	},
	low: {
		bandCount: 32,
		waveformPointCount: 128,
		rowCount: 16,
		historyInterval: 33,
		maxPixelRatio: 1,
		glowBlur: 0,
	},
};

const QUALITY_WINDOW_MS = 2_000;
const QUALITY_COOLDOWN_MS = 5_000;
const QUALITY_DOWNSHIFT_WINDOWS = 2;
const QUALITY_UPSHIFT_WINDOWS = 3;

function percentile(values: number[], fraction: number): number {
	if (values.length === 0) return 0;
	const sorted = [...values].sort((a, b) => a - b);
	return (
		sorted[Math.min(sorted.length - 1, Math.floor(values.length * fraction))] ??
		0
	);
}

function tierIndex(tier: PerformanceQualityTier): number {
	return QUALITY_ORDER.indexOf(tier);
}

export function getInitialPerformanceTier(
	scopePerformanceMode: "standard" | "constrained" | undefined,
	{
		coarsePointer,
	}: {
		coarsePointer: boolean;
		devicePixelRatio: number;
	},
): PerformanceQualityTier {
	// Constrained/touch hosts start balanced (60 FPS, 1.5x DPR) and can
	// automatically upshift to high when actual draw times stay fast (e.g. M3 iPad).
	if (scopePerformanceMode === "constrained" || coarsePointer) {
		return "balanced";
	}
	return "high";
}

export function getPerformanceDisplayProfile(
	tier: PerformanceQualityTier,
): PerformanceDisplayProfile {
	return PERFORMANCE_DISPLAY_PROFILES[tier];
}

export type PerformanceQualityObservation = {
	now: number;
	drawMs: number;
	frameGapMs: number;
	/** Target frame interval for the active mode/tier (ms). */
	expectedIntervalMs?: number;
};

export class AdaptivePerformanceQuality {
	private tier: PerformanceQualityTier;
	private readonly maximumTier: PerformanceQualityTier;
	private windowStartedAt: number | null = null;
	private drawTimes: number[] = [];
	private missedFrames = 0;
	private pacedFrames = 0;
	private poorWindows = 0;
	private goodWindows = 0;
	private lastChangeAt = Number.NEGATIVE_INFINITY;

	constructor(
		initialTier: PerformanceQualityTier,
		maximumTier: PerformanceQualityTier = "high",
	) {
		this.tier = initialTier;
		this.maximumTier = maximumTier;
	}

	get currentTier(): PerformanceQualityTier {
		return this.tier;
	}

	observe(
		observation: PerformanceQualityObservation,
	): PerformanceQualityTier | null {
		if (this.windowStartedAt === null) {
			this.windowStartedAt = observation.now;
		}
		const expectedInterval = Math.max(
			16.7,
			observation.expectedIntervalMs ?? 16.7,
		);
		// Ignore long gaps caused by silence, pauses, or tab backgrounding so idle
		// periods never penalize the quality tier.
		const idleGapCutoff = Math.max(expectedInterval * 4, 200);
		const missedThreshold = expectedInterval * 1.5 + 4;
		this.drawTimes.push(observation.drawMs);
		if (observation.frameGapMs > 0 && observation.frameGapMs <= idleGapCutoff) {
			this.pacedFrames++;
			if (observation.frameGapMs > missedThreshold) {
				this.missedFrames++;
			}
		}
		if (observation.now - this.windowStartedAt < QUALITY_WINDOW_MS) {
			return null;
		}

		const drawP95 = percentile(this.drawTimes, 0.95);
		const missedFrameRatio =
			this.pacedFrames > 0 ? this.missedFrames / this.pacedFrames : 0;
		// Downshift on genuinely expensive draws, or sustained frame drops
		// accompanied by non-trivial render cost (ignoring pure host timer jitter).
		const poor = drawP95 > 16 || (drawP95 > 6 && missedFrameRatio > 0.2);
		const good = drawP95 < 6 && missedFrameRatio < 0.05;
		this.drawTimes = [];
		this.missedFrames = 0;
		this.pacedFrames = 0;
		this.windowStartedAt = observation.now;

		if (poor) {
			this.poorWindows++;
			this.goodWindows = 0;
		} else if (good) {
			this.goodWindows++;
			this.poorWindows = 0;
		} else {
			this.poorWindows = 0;
			this.goodWindows = 0;
		}

		if (observation.now - this.lastChangeAt < QUALITY_COOLDOWN_MS) {
			return null;
		}

		if (this.poorWindows >= QUALITY_DOWNSHIFT_WINDOWS) {
			const nextIndex = Math.min(
				QUALITY_ORDER.length - 1,
				tierIndex(this.tier) + 1,
			);
			if (nextIndex !== tierIndex(this.tier)) {
				this.tier = QUALITY_ORDER[nextIndex] ?? this.tier;
				this.lastChangeAt = observation.now;
				this.poorWindows = 0;
				this.goodWindows = 0;
				return this.tier;
			}
		}

		if (this.goodWindows >= QUALITY_UPSHIFT_WINDOWS) {
			const nextIndex = Math.max(0, tierIndex(this.tier) - 1);
			const nextTier = QUALITY_ORDER[nextIndex] ?? this.tier;
			if (
				nextIndex !== tierIndex(this.tier) &&
				tierIndex(nextTier) >= tierIndex(this.maximumTier)
			) {
				this.tier = nextTier;
				this.lastChangeAt = observation.now;
				this.poorWindows = 0;
				this.goodWindows = 0;
				return this.tier;
			}
		}

		return null;
	}
}
