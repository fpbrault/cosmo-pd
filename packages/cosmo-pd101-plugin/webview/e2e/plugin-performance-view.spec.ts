import { expect, test } from "@playwright/test";
import { setupPluginPage, waitForBridge } from "./helpers/pluginBridge";

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1368, height: 912 });
	await setupPluginPage(page, { keyboard: true });
});

test.describe("Simple workspace", () => {
	test("shows the complete simplified performance surface", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await expect(page.getByTestId("performance-view")).toBeVisible();
		const controls = page.getByTestId("performance-controls");
		await expect(controls).toBeVisible();
		const controlsBox = await controls.boundingBox();
		expect(controlsBox?.height).toBeGreaterThanOrEqual(187);
		expect(controlsBox?.height).toBeLessThanOrEqual(197);
		await expect(page.getByText("Macros", { exact: true })).toBeVisible();
		await expect(page.getByTestId("simple-sound-panel")).toBeVisible();
		await expect(page.getByTestId("simple-line-1-section")).toBeVisible();
		await expect(page.getByTestId("simple-line-2-section")).toBeVisible();
		const lineEditor = page.locator(
			'[data-testid="simple-line-editor"][data-line-index="1"]',
		);
		await expect(lineEditor).toBeVisible();
		await expect(
			page.locator('[data-testid="simple-line-editor"][data-line-index="2"]'),
		).toBeVisible();
		await expect(
			lineEditor.getByTestId("simple-algorithm-slot-a"),
		).toBeVisible();
		await expect(
			lineEditor.getByTestId("simple-algorithm-slot-b"),
		).toBeVisible();
		await expect(page.getByTestId("simple-line-select-section")).toBeVisible();
		await expect(page.getByTestId("simple-modulation-section")).toBeVisible();
		await expect(page.getByTestId("simple-voice-section")).toBeVisible();
		await expect(page.getByTestId("simple-detune-section")).toBeVisible();
		await expect(page.getByTestId("simple-voice-rack")).toBeVisible();
		await expect(page.getByText("VOICE", { exact: true })).toBeVisible();
		await expect(page.getByTestId("simple-envelope-dco")).toHaveCount(0);
		await expect(lineEditor.getByText("Volume", { exact: true })).toBeVisible();
		await expect(lineEditor.getByText("DCW", { exact: true })).toBeVisible();
		await expect(lineEditor.getByText("Oct", { exact: true })).toBeVisible();
		// Algo B starts as NONE in the simplified surface, so its Blend knob is
		// intentionally omitted until a secondary algorithm is selected.
		await expect(lineEditor.getByRole("slider", { name: "Blend" })).toHaveCount(
			0,
		);
		await expect(
			lineEditor.getByRole("button", {
				name: "Edit line 1 algorithm A",
				exact: true,
			}),
		).toHaveCount(1);
		await expect(
			lineEditor.getByRole("button", {
				name: "Edit line 1 algorithm B",
				exact: true,
			}),
		).toHaveCount(1);
		await expect(
			lineEditor.getByRole("button", {
				name: "Edit line 1 algorithm A controls",
				exact: true,
			}),
		).toHaveCount(1);
		await lineEditor
			.getByRole("button", {
				name: "Edit line 1 algorithm A controls",
				exact: true,
			})
			.click();
		await expect(
			page.getByRole("dialog", {
				name: "Edit line 1 algorithm A controls",
			}),
		).toBeVisible();
		await page.keyboard.press("Escape");
		await lineEditor
			.getByRole("button", {
				name: "Edit line 1 algorithm A",
				exact: true,
			})
			.click();
		await expect(
			page.getByRole("dialog", { name: "Edit line 1 algorithm A" }),
		).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(page.getByTestId("simple-envelope-summary")).toBeVisible();
		await expect(page.getByTestId("simple-effects-summary")).toBeVisible();
		await page.getByRole("button", { name: "Expand Envelope section" }).click();
		await expect(page.getByTestId("simple-envelope-panel")).toBeVisible();
		await expect(page.getByTestId("simple-envelope-dco")).toBeVisible();
		await expect(page.getByTestId("simple-envelope-dcw")).toBeVisible();
		await expect(page.getByTestId("simple-envelope-dca")).toBeVisible();
		await page.getByTestId("simple-envelope-dcw").locator("canvas").click();
		const envelopeEditor = page.getByRole("dialog", {
			name: "Edit Line 1 DCW envelope",
		});
		await expect(envelopeEditor).toBeVisible();
		await expect(
			envelopeEditor.getByText("Line 1 DCW", { exact: true }),
		).toBeVisible();
		await expect(
			envelopeEditor.getByRole("button", { name: /presets|copy|paste|^end$/i }),
		).toHaveCount(0);
		await expect(
			envelopeEditor.getByText("Key Follow", { exact: true }),
		).toBeVisible();
		await expect(
			envelopeEditor.getByRole("checkbox", { name: "Loop" }),
		).toBeAttached();
		const addStep = envelopeEditor.getByRole("button", { name: "Add step" });
		const removeStep = envelopeEditor.getByRole("button", {
			name: "Remove last step",
		});
		const groups = envelopeEditor.getByRole("group");
		const initial = await groups.count();
		const pair = groups.first().getByRole("spinbutton");
		if (initial > 1) {
			const positions = await pair.evaluateAll((knobs) =>
				knobs.map((knob) => ({
					x: knob.getBoundingClientRect().x,
					y: knob.getBoundingClientRect().y,
				})),
			);
			expect(positions).toHaveLength(2);
			expect(positions[0].y).toBe(positions[1].y);
			expect(positions[0].x).toBeLessThan(positions[1].x);
		}
		// The locked endpoint must share the Rate label and value baselines.
		const lastStep = groups.last();
		const locked = lastStep.getByTitle("Final level is fixed at zero");
		const rateLabel = lastStep.getByText("Rate", { exact: true });
		await expect(locked).toBeVisible();
		const labelTop = await locked.evaluate(
			(el) => el.lastElementChild?.getBoundingClientRect().top,
		);
		const valueTop = await locked
			.getByText("00", { exact: true })
			.evaluate((el) => el.getBoundingClientRect().top);
		expect(labelTop).toBe(
			await rateLabel.evaluate(
				(el) => el.parentElement?.getBoundingClientRect().top,
			),
		);
		expect(valueTop).toBe(
			await rateLabel.evaluate(
				(el) => el.nextElementSibling?.getBoundingClientRect().top,
			),
		);
		const height = (await envelopeEditor.locator("canvas").boundingBox())
			?.height;
		if (initial < 8) await addStep.click();
		else await removeStep.click();
		await expect(groups).toHaveCount(initial < 8 ? initial + 1 : 7);
		expect((await envelopeEditor.locator("canvas").boundingBox())?.height).toBe(
			height,
		);
		await page.getByText("Macros", { exact: true }).click();
		await expect(envelopeEditor).toBeVisible();
		await page
			.getByRole("button", { name: "Edit Line 1 DCA envelope" })
			.click();
		await expect(envelopeEditor).toBeHidden();
		const dcaEnvelopeEditor = page.getByRole("dialog", {
			name: "Edit Line 1 DCA envelope",
		});
		await expect(dcaEnvelopeEditor).toBeVisible();

		await page.getByRole("button", { name: /DCO envelope preset:/i }).click();
		await expect(dcaEnvelopeEditor).toBeHidden();
		const dcoPresetList = page.getByRole("listbox", {
			name: "DCO envelope presets",
		});
		await expect(dcoPresetList).toBeVisible();
		const options = dcoPresetList.getByRole("option");
		await expect(options.first().locator("canvas")).toBeVisible();
		const tiles = await options.evaluateAll((items) =>
			items.map((el) => el.getBoundingClientRect().toJSON()),
		);
		const bounds = await dcoPresetList.boundingBox();
		expect(tiles.length).toBeGreaterThanOrEqual(9);
		expect(tiles[0].top).toBe(tiles[1].top);
		expect(tiles[1].left).toBeGreaterThan(tiles[0].left);
		expect(
			tiles.every(
				(tile) =>
					bounds &&
					tile.top >= bounds.y &&
					tile.bottom <= bounds.y + bounds.height,
			),
		).toBe(true);
		await page.keyboard.press("Escape");

		const soundSummaryBox = await page
			.getByTestId("simple-sound-summary")
			.boundingBox();
		const collapsedAlgorithmCards = page
			.getByTestId("simple-sound-summary")
			.locator("fieldset");
		expect(await collapsedAlgorithmCards.count()).toBe(2);
		const line1CardBox = await collapsedAlgorithmCards.nth(0).boundingBox();
		const line2CardBox = await collapsedAlgorithmCards.nth(1).boundingBox();
		if (!line1CardBox || !line2CardBox) {
			throw new Error("Collapsed Voice algorithm cards must be measurable");
		}
		expect(line2CardBox.y).toBeGreaterThanOrEqual(
			line1CardBox.y + line1CardBox.height,
		);
		const effectsSummaryBox = await page
			.getByTestId("simple-effects-summary")
			.boundingBox();
		expect(soundSummaryBox?.height).toBe(effectsSummaryBox?.height);
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		await expect(
			page.getByTestId("simple-envelope-summary").locator("canvas"),
		).toHaveCount(3);
		await expect(
			page.getByTestId("performance-fx-slots").locator(":scope > *"),
		).toHaveCount(6);
		const keyboard = page.getByTestId("mini-keyboard-overlay");
		const resizeHandle = page.getByTestId("simple-keyboard-resize");
		const before = await keyboard.boundingBox();
		await page.mouse.move(0, 0);
		await expect(resizeHandle).toHaveCSS(
			"background-color",
			"rgb(133, 137, 144)",
		);
		const handleBox = await resizeHandle.boundingBox();
		expect(before).not.toBeNull();
		expect(handleBox).not.toBeNull();
		if (before && handleBox) {
			await page.mouse.move(
				handleBox.x + handleBox.width / 2,
				handleBox.y + handleBox.height / 2,
			);
			await page.mouse.down();
			await page.mouse.move(
				handleBox.x + handleBox.width / 2,
				handleBox.y - 48,
			);
			await page.mouse.up();
			const after = await keyboard.boundingBox();
			expect(after?.height).toBeGreaterThan(before.height + 20);
		}
	});

	test("shows live output peaks and returns to silence in the compressor", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		await page.getByRole("button", { name: "Add effect in slot 1" }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Compressor", exact: true })
			.click();
		await page.getByRole("button", { name: "Edit Compressor" }).click();
		const meter = page
			.getByRole("img", { name: /output peak/i })
			.locator("rect");
		await expect(meter).toHaveAttribute("height", "0");
		await page.evaluate(() =>
			window.__czOnScope?.([0, -0.5, 0.25], 48000, 440),
		);
		await expect
			.poll(async () => Number(await meter.getAttribute("height")))
			.toBeGreaterThan(30);
		await expect(meter).toHaveAttribute("height", "0");
	});
	test("moves an FX slot one position per keyboard arrow", async ({ page }) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		const slots = page.getByTestId("performance-fx-slots");
		await slots.getByRole("button", { name: "Add effect in slot 3" }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Delay", exact: true })
			.click();
		await slots.getByRole("button", { name: "Edit Delay" }).click();
		const delay = slots.getByRole("button", { name: "Move Delay" });
		await delay.focus();
		await page.keyboard.press("Space", { delay: 80 });
		await expect(delay).toHaveAttribute("aria-pressed", "true");
		await expect(page.getByTestId("fx-drag-preview")).toBeVisible();
		await page.keyboard.press("ArrowLeft");
		await expect(page.locator('[data-fx-slot="1"]')).toHaveClass(/ring-inset/);
		await page.keyboard.press("Space");
		await expect(
			page
				.locator('[data-fx-slot="1"]')
				.getByRole("button", { name: "Edit Delay" }),
		).toHaveAttribute("aria-expanded", "true");
	});

	test("inserts FX across other slots and keeps the edited module selected", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		const slots = page.getByTestId("performance-fx-slots");
		const bubbles = page.getByTestId("knob-value-bubble");
		const beforeAddingEffects = await bubbles.count();
		for (const [index, name] of ["Delay", "Chorus", "Vibrato"].entries()) {
			await slots
				.getByRole("button", { name: `Add effect in slot ${index + 1}` })
				.click();
			await page
				.getByRole("dialog", { name: "Select effect type" })
				.getByRole("button", { name, exact: true })
				.click();
		}
		const vibrato = slots.locator('[data-fx-slot="2"]').getByRole("spinbutton");
		await vibrato.hover();
		await expect(vibrato.locator("[data-knob-body]:hover")).toHaveCount(1);
		await expect(bubbles).toHaveCount(beforeAddingEffects);
		// The SVG margin above the visible dial belongs to neither gesture.
		const dial = await vibrato.boundingBox();
		if (!dial) throw new Error("Missing Vibrato dial");
		const value = await vibrato.getAttribute("aria-valuenow");
		await page.mouse.move(dial.x + dial.width / 2, dial.y + dial.height * 0.18);
		await expect(vibrato.locator("svg:hover")).toHaveCount(0);
		await page.mouse.down();
		await page.mouse.move(dial.x + dial.width, dial.y + dial.height / 2, {
			steps: 8,
		});
		await expect(page.getByTestId("fx-drag-preview")).toHaveCount(0);
		await page.mouse.up();
		expect(await vibrato.getAttribute("aria-valuenow")).toBe(value);
		await slots.getByRole("button", { name: "Edit Delay" }).click();
		const slot = (index: number) => page.locator(`[data-fx-slot="${index}"]`);
		const drag = async (from: number, to: number) => {
			const grip = slot(from).getByRole("button", { name: "Move Delay" });
			await page.mouse.move(0, 0);
			await expect(grip).toHaveCSS("color", "rgb(147, 151, 158)");
			const source = await grip.boundingBox();
			const target = await slot(to).boundingBox();
			if (!source || !target) throw new Error("FX slot missing");
			await page.mouse.move(
				source.x + source.width / 2,
				source.y + source.height / 2,
			);
			await page.mouse.down();
			await page.mouse.move(
				target.x + target.width / 2,
				target.y + target.height / 2,
				{ steps: 15 },
			);
			await expect(grip).not.toHaveCSS("color", "rgb(147, 151, 158)");
			await expect(slot(to)).toHaveClass(/ring-inset/);
			const preview = page.getByTestId("fx-drag-preview");
			await expect(preview).toBeVisible();
			const box = await preview.boundingBox();
			if (!box) throw new Error("Missing drag preview");
			expect(
				Math.abs(box.x + box.width / 2 - (target.x + target.width / 2)),
			).toBeLessThan(box.width);
			expect(
				Math.abs(box.y + box.height / 2 - (target.y + target.height / 2)),
			).toBeLessThan(box.height);
			await page.mouse.up();
		};
		await drag(0, 3);
		await expect(slot(0)).toHaveText(/Chorus/i);
		await expect(slot(1)).toHaveText(/Vibrato/i);
		await expect(
			slot(2).getByRole("button", { name: "Add effect in slot 3" }),
		).toBeVisible();
		await expect(
			slot(3).getByRole("button", { name: "Edit Delay" }),
		).toHaveAttribute("aria-expanded", "true");
		// dnd-kit suppresses click events for 50 ms after a pointer drop.
		await page.getByRole("button", { name: "Advanced" }).click({ delay: 80 });
		await page.getByRole("button", { name: /^fx$/i }).click();
		await expect(slot(0)).toBeInViewport({ ratio: 0.99 });
		await slot(3).getByRole("button", { name: "Edit Delay" }).click();
		const edit = slot(3).getByRole("button", { name: "Edit Delay" });
		await edit.hover();
		await page.mouse.down();
		await page.mouse.move(100, 100, { steps: 8 });
		await expect(page.getByTestId("fx-drag-preview")).toHaveCount(0);
		await page.mouse.up();
		await expect(edit).toBeVisible();
		await drag(3, 0);
		await expect(slot(0)).toHaveText(/Delay/i);
		await expect(slot(1)).toHaveText(/Chorus/i);
		await expect(page.getByTestId("fx-editor")).toContainText("01 · Delay");
	});
	test("selects filter modes and slopes in the compact CZ strip", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		const slots = page.getByTestId("performance-fx-slots");
		await slots.getByRole("button", { name: /add effect in slot 1/i }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Multimode Filter", exact: true })
			.click();
		const bar = page.getByTestId("fx-editor");
		await slots.getByRole("button", { name: "Edit Multimode Filter" }).click();
		const mode = bar.getByRole("group", { name: "Mode" });
		await expect(mode.locator("svg")).toHaveCount(3);
		for (const name of ["High-pass", "Band-pass", "Low-pass"]) {
			const button = mode.getByRole("button", { name, exact: true });
			await button.click();
			await expect(button).toHaveAttribute("aria-pressed", "true");
		}
		const slope = bar.getByRole("group", { name: "Slope" });
		for (const name of ["24 dB", "12 dB"]) {
			const button = slope.getByRole("button", { name });
			await button.click();
			await expect(button).toHaveAttribute("aria-pressed", "true");
			await expect(slope.getByText(name)).toBeVisible();
		}
	});

	test("selects vibrato shapes in the compact CZ strip", async ({ page }) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		const slots = page.getByTestId("performance-fx-slots");
		await slots.getByRole("button", { name: /add effect in slot 1/i }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Vibrato", exact: true })
			.click();
		const bar = page.getByTestId("fx-editor");
		await slots.getByRole("button", { name: "Edit Vibrato" }).click();
		const group = bar.getByRole("group");
		await expect(group.locator("svg")).toHaveCount(4);
		const saw = group.getByRole("button", { name: "Saw", exact: true });
		await saw.click();
		await expect(saw).toHaveAttribute("aria-pressed", "true");
		await expect(group.getByRole("button", { pressed: true })).toHaveCount(1);
		await expect(bar.getByRole("spinbutton").last()).toBeInViewport();
	});

	test("opens detailed effect controls and supports bypass and removal", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		const slots = page.getByTestId("performance-fx-slots");
		await slots.getByRole("button", { name: /add effect in slot 1/i }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Vibrato", exact: true })
			.click();
		const power = slots.locator('[role="switch"]').first();
		await expect(power).toHaveAttribute("aria-checked", "true");
		await power.click();
		await expect(power).toHaveAttribute("aria-checked", "false");
		const edit = slots.getByRole("button", { name: "Edit Vibrato" });
		const picker = slots
			.getByRole("button", { name: /change effect type/i })
			.first();
		const knob = slots.getByRole("spinbutton").first();
		const [left, right, dial, bottom] = await Promise.all(
			[power, edit, knob, picker].map((control) => control.boundingBox()),
		);
		if (!left || !right || !dial || !bottom)
			throw new Error("Missing FX control");
		expect(left.x).toBeLessThan(right.x);
		expect(left.y).toBeCloseTo(right.y, 0);
		expect(right.y).toBeLessThan(dial.y);
		expect(dial.y + dial.height / 2).toBeLessThan(bottom.y);
		expect(bottom.width).toBeGreaterThan(left.width + right.width);
		await edit.click();
		const bar = page.getByTestId("fx-editor");
		await expect(bar).toBeVisible();
		const theme = page.getByRole("button", {
			name: "Toggle scope color theme",
		});
		await expect(theme).toBeHidden();
		await expect(
			bar.getByRole("button", { name: /close|remove|•••/i }),
		).toHaveCount(0);
		await edit.click();
		await expect(bar).toBeHidden();
		await expect(theme).toBeVisible();
		await page.getByRole("button", { name: /Effects −/i }).click();
		const summary = page.getByTestId("simple-effects-summary");
		await expect(summary.getByRole("switch")).toHaveCount(0);
		await expect(
			summary.locator("[aria-haspopup], [aria-roledescription]"),
		).toHaveCount(0);
		await expect(summary.getByText("06", { exact: true })).toBeVisible();
		await summary.getByRole("button", { name: "Edit Vibrato, slot 1" }).click();
		await expect(bar).toBeVisible();
		await slots.getByRole("button", { name: /change effect type/i }).click();
		await page.getByRole("button", { name: "Remove Effect" }).click();
		await expect(
			page.getByRole("button", { name: /add effect in slot 1/i }),
		).toBeVisible();
	});

	test("edits CZ line routing without conflating the edit target", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		const lineSelect = page.getByRole("button", { name: /Line Select:/i });
		const ring = page.getByRole("button", { name: "Modulation: Ring" });
		const noise = page.getByRole("button", { name: "Modulation: Noise" });
		const detune = page.getByRole("button", { name: "Detune" });
		await expect(lineSelect).toHaveAccessibleName(/1\+2′/i);
		await expect(detune).toBeEnabled();
		await detune.click();
		await expect(
			page.getByRole("dialog", { name: "Detune" }).getByRole("spinbutton"),
		).toHaveCount(3);
		await page.keyboard.press("Escape");
		await expect(ring).toBeEnabled();
		await ring.click();
		await expect(ring).toHaveAttribute("aria-pressed", "true");
		await ring.click();
		await expect(ring).toHaveAttribute("aria-pressed", "false");
		await lineSelect.click();
		await expect(lineSelect).toHaveAccessibleName(/1\+1′/i);
		await lineSelect.click();
		await expect(lineSelect).toHaveAccessibleName(/Line Select: 1$/i);
		await expect(ring).toBeDisabled();
		await expect(noise).toBeDisabled();
		await expect(detune).toBeDisabled();

		const voiceMode = page.getByRole("button", { name: /Voice: Mono/i });
		await expect(voiceMode).toHaveAttribute("aria-pressed", "false");
		await voiceMode.click();
		await expect(voiceMode).toHaveAttribute("aria-pressed", "true");
		const portamento = page.getByRole("button", {
			name: /Portamento: Off/i,
		});
		await portamento.click();
		await expect(
			page.getByRole("button", { name: /Portamento: On/i }),
		).toHaveAttribute("aria-pressed", "true");
		const timeButton = page.getByRole("button", { name: "Portamento time" });
		await timeButton.click();
		const timePopover = page.getByRole("dialog", { name: "Portamento time" });
		await expect(timePopover).toBeVisible();
		await timePopover
			.getByRole("button", { name: "Portamento time: Time" })
			.click();
		await expect(
			timePopover.getByRole("spinbutton", { name: "Rate" }),
		).toBeVisible();
		await page.keyboard.press("Escape");

		const lineEditor = page.locator(
			'[data-testid="simple-line-editor"][data-line-index="1"]',
		);
		const line2Editor = page.locator(
			'[data-testid="simple-line-editor"][data-line-index="2"]',
		);
		await expect(lineEditor).toBeVisible();
		await expect(line2Editor).toBeVisible();
		await expect(
			lineEditor.getByRole("button", {
				name: /^Edit line 1 algorithm [AB]$/i,
			}),
		).toHaveCount(2);
		await expect(
			line2Editor.getByRole("button", {
				name: "Edit line 2 algorithm A",
				exact: true,
			}),
		).toBeDisabled();
		await expect(line2Editor).toHaveAttribute("data-line-index", "2");
		await expect(
			line2Editor.getByTestId("simple-algorithm-slot-a"),
		).toBeVisible();
		await lineSelect.click();
		await expect(lineSelect).toHaveAccessibleName(/Line Select: 2$/i);
		await expect(lineEditor).toBeVisible();
		await expect(line2Editor).toBeVisible();
		await expect(
			lineEditor.getByRole("button", {
				name: "Edit line 1 algorithm A",
				exact: true,
			}),
		).toBeDisabled();
		await expect(
			line2Editor.getByRole("button", {
				name: "Edit line 2 algorithm A",
				exact: true,
			}),
		).toBeEnabled();

		const line2AlgoB = line2Editor.getByRole("button", {
			name: "Edit line 2 algorithm B",
			exact: true,
		});
		await line2AlgoB.click();
		await page
			.getByRole("dialog", { name: "Edit line 2 algorithm B" })
			.getByRole("button", { name: "Pinch" })
			.click();
		await expect(
			line2Editor.getByRole("spinbutton", { name: "Blend" }),
		).toBeEnabled();
		await line2AlgoB.click();
		await page
			.getByRole("dialog", { name: "Edit line 2 algorithm B" })
			.getByRole("button", { name: "None" })
			.click();
		await expect(
			line2Editor.getByRole("spinbutton", { name: "Blend" }),
		).toHaveCount(0);

		await page.getByRole("button", { name: "Expand Envelope section" }).click();
		await expect(page.getByTestId("simple-envelope-panel")).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Edit line 2", exact: true }),
		).toHaveAttribute("aria-pressed", "true");
		await page.getByRole("button", { name: "Expand Sound section" }).click();
		await expect(line2Editor).toHaveAttribute("data-line-index", "2");
	});

	test("toggles its display and persists independently from Advanced", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		const waveHistoryTab = page.getByRole("tab", {
			name: "Wave History",
			exact: true,
		});
		await waveHistoryTab.click();
		await expect(waveHistoryTab).toHaveAttribute("aria-selected", "true");
		await expect(page.getByLabel("Audio visualization")).toBeVisible();
		const palette = page.getByRole("button", {
			name: "Toggle scope color theme",
		});
		await expect(palette).toHaveText("Vintage");
		await palette.click();
		await expect(palette).toHaveText("Amber");

		await page.reload({ waitUntil: "domcontentloaded" });
		await waitForBridge(page);
		await expect(page.getByTestId("performance-view")).toBeVisible();
		await expect(
			page.getByRole("tab", { name: "Wave History", exact: true }),
		).toHaveAttribute("aria-selected", "true");
		await expect(page.getByLabel("Audio visualization")).toBeVisible();

		await page.getByRole("button", { name: "Advanced" }).click();
		await expect(page.getByTestId("performance-view")).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "Main", exact: true }),
		).toBeVisible();
	});
});

