import { useTranslation } from "react-i18next";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";
import SynthParamSlider from "@/components/controls/SynthParamSlider";
import type { EnvTab } from "@/features/synth/synthUiStore";
import type { PhaseLineEnvelopeModel } from "./phaseLineTypes";

type EnvelopeKeyFollowControlProps = {
	envKind: EnvTab;
	lineIndex: LineIndex;
	envelopes: PhaseLineEnvelopeModel;
};

export function EnvelopeKeyFollowControl({
	envKind,
	lineIndex,
	envelopes,
}: EnvelopeKeyFollowControlProps) {
	const { t } = useTranslation("synth");
	if (envKind === "dco") return null;
	const dcw = envKind === "dcw";
	const value = dcw ? envelopes.dcwKeyFollow : envelopes.dcaKeyFollow;
	const setValue = dcw ? envelopes.setDcwKeyFollow : envelopes.setDcaKeyFollow;
	return (
		<>
			<SynthParamSlider
				paramKey={`line${lineIndex}${dcw ? "Dcw" : "Dca"}KeyFollow`}
				label={t("tooltips.phaseLine.keyFollow")}
				value={value}
				min={0}
				showTicks={false}
				centerDetent={false}
				max={9}
				className="w-40 @min-[800px]:w-52"
				step={1}
				labelPlacement="inline"
				onChange={(v) => setValue(Math.round(v))}
				orientation="horizontal"
			/>
			<span className="font-mono text-xs">{Math.round(value)}</span>
		</>
	);
}
