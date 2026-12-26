import { expect, test } from "@playwright/test";

for (const platform of ["desktop", "ios"]) {
	test(`waits for the other track's session after a preset edit on ${platform}`, async ({
		page,
		context,
	}) => {
		await page.goto("/");
		const lcd = page.getByRole("button", { name: /Choose preset/i });
		await lcd.click();
		await page.getByRole("option", { name: /Factory Brass/ }).click();
		await page.keyboard.press("Escape");
		await expect(lcd).toContainText("Factory Brass");

		const other = await context.newPage();
		await other.addInitScript((ios) => {
			Object.assign(window, {
				__CZ_MOCK_PRESET_NAME: "Track Two Pad",
				__testPresetReady: new Promise<void>((resolve) =>
					window.addEventListener("release-session", () => resolve(), {
						once: true,
					}),
				),
				...(ios
					? { __czHostPlatform: "ios", __czRuntimeMode: "auv3-hosted" }
					: {}),
			});
		}, platform === "ios");
		await other.goto("/");
		await expect(
			other.getByRole("status").filter({ hasText: "Loading presets" }),
		).toBeVisible();
		await expect(
			other.getByRole("button", { name: /Choose preset/i }),
		).toHaveCount(0);
		await expect(other.getByText("Current State", { exact: true })).toHaveCount(
			0,
		);
		await other.evaluate(() =>
			window.dispatchEvent(new Event("release-session")),
		);
		await expect(
			other.getByRole("button", { name: /Choose preset/i }),
		).toContainText("Track Two Pad");
		await expect(lcd).toContainText("Factory Brass");
	});
}
