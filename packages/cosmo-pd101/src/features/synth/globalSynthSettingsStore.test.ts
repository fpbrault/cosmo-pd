import { beforeEach, describe, expect, it } from "vitest";
import {
	DEFAULT_GLOBAL_SYNTH_SETTINGS,
	GLOBAL_SETTINGS_STORAGE_KEY,
	useGlobalSynthSettings,
} from "@/features/synth/globalSynthSettingsStore";
import { SYNTH_UI_STATE_STORAGE_KEY } from "@/features/synth/synthUiStore";

describe("globalSynthSettingsStore", () => {
	beforeEach(() => {
		useGlobalSynthSettings.setState({ ...DEFAULT_GLOBAL_SYNTH_SETTINGS });
		localStorage.clear();
		useGlobalSynthSettings.persist.clearStorage();
	});

	it("persists and rehydrates global UI settings", async () => {
		useGlobalSynthSettings.getState().setScopeColorTheme("jade");
		useGlobalSynthSettings.getState().setKeyboardInputMode("aftertouch");
		useGlobalSynthSettings.getState().setPcKeyboardOverlayVisible(true);
		useGlobalSynthSettings.getState().setVelocityCurve(0.5);
		const saved = localStorage.getItem(GLOBAL_SETTINGS_STORAGE_KEY);
		expect(saved).not.toBeNull();

		useGlobalSynthSettings.setState({ ...DEFAULT_GLOBAL_SYNTH_SETTINGS });
		localStorage.setItem(GLOBAL_SETTINGS_STORAGE_KEY, saved ?? "");

		await useGlobalSynthSettings.persist.rehydrate();

		expect(useGlobalSynthSettings.getState()).toMatchObject({
			scopeColorTheme: "jade",
			keyboardInputMode: "aftertouch",
			pcKeyboardOverlayVisible: true,
			velocityCurve: 0.5,
		});
	});

	it("migrates legacy global preferences from synth UI storage when absent", async () => {
		localStorage.setItem(
			SYNTH_UI_STATE_STORAGE_KEY,
			JSON.stringify({
				state: {
					scopeColorTheme: "amber",
					keyboardInputMode: "aftertouch",
					pcKeyboardOverlayVisible: true,
				},
				version: 0,
			}),
		);

		await useGlobalSynthSettings.persist.rehydrate();

		expect(useGlobalSynthSettings.getState()).toMatchObject({
			scopeColorTheme: "amber",
			keyboardInputMode: "aftertouch",
			pcKeyboardOverlayVisible: true,
			velocityCurve: 0,
		});
	});

	it("normalizes legacy classic theme and invalid snapshot values", () => {
		useGlobalSynthSettings.getState().applyGlobalSettingsSnapshot({
			scopeColorTheme: "classic",
			keyboardInputMode: "bogus",
			pcKeyboardOverlayVisible: true,
			velocityCurve: 2.5,
		});

		expect(useGlobalSynthSettings.getState()).toMatchObject({
			scopeColorTheme: "vintage",
			keyboardInputMode: "velocity",
			pcKeyboardOverlayVisible: true,
			velocityCurve: 1,
		});

		useGlobalSynthSettings.getState().setVelocityCurve(Number.NaN);
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0);
	});
});
