import { expect, test } from "@playwright/test";
import {
	setupPluginPage,
	waitForMessageMatching,
} from "./helpers/pluginBridge";

test.beforeEach(async ({ page }) => {
	await setupPluginPage(page);
});

test.describe("Mod matrix route management", () => {
	test("assign, adjust, and clear a route emits setModMatrix payloads", async ({
		page,
	}) => {
		await page.getByRole("button", { name: /^mod$/i }).click();
		const modMatrixPanel = page
			.getByText("Mod Matrix", { exact: true })
			.locator("xpath=ancestor::section[1]");
		await expect(modMatrixPanel).toBeVisible();
		await modMatrixPanel.getByRole("button", { name: /^matrix$/i }).click();

		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
		await modMatrixPanel
			.getByRole("button", { name: "Choose source for row 1" })
			.click();
		await modMatrixPanel
			.getByRole("button", { name: "LFO 1", exact: true })
			.click();
		await modMatrixPanel
			.getByRole("button", { name: "Choose destination for column 1" })
			.click();
		await modMatrixPanel.getByRole("button", { name: /^Global/ }).click();
		await modMatrixPanel
			.getByRole("button", { name: "Volume", exact: true })
			.click();
		const cell = modMatrixPanel.getByRole("button", {
			name: "LFO 1 to Volume modulation cell",
		});
		await expect(cell).toBeVisible();
		await cell.click();
		await waitForMessageMatching(page, (message) => {
			if (message.type !== "invoke" || message.method !== "setModMatrix") {
				return false;
			}
			if (!Array.isArray(message.args) || message.args.length < 1) {
				return false;
			}
			const payload = message.args[0] as {
				routes?: Array<{ source?: string }>;
			};
			return (
				Array.isArray(payload.routes) &&
				payload.routes.some((route) => route?.source === "lfo1")
			);
		});

		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
		const box = await cell.boundingBox();
		expect(box).not.toBeNull();
		if (!box) {
			return;
		}
		await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.75);
		await page.mouse.down();
		await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.25);
		await page.mouse.up();
		await waitForMessageMatching(page, (message) => {
			if (message.type !== "invoke" || message.method !== "setModMatrix") {
				return false;
			}
			if (!Array.isArray(message.args) || message.args.length < 1) {
				return false;
			}
			const payload = message.args[0] as {
				routes?: Array<{ amount?: number }>;
			};
			return (
				Array.isArray(payload.routes) &&
				payload.routes.some((route) => Math.abs(route?.amount ?? 0) > 0.1)
			);
		});

		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
		await cell.dblclick();
		await waitForMessageMatching(page, (message) => {
			if (message.type !== "invoke") {
				return false;
			}
			if (!Array.isArray(message.args) || message.args.length < 1) {
				return false;
			}
			if (message.method === "setModMatrix") {
				const payload = message.args[0] as { routes?: unknown[] };
				return Array.isArray(payload.routes) && payload.routes.length === 0;
			}
			if (message.method === "setParams") {
				const payload = message.args[0] as {
					modMatrix?: { routes?: unknown[] };
				};
				return (
					Array.isArray(payload.modMatrix?.routes) &&
					payload.modMatrix.routes.length === 0
				);
			}
			return false;
		});
	});
});

test("Routes and Matrix share the same modulation depth", async ({ page }) => {
	await page.getByRole("button", { name: /^mod$/i }).click();
	const panel = page
		.getByText("Mod Matrix", { exact: true })
		.locator("xpath=ancestor::section[1]");
	const add = panel.getByRole("button", { name: /add route/i });
	await add.click();
	await add.click();
	const depth = panel.getByRole("slider");
	await expect(panel.getByRole("checkbox")).toHaveCount(0);
	await expect(panel.getByRole("combobox")).toHaveCount(2);
	await depth.press("ArrowLeft");
	await expect(depth).toHaveValue("24");
	await panel.getByRole("button", { name: /^matrix$/i }).click();
	await expect(
		panel.getByRole("button", { name: "LFO 1 to Volume modulation cell" }),
	).toContainText("24%");
	await panel.getByRole("button", { name: /^routes$/i }).click();
	await expect(depth).toHaveCount(0);
	await panel.getByRole("button", { name: /LFO 1.*Volume/i }).click();
	await panel.getByRole("button", { name: "Remove route" }).click();
	await expect(depth).toHaveCount(0);
});

test("MOD fits the resized keyboard and keeps synced divisions on one line", async ({
	page,
}) => {
	await page.getByRole("button", { name: /^mod$/i }).click();
	const drawer = page.getByTestId("mod-console");
	await drawer.getByText(/^hz$/i).first().click();
	await drawer.getByRole("button", { name: "Legato", exact: true }).click();
	await expect(
		drawer.getByRole("button", { name: "Legato", exact: true }),
	).toHaveAttribute("aria-pressed", "true");
	await drawer.getByRole("button", { name: /^matrix$/i }).click();
	const division = drawer.getByText(/^1\/\d+[.T]?$/);
	await expect(division).toBeVisible();
	const markerGeometry = () =>
		drawer.locator("section svg circle[cx$='%']").evaluateAll((markers) =>
			markers.map((marker) => {
				const rect = marker.getBoundingClientRect();
				const graph = marker.closest("svg")?.getBoundingClientRect();
				if (!graph) throw new Error("Missing graph");
				return {
					round: Math.abs(rect.width - rect.height) < 0.1,
					x: Math.round(
						(1000 * (rect.left + rect.width / 2 - graph.left)) / graph.width,
					),
				};
			}),
		);
	const initial = await markerGeometry();
	expect(initial.length).toBeGreaterThanOrEqual(9);
	expect(initial.every((m) => m.round)).toBe(true);
	await expect(drawer.getByText(/manual .*bpm/i)).toHaveCount(0);
	const before = await drawer.boundingBox();
	if (!before) throw new Error("Missing MOD drawer");
	const x = before.x + before.width / 2;
	const y = before.y + before.height + 5;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y - 120, { steps: 8 });
	await page.mouse.up();
	await expect
		.poll(async () => (await drawer.boundingBox())?.height)
		.toBeLessThan(before.height - 10);
	await expect
		.poll(() =>
			drawer.evaluate((el) => [
				el.scrollWidth - el.clientWidth,
				el.scrollHeight - el.clientHeight,
			]),
		)
		.toEqual([0, 0]);
	const resized = await markerGeometry();
	expect(resized.every((m) => m.round)).toBe(true);
	expect(resized.slice(2, 8).map((m) => m.x)).toEqual(
		initial.slice(2, 8).map((m) => m.x),
	);
	await expect(division).toBeVisible();
});
