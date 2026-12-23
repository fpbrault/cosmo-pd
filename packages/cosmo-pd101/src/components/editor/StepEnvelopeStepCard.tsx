import { useTranslation } from "react-i18next";
import { FiLock } from "react-icons/fi";
import ControlKnob from "@/components/controls/ControlKnob";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import type { StepEnvData } from "@/lib/synth/bindings/synth";
import type { EnvKind } from "@/lib/synth/modTargets";
import { resolveTargetFromMetadata } from "@/lib/synth/modTargets";

type StepEnvelopeStepCardProps = {
	step: StepEnvData["steps"][number];
	stepIndex: number;
	simple?: boolean;
	highlighted?: boolean;
	onSelect?: () => void;
	activeStepCount: number;
	sustainStep: number;
	levelKnobColor: string;
	lineIndex: 1 | 2;
	envKind: EnvKind;
	onLevelChange: (value: number) => void;
	onRateChange: (value: number) => void;
	onSetSustain: () => void;
	onSetEnd: () => void;
};

export default function StepEnvelopeStepCard({
	step,
	stepIndex,
	simple = false,
	highlighted,
	onSelect,
	activeStepCount,
	sustainStep,
	levelKnobColor,
	lineIndex,
	envKind,
	onLevelChange,
	onRateChange,
	onSetSustain,
	onSetEnd,
}: StepEnvelopeStepCardProps) {
	const { t } = useTranslation("synth");
	const isActiveStep = stepIndex < activeStepCount;
	const isEndStep = stepIndex === activeStepCount - 1;
	const isSustainStep = stepIndex === sustainStep;
	const sustainTooltip = t("tooltips.phaseLine.envelopeSustain");
	const endTooltip = t("tooltips.phaseLine.envelopeEnd");
	const sustainHoverHandlers = useHoverInfoHandlers(sustainTooltip);
	const endHoverHandlers = useHoverInfoHandlers(endTooltip);

	const knobClass = simple
		? "min-w-0"
		: "h-13 shrink-0 flex-row! justify-center";
	const knobSize = simple ? 44 : 52;
	return (
		<fieldset
			aria-label={t("tooltips.phaseLine.stepAria", {
				step: stepIndex + 1,
			})}
			onPointerDownCapture={onSelect}
			onFocusCapture={onSelect}
			data-kind={envKind}
			data-simple={simple}
			className={`flex min-w-0 flex-col items-stretch gap-1 rounded-md border px-1 py-1.5 text-center data-[kind=dca]:text-[#ff944a] data-[kind=dco]:text-[#b4d548] data-[kind=dcw]:text-[#76b4ff] data-[simple=true]:min-w-24 data-[simple=true]:flex-1 data-[simple=true]:gap-0.5 data-[simple=true]:py-1 ${highlighted && isActiveStep ? "border-current bg-current/10" : "border-base-300/60 bg-base-300/20"}`}
		>
			<span
				className={`font-mono text-xs font-bold ${highlighted && isActiveStep ? "" : "text-base-content/70"}`}
			>
				{simple ? stepIndex + 1 : String(stepIndex + 1).padStart(2, "0")}
			</span>
			{isActiveStep ? (
				<div
					className={
						simple ? "mx-auto grid w-full max-w-36 grid-cols-2" : "contents"
					}
				>
					{isEndStep ? (
						<div
							title={t("tooltips.phaseLine.fixedLevel")}
							className={
								simple
									? "text-base-content/75 flex flex-col items-center gap-0.5 font-mono"
									: "text-base-content/75 flex h-13 items-center justify-center gap-2 font-mono max-[480px]:gap-0"
							}
						>
							<span
								className={
									simple ? "grid flex-1 place-items-center pb-0.5" : "contents"
								}
							>
								<FiLock aria-hidden size={18} />
							</span>
							<span
								className={
									simple
										? "text-4xs tracking-wider uppercase"
										: "text-[0.58rem] font-semibold uppercase"
								}
							>
								{t(
									simple
										? "simpleMode.envelope.level"
										: "tooltips.phaseLine.fixed",
								)}
								<b className="block text-base">00</b>
							</span>
						</div>
					) : (
						<ControlKnob
							value={step.level ?? 0}
							onChange={onLevelChange}
							size={knobSize}
							showReadout
							className={knobClass}
							labelClassName={`tracking-wider! [&>span:last-child]:text-base [&>span:last-child]:text-inherit! text-inherit! ${simple ? "" : "text-left"}`}
							min={0}
							max={99}
							label={t(
								simple
									? "simpleMode.envelope.level"
									: "tooltips.phaseLine.levelLabel",
							)}
							tooltip={t("tooltips.phaseLine.envelopeLevel", {
								step: stepIndex + 1,
							})}
							valueFormatter={(v) => String(Math.round(v)).padStart(2, "0")}
							color={levelKnobColor}
							modDestination={resolveTargetFromMetadata("env.stepLevel", {
								lineIndex,
								envKind,
								stepIndex: stepIndex + 1,
							})}
						/>
					)}
					<ControlKnob
						value={step.rate ?? 0}
						onChange={onRateChange}
						min={0}
						max={99}
						label={t("tooltips.phaseLine.rateLabel")}
						tooltip={t("tooltips.phaseLine.envelopeRate", {
							step: stepIndex + 1,
						})}
						valueFormatter={(v) => String(Math.round(v)).padStart(2, "0")}
						color="#d6d1ca"
						size={knobSize}
						showReadout
						className={knobClass}
						labelClassName={`text-base-content/80! tracking-wider! [&>span:last-child]:text-base ${simple ? "" : "text-left"}`}
						modDestination={resolveTargetFromMetadata("env.stepRate", {
							lineIndex,
							envKind,
							stepIndex: stepIndex + 1,
						})}
					/>
				</div>
			) : (
				<span
					aria-hidden
					className="text-base-content/35 grid h-27 place-items-center text-lg"
				>
					–
				</span>
			)}
			<div
				className={
					simple ? "mx-auto mt-auto flex w-full max-w-36" : "mt-auto flex gap-1"
				}
			>
				{isActiveStep && (
					<button
						type="button"
						onClick={onSetSustain}
						aria-pressed={isSustainStep}
						title={sustainTooltip}
						data-hover-info={sustainTooltip}
						{...sustainHoverHandlers}
						className={`hover:border-cz-cream h-9 min-w-0 flex-1 cursor-pointer rounded border text-[0.6rem] font-bold tracking-wider uppercase transition-colors ${
							isSustainStep
								? "border-warning/60 bg-warning/15 text-amber-300"
								: "border-base-300/60 bg-base-100/40 text-base-content/70"
						}`}
					>
						{t(
							simple
								? "simpleMode.envelope.sustain"
								: "tooltips.phaseLine.sustainLabel",
						)}
					</button>
				)}
				{!simple && (
					<button
						type="button"
						onClick={onSetEnd}
						aria-pressed={isEndStep}
						title={endTooltip}
						data-hover-info={endTooltip}
						{...endHoverHandlers}
						className={`hover:border-cz-cream h-9 min-w-0 flex-1 cursor-pointer rounded border text-[0.6rem] font-bold tracking-wider uppercase transition-colors ${
							isEndStep
								? "border-cz-gold/60 bg-cz-gold/15 text-cz-gold"
								: "border-base-300/60 bg-base-100/40 text-base-content/70"
						}`}
					>
						{t("tooltips.phaseLine.endLabel")}
					</button>
				)}
			</div>
		</fieldset>
	);
}
