import { useState } from "react";
import Button from "@/components/controls/Button";
import CzButton from "@/components/primitives/CzButton";
import { useSynthUiStore } from "@/features/synth/synthUiStore";

interface StepperProps {
	label: "Range" | "Octaves";
	value: number;
	min: number;
	max: number;
	onChange: (value: number) => void;
}

function Stepper({ label, value, min, max, onChange }: StepperProps) {
	const range = label === "Range";
	return (
		<div className="flex flex-col items-center gap-2">
			<span className="text-cz-cream-dim text-[0.625rem] leading-none font-semibold uppercase">
				{range ? "Range" : "Count"}
			</span>
			<CzButton
				compact
				ariaLabel={`Increase ${label}`}
				disabled={value >= max}
				onClick={() => onChange(value + 1)}
			>
				{range ? "▲" : "+"}
			</CzButton>
			<output
				aria-label={label}
				className="text-cz-gold w-8 rounded-sm bg-black/60 text-center font-mono leading-6 font-semibold shadow-inner"
			>
				{range && value > 0 ? `+${value}` : value}
			</output>
			<CzButton
				compact
				ariaLabel={`Decrease ${label}`}
				disabled={value <= min}
				onClick={() => onChange(value - 1)}
			>
				{range ? "▼" : "−"}
			</CzButton>
		</div>
	);
}

export default function KeyboardOctaveControls() {
	const [expanded, setExpanded] = useState(false);
	const octaves = useSynthUiStore((s) => s.keyboardOctaves);
	const range = useSynthUiStore((s) => s.keyboardRange);
	const setOctaves = useSynthUiStore((s) => s.setKeyboardOctaves);
	const setRange = useSynthUiStore((s) => s.setKeyboardRange);
	return (
		<div className="border-cz-border/70 flex shrink-0 border-r bg-white/[0.025]">
			<Button
				aria-expanded={expanded}
				aria-label="Octave controls"
				onClick={() => setExpanded(!expanded)}
				className="border-cz-border/60 text-cz-cream-dim hover:text-cz-gold flex w-6 cursor-pointer flex-col items-center justify-center gap-2 border-r bg-white/5 focus-visible:-outline-offset-2"
			>
				<svg
					aria-hidden="true"
					width="12"
					height="12"
					viewBox="0 0 12 12"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
				>
					<path d={expanded ? "M8 2L4 6l4 4" : "M4 2l4 4-4 4"} />
				</svg>
				<span className="rotate-180 text-[0.625rem] font-semibold tracking-widest uppercase [writing-mode:vertical-rl]">
					Octaves
				</span>
			</Button>
			{expanded && (
				<div className="flex items-center gap-2 px-1.5">
					<Stepper
						label="Range"
						value={range}
						min={-2}
						max={2}
						onChange={setRange}
					/>
					<Stepper
						label="Octaves"
						value={octaves}
						min={1}
						max={5}
						onChange={setOctaves}
					/>
				</div>
			)}
		</div>
	);
}
