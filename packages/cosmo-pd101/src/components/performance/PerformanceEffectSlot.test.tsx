import { fireEvent, render, screen } from "@testing-library/react";

import { describe, expect, it, vi } from "vitest";
import type { FxSlotConfig } from "@/lib/synth/bindings/synth";
import { createDefaultFxSlotConfig } from "@/lib/synth/fxSlotSanitizer";
import FxSlotFrame from "../panels/FxSlotFrame";

const setFxSlotType = vi.fn();
const setFxSlotEnabled = vi.fn();
const setFxSlotParams = vi.fn();
let fxSlots: FxSlotConfig[] = [];

vi.mock("@/features/synth/synthStore", () => ({
	useSynthStore: vi.fn((selector) =>
		selector({
			fxSlots,
			setFxSlotType,
			setFxSlotEnabled,
			setFxSlotParams,
		}),
	),
}));

vi.mock("@/components/controls/ControlKnob", () => ({
	default: ({
		label,
		onChange,
	}: {
		label: string;
		onChange: (v: number) => void;
	}) => (
		<button type="button" aria-label={label} onClick={() => onChange(0.75)}>
			Quick control
		</button>
	),
}));

describe("Simple FX", () => {
	it("writes the same phase modulation amount as the editor", () => {
		fxSlots = [createDefaultFxSlotConfig("phaseMod")];
		render(
			<FxSlotFrame
				layout="simple"
				slot={0}
				selected={null}
				onSelect={vi.fn()}
			/>,
		);
		fireEvent.click(screen.getByText("Quick control"));
		expect(setFxSlotParams).toHaveBeenCalledWith(0, { amount: 0.75 });
	});
	it("keeps bypass, quick controls and editing separate from the type picker", () => {
		fxSlots = [createDefaultFxSlotConfig("delay")];
		const onSelect = vi.fn();
		render(
			<FxSlotFrame
				layout="simple"
				slot={0}
				selected={null}
				onSelect={onSelect}
			/>,
		);
		fireEvent.click(screen.getByRole("switch", { name: "Bypass Delay" }));
		expect(setFxSlotEnabled).toHaveBeenCalledWith(0, false);
		fireEvent.click(screen.getByRole("button", { name: /^mix$/i }));
		expect(setFxSlotParams).toHaveBeenCalledWith(0, { mix: 0.75 });
		fireEvent.click(screen.getByRole("button", { name: "Edit Delay" }));
		expect(onSelect).toHaveBeenCalledWith(0);
		fireEvent.click(
			screen.getByRole("button", { name: "Change effect type (Delay)" }),
		);
		fireEvent.click(screen.getByRole("button", { name: "Remove Effect" }));
		expect(setFxSlotType).toHaveBeenCalledWith(0, "empty");
	});
});
