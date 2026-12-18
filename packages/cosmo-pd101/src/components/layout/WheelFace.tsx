import { useId } from "react";

interface WheelFaceProps {
	position: number;
	centered: boolean;
}

// Project evenly spaced ribs around a cylinder. Keep the grip visible at both stops.
function ribPath(grip: number): string {
	const phase = Math.asin((grip - 50) / 42);
	const spacing = 0.052;
	const limit = 1.29;
	let path = "";
	for (
		let i = Math.ceil((-limit - phase) / spacing);
		i * spacing + phase <= limit;
		i++
	) {
		const y = 50 + 42 * Math.sin(phase + i * spacing);
		path += `M13 ${y.toFixed(2)}h20`;
	}
	return path;
}

export default function WheelFace({ position, centered }: WheelFaceProps) {
	const id = useId();
	const grip = 85 - position * 0.7;
	return (
		<svg
			aria-hidden="true"
			viewBox="5 0 36 100"
			preserveAspectRatio="none"
			className="pointer-events-none absolute inset-0 h-full w-full"
		>
			<defs>
				<linearGradient id={id} x2="0" y2="1">
					<stop stopColor="#111315" />
					<stop offset=".16" stopColor="#45494b" />
					<stop offset=".3" stopColor="#737678" />
					<stop offset=".5" stopColor="#414548" />
					<stop offset=".7" stopColor="#262a2b" />
					<stop offset="1" stopColor="#050607" />
				</linearGradient>
			</defs>
			<rect
				x="9.5"
				y="2"
				width="27"
				height="96"
				fill="#050506"
				stroke="#363636"
			/>
			<path d="M9 1h28l-2 4H11Z" fill="#272729" />
			<path d="M10 94h26l1 4H9Z" fill="#575859" />
			<rect x="13" y="9" width="20" height="81" rx="1" fill={`url(#${id})`} />
			<path d={ribPath(grip)} stroke="#090a0b" strokeOpacity=".7" />
			<g transform={`translate(13 ${grip})`}>
				<rect y="-5" width="20" height="10" rx=".7" fill="#090a0c" />
				<path d="M1 -4.5h18M1 4.5h18" stroke="#44474a" />
				<path d="M0 0h20" stroke="#a6a8a6" strokeWidth="1.5" />
			</g>
			{centered && (
				<path
					d="M38 47h2.5L39.25 9ZM38 53h2.5L39.25 91Z"
					stroke="#d5d2ca"
					strokeWidth=".9"
					fill="none"
				/>
			)}
		</svg>
	);
}
