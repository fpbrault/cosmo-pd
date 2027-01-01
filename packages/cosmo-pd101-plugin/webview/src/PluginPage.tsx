import {
	type Auv3FitMode,
	type Auv3HostedLayoutPolicy,
	type Auv3HostFitLayout,
	computeAuv3AvailableVirtualHeight,
	computeAuv3HostFitLayout,
	computeRendererFrameLayout,
	type PresetManagerController,
	PresetManagerProvider,
	resolveAuv3HostedLayoutPolicy,
	SYNTH_RENDERER_DESIGN_HEIGHT,
	SYNTH_RENDERER_MIN_ASPECT_RATIO,
	type SynthHostedLayoutConfig,
	SynthRenderer,
	useSynthPresetManager,
	useSynthStore,
	useSynthUiStore,
} from "@cosmo/cosmo-pd101";
import {
	type CSSProperties,
	type ReactNode,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useTranslation } from "react-i18next";
import Auv3HostedScrollbar from "./Auv3HostedScrollbar";
import Auv3StandaloneSettingsSection from "./Auv3StandaloneSettingsSection";
import { createPluginPresetManagerRepository } from "./hooks/createPluginPresetManagerRepository";
import { usePluginParamBridge } from "./hooks/usePluginParamBridge";
import { usePluginSynthRuntime } from "./hooks/usePluginSynthRuntime";
import { postPluginIpc } from "./lib/postPluginIpc";

type PluginPageProps = {
	appVersion: string;
	utilityExtra?: ReactNode;
};

type HostSize = {
	width: number;
	height: number;
	scale?: number;
	deviceLandscapeAspectRatio?: number;
	deviceLandscapeHeight?: number;
	fitMode?: Auv3FitMode;
	reason?: string;
};

type HostContext = {
	hostPlatform?: Window["__czHostPlatform"];
	runtimeMode?: Window["__czRuntimeMode"];
	fitMode?: Auv3FitMode;
	supportsStandaloneAppSettings: boolean;
};

type PluginRendererLayout = {
	frameWidth: number;
	frameHeight: number;
	frameScale: number;
	scaledWidth: number;
	scaledHeight: number;
	offsetX: number;
	offsetY: number;
	needsScroll: boolean;
};

const DEFAULT_HOSTED_LAYOUT_POLICY: Auv3HostedLayoutPolicy = {
	mode: "full",
	forceSimpleMode: false,
	showVisualizer: true,
	showKeyboard: true,
	showKeyboardToggle: true,
	hideSidebarScope: false,
	isFullLayout: true,
	compactLibrary: false,
	targetNaturalHeight: SYNTH_RENDERER_DESIGN_HEIGHT,
	verticalAlign: "center",
};

declare global {
	interface Window {
		__czHostSize?: HostSize;
		__czAuv3FitMode?: Auv3FitMode;
	}
}

function toPluginRendererLayout({
	frameWidth,
	frameHeight,
	frameScale,
}: {
	frameWidth: number;
	frameHeight: number;
	frameScale: number;
}): PluginRendererLayout {
	return {
		frameWidth,
		frameHeight,
		frameScale,
		scaledWidth: frameWidth * frameScale,
		scaledHeight: frameHeight * frameScale,
		offsetX: 0,
		offsetY: 0,
		needsScroll: false,
	};
}

function toAuv3PluginRendererLayout(
	layout: Auv3HostFitLayout,
): PluginRendererLayout {
	return {
		frameWidth: layout.naturalWidth,
		frameHeight: layout.naturalHeight,
		frameScale: layout.scale,
		scaledWidth: layout.scaledWidth,
		scaledHeight: layout.scaledHeight,
		offsetX: layout.offsetX,
		offsetY: layout.offsetY,
		needsScroll: layout.needsScroll ?? false,
	};
}

function hostedPoliciesMatch(
	current: Auv3HostedLayoutPolicy,
	next: Auv3HostedLayoutPolicy,
) {
	return (
		current.mode === next.mode &&
		current.forceSimpleMode === next.forceSimpleMode &&
		current.showVisualizer === next.showVisualizer &&
		current.showKeyboard === next.showKeyboard &&
		current.showKeyboardToggle === next.showKeyboardToggle &&
		current.hideSidebarScope === next.hideSidebarScope &&
		current.isFullLayout === next.isFullLayout &&
		current.compactLibrary === next.compactLibrary &&
		Math.abs(current.targetNaturalHeight - next.targetNaturalHeight) < 0.5 &&
		current.verticalAlign === next.verticalAlign
	);
}

