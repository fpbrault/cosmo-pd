import { glyphs } from "./glyphs";
import type { Readout } from "./LcdFeedback";

function clip(text: string, width: number) {
	const characters = Array.from(text.toUpperCase());
	return characters.length <= width
		? characters.join("")
		: `${characters.slice(0, width - 1).join("")}…`;
}
function row(left: string, right = "", limit = 34) {
	const suffix = clip(right, limit - 2);
	const space = limit - Array.from(suffix).length;
	const start = clip(left, space - (suffix ? 1 : 0));
	return start + " ".repeat(space - Array.from(start).length) + suffix;
}

function Characters({
	text,
	y,
	highlight,
}: {
	text: string;
	y: number;
	highlight?: Readout["highlight"];
}) {
	const chars = Array.from(text);
	const start =
		typeof highlight === "object"
			? highlight.start
			: highlight
				? y === 4
					? text.lastIndexOf(highlight)
					: text.indexOf(highlight)
				: -1;
	return (
		<g transform={`translate(7 ${y})`}>
			{chars.map((char, index) => {
				const path = glyphs.get(char);
				const inverse =
					start >= 0 &&
					index >= start &&
					index < start + (highlight?.length ?? 0);
				return (
					// biome-ignore lint/suspicious/noArrayIndexKey: Each key represents a fixed LCD column.
					<g key={index} transform={`translate(${index * 6} 0)`}>
						{inverse && <rect x="-.5" y="-1" width="6" height="9" />}
						{path === undefined ? (
							<text
								y="7"
								fontSize="7"
								textLength="5"
								lengthAdjust="spacingAndGlyphs"
							>
								{char}
							</text>
						) : (
							<path
								d={path}
								fill="currentColor"
								className={inverse ? "fill-[var(--lcd-glass)]" : undefined}
							/>
						)}
					</g>
				);
			})}
		</g>
	);
}

const segments = Array.from({ length: 16 }, (_, i) => i);

export function LcdGlass({
	title = "",
	status,
	label,
	value = "",
	highlight,
	meter,
	bipolar,
}: Readout) {
	// Keep the meter stationary as values grow from 9.1Hz to 200.0Hz.
	const labelWidth = Math.max(9, Array.from(label).length);
	const available = 34 - labelWidth - Math.max(7, Array.from(value).length) - 2;
	const bar = meter !== undefined && available >= 6;
	const pitch = 6 * Math.min(1, available / 16);
	const x = 7 + (labelWidth + 1) * 6;
	const count = Math.round((meter ?? 0) * 16);
	const bottom = row(label, value);
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 216 28"
			className="block h-full w-full fill-current"
			preserveAspectRatio="xMidYMid meet"
		>
			<Characters
				text={row(title, status)}
				y={4}
				highlight={status === "EDIT" ? "EDIT" : undefined}
			/>
			<Characters text={bottom} y={17} highlight={highlight} />
			{bar &&
				segments.map((i) => (
					<rect
						key={i}
						x={x + i * pitch}
						y={17}
						width={pitch - 1}
						height={7}
						opacity={
							(
								bipolar
									? i >= Math.min(count, 8) && i < Math.max(count, 8)
									: i < count
							)
								? 1
								: 0.16
						}
					/>
				))}
			{bar && bipolar && (
				<rect x={x + 8 * pitch - 1} y="16" width="1" height="9" />
			)}
		</svg>
	);
}
