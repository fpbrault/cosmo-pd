import type { ScopeColorTheme, ScopeThemePalette } from "./types";

type Rgb = { r: number; g: number; b: number };
export type RgbVec3 = readonly [number, number, number];
const hexRgbCache = new Map<string, Rgb | null>();
const hexRgbNormCache = new Map<string, RgbVec3>();

function parseHexRgb(color: string): Rgb | null {
	const cached = hexRgbCache.get(color);
	if (cached !== undefined) return cached;
	const hex = color.startsWith("#") ? color.slice(1) : color;
	let parsed: Rgb | null = null;
	if (hex.length === 3) {
		parsed = {
			r: Number.parseInt(hex[0] + hex[0], 16),
			g: Number.parseInt(hex[1] + hex[1], 16),
			b: Number.parseInt(hex[2] + hex[2], 16),
		};
	} else if (hex.length >= 6) {
		parsed = {
			r: Number.parseInt(hex.slice(0, 2), 16),
			g: Number.parseInt(hex.slice(2, 4), 16),
			b: Number.parseInt(hex.slice(4, 6), 16),
		};
	}
	hexRgbCache.set(color, parsed);
	return parsed;
}

export function parseHexRgbNormalized(color: string): RgbVec3 {
	const cached = hexRgbNormCache.get(color);
	if (cached) return cached;
	const rgb = parseHexRgb(color);
	const norm: RgbVec3 = rgb
		? [rgb.r / 255, rgb.g / 255, rgb.b / 255]
		: [0, 0, 0];
	hexRgbNormCache.set(color, norm);
	return norm;
}

export function withAlpha(color: string, alpha: number): string {
	const clampedAlpha = Math.max(0, Math.min(1, alpha));
	const rgb = parseHexRgb(color);
	if (!rgb) return color;
	return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clampedAlpha})`;
}

export function getScopeThemePalette(
	theme: ScopeColorTheme,
): ScopeThemePalette {
	if (theme === "amber") {
		return {
			theme,
			background: "#100804",
			backgroundOverlay: "#160b05",
			grid: "#7a3d12",
			centerLine: "#bf6b1d",
			accent: "#ffb24a",
			accentSoft: "#ffd28a",
			accentDim: "#8a4e1e",
			glow: "#ffc15f",
			light: "#fff4d6",
			accentSecondary: "#ff7048",
			warm: "#ff8a2a",
			dim: "#ffd28a",
			medium: "#e98937",
			bright: "#ffe59a",
			alert: "#ff7048",
			highlight: "#fff0bf",
			soft: "#7a3d12",
			spectrogramLow: "#3a1708",
			spectrogramMid: "#ff8a2a",
			spectrogramHigh: "#fff0bf",
		};
	}

	if (theme === "jade") {
		return {
			theme,
			background: "#091815",
			backgroundOverlay: "#102420",
			grid: "#23433b",
			centerLine: "#40695c",
			accent: "#a8d6bd",
			accentSoft: "#c9ecd8",
			accentDim: "#477b69",
			glow: "#85d8b2",
			light: "#edfff5",
			accentSecondary: "#67cabb",
			warm: "#d7d697",
			dim: "#83bba3",
			medium: "#95d3b6",
			bright: "#d6f8e3",
			alert: "#f6b78f",
			highlight: "#e2ffef",
			soft: "#528878",
			spectrogramLow: "#14352d",
			spectrogramMid: "#58b69a",
			spectrogramHigh: "#e2ffef",
		};
	}

	if (theme === "plasma") {
		return {
			theme,
			background: "#08051a",
			backgroundOverlay: "#120a2f",
			grid: "#4730a3",
			centerLine: "#8f61ff",
			accent: "#9ef7ff",
			accentSoft: "#c0fbff",
			accentDim: "#315f99",
			glow: "#9ef7ff",
			light: "#e9fdff",
			accentSecondary: "#ff61d8",
			warm: "#ff8f3d",
			dim: "#c0fbff",
			medium: "#ffb46b",
			bright: "#ffdc69",
			alert: "#ff61d8",
			highlight: "#fff0ad",
			soft: "#5c3fd8",
			spectrogramLow: "#21124d",
			spectrogramMid: "#ff61d8",
			spectrogramHigh: "#fff0ad",
		};
	}

	return {
		theme,
		background: "#051005",
		backgroundOverlay: "#000802",
		grid: "#007800",
		centerLine: "#1a8f1a",
		accent: "#7cff7c",
		accentSoft: "#b8ffb8",
		accentDim: "#347a34",
		glow: "#7cff7c",
		light: "#ddffdd",
		accentSecondary: "#b8ffb8",
		warm: "#a8ffa8",
		dim: "#9cff9c",
		medium: "#a5ff98",
		bright: "#d6ffd6",
		alert: "#b8ffb8",
		highlight: "#ecffec",
		soft: "#46be82",
		spectrogramLow: "#063806",
		spectrogramMid: "#7cff7c",
		spectrogramHigh: "#ecffec",
	};
}
