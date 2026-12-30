import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
	migrateLegacyVisualizationMode,
	VISUALIZATION_MODES as SCOPE_VISUALIZATION_MODES,
	type VisualizationMode as ScopeVisualizationMode,
} from "@/features/visualization/visualizationModes";
export const SYNTH_UI_STATE_STORAGE_KEY = "cosmo-pd101-ui-state";

export type {
	KeyboardInputMode,
	ScopeColorTheme,
} from "./globalSynthSettingsStore";

export type MainPanelMode = "phase" | "fx" | "mod";
export type SynthWorkspaceMode = "edit" | "performance";
export type PhaseLinePanelTab =
	"line1-algos" | "line2-algos" | "line1-envelopes" | "line2-envelopes";
export type EnvTab = "dco" | "dcw" | "dca";
export type SimpleExpandedSection = "sound" | "envelope" | "effects";
export type SimpleEditedLine = 1 | 2;
export type SimpleEditedAlgo = "a" | "b";
export type SimpleEditedAlgoByLine = {
	1: SimpleEditedAlgo;
	2: SimpleEditedAlgo;
};

type SynthUiState = {
	workspaceMode: SynthWorkspaceMode;
	mainPanelMode: MainPanelMode;
	phaseLinePanelTab: PhaseLinePanelTab;
	activeEnvTab: EnvTab;
	simpleExpandedSection: SimpleExpandedSection;
	simpleEditedLine: SimpleEditedLine;
	simpleEditedAlgoByLine: SimpleEditedAlgoByLine;
	keyboardVisible: boolean;
	keyboardOctaves: number;
	keyboardRange: number;
	keyboardHeight: number;
	libraryModeOpen: boolean;
	scopeCycles: number;
	scopeVerticalZoom: number;
	/** @deprecated Retained only so older DAW sessions can round-trip this value. */
	scopeTriggerLevel: number;
	scopeVisualizationMode: ScopeVisualizationMode;
	brandInfoOpen: boolean;
	midiLearnOpen: boolean;
	macroLabelEditorOpen: boolean;
	keyboardSettingsOpen: boolean;
};

type SynthUiActions = {
	setWorkspaceMode: (mode: SynthWorkspaceMode) => void;
	setMainPanelMode: (mode: MainPanelMode) => void;
	setPhaseLinePanelTab: (tab: PhaseLinePanelTab) => void;
	setActiveEnvTab: (tab: EnvTab) => void;
	setSimpleExpandedSection: (section: SimpleExpandedSection) => void;
	setSimpleEditedLine: (line: SimpleEditedLine) => void;
	setSimpleEditedAlgoForLine: (
		line: SimpleEditedLine,
		algo: SimpleEditedAlgo,
	) => void;
	setKeyboardVisible: (visible: boolean) => void;
	setKeyboardOctaves: (octaves: number) => void;
	setKeyboardRange: (range: number) => void;
	setKeyboardHeight: (height: number) => void;
	setLibraryModeOpen: (open: boolean) => void;
	setScopeCycles: (cycles: number) => void;
	setScopeVerticalZoom: (zoom: number) => void;
	/** @deprecated Manual triggering is retired; retained for legacy session state. */
	setScopeTriggerLevel: (level: number) => void;
	setScopeVisualizationMode: (mode: ScopeVisualizationMode) => void;
	setBrandInfoOpen: (open: boolean) => void;
	setMidiLearnOpen: (open: boolean) => void;
	setMacroLabelEditorOpen: (open: boolean) => void;
	setKeyboardSettingsOpen: (open: boolean) => void;
};

export type SynthUiStore = SynthUiState & SynthUiActions;

const MAIN_PANEL_MODES = new Set<MainPanelMode>(["phase", "fx", "mod"]);
const PHASE_LINE_PANEL_TABS = new Set<PhaseLinePanelTab>([
	"line1-algos",
	"line2-algos",
	"line1-envelopes",
	"line2-envelopes",
]);
const ENV_TABS = new Set<EnvTab>(["dco", "dcw", "dca"]);
const SIMPLE_EXPANDED_SECTIONS = new Set<SimpleExpandedSection>([
	"sound",
	"envelope",
	"effects",
]);
const SIMPLE_EDITED_ALGOS = new Set<SimpleEditedAlgo>(["a", "b"]);

const DEFAULT_UI_STATE: SynthUiState = {
	workspaceMode: "performance",
	mainPanelMode: "phase",
	phaseLinePanelTab: "line1-algos",
	activeEnvTab: "dcw",
	simpleExpandedSection: "sound",
	simpleEditedLine: 1,
	simpleEditedAlgoByLine: { 1: "a", 2: "a" },
	keyboardVisible: true,
	keyboardOctaves: 2,
	keyboardRange: 0,
	keyboardHeight: 160,
	libraryModeOpen: false,
	scopeCycles: 2,
	scopeVerticalZoom: 1,
	scopeTriggerLevel: 128,
	scopeVisualizationMode: "spectrumWaterfall",
	brandInfoOpen: false,
	midiLearnOpen: false,
	macroLabelEditorOpen: false,
	keyboardSettingsOpen: false,
};

