import { memo, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdTimeline, MdWaves } from "react-icons/md";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import { MacroKnob } from "@/components/panels/macro/MacroKnobsPanel";
import { useSynthStore } from "@/features/synth/synthStore";
import {
	type SimpleExpandedSection,
	useSynthUiStore,
} from "@/features/synth/synthUiStore";
import FxChain, { type FxSelection } from "../panels/FxChain";
import FxEditor from "../panels/FxEditor";
import PerformanceEnvelopePanel from "./PerformanceEnvelopePanel";
import PerformanceSoundPanel from "./PerformanceSoundPanel";
import SimpleSectionHeader from "./SimpleSectionHeader";

type CompactTabDefinition = {
	id: SimpleExpandedSection;
	label: string;
	tooltip: string;
	Icon?: typeof MdWaves;
	shortText?: string;
};

function computeCompactControlMetrics(rowHeight: number) {
	const safeHeight =
		Number.isFinite(rowHeight) && rowHeight > 0 ? rowHeight : 260;
	const spacious = safeHeight >= 260;
	const macroSize = Math.round(
		Math.max(58, Math.min(92, (safeHeight - 64) * 0.36)),
	);
	const lineKnobSize = Math.round(
		Math.max(48, Math.min(72, (safeHeight - 125) * 0.38)),
	);
	const fxKnobSize = Math.round(
		Math.max(96, Math.min(144, (safeHeight - 105) * 0.64)),
	);
	return { spacious, macroSize, lineKnobSize, fxKnobSize };
}

function CompactTabButton({
	tab,
	active,
	onSelect,
}: {
	tab: CompactTabDefinition;
	active: boolean;
	onSelect: () => void;
}) {
	const hoverHandlers = useHoverInfoHandlers(tab.tooltip);
	const Icon = tab.Icon;

	return (
		<button
			type="button"
			role="tab"
			aria-selected={active}
			aria-label={tab.label}
			title={tab.label}
			data-testid={`compact-tab-${tab.id}`}
			onClick={onSelect}
			{...hoverHandlers}
			className={`flex min-h-0 flex-1 items-center justify-center rounded-lg border transition-colors ${
				active
					? "border-cz-gold bg-cz-gold/15 text-cz-gold shadow-inner"
					: "border-cz-border/80 bg-cz-surface/80 text-cz-cream/65 hover:border-cz-light-blue/60 hover:text-cz-cream"
			}`}
		>
			{Icon ? (
				<Icon className="size-5" aria-hidden="true" />
			) : (
				<span
					className="font-mono text-xs font-bold tracking-[0.06em]"
					aria-hidden="true"
				>
					{tab.shortText}
				</span>
			)}
		</button>
	);
}

export default memo(function CompactPerformanceControls({
	selected,
	onSelect,
}: FxSelection) {
	const { t } = useTranslation("synth");
	const activeSection = useSynthUiStore((state) => state.simpleExpandedSection);
	const setActiveSection = useSynthUiStore(
		(state) => state.setSimpleExpandedSection,
	);
	const hasSelectedEffect = useSynthStore(
		(state) => selected !== null && state.fxSlots[selected]?.type !== "empty",
	);
	const tabs: readonly CompactTabDefinition[] = [
		{
			id: "sound",
			label: t("simpleMode.compactTabs.voice"),
			tooltip: t("simpleMode.compactTabs.voiceTooltip"),
			Icon: MdWaves,
		},
		{
			id: "envelope",
			label: t("simpleMode.compactTabs.envelope"),
			tooltip: t("simpleMode.compactTabs.envelopeTooltip"),
			Icon: MdTimeline,
		},
		{
			id: "effects",
			label: t("simpleMode.compactTabs.effects"),
			tooltip: t("simpleMode.compactTabs.effectsTooltip"),
			shortText: t("simpleMode.compactTabs.effectsShort"),
		},
	];
	const activeTab = tabs.find((tab) => tab.id === activeSection) ?? tabs[0];
	const sectionRef = useRef<HTMLElement>(null);
	const [rowHeight, setRowHeight] = useState(260);

	useLayoutEffect(() => {
		const el = sectionRef.current;
		if (!el) return;
		const update = () => {
			const next = Math.round(el.clientHeight);
			if (next > 0) {
				setRowHeight((prev) => (Math.abs(prev - next) >= 4 ? next : prev));
			}
		};
		update();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(update);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const { spacious, macroSize, lineKnobSize, fxKnobSize } =
		computeCompactControlMetrics(rowHeight);

	return (
		<section
			ref={sectionRef}
			className="flex min-h-0 flex-1 items-stretch gap-1.5 p-1"
			data-testid="performance-controls"
			data-compact-tabbed="true"
			data-compact-active-tab={activeSection}
		>
			<div
				role="tablist"
				aria-orientation="vertical"
				aria-label={t("simpleMode.compactTabs.ariaLabel")}
				data-testid="compact-section-tabs"
				className="flex w-12 shrink-0 flex-col gap-1.5"
			>
				{tabs.map((tab) => (
					<CompactTabButton
						key={tab.id}
						tab={tab}
						active={activeSection === tab.id}
						onSelect={() => setActiveSection(tab.id)}
					/>
				))}
			</div>

			<div
				className={`bg-cz-surface/95 flex shrink-0 flex-col rounded-lg p-1 ${
					spacious ? "w-[14.5rem]" : "w-[12.5rem]"
				}`}
			>
				<SimpleSectionHeader className="text-[0.6rem]">
					{t("simpleMode.macros")}
				</SimpleSectionHeader>
				<div
					className={`grid min-h-0 flex-1 grid-cols-2 place-content-center justify-items-center ${
						spacious ? "gap-x-2 gap-y-4" : "gap-1"
					}`}
				>
					{[0, 1, 2, 3].map((index) => (
						<MacroKnob key={index} macroIndex={index} size={macroSize} />
					))}
				</div>
			</div>

			<div
				role="tabpanel"
				aria-label={activeTab.label}
				className="bg-cz-surface/95 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg p-1"
			>
				{activeSection === "sound" ? (
					<PerformanceSoundPanel
						spacious={spacious}
						centered
						knobSize={lineKnobSize}
					/>
				) : activeSection === "envelope" ? (
					<PerformanceEnvelopePanel
						inlineEditor
						showAllLines={spacious}
						showHeader
					/>
				) : selected !== null && hasSelectedEffect ? (
					<div
						className="flex min-h-0 flex-1 flex-col overflow-hidden"
						data-testid="compact-inline-fx-editor"
					>
						<FxEditor
							slot={selected}
							inlineSplit
							onClose={() => onSelect(null)}
						/>
					</div>
				) : (
					<>
						<SimpleSectionHeader className="text-[0.6rem]">
							{t("simpleMode.effects")}
						</SimpleSectionHeader>
						<FxChain
							layout="simple"
							selected={selected}
							onSelect={onSelect}
							knobSize={fxKnobSize}
						/>
					</>
				)}
			</div>
		</section>
	);
});
