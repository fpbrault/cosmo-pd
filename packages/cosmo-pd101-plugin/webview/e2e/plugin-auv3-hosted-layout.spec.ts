import { expect, type Page, test } from "@playwright/test";
import { waitForBridge } from "./helpers/pluginBridge";

const IPAD_11_ASPECT = 1194 / 834;
const IPAD_11_SCREEN_HEIGHT = 834;

async function setupHostedIpadPage(
	page: Page,
	{
		width,
		height,
		workspaceMode = "performance",
		keyboardVisible = true,
		simpleExpandedSection = "sound",
	}: {
		width: number;
		height: number;
		workspaceMode?: "performance" | "edit";
		keyboardVisible?: boolean;
		simpleExpandedSection?: "sound" | "envelope" | "effects";
	},
) {
	await page.setViewportSize({ width, height });
	await page.addInitScript(
		({ hostWidth, hostHeight, ratio, screenHeight, mode, keys, section }) => {
			const w = window as Window & {
				__czHostPlatform?: string;
				__czRuntimeMode?: string;
				__czAuv3FitMode?: string;
				__czHostSize?: {
					width: number;
					height: number;
					deviceLandscapeAspectRatio: number;
					deviceLandscapeHeight: number;
					fitMode: "fit-width";
				};
			};
			w.__czHostPlatform = "ios";
			w.__czRuntimeMode = "auv3-hosted";
			w.__czAuv3FitMode = "fit-width";
			w.__czHostSize = {
				width: hostWidth,
				height: hostHeight,
				deviceLandscapeAspectRatio: ratio,
				deviceLandscapeHeight: screenHeight,
				fitMode: "fit-width",
			};
			localStorage.setItem(
				"cosmo-pd101-ui-state",
				JSON.stringify({
					state: {
						workspaceMode: mode,
						keyboardVisible: keys,
						simpleExpandedSection: section,
					},
					version: 0,
				}),
			);
			sessionStorage.removeItem("cosmo-pd101.update.latestNotified");
		},
		{
			hostWidth: width,
			hostHeight: height,
			ratio: IPAD_11_ASPECT,
			screenHeight: IPAD_11_SCREEN_HEIGHT,
			mode: workspaceMode,
			keys: keyboardVisible,
			section: simpleExpandedSection,
		},
	);
	await page.goto("/", { waitUntil: "domcontentloaded" });
	await waitForBridge(page);
	await expect(page.getByText("COSMO").first()).toBeVisible({ timeout: 5000 });
}

async function resizeHostedIpadPane(page: Page, width: number, height: number) {
	await page.setViewportSize({ width, height });
	await page.evaluate(
		({ hostWidth, hostHeight, ratio, screenHeight }) => {
			const w = window as Window & {
				__czHostSize?: {
					width: number;
					height: number;
					deviceLandscapeAspectRatio: number;
					deviceLandscapeHeight: number;
					fitMode: "fit-width";
				};
			};
			w.__czHostSize = {
				width: hostWidth,
				height: hostHeight,
				deviceLandscapeAspectRatio: ratio,
				deviceLandscapeHeight: screenHeight,
				fitMode: "fit-width",
			};
			window.dispatchEvent(
				new CustomEvent("cz-host-size-changed", { detail: w.__czHostSize }),
			);
		},
		{
			hostWidth: width,
			hostHeight: height,
			ratio: IPAD_11_ASPECT,
			screenHeight: IPAD_11_SCREEN_HEIGHT,
		},
	);
}

