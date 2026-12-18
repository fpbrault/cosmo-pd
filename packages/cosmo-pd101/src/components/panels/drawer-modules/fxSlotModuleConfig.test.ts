import { expect, it } from "vitest";
import { FX_SLOT_MODULE_CONFIGS } from "./fxSlotModuleConfig";

it.each(["chorus", "vibrato", "phaser", "flanger", "tremolo"] as const)(
	"shows the full %s depth range as percentages",
	(type) => {
		const depth = FX_SLOT_MODULE_CONFIGS[type]?.controls.find(
			(control) => control.param === "depth",
		);
		if (depth?.kind !== "knob") throw new Error("Missing depth knob");
		expect(depth.formatter(depth.min)).toBe("0%");
		expect(depth.formatter((depth.min + depth.max) / 2)).toBe("50%");
		expect(depth.formatter(depth.max)).toBe("100%");
	},
);
