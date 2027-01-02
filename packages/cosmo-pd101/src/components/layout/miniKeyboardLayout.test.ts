import { describe, expect, it } from "vitest";
import {
	buildKeyboardLayout,
	formatNoteName,
	getBlackKeyWidthPercent,
	getKeyboardEndNote,
	getWhiteKeyCount,
} from "./miniKeyboardLayout";

describe("miniKeyboardLayout", () => {
	it("builds C3–F5 for 2.5 octaves with no trailing black key past F", () => {
		const { whiteKeys, blackKeys } = buildKeyboardLayout(48, 2.5);

		expect(whiteKeys).toHaveLength(18);
		expect(blackKeys).toHaveLength(12);
		expect(whiteKeys.length + blackKeys.length).toBe(30);

		expect(whiteKeys[0]).toMatchObject({ note: 48, label: "C", black: false });
		expect(whiteKeys[whiteKeys.length - 1]).toMatchObject({
			note: 77,
			label: "F",
			black: false,
		});
		expect(blackKeys[blackKeys.length - 1]).toMatchObject({
			note: 75,
			label: "D#",
			black: true,
		});
		expect(blackKeys.some((key) => key.note > 77)).toBe(false);
		expect(blackKeys.some((key) => key.note === 78)).toBe(false);
		for (const key of blackKeys) {
			expect(key.left).toBeGreaterThan(0);
			expect(key.left).toBeLessThan(100);
		}
	});

	it("builds 1.5 octaves cleanly ending on F", () => {
		const { whiteKeys, blackKeys } = buildKeyboardLayout(48, 1.5);

		expect(whiteKeys).toHaveLength(11);
		expect(blackKeys).toHaveLength(7);
		expect(whiteKeys.length + blackKeys.length).toBe(18);
		expect(whiteKeys[whiteKeys.length - 1]?.note).toBe(65);
		expect(blackKeys.some((key) => key.note > 65)).toBe(false);
	});

	it("preserves exact key counts for whole octaves", () => {
		for (const [octaves, whites, blacks] of [
			[1, 7, 5],
			[2, 14, 10],
			[3, 21, 15],
			[5, 35, 25],
		] as const) {
			const { whiteKeys, blackKeys } = buildKeyboardLayout(36, octaves);
			expect(whiteKeys).toHaveLength(whites);
			expect(blackKeys).toHaveLength(blacks);
			expect(whiteKeys[whiteKeys.length - 1]?.label).toBe("B");
		}
	});

	it("computes black key width from actual white key count for half octaves", () => {
		expect(getWhiteKeyCount(2.5)).toBe(18);
		expect(getBlackKeyWidthPercent(2.5)).toBeCloseTo(50 / 18, 10);
		expect(getBlackKeyWidthPercent(2)).toBeCloseTo(50 / 14, 10);
		expect(getBlackKeyWidthPercent(0)).toBe(0);
	});

	it("computes end notes and formats note names", () => {
		expect(getKeyboardEndNote(48, 2.5)).toBe(77);
		expect(formatNoteName(48)).toBe("C3");
		expect(formatNoteName(77)).toBe("F5");
		expect(getKeyboardEndNote(36, 2)).toBe(59);
		expect(formatNoteName(36)).toBe("C2");
		expect(formatNoteName(59)).toBe("B3");
	});
});
