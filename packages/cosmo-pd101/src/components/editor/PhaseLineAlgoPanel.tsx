import { useTranslation } from "react-i18next";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";
import SynthParamSlider from "@/components/controls/SynthParamSlider";
import { SynthSingleCycleDisplay } from "@/components/editor/SingleCycleDisplay";
import Card from "@/components/primitives/Card";
import PerLineParametersCard from "./PerLineParametersCard";
import { PhaseLineAlgoSideSection } from "./PhaseLineAlgoSideSection";
import { formatAlgoBlendReadout } from "./perLineWarpUtils";
import type {
	PhaseLineAlgoModel,
	PhaseLineParametersModel,
} from "./phaseLineTypes";
import { usePhaseLineAlgorithms } from "./usePhaseLineAlgorithms";

type PhaseLineAlgoPanelProps = {
	algo: PhaseLineAlgoModel;
	parameters: PhaseLineParametersModel;
	lineIndex: LineIndex;
	color: string;
};

export function PhaseLineAlgoPanel({
	algo,
	parameters,
	lineIndex,
	color,
}: PhaseLineAlgoPanelProps) {
	const { t } = useTranslation("synth");
	const blendLabel = t("simpleMode.blend");
	const { slotA, slotB } = usePhaseLineAlgorithms(algo, lineIndex);
	const mixB = Math.round(algo.blend * 100);

	return (
		<div
			className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)_minmax(15rem,1fr)_minmax(0,1fr)] gap-4 @max-[780px]/phase:grid-cols-[minmax(0,1fr)_minmax(13rem,1fr)_minmax(0,1fr)] [@container_phase_(max-height:620px)]:gap-2"
			data-testid="phase-line-algo-layout"
		>
			<PhaseLineAlgoSideSection
				section="A"
				algo={algo}
				slot={slotA}
				lineIndex={lineIndex}
				color={color}
			/>

			<div className="phase-center flex min-h-0 min-w-0 flex-col gap-1.5">
				<Card
					variant="subtle"
					padding="none"
					data-testid="single-cycle-card"
					className="flex max-h-60 min-h-0 flex-1 flex-col overflow-hidden [@container_phase_(max-height:395px)]:hidden"
				>
					<div className="phase-legend">
						{t("editor.singleCycle")} ·{" "}
						{t(lineIndex === 1 ? "editor.line1Short" : "editor.line2Short")}
					</div>
					<SynthSingleCycleDisplay lineIndex={lineIndex} color={color} />
				</Card>
				<div className="bg-cz-surface/50 flex shrink-0 flex-col px-3 py-1.5">
					<div className="text-cz-cream mb-1 flex justify-between font-mono text-xs font-semibold tracking-wider uppercase">
						<span>
							{t("editor.a")} {algo.algoB === null ? "—" : `${100 - mixB}%`}
						</span>
						<span>{blendLabel}</span>
						<span>
							{algo.algoB === null ? "—" : `${mixB}%`} {t("editor.b")}
						</span>
					</div>
					<SynthParamSlider
						paramKey={lineIndex === 2 ? "algoBlendB" : "algoBlendA"}
						orientation="horizontal"
						appearance="fader"
						showValueOnInteraction={false}
						label={blendLabel}
						labelPlacement="hidden"
						modDestination={
							lineIndex === 2 ? "line2AlgoBlend" : "line1AlgoBlend"
						}
						value={algo.blend}
						onChange={algo.setBlend}
						disabled={algo.algoB === null}
						color={color}
						showTicks={false}
						centerDetent
						trackThickness={44}
						valueFormatter={formatAlgoBlendReadout}
						className="w-full"
					/>
				</div>
				<PerLineParametersCard parameters={parameters} lineIndex={lineIndex} />
			</div>
			<PhaseLineAlgoSideSection
				section="B"
				algo={algo}
				slot={slotB}
				lineIndex={lineIndex}
				color={color}
			/>
		</div>
	);
}
