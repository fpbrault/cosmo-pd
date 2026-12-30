import {
	DEFAULT_GLOBAL_SYNTH_SETTINGS,
	type GlobalSettings,
	useGlobalSynthSettings,
} from "@cosmo/cosmo-pd101";
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { useGlobalSettingsSync } from "./useGlobalSettingsSync";

it("hydrates global settings before subscribing and sends only changed fields", async () => {
	const original = {
		scopeColorTheme: useGlobalSynthSettings.getState().scopeColorTheme,
		keyboardInputMode: useGlobalSynthSettings.getState().keyboardInputMode,
		pcKeyboardOverlayVisible:
			useGlobalSynthSettings.getState().pcKeyboardOverlayVisible,
		velocityCurve: useGlobalSynthSettings.getState().velocityCurve,
	};
	useGlobalSynthSettings.setState({ ...DEFAULT_GLOBAL_SYNTH_SETTINGS });

	let resolve!: (settings: GlobalSettings) => void;
	const pending = new Promise<GlobalSettings>((done) => {
		resolve = done;
	});
	window.__czGetGlobalSettings = () => pending;
	const update = vi.fn(async (patch) => ({
		...DEFAULT_GLOBAL_SYNTH_SETTINGS,
		...patch,
	}));
	window.__czUpdateGlobalSettings = update;

	const hook = renderHook(() => useGlobalSettingsSync());
	try {
		expect(hook.result.current).toBe(false);
		useGlobalSynthSettings.getState().setScopeColorTheme("amber");
		expect(update).not.toHaveBeenCalled();

		await act(async () => {
			resolve({
				scopeColorTheme: "jade",
				keyboardInputMode: "aftertouch",
				pcKeyboardOverlayVisible: true,
				velocityCurve: 0.5,
			});
			await pending;
		});

		expect(hook.result.current).toBe(true);
		expect(useGlobalSynthSettings.getState().scopeColorTheme).toBe("jade");
		expect(useGlobalSynthSettings.getState().keyboardInputMode).toBe(
			"aftertouch",
		);
		expect(useGlobalSynthSettings.getState().pcKeyboardOverlayVisible).toBe(
			true,
		);
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0.5);
		expect(update).not.toHaveBeenCalled();

		act(() => {
			useGlobalSynthSettings.getState().setScopeColorTheme("plasma");
		});
		expect(update).toHaveBeenCalledTimes(1);
		expect(update).toHaveBeenCalledWith({ scopeColorTheme: "plasma" });

		act(() => {
			useGlobalSynthSettings.getState().setVelocityCurve(-0.5);
		});
		expect(update).toHaveBeenCalledTimes(2);
		expect(update).toHaveBeenCalledWith({ velocityCurve: -0.5 });

		// Remote pushes update local store without echoing back to native.
		act(() => {
			window.dispatchEvent(
				new CustomEvent("cz-global-settings", {
					detail: {
						scopeColorTheme: "amber",
						keyboardInputMode: "velocity",
						pcKeyboardOverlayVisible: false,
						velocityCurve: 0.25,
					},
				}),
			);
		});
		expect(useGlobalSynthSettings.getState().scopeColorTheme).toBe("amber");
		expect(useGlobalSynthSettings.getState().keyboardInputMode).toBe(
			"velocity",
		);
		expect(useGlobalSynthSettings.getState().pcKeyboardOverlayVisible).toBe(
			false,
		);
		expect(useGlobalSynthSettings.getState().velocityCurve).toBe(0.25);
		expect(update).toHaveBeenCalledTimes(2);
	} finally {
		hook.unmount();
		delete window.__czGetGlobalSettings;
		delete window.__czUpdateGlobalSettings;
		useGlobalSynthSettings.setState(original);
	}
});
