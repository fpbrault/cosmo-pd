import { AutoScopePhaseLock } from "@/components/panels/analysis/scope-visualizations/autoScopePhaseLock";
import { strokeGlowPath } from "@/components/panels/analysis/scope-visualizations/canvas";
import { withAlpha } from "@/components/panels/analysis/scope-visualizations/palette";
import type { ScopeThemePalette } from "@/components/panels/analysis/scope-visualizations/types";
import {
	calculateLogFrequencyBands,
	resampleFrequencyBins,
	resampleLogSpectrumBins,
	resampleWaveformWindow,
} from "@/components/performance/audioSpectrum";
import type { VisualizationCanvasTarget } from "@/lib/canvasRenderTarget";
import type { VisualizationMode } from "./visualizationModes";

export type VisualizationAudioFrame = {
	samples: Float32Array | Uint8Array;
	sampleRate: number;
	hz: number;
	frequencyBins?: Uint8Array;
	/** Already log-spaced 0..255 spectrum bins from native Rust FFT. */
	logSpectrumBins?: Uint8Array;
	/** True when `samples` is already phase-locked & windowed for `waveformCycles`. */
	prewindowed?: boolean;
	/** Number of cycles covered by `samples` when `prewindowed` is true. */
	waveformCycles?: number;
	/** Monotonic frame sequence counter when provided by native analyzer. */
	seq?: number;
	/** Precomputed audio peak amplitude. */
	peak?: number;
	/** True when native analyzer reports silence. */
	silent?: boolean;
};

export type HistoryProfile = {
	bandCount: number;
	waveformPointCount: number;
	rowCount: number;
	glowBlur: number;
};

export type HistoryRendererState = {
	/** Ring buffer storage (oldest at `(head - count + capacity) % capacity`). */
	history: Float32Array[];
	head: number;
	count: number;
	capacity: number;
	phaseLock: AutoScopePhaseLock;
	mode: VisualizationMode | null;
	lastFrameAt: number;
	rowColorsKey: string;
	rowColors: string[];
};

const SCOPE_VERTICAL_SCALE = 6;

export const createHistoryRendererState = (): HistoryRendererState => ({
	history: [],
	head: 0,
	count: 0,
	capacity: 0,
	phaseLock: new AutoScopePhaseLock(),
	mode: null,
	lastFrameAt: Number.NEGATIVE_INFINITY,
	rowColorsKey: "",
	rowColors: [],
});

export const resetHistoryRendererState = (
	state: HistoryRendererState,
	mode: VisualizationMode,
) => {
	state.history.length = 0;
	state.head = 0;
	state.count = 0;
	state.capacity = 0;
	state.phaseLock.reset();
	state.mode = mode;
	state.lastFrameAt = Number.NEGATIVE_INFINITY;
};

const shapeScopeValuesInPlace = (values: Float32Array): Float32Array => {
	for (let index = 0; index < values.length; index++) {
		values[index] = Math.tanh((values[index] ?? 0) * SCOPE_VERTICAL_SCALE);
	}
	return values;
};

/**
 * Push a new history row into `state`'s ring buffer without shifting arrays or
 * allocating new `Float32Array` buffers once warmed up.
 */
