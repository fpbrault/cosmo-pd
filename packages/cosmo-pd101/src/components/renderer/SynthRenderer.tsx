import {
	type CSSProperties,
	memo,
	type ReactNode,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";
import { useBaseWaveLocks } from "@/components/editor/baseWaveLocks";
import MiniKeyboardOverlay from "@/components/layout/MiniKeyboardOverlay";
import SynthInfoBar from "@/components/layout/SynthInfoBar";
import SynthSidebar from "@/components/layout/SynthSidebar";
import { LcdProvider } from "@/components/lcd/LcdFeedback";
import MacroKnobsPanel from "@/components/panels/macro/MacroKnobsPanel";
import PerformanceView from "@/components/performance/PerformanceView";
import SynthHeader from "@/components/preset/SynthHeader";
import { ModMatrixProvider } from "@/context/ModMatrixContext";
import { usePresetManager } from "@/context/PresetManagerContext";
import { ScopeProvider } from "@/context/ScopeContext";
import type { SynthRuntime } from "@/features/synth/runtime/synthRuntime";
import { SynthParamControllerProvider } from "@/features/synth/SynthParamController";
import { useSynthStore } from "@/features/synth/synthStore";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import { HoverInfoProvider, useHoverInfo } from "../layout/HoverInfo";
import { PresetLibraryFiltersProvider } from "../preset/PresetLibraryFiltersContext";
import { useAudioLevelMonitor } from "./hooks/useAudioLevelMonitor";
import { useIpadTouchPress } from "./hooks/useIpadTouchPress";
import SynthRendererLibraryOverlay from "./SynthRendererLibraryOverlay";
import SynthRendererMainPanel from "./SynthRendererMainPanel";
import SynthRendererOverlays from "./SynthRendererOverlays";

type MiniKeyboardProps = {
	activeNotes: number[];
	noteVelocities?: Record<number, number>;
	noteAftertouch?: Record<number, number>;
	pitchBend: number;
	modWheel: number;
	onNoteOn: (note: number, velocity?: number) => void;
	onNoteOff: (note: number) => void;
	onPitchBend: (value: number) => void;
	onModWheel: (value: number) => void;
	onPolyAftertouch: (note: number, pressure: number) => void;
};

export type SynthHostedLayoutConfig = {
	forceSimpleMode?: boolean;
	showVisualizer: boolean;
	showKeyboard: boolean;
	showKeyboardToggle?: boolean;
	hideSidebarScope?: boolean;
	compactLibrary?: boolean;
	onKeyboardToggle: () => void;
};

export type SynthRendererProps = {
	appVersion: string;
	frameStyle?: CSSProperties;
	headerExtra?: ReactNode;
	bottomBarExtra?: ReactNode;
	keyboardSettingsExtra?: ReactNode;
	runtime: SynthRuntime;
	onAudioLevelChange?: (level: number) => void;
	disableAudioGate?: boolean;
	miniKeyboard?: MiniKeyboardProps;
	hostedLayout?: SynthHostedLayoutConfig;
};

const RESIZE_GRIP =
	"rounded-full bg-[#858990] transition-colors group-hover:bg-cz-light-blue group-data-[separator=active]:bg-cz-light-blue group-focus-visible:bg-cz-light-blue";
const RESIZE_HANDLE_HORIZONTAL =
	"group relative flex w-3 shrink-0 items-center justify-center transition-colors hover:bg-cz-light-blue/30 rounded-2xl bg-cz-border my-1 mx-0.5";
const RESIZE_HANDLE_VERTICAL =
	"group relative flex h-2 shrink-0 items-center justify-center transition-colors hover:bg-cz-light-blue/30 rounded-2xl bg-cz-border mx-1 my-0.5";

const SynthRenderer = memo(function SynthRenderer({
	appVersion,
	frameStyle,
	headerExtra,
	bottomBarExtra,
	keyboardSettingsExtra,
	runtime,
	onAudioLevelChange,
	disableAudioGate = false,
	miniKeyboard,
	hostedLayout,
}: SynthRendererProps) {
	const modMatrix = useSynthStore((s) => s.modMatrix);
	const setModMatrix = useSynthStore((s) => s.setModMatrix);
	const workspaceMode = useSynthUiStore((s) => s.workspaceMode);
	const setWorkspaceMode = useSynthUiStore((s) => s.setWorkspaceMode);
	const keyboardVisible = useSynthUiStore((s) => s.keyboardVisible);
	const setKeyboardVisible = useSynthUiStore((s) => s.setKeyboardVisible);
	const libraryModeOpen = useSynthUiStore((s) => s.libraryModeOpen);
	const setLibraryModeOpen = useSynthUiStore((s) => s.setLibraryModeOpen);
	const setBrandInfoOpen = useSynthUiStore((s) => s.setBrandInfoOpen);

	const activeNotes = miniKeyboard?.activeNotes ?? runtime.activeNotes;
	const noteVelocities = miniKeyboard?.noteVelocities ?? runtime.noteVelocities;
	const noteAftertouch = miniKeyboard?.noteAftertouch ?? runtime.noteAftertouch;
	const pitchBend = miniKeyboard?.pitchBend ?? runtime.pitchBend;
	const modWheel = miniKeyboard?.modWheel ?? runtime.modWheel;
	const sendNoteOn = miniKeyboard?.onNoteOn ?? runtime.sendNoteOn;
	const sendNoteOff = miniKeyboard?.onNoteOff ?? runtime.sendNoteOff;
	const sendPitchBend = miniKeyboard?.onPitchBend ?? runtime.sendPitchBend;
	const sendModWheel = miniKeyboard?.onModWheel ?? runtime.sendModWheel;
	const sendPolyAftertouch =
		miniKeyboard?.onPolyAftertouch ?? runtime.sendPolyAftertouch;
	const { activePresetId, stepPreset, setNavigationEntryIds } =
		usePresetManager();
	const previousPresetId = useRef(activePresetId);
	useLayoutEffect(() => {
		if (previousPresetId.current !== activePresetId) {
			previousPresetId.current = activePresetId;
			useBaseWaveLocks.getState().clear();
		}
	}, [activePresetId]);

	useAudioLevelMonitor(runtime.analyserNodeRef, onAudioLevelChange);
	useIpadTouchPress();

	const effectiveWorkspaceMode = hostedLayout?.forceSimpleMode
		? "performance"
		: workspaceMode;
	const effectiveShowVisualizer = hostedLayout
		? hostedLayout.showVisualizer
		: true;
	const effectiveShowKeyboardToggle = hostedLayout?.showKeyboardToggle ?? true;
	const effectiveKeyboardVisible = effectiveShowKeyboardToggle
		? hostedLayout
			? hostedLayout.showKeyboard
			: keyboardVisible
		: false;
	const effectiveKeyboardVisibleRef = useRef(effectiveKeyboardVisible);
	effectiveKeyboardVisibleRef.current = effectiveKeyboardVisible;
	const hostedLayoutRef = useRef(hostedLayout);
	hostedLayoutRef.current = hostedLayout;
	const keyboardPanelRef = usePanelRef();

	useEffect(() => {
		if (effectiveWorkspaceMode !== "edit") return;
		const panel = keyboardPanelRef.current;
		if (!panel) return;
		if (!effectiveKeyboardVisible) {
			panel.collapse();
		} else if (panel.isCollapsed()) {
			panel.expand();
			panel.resize("23%");
		}
	}, [effectiveKeyboardVisible, effectiveWorkspaceMode, keyboardPanelRef]);

	const handleKeyboardToggle = useCallback(() => {
		if (hostedLayout) {
			hostedLayout.onKeyboardToggle();
			return;
		}
		if (workspaceMode === "performance") {
			setKeyboardVisible(!keyboardVisible);
			return;
		}
		const panel = keyboardPanelRef.current;
		if (!panel) return;
		if (keyboardVisible) {
			panel.collapse();
		} else {
			panel.expand();
			panel.resize("23%");
		}
	}, [
		hostedLayout,
		keyboardVisible,
		keyboardPanelRef,
		setKeyboardVisible,
		workspaceMode,
	]);

	const handleCloseLibrary = useCallback(() => {
		setLibraryModeOpen(false);
	}, [setLibraryModeOpen]);

	const audioGate = {
		ready: disableAudioGate || runtime.audioContextState === "running",
		onResume: runtime.resumeAudio,
	};

	const instrument = (
		<HoverInfoProvider>
			<ModMatrixProvider modMatrix={modMatrix} setModMatrix={setModMatrix}>
				<SynthParamControllerProvider>
					<ScopeProvider
						analyserNodeRef={runtime.analyserNodeRef}
						audioCtxRef={runtime.audioCtxRef}
						effectivePitchHz={runtime.effectivePitchHz}
						scopePerformanceMode={runtime.scopePerformanceMode}
						subscribeScopeFrames={runtime.subscribeScopeFrames}
					>
						<div
							data-theme="cosmo"
							className="bg-cz-panel relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden select-none"
							style={frameStyle}
						>
							<div className="relative z-30">
								<SynthHeader
									onStepPreset={(direction) => {
										void stepPreset(direction);
									}}
									onBrandInfoClick={() => setBrandInfoOpen(true)}
									isLibraryModeOpen={libraryModeOpen}
									onLibraryModeChange={setLibraryModeOpen}
									trailingContent={
										hostedLayout?.forceSimpleMode ? null : (
											<div className="join border-cz-border ml-auto border">
												{(
													[
														{ mode: "performance", label: "Simple" },
														{ mode: "edit", label: "Advanced" },
													] as const
												).map(({ mode, label }) => (
													<button
														key={mode}
														type="button"
														className={`join-item btn btn-sm text-3xs h-9 min-h-0 px-3.5 font-mono tracking-[0.12em] uppercase ${effectiveWorkspaceMode === mode ? "bg-cz-tab-blue text-white" : "bg-cz-body text-cz-cream/65"}`}
														aria-pressed={effectiveWorkspaceMode === mode}
														onClick={() => setWorkspaceMode(mode)}
													>
														{label}
													</button>
												))}
											</div>
										)
									}
								/>
								{headerExtra}
							</div>

							{effectiveWorkspaceMode === "performance" ? (
								<div className="bg-cz-surface z-10 min-h-0 flex-1 overflow-hidden px-1">
									{effectiveKeyboardVisible && !libraryModeOpen ? (
										effectiveShowVisualizer ? (
											<Group
												orientation="vertical"
												className="h-full min-h-0 gap-0"
											>
												<Panel minSize="30%">
													<PerformanceView showVisualizer />
												</Panel>
												<Separator className={RESIZE_HANDLE_VERTICAL}>
													<div
														className={`${RESIZE_GRIP} h-1 w-12`}
														data-testid="simple-keyboard-resize"
													/>
												</Separator>
												<Panel
													defaultSize="40%"
													minSize="20%"
													collapsible
													maxSize="50%"
												>
													<MiniKeyboardOverlay
														activeNotes={activeNotes}
														noteVelocities={noteVelocities}
														noteAftertouch={noteAftertouch}
														pitchBend={pitchBend}
														modWheel={modWheel}
														onNoteOn={sendNoteOn}
														onNoteOff={sendNoteOff}
														onPitchBend={sendPitchBend}
														onModWheel={sendModWheel}
														onPolyAftertouch={sendPolyAftertouch}
													/>
												</Panel>
											</Group>
										) : (
											<div
												className="flex h-full min-h-0 flex-col gap-1"
												data-testid="simple-keyboard-swap-layout"
											>
												<PerformanceView
													showVisualizer={false}
													fillHeight={false}
												/>
												<div className="min-h-0 flex-1">
													<MiniKeyboardOverlay
														activeNotes={activeNotes}
														noteVelocities={noteVelocities}
														noteAftertouch={noteAftertouch}
														pitchBend={pitchBend}
														modWheel={modWheel}
														onNoteOn={sendNoteOn}
														onNoteOff={sendNoteOff}
														onPitchBend={sendPitchBend}
														onModWheel={sendModWheel}
														onPolyAftertouch={sendPolyAftertouch}
													/>
												</div>
											</div>
										)
									) : (
										<PerformanceView
											showVisualizer={effectiveShowVisualizer}
											fillHeight
										/>
									)}
								</div>
							) : (
								<Group
									orientation="horizontal"
									className="bg-cz-surface z-10 min-h-0 flex-1 gap-0 overflow-hidden px-1"
								>
									<Panel
										defaultSize="23%"
										minSize="23%"
										maxSize="30%"
										collapsible
									>
										<div className="border-cz-border/80 bg-cz-inset flex h-full min-h-0 flex-col overflow-hidden rounded-[1.15rem] border p-2 shadow-lg">
											<Group
												orientation="vertical"
												className="h-full min-h-0 flex-1 gap-0"
											>
												<Panel minSize="40%">
													<SynthSidebar
														hideScope={hostedLayout?.hideSidebarScope}
													/>
												</Panel>
												<Separator className={RESIZE_HANDLE_VERTICAL}>
													<div className={`${RESIZE_GRIP} h-1 w-12`} />
												</Separator>
												<Panel defaultSize="30%" minSize="15%" maxSize="30%">
													<MacroKnobsPanel />
												</Panel>
											</Group>
										</div>
									</Panel>
									<Separator className={RESIZE_HANDLE_HORIZONTAL}>
										<div className={`${RESIZE_GRIP} h-12 w-1`} />
									</Separator>
									<Panel minSize="50%">
										{effectiveShowKeyboardToggle ? (
											<Group
												orientation="vertical"
												className="h-full min-h-0 gap-0"
											>
												<Panel minSize="30%">
													<SynthRendererMainPanel />
												</Panel>
												<Separator className={RESIZE_HANDLE_VERTICAL}>
													<div className={`${RESIZE_GRIP} h-1 w-12`} />
												</Separator>
												<Panel
													collapsible
													collapsedSize="0%"
													defaultSize="30%"
													minSize="22%"
													maxSize="35%"
													panelRef={keyboardPanelRef}
													onResize={(_size, _id, prevSize) => {
														if (prevSize === undefined) return;
														const size = _size.asPercentage;
														const prev = prevSize.asPercentage;
														if (size === 0 && prev > 0) {
															if (effectiveKeyboardVisibleRef.current) {
																if (hostedLayoutRef.current) {
																	hostedLayoutRef.current.onKeyboardToggle();
																} else {
																	setKeyboardVisible(false);
																}
															}
														} else if (size > 0 && prev === 0) {
															if (!effectiveKeyboardVisibleRef.current) {
																if (hostedLayoutRef.current) {
																	hostedLayoutRef.current.onKeyboardToggle();
																} else {
																	setKeyboardVisible(true);
																}
															}
														}
													}}
												>
													{effectiveKeyboardVisible && !libraryModeOpen ? (
														<MiniKeyboardOverlay
															activeNotes={activeNotes}
															noteVelocities={noteVelocities}
															noteAftertouch={noteAftertouch}
															pitchBend={pitchBend}
															modWheel={modWheel}
															onNoteOn={sendNoteOn}
															onNoteOff={sendNoteOff}
															onPitchBend={sendPitchBend}
															onModWheel={sendModWheel}
															onPolyAftertouch={sendPolyAftertouch}
														/>
													) : null}
												</Panel>
											</Group>
										) : (
											<SynthRendererMainPanel />
										)}
									</Panel>
								</Group>
							)}

							<SynthRendererLibraryOverlay
								isOpen={libraryModeOpen}
								compact={hostedLayout?.compactLibrary}
								onNavigationEntriesChange={setNavigationEntryIds}
								onClose={handleCloseLibrary}
							/>

							<SynthBottomSection
								appVersion={appVersion}
								audioGate={audioGate}
								bottomBarExtra={bottomBarExtra}
								keyboardSettingsExtra={keyboardSettingsExtra}
								showKeyboardToggle={effectiveShowKeyboardToggle}
								keyboardVisible={effectiveKeyboardVisible}
								onKeyboardToggle={handleKeyboardToggle}
							/>
						</div>
					</ScopeProvider>
				</SynthParamControllerProvider>
			</ModMatrixProvider>
		</HoverInfoProvider>
	);
	return (
		<LcdProvider>
			<PresetLibraryFiltersProvider>{instrument}</PresetLibraryFiltersProvider>
		</LcdProvider>
	);
});

type SynthBottomSectionProps = {
	appVersion: string;
	audioGate: { ready: boolean; onResume: () => void };
	bottomBarExtra?: ReactNode;
	keyboardSettingsExtra?: ReactNode;
	showKeyboardToggle: boolean;
	keyboardVisible: boolean;
	onKeyboardToggle: () => void;
};

function SynthBottomSection({
	appVersion,
	audioGate,
	bottomBarExtra,
	keyboardSettingsExtra,
	showKeyboardToggle,
	keyboardVisible,
	onKeyboardToggle,
}: SynthBottomSectionProps) {
	const { infoText } = useHoverInfo();

	return (
		<>
			<SynthInfoBar
				infoText={infoText}
				bottomBarExtra={bottomBarExtra}
				keyboardSettingsExtra={keyboardSettingsExtra}
				showKeyboardToggle={showKeyboardToggle}
				keyboardVisible={keyboardVisible}
				onKeyboardToggle={onKeyboardToggle}
			/>
			<SynthRendererOverlays appVersion={appVersion} audioGate={audioGate} />
		</>
	);
}

export default SynthRenderer;
export const SharedSynthRenderer = SynthRenderer;
