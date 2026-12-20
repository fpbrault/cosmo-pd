import { beforeEach, expect, it } from "vitest";
import { createDefaultModMatrixLayout } from "@/lib/synth/modMatrixModel";
import {
	exportPresetToToml,
	parsePresetToml,
} from "@/lib/synth/presetTomlExchange";
import { useSynthStore } from "./synthStore";

const state = useSynthStore.getState;
beforeEach(() => {
	useSynthStore.setState(useSynthStore.getInitialState());
});
function loadLegacy() {
	const preset = state().gatherState();
	preset.schemaVersion = 1;
	delete preset.params.fxInstanceIds;
	const routes = [
		{
			source: "macro1" as const,
			destination: "delayMix" as const,
			enabled: true,
			amount: 0.35,
		},
	];
	preset.params.modMatrix = {
		routes,
		layout: createDefaultModMatrixLayout(routes),
	};
	state().applyPreset(preset);
}
it("migrates broadcasts, moves identities, saves, and removes only the replaced delay", () => {
	state().setFxSlotType(0, "delay");
	state().setFxSlotType(4, "delay");
	state().setFxSlotEnabled(4, false);
	loadLegacy();
	const targets = () => state().modMatrix.routes?.map((r) => r.destination);
	expect(targets()).toEqual(["fx1.delayMix", "fx5.delayMix"]);
	state().reorderFxSlots(4, 0);
	expect(state().fxInstanceIds).toEqual([5, 1, 2, 3, 4, 6]);
	const data = state().gatherState();
	const saved = parsePresetToml(
		exportPresetToToml({ name: "two delays", data }),
	);
	expect(saved?.data.params.fxInstanceIds).toEqual(data.params.fxInstanceIds);
	if (!saved) throw Error("missing preset");
	state().applyPreset(saved.data);
	expect(targets()).toEqual(["fx1.delayMix", "fx5.delayMix"]);
	state().setFxSlotType(0, "chorus");
	expect(targets()).toEqual(["fx1.delayMix"]);
	expect(JSON.stringify(state().modMatrix.layout)).not.toContain(
		"fx5.delayMix",
	);
	state().setFxSlotType(0, "delay");
	expect(targets()).toEqual(["fx1.delayMix"]);
});
it("keeps missing routes detached and limits voice-level effects", () => {
	loadLegacy();
	state().setFxSlotType(1, "delay");
	state().applyPreset(state().gatherState());
	expect(state().modMatrix.routes?.[0].destination).toBe("fx0.delayMix");
	state().setFxSlotType(2, "vibrato");
	state().setFxSlotType(3, "vibrato");
	expect(state().fxSlots[3].type).toBe("empty");
});