const getStringValue = (value: unknown): string | null =>
	typeof value === "string" ? value : null;

const normalizeSynthUiState = (value: unknown): SynthUiState => {
	if (typeof value !== "object" || value === null) {
		return DEFAULT_UI_STATE;
	}

	const candidate = value as Record<string, unknown>;
	const workspaceMode = getStringValue(candidate.workspaceMode);
	const legacyPerformanceMode = migrateLegacyVisualizationMode(
		candidate.performanceDisplayMode,
	);
	const mainPanelMode = getStringValue(candidate.mainPanelMode);
	const phaseLinePanelTab = getStringValue(candidate.phaseLinePanelTab);
	const activeEnvTab = getStringValue(candidate.activeEnvTab);
	const simpleExpandedSection = getStringValue(candidate.simpleExpandedSection);
	const persistedAlgos = candidate.simpleEditedAlgoByLine;
	const persistedAlgoByLine: SimpleEditedAlgoByLine = {
		1:
			typeof persistedAlgos === "object" &&
			persistedAlgos !== null &&
			SIMPLE_EDITED_ALGOS.has(
				(persistedAlgos as Record<string, unknown>)["1"] as SimpleEditedAlgo,
			)
				? ((persistedAlgos as Record<string, unknown>)["1"] as SimpleEditedAlgo)
				: "a",
		2:
			typeof persistedAlgos === "object" &&
			persistedAlgos !== null &&
			SIMPLE_EDITED_ALGOS.has(
				(persistedAlgos as Record<string, unknown>)["2"] as SimpleEditedAlgo,
			)
				? ((persistedAlgos as Record<string, unknown>)["2"] as SimpleEditedAlgo)
				: "a",
	};
	const persistedVisualizationMode = migrateLegacyVisualizationMode(
		candidate.scopeVisualizationMode,
	);
	const normalizedWorkspaceMode =
		workspaceMode === "performance" || workspaceMode === "edit"
			? workspaceMode
			: DEFAULT_UI_STATE.workspaceMode;
	const visualizationMode =
		normalizedWorkspaceMode === "performance"
			? (legacyPerformanceMode ?? persistedVisualizationMode)
			: (persistedVisualizationMode ?? legacyPerformanceMode);

	const simpleEditedLine =
		candidate.simpleEditedLine === 1 || candidate.simpleEditedLine === 2
			? candidate.simpleEditedLine
			: DEFAULT_UI_STATE.simpleEditedLine;
	const simpleEditedAlgoByLine =
		typeof persistedAlgos === "object" && persistedAlgos !== null
			? persistedAlgoByLine
			: DEFAULT_UI_STATE.simpleEditedAlgoByLine;

	return {
		workspaceMode: normalizedWorkspaceMode,
		mainPanelMode:
			mainPanelMode && MAIN_PANEL_MODES.has(mainPanelMode as MainPanelMode)
				? (mainPanelMode as MainPanelMode)
				: DEFAULT_UI_STATE.mainPanelMode,
		phaseLinePanelTab:
			phaseLinePanelTab &&
			PHASE_LINE_PANEL_TABS.has(phaseLinePanelTab as PhaseLinePanelTab)
				? (phaseLinePanelTab as PhaseLinePanelTab)
				: DEFAULT_UI_STATE.phaseLinePanelTab,
		activeEnvTab:
			activeEnvTab && ENV_TABS.has(activeEnvTab as EnvTab)
				? (activeEnvTab as EnvTab)
				: DEFAULT_UI_STATE.activeEnvTab,
		simpleExpandedSection:
			simpleExpandedSection &&
			SIMPLE_EXPANDED_SECTIONS.has(
				simpleExpandedSection as SimpleExpandedSection,
			)
				? (simpleExpandedSection as SimpleExpandedSection)
				: DEFAULT_UI_STATE.simpleExpandedSection,
		simpleEditedLine,
		simpleEditedAlgoByLine,
		keyboardVisible:
			typeof candidate.keyboardVisible === "boolean"
				? candidate.keyboardVisible
				: DEFAULT_UI_STATE.keyboardVisible,
		keyboardOctaves:
			typeof candidate.keyboardOctaves === "number" &&
			candidate.keyboardOctaves >= 1 &&
			candidate.keyboardOctaves <= 5
				? candidate.keyboardOctaves
				: DEFAULT_UI_STATE.keyboardOctaves,
		keyboardRange:
			typeof candidate.keyboardRange === "number" &&
			candidate.keyboardRange >= -2 &&
			candidate.keyboardRange <= 2
				? candidate.keyboardRange
				: DEFAULT_UI_STATE.keyboardRange,
		keyboardHeight:
			typeof candidate.keyboardHeight === "number" &&
			candidate.keyboardHeight >= 64 &&
			candidate.keyboardHeight <= 256
				? candidate.keyboardHeight
				: DEFAULT_UI_STATE.keyboardHeight,
		libraryModeOpen:
			typeof candidate.libraryModeOpen === "boolean"
				? candidate.libraryModeOpen
				: DEFAULT_UI_STATE.libraryModeOpen,
		scopeCycles:
			typeof candidate.scopeCycles === "number" &&
			candidate.scopeCycles >= 0.5 &&
			candidate.scopeCycles <= 8
				? candidate.scopeCycles
				: DEFAULT_UI_STATE.scopeCycles,
		scopeVerticalZoom:
			typeof candidate.scopeVerticalZoom === "number" &&
			candidate.scopeVerticalZoom >= 0.25 &&
			candidate.scopeVerticalZoom <= 4
				? candidate.scopeVerticalZoom
				: DEFAULT_UI_STATE.scopeVerticalZoom,
		scopeTriggerLevel:
			typeof candidate.scopeTriggerLevel === "number" &&
			candidate.scopeTriggerLevel >= 0 &&
			candidate.scopeTriggerLevel <= 255
				? candidate.scopeTriggerLevel
				: DEFAULT_UI_STATE.scopeTriggerLevel,
		scopeVisualizationMode:
			visualizationMode &&
			SCOPE_VISUALIZATION_MODES.includes(
				visualizationMode as ScopeVisualizationMode,
			)
				? (visualizationMode as ScopeVisualizationMode)
				: DEFAULT_UI_STATE.scopeVisualizationMode,
		brandInfoOpen:
			typeof candidate.brandInfoOpen === "boolean"
				? candidate.brandInfoOpen
				: DEFAULT_UI_STATE.brandInfoOpen,
		midiLearnOpen:
			typeof candidate.midiLearnOpen === "boolean"
				? candidate.midiLearnOpen
				: DEFAULT_UI_STATE.midiLearnOpen,
		macroLabelEditorOpen:
			typeof candidate.macroLabelEditorOpen === "boolean"
				? candidate.macroLabelEditorOpen
				: DEFAULT_UI_STATE.macroLabelEditorOpen,
		keyboardSettingsOpen:
			typeof candidate.keyboardSettingsOpen === "boolean"
				? candidate.keyboardSettingsOpen
				: DEFAULT_UI_STATE.keyboardSettingsOpen,
	};
};

