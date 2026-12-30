import { useEffect, useMemo } from "react";
import { subscribeApplyModulePreset } from "@/features/synth/engine/modulePresetEvents";
import { SynthEngineController } from "@/features/synth/engine/synthEngineAdapter";
import { createSynthEngineSnapshot } from "@/features/synth/engine/synthEngineSnapshot";
import { createWorkletSynthEngineAdapter } from "@/features/synth/engine/workletSynthEngineAdapter";
import { useGlobalSynthSettings } from "@/features/synth/globalSynthSettingsStore";
import { useSynthStore } from "@/features/synth/synthStore";
import type { SynthParams, SynthPresetV1 } from "@/lib/synth/bindings/synth";

type UseSynthParamsToWorkletParams = {
	workletNodeRef: React.MutableRefObject<AudioWorkletNode | null>;
	paramsRef: React.MutableRefObject<SynthParams>;
	effectivePitchHz: number;
	gatherState: () => SynthPresetV1;
};

export function useSynthParamsToWorklet({
	workletNodeRef,
	paramsRef,
	effectivePitchHz,
	gatherState,
}: UseSynthParamsToWorkletParams) {
	const adapter = useMemo(
		() => createWorkletSynthEngineAdapter({ workletNodeRef, paramsRef }),
		[workletNodeRef, paramsRef],
	);

	// Lifecycle: connect / dispose
	useEffect(() => {
		const controller = new SynthEngineController(adapter);
		controller.connect();
		return () => controller.dispose();
	}, [adapter]);

	// Outbound sync: subscribe to Zustand so every state change syncs to
	// the worklet. Also re-run when effectivePitchHz changes.
	useEffect(() => {
		const sync = () => {
			const snapshot = createSynthEngineSnapshot({
				gatherState,
				effectivePitchHz,
			});
			adapter.sync(snapshot);
		};
		sync();
		return useSynthStore.subscribe(sync);
	}, [adapter, gatherState, effectivePitchHz]);

	useEffect(() => {
		const postVelocityCurve = (curve: number) => {
			workletNodeRef.current?.port.postMessage({
				type: "setVelocityCurve",
				value: curve,
			});
		};
		postVelocityCurve(useGlobalSynthSettings.getState().velocityCurve);
		return useGlobalSynthSettings.subscribe((state, prevState) => {
			if (state.velocityCurve !== prevState.velocityCurve) {
				postVelocityCurve(state.velocityCurve);
			}
		});
	}, [workletNodeRef]);

	useEffect(() => {
		return subscribeApplyModulePreset((request) => {
			if (!workletNodeRef.current) {
				return;
			}
			workletNodeRef.current.port.postMessage({
				type: "applyModulePreset",
				module: request.module,
				preset: request.preset,
				patch: request.patch,
			});
		});
	}, [workletNodeRef]);
}
