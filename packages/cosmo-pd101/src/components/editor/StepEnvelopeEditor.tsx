import {
	memo,
	type ReactNode,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useLcd } from "@/components/lcd/LcdFeedback";
import type { StepEnvData } from "@/lib/synth/bindings/synth";
import type { EnvKind } from "@/lib/synth/modTargets";
import StepEnvelopeStepCard from "./StepEnvelopeStepCard";
import type { StepEnvelopeVoiceMarker } from "./stepEnvelopeGeometry";
import { drawEnvPreview, normalizeEnvelope } from "./stepEnvelopeGeometry";
import { useStepEnvelopeCanvasInteraction } from "./useStepEnvelopeCanvasInteraction";

const STEP_KEYS = ["s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7"] as const;

interface StepEnvelopeEditorProps {
	title: string;
	env: StepEnvData;
	onChange: (env: StepEnvData) => void;
	color?: string;
	levelKnobColor?: string;
	lineIndex?: 1 | 2;
	envKind?: EnvKind;
	voiceMarkers?: StepEnvelopeVoiceMarker[];
	simple?: boolean;
	compactInline?: boolean;
	headerEnd?: ReactNode;
	headerActions?: ReactNode;
	headerRightActions?: ReactNode;
}

export type { StepEnvelopeVoiceMarker };

