import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { AutoScopePhaseLock } from "@/components/panels/analysis/scope-visualizations/autoScopePhaseLock";
import { drawScopeBackdrop } from "@/components/panels/analysis/scope-visualizations/canvas";
import { computeDftBins } from "@/components/panels/analysis/scope-visualizations/frequency";
import { isEditableKeyboardTarget } from "@/components/panels/analysis/scope-visualizations/keyboard";
import { getScopeThemePalette } from "@/components/panels/analysis/scope-visualizations/palette";
import { calculateFrameMean } from "@/components/panels/analysis/scope-visualizations/processing";
import { renderScopeVisualization } from "@/components/panels/analysis/scope-visualizations/renderScopeVisualization";
import type { SpectrogramState } from "@/components/panels/analysis/scope-visualizations/types";
import { WebGlScopeRenderer } from "@/components/panels/analysis/scope-visualizations/webgl/WebGlScopeRenderer";
import {
	AdaptivePerformanceQuality,
	getInitialPerformanceTier,
	getPerformanceDisplayProfile,
} from "@/components/performance/displayPerformance";
import { useScopeContext } from "@/context/ScopeContext";
import { useGlobalSynthSettings } from "@/features/synth/globalSynthSettingsStore";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import {
	type CachedCanvasLayout,
	calculateCanvasBackingSize,
	measureCanvasLayout,
	prepareVisualizationCanvas,
} from "@/lib/canvasRenderTarget";
import {
	createHistoryRendererState,
	drawHistory,
	pushHistoryValues,
	resetHistoryRendererState,
	type VisualizationAudioFrame,
} from "./historyVisualization";
import { VisualizationModeTabs } from "./VisualizationModeTabs";
import {
	VISUALIZATION_MODE_DEFINITIONS,
	type VisualizationMode,
	type VisualizationSurface,
} from "./visualizationModes";

type Props = {
	surface: VisualizationSurface;
	modeOverride?: VisualizationMode;
	hideTheme?: boolean;
};

type PendingFrame = VisualizationAudioFrame;

type QualityProfile = ReturnType<typeof getPerformanceDisplayProfile> & {
	frameInterval: number;
	spectrogramBins: number;
	spectrogramFftSize: number;
	waveformPoints: number;
};

const QUALITY_PROFILES: Record<"high" | "balanced" | "low", QualityProfile> = {
	high: {
		...getPerformanceDisplayProfile("high"),
		frameInterval: 16,
		spectrogramBins: 64,
		spectrogramFftSize: 512,
		waveformPoints: 512,
	},
	balanced: {
		...getPerformanceDisplayProfile("balanced"),
		frameInterval: 16,
		spectrogramBins: 48,
		spectrogramFftSize: 256,
		waveformPoints: 384,
	},
	low: {
		...getPerformanceDisplayProfile("low"),
		frameInterval: 33,
		spectrogramBins: 32,
		spectrogramFftSize: 128,
		waveformPoints: 256,
	},
};

const getProfile = (tier: keyof typeof QUALITY_PROFILES) =>
	QUALITY_PROFILES[tier];

const getModeFrameInterval = (
	mode: VisualizationMode,
	profile: QualityProfile,
): number =>
	mode === "scopeHistory" || mode === "spectrumWaterfall"
		? Math.max(profile.historyInterval, profile.frameInterval)
		: profile.frameInterval;

function publishScopeRequestHint(
	mode: VisualizationMode,
	cycles: number,
	profile: QualityProfile,
) {
	const definition = VISUALIZATION_MODE_DEFINITIONS[mode];
	const needSpectrum = Boolean(definition.needsFrequencyBins);
	const needWaveform = !needSpectrum || mode === "asteroids";
	window.__czScopeRequest = {
		cycles,
		needWaveform,
		needSpectrum,
		waveformPoints:
			mode === "scopeHistory"
				? profile.waveformPointCount
				: profile.waveformPoints,
		spectrumBins:
			mode === "spectrumWaterfall"
				? profile.bandCount
				: profile.spectrogramBins,
	};
}

