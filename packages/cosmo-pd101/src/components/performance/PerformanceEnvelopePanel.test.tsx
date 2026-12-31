import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import PerformanceEnvelopePanel from "./PerformanceEnvelopePanel";

vi.mock("@/components/editor/EnvelopeKeyFollowControl", () => ({
	EnvelopeKeyFollowControl: () => <div data-testid="env-key-follow" />,
}));

vi.mock("@/components/editor/StepEnvelopeEditor", () => ({
	default: ({
		title,
		lineIndex,
		envKind,
		headerEnd,
	}: {
		title: string;
		lineIndex: 1 | 2;
		envKind: string;
		headerEnd?: React.ReactNode;
	}) => (
		<div
			data-testid="mock-step-envelope-editor"
			data-line={String(lineIndex)}
			data-kind={envKind}
		>
			<span>{title}</span>
			{headerEnd}
		</div>
	),
}));

vi.mock("./CompactEnvelopePreset", () => ({
	default: ({
		lineIndex,
		envKind,
		onEditorToggle,
	}: {
		lineIndex: 1 | 2;
		envKind: string;
		onEditorToggle: () => void;
	}) => (
		<button
			type="button"
			data-testid={`open-line-${lineIndex}-${envKind}`}
			onClick={onEditorToggle}
		>
			Line {lineIndex} {envKind}
		</button>
	),
}));

vi.mock("./CompactLineEditToggle", () => ({
	default: () => <div data-testid="compact-line-toggle" />,
}));

const makeLineModel = (lineIndex: 1 | 2) => ({
	meta: { lineIndex, isAudible: true },
	envelopes: {
		envs: {
			dco: { env: {}, envColor: "#9cb937", setEnv: vi.fn() },
			dcw: { env: {}, envColor: "#60a5fa", setEnv: vi.fn() },
			dca: { env: {}, envColor: "#f97316", setEnv: vi.fn() },
		},
	},
});

vi.mock("@/components/editor/usePhaseLineModel", () => ({
	usePhaseLineModel: (lineIndex: 1 | 2) => makeLineModel(lineIndex),
}));

describe("PerformanceEnvelopePanel", () => {
	beforeEach(() => {
		useSynthUiStore.setState({ simpleEditedLine: 1 });
	});

	it("preserves the inline envelope editor and syncs simpleEditedLine when resizing from 6-envelope grid to single-line mode", () => {
		const { rerender } = render(
			<PerformanceEnvelopePanel inlineEditor showAllLines showHeader />,
		);

		fireEvent.click(screen.getByTestId("open-line-2-dco"));
		expect(
			screen.getByTestId("compact-inline-envelope-editor"),
		).toBeInTheDocument();
		expect(screen.getByTestId("mock-step-envelope-editor")).toHaveAttribute(
			"data-line",
			"2",
		);
		expect(useSynthUiStore.getState().simpleEditedLine).toBe(2);

		// Simulate shrinking drawer height so showAllLines flips to false
		rerender(
			<PerformanceEnvelopePanel inlineEditor showAllLines={false} showHeader />,
		);

		expect(
			screen.getByTestId("compact-inline-envelope-editor"),
		).toBeInTheDocument();
		expect(screen.getByTestId("mock-step-envelope-editor")).toHaveAttribute(
			"data-line",
			"2",
		);
		expect(useSynthUiStore.getState().simpleEditedLine).toBe(2);
	});
});
