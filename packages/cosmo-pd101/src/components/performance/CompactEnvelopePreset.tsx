import { memo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdClose, MdKeyboardArrowDown } from "react-icons/md";
import { EnvelopeKeyFollowControl } from "@/components/editor/EnvelopeKeyFollowControl";
import type { PhaseLineEnvelopeModel } from "@/components/editor/phaseLineTypes";
import StepEnvelopeEditor from "@/components/editor/StepEnvelopeEditor";
import Popover from "@/components/primitives/Popover";
import type { EnvTab } from "@/features/synth/synthUiStore";
import type { StepEnvData } from "@/lib/synth/bindings/synth";
import { useEnvelopePresetController } from "../editor/useEnvelopePresetController";
import EnvelopeCanvas from "./EnvelopeCanvas";

const ENVELOPE_CLASSES: Record<
	EnvTab,
	{ title: string; text: string; border: string }
> = {
	dco: {
		title: "DCO",
		text: "text-[#9cb937]",
		border: "border-[#9cb937]/65",
	},
	dcw: {
		title: "DCW",
		text: "text-[#60a5fa]",
		border: "border-[#60a5fa]/65",
	},
	dca: {
		title: "DCA",
		text: "text-[#f97316]",
		border: "border-[#f97316]/65",
	},
};

type CompactEnvelopePresetProps = {
	envKind: EnvTab;
	envelope: StepEnvData;
	color: string;
	onApply: (envelope: StepEnvData) => void;
	lineIndex: 1 | 2;
	lineColor: string;
	envelopes: PhaseLineEnvelopeModel;
	editorOpen: boolean;
	onEditorToggle: () => void;
	onPresetOpen: () => void;
	large?: boolean;
	inlineEditor?: boolean;
	fullWidth?: boolean;
};

