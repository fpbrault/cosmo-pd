import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import type { StepEnvData } from "@/lib/synth/bindings/synth";
import { drawEnvPreview, normalizeEnvelope } from "./stepEnvelopeGeometry";

interface StepEnvelopePreviewProps {
	env: StepEnvData;
	color: string;
	title: string;
	kind?: "dco" | "dcw" | "dca";
	active?: boolean;
	onClick: () => void;
}

export const StepEnvelopePreview = memo(function StepEnvelopePreview({
	env,
	color,
	title,
	kind,
	active = false,
	onClick,
}: StepEnvelopePreviewProps) {
	const { t } = useTranslation("synth");
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const normalizedEnv = useMemo(() => normalizeEnvelope(env), [env]);
	const drawPreview = useCallback(() => {
		if (canvasRef.current) {
			drawEnvPreview(canvasRef.current, normalizedEnv, color, null, [], true);
		}
	}, [color, normalizedEnv]);
	const tooltip = t("tooltips.phaseLine.envelope", { title });
	const hoverHandlers = useHoverInfoHandlers(tooltip);

	useEffect(() => {
		drawPreview();
		const canvas = canvasRef.current;
		if (!canvas || typeof ResizeObserver === "undefined") {
			return;
		}

		const observer = new ResizeObserver(drawPreview);
		observer.observe(canvas);
		return () => observer.disconnect();
	}, [drawPreview]);

	return (
		<button
			type="button"
			onClick={onClick}
			data-kind={kind}
			aria-pressed={active}
			aria-label={t("tooltips.phaseLine.envelopeAria", { title })}
			title={tooltip}
			data-hover-info={tooltip}
			{...hoverHandlers}
			className={`group bg-cz-inset/80 focus:ring-cz-light-blue min-w-0 rounded-md border p-1.5 transition-colors focus:ring-1 focus:outline-none data-[kind=dca]:text-[#ff944a] data-[kind=dco]:text-[#b4d548] data-[kind=dcw]:text-[#76b4ff] ${
				active
					? "border-current ring-1 ring-current"
					: "border-cz-border/70 hover:border-cz-cream/50"
			}`}
		>
			<canvas
				ref={canvasRef}
				width={220}
				height={50}
				className="block h-10 w-full rounded bg-black/25 @max-[780px]:hidden"
			/>
			<div className="mt-1 flex items-center justify-between gap-2 px-0.5">
				<span className="text-cz-cream-dim group-hover:text-cz-cream truncate text-[0.62rem] font-semibold tracking-[0.18em] uppercase">
					{title}
					{kind && (
						<span className="hidden @min-[580px]:inline">
							{" "}
							/ {t(`tooltips.phaseLine.${kind}`)}
						</span>
					)}
				</span>
				<span className="shrink-0 text-[0.62rem] font-bold uppercase">
					{t("tooltips.phaseLine.steps", { count: normalizedEnv.stepCount })}
				</span>
			</div>
		</button>
	);
});
