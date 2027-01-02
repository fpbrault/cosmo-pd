import type { VisualizationCanvasTarget } from "@/lib/canvasRenderTarget";
import { getScopeThemePalette, withAlpha } from "./palette";
import type { ScopeThemePalette } from "./types";

type BackdropCache = {
	width: number;
	height: number;
	pixelWidth: number;
	pixelHeight: number;
	key: string;
	canvas: HTMLCanvasElement;
};

const backdropCache = new WeakMap<HTMLCanvasElement, BackdropCache>();

/**
 * Draw a glowing stroke without WebKit's expensive `ctx.shadowBlur` Gaussian
 * pass by layering a wide translucent outer stroke beneath the crisp core.
 */
export function strokeGlowPath(
	ctx: CanvasRenderingContext2D,
	{
		coreColor,
		glowColor = coreColor,
		coreWidth = 2,
		glowBlur = 8,
	}: {
		coreColor: string;
		glowColor?: string;
		coreWidth?: number;
		glowBlur?: number;
	},
) {
	if (glowBlur > 0) {
		const prevAlpha = ctx.globalAlpha ?? 1;
		ctx.globalAlpha = prevAlpha * 0.22;
		ctx.strokeStyle = glowColor;
		ctx.lineWidth = coreWidth + Math.min(8, glowBlur * 0.75);
		ctx.stroke();
		ctx.globalAlpha = prevAlpha;
	}
	ctx.strokeStyle = coreColor;
	ctx.lineWidth = coreWidth;
	ctx.stroke();
}

export function drawScopeBackdrop(
	target: VisualizationCanvasTarget,
	palette: ScopeThemePalette = getScopeThemePalette("vintage"),
) {
	const {
		canvas,
		context,
		width,
		height,
		pixelWidth,
		pixelHeight,
		scaleX,
		scaleY,
	} = target;
	if (typeof context.drawImage !== "function") {
		drawScopeGrid(context, width, height, palette);
		return;
	}

	const key = `${palette.background}|${palette.grid}|${palette.centerLine}`;
	let cached = backdropCache.get(canvas);
	if (
		!cached ||
		cached.width !== width ||
		cached.height !== height ||
		cached.pixelWidth !== pixelWidth ||
		cached.pixelHeight !== pixelHeight ||
		cached.key !== key
	) {
		const offscreen = cached?.canvas ?? document.createElement("canvas");
		offscreen.width = pixelWidth;
		offscreen.height = pixelHeight;
		const offscreenCtx = offscreen.getContext("2d");
		if (!offscreenCtx) {
			drawScopeGrid(context, width, height, palette);
			return;
		}
		offscreenCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
		drawScopeGrid(offscreenCtx, width, height, palette);
		cached = {
			width,
			height,
			pixelWidth,
			pixelHeight,
			key,
			canvas: offscreen,
		};
		backdropCache.set(canvas, cached);
	}

	context.drawImage(
		cached.canvas,
		0,
		0,
		cached.pixelWidth,
		cached.pixelHeight,
		0,
		0,
		width,
		height,
	);
}

export function drawScopeGrid(
	ctx: CanvasRenderingContext2D,
	width: number,
	height: number,
	palette: ScopeThemePalette = getScopeThemePalette("vintage"),
) {
	ctx.fillStyle = palette.background;
	ctx.fillRect(0, 0, width, height);
	ctx.strokeStyle = withAlpha(palette.grid, 0.35);
	ctx.lineWidth = 1;
	ctx.beginPath();
	for (let y = 0.25; y < 1; y += 0.25) {
		ctx.moveTo(0, height * y);
		ctx.lineTo(width, height * y);
	}
	for (let x = 0.1; x < 1; x += 0.1) {
		ctx.moveTo(width * x, 0);
		ctx.lineTo(width * x, height);
	}
	ctx.stroke();
	ctx.strokeStyle = withAlpha(palette.centerLine, 0.6);
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(0, height / 2);
	ctx.lineTo(width, height / 2);
	ctx.stroke();
}
