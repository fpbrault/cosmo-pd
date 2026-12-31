import { describe, expect, it } from "vitest";
import {
	AUV3_ADVANCED_COMPACT_HEIGHT,
	AUV3_COMPACT_LIBRARY_MIN_HEIGHT,
	AUV3_FALLBACK_ASPECT_RATIO,
	AUV3_RENDERER_NATURAL_HEIGHT,
	AUV3_SIMPLE_COMPACT_HEIGHT,
	computeAuv3AvailableVirtualHeight,
	computeAuv3HostFitLayout,
	isAuv3FullHeightHost,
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

	it("shrinks compact Simple canvas cleanly with centered side bars on ultra-short drawers", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 150,
			deviceLandscapeAspectRatio: 1194 / 834,
			fitMode: "fit-bounds",
			frameHeight: AUV3_SIMPLE_COMPACT_HEIGHT,
			verticalAlign: "top",
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledHeight).toBeCloseTo(150, 3);
		expect(actual.scaledWidth).toBeLessThan(782);
		expect(actual.offsetX).toBeGreaterThan(0);
		expect(actual.offsetY).toBe(0);
	});

	it("top-aligns compact Simple canvas in short Logic drawers at full width without clipping", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 272,
			deviceLandscapeAspectRatio: 1194 / 834,
			fitMode: "fit-bounds",
			frameHeight: AUV3_SIMPLE_COMPACT_HEIGHT,
			verticalAlign: "top",
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.naturalHeight).toBe(AUV3_SIMPLE_COMPACT_HEIGHT);
		expect(actual.scaledWidth).toBeCloseTo(782, 0);
		expect(actual.scaledHeight).toBeLessThanOrEqual(272);
		expect(actual.offsetX).toBe(0);
		expect(actual.offsetY).toBe(0);
	});

	it("keeps normal aspect ratio centered when full-height Logic has sidebar closed", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 1194,
			hostHeight: 590,
			deviceLandscapeAspectRatio: 1194 / 834,
			fitMode: "fit-bounds",
			frameHeight: AUV3_RENDERER_NATURAL_HEIGHT,
			verticalAlign: "center",
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledHeight).toBeCloseTo(590, 3);
		expect(actual.scaledWidth).toBeLessThan(1194);
		expect(actual.offsetX).toBeGreaterThan(0);
		expect(actual.offsetY).toBe(0);
	});

	it("shrinks compact Advanced canvas cleanly with zero scroll in short drawers", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 782,
			hostHeight: 272,
			deviceLandscapeAspectRatio: 1194 / 834,
			fitMode: "fit-bounds",
			frameHeight: AUV3_ADVANCED_COMPACT_HEIGHT,
			verticalAlign: "top",
		});

		const actual = requireLayout(layout);
		expect(actual.needsScroll).toBe(false);
		expect(actual.scaledHeight).toBeCloseTo(272, 3);
		expect(actual.scaledWidth).toBeLessThan(782);
		expect(actual.offsetX).toBeGreaterThan(0);
		expect(actual.offsetY).toBe(0);
	});

	it("fit-width uses offsetY 0 and reports needsScroll when taller than host", () => {
		const layout = computeAuv3HostFitLayout({
			hostWidth: 800,
			hostHeight: 300,
			deviceLandscapeAspectRatio: 4 / 3,
			fitMode: "fit-width",
		});

		const actual = requireLayout(layout);
		expect(actual.offsetY).toBe(0);
		expect(actual.needsScroll).toBe(true);
	});
});

describe("isAuv3FullHeightHost", () => {
	it("treats medium-to-full Logic panes as full and short/ultra-short as compact", () => {
		expect(isAuv3FullHeightHost(590, 834)).toBe(true);
		expect(isAuv3FullHeightHost(384, 834)).toBe(true);
		expect(isAuv3FullHeightHost(384, 715)).toBe(true);
		expect(isAuv3FullHeightHost(272, 834)).toBe(false);
		expect(isAuv3FullHeightHost(272, 715)).toBe(false);
		expect(isAuv3FullHeightHost(170, 834)).toBe(false);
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
	});
});

describe("resolveAuv3HostedLayoutPolicy", () => {
	it("forces compact Simple without visualizer, keyboard, toggle, or sidebar scope on short drawers and fills available height", () => {
		const cases = [
			{
				hostHeight: 170,
				availableVirtualHeight: 284,
				expectedHeight: AUV3_SIMPLE_COMPACT_HEIGHT,
			},
			{
				hostHeight: 272,
				availableVirtualHeight: 454,
				expectedHeight: 454,
			},
			{
				hostHeight: 310,
				availableVirtualHeight: 339,
				expectedHeight: AUV3_SIMPLE_COMPACT_HEIGHT,
			},
		];

		for (const {
			hostHeight,
			availableVirtualHeight,
			expectedHeight,
		} of cases) {
			const policy = resolveAuv3HostedLayoutPolicy({
				workspaceMode: "performance",
				hostHeight,
				deviceLandscapeHeight: 834,
				availableVirtualHeight,
				libraryModeOpen: false,
				keyboardVisible: true,
			});

			expect(policy).toEqual({
				mode: "compact",
				forceSimpleMode: true,
				showVisualizer: false,
				showKeyboard: false,
				showKeyboardToggle: false,
				hideSidebarScope: true,
				isFullLayout: false,
				compactLibrary: true,
				targetNaturalHeight: expectedHeight,
				verticalAlign: "top",
			});
		}
	});

	it("expands compact frame height for the Preset Library when open", () => {
		const policy = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "performance",
			hostHeight: 310,
			deviceLandscapeHeight: 834,
			availableVirtualHeight: 520,
			libraryModeOpen: true,
			keyboardVisible: true,
		});

		expect(policy.compactLibrary).toBe(true);
		expect(policy.targetNaturalHeight).toBeGreaterThanOrEqual(
			AUV3_COMPACT_LIBRARY_MIN_HEIGHT,
		);
	});

	it("uses Full layout with Viz, keyboard toggle, and sidebar scope from Medium to Full heights", () => {
		for (const hostHeight of [384, 450, 590]) {
			const policy = resolveAuv3HostedLayoutPolicy({
				workspaceMode: "performance",
				hostHeight,
				deviceLandscapeHeight: 834,
				availableVirtualHeight: 656,
				libraryModeOpen: false,
				keyboardVisible: true,
			});

			expect(policy).toEqual({
				mode: "full",
				forceSimpleMode: false,
				showVisualizer: true,
				showKeyboard: true,
				showKeyboardToggle: true,
				hideSidebarScope: false,
				isFullLayout: true,
				compactLibrary: false,
				targetNaturalHeight: AUV3_RENDERER_NATURAL_HEIGHT,
				verticalAlign: "center",
			});
		}
	});

	it("forces Simple mode in Compact heights even when Advanced mode is active", () => {
		const compactFromAdvanced = resolveAuv3HostedLayoutPolicy({
			workspaceMode: "edit",
			hostHeight: 272,
			deviceLandscapeHeight: 834,
			availableVirtualHeight: 454,
			libraryModeOpen: false,
			keyboardVisible: true,
		});
		expect(compactFromAdvanced).toEqual({
			mode: "compact",
			forceSimpleMode: true,
			showVisualizer: false,
			showKeyboard: false,
			showKeyboardToggle: false,
			hideSidebarScope: true,
			isFullLayout: false,
			compactLibrary: true,
			targetNaturalHeight: 454,
			verticalAlign: "top",
		});
	});
});
