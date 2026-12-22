import { memo } from "react";
import { useTranslation } from "react-i18next";
import SynthParamKnob from "@/components/controls/SynthParamKnob";
import Card from "@/components/primitives/Card";
import type { PhaseLineParametersModel } from "./phaseLineTypes";

interface PerLineParametersCardProps {
	parameters: PhaseLineParametersModel;
	lineIndex: 1 | 2;
}

function PerLineParametersCardInner({
	parameters,
	lineIndex,
}: PerLineParametersCardProps) {
	const { t } = useTranslation("synth");
	const line = t(lineIndex === 1 ? "editor.line1" : "editor.line2");
	const detune = `${parameters.detuneLabelPrefix} · ${t("simpleMode.detune")}`;
	return (
		<Card
			variant="subtle"
			padding="none"
			className="phase-params grid shrink-0 grid-cols-3 place-items-center gap-y-1 pb-2"
		>
			<div className="phase-legend col-span-full w-full">{line}</div>
			<SynthParamKnob
				lcdTitle={line}
				paramKey={lineIndex === 1 ? "warpAAmount" : "warpBAmount"}
				label={t("simpleMode.dcw")}
				value={parameters.warpAmount}
				size={80}
				variant="accent"
				color="#9cb937"
				modDestination={lineIndex === 1 ? "line1DcwBase" : "line2DcwBase"}
				onChange={parameters.setWarpAmount}
			/>
			<SynthParamKnob
				lcdTitle={line}
				paramKey={lineIndex === 1 ? "line1Level" : "line2Level"}
				label={t("editor.level")}
				value={parameters.level}
				size={80}
				variant="accent"
				color="#9cb937"
				modDestination={lineIndex === 1 ? "line1DcaBase" : "line2DcaBase"}
				onChange={parameters.setLevel}
			/>
			<SynthParamKnob
				lcdTitle={line}
				paramKey="lineOctave"
				label={t("simpleMode.octave")}
				value={parameters.octave}
				size={80}
				bipolar
				variant="accent"
				color="#9cb937"
				min={-2}
				max={2}
				step={1}
				modDestination="line1Octave"
				onChange={(v) => parameters.setOctave(Math.round(v))}
			/>
			<div className="phase-legend col-span-full w-full">{detune}</div>
			<SynthParamKnob
				lcdTitle={detune}
				paramKey="line2DetuneOctave"
				label={`${parameters.detuneLabelPrefix} ${t("simpleMode.octave")}`}
				value={parameters.detuneOctave ?? 0}
				variant="accent"
				bipolar
				disabled={parameters.detuneDisabled}
				size={80}
				color="var(--color-cz-tab-red)"
				min={-3}
				max={3}
				step={1}
				modDestination="line2DetuneOctave"
				onChange={(v) => parameters.setDetuneOctave?.(Math.round(v))}
			/>
			<SynthParamKnob
				lcdTitle={detune}
				paramKey="line2DetuneNote"
				label={`${parameters.detuneLabelPrefix} ${t("simpleMode.note")}`}
				value={parameters.detuneNote ?? 0}
				variant="accent"
				size={80}
				bipolar
				disabled={parameters.detuneDisabled}
				color="var(--color-cz-tab-red)"
				min={-11}
				max={11}
				step={1}
				modDestination="line2DetuneNote"
				onChange={(v) => parameters.setDetuneNote?.(Math.round(v))}
			/>

			<SynthParamKnob
				lcdTitle={detune}
				paramKey="line2DetuneFine"
				label={`${parameters.detuneLabelPrefix} ${t("simpleMode.fine")}`}
				value={parameters.fineDetune ?? 0}
				variant="accent"
				bipolar
				disabled={parameters.detuneDisabled}
				color="var(--color-cz-tab-red)"
				size={80}
				min={-60}
				max={60}
				step={1}
				modDestination="line2DetuneFine"
				onChange={(v) => parameters.setFineDetune?.(Math.round(v))}
			/>
		</Card>
	);
}

const PerLineParametersCard = memo(PerLineParametersCardInner);

export default PerLineParametersCard;
