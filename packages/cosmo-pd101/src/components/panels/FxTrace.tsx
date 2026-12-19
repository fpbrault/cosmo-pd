import { useHostTransport } from "@/features/synth/hooks/useHostTransport";
import { useSynthStore } from "@/features/synth/synthStore";
import CompressorDisplay from "./CompressorDisplay";
import { FX_UI_META } from "./drawer-modules/fxSlotModuleConfig";
import { trace } from "./fxTracePoints";
import { useFxTraceParams } from "./useFxTraceParams";

export default function FxTrace({
	slot,
	compact,
}: {
	slot: number;
	compact: boolean;
}) {
	const fx = useSynthStore((s) => s.fxSlots[slot]);
	const transport = useHostTransport();
	const bpm = useSynthStore((s) => s.tempoBpm);
	const tempo =
		transport.available && transport.tempo > 0 ? transport.tempo : bpm;
	const params = useFxTraceParams(fx, tempo, slot);
	if (fx.type === "empty") return null;
	if (fx.type === "compressor")
		return <CompressorDisplay compact={compact} params={params} />;
	return (
		<div
			className={
				compact
					? "flex h-10 w-[15%] shrink-0 gap-1"
					: "flex min-h-16 w-full flex-1 gap-2"
			}
		>
			<div className="relative min-w-0 flex-1">
				{fx.type === "phaseMod" && (
					<span className="text-cz-cream/70 absolute top-0 left-1 font-mono text-[0.55rem]">
						{fx.params.pmPre ? "PRE" : "POST"}
					</span>
				)}
				<svg
					aria-hidden="true"
					viewBox="0 0 320 100"
					preserveAspectRatio="none"
					className={compact ? "size-full" : "bg-cz-body size-full rounded-md"}
					fill="none"
					stroke={FX_UI_META[fx.type].color}
				>
					<path
						opacity=".2"
						strokeWidth=".5"
						d="M0 50H320 M80 0V100 M160 0V100 M240 0V100"
					/>
					{(fx.type === "chorus" || fx.type === "junoChorus"
						? [-1, 0, 1]
						: [0]
					).map((offset) => (
						<polyline
							key={offset}
							vectorEffect="non-scaling-stroke"
							strokeWidth="1.7"
							points={trace(fx.type, params, tempo, offset)}
						/>
					))}
				</svg>
			</div>
		</div>
	);
}
