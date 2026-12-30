import {
	DEFAULT_GLOBAL_SYNTH_SETTINGS,
	type GlobalSettings,
	normalizeGlobalSynthSettings,
	type PluginBridgeWindowFacade,
	type SynthParams,
	useSynthStore,
} from "@cosmo/cosmo-pd101";

let installed = false;
let currentParams: SynthParams | null = null;
let currentGlobalSettings: GlobalSettings = {
	...DEFAULT_GLOBAL_SYNTH_SETTINGS,
};

const standaloneMethods = {
	__czGetParams: async () => {
		return currentParams ?? useSynthStore.getState().gatherState().params;
	},
	__czGetEditorState: async () => null,
	__czSetParams: (params) => {
		currentParams = params;
	},
	__czGetGlobalSettings: async () => ({ ...currentGlobalSettings }),
	__czUpdateGlobalSettings: async (patch) => {
		currentGlobalSettings = normalizeGlobalSynthSettings({
			...currentGlobalSettings,
			...Object.fromEntries(
				Object.entries(patch).filter(([, value]) => value !== undefined),
			),
		});
		return { ...currentGlobalSettings };
	},
	__czGetTransportInfo: async () => ({
		playing: false,
		recording: false,
		tempo: 120,
		timeSigNum: 4,
		timeSigDen: 4,
		positionSamples: 0,
		positionSeconds: 0,
		positionBeats: 0,
		barStartBeats: 0,
		loopActive: false,
		loopStartBeats: 0,
		loopEndBeats: 0,
	}),
} satisfies Partial<PluginBridgeWindowFacade>;

function shouldInstallStandaloneBridge(): boolean {
	const params = new URLSearchParams(window.location.search);
	return params.get("standalone") === "1";
}

export function ensureStandaloneBridge(): boolean {
	if (installed) {
		return true;
	}
	if (!shouldInstallStandaloneBridge()) {
		return false;
	}

	installed = true;
	window.ipc = {
		postMessage() {
			// Standalone UI mode does not have a plugin host to notify.
		},
	};
	Object.assign(window, standaloneMethods);
	return true;
}
