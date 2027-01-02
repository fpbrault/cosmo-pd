import { strokeGlowPath } from "@/components/panels/analysis/scope-visualizations/canvas";
import type { VisualizationCanvasTarget } from "@/lib/canvasRenderTarget";

export type OscilloscopeConfig = {
	cycles: number;
	verticalZoom: number;
	triggerLevel: number; // 0-255 for Uint8Array, -1 to 1 for Float32Array
	triggerMode?: "off" | "rise" | "fall";
	fixedWindowSamples?: number;
	startIndex?: number;
	color?: string;
	glowColor?: string;
	gridColor?: string;
	glowBlur?: number;
};

type OscilloscopeCanvasCache = {
	drawWidth: number;
	drawHeight: number;
	pixelWidth: number;
	pixelHeight: number;
	gridColor: string;
	backdrop: HTMLCanvasElement;
};

const oscilloscopeCanvasCache = new WeakMap<
	HTMLCanvasElement,
	OscilloscopeCanvasCache
>();

/**
 * Draw an oscilloscope waveform on a canvas.
 * Shared between plugin scope renderer and visualizer.
 */
export function drawOscilloscope(
	target: VisualizationCanvasTarget,
	samples: Float32Array | Uint8Array,
	config: OscilloscopeConfig,
	pitchHz: number,
	sampleRate: number,
): void {
	const {
		canvas,
		context: ctx,
		width: drawWidth,
		height: drawHeight,
		pixelWidth,
		pixelHeight,
		scaleX,
		scaleY,
	} = target;

	const color = config.color ?? "#3dff3d";
	const glowColor = config.glowColor ?? color;
	const gridColor = config.gridColor ?? "rgba(0, 120, 0, 0.35)";
	const glowBlur = config.glowBlur ?? 8;
	let canvasCache = oscilloscopeCanvasCache.get(canvas);
	if (
		!canvasCache ||
		canvasCache.drawWidth !== drawWidth ||
		canvasCache.drawHeight !== drawHeight ||
		canvasCache.pixelWidth !== pixelWidth ||
		canvasCache.pixelHeight !== pixelHeight ||
		canvasCache.gridColor !== gridColor
	) {
		const backdrop = canvasCache?.backdrop ?? document.createElement("canvas");
		backdrop.width = pixelWidth;
		backdrop.height = pixelHeight;
		const backdropCtx = backdrop.getContext("2d");
		if (backdropCtx) {
			backdropCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
			drawGrid(backdropCtx, drawWidth, drawHeight, gridColor);
		}
		canvasCache = {
			drawWidth,
			drawHeight,
			pixelWidth,
			pixelHeight,
			gridColor,
			backdrop,
		};
		oscilloscopeCanvasCache.set(canvas, canvasCache);
	}
	const triggerMode = config.triggerMode ?? "rise";
	const isUint8 = samples instanceof Uint8Array;
	// For Uint8Array (0-255), triggerLevel is 0-255. For Float32Array (-1 to 1), convert from 0-255 to -1 to 1.
	const triggerFloat = isUint8
		? config.triggerLevel
		: (config.triggerLevel - 128) / 128;

	// Handle empty or tiny samples
	if (samples.length < 2) {
		ctx.fillStyle = "#051005";
		ctx.fillRect(0, 0, drawWidth, drawHeight);
		drawBackdrop(ctx, canvasCache, drawWidth, drawHeight);
		return;
	}

	// Calculate view samples based on pitch and cycles
	const hz = Math.max(1, pitchHz);
	const samplesPerCycle = Math.max(8, Math.round(sampleRate / hz));
	const requestedViewSamples =
		typeof config.fixedWindowSamples === "number"
			? Math.round(config.fixedWindowSamples)
			: Math.round(samplesPerCycle * config.cycles);
	const maxAllowed =
		triggerMode === "off" && typeof config.startIndex === "number"
			? samples.length - Math.max(0, config.startIndex)
			: samples.length - 2;
	const viewSamples = Math.max(2, Math.min(maxAllowed, requestedViewSamples));
	if (viewSamples <= 1) {
		ctx.fillStyle = "#051005";
		ctx.fillRect(0, 0, drawWidth, drawHeight);
		drawBackdrop(ctx, canvasCache, drawWidth, drawHeight);
		return;
	}

	// Find trigger point
	let start =
		typeof config.startIndex === "number"
			? Math.max(0, Math.min(samples.length - viewSamples, config.startIndex))
			: Math.max(1, Math.floor((samples.length - viewSamples) / 2));
	if (triggerMode !== "off") {
		const endLimit = samples.length - viewSamples - 1;
		for (let i = 1; i < endLimit; i++) {
			const prev = samples[i - 1];
			const curr = samples[i];
			const riseHit = prev < triggerFloat && curr >= triggerFloat;
			const fallHit = prev > triggerFloat && curr <= triggerFloat;
			if (
				(triggerMode === "rise" && riseHit) ||
				(triggerMode === "fall" && fallHit)
			) {
				start = i;
				break;
			}
		}
	}

	// Calculate mean for centering
	let mean = 0;
	for (let i = 0; i < viewSamples; i++) {
		mean += samples[start + i];
	}
	mean /= viewSamples;

	// Clear and draw cached grid backdrop
	ctx.clearRect(0, 0, drawWidth, drawHeight);
	drawBackdrop(ctx, canvasCache, drawWidth, drawHeight);

	// Trace waveform (using peak-preserving min/max decimation when the window
	// exceeds 2x pixel width so low notes don't stroke thousands of sub-pixel segments).
	ctx.beginPath();
	const amplitudeGain = 5;
	const halfHeight = drawHeight / 2;
	const yScale = (halfHeight - 8) * config.verticalZoom * amplitudeGain;
	const invNorm = isUint8 ? 1 / 128 : 1;
	const maxBuckets = Math.max(64, Math.ceil(drawWidth));

	if (viewSamples <= maxBuckets * 2) {
		const xStep = drawWidth / (viewSamples - 1);
		for (let i = 0; i < viewSamples; i++) {
			const x = i * xStep;
			const normalized = (samples[start + i] - mean) * invNorm;
			const y = halfHeight - normalized * yScale;
			if (i === 0) {
				ctx.moveTo(x, y);
			} else {
				ctx.lineTo(x, y);
			}
		}
	} else {
		const samplesPerBucket = viewSamples / maxBuckets;
		const xStep = drawWidth / Math.max(1, maxBuckets - 1);
		for (let bucket = 0; bucket < maxBuckets; bucket++) {
			const bucketStart = start + Math.floor(bucket * samplesPerBucket);
			const bucketEnd = Math.min(
				start + viewSamples,
				start +
					Math.max(
						Math.floor((bucket + 1) * samplesPerBucket),
						Math.floor(bucket * samplesPerBucket) + 1,
					),
			);
			let minVal = samples[bucketStart];
			let maxVal = minVal;
			let minIdx = bucketStart;
			let maxIdx = bucketStart;
			for (let idx = bucketStart + 1; idx < bucketEnd; idx++) {
				const v = samples[idx];
				if (v < minVal) {
					minVal = v;
					minIdx = idx;
				}
				if (v > maxVal) {
					maxVal = v;
					maxIdx = idx;
				}
			}
			const x = bucket * xStep;
			const firstVal = minIdx <= maxIdx ? minVal : maxVal;
			const secondVal = minIdx <= maxIdx ? maxVal : minVal;
			const y1 = halfHeight - (firstVal - mean) * invNorm * yScale;
			const y2 = halfHeight - (secondVal - mean) * invNorm * yScale;
			if (bucket === 0) {
				ctx.moveTo(x, y1);
			} else {
				ctx.lineTo(x, y1);
			}
			if (secondVal !== firstVal) {
				ctx.lineTo(x, y2);
			}
		}
	}

	strokeGlowPath(ctx, {
		coreColor: color,
		glowColor,
		coreWidth: 2,
		glowBlur,
	});
}

function drawBackdrop(
	ctx: CanvasRenderingContext2D,
	cache: OscilloscopeCanvasCache,
	width: number,
	height: number,
): void {
	ctx.drawImage(
		cache.backdrop,
		0,
		0,
		cache.pixelWidth,
		cache.pixelHeight,
		0,
		0,
		width,
		height,
	);
}

function drawGrid(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	color: string,
): void {
	ctx.strokeStyle = color;
	ctx.lineWidth = 1;
	ctx.beginPath();

	// Horizontal grid lines
	for (let y = 0.25; y < 1; y += 0.25) {
		ctx.moveTo(0, height * y);
		ctx.lineTo(width, height * y);
	}

	// Vertical grid lines
	for (let x = 0.1; x < 1; x += 0.1) {
		ctx.moveTo(width * x, 0);
		ctx.lineTo(width * x, height);
	}
	ctx.stroke();

	// Center line (brighter)
	ctx.strokeStyle = color.replace("0.35", "0.6");
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(0, height / 2);
	ctx.lineTo(width, height / 2);
	ctx.stroke();
}
