import { useEffect, useMemo, useReducer } from "react";
import { useOptionalSynthController } from "@/features/synth/SynthParamController";
import { useFxInstanceId } from "@/features/synth/useFxTargets";
import {
	FX_DEFINITIONS_V1,
	type FxSlotConfig,
	type ModDestination,
} from "@/lib/synth/bindings/synth";
import { fxTarget } from "@/lib/synth/fxRouting";
import { normalizeFxParamKey } from "@/lib/synth/fxSlotSanitizer";
import { traceTiming } from "./fxTracePoints";

// Follow the same visual ranges as the knob modulation indicators. Keep the
// stored patch untouched, including when multiple slots share a destination.
export function useFxTraceParams(
	fx: FxSlotConfig,
	tempo: number,
	slot: number,
): Record<string, unknown> {
	const instance = useFxInstanceId(slot);
	const controller = useOptionalSynthController();
	const enabled = fx.type !== "empty" && fx.params.enabled !== false;
	const controls = useMemo(() => {
		const type = fx.type;
		if (!controller || !enabled || type === "empty") return [];
		const def = FX_DEFINITIONS_V1.find((item) => item.slotType === fx.type);
		return (
			def?.controls.flatMap(({ id, modDestinationKey, min, max }) => {
				const destination = modDestinationKey
					? fxTarget(instance, modDestinationKey as ModDestination)
					: null;
				if (
					id === "mix" ||
					id === "intPmAmount" ||
					!destination ||
					min == null ||
					max == null ||
					!controller.hasActiveRoutes(destination)
				)
					return [];
				return [
					{ id, key: normalizeFxParamKey(type, id), destination, min, max },
				];
			}) ?? []
		);
	}, [controller, enabled, fx.type, instance]);
	const [, refresh] = useReducer((tick: number) => tick + 1, 0);
	useEffect(() => {
		if (!controller || !controls.length) return;
		let frame: number | undefined;
		const release = controller.registerLiveModSourcesConsumer(() => {
			if (frame === undefined)
				frame = requestAnimationFrame(() => {
					frame = undefined;
					refresh();
				});
		});
		return () => {
			release();
			if (frame !== undefined) cancelAnimationFrame(frame);
		};
	}, [controller, controls]);
	if (fx.type === "empty") return {};
	if (!controller || !controls.length) return fx.params;
	const params: Record<string, unknown> = { ...fx.params };
	const timing = traceTiming(params, tempo);
	for (const { key, id, destination, min, max } of controls) {
		const timed = key === "time" || key === "rate";
		const baseValue = timed ? timing[key] : (params[key] ?? params[id]);
		if (typeof baseValue !== "number") continue;
		const value = controller.getModulatedValue({
			destination,
			min,
			max,
			baseValue,
		});
		if (value === undefined || !Number.isFinite(value) || value === baseValue)
			continue;
		if (timed) params[`${key}Mode`] = "hz";
		params[key] = Math.min(max, Math.max(min, value));
	}
	return params;
}
