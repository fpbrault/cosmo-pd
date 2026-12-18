import { useCallback, useEffect, useRef, useState } from "react";
import { getMidiLearnTargetLabel } from "@/features/synth/midiLearnRegistry";
import { useMidiLearnStore } from "@/features/synth/midiLearnStore";
import { type Readout, useLcd } from "./LcdFeedback";
import { LcdGlass } from "./LcdGlass";

export function SynthLcd({
	idle,
	presetId,
}: {
	idle: Readout;
	presetId?: string;
}) {
	const channel = useLcd();
	const statusRef = useRef<HTMLSpanElement>(null);
	const [held, setHeld] = useState(false);
	useEffect(() => {
		const panel = statusRef.current?.closest('[data-theme="cosmo"]');
		if (!panel) return;
		const start = () => setHeld(true);
		const release = () => setHeld(false);
		panel.addEventListener("gotpointercapture", start);
		panel.addEventListener("lostpointercapture", release);
		window.addEventListener("blur", release);
		return () => {
			panel.removeEventListener("gotpointercapture", start);
			panel.removeEventListener("lostpointercapture", release);
			window.removeEventListener("blur", release);
		};
	}, []);
	const [message, setMessage] = useState<Readout | null>(null);
	const pending = useMidiLearnStore((s) =>
		s.learnMode ? s.pendingLearnParam : null,
	);
	const show = useCallback((next: Readout | null) => setMessage(next), []);
	useEffect(() => channel?.subscribe(show), [channel, show]);
	useEffect(() => {
		if (held || !message || message.duration === 0) return;
		const timeout = window.setTimeout(
			() => setMessage(null),
			message.duration ?? 1500,
		);
		return () => window.clearTimeout(timeout);
	}, [message, held]);
	useEffect(
		() =>
			useMidiLearnStore.subscribe((state, prev) => {
				const key = prev.pendingLearnParam;
				if (!key || !prev.learnMode || prev.bindings === state.bindings) return;
				const binding = state.bindings.find((b) => b.paramKey === key);
				if (binding)
					show({
						title: "MIDI LEARN",
						status: "ASSIGNED",
						label: `CH ${binding.channel + 1} CC ${binding.cc}`,
						value: getMidiLearnTargetLabel(key) ?? key,
						duration: 2000,
					});
			}),
		[show],
	);
	const [lastPreset, setLastPreset] = useState(presetId);
	if (lastPreset !== presetId) {
		setLastPreset(presetId);
		if (message?.title !== "WRITE COMPLETE") setMessage(null);
	}
	const waiting = pending
		? {
				title: "MIDI LEARN",
				status: "WAITING",
				label: "MOVE A CONTROL",
				value: getMidiLearnTargetLabel(pending) ?? pending,
			}
		: null;
	const active =
		message?.duration === 0 || message?.status === "ASSIGNED"
			? message
			: (waiting ?? message);
	const display = active
		? {
				...active,
				title: active.title ?? idle.title,
				status: active.status ?? idle.status,
			}
		: idle;
	return (
		<>
			<LcdGlass {...display} />
			<span ref={statusRef} className="sr-only" role="status">
				{[display.title, display.status, display.label, display.value]
					.filter(Boolean)
					.join(" ")}
			</span>
		</>
	);
}