test.describe("Fast FX grip drags", () => {
	test.use({ hasTouch: true });

	test("one move and immediate release reorders by mouse and touch", async ({
		page,
	}) => {
		await page.getByRole("button", { name: "Simple" }).click();
		await page.getByRole("button", { name: "Expand Effects section" }).click();
		await page.getByRole("button", { name: "Add effect in slot 1" }).click();
		await page
			.getByRole("dialog", { name: "Select effect type" })
			.getByRole("button", { name: "Delay", exact: true })
			.click();
		const slot = (index: number) => page.locator(`[data-fx-slot="${index}"]`);
		const grip = (index: number) =>
			slot(index).getByRole("button", { name: "Move Delay" });
		const touch = await page.context().newCDPSession(page);
		for (const input of ["mouse", "touch"]) {
			const from = input === "mouse" ? 0 : 3;
			const to = 3 - from;
			// Wait for the layout to settle before pressing, never between events.
			await grip(from).hover({ trial: true });
			const source = await grip(from).boundingBox();
			const target = await slot(to).boundingBox();
			if (!source || !target) throw new Error("Missing FX slot");
			const start = {
				x: source.x + source.width / 2,
				y: source.y + source.height / 2,
			};
			const end = {
				x: target.x + target.width / 2,
				y: target.y + target.height / 2,
			};
			if (input === "mouse") {
				await page.mouse.move(start.x, start.y);
				await page.mouse.down();
				await page.mouse.move(end.x, end.y);
				await page.mouse.up();
			} else {
				await touch.send("Input.dispatchTouchEvent", {
					type: "touchStart",
					touchPoints: [start],
				});
				await touch.send("Input.dispatchTouchEvent", {
					type: "touchMove",
					touchPoints: [end],
				});
				await touch.send("Input.dispatchTouchEvent", {
					type: "touchEnd",
					touchPoints: [],
				});
			}
			await expect(grip(to)).toBeVisible();
		}
	});
});

