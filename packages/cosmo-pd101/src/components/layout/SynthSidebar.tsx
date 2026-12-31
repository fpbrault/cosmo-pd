import { memo } from "react";
import { useTranslation } from "react-i18next";
import { ScopeMiniDisplay } from "@/components/panels/analysis/ScopeDisplay";
import MidiLearnPanel from "@/components/panels/midi/MidiLearnPanel";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import PerformanceRoutingSection from "../performance/PerformanceRoutingSection";
import PerformanceVoiceSection from "../performance/PerformanceVoiceSection";
import SimpleSectionHeader from "../performance/SimpleSectionHeader";
import SynthSidebarButtons from "./SynthSidebarButtons";

export default memo(function SynthSidebar({
	hideScope = false,
}: {
	hideScope?: boolean;
}) {
	const { t } = useTranslation("synth");
	const midiLearnOpen = useSynthUiStore((s) => s.midiLearnOpen);

	return (
		<aside className="flex h-full min-h-0 flex-col overflow-hidden">
			{!hideScope ? (
				<div
					className="max-h-60 min-h-0 min-w-full flex-1"
					data-testid="sidebar-scope"
				>
					<div className="relative h-full overflow-hidden">
						<div className="absolute inset-0 px-3 pt-2 pb-1">
							<ScopeMiniDisplay />
						</div>
					</div>
				</div>
			) : null}
			<SynthSidebarButtons />
			<div
				className={`flex flex-col overflow-hidden ${midiLearnOpen || hideScope ? "min-h-44 flex-1" : "min-h-[11.5rem] shrink-0"}`}
			>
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
