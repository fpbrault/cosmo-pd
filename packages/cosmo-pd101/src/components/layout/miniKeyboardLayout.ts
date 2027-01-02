import type { PointerEvent as ReactPointerEvent } from "react";

export type KeyConfig = {
	note: number;
	label: string;
	black: boolean;
	left?: number;
};

export type KeyboardDimensions = {
	whiteKeys: KeyConfig[];
	blackKeys: KeyConfig[];
};

const WHITE_OFFSETS = [0, 2, 4, 5, 7, 9, 11] as const;
const WHITE_LABELS = ["C", "D", "E", "F", "G", "A", "B"] as const;
const NOTE_NAMES = [
	"C",
	"C#",
	"D",
	"D#",
	"E",
	"F",
	"F#",
	"G",
	"G#",
	"A",
	"A#",
	"B",
] as const;
const HALF_OCTAVE_WHITE_COUNT = 4; // C, D, E, F
const HALF_OCTAVE_MAX_SEMITONE = 5; // F
const BLACK_CONFIG = [
	{ offset: 1, label: "C#", boundary: 1 },
	{ offset: 3, label: "D#", boundary: 2 },
	{ offset: 6, label: "F#", boundary: 4 },
	{ offset: 8, label: "G#", boundary: 5 },
	{ offset: 10, label: "A#", boundary: 6 },
] as const;

function getKeyboardOctaveParts(octaves: number): {
	fullOctaves: number;
	hasHalfOctave: boolean;
} {
	const halfSteps = Math.max(0, Math.round(octaves * 2));
	return {
		fullOctaves: Math.floor(halfSteps / 2),
		hasHalfOctave: halfSteps % 2 === 1,
	};
}

export function getWhiteKeyCount(octaves: number): number {
	const { fullOctaves, hasHalfOctave } = getKeyboardOctaveParts(octaves);
	return (
		fullOctaves * WHITE_OFFSETS.length +
		(hasHalfOctave ? HALF_OCTAVE_WHITE_COUNT : 0)
	);
}

export function getKeyboardEndNote(startNote: number, octaves: number): number {
	const { fullOctaves, hasHalfOctave } = getKeyboardOctaveParts(octaves);
	if (fullOctaves === 0 && !hasHalfOctave) {
		return startNote;
	}
	return (
		startNote +
		fullOctaves * 12 +
		(hasHalfOctave ? HALF_OCTAVE_MAX_SEMITONE : -1)
	);
}

export function formatNoteName(note: number): string {
	const pitchClass = ((note % 12) + 12) % 12;
	const octave = Math.floor(note / 12) - 1;
	return `${NOTE_NAMES[pitchClass]}${octave}`;
}

export function buildKeyboardLayout(
	startNote: number,
	octaves: number,
): KeyboardDimensions {
	const whiteKeys: KeyConfig[] = [];
	const blackKeys: KeyConfig[] = [];
	const { fullOctaves, hasHalfOctave } = getKeyboardOctaveParts(octaves);
	const totalWhiteKeys = getWhiteKeyCount(octaves);

	if (totalWhiteKeys === 0) {
		return { whiteKeys, blackKeys };
	}

	for (let octave = 0; octave < fullOctaves; octave += 1) {
		const octaveBaseNote = startNote + octave * 12;
		const whiteBaseIndex = octave * WHITE_OFFSETS.length;

		for (let i = 0; i < WHITE_OFFSETS.length; i += 1) {
			whiteKeys.push({
				note: octaveBaseNote + WHITE_OFFSETS[i],
				label: WHITE_LABELS[i],
				black: false,
			});
		}

		for (const blackKey of BLACK_CONFIG) {
			const boundary = whiteBaseIndex + blackKey.boundary;
			blackKeys.push({
				note: octaveBaseNote + blackKey.offset,
				label: blackKey.label,
				black: true,
				left: (boundary / totalWhiteKeys) * 100,
			});
		}
	}

	if (hasHalfOctave) {
		const octaveBaseNote = startNote + fullOctaves * 12;
		const whiteBaseIndex = fullOctaves * WHITE_OFFSETS.length;

		for (let i = 0; i < HALF_OCTAVE_WHITE_COUNT; i += 1) {
			whiteKeys.push({
				note: octaveBaseNote + WHITE_OFFSETS[i],
				label: WHITE_LABELS[i],
				black: false,
			});
		}

		for (const blackKey of BLACK_CONFIG) {
			if (blackKey.offset > HALF_OCTAVE_MAX_SEMITONE) break;
			const boundary = whiteBaseIndex + blackKey.boundary;
			blackKeys.push({
				note: octaveBaseNote + blackKey.offset,
				label: blackKey.label,
				black: true,
				left: (boundary / totalWhiteKeys) * 100,
			});
		}
	}

	return { whiteKeys, blackKeys };
}

export function getBlackKeyWidthPercent(keyboardOctaves: number) {
	const totalWhiteKeys = getWhiteKeyCount(keyboardOctaves);
	return totalWhiteKeys > 0 ? 50 / totalWhiteKeys : 0;
}

export function getNoteVelocity(
	event: ReactPointerEvent<HTMLButtonElement> | PointerEvent,
): number {
	const target = event.target as HTMLElement;
	const keyElement = target.closest<HTMLElement>("[data-mini-note]");
	if (!keyElement) return 100;
	const rect = keyElement.getBoundingClientRect();
	const relativeY = (event.clientY - rect.top) / rect.height;
	return Math.max(1, Math.min(127, Math.round((1 - relativeY) * 127)));
}
