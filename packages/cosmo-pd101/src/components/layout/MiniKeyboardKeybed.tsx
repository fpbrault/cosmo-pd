import {
	type PointerEvent as ReactPointerEvent,
	useEffect,
	useRef,
} from "react";
import Button from "@/components/controls/Button";
import type { KeyConfig } from "./miniKeyboardLayout";

const WHITE_KEY_CLASS_NAME =
	"relative flex h-full flex-1 flex-col justify-end rounded-b-xs border border-cz-border/75 bg-white shadow-sm transition-all select-none";
const BLACK_KEY_CLASS_NAME =
	"absolute top-0 z-10 h-5/7 -translate-x-1/2 rounded-b-xs border border-cz-border/80 bg-cz-inset shadow-md transition-all select-none";

function PianoKey({
	note,
	label,
	active,
	activeOpacity = 1,
	black,
	left,
	widthPercent,
	onPointerDown,
	pcKeyLabel,
}: {
	note: number;
	label: string;
	active: boolean;
	activeOpacity?: number;
	black?: boolean;
	left?: number;
	widthPercent?: number;
	onPointerDown: (
		event: ReactPointerEvent<HTMLButtonElement>,
		note: number,
	) => void;
	pcKeyLabel?: string;
}) {
	const keyClassName = black ? BLACK_KEY_CLASS_NAME : WHITE_KEY_CLASS_NAME;
	const activeClassName = black
		? "!border-cz-tab-blue-dim"
		: "translate-y-px !border-cz-tab-blue-dim";

	const octave = Math.floor(note / 12) - 1;
	const noteName = `${label}${octave}`;
	const showOctaveLabel = !black && label === "C";
	const whitePcLabelClassName =
		"pointer-events-none select-none absolute bottom-1.5 left-1/2 -translate-x-1/2 text-center font-bold font-mono text-[0.68rem] text-cz-cream-dim leading-none";
	const blackPcLabelClassName =
		"pointer-events-none select-none absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center font-bold font-mono text-[0.7rem] text-cz-cream-dim leading-none";

	return (
		<Button
			type="button"
			aria-label={`Play ${label}`}
			className={`${keyClassName} ${active ? activeClassName : ""} touch-none`}
			data-mini-note={note}
			style={
				black && left !== undefined
					? { left: `${left}%`, width: `${widthPercent}%` }
					: undefined
			}
			onPointerDown={(event) => onPointerDown(event, note)}
		>
			{active ? (
				<span
					aria-hidden="true"
					className="bg-cz-tab-blue-dim pointer-events-none absolute inset-0 rounded-b-xs"
					data-mini-key-fill={note}
					style={{ opacity: activeOpacity }}
				/>
			) : null}
			{pcKeyLabel ? (
				<span
					aria-hidden="true"
					draggable={false}
					className={black ? blackPcLabelClassName : whitePcLabelClassName}
					data-mini-pc-label={note}
				>
					{pcKeyLabel}
				</span>
			) : null}
			{showOctaveLabel ? (
				<span
					aria-hidden="true"
					draggable={false}
					className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-center font-mono text-[0.72rem] leading-none font-semibold text-gray-500 select-none"
					data-mini-note-label={note}
				>
					{noteName}
				</span>
			) : null}
		</Button>
	);
}

type MiniKeyboardKeybedProps = {
	whiteKeys: KeyConfig[];
	blackKeys: KeyConfig[];
	blackKeyWidth: number;
	activeNotes: Set<number>;
	activeNoteOpacities?: Readonly<Record<number, number>>;
	onKeyPointerDown: (
		event: ReactPointerEvent<HTMLButtonElement>,
		note: number,
	) => void;
	pcKeyLabels?: Record<number, string>;
};

export default function MiniKeyboardKeybed({
	whiteKeys,
	blackKeys,
	blackKeyWidth,
	activeNotes,
	activeNoteOpacities,
	onKeyPointerDown,
	pcKeyLabels,
}: MiniKeyboardKeybedProps) {
	const keybedRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const element = keybedRef.current;
		if (!element) return;

		const preventNativeTouchSelection = (event: Event) => {
			if (event.cancelable) {
				event.preventDefault();
			}
		};

		element.addEventListener("touchstart", preventNativeTouchSelection, {
			passive: false,
		});
		element.addEventListener("selectstart", preventNativeTouchSelection);
		element.addEventListener("contextmenu", preventNativeTouchSelection);

		return () => {
			element.removeEventListener("touchstart", preventNativeTouchSelection);
			element.removeEventListener("selectstart", preventNativeTouchSelection);
			element.removeEventListener("contextmenu", preventNativeTouchSelection);
		};
	}, []);

	return (
		<div
			ref={keybedRef}
			className="border-cz-border/70 bg-cz-inset relative h-full min-w-0 flex-1 touch-none overflow-hidden rounded-none border border-x-0 border-b-0 px-2 select-none"
		>
			<div className="border-cz-border/65 bg-cz-surface relative flex h-full gap-0.5 overflow-hidden rounded-md border p-1">
				{whiteKeys.map((key) => (
					<PianoKey
						key={key.note}
						note={key.note}
						label={key.label}
						active={activeNotes.has(key.note)}
						activeOpacity={activeNoteOpacities?.[key.note]}
						onPointerDown={onKeyPointerDown}
						pcKeyLabel={pcKeyLabels?.[key.note]}
					/>
				))}
				{blackKeys.map((key) => (
					<PianoKey
						key={key.note}
						note={key.note}
						label={key.label}
						black
						left={key.left}
						widthPercent={blackKeyWidth}
						active={activeNotes.has(key.note)}
						activeOpacity={activeNoteOpacities?.[key.note]}
						onPointerDown={onKeyPointerDown}
						pcKeyLabel={pcKeyLabels?.[key.note]}
					/>
				))}
			</div>
		</div>
	);
}
