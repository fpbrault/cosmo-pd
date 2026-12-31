import type { SynthWorkspaceMode } from "@/features/synth/synthUiStore";

export const AUV3_RENDERER_MIN_WIDTH = 640;
export const AUV3_RENDERER_MIN_HEIGHT = 480;
export const AUV3_RENDERER_NATURAL_HEIGHT = 912;
export const AUV3_FALLBACK_ASPECT_RATIO = 4 / 3;

export const AUV3_SIMPLE_MIN_HEIGHT = 316;
export const AUV3_SIMPLE_MEDIUM_HEIGHT = 480;
export const AUV3_SIMPLE_TALL_HEIGHT = 720;
export const AUV3_SIMPLE_COMPACT_KEYBOARD_MIN_HEIGHT = 468;

export const AUV3_ADVANCED_MIN_HEIGHT = 640;
export const AUV3_ADVANCED_TALL_HEIGHT = 820;
export const AUV3_LIBRARY_MIN_HEIGHT = 500;

export type Auv3FitMode = "fit-bounds" | "fit-width";
export type Auv3DynamicHeightTier = "compact" | "medium" | "tall";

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
	tier: Auv3DynamicHeightTier;
	showVisualizer: boolean;
	showKeyboard: boolean;
	isTallEnoughForKeyboard: boolean;
	minContentHeight: number;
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
	availableVirtualHeight: number;
	libraryModeOpen: boolean;
	keyboardVisible: boolean;
	keyboardOverride: boolean | null;
};

type ComputeAuv3HostFitLayoutOptions = {
	hostWidth: number;
	hostHeight: number;
	deviceLandscapeAspectRatio: number;
	minWidth?: number;
	minHeight?: number;
	naturalHeight?: number;
	maxScale?: number;
	fitMode?: Auv3FitMode;
	dynamicMinHeight?: number;
	dynamicMaxHeight?: number;
	scrollbarGutter?: number;
};

