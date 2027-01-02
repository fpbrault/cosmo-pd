import { expect, test } from "@playwright/test";
import { setupPluginPage, waitForBridge } from "./helpers/pluginBridge";

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 980 });
	await setupPluginPage(page, { keyboard: true });
});

test.describe("Plugin shell visual smoke", () => {
	test("captures plugin shell at 1152x864", async ({ page }, testInfo) => {
		await page.setViewportSize({ width: 1152, height: 864 });
		await expect(page.getByTestId("test-harness")).toBeVisible();
		await page.screenshot({
			path: testInfo.outputPath("plugin-shell-1152x864.png"),
			fullPage: true,
		});
	});

	test("captures the current plugin shell", async ({ page }, testInfo) => {
		await expect(page.getByTestId("test-harness")).toBeVisible();
		const fxButton = page.getByRole("button", { name: "FX", exact: true });
		await fxButton.click();
		await expect(fxButton).toHaveAttribute("aria-pressed", "true");
		await page.screenshot({
			path: testInfo.outputPath("plugin-shell.png"),
			fullPage: true,
		});
	});

	test("captures the mini keyboard overlay", async ({ page }, testInfo) => {
		await expect(page.getByTestId("test-harness")).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
		await page.getByRole("button", { name: /Hide Keys/i }).click();
		await page.getByRole("button", { name: /Show Keys/i }).click();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();
		await page.screenshot({
			path: testInfo.outputPath("plugin-shell-mini-keyboard.png"),
			fullPage: true,
		});
	});

	test("caps the advanced single cycle scope height when hiding the keyboard", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1152, height: 864 });
		await expect(page.getByTestId("test-harness")).toBeVisible();
		const singleCycleCard = page.getByTestId("single-cycle-card");
		await expect(singleCycleCard).toBeVisible();
		await expect(page.getByTestId("mini-keyboard-overlay")).toBeVisible();

		await page.getByRole("button", { name: /Hide Keys/i }).click();
		await expect(page.getByTestId("mini-keyboard-overlay")).not.toBeVisible();

		const metrics = await singleCycleCard.evaluate((el) => {
			const rect = el.getBoundingClientRect();
			const maxHeight = Number.parseFloat(getComputedStyle(el).maxHeight);
			return {
				width: rect.width,
				height: rect.height,
				maxHeight,
			};
		});

		expect(metrics.maxHeight).toBe(240);
		expect(metrics.height).toBeLessThan(metrics.width);
	});

	test("keeps the scope free of scaling and trigger controls", async ({
		page,
	}) => {
		await expect(page.getByText("Cycles", { exact: true })).toHaveCount(0);
		await expect(page.getByText("Zoom", { exact: true })).toHaveCount(0);
		await expect(page.getByText("Trig", { exact: true })).toHaveCount(0);
	});

	test("keeps scope delivery active when switching between main, fx and mod", async ({
		page,
	}) => {
		const mainButton = page.getByRole("button", { name: "Main", exact: true });
		const fxButton = page.getByRole("button", { name: "FX", exact: true });
		const modButton = page.getByRole("button", { name: "MOD", exact: true });

		await expect(mainButton).toHaveAttribute("aria-pressed", "true");
		await expect
			.poll(() => page.evaluate(() => typeof window.__czOnScope))
			.toBe("function");

		await fxButton.click();
		await expect(fxButton).toHaveAttribute("aria-pressed", "true");
		await expect
			.poll(() => page.evaluate(() => typeof window.__czOnScope))
			.toBe("function");

		await modButton.click();
		await expect(modButton).toHaveAttribute("aria-pressed", "true");
		await expect
			.poll(() => page.evaluate(() => typeof window.__czOnScope))
			.toBe("function");

		await mainButton.click();
		await expect(mainButton).toHaveAttribute("aria-pressed", "true");
		await expect
			.poll(() => page.evaluate(() => typeof window.__czOnScope))
			.toBe("function");
	});

	test("persists synth shell UI state across reloads", async ({ page }) => {
		await expect(page.getByTestId("test-harness")).toBeVisible();

		const line2EnvButton = page.getByRole("button", { name: "ENV" }).nth(1);
		await line2EnvButton.click();
		await expect(line2EnvButton).toHaveAttribute("aria-pressed", "true");

		await page.getByRole("button", { name: /Hide Keys/i }).click();
		await expect(page.getByTestId("mini-keyboard-overlay")).not.toBeVisible();

		const fxButton = page.getByRole("button", { name: "FX", exact: true });
		await fxButton.click();
		await expect(fxButton).toHaveAttribute("aria-pressed", "true");

		await page.reload({ waitUntil: "domcontentloaded" });
		await waitForBridge(page);

		await expect(fxButton).toHaveAttribute("aria-pressed", "true");
		await expect(line2EnvButton).toHaveAttribute("aria-pressed", "true");
		await expect(page.getByTestId("mini-keyboard-overlay")).not.toBeVisible();
		await expect(
			page.getByRole("button", { name: /Show Keys/i }),
		).toBeVisible();

		await page.getByRole("button", { name: "Main", exact: true }).click();
		await expect(line2EnvButton).toHaveAttribute("aria-pressed", "true");
	});
});

test("steps the mini keyboard range and width with the CZ buttons", async ({
	page,
}, testInfo) => {
	const keyboard = page.getByTestId("mini-keyboard-overlay");
	const button = (name: string) =>
		keyboard.getByRole("button", { name, exact: true });
	const notes = keyboard.locator("[data-mini-note]");
	await expect(keyboard).toBeVisible();
	const toggle = button("Octave controls");
	await expect(toggle).toHaveAttribute("aria-expanded", "false");
	await expect(button("Increase Range")).toBeHidden();
	await keyboard.screenshot({ path: testInfo.outputPath("keyboard.png") });
	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-expanded", "true");
	for (const direction of ["Decrease", "Increase"]) {
		for (const label of ["Range", "Octaves"]) {
			const control = button(`${direction} ${label}`);
			for (let i = 0; i < 4 && (await control.isEnabled()); i++)
				await control.click();
			await expect(control).toBeDisabled();
		}
		const low = direction === "Decrease";
		await expect(notes).toHaveCount(low ? 12 : 60);
		await expect(notes.first()).toHaveAttribute(
			"data-mini-note",
			low ? "12" : "60",
		);
	}

	const keyWidth = await notes
		.first()
		.evaluate((key) => key.getBoundingClientRect().width);
	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-expanded", "false");
	await expect(button("Increase Range")).toBeHidden();
	await expect(notes).toHaveCount(60);
	await expect
		.poll(() =>
			notes.first().evaluate((key) => key.getBoundingClientRect().width),
		)
		.toBeGreaterThan(keyWidth);
	await toggle.press("Enter");
	await expect(toggle).toHaveAttribute("aria-expanded", "true");
	await expect(button("Increase Range")).toBeDisabled();
	await expect(button("Increase Octaves")).toBeDisabled();
	await page.getByRole("button", { name: /Hide Keys/i }).click();
	await page.getByRole("button", { name: /Show Keys/i }).click();
	await expect(notes).toHaveCount(60);
	await expect(notes.first()).toHaveAttribute("data-mini-note", "60");
});