export default memo(function CompactEnvelopePreset({
	envKind,
	envelope,
	color,
	onApply,
	lineIndex,
	lineColor,
	envelopes,
	editorOpen,
	onEditorToggle,
	onPresetOpen,
	large = false,
	inlineEditor = false,
	fullWidth = false,
}: CompactEnvelopePresetProps) {
	const { t } = useTranslation("synth");
	const [presetOpen, setPresetOpen] = useState(false);
	const presetTriggerRef = useRef<HTMLButtonElement>(null);
	const editorTriggerRef = useRef<HTMLButtonElement>(null);
	const { title, text, border } = ENVELOPE_CLASSES[envKind];
	const { selectedPreset, presetOptions, handlePresetChange } =
		useEnvelopePresetController({ envelope, onApply });
	const selectedLabel =
		presetOptions.find((option) => option.id === selectedPreset)?.label ??
		t("simpleMode.envelope.custom");
	const labels = { title, line: lineIndex };
	const editLabel = t("simpleMode.envelope.edit", labels);

	return (
		<div
			className={`bg-cz-inset/80 flex min-w-0 flex-1 flex-col gap-1 rounded-md border p-1 ${fullWidth ? "" : "max-w-[18rem]"} ${editorOpen ? border : "border-cz-body"}`}
			data-testid={`simple-envelope-${envKind}`}
		>
			<button
				ref={editorTriggerRef}
				type="button"
				aria-label={editLabel}
				aria-haspopup="dialog"
				aria-expanded={editorOpen}
				onClick={() => {
					setPresetOpen(false);
					onEditorToggle();
				}}
				className={`group flex min-h-0 flex-1 cursor-pointer flex-col gap-1 rounded-sm border border-transparent bg-black/50 p-1 hover:border-current focus-visible:outline-current ${text}`}
			>
				<span className="flex w-full items-center justify-between gap-1 font-mono text-[0.63rem] font-bold tracking-wider uppercase">
					<span className="truncate">
						{title} / {t(`tooltips.phaseLine.${envKind}`)}
					</span>
					<span className="text-cz-cream shrink-0 text-[0.55rem]">
						{envelope.loop && (
							<span aria-label={t("simpleMode.envelope.loop")} role="img">
								↻{" "}
							</span>
						)}
						{!editorOpen &&
							t("tooltips.phaseLine.steps", { count: envelope.stepCount })}
					</span>
				</span>
				<EnvelopeCanvas envelope={envelope} color={color} large={large} />
			</button>
			<button
				ref={presetTriggerRef}
				type="button"
				aria-label={t("simpleMode.envelope.presetLabel", {
					title,
					preset: selectedLabel,
				})}
				aria-haspopup="listbox"
				aria-expanded={presetOpen}
				onClick={() => {
					if (!presetOpen) onPresetOpen();
					setPresetOpen(!presetOpen);
				}}
				className="btn btn-xs border-cz-body from-cz-surface to-cz-panel text-cz-cream h-8 w-full shrink-0 justify-between rounded-sm bg-gradient-to-b px-2 font-mono text-[0.62rem] font-bold tracking-wider uppercase hover:brightness-125"
			>
				{t("simpleMode.envelope.presets")}{" "}
				<MdKeyboardArrowDown aria-hidden size={17} />
			</button>
			<Popover
				open={presetOpen}
				onClose={() => setPresetOpen(false)}
				triggerRef={presetTriggerRef}
				role="listbox"
				ariaLabel={t("simpleMode.envelope.presetList", { title })}
				placement="top"
			>
				<div
					className={`grid max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] grid-cols-3 gap-1 overflow-y-auto p-1.5 ${presetOptions.length > 9 ? "w-[40rem] sm:grid-cols-4" : "w-[30rem]"}`}
				>
					{presetOptions.map((option) => (
						<button
							key={option.id}
							type="button"
							role="option"
							aria-selected={option.id === selectedPreset}
							onClick={() => {
								handlePresetChange(option.id);
								setPresetOpen(false);
							}}
							title={option.label}
							className="bg-cz-inset/75 hover:border-cz-cream/60 aria-selected:border-cz-light-blue aria-selected:bg-cz-light-blue/15 flex min-w-0 cursor-pointer flex-col gap-1 rounded border border-transparent p-1 font-mono text-[0.61rem] font-bold uppercase"
						>
							<span className="block w-full" aria-hidden="true">
								<EnvelopeCanvas
									envelope={option.envelope}
									color={color}
									large={false}
								/>
							</span>
							<span className="w-full truncate">{option.label}</span>
						</button>
					))}
				</div>
			</Popover>
			{!inlineEditor ? (
				<Popover
					open={editorOpen}
					onClose={onEditorToggle}
					triggerRef={editorTriggerRef}
					role="dialog"
					modal={false}
					closeOnOutsidePress={false}
					ariaLabel={editLabel}
					placement="top"
				>
					<div className="cz-envelope-popover-body h-[22rem] w-[min(54rem,calc(100vw-2rem))] bg-[#373739] p-2.5 [@media(705px<height<=800px)]:[zoom:0.78] [@media(800px<height<=895px)]:[zoom:0.88] [@media(max-height:705px)]:[zoom:0.68]">
						<StepEnvelopeEditor
							simple
							title={t("simpleMode.envelope.title", labels)}
							env={envelope}
							onChange={onApply}
							color={color}
							levelKnobColor={lineColor}
							lineIndex={lineIndex}
							envKind={envKind}
							headerRightActions={
								<EnvelopeKeyFollowControl
									envKind={envKind}
									lineIndex={lineIndex}
									envelopes={envelopes}
								/>
							}
							headerEnd={
								<button
									type="button"
									aria-label={t("simpleMode.envelope.close", labels)}
									onClick={onEditorToggle}
									className="btn btn-xs border-cz-body bg-cz-panel text-cz-cream size-8 rounded-sm p-0 hover:brightness-125"
								>
									<MdClose size={17} />
								</button>
							}
						/>
					</div>
				</Popover>
			) : null}
		</div>
	);
});
