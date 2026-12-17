import { describe, expect, it } from "vitest";
import { FX_DEFINITIONS_V1 } from "@/lib/synth/bindings/synth";
import { createDefaultFxSlotConfig } from "@/lib/synth/fxSlotSanitizer";
import { trace } from "./fxTracePoints";

describe("FX parameter sketches", () => {
	for (const { slotType: type, controls } of FX_DEFINITIONS_V1) {
		if (type === "compressor") continue;
		it(`draws the shape controls for ${type}`, () => {
			const fx = createDefaultFxSlotConfig(type);
			if (fx.type === "empty") throw Error("unexpected empty slot");
			const params = { ...fx.params, tapeMode: true };
			for (const c of controls) {
				if (
					["mix", "pmPre", "syncDivision", "timeMode", "rateMode"].includes(
						c.id,
					)
				)
					continue;
				const key =
					c.id === "intPmAmount"
						? "amount"
						: c.id === "intPmRatio"
							? "ratio"
							: c.id;
				const draw = (v: unknown) =>
					trace(type, { ...params, amount: 0.3, [key]: v }, 120, 1);
				const a = draw(c.id === "tapeMode" ? false : (c.min ?? 0));
				const b = draw(c.id === "tapeMode" ? true : (c.max ?? 1));
				expect(a).not.toMatch(/NaN|Infinity/);
				expect(a, c.id).not.toEqual(b);
			}
		});
	}
	it("keeps crackles stable", () => {
		const p = { noise: 0.7, crackle: 0.8 };
		expect(trace("loFi", p, 120)).toEqual(trace("loFi", p, 120));
	});
	it("follows the clock only in sync mode", () => {
		for (const type of ["delay", "grainDelay", "vibrato", "tremolo"] as const) {
			const p = { rateMode: "sync", timeMode: "sync", syncDivision: "quarter" };
			expect(trace(type, p, 90)).not.toEqual(trace(type, p, 120));
			expect(trace(type, {}, 90)).toEqual(trace(type, {}, 120));
		}
	});
});
