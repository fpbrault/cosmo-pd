import {
	type CSSProperties,
	type ReactNode,
	type RefObject,
	useId,
} from "react";
import {
	DEFAULT_ARC_GEOMETRY,
	describeArc,
	describeValuePath,
	modTargetPoint,
	polarToCartesian,
	valueToAngle,
} from "./knobGeometry";

export type KnobVariant = "default" | "accent" | "muted" | "light" | "dark";

export interface KnobViewProps {
	normalizedValue: number;
	/** Pre-computed normalized position of the bipolar zero crossing, or null. */
	bipolarNorm?: number | null;
	/** Normalized position of the modulated value; renders animated mod dot when set. */
	modulatedNorm?: number;
	variant?: KnobVariant;
	/** Escape-hatch raw CSS color; sets the arc color and the accent variant’s face. */
	colorOverride?: string;
	/** Pixel width and height of the rendered knob. */
	size?: number;
	hovered?: boolean;
	modTrailDuration?: number;
	/** HTML content rendered as a centered overlay on top of the SVG face. */
	htmlOverlay?: ReactNode;
	/** Forwarded ref for the inner SVG element (used by useKnobInteraction for coordinate transforms). */
	svgRef?: RefObject<SVGSVGElement>;
	midiLearnState?: "available" | "mapped" | "targeted" | null;
}

