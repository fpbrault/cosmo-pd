import { expect, test } from "@playwright/test";
import { setupPluginPage } from "./helpers/pluginBridge";

test("EQ graph edits a single fixed band and shares its gain with Simple mode", async ({
	page,
}) => {
	await setupPluginPage(page, { keyboard: true });
	const click = (name: string) =>
		page.getByRole("button", { name, exact: true }).click();
	await click("Simple");
	await click("Expand Effects section");
	await click("Add effect in slot 1");
	await page
		.getByRole("dialog")
		.getByRole("button", { name: "EQ", exact: true })
		.click();
	await click("Advanced");
	await click("FX");
	await click("Edit EQ");
	const editor = page.getByTestId("fx-editor");
	await expect(editor.getByRole("slider")).toHaveCount(8);
	const band = editor.getByRole("slider", { name: "250Hz" });
	const box = await band.boundingBox();
	if (!box) throw new Error("Missing EQ lane");
	const x = box.x + box.width / 2;
	await page.mouse.move(x, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(x, box.y + box.height / 4, { steps: 10 });
	await page.mouse.up();
	await expect(band).toHaveAttribute("aria-valuetext", "+6.0 dB");
	await expect(editor.getByRole("slider", { name: "500Hz" })).toHaveAttribute(
		"aria-valuenow",
		"0",
	);
	await band.press("Shift+ArrowDown");
	await expect(band).toHaveAttribute("aria-valuetext", "+5.9 dB");
	await band.press("End");
	await expect(band).toHaveAttribute("aria-valuenow", "12");
	await band.dblclick();
	await expect(band).toHaveAttribute("aria-valuenow", "0");
	await band.press("ArrowDown");
	await click("Simple");
	if (!(await editor.isVisible())) await click("Edit EQ");
	await expect(
		editor.getByRole("spinbutton", { name: "250", exact: true }),
	).toHaveAttribute("aria-valuenow", "-0.5");
});