test("Advanced FX rows keep power above the grip and center the empty add button", async ({
	page,
}) => {
	await page.getByRole("button", { name: /^fx$/i }).click();
	const chain = page.getByTestId("fx-focus");
	const rows = chain.locator("[data-fx-slot]");
	await expect(rows).toHaveCount(6);
	const row = rows.first();
	const add = row.getByRole("button", { name: "Add effect in slot 1" });
	await add.hover();
	const empty = await row.boundingBox();
	const plus = await add.boundingBox();
	if (!empty || !plus) throw new Error("Missing empty FX row");
	expect(plus.width).toBeCloseTo(plus.height, 0);
	expect(plus.x + plus.width / 2).toBeCloseTo(empty.x + empty.width / 2, 0);
	await add.click();
	await page
		.getByRole("dialog")
		.getByRole("button", { name: "Delay", exact: true })
		.click();
	const power = await row.getByRole("switch").boundingBox();
	const grip = await row
		.getByRole("button", { name: "Move Delay" })
		.boundingBox();
	const picker = await row
		.getByRole("button", { name: "Change effect type (Delay)" })
		.boundingBox();
	const edit = await row
		.getByRole("button", { name: "Edit Delay" })
		.boundingBox();
	if (!power || !grip || !picker || !edit)
		throw new Error("Missing FX controls");
	expect(power.x).toBeCloseTo(grip.x, 0);
	expect(power.y + power.height).toBeLessThanOrEqual(grip.y + 0.1);
	expect(grip.x + grip.width).toBeLessThan(picker.x);
	expect(picker.x + picker.width).toBeLessThan(edit.x);
	await expect(row.getByRole("spinbutton")).toHaveCount(0);
	await expect(row).not.toHaveText(/01/);
});
