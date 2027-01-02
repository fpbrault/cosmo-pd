import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { GlobalSettings } from "@/lib/synth/bindings/plugin-bridge";
import { SYNTH_UI_STATE_STORAGE_KEY } from "./synthUiStore";

export const GLOBAL_SETTINGS_STORAGE_KEY = "cosmo-pd101-global-settings";

export type ScopeColorTheme = "vintage" | "amber" | "plasma" | "jade";
export type KeyboardInputMode = "velocity" | "aftertouch";

export type GlobalSynthSettingsData = {
	scopeColorTheme: ScopeColorTheme;
	keyboardInputMode: KeyboardInputMode;
	pcKeyboardOverlayVisible: boolean;
	velocityCurve: number;
};

type GlobalSynthSettingsActions = {
	setScopeColorTheme: (theme: ScopeColorTheme) => void;
	setKeyboardInputMode: (mode: KeyboardInputMode) => void;
	setPcKeyboardOverlayVisible: (visible: boolean) => void;
	setVelocityCurve: (curve: number) => void;
	applyGlobalSettingsSnapshot: (
		settings: Partial<GlobalSettings> | null | undefined,
	) => void;
};

export type GlobalSynthSettingsStore = GlobalSynthSettingsData &
	GlobalSynthSettingsActions;

const SCOPE_COLOR_THEMES = new Set<ScopeColorTheme>([
	"vintage",
	"amber",
	"plasma",
	"jade",
]);

const KEYBOARD_INPUT_MODES = new Set<KeyboardInputMode>([
	"velocity",
	"aftertouch",
]);

export const DEFAULT_GLOBAL_SYNTH_SETTINGS: GlobalSynthSettingsData = {
	scopeColorTheme: "vintage",
	keyboardInputMode: "velocity",
	pcKeyboardOverlayVisible: false,
	velocityCurve: 0,
};

export function normalizeScopeColorTheme(value: unknown): ScopeColorTheme {
	if (value === "classic") {
		return "vintage";
	}
	return typeof value === "string" &&
		SCOPE_COLOR_THEMES.has(value as ScopeColorTheme)
		? (value as ScopeColorTheme)
		: DEFAULT_GLOBAL_SYNTH_SETTINGS.scopeColorTheme;
}

export function normalizeKeyboardInputMode(value: unknown): KeyboardInputMode {
	return typeof value === "string" &&
		KEYBOARD_INPUT_MODES.has(value as KeyboardInputMode)
		? (value as KeyboardInputMode)
		: DEFAULT_GLOBAL_SYNTH_SETTINGS.keyboardInputMode;
}

export function normalizeVelocityCurve(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value)) {
		return DEFAULT_GLOBAL_SYNTH_SETTINGS.velocityCurve;
	}
	const clamped = Math.max(-1, Math.min(1, value));
	return Math.abs(clamped) < 1e-6 ? 0 : clamped;
}

export function normalizeGlobalSynthSettings(
	value: unknown,
): GlobalSynthSettingsData {
	if (typeof value !== "object" || value === null) {
		return { ...DEFAULT_GLOBAL_SYNTH_SETTINGS };
	}

	const candidate = value as Record<string, unknown>;
	return {
		scopeColorTheme: normalizeScopeColorTheme(candidate.scopeColorTheme),
		keyboardInputMode: normalizeKeyboardInputMode(candidate.keyboardInputMode),
		pcKeyboardOverlayVisible:
			typeof candidate.pcKeyboardOverlayVisible === "boolean"
				? candidate.pcKeyboardOverlayVisible
				: DEFAULT_GLOBAL_SYNTH_SETTINGS.pcKeyboardOverlayVisible,
		velocityCurve: normalizeVelocityCurve(candidate.velocityCurve),
	};
}

