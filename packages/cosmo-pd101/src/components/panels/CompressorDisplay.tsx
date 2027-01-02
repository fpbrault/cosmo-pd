import { useEffect, useRef } from "react";
import { useScopeContext } from "@/context/ScopeContext";

const floor = -60;
const ceiling = 6;
const ticks = [-48, -36, -24, -12, 0];
const position = (db: number) => (100 * (db - floor)) / (ceiling - floor);
const y = (db: number) => 100 - position(db);
const frames = 120;
const period = 1000 / 30;
const accent = "#ff9c46";

function peak(samples: Float32Array) {
	let value = 0;
	for (const sample of samples)
		if (Number.isFinite(sample)) value = Math.max(value, Math.abs(sample));
	return value;
}

// The shared scope is the synth output. Neither the history nor the meter
// represents gain reduction at an individual insert.
function OutputHistory({ compact }: { compact: boolean }) {
	const { analyserNodeRef, subscribeScopeFrames } = useScopeContext();
	const history = useRef<SVGPathElement>(null);
	const meter = useRef<SVGRectElement>(null);
	const hold = useRef<SVGLineElement>(null);
	const reading = useRef<SVGTextElement>(null);
	useEffect(() => {
		let buffer = new Float32Array(0);
		const levels = new Float32Array(frames);
		let idle = 0,
			pending = -1,
			lastSampleAt = -Infinity,
			lastPeak = 0,
			last = 0,
			held = floor,
			holdUntil = 0,
			shown = floor,
			frame = 0;
		const unsubscribe = subscribeScopeFrames?.((scopeFrame) => {
			const framePeak =
				typeof scopeFrame.peak === "number" && Number.isFinite(scopeFrame.peak)
					? Math.abs(scopeFrame.peak)
					: peak(scopeFrame.samples);
			pending = Math.max(pending, framePeak);
		});
		function draw(now: number) {
			frame = requestAnimationFrame(draw);
			if (now - last < period - 1) return;
			const dt = Math.min(500, now - last);
			last = now;
			const analyser = analyserNodeRef.current;
			if (
				!subscribeScopeFrames &&
				analyser &&
				analyser.context.state === "running"
			) {
				if (buffer.length !== analyser.fftSize)
					buffer = new Float32Array(analyser.fftSize);
				analyser.getFloatTimeDomainData(buffer);
				pending = peak(buffer);
			}
			// A delayed host frame is different from a silent frame. Bridge short
			// scheduling gaps while letting explicit zeros through immediately.
			if (pending >= 0) {
				lastSampleAt = now;
				lastPeak = pending;
			} else {
				pending = now - lastSampleAt < 90 ? lastPeak : 0;
			}
			if (pending > 0) idle = 0;
			else if (idle++ > frames) return;
			const db = Math.min(ceiling, Math.max(floor, 20 * Math.log10(pending)));
			pending = -1;
			shown = Math.max(db, shown - dt * 0.055);
			if (db >= held) {
				held = db;
				holdUntil = now + 650;
			} else if (now > holdUntil) held = Math.max(db, held - dt * 0.034);
			meter.current?.setAttribute("y", String(y(shown)));
			meter.current?.setAttribute("height", String(position(shown)));
			hold.current?.setAttribute("y1", String(y(held)));
			hold.current?.setAttribute("y2", String(y(held)));
			if (reading.current)
				reading.current.textContent = held <= floor ? "−∞" : held.toFixed(1);
			levels.copyWithin(0, 1);
			levels[frames - 1] = position(db);
			let path = "M0 100";
			for (let i = 0; i < frames; i++)
				path += ` L${i} ${(100 - levels[i]).toFixed(1)}`;
			history.current?.setAttribute("d", `${path} V100 Z`);
		}
		frame = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(frame);
			unsubscribe?.();
		};
	}, [analyserNodeRef, subscribeScopeFrames]);
	return (
		<>
			<svg
				aria-hidden="true"
				className="absolute inset-0 size-full"
				viewBox={`0 0 ${frames - 1} 100`}
				preserveAspectRatio="none"
			>
				<path
					ref={history}
					fill="#68c6dd"
					fillOpacity=".24"
					stroke="#80d2e9"
					strokeOpacity=".75"
					strokeWidth="1"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
			<div
				className={`absolute inset-y-0 flex flex-col items-center ${compact ? "-right-2 w-1.5" : "-right-14 w-10"}`}
			>
				{!compact && (
					<span className="text-cz-cream/70 font-mono text-[10px]">OUT</span>
				)}
				<svg
					aria-label="Synth output peak in dBFS"
					role="img"
					viewBox="0 0 10 100"
					preserveAspectRatio="none"
					className="h-full min-h-0 w-full max-w-4 flex-1 rounded-sm bg-black/60"
				>
					<rect ref={meter} width="10" fill="#75d4e8" />
					<line ref={hold} x2="10" stroke="white" strokeWidth="1.2" />
					<line
						y1={y(0)}
						y2={y(0)}
						x2="10"
						stroke="#fc765e"
						strokeWidth=".65"
					/>
				</svg>
				{!compact && (
					<svg aria-hidden="true" width="46" height="16" className="shrink-0">
						<text
							ref={reading}
							x="23"
							y="12"
							textAnchor="middle"
							fill="#b4e6f2"
							fontSize="11"
							fontFamily="monospace"
						>
							−∞
						</text>
					</svg>
				)}
			</div>
		</>
	);
}

