import { useRef } from "react";
import ModulatableControl from "@/components/controls/modulation/ModulatableControl";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import { useMidiLearnTarget } from "@/features/synth/hooks/useMidiLearnTarget";
import { useFxSlotModule } from "../FxSlotModuleContext";
import type { EQ_BANDS } from "./eqBands";
import { asNumber, getKnobControl, getModDestinationByParam } from "./utils";

const destinations = getModDestinationByParam("eq8Band");
interface Props {
	band: (typeof EQ_BANDS)[number];
}

export default function EqBandControl({ band }: Props) {
	const { config, slot, params, setFxSlotParams } = useFxSlotModule();
	const value = asNumber(params[band.param], 0);
	const label = `${band.label}Hz`;
	const source = (getKnobControl(config, band.param)?.sourceIndex ?? 0) + 1;
	const change = (gain: number) =>
		setFxSlotParams(slot, { [band.param]: Math.max(-12, Math.min(12, gain)) });
	const midi = useMidiLearnTarget({
		targetKey: `fxSlot${slot + 1}Knob${source}`,
		label: `FX ${slot + 1} Knob ${source}`,
		apply: (raw) => change((raw / 127) * 24 - 12),
	});
	const help = useHoverInfoHandlers(
		`${label} · Drag to adjust · Shift for fine control · Double-click to reset`,
	);
	const drag = useRef<{ id: number; y: number; gain: number } | null>(null);
	const gainText = `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
	const y = `${((12 - value) / 24) * 100}%`;
	const nudge = (amount: number) =>
		change(Math.round((value + amount) * 10) / 10);
	return (
		<ModulatableControl
			destinationId={destinations[band.param]}
			label={label}
			className="min-w-0"
		>
			<div
				role="slider"
				tabIndex={0}
				aria-label={label}
				data-midi={midi.midiLearnState}
				aria-orientation="vertical"
				aria-valuemin={-12}
				aria-valuemax={12}
				aria-valuenow={value}
				aria-valuetext={`${gainText} dB`}
				{...help}
				className="group/band relative w-full cursor-ns-resize touch-none rounded-md outline-none select-none hover:bg-emerald-300/5 focus-visible:ring-1 focus-visible:ring-emerald-300 data-[midi=available]:ring-1 data-[midi=available]:ring-white/30 data-[midi=mapped]:bg-cyan-300/15 data-[midi=targeted]:bg-amber-300/20"
				onClick={midi.onClick}
				onContextMenu={midi.onContextMenu}
				onPointerDown={(event) => {
					if (midi.interactionLocked || event.button !== 0 || drag.current)
						return;
					event.currentTarget.setPointerCapture(event.pointerId);
					drag.current = { id: event.pointerId, y: event.clientY, gain: value };
				}}
				onLostPointerCapture={() => {
					drag.current = null;
				}}
				onPointerMove={(event) => {
					const start = drag.current;
					if (midi.interactionLocked || start?.id !== event.pointerId) return;
					const delta =
						((start.y - event.clientY) * 24) /
						event.currentTarget.getBoundingClientRect().height;
					const gain = Math.max(
						-12,
						Math.min(12, start.gain + delta * (event.shiftKey ? 0.2 : 1)),
					);
					start.y = event.clientY;
					start.gain = gain;
					change(
						!event.shiftKey && Math.abs(gain) < 0.2
							? 0
							: Math.round(gain * 10) / 10,
					);
				}}
				onDoubleClick={() => {
					if (!midi.interactionLocked) change(0);
				}}
				onWheel={(event) => {
					if (!midi.interactionLocked)
						nudge(-Math.sign(event.deltaY) * (event.shiftKey ? 0.1 : 0.5));
				}}
				onKeyDown={(event) => {
					if (midi.interactionLocked) return;
					const step = event.shiftKey ? 0.1 : 0.5;
					switch (event.key) {
						case "ArrowUp":
						case "ArrowRight":
							nudge(step);
							break;
						case "ArrowDown":
						case "ArrowLeft":
							nudge(-step);
							break;
						case "Home":
							change(-12);
							break;
						case "End":
							change(12);
							break;
						default:
							return;
					}
					event.preventDefault();
					event.stopPropagation();
				}}
			>
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 size-full overflow-visible"
				>
					<line
						x1="50%"
						x2="50%"
						y2="100%"
						stroke="white"
						opacity=".12"
						strokeDasharray="2 4"
					/>
					<line
						x1="50%"
						x2="50%"
						y1="50%"
						y2={y}
						stroke="#55e4b5"
						strokeWidth="3"
						opacity=".55"
					/>
					<circle
						cx="50%"
						cy={y}
						r="15"
						fill="#55e4b5"
						className="opacity-0 group-hover/band:opacity-20 group-focus-visible/band:opacity-20"
					/>
					<circle
						cx="50%"
						cy={y}
						r="8"
						fill="#122721"
						stroke="#55e4b5"
						strokeWidth="2"
					/>
					<circle cx="50%" cy={y} r="3.5" fill="#adffe3" />
				</svg>
				<div className="absolute top-full mt-5 flex w-full flex-col items-center gap-1 text-xs leading-5">
					<span className="text-cz-cream font-bold">{band.label}</span>
					<span className={value === 0 ? "text-white/60" : "text-emerald-300"}>
						{gainText}
					</span>
				</div>
			</div>
		</ModulatableControl>
	);
}
