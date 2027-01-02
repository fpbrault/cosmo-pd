import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HoverInfoProvider, HoverInfoTrigger } from "./HoverInfo";
import MiniKeyboardOverlay from "./MiniKeyboardOverlay";
import SynthInfoBar from "./SynthInfoBar";
import SynthPanelContainer from "./SynthPanelContainer";
import SynthSidebarButtons from "./SynthSidebarButtons";

vi.mock("@/features/synth/SynthParamController", () => ({
	useSynthParam: vi.fn(() => ({
		value: "poly8",
		setValue: vi.fn(),
	})),
}));

vi.mock("@/features/synth/synthStore", () => ({
	useSynthStore: vi.fn(
		(selector?: (state: Record<string, unknown>) => unknown) => {
			const state = {
				polyMode: "poly8",
				fxSlots: Array.from({ length: 6 }, () => ({
					type: "empty",
					params: { enabled: false },
				})),
				setFxSlotType: vi.fn(),
				setFxSlotEnabled: vi.fn(),
			};
			return typeof selector === "function" ? selector(state) : state;
		},
	),
}));

describe("Layout Components Smoke Tests", () => {
	describe("SynthSidebarButtons", () => {
		it("renders without crashing", () => {
			render(<SynthSidebarButtons />);
		});
	});

	describe("HoverInfo", () => {
		it("renders without crashing", () => {
			render(
				<HoverInfoProvider>
					<HoverInfoTrigger message="Test info">
						{() => <div>Triggered</div>}
					</HoverInfoTrigger>
				</HoverInfoProvider>,
			);
		});
	});

	describe("MiniKeyboardOverlay", () => {
		it("starts collapsed and reveals the default octave settings", () => {
			render(
				<MiniKeyboardOverlay
					activeNotes={[]}
					pitchBend={0}
					modWheel={0}
					onNoteOn={vi.fn()}
					onNoteOff={vi.fn()}
					onPitchBend={vi.fn()}
					onModWheel={vi.fn()}
				/>,
			);
			const tab = screen.getByRole("button", { name: "Octave controls" });
			expect(tab).toHaveAttribute("aria-expanded", "false");
			expect(screen.queryByLabelText("Range")).not.toBeInTheDocument();
			fireEvent.click(tab);
			expect(screen.getByLabelText("Range")).toHaveTextContent("+1");
			expect(screen.getByLabelText("Octaves")).toHaveTextContent("2.5");
			expect(screen.getByText("C3 – F5")).toBeInTheDocument();
			fireEvent.click(screen.getByRole("button", { name: "Increase Range" }));
			fireEvent.click(screen.getByRole("button", { name: "Decrease Octaves" }));
			expect(screen.getByText("C4 – B5")).toBeInTheDocument();
			fireEvent.click(screen.getByRole("button", { name: "Decrease Range" }));
			fireEvent.click(screen.getByRole("button", { name: "Increase Octaves" }));
			expect(screen.getByText("C3 – F5")).toBeInTheDocument();
		});
	});

	describe("SynthInfoBar", () => {
		it("renders without crashing", () => {
			render(
				<SynthInfoBar
					infoText="Test Info"
					showKeyboardToggle={true}
					keyboardVisible={false}
					onKeyboardToggle={vi.fn()}
				/>,
			);
		});
	});

	describe("SynthPanelContainer", () => {
		it("renders without crashing", () => {
			render(
				<SynthPanelContainer
					enabled={true}
					showEnableToggle={true}
					onToggleEnabled={vi.fn()}
				>
					<div>Content</div>
				</SynthPanelContainer>,
			);
		});
	});
});
