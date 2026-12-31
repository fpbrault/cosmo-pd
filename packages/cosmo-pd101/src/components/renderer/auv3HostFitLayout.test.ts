import { describe, expect, it } from "vitest";
import {
	AUV3_ADVANCED_MIN_HEIGHT,
	AUV3_ADVANCED_TALL_HEIGHT,
	AUV3_FALLBACK_ASPECT_RATIO,
	AUV3_LIBRARY_MIN_HEIGHT,
	AUV3_RENDERER_NATURAL_HEIGHT,
	AUV3_SIMPLE_COMPACT_KEYBOARD_MIN_HEIGHT,
	AUV3_SIMPLE_MIN_HEIGHT,
	computeAuv3AvailableVirtualHeight,
	computeAuv3HostFitLayout,
	resolveAuv3HostedLayoutPolicy,
} from "./auv3HostFitLayout";

function requireLayout(layout: ReturnType<typeof computeAuv3HostFitLayout>) {
	expect(layout).not.toBeNull();
	if (!layout) {
		throw new Error("expected AUv3 layout");
	}
	return layout;
}

function expectFits(
	layout: NonNullable<ReturnType<typeof computeAuv3HostFitLayout>>,
	hostWidth: number,
	hostHeight: number,
) {
	expect(layout.scaledWidth).toBeLessThanOrEqual(hostWidth + 0.001);
	expect(layout.scaledHeight).toBeLessThanOrEqual(hostHeight + 0.001);
}

