import { expect, type Page, test } from "@playwright/test";
import { waitForBridge } from "./helpers/pluginBridge";

const IPAD_11_ASPECT = 1024 / 715;

async function setupHostedIpadPage(
	page: Page,
	{
		width,
		height,
		workspaceMode = "performance",
		keyboardVisible = true,
	}: {
		width: number;
		height: number;
		workspaceMode?: "performance" | "edit";
		keyboardVisible?: boolean;
	},
) {
	await page.setViewportSize({ width, height });
	await page.addInitScript(
		({ hostWidth, hostHeight, ratio, mode, keys }) => {
			const w = window as Window & {
				__czHostPlatform?: string;
				__czRuntimeMode?: string;
				__czAuv3FitMode?: string;
				__czHostSize?: {
					width: number;
					height: number;
					deviceLandscapeAspectRatio: number;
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
				fitMode: "fit-width",
			};
			localStorage.setItem(
				"cosmo-pd101-ui-state",
				JSON.stringify({
					state: {
						workspaceMode: mode,
						keyboardVisible: keys,
						simpleExpandedSection: "effects",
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
			mode: workspaceMode,
			keys: keyboardVisible,
		},
	);
	await page.goto("/", { waitUntil: "domcontentloaded" });
	await waitForBridge(page);
	await expect(page.getByText("COSMO").first()).toBeVisible({ timeout: 5000 });
}

async function resizeHostedIpadPane(page: Page, width: number, height: number) {
	await page.setViewportSize({ width, height });
	await page.evaluate(
		({ hostWidth, hostHeight, ratio }) => {
			const w = window as Window & {
				__czHostSize?: {
					width: number;
					height: number;
					deviceLandscapeAspectRatio: number;
					fitMode: "fit-width";
				};
			};
			w.__czHostSize = {
				width: hostWidth,
				height: hostHeight,
				deviceLandscapeAspectRatio: ratio,
				fitMode: "fit-width",
			};
			window.dispatchEvent(
				new CustomEvent("cz-host-size-changed", { detail: w.__czHostSize }),
			);
		},
		{ hostWidth: width, hostHeight: height, ratio: IPAD_11_ASPECT },
	);
}

test.describe("Hosted iPad AUv3 dynamic height layout", () => {
	test("Simple mode adapts across short, medium (with keyboard swap), and full Logic panes", async ({
		page,
	}) => {
		// Short drawer (~454 virtual px) — Compact tier: Controls only, no viz, no keyboard, no scroll
		await setupHostedIpadPage(page, {
			width: 782,
			height: 272,
			workspaceMode: "performance",
		});

		const hostedRoot = page.locator("[data-auv3-hosted]");
		await expect(hostedRoot).toHaveAttribute("data-auv3-tier", "compact");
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

		const showKeysBtn = page.getByRole("button", { name: /Show Keys/i });
		await expect(showKeysBtn).toBeVisible();
		const showKeysBox = await showKeysBtn.boundingBox();
		expect(showKeysBox).not.toBeNull();
		expect(
			(showKeysBox?.y ?? 0) + (showKeysBox?.height ?? 0),
		).toBeLessThanOrEqual(272);

		// Medium drawer (~641 virtual px) — Viz + Controls by default, no keyboard, no scroll
		await resizeHostedIpadPane(page, 782, 384);
		await expect(hostedRoot).toHaveAttribute("data-auv3-tier", "medium");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByTestId("performance-visualizer")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toHaveCount(0);

		// Tapping Piano button in Medium swaps Visualizer out for Keyboard without scrolling
		await page.getByRole("button", { name: /Show Keys/i }).click();
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByTestId("performance-visualizer")).toHaveCount(0);
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
		const swappedKeysBox = await page
			.getByTestId("mini-keyboard-overlay")
			.boundingBox();
		expect(swappedKeysBox).not.toBeNull();
		expect(
			(swappedKeysBox?.y ?? 0) + (swappedKeysBox?.height ?? 0),
		).toBeLessThanOrEqual(384);

		// Tapping Piano again swaps back to Visualizer
		await page.getByRole("button", { name: /Hide Keys/i }).click();
		await expect(page.getByTestId("performance-visualizer")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toHaveCount(0);

		// Full pane (~848 virtual px) — Tall tier: Viz + Controls + Keyboard all fit without scroll
		await resizeHostedIpadPane(page, 782, 508);
		await expect(hostedRoot).toHaveAttribute("data-auv3-tier", "tall");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByRole("scrollbar")).toHaveCount(0);
		await expect(page.getByTestId("performance-visualizer")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
	});

	test("Advanced mode fits full-height Logic pane without scroll and scrolls cleanly in short pane", async ({
		page,
	}) => {
		// Full pane (~848 virtual px): fits with keyboard and no scrollbar
		await setupHostedIpadPage(page, {
			width: 782,
			height: 508,
			workspaceMode: "edit",
		});

		const hostedRoot = page.locator("[data-auv3-hosted]");
		await expect(hostedRoot).toHaveAttribute("data-auv3-tier", "tall");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "false");
		await expect(page.getByRole("scrollbar")).toHaveCount(0);
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();

		// Short drawer (~454 virtual px): hides keyboard by default and enables scrollbar
		await resizeHostedIpadPane(page, 782, 272);
		await expect(hostedRoot).toHaveAttribute("data-auv3-tier", "compact");
		await expect(hostedRoot).toHaveAttribute("data-auv3-scroll", "true");
		await expect(page.getByRole("scrollbar")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toHaveCount(0);
	});
});
