import { expect, it } from "vitest";
import entries from "./factory_presets.json";
import { FACTORY_PRESETS } from "./factoryCzPresets";

it("ships the same factory sounds and labels on web and native hosts", () => {
	expect(
		entries.map(({ macroLabels, factoryVersion, ...preset }) => {
			expect(macroLabels).toEqual(preset.data.params.macroLabels);
			expect(factoryVersion).toBeGreaterThan(0);
			return preset;
		}),
	).toEqual(FACTORY_PRESETS);
});