export default function KnobView({
	normalizedValue,
	bipolarNorm = null,
	modulatedNorm,
	variant = "default",
	colorOverride,
	size = 64,
	hovered = false,
	modTrailDuration = 220,
	htmlOverlay,
	svgRef,
	midiLearnState = null,
}: KnobViewProps) {
	const _uid = useId().replace(/:/g, "");

	const {
		cx,
		cy,
		radius,
		trackWidth,
		viewBoxSize,
		startAngle,
		sweepAngle,
		modOrbitRadius,
	} = DEFAULT_ARC_GEOMETRY;

	const safeNormalizedValue = Number.isFinite(normalizedValue)
		? normalizedValue
		: 0;
	const safeModulatedNorm =
		modulatedNorm !== undefined && Number.isFinite(modulatedNorm)
			? modulatedNorm
			: undefined;
	const trailDuration = Number.isFinite(modTrailDuration)
		? modTrailDuration > 0
			? Math.max(60, modTrailDuration)
			: 0
		: 220;

	const indicatorAngle = valueToAngle(
		safeNormalizedValue,
		startAngle,
		sweepAngle,
	);
	const thinTrackWidth = Math.max(1, trackWidth - 2);
	const thickTrackWidth = trackWidth - 1;
	const currentTrackWidth = hovered ? thickTrackWidth : thinTrackWidth;

	const trackPath = describeArc(
		cx,
		cy,
		radius,
		startAngle,
		startAngle + sweepAngle,
	);
	const valuePath = describeValuePath(
		safeNormalizedValue,
		bipolarNorm,
		DEFAULT_ARC_GEOMETRY,
	);
	const modulatedPoint =
		safeModulatedNorm !== undefined
			? modTargetPoint(safeModulatedNorm, DEFAULT_ARC_GEOMETRY)
			: null;
	const modulatedTrailPath =
		safeModulatedNorm !== undefined &&
		Math.abs(safeModulatedNorm - safeNormalizedValue) >= 0.0008
			? (() => {
					const baseAngle = valueToAngle(
						safeNormalizedValue,
						startAngle,
						sweepAngle,
					);
					const modulatedAngle = valueToAngle(
						safeModulatedNorm,
						startAngle,
						sweepAngle,
					);
					const [from, to] =
						safeModulatedNorm >= safeNormalizedValue
							? [baseAngle, modulatedAngle]
							: [modulatedAngle, baseAngle];
					return describeArc(cx, cy, modOrbitRadius, from, to);
				})()
			: "";

	const centerTick =
		bipolarNorm !== null
			? (() => {
					const angle = valueToAngle(bipolarNorm, startAngle, sweepAngle);
					const outer = polarToCartesian(
						cx,
						cy,
						radius + currentTrackWidth / 2 + 1,
						angle,
					);
					const inner = polarToCartesian(
						cx,
						cy,
						radius - currentTrackWidth / 2 - 1,
						angle,
					);
					return { outer, inner };
				})()
			: null;

	const overrideStyle: CSSProperties | undefined = colorOverride
		? ({
				"--knob-value-color": colorOverride,
				"--knob-indicator-color": colorOverride,
			} as CSSProperties)
		: undefined;

	// Calculate knob body dimensions - centered at arc center (cx, cy)
	const knobBodyRadius = radius - 2;
	const accent = variant === "accent";
	const faceTop = accent
		? "color-mix(in srgb, var(--knob-value-color) 92%, white)"
		: "#424245";
	const faceBottom = accent
		? "color-mix(in srgb, var(--knob-value-color) 74%, black)"
		: "#242426";
	const midiLearnRingColor =
		midiLearnState === "mapped"
			? "rgba(192, 132, 252, 0.96)"
			: "rgba(56, 221, 255, 0.96)";
	const midiLearnDiskRadius = knobBodyRadius + 3.5;
	const midiLearnDiskOpacity = 0.6;
	const bottomCropPx = 12;

	return (
		<div
			className={`relative knob-variant-${variant}`}
			style={{ width: size, height: size, ...overrideStyle }}
		>
			<svg
				ref={svgRef}
				className="overflow-visible"
				width={size}
				height={size - bottomCropPx}
				viewBox={`0 0 ${viewBoxSize} ${viewBoxSize - bottomCropPx}`}
				role="presentation"
				aria-hidden="true"
			>
				{/* SVG Definitions: Filters and Gradients */}
				<defs>
					{/* Soft drop shadow for the knob base */}
					<filter
						id={`knob-shadow-${_uid}`}
						x="-40%"
						y="-40%"
						width="180%"
						height="180%"
					>
						<feDropShadow
							dx="0"
							dy="1.2"
							stdDeviation="1.15"
							floodColor="#000"
							floodOpacity="0.52"
						/>
					</filter>

					{/* Knob body gradient */}
					<linearGradient
						id={`knob-grad-body-${_uid}`}
						x1="0%"
						y1="0%"
						x2="0%"
						y2="100%"
					>
						<stop offset="0%" stopColor={faceTop} />
						<stop offset="100%" stopColor={faceBottom} />
					</linearGradient>
					<linearGradient
						id={`knob-bevel-${_uid}`}
						x1="0%"
						x2="0%"
						y1="0%"
						y2="100%"
					>
						<stop
							offset="0%"
							stopColor={
								accent
									? "color-mix(in srgb, var(--knob-value-color) 62%, white)"
									: "#88888b"
							}
						/>
						<stop
							offset="55%"
							stopColor={accent ? "var(--knob-value-color)" : "#404043"}
						/>
						<stop offset="100%" stopColor="#19191b" />
					</linearGradient>
				</defs>

				{/* Background Track Arc (Thin, grey) */}
				<path
					d={trackPath}
					fill="none"
					stroke="var(--knob-track-color)"
					strokeLinecap="round"
					strokeWidth={currentTrackWidth}
				/>

				{/* Value Arc (Thicker, colored) */}
				{valuePath && (
					<path
						d={valuePath}
						fill="none"
						stroke="var(--knob-value-color)"
						strokeLinecap={bipolarNorm !== null ? "butt" : "round"}
						strokeWidth={currentTrackWidth}
					/>
				)}

				{/* Center tick for bipolar mode */}
				{centerTick && (
					<line
						x1={centerTick.inner.x}
						y1={centerTick.inner.y}
						x2={centerTick.outer.x}
						y2={centerTick.outer.y}
						stroke="var(--knob-track-color)"
						strokeWidth="1.5"
						strokeLinecap="round"
					/>
				)}

				{/* Modulation Arc Trail */}
				{safeModulatedNorm !== undefined && trailDuration > 0 && (
					<>
						{modulatedTrailPath ? (
							<path
								d={modulatedTrailPath}
								fill="none"
								stroke="var(--knob-value-color)"
								strokeWidth="2"
								strokeLinecap="round"
								strokeOpacity="0.55"
							/>
						) : null}
						{modulatedPoint ? (
							<circle
								cx={modulatedPoint.x}
								cy={modulatedPoint.y}
								r="2.1"
								fill="var(--knob-value-color)"
								fillOpacity="0.95"
							/>
						) : null}
					</>
				)}

				{midiLearnState ? (
					<circle
						cx={cx}
						cy={cy}
						r={midiLearnDiskRadius}
						fill={midiLearnRingColor}
						opacity={midiLearnDiskOpacity}
					/>
				) : null}

				{/* 3D Knob Body */}
				<circle
					cx={cx}
					cy={cy}
					r={knobBodyRadius}
					data-knob-body=""
					fill={`url(#knob-grad-body-${_uid})`}
					filter={`url(#knob-shadow-${_uid})`}
					stroke="#101011"
					strokeWidth="1.1"
				/>
				<circle
					cx={cx}
					cy={cy}
					r={knobBodyRadius - 0.8}
					fill="white"
					fillOpacity={hovered ? 0.1 : 0}
					stroke={`url(#knob-bevel-${_uid})`}
					strokeWidth=".65"
				/>

				{/* Indicator Tick on Knob Body */}
				<g transform={`rotate(${indicatorAngle + 90} ${cx} ${cy})`}>
					<line
						x1={cx}
						y1={cy - knobBodyRadius + 1.8}
						x2={cx}
						y2={cy - knobBodyRadius + 7.2}
						stroke="#fff9eb"
						strokeWidth={size < 55 ? 2 : 1.6}
						strokeLinecap="butt"
					/>
				</g>
			</svg>

			{htmlOverlay && (
				<div className="pointer-events-none absolute inset-0 flex items-center justify-center">
					{htmlOverlay}
				</div>
			)}
		</div>
	);
}
