import { memo } from "react";
import { usePhaseLineModel } from "@/components/editor/usePhaseLineModel";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import PerformanceLineSection from "./PerformanceLineSection";
import PerformanceRoutingSection from "./PerformanceRoutingSection";
import PerformanceVoiceRack from "./PerformanceVoiceRack";
import PerformanceVoiceSection from "./PerformanceVoiceSection";

export default memo(function PerformanceSoundPanel({
	spacious = false,
	centered = false,
	knobSize = 48,
}: {
	spacious?: boolean;
	centered?: boolean;
	knobSize?: number;
} = {}) {
	const line1 = usePhaseLineModel(1);
	const line2 = usePhaseLineModel(2);
	const setEditedAlgo = useSynthUiStore(
		(state) => state.setSimpleEditedAlgoForLine,
	);

	return (
		<div
			className="flex min-h-0 min-w-0 flex-1 gap-1"
			data-testid="simple-sound-panel"
		>
			<PerformanceVoiceRack spacious={spacious}>
				<PerformanceLineSection
					line={line1}
					expanded
					onActivate={(algo) => setEditedAlgo(1, algo)}
					embedded
					spacious={spacious}
					centered={centered}
					knobSize={knobSize}
				/>
				<PerformanceLineSection
					line={line2}
					expanded
					onActivate={(algo) => setEditedAlgo(2, algo)}
					embedded
					spacious={spacious}
					centered={centered}
					knobSize={knobSize}
				/>
				<PerformanceRoutingSection
					embedded
					spacious={spacious}
					centered={centered}
				/>
				<PerformanceVoiceSection
					embedded
					spacious={spacious}
					centered={centered}
				/>
			</PerformanceVoiceRack>
		</div>
	);
});
