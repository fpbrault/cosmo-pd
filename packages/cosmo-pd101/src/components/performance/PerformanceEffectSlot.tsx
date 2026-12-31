import ControlKnob from "@/components/controls/ControlKnob";
import { FX_UI_META } from "@/components/panels/drawer-modules/fxSlotModuleConfig";
import { useSynthStore } from "@/features/synth/synthStore";
import { useFxInstanceId } from "@/features/synth/useFxTargets";
import {
	FX_DEFINITIONS_V1,
	type FxControlV1,
	type FxSlotConfig,
	type FxSlotType,
	type ModDestination,
} from "@/lib/synth/bindings/synth";
import { fxTarget } from "@/lib/synth/fxRouting";
import { normalizeFxParamKey } from "@/lib/synth/fxSlotSanitizer";
import FxTrace from "../panels/FxTrace";

function getQuickControl(type: FxSlotType): FxControlV1 | null {
	const definition = FX_DEFINITIONS_V1.find((entry) => entry.slotType === type);
	if (!definition) return null;
	const preferredId =
		type === "vibrato" ? "depth" : type === "phaseMod" ? "intPmAmount" : "mix";
	return (
		definition.controls.find((control) => control.id === preferredId) ?? null
	);
}

export default function PerformanceEffectSlot({
	slot,
	config,
	knobSize = 96,
}: {
	slot: number;
	config: Exclude<FxSlotConfig, { type: "empty" }>;
	knobSize?: number;
}) {
	const id = useFxInstanceId(slot);
	const setFxSlotParams = useSynthStore((s) => s.setFxSlotParams);
	const quickControl = getQuickControl(config.type);
	if (!quickControl)
		return (
			<div className="flex h-20 w-20 items-center">
				<FxTrace slot={slot} compact={false} />
			</div>
		);
	const params = config.params as Record<string, unknown>;
	const key = normalizeFxParamKey(config.type, quickControl.id);
	const quickValue = Number(
		params[key] ?? quickControl.defaultF32 ?? quickControl.min ?? 0,
	);
	return (
		<ControlKnob
			label={quickControl.label}
			labelClassName="hidden"
			value={Number.isFinite(quickValue) ? quickValue : 0}
			onChange={(value) => setFxSlotParams(slot, { [key]: value })}
			min={quickControl.min ?? 0}
			max={quickControl.max ?? 1}
			defaultValue={quickControl.defaultF32 ?? undefined}
			size={knobSize}
			color={FX_UI_META[config.type].color}
			modDestination={
				quickControl.modDestinationKey
					? fxTarget(id, quickControl.modDestinationKey as ModDestination)
					: undefined
			}
			valueVisibility="never"
			valueFormatter={(value) =>
				`${Math.round(((value - (quickControl.min ?? 0)) / Math.max(0.0001, (quickControl.max ?? 1) - (quickControl.min ?? 0))) * 100)}%`
			}
		/>
	);
}
