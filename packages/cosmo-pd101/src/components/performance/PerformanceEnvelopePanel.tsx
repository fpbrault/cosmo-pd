import { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdClose } from "react-icons/md";
import { EnvelopeKeyFollowControl } from "@/components/editor/EnvelopeKeyFollowControl";
import StepEnvelopeEditor from "@/components/editor/StepEnvelopeEditor";
import { usePhaseLineModel } from "@/components/editor/usePhaseLineModel";
import { useSynthUiStore } from "@/features/synth/synthUiStore";
import CompactEnvelopePreset from "./CompactEnvelopePreset";
import CompactLineEditToggle from "./CompactLineEditToggle";
import { PERFORMANCE_ENVELOPE_KINDS } from "./performanceEnvelopeConstants";
import SimpleSectionHeader from "./SimpleSectionHeader";

export default memo(function PerformanceEnvelopePanel({
	inlineEditor = false,
	showAllLines = false,
	showHeader = false,
}: {
	inlineEditor?: boolean;
	showAllLines?: boolean;
	showHeader?: boolean;
} = {}) {
	const { t } = useTranslation("synth");
	const selectedLine = useSynthUiStore((state) => state.simpleEditedLine);
	const setSelectedLine = useSynthUiStore((state) => state.setSimpleEditedLine);
	const [activeEditor, setActiveEditor] = useState<{
		lineIndex: 1 | 2;
		envKind: (typeof PERFORMANCE_ENVELOPE_KINDS)[number];
	} | null>(null);
	const line1 = usePhaseLineModel(1);
	const line2 = usePhaseLineModel(2);
	const line = selectedLine === 1 ? line1 : line2;

	useEffect(() => {
		if (showAllLines) return;
		setActiveEditor((current) =>
			current?.lineIndex === selectedLine ? current : null,
		);
	}, [selectedLine, showAllLines]);

	if (inlineEditor && activeEditor) {
		const editedLine = activeEditor.lineIndex === 1 ? line1 : line2;
		const entry = editedLine.envelopes.envs[activeEditor.envKind];
		const labels = {
			title: activeEditor.envKind.toUpperCase(),
			line: activeEditor.lineIndex,
		};

		return (
			<div
				className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md bg-[#373739] p-1.5"
				data-testid="compact-inline-envelope-editor"
			>
				<StepEnvelopeEditor
					simple
					compactInline
					title={t("simpleMode.envelope.title", labels)}
					env={entry.env}
					onChange={entry.setEnv}
					color={entry.envColor}
					levelKnobColor={entry.envColor}
					lineIndex={activeEditor.lineIndex}
					envKind={activeEditor.envKind}
					headerRightActions={
						<EnvelopeKeyFollowControl
							envKind={activeEditor.envKind}
							lineIndex={activeEditor.lineIndex}
							envelopes={editedLine.envelopes}
							large
						/>
					}
					headerEnd={
						<button
							type="button"
							aria-label={t("simpleMode.envelope.close", labels)}
							onClick={() => setActiveEditor(null)}
							className="btn btn-xs border-cz-body bg-cz-panel text-cz-cream size-10 rounded-sm p-0 hover:brightness-125"
						>
							<MdClose size={20} />
						</button>
					}
				/>
			</div>
		);
	}

	if (showAllLines) {
		const lines = [
			{ index: 1 as const, model: line1 },
			{ index: 2 as const, model: line2 },
		];
		return (
			<>
				{showHeader ? (
					<SimpleSectionHeader className="text-[0.6rem]">
						{t("simpleMode.compactTabs.envelope")}
					</SimpleSectionHeader>
				) : null}
				<div
					className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5"
					data-testid="simple-envelope-panel"
					data-all-lines="true"
				>
					{lines.map(({ index, model }) => (
						<div
							key={index}
							className={`flex min-h-0 flex-1 items-stretch gap-1.5 ${model.meta.isAudible ? "" : "opacity-55"}`}
							data-testid={`simple-envelope-line-${index}-row`}
						>
							<div className="border-cz-border bg-cz-inset/70 text-cz-cream/85 flex w-8 shrink-0 flex-col items-center justify-center rounded border font-mono text-[0.58rem] font-bold tracking-wider uppercase">
								L{index}
							</div>
							<div className="flex min-h-0 min-w-0 flex-1 items-stretch gap-1.5">
								{PERFORMANCE_ENVELOPE_KINDS.map((envKind) => {
									const entry = model.envelopes.envs[envKind];
									return (
										<CompactEnvelopePreset
											key={`${index}-${envKind}`}
											envKind={envKind}
											envelope={entry.env}
											color={entry.envColor}
											onApply={entry.setEnv}
											lineIndex={index}
											lineColor={entry.envColor}
											envelopes={model.envelopes}
											editorOpen={false}
											onEditorToggle={() => {
												setSelectedLine(index);
												setActiveEditor({ lineIndex: index, envKind });
											}}
											onPresetOpen={() => setActiveEditor(null)}
											large
											inlineEditor={inlineEditor}
											fullWidth
										/>
									);
								})}
							</div>
						</div>
					))}
				</div>
			</>
		);
	}

	return (
		<>
			{showHeader ? (
				<SimpleSectionHeader className="text-[0.6rem]">
					{t("simpleMode.compactTabs.envelope")}
				</SimpleSectionHeader>
			) : null}
			<div
				className="flex min-h-0 flex-1 items-center gap-3 p-2"
				data-testid="simple-envelope-panel"
			>
				<div className="border-cz-border flex w-[4.25rem] shrink-0 justify-center border-r pr-2">
					<CompactLineEditToggle
						line1Editable={line1.meta.isAudible}
						line2Editable={line2.meta.isAudible}
					/>
				</div>
				<div className="flex min-w-0 flex-1 items-stretch justify-center gap-2 self-stretch">
					{PERFORMANCE_ENVELOPE_KINDS.map((envKind) => {
						const entry = line.envelopes.envs[envKind];
						const editorOpen =
							activeEditor?.lineIndex === selectedLine &&
							activeEditor.envKind === envKind;
						return (
							<CompactEnvelopePreset
								key={envKind}
								envKind={envKind}
								envelope={entry.env}
								color={entry.envColor}
								onApply={entry.setEnv}
								lineIndex={selectedLine}
								lineColor={entry.envColor}
								envelopes={line.envelopes}
								editorOpen={editorOpen}
								onEditorToggle={() =>
									setActiveEditor((current) =>
										current?.lineIndex === selectedLine &&
										current.envKind === envKind
											? null
											: { lineIndex: selectedLine, envKind },
									)
								}
								onPresetOpen={() => setActiveEditor(null)}
								large
								inlineEditor={inlineEditor}
							/>
						);
					})}
				</div>
			</div>
		</>
	);
});
