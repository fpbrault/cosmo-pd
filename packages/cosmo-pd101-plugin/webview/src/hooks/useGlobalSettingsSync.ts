import type { GlobalSettings, GlobalSettingsPatch } from "@cosmo/cosmo-pd101";
import { useGlobalSynthSettings } from "@cosmo/cosmo-pd101";
import { useEffect, useState } from "react";

function isBridgeAvailable(): boolean {
	return Boolean(
		window.__czGetGlobalSettings || window.__czUpdateGlobalSettings,
	);
}

function buildPatch(
	next: ReturnType<typeof useGlobalSynthSettings.getState>,
	prev: ReturnType<typeof useGlobalSynthSettings.getState>,
): GlobalSettingsPatch | null {
	const patch: GlobalSettingsPatch = {};
	let hasChanges = false;
	if (next.scopeColorTheme !== prev.scopeColorTheme) {
		patch.scopeColorTheme = next.scopeColorTheme;
		hasChanges = true;
	}
	if (next.keyboardInputMode !== prev.keyboardInputMode) {
		patch.keyboardInputMode = next.keyboardInputMode;
		hasChanges = true;
	}
	if (next.pcKeyboardOverlayVisible !== prev.pcKeyboardOverlayVisible) {
		patch.pcKeyboardOverlayVisible = next.pcKeyboardOverlayVisible;
		hasChanges = true;
	}
	if (next.velocityCurve !== prev.velocityCurve) {
		patch.velocityCurve = next.velocityCurve;
		hasChanges = true;
	}
	return hasChanges ? patch : null;
}

export function useGlobalSettingsSync(): boolean {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		let cancelled = false;
		let applyingRemote = false;
		let unsubscribeStore: (() => void) | undefined;
		let removeListener: (() => void) | undefined;

		const applyRemote = (
			settings: Partial<GlobalSettings> | null | undefined,
		) => {
			if (!settings || typeof settings !== "object") {
				return;
			}
			applyingRemote = true;
			try {
				useGlobalSynthSettings.getState().applyGlobalSettingsSnapshot(settings);
			} finally {
				applyingRemote = false;
			}
		};

		const start = async () => {
			try {
				const initial = await window.__czGetGlobalSettings?.();
				if (cancelled) {
					return;
				}
				applyRemote(initial);
			} catch (error) {
				console.error("[globalSettingsSync] getGlobalSettings error", error);
			}

			if (cancelled) {
				return;
			}

			const handleRemoteUpdate = (event: Event) => {
				const detail = (event as CustomEvent<Partial<GlobalSettings>>).detail;
				applyRemote(detail);
			};
			window.addEventListener("cz-global-settings", handleRemoteUpdate);
			removeListener = () =>
				window.removeEventListener("cz-global-settings", handleRemoteUpdate);

			unsubscribeStore = useGlobalSynthSettings.subscribe(
				(state, prevState) => {
					if (applyingRemote) {
						return;
					}
					const updateGlobalSettings = window.__czUpdateGlobalSettings;
					if (!updateGlobalSettings) {
						return;
					}
					const patch = buildPatch(state, prevState);
					if (!patch) {
						return;
					}
					void updateGlobalSettings(patch).catch((error) => {
						console.error(
							"[globalSettingsSync] updateGlobalSettings error",
							error,
						);
					});
				},
			);

			setReady(true);
		};

		let timer: number | undefined;
		if (isBridgeAvailable()) {
			void start();
		} else {
			timer = window.setInterval(() => {
				if (!isBridgeAvailable()) {
					return;
				}
				window.clearInterval(timer);
				void start();
			}, 100);
		}

		return () => {
			cancelled = true;
			window.clearInterval(timer);
			removeListener?.();
			unsubscribeStore?.();
		};
	}, []);

	return ready;
}
