import { memo } from "react";
import { useTranslation } from "react-i18next";
import { ScopeMiniDisplay } from "@/components/panels/analysis/ScopeDisplay";
import MidiLearnPanel from "@/components/panels/midi/MidiLearnPanel";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import PerformanceRoutingSection from "../performance/PerformanceRoutingSection";
import PerformanceVoiceSection from "../performance/PerformanceVoiceSection";
import SimpleSectionHeader from "../performance/SimpleSectionHeader";
import SynthSidebarButtons from "./SynthSidebarButtons";

export default memo(function SynthSidebar() {
	const { t } = useTranslation("synth");
	const midiLearnOpen = useSynthUiStore((s) => s.midiLearnOpen);

	return (
		<aside className="flex h-full min-h-0 flex-col overflow-hidden">
			<div className="max-h-60 min-h-0 min-w-full flex-1 basis-60">
				<div className="relative h-full min-h-32 overflow-hidden">
					<div className="absolute inset-0 px-3 pt-3 pb-2">
						<ScopeMiniDisplay />
					</div>
				</div>
			</div>
			<SynthSidebarButtons />
			<div className="flex min-h-0 flex-1 flex-col overflow-hidden">
				{midiLearnOpen ? (
					<MidiLearnPanel />
				) : (
					<div className="bg-cz-surface flex min-h-0 flex-1 flex-col rounded-xl p-2">
						<SimpleSectionHeader className="text-[0.5rem]">
							{t("simpleMode.voice")}
						</SimpleSectionHeader>
						<div className="flex min-h-0 flex-1 items-center">
							<div className="divide-cz-border flex h-40 max-h-full w-full justify-center divide-x">
								<PerformanceRoutingSection embedded />
								<PerformanceVoiceSection embedded />
							</div>
						</div>
					</div>
				)}
			</div>
		</aside>
	);
});