function getScreenLandscapeAspectRatio() {
	const width = Math.max(window.screen.width, window.screen.height);
	const height = Math.min(window.screen.width, window.screen.height);
	return height > 0 ? width / height : 4 / 3;
}

function getScreenLandscapeHeight() {
	const height = Math.min(window.screen.width, window.screen.height);
	return height > 0 ? height : undefined;
}

function isValidHostSize(value: HostSize | undefined): value is HostSize {
	return Boolean(value?.width && value.height);
}

function readHostContext(): HostContext {
	return {
		hostPlatform: window.__czHostPlatform,
		runtimeMode: window.__czRuntimeMode,
		fitMode: window.__czAuv3FitMode,
		supportsStandaloneAppSettings:
			window.__czSupportsStandaloneAppSettings === true,
	};
}

function getAuv3HostBounds({
	bounds,
	nativeHostSize,
	preferNativeHostSize,
}: {
	bounds: DOMRect;
	nativeHostSize?: HostSize;
	preferNativeHostSize: boolean;
}): HostSize {
	if (preferNativeHostSize && isValidHostSize(nativeHostSize)) {
		return nativeHostSize;
	}
	if (bounds.width > 0 && bounds.height > 0) {
		return {
			width: bounds.width,
			height: bounds.height,
			deviceLandscapeAspectRatio: nativeHostSize?.deviceLandscapeAspectRatio,
			deviceLandscapeHeight: nativeHostSize?.deviceLandscapeHeight,
			fitMode: nativeHostSize?.fitMode,
		};
	}
	const viewport = window.visualViewport;
	if (viewport?.width && viewport.height) {
		return {
			width: viewport.width,
			height: viewport.height,
			deviceLandscapeAspectRatio: nativeHostSize?.deviceLandscapeAspectRatio,
			deviceLandscapeHeight: nativeHostSize?.deviceLandscapeHeight,
			fitMode: nativeHostSize?.fitMode,
		};
	}
	if (isValidHostSize(nativeHostSize)) {
		return nativeHostSize;
	}
	return { width: window.innerWidth, height: window.innerHeight };
}

function layoutsMatch(
	current: PluginRendererLayout | null,
	next: PluginRendererLayout,
) {
	return (
		current &&
		Math.abs(current.frameWidth - next.frameWidth) < 0.5 &&
		Math.abs(current.frameHeight - next.frameHeight) < 0.5 &&
		Math.abs(current.frameScale - next.frameScale) < 0.001 &&
		Math.abs(current.scaledWidth - next.scaledWidth) < 0.5 &&
		Math.abs(current.scaledHeight - next.scaledHeight) < 0.5 &&
		Math.abs(current.offsetX - next.offsetX) < 0.5 &&
		Math.abs(current.offsetY - next.offsetY) < 0.5 &&
		current.needsScroll === next.needsScroll
	);
}

