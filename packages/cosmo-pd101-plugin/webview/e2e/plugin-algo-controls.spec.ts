import { expect, type Locator, type Page, test } from "@playwright/test";
import {
	setupPluginPage,
	waitForMessageMatching,
} from "./helpers/pluginBridge";

test.beforeEach(async ({ page }) => {
	await setupPluginPage(page);
});

test("keeps envelope step feedback at repeated knob limits", async ({
	page,
}) => {
	await page.getByRole("button", { name: /^env$/i }).first().click();
	await expect(
		page.getByRole("button", { name: "Envelope presets" }),
	).toHaveCSS("background-color", "rgb(24, 24, 24)");
	// The initial patch ends on step 1, whose level is locked to zero.
	await page.getByRole("button", { name: /^end$/i }).nth(2).click();
	for (const [name, field] of [
		["Rate", "RATE"],
		["Lvl", "LEVEL"],
	] as const) {
		const knob = page.getByRole("spinbutton", { name, exact: true }).first();
		for (const key of ["Home", "Home", "End", "End"]) {
			await knob.press(key);
			const digits = key === "Home" ? "000" : "099";
			await expect(
				page.getByRole("status").filter({ hasText: "STEP 01" }),
			).toContainText(`${field} ${digits}`);
		}
	}
});

test.describe("Algo controls plugin bridge", () => {
	const setLineAlgoToBend = async (page: Page, line: 1 | 2) => {
		const algoStateKey = line === 1 ? "warpAAlgo" : "warpBAlgo";
		await page.evaluate(
			({ targetLine }) => {
				window.__testSetAlgo?.(targetLine, "bend");
			},
			{ targetLine: line },
		);
		await expect
			.poll(() =>
				page.evaluate(({ stateKey }) => window.__testGetParam?.(stateKey), {
					stateKey: algoStateKey,
				}),
			)
			.toBe("bend");
	};

	const dragCurveKnobUp = async (page: Page, curveKnob: Locator) => {
		await curveKnob.focus();
		await curveKnob.press("Home");

		const box = await curveKnob.boundingBox();
		if (!box) throw new Error("Algo Curve knob not found in layout");

		const cx = box.x + box.width / 2;
		const cy = box.y + box.height / 2;
		await page.mouse.move(cx, cy);
		await page.mouse.down();
		await page.mouse.move(cx, cy - 120, { steps: 12 });
		await page.mouse.up();
	};

	test("Line 1 Algo A and Algo B knob edits should invoke setAlgoControls for bend controls", async ({
		page,
	}) => {
		await setLineAlgoToBend(page, 1);

		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());

		const curveKnobA = page
			.getByRole("spinbutton", { name: /^curve$/i })
			.first();
		await expect(curveKnobA).toBeVisible();
		await curveKnobA.press("ArrowUp");

		await waitForMessageMatching(
			page,
			(message) =>
				message.type === "invoke" &&
				message.method === "setAlgoControls" &&
				Array.isArray(message.args) &&
				message.args[0] === 1 &&
				message.args[1] === "a" &&
				Array.isArray(message.args[2]) &&
				message.args[2].some(
					(control: { id?: string; value?: number }) =>
						control.id === "bendCurve" && typeof control.value === "number",
				),
		);

		const blendSlider = page.getByRole("slider", { name: /^Blend$/i }).first();
		await expect(blendSlider).toBeVisible();
		const nextAlgoButtonB = page
			.getByRole("button", { name: /^next algorithm$/i })
			.nth(1);
		await expect(nextAlgoButtonB).toBeVisible();
		await nextAlgoButtonB.click({ force: true });

		await blendSlider.press("ArrowUp");
		await expect(page.getByRole("status").first()).toContainText(
			/\bBlend A \d+%/i,
		);

		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());

		const curveKnobB = page
			.getByRole("spinbutton", { name: /^curve$/i })
			.first();
		await expect(curveKnobB).toBeVisible();
		await curveKnobB.press("ArrowUp");

		await waitForMessageMatching(
			page,
			(message) =>
				message.type === "invoke" &&
				message.method === "setAlgoControls" &&
				Array.isArray(message.args) &&
				message.args[0] === 1 &&
				(message.args[1] === "a" || message.args[1] === "b") &&
				Array.isArray(message.args[2]) &&
				message.args[2].some(
					(control: { id?: string; value?: number }) =>
						control.id === "bendCurve" && typeof control.value === "number",
				),
		);
	});

	test("hovering an algo control knob should update the bottom info bar", async ({
		page,
	}) => {
		await setLineAlgoToBend(page, 1);

		const curveKnob = page
			.getByRole("spinbutton", { name: /^curve$/i })
			.first();
		await expect(curveKnob).toBeVisible();

		const hoverTarget = curveKnob.locator(
			"xpath=ancestor::*[@data-hover-info][1]",
		);
		await expect(hoverTarget).toHaveAttribute(
			"data-hover-info",
			/changes how aggressively the phase bends along the curve/i,
		);
		await curveKnob.hover();

		await expect(
			page.getByText(
				/changes how aggressively the phase bends along the curve/i,
			),
		).toBeVisible();
	});

	test("hovering an algorithm popover option should update the bottom info bar", async ({
		page,
	}) => {
		await page
			.getByRole("button", { name: /click to change/i })
			.first()
			.click();

		const option = page
			.getByTestId("algorithm-picker-grid")
			.first()
			.getByRole("button", { name: "Classic" });
		await expect(option).toBeVisible();

		const hoverInfo = await option.getAttribute("data-hover-info");
		expect(hoverInfo).toBeTruthy();
		await option.hover();

		await expect(
			page.getByText(hoverInfo ?? "", { exact: true }),
		).toBeVisible();
	});

	test("Line 1 algo control knob edits should invoke setAlgoControls with line 1", async ({
		page,
	}) => {
		await setLineAlgoToBend(page, 1);

		const curveKnob = page
			.getByRole("spinbutton", { name: /^curve$/i })
			.first();
		await expect(curveKnob).toBeVisible();
		await dragCurveKnobUp(page, curveKnob);
		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
		await dragCurveKnobUp(page, curveKnob);

		await waitForMessageMatching(
			page,
			(message) =>
				message.type === "invoke" &&
				message.method === "setAlgoControls" &&
				Array.isArray(message.args) &&
				message.args[0] === 1,
		);
	});

	test("Line 2 algo control knob edits should invoke setAlgoControls with line 2", async ({
		page,
	}) => {
		await page
			.getByRole("button", { name: /wave\s*form/i })
			.nth(1)
			.click();
		await setLineAlgoToBend(page, 2);

		const curveKnob = page
			.getByRole("spinbutton", { name: /^curve$/i })
			.first();
		await expect(curveKnob).toBeVisible();
		await dragCurveKnobUp(page, curveKnob);
		await page.evaluate(() => window.__MOCK_BRIDGE__?.clearMessages());
		await dragCurveKnobUp(page, curveKnob);

		await waitForMessageMatching(
			page,
			(message) =>
				message.type === "invoke" &&
				message.method === "setAlgoControls" &&
				Array.isArray(message.args) &&
				message.args[0] === 2,
		);
	});
});
