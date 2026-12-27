import { useCallback, useEffect, useRef } from "react";
import {
	applyRegisteredMidiLearnTarget,
	getMidiLearnTargetRegistration,
} from "@/features/synth/midiLearnRegistry";
import {
	ensureMidiLearnStateHydrated,
	useMidiLearnStore,
} from "@/features/synth/midiLearnStore";
import { SYNTH_PARAM_SETTERS } from "@/features/synth/SynthParamController";
import { useSynthStore } from "@/features/synth/synthStore";
import {
	ENGINE_MIDI_PARAM_RANGES_BY_KEY,
	isNativeMidiMappingParamKey,
} from "@/lib/synth/paramMeta";

type UseMidiLearnBindingsOptions = {
	applyBindings?: boolean;
};

export function useMidiLearnBindings({
	applyBindings = true,
}: UseMidiLearnBindingsOptions = {}) {
	const pending = useMidiLearnStore((state) => state.pendingLearnParam);
	useEffect(() => {
		if (!pending || !window.__czAuv3MidiTargets) return;
		let stopped = false;
		let timer: number;
		const poll = async () => {
			try {
				const next = await window.__czGetMidiLearnState?.();
				const store = useMidiLearnStore.getState();
				if (
					!stopped &&
					next &&
					store.pendingLearnParam === pending &&
					!next.pendingParamKey
				) {
					store.initFromEngineState(next);
					return;
				}
			} catch {
				// Retry on resume while learning remains armed.
			}
			if (!stopped) timer = window.setTimeout(poll, 150);
		};
		timer = window.setTimeout(poll, 150);
		return () => {
			stopped = true;
			window.clearTimeout(timer);
		};
	}, [pending]);

	const edgeTriggeredStates = useRef<Record<string, boolean>>({});
	const edgeTriggerCooldowns = useRef<Record<string, number>>({});
	const learnBindingFromWebMidi = useCallback((channel: number, cc: number) => {
		const bridgeAddBinding = window.__czAddMidiBinding;
		const store = useMidiLearnStore.getState();
		if (!store.learnMode || !store.pendingLearnParam) {
			return false;
		}

		if (typeof bridgeAddBinding === "function") {
			const pending = store.pendingLearnParam;
			const isNativeBacked = pending
				? isNativeMidiMappingParamKey(pending)
				: false;
			if (!isNativeBacked && pending) {
				store.captureBindingLocally(pending, channel, cc);
			}
			return true;
		}

		store.addBinding(store.pendingLearnParam, channel, cc);
		return true;
	}, []);

	const applyBinding = useCallback(
		(channel: number, cc: number, rawValue: number) => {
			const bindings = useMidiLearnStore
				.getState()
				.getBindingsForMidi(channel, cc);
			if (bindings.length === 0) return;
			const pluginBacked = typeof window.__czAddMidiBinding === "function";

			for (const binding of bindings) {
				const nativeRange = ENGINE_MIDI_PARAM_RANGES_BY_KEY.get(
					binding.paramKey,
				);
				if (pluginBacked && isNativeMidiMappingParamKey(binding.paramKey)) {
					continue;
				}

				const registration = getMidiLearnTargetRegistration(binding.paramKey);
				if (registration) {
					if (registration?.mode === "edge-trigger") {
						const threshold = registration.threshold ?? 64;
						const isHigh = rawValue >= threshold;
						const wasHigh =
							edgeTriggeredStates.current[binding.paramKey] === true;
						edgeTriggeredStates.current[binding.paramKey] = isHigh;
						if (!isHigh || wasHigh) {
							continue;
						}
						const now = performance.now();
						const last = edgeTriggerCooldowns.current[binding.paramKey];
						if (last !== undefined && now - last < 50) {
							continue;
						}
						edgeTriggerCooldowns.current[binding.paramKey] = now;
					}
					applyRegisteredMidiLearnTarget(binding.paramKey, rawValue);
					continue;
				}

				if (!nativeRange) {
					continue;
				}
				const normalizedValue = rawValue / 127;
				let mappedValue =
					nativeRange.min +
					normalizedValue * (nativeRange.max - nativeRange.min);
				if (nativeRange.step != null && nativeRange.step > 0) {
					mappedValue =
						Math.round(mappedValue / nativeRange.step) * nativeRange.step;
				}
				const setterName =
					SYNTH_PARAM_SETTERS[
						binding.paramKey as keyof typeof SYNTH_PARAM_SETTERS
					];
				if (!setterName) {
					continue;
				}

				const store = useSynthStore.getState() as unknown as Record<
					string,
					(value: number) => void
				>;
				const setter = store[setterName];
				if (typeof setter === "function") {
					setter(mappedValue);
				}
			}
		},
		[],
	);

	const onMidiCc = useCallback(
		(event: Event) => {
			const detail = (event as CustomEvent).detail as {
				channel: number;
				cc: number;
				rawValue: number;
			};
			if (!detail) return;

			const { channel, cc, rawValue } = detail;
			if (learnBindingFromWebMidi(channel, cc)) {
				return;
			}
			if (applyBindings) {
				applyBinding(channel, cc, rawValue);
			}
		},
		[applyBinding, applyBindings, learnBindingFromWebMidi],
	);

	useEffect(() => {
		ensureMidiLearnStateHydrated();
		window.addEventListener("cz-midi-cc", onMidiCc);
		return () => window.removeEventListener("cz-midi-cc", onMidiCc);
	}, [onMidiCc]);
}