export default function CompressorDisplay({
	params,
	compact,
}: {
	params: Record<string, unknown>;
	compact: boolean;
}) {
	const threshold = Number(params.thresholdDb ?? -12);
	const ratio = Math.max(1, Number(params.ratio ?? 4));
	const makeup = Number(params.makeupDb ?? 0);
	const knee = position(threshold);
	const end = threshold + (ceiling - threshold) / ratio + makeup;
	return (
		<div
			className={
				compact
					? "h-10 w-[15%] shrink-0 pr-2"
					: "bg-cz-body min-h-16 flex-1 rounded-md py-3 pr-16 pl-10"
			}
		>
			<div className="relative size-full">
				<OutputHistory compact={compact} />
				<svg
					aria-label="Compressor transfer curve"
					role="img"
					viewBox="0 0 100 100"
					preserveAspectRatio="none"
					className="absolute inset-0 size-full"
					fill="none"
				>
					{ticks.map((t) => (
						<path
							key={t}
							d={`M0 ${y(t)}H100 M${position(t)} 0V100`}
							stroke="#aaacb5"
							strokeOpacity=".17"
							vectorEffect="non-scaling-stroke"
						/>
					))}
					<path
						d="M0 100L100 0"
						stroke="#ddd"
						strokeOpacity=".4"
						strokeDasharray="4 4"
						vectorEffect="non-scaling-stroke"
					/>
					<path
						d={`M0 ${y(threshold)}H100 M${knee} 100V0`}
						stroke={accent}
						strokeDasharray="4 4"
						strokeOpacity=".6"
						vectorEffect="non-scaling-stroke"
					/>
					<path
						d={`M0 ${y(floor + makeup)} L${knee} ${y(threshold + makeup)} L100 ${y(end)}`}
						stroke={accent}
						strokeWidth={compact ? 1.4 : 2.4}
						vectorEffect="non-scaling-stroke"
					/>
				</svg>
				{!compact && (
					<>
						<svg
							className="absolute inset-y-0 -left-10 h-full w-9"
							aria-hidden="true"
						>
							{ticks.map((t) => (
								<text
									key={t}
									x="90%"
									y={`${y(t)}%`}
									dominantBaseline="middle"
									textAnchor="end"
									fontSize="10"
									fontFamily="monospace"
									fill="#a8a6a0"
								>
									{t}
								</text>
							))}
						</svg>
						<div className="absolute top-1 left-2 rounded-sm bg-black/70 px-2 py-1 font-mono text-[11px] text-orange-300">
							THR {threshold.toFixed(1)} dB · {ratio.toFixed(1)}:1
						</div>
					</>
				)}
			</div>
		</div>
	);
}
