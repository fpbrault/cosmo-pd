export { default as MidiLearnPanel } from "./components/panels/midi/MidiLearnPanel";
export {
	AUV3_ADVANCED_COMPACT_HEIGHT,
	AUV3_COMPACT_LIBRARY_MAX_HEIGHT,
	AUV3_COMPACT_LIBRARY_MIN_HEIGHT,
	AUV3_FULL_HEIGHT_FALLBACK_PX,
	AUV3_FULL_HEIGHT_SCREEN_RATIO,
	AUV3_SIMPLE_COMPACT_HEIGHT,
	type Auv3FitMode,
	type Auv3HostedLayoutMode,
	type Auv3HostedLayoutPolicy,
	type Auv3HostFitLayout,
	type Auv3VerticalAlign,
	computeAuv3AvailableVirtualHeight,
	computeAuv3HostFitLayout,
	isAuv3FullHeightHost,
	resolveAuv3HostedLayoutPolicy,
} from "./components/renderer/auv3HostFitLayout";
export {
	computeRendererFrameLayout,
	type RendererFrameLayout,
	SYNTH_RENDERER_DESIGN_HEIGHT,
	SYNTH_RENDERER_DESIGN_WIDTH,
	SYNTH_RENDERER_MAX_ASPECT_RATIO,
	SYNTH_RENDERER_MIN_ASPECT_RATIO,
} from "./components/renderer/rendererFrameLayout";
export {
	default as SynthRenderer,
	SharedSynthRenderer,
	type SynthHostedLayoutConfig,
	type SynthRendererProps,
} from "./components/renderer/SynthRenderer";
export {
	PresetManagerProvider,
	usePresetManager,
} from "./context/PresetManagerContext";
export { createWebPresetManagerRepository } from "./features/synth/createWebPresetManagerRepository";
export {
	type PluginPresetSession,
	usePluginBridgeSynthEngine,
} from "./features/synth/engine/pluginBridgeSynthEngineAdapter";
export type {
	GlobalSynthSettingsData,
	GlobalSynthSettingsStore,
	KeyboardInputMode,
	ScopeColorTheme,
} from "./features/synth/globalSynthSettingsStore";
export {
	DEFAULT_GLOBAL_SYNTH_SETTINGS,
	GLOBAL_SETTINGS_STORAGE_KEY,
	normalizeGlobalSynthSettings,
	normalizeKeyboardInputMode,
	normalizeScopeColorTheme,
	normalizeVelocityCurve,
	useGlobalSynthSettings,
} from "./features/synth/globalSynthSettingsStore";
export { useAudioEngine } from "./features/synth/hooks/useAudioEngine";
export { useMidiLearnBindings } from "./features/synth/hooks/useMidiLearnBindings";
export { useNoteHandling } from "./features/synth/hooks/useNoteHandling";
export { useSynthParamsToWorklet } from "./features/synth/hooks/useSynthParamsToWorklet";
export type { MidiBinding } from "./features/synth/midiLearnStore";
export {
	refreshMidiLearnState,
	subscribeMidiLearnState,
	useMidiLearnStore,
} from "./features/synth/midiLearnStore";
export type {
	ExportedPresetFile,
	PresetActivationResult,
	PresetImportBatchResult,
	PresetLibrarySnapshot,
	PresetLibraryStatus,
	PresetManagerRepository,
	PresetManagerSession,
	PresetStateSync,
	SavePresetRequest,
} from "./features/synth/presetManagerRepository";
export type {
	ScopeFrame,
	SynthRuntime,
	SynthScopeFrameSubscription,
} from "./features/synth/runtime/synthRuntime";
export type { SynthParamKey } from "./features/synth/SynthParamController";
export { SYNTH_PARAM_SETTERS } from "./features/synth/SynthParamController";
export {
	DEFAULT_VOICE_LIMIT,
	MAX_VOICE_LIMIT,
	MIN_VOICE_LIMIT,
	useSynthStore,
} from "./features/synth/synthStore";
export type {
	EnvTab,
	MainPanelMode,
	PhaseLinePanelTab,
	SimpleEditedAlgo,
	SimpleEditedAlgoByLine,
	SimpleEditedLine,
	SynthUiStore,
} from "./features/synth/synthUiStore";
export {
	SYNTH_UI_STATE_STORAGE_KEY,
	useSynthUiStore,
} from "./features/synth/synthUiStore";
export type { LibraryPreset } from "./features/synth/types/libraryPreset";
export type { PresetEntry } from "./features/synth/types/presetEntry";
export type {
	PresetEntryId,
	PresetManagerController,
	PresetRef,
} from "./features/synth/useSynthPresetManager";
export { useSynthPresetManager } from "./features/synth/useSynthPresetManager";
export {
	VISUALIZATION_MODE_DEFINITIONS,
	VISUALIZATION_MODES,
	type VisualizationFramePolicy,
	type VisualizationMode,
	type VisualizationModeDefinition,
	type VisualizationSurface,
} from "./features/visualization/visualizationModes";
export { i18n, initI18n } from "./i18n";
export type {
	DecodedPatch,
	EnvelopeStep,
	ModulationType,
	WaveformConfig,
	WaveformId,
} from "./lib/midi/czSysexDecoder";
export { decodeCzPatch, WF_NAMES } from "./lib/midi/czSysexDecoder";
export type {
	SessionEditorState,
	SessionState,
} from "./lib/sessionState";
export type {
	AddPresetResponse,
	BridgeJsonValue,
	EditorState,
	ExportPresetResponse,
	FxModulePresetEntry,
	GlobalSettings,
	GlobalSettingsPatch,
	LoadPresetPayload,
	LoadPresetResponse,
	MidiLearnBinding,
	MidiLearnState,
	PluginIpcMethods,
	PluginIpcRequest,
	PresetBankBundle,
	PresetLibraryActionResponse,
	PresetLibraryEntry,
	PresetLibraryResponse,
	PresetLibrarySummaryEntry,
	PresetSession,
	RuntimeModSources,
	RuntimeVoiceDebugState,
	SaveFxModulePresetPayload,
	SavePresetPayload,
	SavePresetResponse,
	ScopeDataResponse,
	SynthParams,
	TransportInfoResponse,
	UiParamChange,
} from "./lib/synth/bindings/plugin-bridge";
export type {
	AlgoControlValueV1,
	FxSlotConfig,
	FxSlotType,
	ModMatrix,
	StepEnvData,
	SynthPresetV1,
} from "./lib/synth/bindings/synth";
export {
	cosmoWorkletUrl,
	synthBindingsUrl,
	synthWasmUrl,
} from "./lib/synth/cosmoWorkletUrl";
export { convertDecodedPatchToSynthPreset } from "./lib/synth/czPresetConverter";
export { FACTORY_PRESETS } from "./lib/synth/factoryCzPresets";
export type {
	PluginBridgeWindowCapabilities,
	PluginBridgeWindowFacade,
	ScopeFrameMetadata,
	ScopeRequestHint,
} from "./lib/synth/pluginBridgeWindow";
export {
	type PreparedPresetImport,
	type PresetImportFailure,
	type PresetImportFile,
	type PresetImportPreparation,
	preparePresetImportFiles,
} from "./lib/synth/presetImport";
export type { PresetSource } from "./lib/synth/presetSources";
export { readLegacyPresetLibrary } from "./lib/synth/presetStorage";
export {
	normalizePresetTags,
	type PresetTagOptions,
} from "./lib/synth/presetTags";
export {
	COSMO_PRESET_TOML_FORMAT,
	exportPresetToToml,
	type ParsedPresetToml,
	parsePresetToml,
} from "./lib/synth/presetTomlExchange";
export type {
	EnginePresetV1,
	FrontendPresetV1,
	PresetMetadata,
} from "./lib/synth/presetTypes";
export { noteToFreq } from "./lib/synth/waveformPreview";
