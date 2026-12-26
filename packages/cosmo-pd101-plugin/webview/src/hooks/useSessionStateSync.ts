import type { EditorState } from "@cosmo/cosmo-pd101";
import { useSynthUiStore } from "@cosmo/cosmo-pd101";
import { useEffect } from "react";

function isBridgeAvailable(): boolean {
	return Boolean(window.__czGetEditorState || window.__czSetEditorState);
}

async function loadInitialEditorState(cancelled: () => boolean) {
	const getEditorState = window.__czGetEditorState;
	if (!getEditorState) return;
	await getEditorState()
		.then((result) => {
			if (!cancelled() && result && typeof result === "object") {
				const editorState: Record<string, unknown> = {};
				for (const key of KEYS) {
					if (key in result) {
						editorState[key] = result[key as keyof EditorState];
					}
				}
				useSynthUiStore.setState(editorState);
			}
		})
		.catch((error: unknown) => {
			console.error("[sessionSync] getEditorState error", error);
		});
}

const KEYS: Array<keyof EditorState> = [
	"mainPanelMode",
	"phaseLinePanelTab",
	"activeEnvTab",
	"keyboardVisible",
	"keyboardOctaves",
	"keyboardRange",
	"keyboardHeight",
	"keyboardInputMode",
	"libraryModeOpen",
	"scopeCycles",
	"scopeVerticalZoom",
	"scopeTriggerLevel",
	"scopeVisualizationMode",
	"scopeColorTheme",
];

function buildEditorState(): EditorState {
	return {
		mainPanelMode: useSynthUiStore.getState().mainPanelMode,
		phaseLinePanelTab: useSynthUiStore.getState().phaseLinePanelTab,
		activeEnvTab: useSynthUiStore.getState().activeEnvTab,
		keyboardVisible: useSynthUiStore.getState().keyboardVisible,
		keyboardOctaves: useSynthUiStore.getState().keyboardOctaves,
		keyboardRange: useSynthUiStore.getState().keyboardRange,
		keyboardHeight: useSynthUiStore.getState().keyboardHeight,
		keyboardInputMode: useSynthUiStore.getState().keyboardInputMode,
		libraryModeOpen: useSynthUiStore.getState().libraryModeOpen,
		scopeCycles: useSynthUiStore.getState().scopeCycles,
		scopeVerticalZoom: useSynthUiStore.getState().scopeVerticalZoom,
		scopeTriggerLevel: useSynthUiStore.getState().scopeTriggerLevel,
		scopeVisualizationMode: useSynthUiStore.getState().scopeVisualizationMode,
		scopeColorTheme: useSynthUiStore.getState().scopeColorTheme,
	};
}

function subscribeEditorState(): () => void {
	const setEditor = window.__czSetEditorState;
	if (!setEditor) {
		return () => {};
	}

	return useSynthUiStore.subscribe(() => {
		void setEditor(buildEditorState());
	});
}

export function useSessionStateSync(): void {
	useEffect(() => {
		let cancelled = false;
		let cleanup: (() => void) | undefined;
		const start = async () => {
			await loadInitialEditorState(() => cancelled);
			if (!cancelled) cleanup = subscribeEditorState();
		};
		let timer: number | undefined;
		if (isBridgeAvailable()) void start();
		else
			timer = window.setInterval(() => {
				if (!isBridgeAvailable()) return;
				window.clearInterval(timer);
				void start();
			}, 100);
		return () => {
			cancelled = true;
			window.clearInterval(timer);
			cleanup?.();
		};
	}, []);
}
