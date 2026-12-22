import { useTranslation } from "react-i18next";
import { HoverInfoTrigger } from "@/components/layout/HoverInfo";
import Card from "@/components/primitives/Card";
import type { BaseWaveform } from "@/lib/synth/bindings/synth";
import { BaseWaveformIcon } from "./BaseWaveformIcon";
import { useBaseWaveLocks, type WaveSlot } from "./baseWaveLocks";

const BASE_WAVE_OPTIONS: ReadonlyArray<{ value: BaseWaveform }> = [
	{ value: "cosine" },
	{ value: "sine" },
	{ value: "triangle" },
	{ value: "saw" },
	{ value: "square" },
];

interface BaseWaveSelectorProps {
	title: string;
	waveSlot: WaveSlot;
	value: BaseWaveform;
	onChange: (v: BaseWaveform) => void;
	disabled?: boolean;
	color?: string;
}

export function BaseWaveSelector({
	title,
	waveSlot,
	value,
	onChange,
	disabled = false,
	color,
}: BaseWaveSelectorProps) {
	const { t } = useTranslation("synth");
	const locked = useBaseWaveLocks((s) => s.locked[waveSlot] ?? false);
	const toggle = useBaseWaveLocks((s) => s.toggle);
	const help = t("editor.baseWaveLockHelp");
	return (
		<Card
			padding="none"
			variant="subtle"
			className="shrink-0 gap-1 px-1 pt-1 pb-2"
		>
			<div
				className="text-3xs text-center tracking-[0.24em] uppercase"
				style={color ? { color } : undefined}
			>
				{title}
			</div>
			<div className="grid grid-cols-6 gap-1">
				{BASE_WAVE_OPTIONS.map((option) => {
					const tooltip = t(`tooltips.baseWave.${option.value}`);
					const label = t(`editor.baseWaveLabels.${option.value}`);
					return (
						<HoverInfoTrigger key={option.value} message={tooltip}>
							{(hoverHandlers) => (
								<button
									type="button"
									onClick={() => {
										if (!disabled) onChange(option.value);
									}}
									disabled={disabled}
									title={tooltip}
									data-hover-info={tooltip}
									{...hoverHandlers}
									aria-pressed={value === option.value}
									className="phase-key text-cz-cream/80 hover:text-cz-cream aria-pressed:text-primary-content disabled:opacity-40"
									style={
										value === option.value && color
											? { backgroundColor: color }
											: undefined
									}
								>
									<BaseWaveformIcon
										waveform={option.value}
										size={32}
										className={
											value === option.value
												? "text-primary-content"
												: "text-cz-cream/70 group-hover:text-cz-cream"
										}
									/>
									<span className="text-3xs leading-none font-bold tracking-wide">
										{label}
									</span>
								</button>
							)}
						</HoverInfoTrigger>
					);
				})}
				<HoverInfoTrigger message={help}>
					{(handlers) => (
						<button
							{...handlers}
							type="button"
							className="phase-key text-cz-cream/80 aria-pressed:text-cz-gold aria-pressed:border-cz-gold text-3xs font-bold uppercase"
							aria-label={t("editor.baseWaveLock", {
								wave: title,
								line: t(waveSlot[0] === "1" ? "editor.line1" : "editor.line2"),
							})}
							title={help}
							aria-pressed={locked}
							onClick={() => toggle(waveSlot)}
						>
							<svg
								aria-hidden="true"
								width="21"
								height="21"
								viewBox="0 0 24 24"
								stroke="currentColor"
								strokeWidth="2"
								fill="none"
							>
								<path
									d={
										locked
											? "M7 10V7a5 5 0 0 1 10 0v3"
											: "M7 10V7a5 5 0 0 1 10 0"
									}
								/>
								<rect x="4" y="10" width="16" height="12" rx="2" />
								<path d="M12 14v4" />
							</svg>
							{t("editor.lock")}
						</button>
					)}
				</HoverInfoTrigger>
			</div>
		</Card>
	);
}
