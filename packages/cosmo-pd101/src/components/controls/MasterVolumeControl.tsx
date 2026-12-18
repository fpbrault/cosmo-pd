import { useTranslation } from "react-i18next";
import SynthParamKnob from "@/components/controls/SynthParamKnob";
import { useSynthParam } from "@/features/synth/SynthParamController";

export default function MasterVolumeControl() {
	const { t } = useTranslation("synth");
	const { value: volume, setValue: setVolume } = useSynthParam("volume");

	return (
		<div className="shrink-0">
			<SynthParamKnob
				paramKey="volume"
				value={volume as number}
				size={64}
				onChange={setVolume}
				color="white"
				label={t("globalVoice.masterVolume")}
				labelClassName="max-w-none! tracking-[0.14em]!"
				modDestination="volume"
			/>
		</div>
	);
}