export const pushHistoryValues = ({
	mode,
	frame,
	cycles,
	profile,
	state,
}: {
	mode: "scopeHistory" | "spectrumWaterfall";
	frame: VisualizationAudioFrame;
	cycles: number;
	profile: HistoryProfile;
	state: HistoryRendererState;
}): void => {
	const targetCapacity = Math.max(1, profile.rowCount);
	const rowLength =
		mode === "spectrumWaterfall"
			? Math.max(1, profile.bandCount)
			: Math.max(1, profile.waveformPointCount);

	if (state.capacity !== targetCapacity) {
		// Re-pack existing rows in chronological order up to the new capacity.
		const retainedCount = Math.min(state.count, targetCapacity);
		const nextRows: Float32Array[] = new Array(targetCapacity);
		const startOffset = state.count - retainedCount;
		for (let i = 0; i < retainedCount; i++) {
			const idx =
				(state.head - state.count + startOffset + i + state.capacity * 2) %
				Math.max(1, state.capacity);
			nextRows[i] = state.history[idx];
		}
		state.history = nextRows;
		state.capacity = targetCapacity;
		state.count = retainedCount;
		state.head = retainedCount % targetCapacity;
	}

	let slot = state.history[state.head];
	if (!slot || slot.length !== rowLength) {
		slot = new Float32Array(rowLength);
		state.history[state.head] = slot;
	}

	buildHistoryValues({ mode, frame, cycles, profile, state, output: slot });
	state.head = (state.head + 1) % targetCapacity;
	if (state.count < targetCapacity) {
		state.count++;
	}
};

export const buildHistoryValues = ({
	mode,
	frame,
	cycles,
	profile,
	state,
	output,
}: {
	mode: "scopeHistory" | "spectrumWaterfall";
	frame: VisualizationAudioFrame;
	cycles: number;
	profile: HistoryProfile;
	state: HistoryRendererState;
	output?: Float32Array;
}): Float32Array => {
	if (mode === "spectrumWaterfall") {
		if (frame.logSpectrumBins && frame.logSpectrumBins.length > 0) {
			return resampleLogSpectrumBins(
				frame.logSpectrumBins,
				profile.bandCount,
				output,
			);
		}
		return frame.frequencyBins
			? resampleFrequencyBins(
					frame.frequencyBins,
					frame.sampleRate,
					profile.bandCount,
					output,
				)
			: calculateLogFrequencyBands(
					frame.samples,
					frame.sampleRate,
					profile.bandCount,
					output,
				);
	}

	if (frame.prewindowed && frame.samples.length > 0) {
		const values = resampleWaveformWindow(
			frame.samples,
			0,
			frame.samples.length,
			profile.waveformPointCount,
			output,
		);
		return shapeScopeValuesInPlace(values);
	}

	const locked = state.phaseLock.resolve(
		frame.samples,
		Math.max(1, frame.hz),
		frame.sampleRate,
		cycles,
	);
	const source = locked.heldSamples ?? frame.samples;
	const values = resampleWaveformWindow(
		source,
		locked.heldSamples ? 0 : locked.window.start,
		locked.window.count,
		profile.waveformPointCount,
		output,
	);
	return shapeScopeValuesInPlace(values);
};

const drawGrid = (
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	palette: ScopeThemePalette,
) => {
	context.fillStyle = palette.background;
	context.fillRect(0, 0, width, height);
	context.strokeStyle = withAlpha(palette.grid, 0.35);
	context.lineWidth = 1;
	context.beginPath();
	for (let column = 0; column <= 12; column++) {
		const x = (column / 12) * width;
		context.moveTo(x, 0);
		context.lineTo(x, height);
	}
	for (let row = 0; row <= 6; row++) {
		const y = (row / 6) * height;
		context.moveTo(0, y);
		context.lineTo(width, y);
	}
	context.stroke();
};

const paletteKey = (palette: ScopeThemePalette) =>
	[palette.background, palette.grid, palette.centerLine].join("|");

function ensureRowColors(
	state: HistoryRendererState | undefined,
	count: number,
	palette: ScopeThemePalette,
): string[] {
	const key = `${palette.accentSoft}|${palette.accentDim}|${count}`;
	if (state && state.rowColorsKey === key && state.rowColors.length === count) {
		return state.rowColors;
	}
	const colors = new Array<string>(count);
	const denom = Math.max(1, count - 1);
	for (let row = 0; row < count; row++) {
		const depth = row / denom;
		const alpha = 0.14 + depth * 0.78;
		colors[row] = withAlpha(
			depth > 0.72 ? palette.accentSoft : palette.accentDim,
			alpha,
		);
	}
	if (state) {
		state.rowColorsKey = key;
		state.rowColors = colors;
	}
	return colors;
}

