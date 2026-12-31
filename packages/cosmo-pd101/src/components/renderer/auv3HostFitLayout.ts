import type { SynthWorkspaceMode } from "@/features/synth/synthUiStore";

export const AUV3_RENDERER_MIN_WIDTH = 640;
export const AUV3_RENDERER_MIN_HEIGHT = 480;
export const AUV3_RENDERER_NATURAL_HEIGHT = 912;
export const AUV3_FALLBACK_ASPECT_RATIO = 4 / 3;

export const AUV3_FULL_HEIGHT_SCREEN_RATIO = 0.45;
export const AUV3_FULL_HEIGHT_FALLBACK_PX = 375;

export const AUV3_SIMPLE_COMPACT_HEIGHT = 368;
export const AUV3_SIMPLE_COMPACT_MAX_HEIGHT = 640;
export const AUV3_COMPACT_LIBRARY_MIN_HEIGHT = AUV3_SIMPLE_COMPACT_HEIGHT;
export const AUV3_COMPACT_LIBRARY_MAX_HEIGHT = 640;

export const AUV3_ADVANCED_COMPACT_HEIGHT = 600;

export type Auv3FitMode = "fit-bounds" | "fit-width";
export type Auv3HostedLayoutMode = "compact" | "full";
export type Auv3VerticalAlign = "top" | "center";

export type Auv3HostFitLayout = {
	aspectRatio: number;
	naturalWidth: number;
	naturalHeight: number;
	scale: number;
	scaledWidth: number;
	scaledHeight: number;
	offsetX: number;
	offsetY: number;
	needsScroll: boolean;
};

export type Auv3HostedLayoutPolicy = {
	mode: Auv3HostedLayoutMode;
	forceSimpleMode: boolean;
	showVisualizer: boolean;
	showKeyboard: boolean;
	showKeyboardToggle: boolean;
	hideSidebarScope: boolean;
	isFullLayout: boolean;
	compactLibrary: boolean;
	targetNaturalHeight: number;
	verticalAlign: Auv3VerticalAlign;
};

type ComputeAuv3AvailableVirtualHeightOptions = {
	hostWidth: number;
	hostHeight: number;
	deviceLandscapeAspectRatio: number;
	minWidth?: number;
	minHeight?: number;
	naturalHeight?: number;
	maxScale?: number;
};

type ResolveAuv3HostedLayoutPolicyOptions = {
	workspaceMode: SynthWorkspaceMode;
	hostHeight: number;
	deviceLandscapeHeight?: number;
	availableVirtualHeight: number;
	libraryModeOpen: boolean;
	keyboardVisible: boolean;
};

type ComputeAuv3HostFitLayoutOptions = {
	hostWidth: number;
	hostHeight: number;
	deviceLandscapeAspectRatio: number;
	minWidth?: number;
	minHeight?: number;
	naturalHeight?: number;
	/** Optional explicit virtual frame height (keeps width anchored to referenceHeight * aspectRatio). */
	frameHeight?: number;
	/** Vertical alignment when fit-bounds leaves spare vertical room. Defaults to "center". */
	verticalAlign?: Auv3VerticalAlign;
	maxScale?: number;
	fitMode?: Auv3FitMode;
};

function safePositive(value: number | undefined, fallback: number) {
	return typeof value === "number" && Number.isFinite(value) && value > 0
		? value
		: fallback;
}

export function computeAuv3AvailableVirtualHeight({
	hostWidth,
	hostHeight,
	deviceLandscapeAspectRatio,
	minWidth = AUV3_RENDERER_MIN_WIDTH,
	minHeight = AUV3_RENDERER_MIN_HEIGHT,
	naturalHeight = AUV3_RENDERER_NATURAL_HEIGHT,
	maxScale = Number.POSITIVE_INFINITY,
}: ComputeAuv3AvailableVirtualHeightOptions): number | null {
	const safeHostWidth = safePositive(hostWidth, 0);
	const safeHostHeight = safePositive(hostHeight, 0);
	if (safeHostWidth <= 0 || safeHostHeight <= 0) {
		return null;
	}

	const aspectRatio = safePositive(
		deviceLandscapeAspectRatio,
		AUV3_FALLBACK_ASPECT_RATIO,
	);
	const referenceHeight = Math.max(
		minHeight,
		safePositive(naturalHeight, minHeight),
	);
	const frameWidth = Math.max(minWidth, referenceHeight * aspectRatio);
	const resolvedMaxScale = maxScale > 0 ? maxScale : 1;
	const fullWidthScale = Math.min(safeHostWidth / frameWidth, resolvedMaxScale);
	if (fullWidthScale <= 0) {
		return null;
	}
	return safeHostHeight / fullWidthScale;
}

