import { memo, useState } from "react";
import { usePresetManager } from "@/context/PresetManagerContext";
import { useSynthStore } from "@/features/synth/synthStore";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import FxEditor from "../panels/FxEditor";
import PerformanceAudioDisplay from "./PerformanceAudioDisplay";
import PerformanceControlsPanel from "./PerformanceControlsPanel";

type PerformanceViewProps = {
	showVisualizer?: boolean;
	fillHeight?: boolean;
};

export default memo(function PerformanceView({
	showVisualizer = true,
	fillHeight = true,
}: PerformanceViewProps) {
	const { activePresetName, allPresetEntries, activePresetId } =
		usePresetManager();
	const [slot, select] = useState<number | null>(null);
	const effects = useSynthUiStore((s) => s.simpleExpandedSection === "effects");
	const hasEffect = useSynthStore(
		(s) => slot !== null && s.fxSlots[slot]?.type !== "empty",
	);
	const showEditor = effects && hasEffect;
	const displayMode = useSynthUiStore((state) => state.scopeVisualizationMode);
	const activeEntry = allPresetEntries.find(
		(entry) => entry.id === activePresetId,
	);
	const author = activeEntry?.author?.trim() || "Purr Audio";
	const tags = activeEntry?.tags?.slice(0, 2).join(" · ") || "Phase distortion";

	return (
		<main
			className={
				showVisualizer
					? "bg-cz-panel @container/performance relative flex h-full min-h-0 w-full flex-col gap-2 overflow-hidden px-2 py-1"
					: fillHeight
						? "bg-cz-panel @container/performance relative flex h-full min-h-0 w-full flex-col justify-center gap-2 overflow-hidden px-2 py-1"
						: "bg-cz-panel @container/performance relative flex w-full shrink-0 flex-col gap-1 overflow-visible px-2 py-1"
			}
			data-testid="performance-view"
			data-visualizer-visible={showVisualizer ? "true" : "false"}
		>
			{showVisualizer ? (
				<section
					className="border-cz-border bg-cz-lcd-bg relative min-h-0 flex-1 overflow-hidden rounded-xl border-2 shadow-inner"
					data-testid="performance-visualizer"
				>
					<PerformanceAudioDisplay mode={displayMode} hideTheme={showEditor} />
					<div className="pointer-events-none absolute top-6 left-8 z-10 text-shadow-lg">
						<h1 className="text-cz-cream font-mono text-3xl font-bold tracking-[0.08em] uppercase">
							{activePresetName}
						</h1>
						<p className="text-cz-light-blue mt-1 font-mono text-sm tracking-[0.16em] uppercase">
							{author}
						</p>
						<p className="text-3xs text-cz-cream/75 mt-1 font-mono tracking-[0.15em] uppercase">
							{tags}
						</p>
					</div>
					{showEditor && slot !== null && (
						<div className="absolute inset-x-2 bottom-2 z-20">
							<FxEditor compact slot={slot} />
						</div>
					)}
				</section>
			) : (
				showEditor &&
				slot !== null && (
					<div
						className="absolute inset-x-2 top-1 z-30"
						data-testid="compact-fx-editor-overlay"
					>
						<FxEditor compact slot={slot} onClose={() => select(null)} />
					</div>
				)
			)}
			<PerformanceControlsPanel selected={slot} onSelect={select} />
		</main>
	);
});
