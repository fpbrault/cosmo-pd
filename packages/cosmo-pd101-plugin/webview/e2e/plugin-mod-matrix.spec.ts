import { expect, type Page, test } from "@playwright/test";
import {
	setupPluginPage,
	waitForMessageMatching,
} from "./helpers/pluginBridge";

test.beforeEach(async ({ page }) => {
	await setupPluginPage(page);
});

async function expectAddRouteForDestination(
	page: Page,
	options: {
		controlName: RegExp;
		dialogName: RegExp;
		expectedDestination: string;
		beforeAdd?: () => Promise<void>;
	},
): Promise<void> {
	await page.getByRole("button", { name: /^mod$/i }).click();

	await expect(page.getByRole("button", { name: /^mod\+$/i })).toHaveCount(0);
	await page.getByRole("button", { name: /^main$/i }).click();
	await options.beforeAdd?.();
	await page
		.getByRole("spinbutton", { name: options.controlName })
		.first()
		.click();
	await expect(
		page.getByRole("dialog", { name: options.dialogName }),
	).toHaveCount(0);
	await page.getByRole("button", { name: /^mod$/i }).click();
	const drawer = page.getByTestId("mod-console");
	const add = drawer.getByRole("button", { name: /add route/i });
	await add.click();
	await drawer
		.getByRole("combobox", { name: "Destination", exact: true })
		.selectOption(options.expectedDestination);
	await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
	await add.click();
	await waitForMessageMatching(page, (message) => {
		if (message.type !== "invoke" || message.method !== "setModMatrix") {
			return false;
		}
		if (!Array.isArray(message.args) || message.args.length < 1) {
			return false;
		}
		const payload = message.args[0];
		if (payload === null || typeof payload !== "object") {
			return false;
		}
		const routes = (payload as { routes?: unknown[] }).routes;
		if (!Array.isArray(routes) || routes.length < 1) {
			return false;
		}
		const firstRoute = routes[0];
		if (firstRoute === null || typeof firstRoute !== "object") {
			return false;
		}
		const route = firstRoute as {
			source?: unknown;
			destination?: unknown;
			enabled?: unknown;
		};
		return (
			route.source === "lfo1" &&
			route.destination === options.expectedDestination &&
			route.enabled === true
		);
	});
}

test.describe("Mod matrix plugin bridge", () => {
	test("adding a mod route should invoke setModMatrix", async ({ page }) => {
		await expectAddRouteForDestination(page, {
			controlName: /^master volume$/i,
			dialogName: /modulation for master volume/i,
			expectedDestination: "volume",
		});
	});

	test("routing through Routes to an algo control should target the canonical line 1 algo control", async ({
		page,
	}) => {
		await expectAddRouteForDestination(page, {
			controlName: /^curve$/i,
			dialogName: /modulation for curve/i,
			expectedDestination: "line1AlgoControl1",
			beforeAdd: async () => {
				const algoPicker = page
					.getByRole("button", { name: /algorithm \d+:/i })
					.first();
				await expect(algoPicker).toBeVisible();
				await algoPicker.click();

				const bendAlgoButton = page
					.getByRole("button", { name: /^bend$/i })
					.first();
				await expect(bendAlgoButton).toBeVisible();
				await bendAlgoButton.click();
			},
		});
	});

	test("routing through Routes to a main line parameter should target line 1 DCW", async ({
		page,
	}) => {
		await expectAddRouteForDestination(page, {
			controlName: /^dcw$/i,
			dialogName: /modulation for dcw/i,
			expectedDestination: "line1DcwBase",
		});
	});

	test("routing through Routes to an FX param should target the FX modulation destination", async ({
		page,
	}) => {
		await expectAddRouteForDestination(page, {
			controlName: /mix/i,
			dialogName: /modulation for .*mix/i,
			expectedDestination: "fx1.chorusMix",
			beforeAdd: async () => {
				await page.evaluate(() => {
					window.__testSetParam?.("fxSlots", [
						{
							type: "chorus",
							params: { enabled: true, rate: 1, depth: 0.5, mix: 0.5 },
						},
						{ type: "empty" },
						{ type: "empty" },
						{ type: "empty" },
						{ type: "empty" },
						{ type: "empty" },
					]);
				});
				await page.getByRole("button", { name: /^fx$/i }).click();
			},
		});
	});
});

test("a route follows the second delay after dragging it past the first", async ({
	page,
}) => {
	const button = (name: string) =>
		page.getByRole("button", { name, exact: true });
	await button("FX").click();
	for (const i of [1, 3]) {
		await button(`Add effect in slot ${i}`).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Delay", exact: true })
			.click();
	}
	await button("MOD").click();
	const drawer = page.getByTestId("mod-console");
	const add = drawer.getByRole("button", { name: /add route/i });
	await add.click();
	const picker = drawer.getByRole("combobox", {
		name: "Destination",
		exact: true,
	});
	await expect(picker.locator('option[value$=".delayMix"]')).toHaveCount(2);
	await expect(picker.locator('option[value$=".chorusMix"]')).toHaveCount(0);
	await picker.selectOption({ label: "03 Delay · Mix" });
	const id = await picker.inputValue();
	await add.click();
	await button("FX").click();
	const slot = (i: number) => page.locator(`[data-fx-slot="${i}"]`);
	const grip = slot(2).getByRole("button", { name: "Move Delay" });
	await grip.hover({ trial: true });
	const start = await grip.boundingBox(),
		end = await slot(0).boundingBox();
	if (!start || !end) throw Error("Missing delay");
	await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
	await page.mouse.down();
	await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, {
		steps: 8,
	});
	await page.mouse.up();
	await expect(
		slot(2).getByRole("button", { name: "Add effect in slot 3" }),
	).toBeVisible();
	await expect(page.getByTestId("fx-drag-preview")).toHaveCount(0);
	await button("MOD").hover({ trial: true });
	await button("MOD").click();
	await expect(picker).toHaveCount(0);
	await drawer.getByRole("button", { name: /LFO 1.*01 Delay · Mix/i }).click();
	await expect(picker).toHaveValue(id);
	await expect(picker.locator("option:checked")).toHaveText("01 Delay · Mix");
});