export function isAuv3FullHeightHost(
	hostHeight: number,
	deviceLandscapeHeight?: number,
): boolean {
	const safeHeight = safePositive(hostHeight, 0);
	if (safeHeight <= 0) {
		return true;
	}
	const screenHeight = safePositive(deviceLandscapeHeight, 0);
	if (screenHeight > 0) {
		return safeHeight >= screenHeight * AUV3_FULL_HEIGHT_SCREEN_RATIO;
	}
	return safeHeight >= AUV3_FULL_HEIGHT_FALLBACK_PX;
}

export function resolveAuv3HostedLayoutPolicy({
	hostHeight,
	deviceLandscapeHeight,
	availableVirtualHeight,
	libraryModeOpen,
	keyboardVisible,
}: ResolveAuv3HostedLayoutPolicyOptions): Auv3HostedLayoutPolicy {
	const isFullLayout = isAuv3FullHeightHost(hostHeight, deviceLandscapeHeight);
	const virtualHeight = safePositive(
		availableVirtualHeight,
		AUV3_RENDERER_NATURAL_HEIGHT,
	);

	if (isFullLayout) {
		return {
			mode: "full",
			forceSimpleMode: false,
			showVisualizer: true,
			showKeyboard: keyboardVisible,
			showKeyboardToggle: true,
			hideSidebarScope: false,
			isFullLayout: true,
			compactLibrary: false,
			targetNaturalHeight: AUV3_RENDERER_NATURAL_HEIGHT,
			verticalAlign: "center",
		};
	}

	const targetNaturalHeight = libraryModeOpen
		? Math.max(
				AUV3_COMPACT_LIBRARY_MIN_HEIGHT,
				Math.min(virtualHeight, AUV3_COMPACT_LIBRARY_MAX_HEIGHT),
			)
		: Math.max(
				AUV3_SIMPLE_COMPACT_HEIGHT,
				Math.min(virtualHeight, AUV3_SIMPLE_COMPACT_MAX_HEIGHT),
			);

	return {
		mode: "compact",
		forceSimpleMode: true,
		showVisualizer: false,
		showKeyboard: false,
		showKeyboardToggle: false,
		hideSidebarScope: true,
		isFullLayout: false,
		compactLibrary: true,
		targetNaturalHeight,
		verticalAlign: "top",
	};
}

export function computeAuv3HostFitLayout({
	hostWidth,
	hostHeight,
	deviceLandscapeAspectRatio,
	minWidth = AUV3_RENDERER_MIN_WIDTH,
	minHeight = AUV3_RENDERER_MIN_HEIGHT,
	naturalHeight = AUV3_RENDERER_NATURAL_HEIGHT,
	frameHeight: explicitFrameHeight,
	verticalAlign = "center",
	maxScale = Number.POSITIVE_INFINITY,
	fitMode = "fit-bounds",
}: ComputeAuv3HostFitLayoutOptions): Auv3HostFitLayout | null {
	const safeHostWidth = safePositive(hostWidth, 0);
	const safeHostHeight = safePositive(hostHeight, 0);
	if (safeHostWidth <= 0 || safeHostHeight <= 0) {
		return null;
	}

	const aspectRatio = safePositive(
		deviceLandscapeAspectRatio,
		AUV3_FALLBACK_ASPECT_RATIO,
	);
	const referenceHeight = Math.max(
		minHeight,
		safePositive(naturalHeight, minHeight),
	);
	const frameWidth = Math.max(minWidth, referenceHeight * aspectRatio);
	const frameHeight =
		explicitFrameHeight !== undefined
			? safePositive(explicitFrameHeight, referenceHeight)
			: referenceHeight;
	const resolvedMaxScale = maxScale > 0 ? maxScale : 1;
	const scale =
		fitMode === "fit-width"
			? Math.min(safeHostWidth / frameWidth, resolvedMaxScale)
			: Math.min(
					safeHostWidth / frameWidth,
					safeHostHeight / frameHeight,
					resolvedMaxScale,
				);
	const scaledWidth = frameWidth * scale;
	const scaledHeight = frameHeight * scale;
	const offsetY =
		fitMode === "fit-width" || verticalAlign === "top"
			? 0
			: Math.max((safeHostHeight - scaledHeight) / 2, 0);

	return {
		aspectRatio,
		naturalWidth: frameWidth,
		naturalHeight: frameHeight,
		scale,
		scaledWidth,
		scaledHeight,
		offsetX: Math.max((safeHostWidth - scaledWidth) / 2, 0),
		offsetY,
		needsScroll: fitMode === "fit-width" && scaledHeight > safeHostHeight + 1,
	};
}