function readLegacyUiStoreGlobalSettings(): Partial<GlobalSynthSettingsData> | null {
	if (typeof window === "undefined" || !("localStorage" in window)) {
		return null;
	}
	try {
		const raw = window.localStorage.getItem(SYNTH_UI_STATE_STORAGE_KEY);
		if (!raw) {
			return null;
		}
		const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
		const state = parsed?.state;
		if (!state || typeof state !== "object") {
			return null;
		}
		const migrated: Partial<GlobalSynthSettingsData> = {};
		if ("scopeColorTheme" in state) {
			migrated.scopeColorTheme = normalizeScopeColorTheme(
				state.scopeColorTheme,
			);
		}
		if ("keyboardInputMode" in state) {
			migrated.keyboardInputMode = normalizeKeyboardInputMode(
				state.keyboardInputMode,
			);
		}
		if (typeof state.pcKeyboardOverlayVisible === "boolean") {
			migrated.pcKeyboardOverlayVisible = state.pcKeyboardOverlayVisible;
		}
		return Object.keys(migrated).length > 0 ? migrated : null;
	} catch {
		return null;
	}
}

function createGlobalSettingsStorage() {
	return {
		getItem(name: string): string | null {
			if (typeof window === "undefined" || !("localStorage" in window)) {
				return null;
			}
			const existing = window.localStorage.getItem(name);
			if (existing !== null) {
				return existing;
			}
			const migrated = readLegacyUiStoreGlobalSettings();
			if (!migrated) {
				return null;
			}
			return JSON.stringify({ state: migrated, version: 0 });
		},
		setItem(name: string, value: string): void {
			if (typeof window === "undefined" || !("localStorage" in window)) {
				return;
			}
			window.localStorage.setItem(name, value);
		},
		removeItem(name: string): void {
			if (typeof window === "undefined" || !("localStorage" in window)) {
				return;
			}
			window.localStorage.removeItem(name);
		},
	};
}

export const useGlobalSynthSettings = create<GlobalSynthSettingsStore>()(
	persist(
		(set) => ({
			...DEFAULT_GLOBAL_SYNTH_SETTINGS,
			setScopeColorTheme: (theme) =>
				set({ scopeColorTheme: normalizeScopeColorTheme(theme) }),
			setKeyboardInputMode: (mode) =>
				set({ keyboardInputMode: normalizeKeyboardInputMode(mode) }),
			setPcKeyboardOverlayVisible: (visible) =>
				set({ pcKeyboardOverlayVisible: Boolean(visible) }),
			setVelocityCurve: (curve) =>
				set({ velocityCurve: normalizeVelocityCurve(curve) }),
			applyGlobalSettingsSnapshot: (settings) => {
				if (!settings || typeof settings !== "object") {
					return;
				}
				set((state) => ({
					scopeColorTheme:
						settings.scopeColorTheme !== undefined
							? normalizeScopeColorTheme(settings.scopeColorTheme)
							: state.scopeColorTheme,
					keyboardInputMode:
						settings.keyboardInputMode !== undefined
							? normalizeKeyboardInputMode(settings.keyboardInputMode)
							: state.keyboardInputMode,
					pcKeyboardOverlayVisible:
						typeof settings.pcKeyboardOverlayVisible === "boolean"
							? settings.pcKeyboardOverlayVisible
							: state.pcKeyboardOverlayVisible,
					velocityCurve:
						settings.velocityCurve !== undefined
							? normalizeVelocityCurve(settings.velocityCurve)
							: state.velocityCurve,
				}));
			},
		}),
		{
			name: GLOBAL_SETTINGS_STORAGE_KEY,
			storage: createJSONStorage(() => createGlobalSettingsStorage()),
			partialize: (state) => ({
				scopeColorTheme: state.scopeColorTheme,
				keyboardInputMode: state.keyboardInputMode,
				pcKeyboardOverlayVisible: state.pcKeyboardOverlayVisible,
				velocityCurve: state.velocityCurve,
			}),
			merge: (persistedState, currentState) => ({
				...currentState,
				...normalizeGlobalSynthSettings(persistedState),
			}),
		},
	),
);