export default function PluginPage({
	appVersion,
	utilityExtra,
}: PluginPageProps) {
	const [hostContext, setHostContext] = useState<HostContext>(readHostContext);
	useEffect(() => {
		const handleHostContextChange = () => {
			setHostContext(readHostContext());
		};
		window.addEventListener("cz-host-context-changed", handleHostContextChange);
		return () => {
			window.removeEventListener(
				"cz-host-context-changed",
				handleHostContextChange,
			);
		};
	}, []);

	const isIosHost = hostContext.hostPlatform === "ios";
	const resolvedAuv3FitMode =
		hostContext.fitMode ??
		(hostContext.runtimeMode === "auv3-hosted" &&
		!hostContext.supportsStandaloneAppSettings
			? "fit-width"
			: "fit-bounds");
	const isIosHostedAuv3 = isIosHost && resolvedAuv3FitMode === "fit-width";
	const isAuv3WebView =
		hostContext.hostPlatform === "ios" || hostContext.hostPlatform === "macos";
	const showStandaloneIosSettings =
		hostContext.supportsStandaloneAppSettings ||
		hostContext.runtimeMode === "standalone";
	const isLikelyIosDevice =
		/iPad|iPhone|iPod/.test(window.navigator.userAgent) ||
		(window.navigator.platform === "MacIntel" &&
			window.navigator.maxTouchPoints > 1);
	const applyPreset = useSynthStore((s) => s.applyPreset);
	const gatherPresetState = useSynthStore((s) => s.gatherPresetState);
	const workspaceMode =
		useSynthUiStore((s) => s.workspaceMode) ?? "performance";
	const libraryModeOpen = useSynthUiStore((s) => s.libraryModeOpen) ?? false;
	const keyboardVisible = useSynthUiStore((s) => s.keyboardVisible) ?? true;
	const setKeyboardVisible = useSynthUiStore((s) => s.setKeyboardVisible);
	const [hostedLayoutPolicy, setHostedLayoutPolicy] =
		useState<Auv3HostedLayoutPolicy>(DEFAULT_HOSTED_LAYOUT_POLICY);

	const frameRef = useRef<HTMLDivElement | null>(null);
	const hostedScrollViewportRef = useRef<HTMLDivElement | null>(null);
	const auv3WrapperRef = useRef<HTMLDivElement | null>(null);
	const auv3ScaleRef = useRef<HTMLDivElement | null>(null);
	const appliedLayoutRef = useRef<PluginRendererLayout | null>(null);
	const lastNativeResizeAtRef = useRef<number>(0);
	const lastFastPathAtRef = useRef<number>(0);
	const isDraggingScaleRef = useRef<boolean>(false);
	const popoverScaleTimerRef = useRef<number | null>(null);
	const [rendererFrame, setRendererFrame] =
		useState<PluginRendererLayout | null>(() => {
			const initialLayout = computeRendererFrameLayout({
				availableWidth:
					SYNTH_RENDERER_DESIGN_HEIGHT * SYNTH_RENDERER_MIN_ASPECT_RATIO,
				availableHeight: SYNTH_RENDERER_DESIGN_HEIGHT,
				targetAspectRatio: SYNTH_RENDERER_MIN_ASPECT_RATIO,
			});
			return initialLayout ? toPluginRendererLayout(initialLayout) : null;
		});
	const sendNativeEngineEvent = useCallback(
		(type: string, payload: Record<string, unknown>) => {
			const pm = window.ipc?.postMessage?.bind(window.ipc);
			if (!pm) {
				return;
			}
			switch (type) {
				case "noteOn":
					postPluginIpc(pm, "noteOn", {
						note: payload.note as number,
						velocity: payload.velocity as number,
					});
					break;
				case "noteOff":
					postPluginIpc(pm, "noteOff", {
						note: payload.note as number,
					});
					break;
				case "sustain":
					postPluginIpc(pm, "sustain", {
						on: payload.on as boolean,
					});
					break;
				case "pitchBend":
					postPluginIpc(pm, "pitchBend", {
						value: payload.value as number,
					});
					break;
				case "modWheel":
					postPluginIpc(pm, "modWheel", {
						value: payload.value as number,
					});
					break;
				case "aftertouch":
					postPluginIpc(pm, "aftertouch", {
						value: payload.value as number,
					});
					break;
				case "polyAftertouch":
					postPluginIpc(pm, "polyAftertouch", {
						note: payload.note as number,
						value: payload.value as number,
					});
					break;
				case "macroValue":
					postPluginIpc(pm, "macroValue", {
						index: payload.index as number,
						value: payload.value as number,
					});
					break;
				case "panic":
					postPluginIpc(pm, "panic");
					break;
			}
		},
		[],
	);
	const runtime = usePluginSynthRuntime({ eventSink: sendNativeEngineEvent });
	const presetManagerRef = useRef<PresetManagerController | null>(null);
	const handleExternalParamChange = useCallback(() => {
		presetManagerRef.current?.recomputeDirtyState();
	}, []);
	const {
		bridgeReady,
		paramsReady,
		editorReady,
		globalSettingsReady,
		getPresetSession,
		setPresetSession: persistPresetSession,
	} = usePluginParamBridge({
		onExternalParamChange: handleExternalParamChange,
	});
	const presetRepository = useMemo(
		() =>
			createPluginPresetManagerRepository({
				applyPreset,
				gatherPresetState,
				onBeforeApplyPreset: runtime.panic,
			}),
		[applyPreset, gatherPresetState, runtime.panic],
	);
	const presetManager = useSynthPresetManager({
		repository: presetRepository,
		enabled: bridgeReady,
	});
	const [sessionReady, setSessionReady] = useState(false);
	const [startupDelayed, setStartupDelayed] = useState(false);
	const lastSession = useRef<string | null>(null);
	const { t } = useTranslation("synth");

	useEffect(() => {
		presetManagerRef.current = presetManager;
	}, [presetManager]);

	useLayoutEffect(() => {
		const element = frameRef.current;
		if (!element) {
			return;
		}

		const updateFrameSize = (event?: Event, observedRect?: DOMRectReadOnly) => {
			let nextLayout: PluginRendererLayout | null = null;
			let nextPolicy: Auv3HostedLayoutPolicy | null = null;

			if (isAuv3WebView) {
				const nativeHostSize =
					event instanceof CustomEvent && isValidHostSize(event.detail)
						? event.detail
						: window.__czHostSize;
				const isNativeHostSizeEvent = event?.type === "cz-host-size-changed";
				const now = performance.now();
				if (isNativeHostSizeEvent) {
					lastNativeResizeAtRef.current = now;
				} else if (
					(event?.type === "resize" || event?.type === "resizeobserver") &&
					isValidHostSize(nativeHostSize) &&
					now - lastNativeResizeAtRef.current < 50
				) {
					// Native AUv3 Swift dispatches `window.resize` immediately after
					// `cz-host-size-changed`, and WKWebView fires ResizeObserver right
					// behind it. Skip redundant synchronous layout reads.
					return;
				}
				const preferNativeHostSize = !event || isNativeHostSizeEvent;
				// Avoid forcing a synchronous layout reflow (getBoundingClientRect)
				// when native host bounds or ResizeObserver contentRect are available.
				const hostBounds =
					preferNativeHostSize && isValidHostSize(nativeHostSize)
						? nativeHostSize
						: getAuv3HostBounds({
								bounds:
									observedRect &&
									observedRect.width > 0 &&
									observedRect.height > 0
										? (observedRect as DOMRect)
										: element.getBoundingClientRect(),
								nativeHostSize,
								preferNativeHostSize,
							});
				const aspectRatio =
					hostBounds.deviceLandscapeAspectRatio ??
					getScreenLandscapeAspectRatio();
				const effectiveFitMode = hostBounds.fitMode ?? resolvedAuv3FitMode;
				let fitLayout: Auv3HostFitLayout | null = null;
				if (isIosHostedAuv3 && effectiveFitMode === "fit-width") {
					const availableVirtualHeight = computeAuv3AvailableVirtualHeight({
						hostWidth: hostBounds.width,
						hostHeight: hostBounds.height,
						deviceLandscapeAspectRatio: aspectRatio,
					});
					nextPolicy = resolveAuv3HostedLayoutPolicy({
						workspaceMode,
						hostHeight: hostBounds.height,
						deviceLandscapeHeight:
							hostBounds.deviceLandscapeHeight ?? getScreenLandscapeHeight(),
						availableVirtualHeight:
							availableVirtualHeight ?? SYNTH_RENDERER_DESIGN_HEIGHT,
						libraryModeOpen,
						keyboardVisible,
					});
					fitLayout = computeAuv3HostFitLayout({
						hostWidth: hostBounds.width,
						hostHeight: hostBounds.height,
						deviceLandscapeAspectRatio: aspectRatio,
						fitMode: "fit-bounds",
						frameHeight: nextPolicy.targetNaturalHeight,
						verticalAlign: nextPolicy.verticalAlign,
					});
				} else {
					fitLayout = computeAuv3HostFitLayout({
						hostWidth: hostBounds.width,
						hostHeight: hostBounds.height,
						deviceLandscapeAspectRatio: aspectRatio,
						fitMode: effectiveFitMode,
					});
				}
				nextLayout = fitLayout ? toAuv3PluginRendererLayout(fitLayout) : null;
			} else {
				const bounds = element.getBoundingClientRect();
				const availableWidth = bounds.width;
				const availableHeight = bounds.height;

				if (availableWidth <= 0 || availableHeight <= 0) {
					return;
				}

				const targetAspectRatio =
					isIosHost || isLikelyIosDevice
						? undefined
						: SYNTH_RENDERER_MIN_ASPECT_RATIO;
				const sharedLayout = computeRendererFrameLayout({
					availableWidth,
					availableHeight,
					targetAspectRatio,
				});
				nextLayout = sharedLayout ? toPluginRendererLayout(sharedLayout) : null;
			}

			if (nextPolicy) {
				const resolvedPolicy = nextPolicy;
				setHostedLayoutPolicy((current) =>
					hostedPoliciesMatch(current, resolvedPolicy)
						? current
						: resolvedPolicy,
				);
			}
			if (!nextLayout) {
				return;
			}

			const resolvedLayout = nextLayout;
			const previousApplied = appliedLayoutRef.current;
			if (layoutsMatch(previousApplied, resolvedLayout)) {
				return;
			}
			appliedLayoutRef.current = resolvedLayout;

			// Fast path for AUv3 scale/offset-only resizes (e.g. dragging the Full
			// layout drawer on iPad): mutate DOM styles directly without triggering
			// a React re-render on every frame. During continuous drags, avoid
			// mutating layout properties (left/top/width/height) altogether and
			// composite purely via GPU transform until the drag settles.
			if (
				isAuv3WebView &&
				previousApplied &&
				auv3WrapperRef.current &&
				auv3ScaleRef.current &&
				Math.abs(previousApplied.frameWidth - resolvedLayout.frameWidth) <
					0.5 &&
				Math.abs(previousApplied.frameHeight - resolvedLayout.frameHeight) <
					0.5 &&
				previousApplied.needsScroll === resolvedLayout.needsScroll
			) {
				const now = performance.now();
				const wrapperStyle = auv3WrapperRef.current.style;
				const scaleStyle = auv3ScaleRef.current.style;
				const isContinuousDrag =
					!resolvedLayout.needsScroll && now - lastFastPathAtRef.current < 180;
				lastFastPathAtRef.current = now;

				if (isContinuousDrag) {
					if (!isDraggingScaleRef.current) {
						isDraggingScaleRef.current = true;
						wrapperStyle.left = "0px";
						wrapperStyle.top = "0px";
						wrapperStyle.width = "100%";
						wrapperStyle.height = "100%";
						wrapperStyle.overflow = "visible";
					}
					scaleStyle.transform = `translate3d(${resolvedLayout.offsetX}px, ${resolvedLayout.offsetY}px, 0) scale(${resolvedLayout.frameScale})`;
				} else {
					isDraggingScaleRef.current = false;
					wrapperStyle.left = `${resolvedLayout.offsetX}px`;
					wrapperStyle.top = `${resolvedLayout.offsetY}px`;
					wrapperStyle.width = `${resolvedLayout.scaledWidth}px`;
					wrapperStyle.height = `${resolvedLayout.scaledHeight}px`;
					wrapperStyle.overflow = "";
					scaleStyle.transform = `scale(${resolvedLayout.frameScale})`;
				}

				// Debounce document-root CSS variable updates and post-drag layout
				// settle so dragging never triggers full-document style/layout work.
				if (popoverScaleTimerRef.current !== null) {
					window.clearTimeout(popoverScaleTimerRef.current);
				}
				const settledLayout = resolvedLayout;
				popoverScaleTimerRef.current = window.setTimeout(() => {
					popoverScaleTimerRef.current = null;
					if (
						isDraggingScaleRef.current &&
						auv3WrapperRef.current &&
						auv3ScaleRef.current
					) {
						isDraggingScaleRef.current = false;
						const wStyle = auv3WrapperRef.current.style;
						wStyle.left = `${settledLayout.offsetX}px`;
						wStyle.top = `${settledLayout.offsetY}px`;
						wStyle.width = `${settledLayout.scaledWidth}px`;
						wStyle.height = `${settledLayout.scaledHeight}px`;
						wStyle.overflow = "";
						auv3ScaleRef.current.style.transform = `scale(${settledLayout.frameScale})`;
					}
					const root = document.documentElement;
					if (isIosHostedAuv3 && settledLayout.frameScale < 0.98) {
						const nextScale = (
							Math.round(
								Math.min(1, Math.max(0.62, settledLayout.frameScale * 1.12)) *
									50,
							) / 50
						).toFixed(2);
						if (popoverScaleRef.current !== nextScale) {
							popoverScaleRef.current = nextScale;
							root.style.setProperty("--cz-popover-scale", nextScale);
							root.setAttribute("data-auv3-popover-scaled", "true");
						}
					} else if (popoverScaleRef.current !== null) {
						popoverScaleRef.current = null;
						root.style.removeProperty("--cz-popover-scale");
						root.removeAttribute("data-auv3-popover-scaled");
					}
				}, 150);
				return;
			}

			if (isDraggingScaleRef.current && auv3WrapperRef.current) {
				isDraggingScaleRef.current = false;
				auv3WrapperRef.current.style.overflow = "";
			}

			setRendererFrame((current) => {
				if (layoutsMatch(current, resolvedLayout)) {
					return current;
				}
				return resolvedLayout;
			});
		};

		updateFrameSize();
		window.addEventListener("resize", updateFrameSize);
		window.addEventListener("cz-host-size-changed", updateFrameSize);
		window.visualViewport?.addEventListener("resize", updateFrameSize);

		const resizeObserver = new ResizeObserver((entries) => {
			updateFrameSize(new Event("resizeobserver"), entries[0]?.contentRect);
		});
		resizeObserver.observe(element);

		return () => {
			if (popoverScaleTimerRef.current !== null) {
				window.clearTimeout(popoverScaleTimerRef.current);
				popoverScaleTimerRef.current = null;
			}
			resizeObserver.disconnect();
			window.removeEventListener("resize", updateFrameSize);
			window.removeEventListener("cz-host-size-changed", updateFrameSize);
			window.visualViewport?.removeEventListener("resize", updateFrameSize);
		};
	}, [
		isAuv3WebView,
		isIosHost,
		isIosHostedAuv3,
		isLikelyIosDevice,
		keyboardVisible,
		libraryModeOpen,
		resolvedAuv3FitMode,
		workspaceMode,
	]);

	const handleHostedKeyboardToggle = useCallback(() => {
		if (!hostedLayoutPolicy.showKeyboardToggle) {
			return;
		}
		setKeyboardVisible?.(!keyboardVisible);
	}, [
		hostedLayoutPolicy.showKeyboardToggle,
		keyboardVisible,
		setKeyboardVisible,
	]);

	const hostedLayout = useMemo<SynthHostedLayoutConfig | undefined>(() => {
		if (!isIosHostedAuv3) return undefined;
		return {
			forceSimpleMode: hostedLayoutPolicy.forceSimpleMode,
			showVisualizer: hostedLayoutPolicy.showVisualizer,
			showKeyboard: hostedLayoutPolicy.showKeyboard,
			showKeyboardToggle: hostedLayoutPolicy.showKeyboardToggle,
			hideSidebarScope: hostedLayoutPolicy.hideSidebarScope,
			compactLibrary: hostedLayoutPolicy.compactLibrary,
			onKeyboardToggle: handleHostedKeyboardToggle,
		};
	}, [
		handleHostedKeyboardToggle,
		hostedLayoutPolicy.compactLibrary,
		hostedLayoutPolicy.forceSimpleMode,
		hostedLayoutPolicy.hideSidebarScope,
		hostedLayoutPolicy.showKeyboard,
		hostedLayoutPolicy.showKeyboardToggle,
		hostedLayoutPolicy.showVisualizer,
		isIosHostedAuv3,
	]);

	const needsHostedScroll = rendererFrame?.needsScroll ?? false;
	useEffect(() => {
		if (!needsHostedScroll && hostedScrollViewportRef.current) {
			hostedScrollViewportRef.current.scrollTop = 0;
		}
	}, [needsHostedScroll]);

	useEffect(() => {
		if (!bridgeReady) {
			return;
		}
		const refresh = () => {
			void presetManager.reloadLibrary().catch(console.error);
		};
		if (!window.__czSharedPresetLibrary) return;
		window.addEventListener("cz-library-changed", refresh);
		return () => window.removeEventListener("cz-library-changed", refresh);
	}, [bridgeReady, presetManager.reloadLibrary]);

	useEffect(() => {
		window.__czOnHostPresetSelected = (name: string) => {
			void window.__czSetPresetName?.(name);
			const matchingEntry =
				presetManager.allPresetEntries.find((entry) => entry.label === name) ??
				null;
			presetManager.syncExternalSelection(
				{
					activePresetId: matchingEntry?.id ?? null,
					activePresetNameBase: name,
					isDirty: false,
				},
				{ stateSync: "deferred" },
			);
		};
		return () => {
			window.__czOnHostPresetSelected = undefined;
		};
	}, [presetManager.allPresetEntries, presetManager.syncExternalSelection]);

	useEffect(() => {
		if (!bridgeReady || !paramsReady || sessionReady) return;
		let cancelled = false;
		void getPresetSession()
			.then((session) => {
				if (cancelled) return;
				if (session?.activePresetNameBase) {
					const selection = {
						activePresetId: session.activePresetId,
						activePresetNameBase: session.activePresetNameBase,
						isDirty: session.isDirty,
					};
					lastSession.current = JSON.stringify(selection);
					presetManager.syncExternalSelection(selection, {
						stateSync: "immediate",
					});
				}
				setSessionReady(true);
			})
			.catch((error) =>
				console.error("Could not restore preset session", error),
			);
		return () => {
			cancelled = true;
		};
	}, [
		bridgeReady,
		paramsReady,
		sessionReady,
		getPresetSession,
		presetManager.syncExternalSelection,
	]);

	useEffect(() => {
		if (!sessionReady) return;
		const selection = {
			activePresetId: presetManager.activePresetId,
			activePresetNameBase: presetManager.activePresetNameBase,
			isDirty: presetManager.isPresetDirty,
		};
		const signature = JSON.stringify(selection);
		if (lastSession.current === null || signature === lastSession.current) {
			lastSession.current = signature;
			return;
		}
		lastSession.current = signature;
		void persistPresetSession(selection).catch(console.error);
	}, [
		sessionReady,
		persistPresetSession,
		presetManager.activePresetId,
		presetManager.activePresetNameBase,
		presetManager.isPresetDirty,
	]);

	const combinedScale = rendererFrame?.frameScale ?? 1;
	const frameWidth =
		rendererFrame?.frameWidth ??
		SYNTH_RENDERER_DESIGN_HEIGHT * SYNTH_RENDERER_MIN_ASPECT_RATIO;
	const frameHeight =
		rendererFrame?.frameHeight ?? SYNTH_RENDERER_DESIGN_HEIGHT;

	const displayScale = rendererFrame ? combinedScale : 1;
	const scaledWidth = rendererFrame?.scaledWidth ?? frameWidth * displayScale;
	const scaledHeight =
		rendererFrame?.scaledHeight ?? frameHeight * displayScale;

	const popoverScaleRef = useRef<string | null>(null);
	useLayoutEffect(() => {
		const root = document.documentElement;
		if (isIosHostedAuv3 && displayScale < 0.98) {
			const nextScale = (
				Math.round(Math.min(1, Math.max(0.62, displayScale * 1.12)) * 50) / 50
			).toFixed(2);
			if (popoverScaleRef.current !== nextScale) {
				popoverScaleRef.current = nextScale;
				root.style.setProperty("--cz-popover-scale", nextScale);
				root.setAttribute("data-auv3-popover-scaled", "true");
			}
		} else if (popoverScaleRef.current !== null) {
			popoverScaleRef.current = null;
			root.style.removeProperty("--cz-popover-scale");
			root.removeAttribute("data-auv3-popover-scaled");
		}
		return () => {
			popoverScaleRef.current = null;
			root.style.removeProperty("--cz-popover-scale");
			root.removeAttribute("data-auv3-popover-scaled");
		};
	}, [displayScale, isIosHostedAuv3]);

	const zoomStyle: CSSProperties = {
		width: frameWidth,
		height: frameHeight,
		transform: `scale(${displayScale})`,
		transformOrigin: "top left",
	};
	const auv3ZoomStyle: CSSProperties = {
		...zoomStyle,
		transformOrigin: "top left",
		willChange: "transform",
		contain: "strict",
	};
	const status = presetManager.libraryStatus;
	const connectionFailed =
		status.state === "degraded" &&
		/timed? ?out|not ready/i.test(status.message);
	const loading =
		!sessionReady ||
		!editorReady ||
		!globalSettingsReady ||
		status.state === "loading" ||
		connectionFailed;
	useEffect(() => {
		if (!loading) return;
		const timer = window.setTimeout(() => setStartupDelayed(true), 12000);
		return () => window.clearTimeout(timer);
	}, [loading]);
	const retry = connectionFailed || startupDelayed;
	const startupScreen = loading && (
		<div
			role="status"
			className="bg-cz-panel absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 text-center font-mono text-white"
		>
			<span className="text-xl tracking-widest text-yellow-300">
				COSMO PD-101
			</span>
			<span className="text-sm">
				{t(retry ? "presetLibrary.waitingForHost" : "presetLibrary.loading")}
			</span>
			{retry && (
				<button
					type="button"
					className="rounded bg-yellow-300 px-5 py-3 text-black"
					onClick={() => window.dispatchEvent(new Event("cz-retry-startup"))}
				>
					{t("presetLibrary.retry")}
				</button>
			)}
		</div>
	);
	const keyboardSettingsExtra = useMemo(
		() =>
			showStandaloneIosSettings ? <Auv3StandaloneSettingsSection /> : undefined,
		[showStandaloneIosSettings],
	);
	const miniKeyboardProps = useMemo(
		() => ({
			activeNotes: runtime.activeNotes,
			noteVelocities: runtime.noteVelocities,
			noteAftertouch: runtime.noteAftertouch,
			pitchBend: runtime.pitchBend,
			modWheel: runtime.modWheel,
			onNoteOn: runtime.sendNoteOn,
			onNoteOff: runtime.sendNoteOff,
			onPitchBend: runtime.sendPitchBend,
			onModWheel: runtime.sendModWheel,
			onPolyAftertouch: runtime.sendPolyAftertouch,
		}),
		[
			runtime.activeNotes,
			runtime.modWheel,
			runtime.noteAftertouch,
			runtime.noteVelocities,
			runtime.pitchBend,
			runtime.sendModWheel,
			runtime.sendNoteOff,
			runtime.sendNoteOn,
			runtime.sendPitchBend,
			runtime.sendPolyAftertouch,
		],
	);
	const rendererContent = useMemo(
		() =>
			!loading && (
				<PresetManagerProvider value={presetManager}>
					<SynthRenderer
						runtime={runtime}
						appVersion={appVersion}
						bottomBarExtra={utilityExtra}
						keyboardSettingsExtra={keyboardSettingsExtra}
						disableAudioGate
						hostedLayout={hostedLayout}
						miniKeyboard={miniKeyboardProps}
					/>
				</PresetManagerProvider>
			),
		[
			appVersion,
			hostedLayout,
			keyboardSettingsExtra,
			loading,
			miniKeyboardProps,
			presetManager,
			runtime,
			utilityExtra,
		],
	);

	if (isAuv3WebView) {
		if (isIosHostedAuv3) {
			return (
				<div
					ref={frameRef}
					data-auv3-hosted
					data-auv3-mode={hostedLayoutPolicy.mode}
					data-auv3-scroll={needsHostedScroll ? "true" : "false"}
					className="relative h-full w-full overflow-hidden bg-black"
				>
					<div
						ref={hostedScrollViewportRef}
						id="auv3-hosted-scroll-viewport"
						className={
							needsHostedScroll
								? "h-full w-[calc(100%_-_2rem)] overflow-x-hidden overflow-y-auto"
								: "h-full w-full overflow-hidden"
						}
					>
						<div className="relative h-full w-full">
							<div
								ref={auv3WrapperRef}
								className="absolute overflow-hidden"
								style={{
									left: rendererFrame?.offsetX ?? 0,
									top: rendererFrame?.offsetY ?? 0,
									width: scaledWidth,
									height: scaledHeight,
								}}
							>
								<div
									ref={auv3ScaleRef}
									className="absolute top-0 left-0 origin-top-left"
									style={auv3ZoomStyle}
								>
									{rendererContent}
								</div>
							</div>
						</div>
					</div>
					{needsHostedScroll ? (
						<Auv3HostedScrollbar viewportRef={hostedScrollViewportRef} />
					) : null}
					{startupScreen}
				</div>
			);
		}

		return (
			<div ref={frameRef} className="relative h-full w-full overflow-hidden">
				<div
					ref={auv3WrapperRef}
					className="absolute overflow-hidden"
					style={{
						left: rendererFrame?.offsetX ?? 0,
						top: rendererFrame?.offsetY ?? 0,
						width: scaledWidth,
						height: scaledHeight,
					}}
				>
					<div
						ref={auv3ScaleRef}
						className="absolute top-0 left-0 origin-top-left"
						style={auv3ZoomStyle}
					>
						{rendererContent}
					</div>
				</div>
				{startupScreen}
			</div>
		);
	}

	return (
		<div
			ref={frameRef}
			className="bg-cz-panel relative flex h-full w-full items-center justify-center overflow-hidden"
		>
			<div
				className="relative shrink-0 overflow-hidden"
				style={{
					width: scaledWidth,
					height: scaledHeight,
				}}
			>
				<div className="absolute top-0 left-0" style={zoomStyle}>
					{rendererContent}
				</div>
			</div>
			{startupScreen}
		</div>
	);
}