test.describe("Hosted iPad AUv3 two-layout shrink-to-fit", () => {
	test("Simple mode stays compact without viz until full height and shrinks cleanly on ultra-short drawers", async ({
		page,
	}) => {
		// Short Logic drawer — Compact mode: no viz, no keyboard, no scroll
		await setupHostedIpadPage(page, {
			width: 782,
			height: 272,
			workspaceMode: "performance",
		});

		const hostedRoot = page.locator("[data-auv3-hosted]");
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "compact");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByRole("scrollbar")).toHaveCount(0);
		await expect(page.getByTestId("performance-visualizer")).toHaveCount(0);
		await expect(page.getByTestId("mini-keyboard-overlay")).toHaveCount(0);

		const controlsBox = await page
			.getByTestId("performance-controls")
			.boundingBox();
		expect(controlsBox).not.toBeNull();
		expect(
			(controlsBox?.y ?? 0) + (controlsBox?.height ?? 0),
		).toBeLessThanOrEqual(272);

		// Left-side icon tabs switch cleanly between Voice, Envelope, and Effects
		await expect(page.getByTestId("compact-section-tabs")).toBeVisible();
		await expect(page.getByTestId("simple-sound-panel")).toBeVisible();

		await page.getByTestId("compact-tab-envelope").click();
		await expect(page.getByTestId("simple-envelope-panel")).toBeVisible();

		await page.getByTestId("compact-tab-effects").click();
		await expect(page.getByRole("tabpanel", { name: "Effects" })).toBeVisible();

		await page.getByTestId("compact-tab-sound").click();
		await expect(page.getByTestId("simple-sound-panel")).toBeVisible();

		// Ultra-short drawer — shrinks cleanly to fit vertically with zero scroll
		await resizeHostedIpadPane(page, 782, 160);
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "compact");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		const ultraControls = await page
			.getByTestId("performance-controls")
			.boundingBox();
		expect(ultraControls).not.toBeNull();
		expect(
			(ultraControls?.y ?? 0) + (ultraControls?.height ?? 0),
		).toBeLessThanOrEqual(160);

		// Medium Logic drawer (384pt >= 45% of 834pt) — uses Full layout shrunk via fit-bounds
		await resizeHostedIpadPane(page, 782, 384);
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "full");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByTestId("performance-visualizer")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
		await expect(
			page.getByRole("button", { name: /Hide Keys/i }),
		).toBeVisible();

		// Full height (even without Logic browser sidebar: 1194x590) — Full layout with Viz + Keys
		await resizeHostedIpadPane(page, 1194, 590);
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "full");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByTestId("performance-visualizer")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
		await expect(
			page.getByRole("button", { name: /Hide Keys/i }),
		).toBeVisible();
	});

	test("Advanced mode shrinks cleanly without scroll in compact panes and preserves aspect ratio at full width", async ({
		page,
	}) => {
		// Full height WITHOUT Logic sidebar (1194x590) — keeps full layout + centered aspect ratio
		await setupHostedIpadPage(page, {
			width: 1194,
			height: 590,
			workspaceMode: "edit",
		});

		const hostedRoot = page.locator("[data-auv3-hosted]");
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "full");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByRole("scrollbar")).toHaveCount(0);
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();

		// Short Logic drawer (782x272) — automatically falls back to compact Simple (no keyboard/toggle)
		await resizeHostedIpadPane(page, 782, 272);
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "compact");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByRole("scrollbar")).toHaveCount(0);
		await expect(page.getByTestId("performance-view")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: /Show Keys|Hide Keys/i }),
		).toHaveCount(0);

		// Expanding back to Medium/Full automatically restores Advanced mode
		await resizeHostedIpadPane(page, 782, 384);
		await expect(hostedRoot).toHaveAttribute("data-auv3-mode", "full");
		await expect(page.getByTestId("performance-view")).toHaveCount(0);
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
	});

	test("compact popovers stay clamped inside short AUv3 viewports", async ({
		page,
	}) => {
		await setupHostedIpadPage(page, {
			width: 782,
			height: 272,
			workspaceMode: "performance",
		});

		// Open Global Settings popover from SynthInfoBar
		await page.getByRole("button", { name: /settings/i }).click();
		const dialog = page.getByRole("dialog");
		await expect(dialog).toBeVisible();
		const box = await dialog.boundingBox();
		expect(box).not.toBeNull();
		expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
		expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(272);
	});

	test("compact Preset Library renders Columns layout without variant switcher", async ({
		page,
	}) => {
		await setupHostedIpadPage(page, {
			width: 782,
			height: 272,
			workspaceMode: "performance",
		});

		await page
			.getByRole("button", { name: /preset library|browse|library/i })
			.first()
			.click();
		await expect(page.getByTestId("compact-library-topbar")).toBeVisible();
		await expect(page.getByTestId("compact-library-columns")).toBeVisible();
		await expect(
			page.getByTestId("compact-library-variant-switch"),
		).toHaveCount(0);
	});

	test("resizing compact drawer preserves the open Line 2 inline envelope editor", async ({
		page,
	}) => {
		await setupHostedIpadPage(page, {
			width: 782,
			height: 320,
			workspaceMode: "performance",
			simpleExpandedSection: "envelope",
		});

		await expect(page.getByTestId("simple-envelope-line-2-row")).toBeVisible();
		await page
			.getByTestId("simple-envelope-line-2-row")
			.getByRole("button", { name: /Edit Line 2 DCO envelope/i })
			.click();

		const inlineEditor = page.getByTestId("compact-inline-envelope-editor");
		await expect(inlineEditor).toBeVisible();
		await expect(inlineEditor).toContainText(/LINE 2 DCO/i);

		await resizeHostedIpadPane(page, 782, 200);
		await expect(inlineEditor).toBeVisible();
		await expect(inlineEditor).toContainText(/LINE 2 DCO/i);
	});

	test("interactive iPad AUv3 dev harness isolates plugin in an iframe matching exact drawer bounds", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1400, height: 900 });
		await page.addInitScript(() => {
			localStorage.setItem(
				"cosmo-pd101-ui-state",
				JSON.stringify({
					state: { workspaceMode: "performance", keyboardVisible: true },
					version: 0,
				}),
			);
			sessionStorage.removeItem("cosmo-pd101.update.latestNotified");
		});
		await page.goto("/?auv3Hosted=logic-ultra-short", {
			waitUntil: "domcontentloaded",
		});
		await expect(page.getByTestId("auv3-hosted-harness")).toBeVisible();
		await expect(page.getByTestId("auv3-harness-hud")).toContainText("compact");

		const iframeEl = page.getByTestId("auv3-hosted-iframe");
		await expect(iframeEl).toBeVisible();
		const iframeBox = await iframeEl.boundingBox();
		expect(iframeBox?.width).toBeCloseTo(782, 0);
		expect(iframeBox?.height).toBeCloseTo(170, 0);

		const frame = page.frameLocator('[data-testid="auv3-hosted-iframe"]');
		await expect(frame.getByText("COSMO").first()).toBeVisible({
			timeout: 5000,
		});
		await frame.getByRole("button", { name: /settings/i }).click();
		const dialog = frame.getByRole("dialog");
		await expect(dialog).toBeVisible();
		const dialogBox = await dialog.boundingBox();
		expect(dialogBox).not.toBeNull();
		expect(dialogBox?.y ?? 0).toBeGreaterThanOrEqual((iframeBox?.y ?? 0) - 1);
		expect((dialogBox?.y ?? 0) + (dialogBox?.height ?? 0)).toBeLessThanOrEqual(
			(iframeBox?.y ?? 0) + (iframeBox?.height ?? 0) + 1,
		);

		await page.getByRole("button", { name: "Logic Full", exact: true }).click();
		await expect(page.getByTestId("auv3-harness-hud")).toContainText("full");
		await expect(frame.getByTestId("performance-visualizer")).toBeVisible();
		await expect(frame.getByTestId("mini-keyboard-overlay")).toBeVisible();
	});
});
