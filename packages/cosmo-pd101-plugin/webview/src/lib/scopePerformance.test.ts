import { describe, expect, it } from "vitest";
import {
	getAuv3ScopePollIntervalMs,
	getScopePollPacingMs,
	hasMeaningfulScopeHzChange,
	normalizeScopeHz,
} from "./scopePerformance";

describe("scopePerformance", () => {
	it("normalizes invalid scope frequencies", () => {
		expect(normalizeScopeHz(Number.NaN)).toBe(220);
		expect(normalizeScopeHz(0)).toBe(220);
		expect(normalizeScopeHz(440)).toBe(440);
	});

	it("ignores insignificant frequency jitter", () => {
		expect(hasMeaningfulScopeHzChange(220, 220.49)).toBe(false);
		expect(hasMeaningfulScopeHzChange(220, 220.5)).toBe(true);
	});

	it("uses a 60Hz scope poll interval on both iOS and macOS AUv3 hosts", () => {
		expect(getAuv3ScopePollIntervalMs("ios")).toBe(16);
		expect(getAuv3ScopePollIntervalMs("macos")).toBe(16);
	});

	it("applies VSync tolerance so 60Hz ticks at ~15.8ms do not skip frames", () => {
		expect(getScopePollPacingMs(16)).toBe(14);
		expect(getScopePollPacingMs(33)).toBe(32);
	});
});
