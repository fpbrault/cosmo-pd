import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import FxSlotFrame from "./FxSlotFrame";

const setFxSlotType = vi.fn();
const setFxSlotEnabled = vi.fn();

vi.mock("@dnd-kit/sortable", () => ({
	defaultAnimateLayoutChanges: vi.fn(() => true),
	useSortable: vi.fn(() => ({
		attributes: {},
		listeners: {},
		setNodeRef: vi.fn(),
		transform: null,
		transition: undefined,
		isDragging: false,
	})),
}));

vi.mock("@dnd-kit/utilities", () => ({
	CSS: {
		Transform: {
			toString: () => undefined,
		},
	},
}));

vi.mock("@/features/synth/synthStore", () => ({
	useSynthStore: vi.fn((selector) =>
		selector({
			fxInstanceIds: [7, 2, 3, 4, 5, 6],
			modMatrix: { routes: [{ destination: "fx7.delayMix" }] },
			fxSlots: [
				{ type: "delay", params: { enabled: true } },
				{ type: "empty", params: {} },
				{ type: "empty", params: {} },
				{ type: "empty", params: {} },
				{ type: "empty", params: {} },
				{ type: "empty", params: {} },
			],
			setFxSlotType,
			setFxSlotEnabled,
		}),
	),
}));

describe("FxSlotFrame", () => {
	it("keeps the Advanced effect picker, bypass and edit actions separate", () => {
		const onSelect = vi.fn();
		render(
			<FxSlotFrame
				slot={0}
				layout="focus"
				selected={null}
				onSelect={onSelect}
			/>,
		);
		const picker = screen.getByRole("button", {
			name: "Change effect type (Delay)",
		});
		expect(picker).toHaveTextContent("Delay");
		fireEvent.click(screen.getByRole("switch", { name: "Bypass Delay" }));
		expect(setFxSlotEnabled).toHaveBeenCalledWith(0, false);
		expect(onSelect).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Edit Delay" }));
		expect(onSelect).toHaveBeenCalledWith(0);
		expect(picker).toHaveAttribute("aria-expanded", "false");
	});
	it("changes a modulated effect without confirmation", () => {
		render(
			<FxSlotFrame
				slot={0}
				layout="focus"
				selected={null}
				onSelect={vi.fn()}
			/>,
		);

		fireEvent.click(
			screen.getByRole("button", { name: "Change effect type (Delay)" }),
		);

		expect(
			screen.getByRole("dialog", { name: "Select effect type" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Delay" })).toBeInTheDocument();

		const confirm = vi.fn(() => false);
		vi.stubGlobal("confirm", confirm);
		try {
			fireEvent.click(screen.getByRole("button", { name: "Chorus" }));
			expect(confirm).not.toHaveBeenCalled();
		} finally {
			vi.unstubAllGlobals();
		}

		expect(setFxSlotType).toHaveBeenCalledWith(0, "chorus");
	});
});