describe("computeAuv3HostFitLayout", () => {
	it("fits the design-height canvas into the minimum host size", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 640,
			hostHeight: 480,
			deviceLandscapeAspectRatio: 4 / 3,
		});

		const actual = requireLayout(layout);
		expect(actual.naturalHeight).toBe(AUV3_RENDERER_NATURAL_HEIGHT);
		expect(actual.naturalWidth).toBeCloseTo(1216, 5);
		expect(actual.scale).toBeCloseTo(640 / 1216, 5);
		expectFits(actual, 640, 480);
	});

	it("fits a portrait host while preserving the device landscape ratio", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 480,
			hostHeight: 640,
			deviceLandscapeAspectRatio: 4 / 3,
		});

		const actual = requireLayout(layout);
		expect(actual.scaledWidth / actual.scaledHeight).toBeCloseTo(4 / 3, 5);
		expectFits(actual, 480, 640);
	});

	it("preserves a wide device ratio", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 600,
			deviceLandscapeAspectRatio: 16 / 11,
		});

		const actual = requireLayout(layout);
		expect(actual.aspectRatio).toBeCloseTo(16 / 11, 5);
		expect(actual.scaledWidth / actual.scaledHeight).toBeCloseTo(16 / 11, 5);
		expectFits(actual, 800, 600);
	});

	it("fits when height is constrained", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 1200,
			hostHeight: 500,
			deviceLandscapeAspectRatio: 4 / 3,
		});

		const actual = requireLayout(layout);
		expect(actual.scaledHeight).toBeCloseTo(500, 5);
		expectFits(actual, 1200, 500);
	});

	it("fits when width is constrained", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 500,
			hostHeight: 1200,
			deviceLandscapeAspectRatio: 4 / 3,
		});

		const actual = requireLayout(layout);
		expect(actual.scaledWidth).toBeCloseTo(500, 5);
		expectFits(actual, 500, 1200);
	});

	it("does not upscale above maxScale", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 3000,
			hostHeight: 3000,
			deviceLandscapeAspectRatio: 4 / 3,
			maxScale: 1,
		});

		expect(layout?.scale).toBe(1);
	});

	it("upscales to fill larger AUv3 hosts by default", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 3000,
			hostHeight: 3000,
			deviceLandscapeAspectRatio: 4 / 3,
		});

		const actual = requireLayout(layout);
		expect(actual.scale).toBeGreaterThan(1);
		expect(actual.scaledWidth).toBeCloseTo(3000, 5);
		expectFits(actual, 3000, 3000);
	});

	it("falls back for invalid ratios", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 640,
			hostHeight: 480,
			deviceLandscapeAspectRatio: Number.NaN,
		});

		expect(layout?.aspectRatio).toBe(AUV3_FALLBACK_ASPECT_RATIO);
	});

	it("fit-bounds fits inside width and height", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 600,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-bounds",
		});

		const actual = requireLayout(layout);
		expect(actual.scaledWidth).toBeLessThanOrEqual(800);
		expect(actual.scaledHeight).toBeLessThanOrEqual(600);
	});

	it("fit-width scales from width only", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 300,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-width",
		});

		const actual = requireLayout(layout);
		expect(actual.scaledWidth).toBeLessThanOrEqual(800);
	});

	it("fit-width can be taller than the host", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 300,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-width",
		});

		const actual = requireLayout(layout);
		expect(actual.scaledWidth).toBeLessThanOrEqual(800);
		expect(actual.scaledHeight).toBeGreaterThan(300);
	});

	it("fit-width uses offsetY 0", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 300,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-width",
		});

		const actual = requireLayout(layout);
		expect(actual.offsetY).toBe(0);
	});

	it("fit-bounds keeps centered offsetY", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 500,
			hostHeight: 1200,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-bounds",
		});

		const actual = requireLayout(layout);
		const expectedOffsetY = Math.max((1200 - actual.scaledHeight) / 2, 0);
		expect(actual.offsetY).toBeCloseTo(expectedOffsetY, 5);
		expect(actual.offsetY).toBeGreaterThan(0);
		expect(actual.needsScroll).toBe(false);
	});

	it("adapts frame height to host viewport without scrolling when above dynamicMinHeight", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 272,
			deviceLandscapeAspectRatio: 1024 / 715,
			fitMode: "fit-width",
			dynamicMinHeight: AUV3_SIMPLE_MIN_HEIGHT,
			scrollbarGutter: 32,
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledWidth).toBeCloseTo(782, 3);
		expect(actual.scaledHeight).toBeCloseTo(272, 3);
		expect(actual.naturalHeight).toBeGreaterThan(AUV3_SIMPLE_MIN_HEIGHT);
		expect(actual.naturalHeight).toBeLessThan(AUV3_RENDERER_NATURAL_HEIGHT);
	});

	it("fits full-height Logic Pro pane without scrolling or scrollbar gutter", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 508,
			deviceLandscapeAspectRatio: 1024 / 715,
			fitMode: "fit-width",
			dynamicMinHeight: AUV3_ADVANCED_TALL_HEIGHT,
			scrollbarGutter: 32,
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledWidth).toBeCloseTo(782, 3);
		expect(actual.scaledHeight).toBeCloseTo(508, 3);
		expect(actual.naturalHeight).toBeCloseTo(848, 0);
	});

	it("falls back to vertical scroll and reserves scrollbarGutter when shorter than dynamicMinHeight", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 272,
			deviceLandscapeAspectRatio: 1024 / 715,
			fitMode: "fit-width",
			dynamicMinHeight: AUV3_ADVANCED_MIN_HEIGHT,
			scrollbarGutter: 32,
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(true);
		expect(actual.naturalHeight).toBe(AUV3_ADVANCED_MIN_HEIGHT);
		expect(actual.scaledWidth).toBeCloseTo(750, 3);
		expect(actual.scaledHeight).toBeGreaterThan(272);
	});

	it("avoids an empty scrollbar gutter in the narrow transition band", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 378,
			deviceLandscapeAspectRatio: 1024 / 715,
			fitMode: "fit-width",
			dynamicMinHeight: AUV3_ADVANCED_MIN_HEIGHT,
			scrollbarGutter: 32,
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledHeight).toBeCloseTo(378, 3);
		expect(actual.scaledWidth).toBeLessThanOrEqual(782);
		expect(actual.offsetX).toBeGreaterThan(0);
	});
});

