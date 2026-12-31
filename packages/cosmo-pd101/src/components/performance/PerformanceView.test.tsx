import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PresetManagerProvider } from "@/context/PresetManagerContext";
import PerformanceView from "./PerformanceView";

const mockUiState = {
	simpleExpandedSection: "sound" as "sound" | "envelope" | "effects",
	scopeVisualizationMode: "spectrumWaterfall" as const,
};

const mockSynthState = {
	fxSlots: [
		{ type: "chorus" },
		{ type: "empty" },
		{ type: "empty" },
		{ type: "empty" },
		{ type: "empty" },
		{ type: "empty" },
	],
};

vi.mock("@/features/synth/synthUiStore", () => ({
	useSynthUiStore: (selector: (state: typeof mockUiState) => unknown) =>
		selector(mockUiState),
}));

vi.mock("@/features/synth/synthStore", () => ({
	useSynthStore: (selector: (state: typeof mockSynthState) => unknown) =>
		selector(mockSynthState),
}));

vi.mock("./PerformanceAudioDisplay", () => ({
	default: () => <div data-testid="performance-audio-display" />,
}));

vi.mock("./CompactPerformanceControls", () => ({
	default: ({
		selected,
		onSelect,
	}: {
		selected: number | null;
		onSelect: (slot: number | null) => void;
	}) => (
		<div data-testid="performance-controls" data-compact-tabbed="true">
			<button
				type="button"
				data-testid="select-fx-slot-0"
				onClick={() => onSelect(selected === 0 ? null : 0)}
			>
				select slot 0
			</button>
		</div>
	),
}));

vi.mock("./PerformanceControlsPanel", () => ({
	default: ({
		selected,
		onSelect,
	}: {
		selected: number | null;
		onSelect: (slot: number | null) => void;
	}) => (
		<div data-testid="performance-controls">
			<button
				type="button"
				data-testid="select-fx-slot-0"
				onClick={() => onSelect(selected === 0 ? null : 0)}
			>
				select slot 0
			</button>
		</div>
	),
}));

vi.mock("../panels/FxEditor", () => ({
	default: ({
		slot,
		compact,
		onClose,
	}: {
		slot: number;
		compact?: boolean;
		onClose?: () => void;
	}) => (
		<div
			data-testid="fx-editor"
			data-slot={String(slot)}
			data-compact={compact ? "true" : "false"}
		>
			{onClose ? (
				<button type="button" aria-label="Close FX editor" onClick={onClose}>
					close
				</button>
			) : null}
		</div>
	),
}));

const mockPresetManager = {
	allPresetEntries: [],
	libraryStatus: { state: "ready" as const },
	navigationEntryIds: [],
	activePresetId: null,
	activePresetNameBase: "Warm Pad",
	activePresetName: "Warm Pad",
	isPresetDirty: false,
	syncExternalSelection: vi.fn(),
	activatePreset: vi.fn(),
	setNavigationEntryIds: vi.fn(),
	stepPreset: vi.fn(),
	savePreset: vi.fn(),
	savePresetAs: vi.fn(),
	deletePreset: vi.fn(),
	renamePreset: vi.fn(),
	setPresetAuthor: vi.fn(),
	setPresetDescription: vi.fn(),
	setPresetFavorite: vi.fn(),
	setPresetTags: vi.fn(),
	initPreset: vi.fn(),
	exportPreset: vi.fn(),
	importPreset: vi.fn(),
	importPresetFiles: vi.fn(),
	exportCurrentState: vi.fn(),
	recomputeDirtyState: vi.fn(),
	reloadLibrary: vi.fn(),
	retryLibrary: vi.fn(),
	repairLibrary: vi.fn(),
	rebuildLibrary: vi.fn(),
};

function renderPerformanceView(
	props?: React.ComponentProps<typeof PerformanceView>,
) {
	return render(
		<PresetManagerProvider value={mockPresetManager}>
			<PerformanceView {...props} />
		</PresetManagerProvider>,
	);
}

describe("PerformanceView", () => {
	beforeEach(() => {
		mockUiState.simpleExpandedSection = "sound";
	});

	it("renders the visualizer and controls by default", () => {
		renderPerformanceView();
		expect(screen.getByTestId("performance-visualizer")).toBeInTheDocument();
		expect(screen.getByTestId("performance-controls")).toBeInTheDocument();
	});

	it("hides the visualizer when showVisualizer is false while keeping controls visible", () => {
		renderPerformanceView({ showVisualizer: false });
		expect(
			screen.queryByTestId("performance-visualizer"),
		).not.toBeInTheDocument();
		expect(screen.getByTestId("performance-controls")).toBeInTheDocument();
		expect(screen.getByTestId("performance-view")).toHaveAttribute(
			"data-visualizer-visible",
			"false",
		);
	});

	it("passes FX slot selection into CompactPerformanceControls when visualizer is hidden", () => {
		mockUiState.simpleExpandedSection = "effects";
		renderPerformanceView({ showVisualizer: false });

		expect(screen.queryByTestId("fx-editor")).not.toBeInTheDocument();
		fireEvent.click(screen.getByTestId("select-fx-slot-0"));
		expect(screen.getByTestId("performance-controls")).toBeInTheDocument();
	});
});