const StepEnvelopeEditor = memo(function StepEnvelopeEditor({
	title,
	env,
	onChange,
	color = "#60a5fa",
	levelKnobColor = color,
	lineIndex = 1,
	envKind = "dco",
	voiceMarkers = [],
	simple = false,
	compactInline = false,
	headerEnd,
	headerActions,
	headerRightActions,
}: StepEnvelopeEditorProps) {
	const { t } = useTranslation("synth");
	const [selection, setSelection] = useState(0);
	const lcd = useLcd();
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const commitEnvelope = useCallback(
		(
			nextEnv: StepEnvData,
			edit?: { index: number; field: "rate" | "level" },
		) => {
			const next = normalizeEnvelope(nextEnv);
			const index =
				edit?.index ??
				next.steps.findIndex(
					(step, i) =>
						step.rate !== env.steps[i]?.rate ||
						step.level !== env.steps[i]?.level,
				);
			const step = next.steps[index];
			if (step && lcd) {
				const rate = String(Math.round(step.rate ?? 0)).padStart(3, "0");
				const level = String(Math.round(step.level ?? 0)).padStart(3, "0");
				const rateLabel = `RATE ${rate}   LEVEL `;
				const editingRate = edit
					? edit.field === "rate"
					: step.rate !== env.steps[index]?.rate;
				lcd.show({
					title: `LINE ${lineIndex} ${envKind} ENV`,
					status: `STEP ${String(index + 1).padStart(2, "0")}`,
					label: rateLabel + level,
					value:
						index === next.stepCount - 1
							? "END"
							: index === next.sustainStep
								? "SUS"
								: "",
					highlight: {
						start: editingRate ? "RATE ".length : rateLabel.length,
						length: 3,
					},
				});
			}
			onChange(next);
		},
		[onChange, env, lcd, envKind, lineIndex],
	);

	const {
		hoverStep,
		dragState,
		normalizedEnv,
		handleCanvasPointerDown,
		handleCanvasPointerMove,
		handleCanvasPointerUp,
		handleCanvasPointerLeave,
	} = useStepEnvelopeCanvasInteraction({
		env,
		canvasRef,
		voiceMarkers,
		onCommitEnvelope: commitEnvelope,
		onSelect: setSelection,
	});

	const [resizeTick, setResizeTick] = useState(0);
	const steps = normalizedEnv.steps;
	const activeStepCount = normalizedEnv.stepCount;
	const sustainStep = normalizedEnv.sustainStep;
	const highlighted =
		dragState?.stepIndex ??
		hoverStep ??
		Math.min(selection, activeStepCount - 1);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || typeof ResizeObserver === "undefined") {
			return;
		}

		const observer = new ResizeObserver(() => {
			setResizeTick((tick) => tick + 1);
		});

		observer.observe(canvas);
		return () => {
			observer.disconnect();
		};
	}, []);

	useEffect(() => {
		void resizeTick;
		if (canvasRef.current) {
			drawEnvPreview(
				canvasRef.current,
				normalizedEnv,
				color,
				highlighted,
				voiceMarkers,
			);
		}
	}, [normalizedEnv, color, highlighted, voiceMarkers, resizeTick]);

	const updateStep = useCallback(
		(index: number, field: "level" | "rate", value: number) => {
			const newSteps = steps.map((step, i) =>
				i === index ? { ...step, [field]: value } : step,
			);
			commitEnvelope({ ...normalizedEnv, steps: newSteps }, { index, field });
		},
		[commitEnvelope, normalizedEnv, steps],
	);

	const setSustainStepForIndex = useCallback(
		(index: number) => {
			if (index < 0 || index >= activeStepCount) {
				return;
			}

			commitEnvelope({
				...normalizedEnv,
				sustainStep: index,
			});
		},
		[activeStepCount, commitEnvelope, normalizedEnv],
	);

	const setEndStepForIndex = useCallback(
		(index: number) => {
			if (simple) setSelection(index);
			let nextSteps = normalizedEnv.steps;
			if (simple && index === normalizedEnv.stepCount) {
				// The old endpoint becomes editable. Continue the preceding level
				// or start a one-step envelope with a visible attack.
				const level = nextSteps[index - 2]?.level ?? 70;
				nextSteps = nextSteps.map((step, i) =>
					i === index - 1 ? { ...step, level } : step,
				);
			}
			commitEnvelope({
				...normalizedEnv,
				steps: nextSteps,
				stepCount: index + 1,
			});
		},
		[commitEnvelope, normalizedEnv, simple],
	);

	return (
		<div
			className={`@container flex h-full min-h-0 flex-col ${compactInline ? "space-y-1" : "space-y-2"}`}
		>
			<div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
				<div className="flex min-w-0 items-center gap-2">
					<span
						data-kind={simple ? envKind : undefined}
						className="text-2xs text-base-content/90 font-semibold tracking-[0.24em] whitespace-nowrap uppercase data-[kind=dca]:text-[#ff944a] data-[kind=dco]:text-[#b4d548] data-[kind=dcw]:text-[#76b4ff]"
					>
						{title}
					</span>
					{headerActions}
				</div>
				{!simple && (
					<div className="hidden gap-4 font-mono text-xs font-bold @min-[820px]:flex">
						<span className="text-amber-300">
							{t("tooltips.phaseLine.sustainLabel")}{" "}
							{String(sustainStep + 1).padStart(2, "0")}
						</span>
						<span className="text-cz-gold">
							{t("tooltips.phaseLine.endLabel")}{" "}
							{String(activeStepCount).padStart(2, "0")}
						</span>
					</div>
				)}
				<div className="flex flex-wrap items-center gap-2">
					{simple && (
						<div className="flex items-center gap-1.5">
							<button
								type="button"
								className={`btn btn-xs rounded-sm ${compactInline ? "size-10 text-lg" : "size-8 text-base"}`}
								aria-label={t("simpleMode.envelope.remove")}
								disabled={activeStepCount <= 1}
								onClick={() => setEndStepForIndex(activeStepCount - 2)}
							>
								−
							</button>
							<span
								className={`text-center font-mono font-bold uppercase ${compactInline ? "w-20 text-xs" : "w-16 text-[0.63rem]"}`}
								aria-live="polite"
							>
								{t("tooltips.phaseLine.steps", { count: activeStepCount })}
							</span>
							<button
								type="button"
								className={`btn btn-xs rounded-sm ${compactInline ? "size-10 text-lg" : "size-8 text-base"}`}
								aria-label={t("simpleMode.envelope.add")}
								disabled={activeStepCount >= steps.length}
								onClick={() => setEndStepForIndex(activeStepCount)}
							>
								+
							</button>
						</div>
					)}
					{headerRightActions}
					<label
						className={`bg-cz-inset text-cz-cream border-cz-border has-checked:text-cz-gold flex cursor-pointer items-center rounded border font-bold uppercase focus-within:ring-1 ${compactInline ? "h-10 gap-1.5 px-3 text-xs" : "h-7 gap-1 px-2 text-[0.6rem]"}`}
					>
						<input
							type="checkbox"
							checked={normalizedEnv.loop}
							onChange={(event) =>
								commitEnvelope({
									...normalizedEnv,
									loop: event.target.checked,
								})
							}
							className="sr-only"
						/>
						<span aria-hidden>↻</span>
						{simple
							? t("simpleMode.envelope.loop")
							: t(
									normalizedEnv.loop
										? "tooltips.phaseLine.loopOn"
										: "tooltips.phaseLine.loopOff",
								)}
					</label>
					{headerEnd}
				</div>
			</div>

			{compactInline ? (
				<div className="flex min-h-0 flex-1 items-stretch gap-2 overflow-hidden">
					<div className="border-base-300/60 bg-base-300/30 relative min-h-0 w-[42%] shrink-0 overflow-hidden rounded-xl border">
						<canvas
							ref={canvasRef}
							className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
							style={{ imageRendering: "auto" }}
							onPointerDown={handleCanvasPointerDown}
							onPointerMove={handleCanvasPointerMove}
							onPointerUp={handleCanvasPointerUp}
							onPointerCancel={handleCanvasPointerUp}
							onLostPointerCapture={handleCanvasPointerUp}
							onPointerLeave={handleCanvasPointerLeave}
						/>
					</div>
					<div className="grid min-h-0 min-w-0 flex-1 grid-flow-col grid-cols-2 grid-rows-4 gap-1.5 overflow-y-auto">
						{steps.slice(0, activeStepCount).map((step, index) => (
							<StepEnvelopeStepCard
								key={STEP_KEYS[index]}
								simple={simple}
								compactInline
								step={step}
								stepIndex={index}
								highlighted={highlighted === index}
								onSelect={() => setSelection(index)}
								activeStepCount={activeStepCount}
								sustainStep={sustainStep}
								levelKnobColor={levelKnobColor}
								lineIndex={lineIndex}
								envKind={envKind}
								onLevelChange={(value) => updateStep(index, "level", value)}
								onRateChange={(value) => updateStep(index, "rate", value)}
								onSetSustain={() => setSustainStepForIndex(index)}
								onSetEnd={() => setEndStepForIndex(index)}
							/>
						))}
					</div>
				</div>
			) : (
				<>
					<div className="border-base-300/60 bg-base-300/30 relative min-h-0 flex-1 overflow-hidden rounded-xl border">
						<canvas
							ref={canvasRef}
							className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
							style={{ imageRendering: "auto" }}
							onPointerDown={handleCanvasPointerDown}
							onPointerMove={handleCanvasPointerMove}
							onPointerUp={handleCanvasPointerUp}
							onPointerCancel={handleCanvasPointerUp}
							onLostPointerCapture={handleCanvasPointerUp}
							onPointerLeave={handleCanvasPointerLeave}
						/>
					</div>

					<div
						className={
							simple
								? "flex shrink-0 gap-1.5 overflow-x-auto"
								: "grid shrink-0 grid-cols-[repeat(8,minmax(6rem,1fr))] gap-1.5 overflow-x-auto @min-[820px]:grid-cols-8"
						}
					>
						{(simple ? steps.slice(0, activeStepCount) : steps).map(
							(step, index) => (
								<StepEnvelopeStepCard
									key={STEP_KEYS[index]}
									simple={simple}
									compactInline={false}
									step={step}
									stepIndex={index}
									highlighted={highlighted === index}
									onSelect={() => setSelection(index)}
									activeStepCount={activeStepCount}
									sustainStep={sustainStep}
									levelKnobColor={levelKnobColor}
									lineIndex={lineIndex}
									envKind={envKind}
									onLevelChange={(value) => updateStep(index, "level", value)}
									onRateChange={(value) => updateStep(index, "rate", value)}
									onSetSustain={() => setSustainStepForIndex(index)}
									onSetEnd={() => setEndStepForIndex(index)}
								/>
							),
						)}
					</div>
				</>
			)}
		</div>
	);
});

export default StepEnvelopeEditor;
