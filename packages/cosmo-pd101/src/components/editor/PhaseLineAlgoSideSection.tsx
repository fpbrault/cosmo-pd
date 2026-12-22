import { useTranslation } from "react-i18next";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";
import { useLcd } from "@/components/lcd/LcdFeedback";
import AlgoSectionCard from "./AlgoSectionCard";
import { BaseWaveSelector } from "./BaseWaveSelector";
import type { AlgoSlotViewModel, PhaseLineAlgoModel } from "./phaseLineTypes";

type PhaseLineAlgoSideSectionProps = {
	section: "A" | "B";
	algo: PhaseLineAlgoModel;
	slot: AlgoSlotViewModel;
	lineIndex: LineIndex;
	color: string;
};

export function PhaseLineAlgoSideSection({
	section,
	algo,
	slot,
	lineIndex,
	color,
}: PhaseLineAlgoSideSectionProps) {
	const lcd = useLcd();
	const { t } = useTranslation("synth");
	const baseWaveValue =
		section === "A" ? algo.baseWaveformA : algo.baseWaveformB;
	const onBaseWaveChange =
		section === "A" ? algo.setBaseWaveformA : algo.setBaseWaveformB;

	return (
		<div className="flex min-h-0 min-w-0 flex-1 flex-col gap-0">
			<div
				className="bg-cz-inset text-3xs mb-1 px-1.5 py-0.5 font-semibold tracking-[0.24em] uppercase"
				style={{ color }}
			>
				{t(`editor.algo${section}`)}
			</div>
			<div className="flex min-h-0 flex-1 flex-col gap-2 [@container_phase_(max-height:620px)]:gap-1">
				<AlgoSectionCard slot={slot} lineIndex={lineIndex} color={color} />
				<BaseWaveSelector
					title={t(`editor.baseWave${section}`)}
					waveSlot={`${lineIndex}${section}`}
					value={baseWaveValue}
					onChange={(next) => {
						lcd?.show({
							title: `LINE ${lineIndex} WAVEFORM ${section}`,
							label: String(next),
							duration: 1000,
						});
						onBaseWaveChange(next);
					}}
					disabled={slot.controlsDisabled}
					color={color}
				/>
			</div>
		</div>
	);
}
