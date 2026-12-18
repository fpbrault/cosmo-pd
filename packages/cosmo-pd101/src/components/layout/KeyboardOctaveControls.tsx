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
		<div className="flex flex-col gap-1">
			<span className="text-cz-cream-dim before:bg-cz-border after:bg-cz-border flex items-center gap-1.5 text-[0.625rem] leading-none font-semibold tracking-widest uppercase before:h-px before:flex-1 after:h-px after:flex-1">
				{label}
			</span>
			<div className="flex items-start gap-1.5">
				<CzButton
					className="[&>span]:hidden"
					led={false}
					ariaLabel={`Decrease ${label}`}
					disabled={value <= min}
					onClick={() => onChange(value - 1)}
				>
					{range ? "◀" : "−"}
				</CzButton>
				<output
					aria-label={label}
					className="text-cz-gold w-9 rounded-sm bg-black/60 text-center font-mono leading-6 font-semibold shadow-inner"
				>
					{range && value > 0 ? `+${value}` : value}
				</output>
				<CzButton
					className="[&>span]:hidden"
					led={false}
					ariaLabel={`Increase ${label}`}
					disabled={value >= max}
					onClick={() => onChange(value + 1)}
				>
					{range ? "▶" : "+"}
				</CzButton>
			</div>
		</div>
	);
}

export default function KeyboardOctaveControls() {
	const octaves = useSynthUiStore((s) => s.keyboardOctaves);
	const range = useSynthUiStore((s) => s.keyboardRange);
	const setOctaves = useSynthUiStore((s) => s.setKeyboardOctaves);
	const setRange = useSynthUiStore((s) => s.setKeyboardRange);
	return (
		<div className="border-cz-border/70 flex shrink-0 flex-col justify-evenly border-r bg-white/[0.025] px-3">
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
	);
}
