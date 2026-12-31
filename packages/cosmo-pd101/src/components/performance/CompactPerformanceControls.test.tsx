import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSynthStore } from "@/features/synth/synthStore";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import CompactPerformanceControls from "./CompactPerformanceControls";

vi.mock("@/components/panels/macro/MacroKnobsPanel", () => ({
	MacroKnob: ({ macroIndex }: { macroIndex: number }) => (
		<div data-testid={`macro-knob-${macroIndex}`} />
	),
}));

vi.mock("./PerformanceSoundPanel", () => ({
	default: () => <div data-testid="simple-sound-panel" />,
}));

vi.mock("./PerformanceEnvelopePanel", () => ({
	default: () => <div data-testid="simple-envelope-panel" />,
}));

vi.mock("../panels/FxChain", () => ({
	default: () => <div data-testid="simple-fx-chain" />,
}));

vi.mock("../panels/FxEditor", () => ({
	default: ({ onClose }: { onClose?: () => void }) => (
		<div data-testid="fx-editor">
			{onClose ? (
				<button type="button" aria-label="Close FX editor" onClick={onClose}>
					close
				</button>
			) : null}
		</div>
	),
}));

describe("CompactPerformanceControls", () => {
	beforeEach(() => {
		useSynthUiStore.setState({ simpleExpandedSection: "sound" });
		useSynthStore.getState().setFxSlotType(0, "chorus");
	});

	it("switches between Voice, Envelope, and Effects via the left icon tabs", () => {
		render(<CompactPerformanceControls selected={null} onSelect={vi.fn()} />);

		const voiceTab = screen.getByRole("tab", { name: "Voice" });
		const envelopeTab = screen.getByRole("tab", { name: "Envelope" });
		const effectsTab = screen.getByRole("tab", { name: "Effects" });

		expect(voiceTab).toHaveAttribute("aria-selected", "true");
		expect(screen.getByTestId("simple-sound-panel")).toBeInTheDocument();
		expect(
			screen.queryByTestId("simple-envelope-panel"),
		).not.toBeInTheDocument();

		fireEvent.click(envelopeTab);
		expect(envelopeTab).toHaveAttribute("aria-selected", "true");
		expect(voiceTab).toHaveAttribute("aria-selected", "false");
		expect(screen.getByTestId("simple-envelope-panel")).toBeInTheDocument();
		expect(screen.queryByTestId("simple-sound-panel")).not.toBeInTheDocument();

		fireEvent.click(effectsTab);
		expect(effectsTab).toHaveAttribute("aria-selected", "true");
		expect(screen.getByTestId("simple-fx-chain")).toBeInTheDocument();
		expect(
			screen.queryByTestId("simple-envelope-panel"),
		).not.toBeInTheDocument();
	});

	it("renders FxEditor inline inside the Effects tab panel when a non-empty slot is selected", () => {
		useSynthUiStore.setState({ simpleExpandedSection: "effects" });
		const onSelect = vi.fn();
		render(<CompactPerformanceControls selected={0} onSelect={onSelect} />);

		expect(screen.getByTestId("compact-inline-fx-editor")).toBeInTheDocument();
		expect(screen.queryByTestId("simple-fx-chain")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Close FX editor" }));
		expect(onSelect).toHaveBeenCalledWith(null);
	});
});
