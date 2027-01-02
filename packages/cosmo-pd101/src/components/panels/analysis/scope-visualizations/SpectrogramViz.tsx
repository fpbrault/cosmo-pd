import type { VisualizationCanvasTarget } from "@/lib/canvasRenderTarget";
import {
	downsampleBins,
	getSpectrogramLut,
	SPECTROGRAM_BINS,
} from "./frequency";
import { withAlpha } from "./palette";
import type { ScopeThemePalette, SpectrogramStateRef } from "./types";

/**
 * Incremental scrolling spectrogram renderer.
 *
 * Maintains a compact offscreen canvas (`scrollWidth x binCount`), shifts it
 * left by `columnWidth` with a single `drawImage`, paints only the new column
 * via a precomputed 256-entry RGBA LUT, and blits once to the display canvas.
 */
export function drawSpectrogramFrame(
	target: VisualizationCanvasTarget,
	bins: Uint8Array<ArrayBufferLike>,
	spectrogramStateRef: SpectrogramStateRef,
	palette: ScopeThemePalette,
	binCount = SPECTROGRAM_BINS,
	cycles = 2,
	zoom = 1,
) {
	const { context, width, height } = target;
	if (width <= 0 || height <= 0 || binCount <= 0) return;

	const scrollWidth = Math.max(1, Math.min(512, Math.round(width)));
	const timeScale = Math.max(0.5, Math.min(2, cycles / 2));
	const columnWidth = Math.max(1, Math.min(scrollWidth, Math.round(timeScale)));
	const magnitudeScale = Math.max(0.25, Math.min(4, zoom));
	const lut = getSpectrogramLut(palette);

	let state = spectrogramStateRef.current;
	const needsInit =
		state.width !== scrollWidth ||
		state.height !== height ||
		state.binCount !== binCount ||
		state.theme !== palette.theme ||
		!state.bufferCanvas ||
		!state.bufferContext;

	if (needsInit) {
		const bufferCanvas = state.bufferCanvas ?? document.createElement("canvas");
		bufferCanvas.width = scrollWidth;
		bufferCanvas.height = binCount;
		const bufferContext = bufferCanvas.getContext("2d");
		if (bufferContext) {
			bufferContext.fillStyle = palette.background;
			bufferContext.fillRect(0, 0, scrollWidth, binCount);
		}
		state = {
			width: scrollWidth,
			height,
			binCount,
			theme: palette.theme,
			history: null,
			bufferCanvas,
			bufferContext,
			columnImageData: null,
			columnImagePixels: null,
			columnWidth: 0,
			downsampledScratch: new Uint8Array(binCount),
		};
		spectrogramStateRef.current = state;
	}

	let scratch = state.downsampledScratch;
	if (!scratch || scratch.length !== binCount) {
		scratch = new Uint8Array(binCount);
		state.downsampledScratch = scratch;
	}
	const effectiveBins = downsampleBins(bins, binCount, scratch);
	const bufferCanvas = state.bufferCanvas;
	const bufferContext = state.bufferContext;

	if (
		bufferCanvas &&
		bufferContext &&
		typeof context.drawImage === "function"
	) {
		const shiftWidth = scrollWidth - columnWidth;
		if (shiftWidth > 0 && typeof bufferContext.drawImage === "function") {
			bufferContext.drawImage(
				bufferCanvas,
				columnWidth,
				0,
				shiftWidth,
				binCount,
				0,
				0,
				shiftWidth,
				binCount,
			);
		}

		if (
			typeof bufferContext.createImageData === "function" &&
			typeof bufferContext.putImageData === "function"
		) {
			if (!state.columnImageData || state.columnWidth !== columnWidth) {
				const imgData = bufferContext.createImageData(columnWidth, binCount);
				state.columnImageData = imgData;
				state.columnImagePixels = new Uint32Array(imgData.data.buffer);
				state.columnWidth = columnWidth;
			}
			const pixels = state.columnImagePixels;
			if (pixels && state.columnImageData) {
				for (let bin = 0; bin < binCount; bin++) {
					const raw = effectiveBins[bin] ?? 0;
					const mag = Math.min(255, Math.round(raw * magnitudeScale));
					const rgba = lut.rgba32[mag];
					const row = (binCount - 1 - bin) * columnWidth;
					for (let col = 0; col < columnWidth; col++) {
						pixels[row + col] = rgba;
					}
				}
				bufferContext.putImageData(
					state.columnImageData,
					scrollWidth - columnWidth,
					0,
				);
			}
		} else {
			// Fallback for minimal Canvas2D mocks without ImageData support.
			const xStart = scrollWidth - columnWidth;
			bufferContext.fillStyle = palette.background;
			bufferContext.fillRect(xStart, 0, columnWidth, binCount);
			for (let bin = 0; bin < binCount; bin++) {
				const mag = Math.min(
					255,
					Math.round((effectiveBins[bin] ?? 0) * magnitudeScale),
				);
				if (mag < 2) continue;
				bufferContext.fillStyle = lut.css[mag];
				bufferContext.fillRect(xStart, binCount - 1 - bin, columnWidth, 1);
			}
		}

		context.drawImage(
			bufferCanvas,
			0,
			0,
			scrollWidth,
			binCount,
			0,
			0,
			width,
			height,
		);
	} else {
		// Direct fallback when offscreen canvas context is unavailable (e.g. unit test mocks).
		context.fillStyle = palette.background;
		context.fillRect(0, 0, width, height);
		const binHeight = height / binCount;
		for (let bin = 0; bin < binCount; bin++) {
			const mag = Math.min(
				255,
				Math.round((effectiveBins[bin] ?? 0) * magnitudeScale),
			);
			if (mag < 2) continue;
			context.fillStyle = lut.css[mag];
			const y = height - (bin + 1) * binHeight;
			context.fillRect(
				width - columnWidth,
				y,
				columnWidth,
				Math.ceil(binHeight) + 1,
			);
		}
	}

	context.strokeStyle = withAlpha(palette.grid, 0.3);
	context.lineWidth = 1;
	context.beginPath();
	for (let y = 0.2; y < 1; y += 0.2) {
		context.moveTo(0, height * y);
		context.lineTo(width, height * y);
	}
	context.stroke();
}