describe("computeAuv3AvailableVirtualHeight", () => {
	it("computes virtual height at full width for iPad Logic Pro pane sizes", () => {
		const ratio = 1024 / 715;
		expect(
			computeAuv3AvailableVirtualHeight({
				hostWidth: 782,
				hostHeight: 272,
				deviceLandscapeAspectRatio: ratio,
			}),
		).toBeCloseTo(454, 0);
		expect(
			computeAuv3AvailableVirtualHeight({
				hostWidth: 782,
				hostHeight: 384,
				deviceLandscapeAspectRatio: ratio,
			}),
		).toBeCloseTo(641, 0);
		expect(
			computeAuv3AvailableVirtualHeight({
				hostWidth: 782,
				hostHeight: 508,
				deviceLandscapeAspectRatio: ratio,
			}),
		).toBeCloseTo(848, 0);
	});
});

describe("resolveAuv3HostedLayoutPolicy", () => {
	it("hides visualizer and keyboard by default in Simple Compact tier", () => {
		const policy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 454,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});

		expect(policy).toEqual({
			tier: "compact",
			showVisualizer: false,
			showKeyboard: false,
			isTallEnoughForKeyboard: false,
			minContentHeight: AUV3_SIMPLE_MIN_HEIGHT,
		});
	});

	it("allows explicit keyboard override in Simple Compact tier", () => {
		const policy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 360,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: true,
		});

		expect(policy).toEqual({
			tier: "compact",
			showVisualizer: false,
			showKeyboard: true,
			isTallEnoughForKeyboard: false,
			minContentHeight: AUV3_SIMPLE_COMPACT_KEYBOARD_MIN_HEIGHT,
		});
	});

	it("shows visualizer by default in Simple Medium tier and swaps it for keyboard on override", () => {
		const defaultPolicy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 641,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(defaultPolicy).toEqual({
			tier: "medium",
			showVisualizer: true,
			showKeyboard: false,
			isTallEnoughForKeyboard: false,
			minContentHeight: AUV3_SIMPLE_MIN_HEIGHT,
		});

		const swappedPolicy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 641,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: true,
		});
		expect(swappedPolicy).toEqual({
			tier: "medium",
			showVisualizer: false,
			showKeyboard: true,
			isTallEnoughForKeyboard: false,
			minContentHeight: AUV3_SIMPLE_MIN_HEIGHT,
		});
	});

	it("shows visualizer and respects keyboardVisible in Simple Tall tier", () => {
		const shown = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 848,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(shown.tier).toBe("tall");
		expect(shown.showVisualizer).toBe(true);
		expect(shown.showKeyboard).toBe(true);
		expect(shown.isTallEnoughForKeyboard).toBe(true);

		const hidden = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 848,
			libraryModeOpen: false,
			keyboardVisible: false,
			keyboardOverride: null,
		});
		expect(hidden.showVisualizer).toBe(true);
		expect(hidden.showKeyboard).toBe(false);
	});

	it("raises minContentHeight when Preset Library is open in Compact Simple mode", () => {
		const policy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			availableVirtualHeight: 360,
			libraryModeOpen: true,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(policy.minContentHeight).toBe(AUV3_LIBRARY_MIN_HEIGHT);
	});

	it("hides keyboard by default in non-tall Advanced panes and shows it when tall enough", () => {
		const shortAdvanced = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "edit",
			availableVirtualHeight: 454,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(shortAdvanced).toEqual({
			tier: "compact",
			showVisualizer: true,
			showKeyboard: false,
			isTallEnoughForKeyboard: false,
			minContentHeight: AUV3_ADVANCED_MIN_HEIGHT,
		});

		const mediumAdvanced = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "edit",
			availableVirtualHeight: 656,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(mediumAdvanced.tier).toBe("medium");
		expect(mediumAdvanced.showKeyboard).toBe(false);
		expect(mediumAdvanced.minContentHeight).toBe(AUV3_ADVANCED_MIN_HEIGHT);

		const tallAdvanced = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "edit",
			availableVirtualHeight: 848,
			libraryModeOpen: false,
			keyboardVisible: true,
			keyboardOverride: null,
		});
		expect(tallAdvanced).toEqual({
			tier: "tall",
			showVisualizer: true,
			showKeyboard: true,
			isTallEnoughForKeyboard: true,
			minContentHeight: AUV3_ADVANCED_TALL_HEIGHT,
		});
	});
});
