import { useId } from "react";
import { useSynthStore } from "@/features/synth/synthStore";
import { useFxTraceParams } from "../../useFxTraceParams";
import { useFxSlotModule } from "../FxSlotModuleContext";
import EqBandControl from "./EqBandControl";
import { EQ_BANDS } from "./eqBands";
import { asNumber } from "./utils";

// Interpolate the eight gain settings without implying extra adjustable bands.
function gainPath(gains: number[]): string {
	const y = (index: number) => 12 - gains[index];
	let path = `M0 ${y(0)} H5`;
	for (let i = 1; i < gains.length; i++) {
		const x = i * 10;
		path += ` C${x} ${y(i - 1)} ${x} ${y(i)} ${x + 5} ${y(i)}`;
	}
	return `${path} H80`;
}

function GainCurve() {
	const id = useId();
	const { slot, params } = useFxSlotModule();
	const fx = useSynthStore((state) => state.fxSlots[slot]);
	const tempo = useSynthStore((state) => state.tempoBpm);
	const live = useFxTraceParams(fx, tempo, slot);
	const curve = (values: Record<string, unknown>) =>
		gainPath(EQ_BANDS.map(({ param }) => asNumber(values[param], 0)));
	const base = curve(params);
	const modulated =
		fx.type !== "empty" && live !== fx.params ? curve(live) : base;
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 80 24"
			preserveAspectRatio="none"
			className="pointer-events-none absolute inset-0 size-full"
			fill="none"
		>
			<defs>
				<linearGradient
					id={id}
					gradientUnits="userSpaceOnUse"
					x1="0"
					x2="0"
					y1="0"
					y2="24"
				>
					<stop stopColor="#34d399" stopOpacity=".45" />
					<stop offset=".5" stopColor="#34d399" stopOpacity=".08" />
					<stop offset="1" stopColor="#34d399" stopOpacity=".45" />
				</linearGradient>
			</defs>
			<path d={`${base} V12 H0 Z`} fill={`url(#${id})`} />
			<path
				d={base}
				vectorEffect="non-scaling-stroke"
				stroke="#55e4b5"
				strokeWidth="2"
			/>
			{modulated !== base && (
				<path
					d={modulated}
					vectorEffect="non-scaling-stroke"
					stroke="#f4e6cb"
					strokeDasharray="4 3"
					strokeWidth="1.5"
				/>
			)}
		</svg>
	);
}

export default function EqGraph() {
	return (
		<div className="bg-cz-body flex w-full flex-col rounded-lg border border-white/10 font-mono tabular-nums">
			<div className="relative mt-7 mr-3 mb-20 ml-10 flex-1">
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 size-full overflow-visible text-[11px]"
				>
					{[12, 9, 6, 3, 0, -3, -6, -9, -12].map((gain, i) => (
						<g key={gain}>
							<line
								y1={`${i * 12.5}%`}
								y2={`${i * 12.5}%`}
								x2="100%"
								stroke="white"
								opacity={gain === 0 ? 0.38 : gain % 6 === 0 ? 0.14 : 0.06}
							/>
							{gain % 6 === 0 && (
								<text
									x="-8"
									y={`${i * 12.5}%`}
									textAnchor="end"
									dominantBaseline="central"
									fill="#b2b4b4"
								>
									{gain > 0 ? "+" : ""}
									{gain}
								</text>
							)}
						</g>
					))}
				</svg>
				<GainCurve />
				<div className="absolute inset-0 grid grid-cols-8">
					{EQ_BANDS.map((band) => (
						<EqBandControl key={band.param} band={band} />
					))}
				</div>
				<div
					aria-hidden="true"
					className="absolute top-full -left-8 mt-5 flex flex-col gap-1 text-[11px] leading-5 text-white/55"
				>
					<span>Hz</span>
					<span>dB</span>
				</div>
			</div>
		</div>
	);
}