export function VisualizationDisplay({
	surface,
	modeOverride,
	hideTheme,
}: Props) {
	const { t } = useTranslation("synth");
	const {
		analyserNodeRef,
		audioCtxRef,
		effectivePitchHz,
		scopePerformanceMode,
		subscribeScopeFrames,
	} = useScopeContext();
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const cachedLayoutRef = useRef<CachedCanvasLayout | null>(null);
	const frameRef = useRef<PendingFrame | null>(null);
	const frameVersionRef = useRef(0);
	const consumedFrameVersionRef = useRef(-1);
	const lastAudioSeqRef = useRef<number | undefined>(undefined);
	const lastAudioSilentRef = useRef(false);
	const rafRef = useRef(0);
	const analyserSamplesRef = useRef<Float32Array<ArrayBuffer> | null>(null);
	const analyserFrequencyBinsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
	const pendingFrameRef = useRef<PendingFrame | null>(null);
	const phaseLockRef = useRef(new AutoScopePhaseLock());
	const historyStateRef = useRef(createHistoryRendererState());
	const spectrogramStateRef = useRef<SpectrogramState>({
		width: 0,
		height: 0,
		history: null,
	});
	const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
	const pressedKeysRef = useRef<Set<string>>(new Set());
	const lastDrawAtRef = useRef(Number.NEGATIVE_INFINITY);
	const invalidationVersionRef = useRef(0);
	const consumedInvalidationRef = useRef(-1);
	const windowResizeCooldownUntilRef = useRef(0);
	const activeProfileRef = useRef<QualityProfile>(getProfile("high"));

	const storedMode = useSynthUiStore((state) => state.scopeVisualizationMode);
	const mode = modeOverride ?? storedMode;
	const theme = useGlobalSynthSettings((state) => state.scopeColorTheme);
	const cycles = useSynthUiStore((state) => state.scopeCycles);
	const zoom = useSynthUiStore((state) => state.scopeVerticalZoom);
	const runtimeRefs = useRef({
		analyserNodeRef,
		audioCtxRef,
		effectivePitchHz,
	});
	runtimeRefs.current = { analyserNodeRef, audioCtxRef, effectivePitchHz };

	const settingsRef = useRef({
		mode,
		theme,
		cycles,
		zoom,
	});
	settingsRef.current = {
		mode,
		theme,
		cycles,
		zoom,
	};

	useEffect(() => {
		// Keep invalidation in the same mailbox as audio frames so mode changes
		// repaint the most recent frame even when the source is currently quiet.
		settingsRef.current.mode = mode;
		settingsRef.current.theme = theme;
		settingsRef.current.cycles = cycles;
		settingsRef.current.zoom = zoom;
		invalidationVersionRef.current++;
		publishScopeRequestHint(mode, cycles, activeProfileRef.current);
	}, [cycles, mode, theme, zoom]);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		let debounceTimer: number | null = null;
		const invalidateSize = () => {
			cachedLayoutRef.current = null;
			invalidationVersionRef.current++;
		};
		const handleWindowResize = () => {
			windowResizeCooldownUntilRef.current = performance.now() + 180;
			if (debounceTimer !== null) {
				window.clearTimeout(debounceTimer);
			}
			debounceTimer = window.setTimeout(() => {
				debounceTimer = null;
				windowResizeCooldownUntilRef.current = 0;
				invalidateSize();
			}, 180);
		};
		const resizeObserver =
			typeof ResizeObserver === "undefined"
				? null
				: new ResizeObserver(invalidateSize);
		resizeObserver?.observe(canvas);
		window.addEventListener("resize", handleWindowResize);
		window.addEventListener("cz-host-size-changed", invalidateSize);
		window.visualViewport?.addEventListener("resize", handleWindowResize);
		return () => {
			if (debounceTimer !== null) {
				window.clearTimeout(debounceTimer);
			}
			resizeObserver?.disconnect();
			window.removeEventListener("resize", handleWindowResize);
			window.removeEventListener("cz-host-size-changed", invalidateSize);
			window.visualViewport?.removeEventListener("resize", handleWindowResize);
		};
	}, []);

	useEffect(() => {
		const gameKeys = new Set([
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown",
			"Space",
		]);
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				!gameKeys.has(event.code) ||
				settingsRef.current.mode !== "asteroids" ||
				isEditableKeyboardTarget(event.target)
			) {
				return;
			}
			pressedKeysRef.current.add(event.code);
			event.preventDefault();
		};
		const handleKeyUp = (event: KeyboardEvent) => {
			if (gameKeys.has(event.code)) pressedKeysRef.current.delete(event.code);
		};
		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
			pressedKeysRef.current.clear();
		};
	}, []);

	useEffect(() => {
		const definition = VISUALIZATION_MODE_DEFINITIONS[mode];
		if (definition.framePolicy === "invalidation") return;
		if (!subscribeScopeFrames) return;
		lastAudioSeqRef.current = undefined;
		lastAudioSilentRef.current = false;
		return subscribeScopeFrames((frame) => {
			// Skip redundant frames when the native audio sequence hasn't advanced
			// (e.g. paused host or already-settled silence).
			if (
				frame.seq !== undefined &&
				frame.seq === lastAudioSeqRef.current &&
				(frame.silent === true || lastAudioSilentRef.current)
			) {
				return;
			}
			lastAudioSeqRef.current = frame.seq;
			lastAudioSilentRef.current = frame.silent === true;
			const nextFrame: PendingFrame = {
				samples: frame.samples,
				sampleRate: frame.sampleRate,
				hz: Math.max(1, frame.hz),
				logSpectrumBins: frame.logSpectrumBins,
				prewindowed: frame.prewindowed,
				waveformCycles: frame.waveformCycles,
				seq: frame.seq,
				peak: frame.peak,
				silent: frame.silent,
			};
			frameRef.current = nextFrame;
			pendingFrameRef.current = nextFrame;
			frameVersionRef.current++;
		});
	}, [mode, subscribeScopeFrames]);

	useEffect(() => {
		const initialTier = getInitialPerformanceTier(scopePerformanceMode, {
			coarsePointer:
				typeof window.matchMedia === "function" &&
				window.matchMedia("(pointer: coarse)").matches,
			devicePixelRatio: window.devicePixelRatio || 1,
		});
		const quality = new AdaptivePerformanceQuality(initialTier, "high");
		historyStateRef.current = createHistoryRendererState();
		phaseLockRef.current.reset();
		gridCanvasRef.current = null;
		cachedLayoutRef.current = null;
		lastDrawAtRef.current = Number.NEGATIVE_INFINITY;
		consumedFrameVersionRef.current = -1;
		consumedInvalidationRef.current = -1;
		let tier = initialTier;
		let profile = getProfile(tier);
		activeProfileRef.current = profile;
		publishScopeRequestHint(
			settingsRef.current.mode,
			settingsRef.current.cycles,
			profile,
		);
		let cancelled = false;
		let isInitialMountDraw = true;
		const mountCanvas = canvasRef.current;
		const webglRenderer = mountCanvas
			? WebGlScopeRenderer.tryCreate(mountCanvas)
			: null;
		if (mountCanvas) {
			mountCanvas.dataset.renderBackend = webglRenderer ? "webgl2" : "2d";
		}

		const handleContextLost = (event: Event) => {
			event.preventDefault();
			webglRenderer?.handleContextLost();
		};
		const handleContextRestored = () => {
			if (webglRenderer?.handleContextRestored()) {
				invalidationVersionRef.current++;
			}
		};
		if (mountCanvas && webglRenderer) {
			mountCanvas.addEventListener("webglcontextlost", handleContextLost);
			mountCanvas.addEventListener(
				"webglcontextrestored",
				handleContextRestored,
			);
		}

		const draw = (now: number) => {
			if (cancelled) return;
			const initialDraw = isInitialMountDraw;
			isInitialMountDraw = false;
			rafRef.current = window.requestAnimationFrame(draw);
			const canvas = canvasRef.current;
			if (!canvas) return;
			if (webglRenderer?.isContextLost) return;
			const currentMode = settingsRef.current.mode;
			const definition = VISUALIZATION_MODE_DEFINITIONS[currentMode];
			const framePolicy = definition.framePolicy;
			const hasNewFrame =
				frameVersionRef.current !== consumedFrameVersionRef.current;
			const hasInvalidation =
				invalidationVersionRef.current !== consumedInvalidationRef.current;
			const hasAnalyser =
				!subscribeScopeFrames &&
				Boolean(runtimeRefs.current.analyserNodeRef.current);
			const needsPersistenceDecay = Boolean(
				webglRenderer?.needsPersistenceDecay,
			);
			if (
				framePolicy === "audio" &&
				!hasNewFrame &&
				!hasInvalidation &&
				!hasAnalyser &&
				!needsPersistenceDecay
			) {
				return;
			}
			if (framePolicy === "invalidation" && !hasInvalidation) return;
			const modeFrameInterval = getModeFrameInterval(currentMode, profile);
			// Use a small 0.5ms VSync tolerance so 60Hz ticks at 15.8-16.0ms don't
			// skip an entire frame and drop to 30Hz.
			const pacingThreshold =
				modeFrameInterval <= 16 ? 14 : modeFrameInterval - 0.5;
			if (
				canvas.width > 0 &&
				canvas.height > 0 &&
				now < windowResizeCooldownUntilRef.current
			) {
				return;
			}
			if (
				!hasInvalidation &&
				lastDrawAtRef.current !== Number.NEGATIVE_INFINITY &&
				now - lastDrawAtRef.current < pacingThreshold
			) {
				return;
			}

			let layout: CachedCanvasLayout;
			if (initialDraw) {
				layout = measureCanvasLayout(canvas);
			} else {
				if (!cachedLayoutRef.current) {
					cachedLayoutRef.current = measureCanvasLayout(canvas);
				}
				layout = cachedLayoutRef.current;
			}
			let target: ReturnType<typeof prepareVisualizationCanvas> = null;
			if (webglRenderer) {
				const cssWidth = Math.max(1, Math.floor(layout.clientWidth));
				const cssHeight = Math.max(1, Math.floor(layout.clientHeight));
				const backingSize = calculateCanvasBackingSize({
					clientWidth: cssWidth,
					clientHeight: cssHeight,
					visibleWidth: layout.visibleWidth,
					visibleHeight: layout.visibleHeight,
					devicePixelRatio: window.devicePixelRatio || 1,
					maxPixelRatio: profile.maxPixelRatio,
				});
				webglRenderer.resize(
					backingSize.width,
					backingSize.height,
					cssWidth,
					cssHeight,
				);
			} else {
				target = prepareVisualizationCanvas(
					canvas,
					profile.maxPixelRatio,
					layout,
				);
				if (!target) return;
			}
			const drawStartedAt = performance.now();
			const previousDrawAt = lastDrawAtRef.current;
			const dtMs =
				previousDrawAt === Number.NEGATIVE_INFINITY
					? 16.67
					: Math.max(1, now - previousDrawAt);
			let frame = pendingFrameRef.current ?? frameRef.current;
			const {
				analyserNodeRef: analyserRef,
				audioCtxRef: audioRef,
				effectivePitchHz: pitchHz,
			} = runtimeRefs.current;
			const analyser = analyserRef.current;
			if (!subscribeScopeFrames && analyser && framePolicy !== "invalidation") {
				if (analyserSamplesRef.current?.length !== analyser.fftSize) {
					analyserSamplesRef.current = new Float32Array(analyser.fftSize);
				}
				const samples = analyserSamplesRef.current;
				if (!samples) return;
				analyser.getFloatTimeDomainData(samples);
				let frequencyBins: Uint8Array<ArrayBuffer> | undefined;
				if (definition.needsFrequencyBins) {
					if (
						analyserFrequencyBinsRef.current?.length !==
						analyser.frequencyBinCount
					) {
						analyserFrequencyBinsRef.current = new Uint8Array(
							analyser.frequencyBinCount,
						);
					}
					frequencyBins = analyserFrequencyBinsRef.current ?? undefined;
					if (frequencyBins) analyser.getByteFrequencyData(frequencyBins);
				}
				frame = {
					samples,
					sampleRate: audioRef.current?.sampleRate ?? 44_100,
					hz: Math.max(1, pitchHz),
					frequencyBins,
				};
			}

			const currentSettings = settingsRef.current;
			const palette = getScopeThemePalette(currentSettings.theme);
			if (historyStateRef.current.mode !== currentMode) {
				resetHistoryRendererState(historyStateRef.current, currentMode);
				phaseLockRef.current.reset();
				if (webglRenderer && currentMode !== "spectrogram") {
					webglRenderer.resetSpectrogram();
				}
			}
			if (
				currentMode === "scopeHistory" ||
				currentMode === "spectrumWaterfall"
			) {
				if (frame) {
					pushHistoryValues({
						mode: currentMode,
						frame,
						cycles: currentSettings.cycles,
						profile,
						state: historyStateRef.current,
					});
				}
				if (webglRenderer) {
					webglRenderer.renderHistory(
						historyStateRef.current,
						currentMode,
						currentSettings.cycles,
						currentSettings.zoom,
						palette,
						profile.glowBlur,
					);
				} else if (target) {
					drawHistory({
						target,
						state: historyStateRef.current,
						mode: currentMode,
						cycles: currentSettings.cycles,
						zoom: currentSettings.zoom,
						palette,
						profile,
						gridCanvasRef,
					});
				}
			} else {
				if (!frame) {
					if (webglRenderer) {
						webglRenderer.renderBackdrop(
							palette,
							currentMode,
							currentSettings.zoom,
						);
					} else if (target) {
						drawScopeBackdrop(target, palette);
					}
					consumedFrameVersionRef.current = frameVersionRef.current;
					consumedInvalidationRef.current = invalidationVersionRef.current;
					lastDrawAtRef.current = now;
					return;
				}
				const prewindowedScopeWindow =
					frame.prewindowed && frame.samples.length > 0
						? {
								start: 0,
								count: frame.samples.length,
								samplesPerCycle:
									frame.samples.length /
									Math.max(
										0.25,
										frame.waveformCycles ?? currentSettings.cycles,
									),
							}
						: undefined;
				const lockResult =
					!prewindowedScopeWindow && definition.usesPhaseLock
						? phaseLockRef.current.resolve(
								frame.samples,
								frame.hz,
								frame.sampleRate,
								currentSettings.cycles,
							)
						: undefined;
				const renderSamples = lockResult?.heldSamples ?? frame.samples;
				const triggerLevel = prewindowedScopeWindow
					? 128
					: calculateFrameMean(frame.samples);
				const resolvedScopeWindow =
					prewindowedScopeWindow ?? lockResult?.window;

				if (webglRenderer) {
					const isSilent = frame.silent === true;
					switch (currentMode) {
						case "spectrogram": {
							const bins =
								frame.logSpectrumBins && frame.logSpectrumBins.length > 0
									? frame.logSpectrumBins
									: frame.frequencyBins && frame.frequencyBins.length > 0
										? frame.frequencyBins
										: computeDftBins(
												renderSamples,
												profile.spectrogramBins,
												profile.spectrogramFftSize,
											);
							webglRenderer.renderSpectrogram(
								bins,
								profile.spectrogramBins,
								currentSettings.cycles,
								currentSettings.zoom,
								palette,
							);
							break;
						}
						case "orbital":
							webglRenderer.renderOrbital(
								renderSamples,
								frame.hz,
								frame.sampleRate,
								currentSettings.cycles,
								triggerLevel,
								currentSettings.zoom,
								palette,
								resolvedScopeWindow,
								profile.glowBlur,
								dtMs,
								isSilent,
							);
							break;
						case "transferCurves":
							webglRenderer.renderTransferCurves(
								renderSamples,
								frame.hz,
								frame.sampleRate,
								currentSettings.cycles,
								triggerLevel,
								currentSettings.zoom,
								palette,
								resolvedScopeWindow,
								profile.glowBlur,
								dtMs,
								isSilent,
							);
							break;
						case "asteroids":
							webglRenderer.renderAsteroids(
								renderSamples,
								frame.hz,
								frame.sampleRate,
								currentSettings.cycles,
								triggerLevel,
								currentSettings.zoom,
								palette,
								pressedKeysRef.current,
								surface === "drawer" ? 1.55 : 1,
								profile.glowBlur,
							);
							break;
						default:
							webglRenderer.renderWaveform(
								renderSamples,
								frame.hz,
								frame.sampleRate,
								currentSettings.cycles,
								triggerLevel,
								currentSettings.zoom,
								palette,
								resolvedScopeWindow,
								profile.glowBlur,
								dtMs,
								isSilent,
							);
							break;
					}
				} else if (target) {
					renderScopeVisualization({
						mode: currentMode,
						target,
						samples: renderSamples,
						hz: frame.hz,
						sampleRate: frame.sampleRate,
						frequencyBins: frame.frequencyBins,
						logSpectrumBins: frame.logSpectrumBins,
						cycles: currentSettings.cycles,
						triggerLevel,
						scopeWindow: resolvedScopeWindow,
						zoom: currentSettings.zoom,
						palette,
						spectrogramStateRef,
						pressedKeys: pressedKeysRef.current,
						intensityMultiplier: surface === "drawer" ? 1.55 : 1,
						constrainedPerformance: scopePerformanceMode === "constrained",
						spectrogramBins: profile.spectrogramBins,
						spectrogramFftSize: profile.spectrogramFftSize,
						glowBlur: profile.glowBlur,
					});
				}
			}

			lastDrawAtRef.current = now;
			consumedFrameVersionRef.current = frameVersionRef.current;
			consumedInvalidationRef.current = invalidationVersionRef.current;
			pendingFrameRef.current = null;
			const drawFinishedAt = performance.now();
			const nextTier = quality.observe({
				now,
				drawMs: drawFinishedAt - drawStartedAt,
				frameGapMs:
					previousDrawAt === Number.NEGATIVE_INFINITY
						? 0
						: now - previousDrawAt,
				expectedIntervalMs: modeFrameInterval,
			});
			if (nextTier) {
				tier = nextTier;
				profile = getProfile(tier);
				activeProfileRef.current = profile;
				publishScopeRequestHint(
					settingsRef.current.mode,
					settingsRef.current.cycles,
					profile,
				);
			}
			canvas.dataset.performanceTier = tier;
		};

		// Paint the backdrop synchronously so the canvas is sized before the
		// first browser frame; subsequent frames use the browser timestamp.
		draw(0);
		return () => {
			cancelled = true;
			window.cancelAnimationFrame(rafRef.current);
			if (mountCanvas && webglRenderer) {
				mountCanvas.removeEventListener("webglcontextlost", handleContextLost);
				mountCanvas.removeEventListener(
					"webglcontextrestored",
					handleContextRestored,
				);
				webglRenderer.dispose();
			}
		};
	}, [scopePerformanceMode, surface, subscribeScopeFrames]);

	const isDrawer = surface === "drawer";
	const isMini = surface === "mini";
	const toolbarAtBottom = surface === "simple";
	const nextTheme =
		theme === "vintage"
			? "amber"
			: theme === "amber"
				? "plasma"
				: theme === "plasma"
					? "jade"
					: "vintage";
	const setTheme = useGlobalSynthSettings((state) => state.setScopeColorTheme);
	const palette = getScopeThemePalette(theme);
	const modeControl = (
		<div className="pointer-events-auto w-max max-w-full min-w-0">
			<VisualizationModeTabs compact={!toolbarAtBottom} />
		</div>
	);
	const themeControl = !hideTheme && (
		<button
			type="button"
			className="border-cz-cream/40 bg-cz-body/95 text-4xs text-cz-cream hover:border-cz-cream pointer-events-auto rounded border px-1.5 py-0.5 font-mono tracking-wide shadow-lg transition-colors"
			style={{ color: palette.bright }}
			onClick={() => setTheme(nextTheme)}
			aria-label={t("scope.toggleThemeAria")}
		>
			{t(`scope.theme${theme[0].toUpperCase()}${theme.slice(1)}`)}
		</button>
	);

	return (
		<div
			className={`relative flex w-full flex-col ${isDrawer || isMini || toolbarAtBottom ? "h-full min-h-0" : ""}`}
		>
			{toolbarAtBottom ? (
				<>
					<div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex justify-end">
						{modeControl}
					</div>
					<div className="pointer-events-none absolute right-2 bottom-2 z-20">
						{themeControl}
					</div>
				</>
			) : (
				<div className="pointer-events-none absolute inset-x-1 top-1 z-20 flex justify-between">
					{modeControl}
					{themeControl}
				</div>
			)}
			<div
				className={`border-cz-border bg-cz-lcd-bg relative min-h-0 w-full overflow-hidden rounded border ${toolbarAtBottom || isDrawer || isMini ? "order-1 min-h-0 flex-1" : "order-2"}`}
			>
				<canvas
					ref={canvasRef}
					aria-label={t("scope.audioDisplayAria")}
					className={`${isDrawer ? "h-full min-h-80 w-full" : surface === "simple" || isMini ? "h-full min-h-0 w-full" : "h-43 w-full"}`}
				/>
			</div>
		</div>
	);
}
