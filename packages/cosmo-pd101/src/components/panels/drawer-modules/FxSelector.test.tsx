import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import FxSelector from "./FxSelector";

const fx = vi.hoisted(() => ({
	config: { type: "vibrato" },
	slot: 3,
	setFxSlotParams: vi.fn(),
}));
vi.mock("./FxSlotModuleContext", () => ({ useFxSlotModule: () => fx }));
vi.mock("./custom/utils", () => ({
	getFxControlLabel: () => "Wave",
	getFxControlOptionLabel: (_: string, param: string, value: number) =>
		param + value,
	getFxControlOptionTooltip: () => "Choose shape",
}));

describe("FX CZ selectors", () => {
	it.each([
		["vibrato", 2, "M1 14 L12 2 V14 L23 2 V14"],
		["tremolo", 2, "M1 14 V2 H12 V14 H23 V2"],
	] as const)(
		"maps %s shapes by engine ID and keeps localized names",
		(type, value, path) => {
			fx.config.type = type;
			render(
				<FxSelector
					ctrl={{
						kind: "buttonGroup",
						sourceIndex: 0,
						param: "waveform",
						label: "Wave",
						options: [1, 2].map((value) => ({ value, label: String(value) })),
					}}
					value={value}
				/>,
			);
			const selected = screen.getByRole("button", {
				name: "waveform2",
				pressed: true,
			});
			expect(selected).toHaveAttribute("data-hover-info", "Choose shape");
			expect(selected.parentElement?.querySelector("path")).toHaveAttribute(
				"d",
				path,
			);
			fireEvent.click(
				screen.getByRole("button", { name: "waveform1", pressed: false }),
			);
			expect(fx.setFxSlotParams).toHaveBeenCalledWith(3, { waveform: 1 });
		},
	);
});
