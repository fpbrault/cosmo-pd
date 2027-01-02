import { describe, expect, it } from "vitest";
import {
	AdaptivePerformanceQuality,
	getInitialPerformanceTier,
	getPerformanceDisplayProfile,
} from "./displayPerformance";

describe("display performance quality", () => {
	it("defines progressively cheaper profiles", () => {
		const high = getPerformanceDisplayProfile("high");
		const balanced = getPerformanceDisplayProfile("balanced");
		const low = getPerformanceDisplayProfile("low");

		expect(high).toMatchObject({
			bandCount: 64,
			waveformPointCount: 256,
			rowCount: 40,
			maxPixelRatio: 2,
			glowBlur: 8,
		});
		expect(balanced).toMatchObject({
			bandCount: 48,
			waveformPointCount: 192,
			rowCount: 28,
			maxPixelRatio: 1.5,
			glowBlur: 4,
		});
		expect(low).toMatchObject({
			bandCount: 32,
			waveformPointCount: 128,
			rowCount: 16,
			maxPixelRatio: 1,
			glowBlur: 0,
		});
	});

	it("starts desktop Retina at high and constrained/touch devices at balanced", () => {
		expect(
			getInitialPerformanceTier("standard", {
				coarsePointer: false,
				devicePixelRatio: 2,
			}),
		).toBe("high");
		expect(
			getInitialPerformanceTier(undefined, {
				coarsePointer: true,
				devicePixelRatio: 1,
			}),
		).toBe("balanced");
		expect(
			getInitialPerformanceTier("constrained", {
				coarsePointer: true,
				devicePixelRatio: 2,
			}),
		).toBe("balanced");
	});

	it("downshifts after two poor windows and respects the cooldown", () => {
		const quality = new AdaptivePerformanceQuality("high");

		expect(quality.observe({ now: 0, drawMs: 20, frameGapMs: 50 })).toBeNull();
		expect(
			quality.observe({ now: 2_000, drawMs: 20, frameGapMs: 50 }),
		).toBeNull();
		expect(quality.observe({ now: 4_000, drawMs: 20, frameGapMs: 50 })).toBe(
			"balanced",
		);
		expect(
			quality.observe({ now: 6_000, drawMs: 20, frameGapMs: 50 }),
		).toBeNull();
		expect(quality.currentTier).toBe("balanced");
		expect(quality.observe({ now: 9_000, drawMs: 20, frameGapMs: 50 })).toBe(
			"low",
		);
	});

	it("recovers from low back to balanced and high when draw times are fast", () => {
		const quality = new AdaptivePerformanceQuality("low", "high");
		const transitions: string[] = [];

		// Simulate 30 FPS low-tier cadence (33.4ms frame gaps) with fast 1.2ms draws.
		for (let now = 0; now <= 40_000; now += 33.4) {
			const next = quality.observe({
				now,
				drawMs: 1.2,
				frameGapMs: 33.4,
				expectedIntervalMs: 33,
			});
			if (next) transitions.push(next);
		}

		expect(transitions).toEqual(["balanced", "high"]);
		expect(quality.currentTier).toBe("high");
	});

	it("respects maximumTier when upshifting", () => {
		const quality = new AdaptivePerformanceQuality("low", "balanced");
		for (let now = 0; now <= 30_000; now += 2_000) {
			quality.observe({
				now,
				drawMs: 2,
				frameGapMs: 33,
				expectedIntervalMs: 33,
			});
		}
		expect(quality.currentTier).toBe("balanced");
	});

	it("ignores long silence gaps and does not falsely downshift fast renders", () => {
		const quality = new AdaptivePerformanceQuality("high", "high");
		for (let now = 0; now <= 20_000; now += 2_000) {
			const next = quality.observe({
				now,
				drawMs: 1.5,
				frameGapMs: 2_000,
				expectedIntervalMs: 16,
			});
			expect(next).toBeNull();
		}
		expect(quality.currentTier).toBe("high");
	});
});