function safePositive(value: number, fallback: number) {
	return Number.isFinite(value) && value > 0 ? value : fallback;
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

export function resolveAuv3HostedLayoutPolicy({
	workspaceMode,
	availableVirtualHeight,
	libraryModeOpen,
	keyboardVisible,
	keyboardOverride,
}: ResolveAuv3HostedLayoutPolicyOptions): Auv3HostedLayoutPolicy {
	const height = safePositive(
		availableVirtualHeight,
		AUV3_RENDERER_NATURAL_HEIGHT,
	);

	if (workspaceMode === "performance") {
		const tier: Auv3DynamicHeightTier =
			height >= AUV3_SIMPLE_TALL_HEIGHT
				? "tall"
				: height >= AUV3_SIMPLE_MEDIUM_HEIGHT
					? "medium"
					: "compact";
		const isTallEnoughForKeyboard = tier === "tall";
		const showKeyboard = isTallEnoughForKeyboard
			? keyboardVisible
			: keyboardOverride === true;
		const showVisualizer =
			tier === "tall" ? true : tier === "medium" ? !showKeyboard : false;
		const baseMinHeight =
			tier === "compact" && showKeyboard
				? AUV3_SIMPLE_COMPACT_KEYBOARD_MIN_HEIGHT
				: AUV3_SIMPLE_MIN_HEIGHT;

		return {
			tier,
			showVisualizer,
			showKeyboard,
			isTallEnoughForKeyboard,
			minContentHeight: libraryModeOpen
				? Math.max(baseMinHeight, AUV3_LIBRARY_MIN_HEIGHT)
				: baseMinHeight,
		};
	}

	const tier: Auv3DynamicHeightTier =
		height >= AUV3_ADVANCED_TALL_HEIGHT
			? "tall"
			: height >= AUV3_ADVANCED_MIN_HEIGHT
				? "medium"
				: "compact";
	const isTallEnoughForKeyboard = tier === "tall";
	const showKeyboard = isTallEnoughForKeyboard
		? keyboardVisible
		: keyboardOverride === true;
	const baseMinHeight = showKeyboard
		? AUV3_ADVANCED_TALL_HEIGHT
		: AUV3_ADVANCED_MIN_HEIGHT;

	return {
		tier,
		showVisualizer: true,
		showKeyboard,
		isTallEnoughForKeyboard,
		minContentHeight: libraryModeOpen
			? Math.max(baseMinHeight, AUV3_LIBRARY_MIN_HEIGHT)
			: baseMinHeight,
	};
}

export function computeAuv3HostFitLayout({
	hostWidth,
	hostHeight,
	deviceLandscapeAspectRatio,
	minWidth = AUV3_RENDERER_MIN_WIDTH,
	minHeight = AUV3_RENDERER_MIN_HEIGHT,
	naturalHeight = AUV3_RENDERER_NATURAL_HEIGHT,
	maxScale = Number.POSITIVE_INFINITY,
	fitMode = "fit-bounds",
	dynamicMinHeight,
	dynamicMaxHeight,
	scrollbarGutter = 0,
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
	const resolvedMaxScale = maxScale > 0 ? maxScale : 1;

	if (fitMode === "fit-width" && dynamicMinHeight !== undefined) {
		const floorHeight = safePositive(dynamicMinHeight, referenceHeight);
		const ceilingHeight = Math.max(
			floorHeight,
			safePositive(dynamicMaxHeight ?? referenceHeight, referenceHeight),
		);
		const fullWidthScale = Math.min(
			safeHostWidth / frameWidth,
			resolvedMaxScale,
		);
		const availableVirtualHeight = safeHostHeight / fullWidthScale;
		const gutter = Math.max(
			0,
			Number.isFinite(scrollbarGutter) ? scrollbarGutter : 0,
		);

		if (availableVirtualHeight >= floorHeight - 0.5) {
			const frameHeight = Math.min(availableVirtualHeight, ceilingHeight);
			const scaledWidth = frameWidth * fullWidthScale;
			const scaledHeight = frameHeight * fullWidthScale;
			return {
				aspectRatio,
				naturalWidth: frameWidth,
				naturalHeight: frameHeight,
				scale: fullWidthScale,
				scaledWidth,
				scaledHeight,
				offsetX: Math.max((safeHostWidth - scaledWidth) / 2, 0),
				offsetY: 0,
				needsScroll: false,
			};
		}

		const contentHostWidth = Math.max(safeHostWidth - gutter, 1);
		const gutterScale = Math.min(
			contentHostWidth / frameWidth,
			resolvedMaxScale,
		);
		if (gutter > 0 && floorHeight * gutterScale <= safeHostHeight + 1) {
			const fitScale = Math.min(
				safeHostHeight / floorHeight,
				fullWidthScale,
				resolvedMaxScale,
			);
			const scaledWidth = frameWidth * fitScale;
			const scaledHeight = floorHeight * fitScale;
			return {
				aspectRatio,
				naturalWidth: frameWidth,
				naturalHeight: floorHeight,
				scale: fitScale,
				scaledWidth,
				scaledHeight,
				offsetX: Math.max((safeHostWidth - scaledWidth) / 2, 0),
				offsetY: 0,
				needsScroll: false,
			};
		}

		const scaledWidth = frameWidth * gutterScale;
		const scaledHeight = floorHeight * gutterScale;
		return {
			aspectRatio,
			naturalWidth: frameWidth,
			naturalHeight: floorHeight,
			scale: gutterScale,
			scaledWidth,
			scaledHeight,
			offsetX: 0,
			offsetY: 0,
			needsScroll: scaledHeight > safeHostHeight + 1,
		};
	}

	const frameHeight = referenceHeight;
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

	return {
		aspectRatio,
		naturalWidth: frameWidth,
		naturalHeight: frameHeight,
		scale,
		scaledWidth,
		scaledHeight,
		offsetX: Math.max((safeHostWidth - scaledWidth) / 2, 0),
		offsetY:
			fitMode === "fit-width"
				? 0
				: Math.max((safeHostHeight - scaledHeight) / 2, 0),
		needsScroll: fitMode === "fit-width" && scaledHeight > safeHostHeight + 1,
	};
}