export const useSynthUiStore = create<SynthUiStore>()(
	persist(
		(set) => ({
			...DEFAULT_UI_STATE,
			setWorkspaceMode: (mode) => set({ workspaceMode: mode }),
			setMainPanelMode: (mode) => set({ mainPanelMode: mode }),
			setPhaseLinePanelTab: (tab) => set({ phaseLinePanelTab: tab }),
			setActiveEnvTab: (tab) => set({ activeEnvTab: tab }),
			setSimpleExpandedSection: (section) =>
				set({ simpleExpandedSection: section }),
			setSimpleEditedLine: (line) => set({ simpleEditedLine: line }),
			setSimpleEditedAlgoForLine: (line, algo) =>
				set((state) => ({
					simpleEditedLine: line,
					simpleEditedAlgoByLine: {
						...state.simpleEditedAlgoByLine,
						[line]: algo,
					},
				})),
			setKeyboardVisible: (visible) => set({ keyboardVisible: visible }),
			setKeyboardOctaves: (octaves) => set({ keyboardOctaves: octaves }),
			setKeyboardRange: (range) => set({ keyboardRange: range }),
			setKeyboardHeight: (height) => set({ keyboardHeight: height }),
			setLibraryModeOpen: (open) => set({ libraryModeOpen: open }),
			setScopeCycles: (cycles) => set({ scopeCycles: cycles }),
			setScopeVerticalZoom: (zoom) => set({ scopeVerticalZoom: zoom }),
			setScopeTriggerLevel: (level) => set({ scopeTriggerLevel: level }),
			setScopeVisualizationMode: (mode) =>
				set({ scopeVisualizationMode: mode }),
			setBrandInfoOpen: (open) => set({ brandInfoOpen: open }),
			setMidiLearnOpen: (open) => set({ midiLearnOpen: open }),
			setMacroLabelEditorOpen: (open) => set({ macroLabelEditorOpen: open }),
			setKeyboardSettingsOpen: (open) => set({ keyboardSettingsOpen: open }),
		}),
		{
			name: SYNTH_UI_STATE_STORAGE_KEY,
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				workspaceMode: state.workspaceMode,
				mainPanelMode: state.mainPanelMode,
				phaseLinePanelTab: state.phaseLinePanelTab,
				activeEnvTab: state.activeEnvTab,
				simpleExpandedSection: state.simpleExpandedSection,
				simpleEditedLine: state.simpleEditedLine,
				simpleEditedAlgoByLine: state.simpleEditedAlgoByLine,
				keyboardVisible: state.keyboardVisible,
				keyboardOctaves: state.keyboardOctaves,
				keyboardRange: state.keyboardRange,
				keyboardHeight: state.keyboardHeight,
				libraryModeOpen: state.libraryModeOpen,
				scopeCycles: state.scopeCycles,
				scopeVerticalZoom: state.scopeVerticalZoom,
				scopeTriggerLevel: state.scopeTriggerLevel,
				scopeVisualizationMode: state.scopeVisualizationMode,
			}),
			merge: (persistedState, currentState) => ({
				...currentState,
				...normalizeSynthUiState(persistedState),
			}),
		},
	),
);