export const drawHistory = ({
	target,
	history,
	state,
	mode,
	cycles,
	zoom,
	palette,
	profile,
	gridCanvasRef,
}: {
	target: VisualizationCanvasTarget;
	history?: Float32Array[];
	state?: HistoryRendererState;
	mode: "scopeHistory" | "spectrumWaterfall";
	cycles: number;
	zoom: number;
	palette: ScopeThemePalette;
	profile: HistoryProfile;
	gridCanvasRef: { current: HTMLCanvasElement | null };
}) => {
	const { context, width, height, pixelWidth, pixelHeight, scaleX, scaleY } =
		target;
	const key = [
		paletteKey(palette),
		width,
		height,
		pixelWidth,
		pixelHeight,
	].join("|");
	let grid = gridCanvasRef.current;
	if (
		!grid ||
		grid.width !== pixelWidth ||
		grid.height !== pixelHeight ||
		grid.dataset.paletteKey !== key
	) {
		grid = grid ?? document.createElement("canvas");
		grid.width = pixelWidth;
		grid.height = pixelHeight;
		grid.dataset.paletteKey = key;
		const gridContext = grid.getContext("2d");
		if (gridContext) {
			gridContext.setTransform(scaleX, 0, 0, scaleY, 0, 0);
			drawGrid(gridContext, width, height, palette);
		}
		gridCanvasRef.current = grid;
	}
	context.drawImage(grid, 0, 0, pixelWidth, pixelHeight, 0, 0, width, height);

	const rowCount = state ? state.count : (history?.length ?? 0);
	if (rowCount === 0) return;

	const horizon = height * 0.13;
	const usableHeight = mode === "scopeHistory" ? height * 0.72 : height * 0.78;
	const verticalScale = Math.max(0.25, Math.min(4, zoom));
	const horizontalScale =
		mode === "spectrumWaterfall"
			? Math.max(0.5, Math.min(2, 2 / Math.max(0.5, cycles)))
			: 1;
	const plotWidth = width * horizontalScale;
	const plotStart = (width - plotWidth) / 2;
	const rowColors = ensureRowColors(state, rowCount, palette);
	const denom = Math.max(1, rowCount - 1);
	const baseLineWidth = Math.max(1, width / 1000);
	const ringCap = state?.capacity ?? 0;
	const oldestIndex =
		state && ringCap > 0 ? (state.head - state.count + ringCap) % ringCap : 0;

	for (let row = rowCount - 1; row >= 0; row--) {
		const values =
			state && ringCap > 0
				? state.history[(oldestIndex + row) % ringCap]
				: history?.[row];
		if (!values || values.length === 0) continue;
		const depth = row / denom;
		const baseline = horizon + depth * usableHeight;
		const perspective = 0.45 + depth * 0.55;
		const inset = (1 - perspective) * plotWidth * 0.28;
		const spanWidth = plotWidth - inset * 2;
		const xOrigin = plotStart + inset;
		const xStep = spanWidth / Math.max(1, values.length - 1);
		const yAmp =
			height *
			(mode === "scopeHistory" ? 0.03 + depth * 0.085 : 0.05 + depth * 0.23) *
			verticalScale;

		context.beginPath();
		for (let point = 0; point < values.length; point++) {
			const x = xOrigin + point * xStep;
			const y = baseline - values[point] * yAmp;
			if (point === 0) context.moveTo(x, y);
			else context.lineTo(x, y);
		}
		const strokeColor = rowColors[row];
		const lineWidth = baseLineWidth * (0.8 + depth * 0.8);
		const isLatest = row === rowCount - 1;
		if (isLatest && profile.glowBlur > 0) {
			strokeGlowPath(context, {
				coreColor: strokeColor,
				glowColor: palette.glow,
				coreWidth: lineWidth,
				glowBlur: profile.glowBlur,
			});
		} else {
			context.strokeStyle = strokeColor;
			context.lineWidth = lineWidth;
			context.stroke();
		}
	}
};
