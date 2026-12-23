import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { create } from "zustand";
import Button from "@/components/controls/Button";
import Popover from "@/components/primitives/Popover";
import PresetPopover from "@/components/primitives/PresetPopover";
import type { EnvTab } from "@/features/synth/synthUiStore";
import type { StepEnvData } from "@/lib/synth/bindings/synth";
import { normalizeEnvelope } from "@/lib/synth/envelopeData";
import type {
	PhaseLineEnvelopeModel,
	PhaseLineEnvelopeTarget,
} from "./phaseLineTypes";
import { useEnvelopePresetController } from "./useEnvelopePresetController";

// Keep a shape snapshot across line changes without serializing it into patches or UI preferences.
const useEnvelopeClipboard = create<{ shape: StepEnvData | null }>(() => ({
	shape: null,
}));
const actionClass =
	"btn btn-xs border-cz-border/65 text-cz-cream-light h-7 min-h-0 shrink-0 rounded-sm border px-2 font-mono text-[0.6rem] font-bold tracking-wider uppercase hover:brightness-125";

type EnvelopeCopyPopoverProps = {
	currentTargetId: string;
	targets: PhaseLineEnvelopeTarget[];
	onCopy: (target: PhaseLineEnvelopeTarget) => void;
};

function EnvelopeCopyPopover({
	currentTargetId,
	targets,
	onCopy,
}: EnvelopeCopyPopoverProps) {
	const { t } = useTranslation("synth");
	const [open, setOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement | null>(null);

	return (
		<>
			<Button
				ref={triggerRef}
				type="button"
				onClick={() => setOpen((value) => !value)}
				aria-label={t("envelopePreset.copyTargetsAria")}
				aria-haspopup="menu"
				aria-expanded={open}
				className={actionClass}
			>
				<span aria-hidden="true">▾</span>
			</Button>
			<Popover
				open={open}
				onClose={() => setOpen(false)}
				triggerRef={triggerRef}
				role="menu"
				modal={false}
				ariaLabel={t("envelopePreset.copyTargetsAria")}
				placement="bottom-end"
			>
				<div className="w-48 p-1">
					<div className="text-cz-cream-dim px-2 py-1 text-[0.55rem] font-bold tracking-[0.16em] uppercase">
						{t("envelopePreset.copyTargets")}
					</div>
					{targets.map((target) => {
						const isCurrent = target.id === currentTargetId;
						return (
							<Button
								key={target.id}
								type="button"
								disabled={isCurrent}
								onClick={() => {
									onCopy(target);
									setOpen(false);
								}}
								role="menuitem"
								className={`btn btn-ghost btn-sm min-h-0 w-full justify-between rounded-sm px-2 py-1 text-left text-xs ${
									isCurrent
										? "text-cz-cream/35"
										: "text-cz-cream hover:bg-cz-surface"
								}`}
							>
								<span>{target.label}</span>
								{isCurrent ? (
									<span className="text-[0.55rem] tracking-[0.12em] uppercase">
										{t("envelopePreset.current")}
									</span>
								) : null}
							</Button>
						);
					})}
				</div>
			</Popover>
		</>
	);
}

type EnvelopePresetControlsProps = {
	envKind: EnvTab;
	lineIndex: 1 | 2;
	envelopes: PhaseLineEnvelopeModel;
};

export function EnvelopePresetControls({
	envKind,
	lineIndex,
	envelopes,
}: EnvelopePresetControlsProps) {
	const { t } = useTranslation("synth");
	const shape = useEnvelopeClipboard((s) => s.shape);
	const activeEnvelope = envelopes.envs[envKind];
	const currentTargetId = `line${lineIndex}-${envKind}`;
	const { env, setEnv } = activeEnvelope;
	const {
		selectedPreset,
		presetOptions,
		builtinPresetIds,
		handlePresetChange,
		handleSavePreset,
		handleDeletePreset,
	} = useEnvelopePresetController({
		envelope: env,
		onApply: setEnv,
	});

	const handleCopy = (target: PhaseLineEnvelopeTarget) => {
		target.setEnv(normalizeEnvelope(env));
	};

	return (
		<div className="flex shrink-0 items-center gap-1">
			<PresetPopover
				title={t("envelopePreset.title")}
				saveDialogTitle={t("envelopePreset.saveDialogTitle")}
				value={selectedPreset}
				options={presetOptions}
				onChange={handlePresetChange}
				accentColor={activeEnvelope.envColor}
				builtinPresetIds={builtinPresetIds}
				onSavePreset={handleSavePreset}
				onDeletePreset={handleDeletePreset}
			/>
			<div className="flex">
				<Button
					type="button"
					className={actionClass}
					aria-label={t("envelopePreset.copyAria")}
					onClick={() =>
						useEnvelopeClipboard.setState({ shape: normalizeEnvelope(env) })
					}
				>
					{t("envelopePreset.copy")}
				</Button>
				<EnvelopeCopyPopover
					currentTargetId={currentTargetId}
					targets={envelopes.targets}
					onCopy={handleCopy}
				/>
			</div>
			{shape && (
				<Button
					type="button"
					className={actionClass}
					aria-label={t("envelopePreset.pasteAria")}
					onClick={() => setEnv(normalizeEnvelope(shape))}
				>
					{t("envelopePreset.paste")}
				</Button>
			)}
		</div>
	);
}
