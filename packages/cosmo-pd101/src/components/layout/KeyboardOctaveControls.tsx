import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import { formatNoteName, getKeyboardEndNote } from "./miniKeyboardLayout";

interface StepperProps {
	label: "range" | "octaves";
	value: number;
	min: number;
	max: number;
	step?: number;
	onChange: (value: number) => void;
}

function Stepper({ label, value, min, max, step = 1, onChange }: StepperProps) {
	const { t } = useTranslation("synth");
	const range = label === "range";
	const name = t(range ? "editor.range" : "editor.octaves");
	return (
		<div className="flex flex-col items-center gap-0.5">
			<span className="text-cz-cream-dim text-3xs font-semibold tracking-widest uppercase">
				{range ? t("editor.shift") : name}
			</span>
			<div className="bg-cz-inset grid grid-cols-3 items-center rounded">
				<Button
					className="octave-step"
					aria-label={t("editor.decrease", { label: name })}
					disabled={value <= min}
					onClick={() => onChange(Math.max(min, value - step))}
				>
					{range ? "◀" : "−"}
				</Button>
				<output
					aria-label={name}
					className="text-cz-gold text-center font-mono text-lg font-semibold tabular-nums"
				>
					{range && value > 0 ? `+${value}` : value}
				</output>
				<Button
					className="octave-step"
					aria-label={t("editor.increase", { label: name })}
					disabled={value >= max}
					onClick={() => onChange(Math.min(max, value + step))}
				>
					{range ? "▶" : "+"}
				</Button>
			</div>
		</div>
	);
}
export default function KeyboardOctaveControls() {
	const { t } = useTranslation("synth");
	const [expanded, setExpanded] = useState(false);
	const octaves = useSynthUiStore((s) => s.keyboardOctaves);
	const range = useSynthUiStore((s) => s.keyboardRange);
	const setOctaves = useSynthUiStore((s) => s.setKeyboardOctaves);
	const setRange = useSynthUiStore((s) => s.setKeyboardRange);
	const startNote = 36 + range * 12;
	const endNote = getKeyboardEndNote(startNote, octaves);
	return (
		<div className="border-cz-border/70 flex shrink-0 border-r bg-white/[0.025]">
			<Button
				aria-expanded={expanded}
				aria-label={t("editor.octaveControls")}
				onClick={() => setExpanded(!expanded)}
				className="border-cz-border/60 text-cz-cream-dim hover:text-cz-gold flex w-10 cursor-pointer flex-col items-center justify-center gap-2 border-r bg-white/5 focus-visible:-outline-offset-2"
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
					{t("editor.octaves")}
				</span>
			</Button>
			{expanded && (
				<div className="flex flex-col justify-evenly overflow-y-auto px-2">
					<Stepper
						label="range"
						value={range}
						min={-2}
						max={2}
						onChange={setRange}
					/>
					<Stepper
						label="octaves"
						value={octaves}
						min={1}
						max={5}
						step={0.5}
						onChange={setOctaves}
					/>
					<span className="text-cz-cream text-center font-mono text-xs tracking-wider">
						{formatNoteName(startNote)} – {formatNoteName(endNote)}
					</span>
				</div>
			)}
		</div>
	);
}
