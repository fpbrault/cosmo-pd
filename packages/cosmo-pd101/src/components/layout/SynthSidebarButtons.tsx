import { memo } from "react";
import { useTranslation } from "react-i18next";
import CzTabButton from "@/components/primitives/CzTabButton";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
export default memo(function SynthSidebarButtons() {
	const { t } = useTranslation("synth");
	const midi = useSynthUiStore((s) => s.midiLearnOpen);
	const learn = useSynthUiStore((s) => s.setMidiLearnOpen);
	const mode = useSynthUiStore((s) => s.mainPanelMode);
	const select = useSynthUiStore((s) => s.setMainPanelMode);
	return (
		<div className="mx-auto mb-6 flex gap-1">
			<CzTabButton
				active={mode === "phase"}
				color="red"
				topLabel={t("topBar.main")}
				bottomLabel=""
				tooltip={t("topBar.mainTooltip")}
				onClick={() => select("phase")}
			/>
			<CzTabButton
				active={mode === "mod"}
				color="cyan"
				topLabel={t("topBar.mod")}
				bottomLabel=""
				tooltip={t("topBar.modTooltip")}
				onClick={() => select(mode === "mod" ? "phase" : "mod")}
			/>
			<CzTabButton
				active={mode === "fx"}
				color="blue"
				topLabel={t("topBar.fx")}
				bottomLabel=""
				tooltip={t("topBar.fxTooltip")}
				onClick={() => select(mode === "fx" ? "phase" : "fx")}
			/>
			<CzTabButton
				active={midi}
				color="grey"
				topLabel={t("sidebar.midi")}
				bottomLabel={t("sidebar.learn")}
				tooltip={t("tooltips.sidebar.midiLearn")}
				onClick={() => learn(!midi)}
			/>
		</div>
	);
});
