import type { HistoryRendererState } from "@/features/visualization/historyVisualization";
import type { VisualizationMode } from "@/features/visualization/visualizationModes";
import { ASTEROIDS_MAX_HEALTH, stepAsteroidsSimulation } from "../AsteroidsViz";
import { downsampleBins } from "../frequency";
import { parseHexRgbNormalized, type RgbVec3 } from "../palette";
import { normalizeWindowedSamples, resolveScopeWindow } from "../processing";
import type { ScopeThemePalette, ScopeWindow } from "../types";
import {
	FlatShapeBatchBuilder,
	RIBBON_FLOATS_PER_VERTEX,
	RibbonBatchBuilder,
	SHAPE_FLOATS_PER_VERTEX,
} from "./ribbonGeometry";
import {
	CRT_BACKDROP_FRAGMENT_SHADER,
	FLAT_SHAPE_FRAGMENT_SHADER,
	FLAT_SHAPE_VERTEX_SHADER,
	FULLSCREEN_VERTEX_SHADER,
	PERSISTENCE_COMPOSITE_FRAGMENT_SHADER,
	SDF_RIBBON_FRAGMENT_SHADER,
	SDF_RIBBON_VERTEX_SHADER,
	SPECTROGRAM_FRAGMENT_SHADER,
} from "./shaders";

type BackdropProgram = {
	program: WebGLProgram;
	uResolution: WebGLUniformLocation | null;
	uBackground: WebGLUniformLocation | null;
	uGridColor: WebGLUniformLocation | null;
	uCenterLineColor: WebGLUniformLocation | null;
	uAccentDim: WebGLUniformLocation | null;
	uGridMode: WebGLUniformLocation | null;
	uOrbitalRadiusBase: WebGLUniformLocation | null;
	uOrbitalRadiusOuter: WebGLUniformLocation | null;
};

type RibbonProgram = {
	program: WebGLProgram;
	uViewport: WebGLUniformLocation | null;
	uCoreColor: WebGLUniformLocation | null;
	uGlowColor: WebGLUniformLocation | null;
	uCoreRatio: WebGLUniformLocation | null;
	uGlowIntensity: WebGLUniformLocation | null;
	uGlowFalloff: WebGLUniformLocation | null;
};

type CompositeProgram = {
	program: WebGLProgram;
	uTexture: WebGLUniformLocation | null;
	uFactor: WebGLUniformLocation | null;
};

type SpectrogramProgram = {
	program: WebGLProgram;
	uSpecTex: WebGLUniformLocation | null;
	uResolution: WebGLUniformLocation | null;
	uScrollParams: WebGLUniformLocation | null;
	uMagnitudeScale: WebGLUniformLocation | null;
	uBackground: WebGLUniformLocation | null;
	uGridColor: WebGLUniformLocation | null;
	uLowColor: WebGLUniformLocation | null;
	uMidColor: WebGLUniformLocation | null;
	uHighColor: WebGLUniformLocation | null;
};

type FlatShapeProgram = {
	program: WebGLProgram;
	uViewport: WebGLUniformLocation | null;
};

type GlResources = {
	emptyVao: WebGLVertexArrayObject;
	ribbonVao: WebGLVertexArrayObject;
	ribbonVbo: WebGLBuffer;
	ribbonVboBytes: number;
	shapeVao: WebGLVertexArrayObject;
	shapeVbo: WebGLBuffer;
	shapeVboBytes: number;
	backdrop: BackdropProgram;
	ribbon: RibbonProgram;
	composite: CompositeProgram;
	spectrogram: SpectrogramProgram;
	shape: FlatShapeProgram;
};

type PersistenceTarget = {
	width: number;
	height: number;
	textures: [WebGLTexture, WebGLTexture];
	framebuffers: [WebGLFramebuffer, WebGLFramebuffer];
	readIndex: 0 | 1;
	dirtyKey: string;
};

type SpectrogramTextureState = {
	texture: WebGLTexture;
	width: number;
	binCount: number;
	headColumn: number;
	columnScratch: Uint8Array;
	downsampleScratch: Uint8Array;
};

function isValidWebGl2Context(ctx: unknown): ctx is WebGL2RenderingContext {
	if (!ctx || typeof ctx !== "object") return false;
	const candidate = ctx as Partial<WebGL2RenderingContext>;
	return (
		typeof candidate.createShader === "function" &&
		typeof candidate.createProgram === "function" &&
		typeof candidate.createVertexArray === "function" &&
		typeof candidate.texSubImage2D === "function" &&
		typeof candidate.drawArrays === "function"
	);
}

function compileShader(
	gl: WebGL2RenderingContext,
	type: number,
	source: string,
): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

function linkProgram(
	gl: WebGL2RenderingContext,
	vertexSource: string,
	fragmentSource: string,
): WebGLProgram | null {
	const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
	if (!vs || !fs) {
		if (vs) gl.deleteShader(vs);
		if (fs) gl.deleteShader(fs);
		return null;
	}
	const program = gl.createProgram();
	if (!program) {
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		return null;
	}
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	gl.deleteShader(vs);
	gl.deleteShader(fs);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}
	return program;
}

function buildGlResources(gl: WebGL2RenderingContext): GlResources | null {
	const backdropProg = linkProgram(
		gl,
		FULLSCREEN_VERTEX_SHADER,
		CRT_BACKDROP_FRAGMENT_SHADER,
	);
	const ribbonProg = linkProgram(
		gl,
		SDF_RIBBON_VERTEX_SHADER,
		SDF_RIBBON_FRAGMENT_SHADER,
	);
	const compositeProg = linkProgram(
		gl,
		FULLSCREEN_VERTEX_SHADER,
		PERSISTENCE_COMPOSITE_FRAGMENT_SHADER,
	);
	const spectrogramProg = linkProgram(
		gl,
		FULLSCREEN_VERTEX_SHADER,
		SPECTROGRAM_FRAGMENT_SHADER,
	);
	const shapeProg = linkProgram(
		gl,
		FLAT_SHAPE_VERTEX_SHADER,
		FLAT_SHAPE_FRAGMENT_SHADER,
	);
	const emptyVao = gl.createVertexArray();
	const ribbonVao = gl.createVertexArray();
	const ribbonVbo = gl.createBuffer();
	const shapeVao = gl.createVertexArray();
	const shapeVbo = gl.createBuffer();

	if (
		!backdropProg ||
		!ribbonProg ||
		!compositeProg ||
		!spectrogramProg ||
		!shapeProg ||
		!emptyVao ||
		!ribbonVao ||
		!ribbonVbo ||
		!shapeVao ||
		!shapeVbo
	) {
		if (backdropProg) gl.deleteProgram(backdropProg);
		if (ribbonProg) gl.deleteProgram(ribbonProg);
		if (compositeProg) gl.deleteProgram(compositeProg);
		if (spectrogramProg) gl.deleteProgram(spectrogramProg);
		if (shapeProg) gl.deleteProgram(shapeProg);
		if (emptyVao) gl.deleteVertexArray(emptyVao);
		if (ribbonVao) gl.deleteVertexArray(ribbonVao);
		if (ribbonVbo) gl.deleteBuffer(ribbonVbo);
		if (shapeVao) gl.deleteVertexArray(shapeVao);
		if (shapeVbo) gl.deleteBuffer(shapeVbo);
		return null;
	}

	// Configure ribbon VAO: layout(0) vec2 pos, layout(1) float side, layout(2) float alpha
	const ribbonStride = RIBBON_FLOATS_PER_VERTEX * 4;
	gl.bindVertexArray(ribbonVao);
	gl.bindBuffer(gl.ARRAY_BUFFER, ribbonVbo);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, ribbonStride, 0);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 1, gl.FLOAT, false, ribbonStride, 8);
	gl.enableVertexAttribArray(2);
	gl.vertexAttribPointer(2, 1, gl.FLOAT, false, ribbonStride, 12);

	// Configure flat shape VAO: layout(0) vec2 pos, layout(1) vec4 rgba
	const shapeStride = SHAPE_FLOATS_PER_VERTEX * 4;
	gl.bindVertexArray(shapeVao);
	gl.bindBuffer(gl.ARRAY_BUFFER, shapeVbo);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, shapeStride, 0);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 4, gl.FLOAT, false, shapeStride, 8);

	gl.bindVertexArray(null);
	gl.bindBuffer(gl.ARRAY_BUFFER, null);

	return {
		emptyVao,
		ribbonVao,
		ribbonVbo,
		ribbonVboBytes: 0,
		shapeVao,
		shapeVbo,
		shapeVboBytes: 0,
		backdrop: {
			program: backdropProg,
			uResolution: gl.getUniformLocation(backdropProg, "uResolution"),
			uBackground: gl.getUniformLocation(backdropProg, "uBackground"),
			uGridColor: gl.getUniformLocation(backdropProg, "uGridColor"),
			uCenterLineColor: gl.getUniformLocation(backdropProg, "uCenterLineColor"),
			uAccentDim: gl.getUniformLocation(backdropProg, "uAccentDim"),
			uGridMode: gl.getUniformLocation(backdropProg, "uGridMode"),
			uOrbitalRadiusBase: gl.getUniformLocation(
				backdropProg,
				"uOrbitalRadiusBase",
			),
			uOrbitalRadiusOuter: gl.getUniformLocation(
				backdropProg,
				"uOrbitalRadiusOuter",
			),
		},
		ribbon: {
			program: ribbonProg,
			uViewport: gl.getUniformLocation(ribbonProg, "uViewport"),
			uCoreColor: gl.getUniformLocation(ribbonProg, "uCoreColor"),
			uGlowColor: gl.getUniformLocation(ribbonProg, "uGlowColor"),
			uCoreRatio: gl.getUniformLocation(ribbonProg, "uCoreRatio"),
			uGlowIntensity: gl.getUniformLocation(ribbonProg, "uGlowIntensity"),
			uGlowFalloff: gl.getUniformLocation(ribbonProg, "uGlowFalloff"),
		},
		composite: {
			program: compositeProg,
			uTexture: gl.getUniformLocation(compositeProg, "uTexture"),
			uFactor: gl.getUniformLocation(compositeProg, "uFactor"),
		},
		spectrogram: {
			program: spectrogramProg,
			uSpecTex: gl.getUniformLocation(spectrogramProg, "uSpecTex"),
			uResolution: gl.getUniformLocation(spectrogramProg, "uResolution"),
			uScrollParams: gl.getUniformLocation(spectrogramProg, "uScrollParams"),
			uMagnitudeScale: gl.getUniformLocation(
				spectrogramProg,
				"uMagnitudeScale",
			),
			uBackground: gl.getUniformLocation(spectrogramProg, "uBackground"),
			uGridColor: gl.getUniformLocation(spectrogramProg, "uGridColor"),
			uLowColor: gl.getUniformLocation(spectrogramProg, "uLowColor"),
			uMidColor: gl.getUniformLocation(spectrogramProg, "uMidColor"),
			uHighColor: gl.getUniformLocation(spectrogramProg, "uHighColor"),
		},
		shape: {
			program: shapeProg,
			uViewport: gl.getUniformLocation(shapeProg, "uViewport"),
		},
	};
}

/**
 * Hardware-accelerated WebGL2 CRT oscilloscope & spectrum renderer.
 *
 * Designed for zero per-frame JS allocations, GPU ring-buffer spectrogram
 * scrolling, analytic SDF glow ribbons, phosphor persistence FBOs, and clean
 * `webglcontextlost` / `webglcontextrestored` recovery on iPadOS/macOS.
 */
export class WebGlScopeRenderer {
	readonly canvas: HTMLCanvasElement;
	private readonly gl: WebGL2RenderingContext;
	private resources: GlResources | null;
	private persistence: PersistenceTarget | null = null;
	private spectrogram: SpectrogramTextureState | null = null;
	private readonly ribbonBatch = new RibbonBatchBuilder();
	private readonly frontRibbonBatch = new RibbonBatchBuilder(4_096);
	private readonly shapeBatch = new FlatShapeBatchBuilder();
	private pointsScratch = new Float32Array(4_096);
	private pixelWidth = 1;
	private pixelHeight = 1;
	private cssWidth = 1;
	private cssHeight = 1;
	private contextLost = false;
	private persistenceFadeFrames = 0;
	private persistenceTailActive = false;

	private constructor(
		canvas: HTMLCanvasElement,
		gl: WebGL2RenderingContext,
		resources: GlResources,
	) {
		this.canvas = canvas;
		this.gl = gl;
		this.resources = resources;
	}

	static tryCreate(canvas: HTMLCanvasElement): WebGlScopeRenderer | null {
		let gl: unknown;
		try {
			gl = canvas.getContext("webgl2", {
				alpha: false,
				antialias: false,
				depth: false,
				stencil: false,
				powerPreference: "high-performance",
				preserveDrawingBuffer: false,
			});
		} catch {
			return null;
		}
		if (!isValidWebGl2Context(gl)) {
			return null;
		}
		if (typeof gl.isContextLost === "function" && gl.isContextLost()) {
			return null;
		}
		const resources = buildGlResources(gl);
		if (!resources) {
			return null;
		}
		return new WebGlScopeRenderer(canvas, gl, resources);
	}

	get isContextLost(): boolean {
		return this.contextLost || this.gl.isContextLost();
	}

	/**
	 * True while a recently-silenced CRT trace still has phosphor afterglow to
	 * fade out cleanly before idling at 0% GPU.
	 */
	get needsPersistenceDecay(): boolean {
		return (
			this.persistenceTailActive &&
			this.persistenceFadeFrames > 0 &&
			!this.isContextLost
		);
	}

	resetSpectrogram(): void {
		this.disposeSpectrogram();
	}

	handleContextLost(): void {
		this.contextLost = true;
		this.persistenceFadeFrames = 0;
		this.persistenceTailActive = false;
		this.resources = null;
		this.persistence = null;
		this.spectrogram = null;
	}

	handleContextRestored(): boolean {
		if (this.gl.isContextLost()) return false;
		const rebuilt = buildGlResources(this.gl);
		if (!rebuilt) {
			this.contextLost = true;
			return false;
		}
		this.resources = rebuilt;
		this.persistence = null;
		this.spectrogram = null;
		this.contextLost = false;
		return true;
	}

	resize(
		pixelWidth: number,
		pixelHeight: number,
		cssWidth: number,
		cssHeight: number,
	): void {
		this.pixelWidth = Math.max(1, Math.round(pixelWidth));
		this.pixelHeight = Math.max(1, Math.round(pixelHeight));
		this.cssWidth = Math.max(1, cssWidth);
		this.cssHeight = Math.max(1, cssHeight);
		if (
			this.canvas.width !== this.pixelWidth ||
			this.canvas.height !== this.pixelHeight
		) {
			this.canvas.width = this.pixelWidth;
			this.canvas.height = this.pixelHeight;
		}
		if (!this.isContextLost) {
			this.gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		}
	}

	dispose(): void {
		const gl = this.gl;
		this.disposePersistence();
		this.disposeSpectrogram();
		if (this.resources) {
			gl.deleteProgram(this.resources.backdrop.program);
			gl.deleteProgram(this.resources.ribbon.program);
			gl.deleteProgram(this.resources.composite.program);
			gl.deleteProgram(this.resources.spectrogram.program);
			gl.deleteProgram(this.resources.shape.program);
			gl.deleteVertexArray(this.resources.emptyVao);
			gl.deleteVertexArray(this.resources.ribbonVao);
			gl.deleteBuffer(this.resources.ribbonVbo);
			gl.deleteVertexArray(this.resources.shapeVao);
			gl.deleteBuffer(this.resources.shapeVbo);
			this.resources = null;
		}
	}

	renderBackdrop(
		palette: ScopeThemePalette,
		mode: VisualizationMode = "waveform",
		zoom = 1,
	): void {
		if (this.isContextLost || !this.resources) return;
		this.persistenceFadeFrames = 0;
		this.persistenceTailActive = false;
		const gridMode =
			mode === "scopeHistory" || mode === "spectrumWaterfall"
				? 1
				: mode === "orbital"
					? 2
					: mode === "transferCurves"
						? 3
						: mode === "asteroids"
							? 4
							: 0;
		this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
		this.gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		this.gl.disable(this.gl.BLEND);
		this.drawBackdropQuad(palette, gridMode, zoom);
	}

	renderWaveform(
		samples: Float32Array | Uint8Array,
		hz: number,
		sampleRate: number,
		cycles: number,
		triggerLevel: number,
		zoom: number,
		palette: ScopeThemePalette,
		scopeWindow: ScopeWindow | undefined,
		glowBlur: number,
		dtMs: number,
		silent = false,
	): void {
		if (this.isContextLost || !this.resources) return;
		if (samples.length < 2) {
			this.renderBackdrop(palette, "waveform", zoom);
			return;
		}

		const isUint8 = samples instanceof Uint8Array;
		const triggerFloat = isUint8 ? triggerLevel : (triggerLevel - 128) / 128;
		const safeHz = Math.max(1, hz);
		const samplesPerCycle = Math.max(8, Math.round(sampleRate / safeHz));
		const requestedViewSamples =
			typeof scopeWindow?.count === "number"
				? Math.round(scopeWindow.count)
				: Math.round(samplesPerCycle * cycles);
		const startBase =
			typeof scopeWindow?.start === "number" ? scopeWindow.start : undefined;
		const maxAllowed =
			startBase !== undefined
				? samples.length - Math.max(0, startBase)
				: samples.length - 2;
		const viewSamples = Math.max(2, Math.min(maxAllowed, requestedViewSamples));
		if (viewSamples <= 1) {
			this.renderBackdrop(palette, "waveform", zoom);
			return;
		}

		let start =
			startBase !== undefined
				? Math.max(0, Math.min(samples.length - viewSamples, startBase))
				: Math.max(1, Math.floor((samples.length - viewSamples) / 2));
		if (startBase === undefined) {
			const endLimit = samples.length - viewSamples - 1;
			for (let i = 1; i < endLimit; i++) {
				if (samples[i - 1] < triggerFloat && samples[i] >= triggerFloat) {
					start = i;
					break;
				}
			}
		}

		let mean = 0;
		for (let i = 0; i < viewSamples; i++) mean += samples[start + i];
		mean /= viewSamples;

		const halfHeight = this.cssHeight * 0.5;
		const yScale = (halfHeight - 8) * zoom * 5;
		const invNorm = isUint8 ? 1 / 128 : 1;
		const maxBuckets = Math.max(64, Math.ceil(this.cssWidth));
		let pointCount = 0;

		if (viewSamples <= maxBuckets * 2) {
			this.ensurePointsCapacity(viewSamples);
			const xStep = this.cssWidth / (viewSamples - 1);
			for (let i = 0; i < viewSamples; i++) {
				this.pointsScratch[i * 2] = i * xStep;
				this.pointsScratch[i * 2 + 1] =
					halfHeight - (samples[start + i] - mean) * invNorm * yScale;
			}
			pointCount = viewSamples;
		} else {
			this.ensurePointsCapacity(maxBuckets * 2);
			const samplesPerBucket = viewSamples / maxBuckets;
			const xStep = this.cssWidth / Math.max(1, maxBuckets - 1);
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
				this.pointsScratch[pointCount * 2] = x;
				this.pointsScratch[pointCount * 2 + 1] =
					halfHeight - (firstVal - mean) * invNorm * yScale;
				pointCount++;
				if (secondVal !== firstVal) {
					this.pointsScratch[pointCount * 2] = x;
					this.pointsScratch[pointCount * 2 + 1] =
						halfHeight - (secondVal - mean) * invNorm * yScale;
					pointCount++;
				}
			}
		}

		this.ribbonBatch.reset();
		const halfWidth = this.ribbonHalfWidth(2.0, glowBlur);
		this.ribbonBatch.addPolyline(
			this.pointsScratch,
			pointCount,
			halfWidth,
			1.0,
		);

		const core = parseHexRgbNormalized(palette.accent);
		const glow = parseHexRgbNormalized(palette.glow);
		this.renderWithPersistence(
			`waveform|${palette.theme}`,
			palette,
			0,
			zoom,
			glowBlur,
			dtMs,
			0.74,
			silent,
			() => {
				this.drawRibbonBatch(this.ribbonBatch, core, glow, 2.0, glowBlur);
			},
		);
	}

	renderOrbital(
		samples: Float32Array | Uint8Array,
		hz: number,
		sampleRate: number,
		cycles: number,
		triggerLevel: number,
		zoom: number,
		palette: ScopeThemePalette,
		scopeWindow: ScopeWindow | undefined,
		glowBlur: number,
		dtMs: number,
		silent = false,
	): void {
		if (this.isContextLost || !this.resources) return;
		const win =
			scopeWindow ??
			resolveScopeWindow(samples, hz, sampleRate, cycles, triggerLevel);
		if (win.count < 8 || !win.samplesPerCycle) {
			this.renderBackdrop(palette, "orbital", zoom);
			return;
		}
		const normalized = normalizeWindowedSamples(samples, win.start, win.count);
		const cx = this.cssWidth * 0.5;
		const cy = this.cssHeight * 0.5;
		const minDim = Math.min(this.cssWidth, this.cssHeight);
		const radiusBase = minDim * 0.23;
		const radiusScale = minDim * 0.27 * zoom;
		const step = Math.max(1, Math.floor(win.count / 512));
		const maxPts = Math.ceil(win.count / step);
		this.ensurePointsCapacity(maxPts);

		let pointCount = 0;
		for (let i = 0; i < win.count; i += step) {
			const phase = (i % win.samplesPerCycle) / win.samplesPerCycle;
			const angle = phase * Math.PI * 2;
			const radius = radiusBase + normalized[i] * radiusScale;
			this.pointsScratch[pointCount * 2] = cx + Math.cos(angle) * radius;
			this.pointsScratch[pointCount * 2 + 1] = cy + Math.sin(angle) * radius;
			pointCount++;
		}

		this.ribbonBatch.reset();
		const halfWidth = this.ribbonHalfWidth(1.8, glowBlur);
		this.ribbonBatch.addPolyline(
			this.pointsScratch,
			pointCount,
			halfWidth,
			1.0,
		);

		const core = parseHexRgbNormalized(palette.accent);
		const glow = parseHexRgbNormalized(palette.glow);
		this.renderWithPersistence(
			`orbital|${palette.theme}`,
			palette,
			2,
			zoom,
			glowBlur,
			dtMs,
			0.78,
			silent,
			() => {
				this.drawRibbonBatch(this.ribbonBatch, core, glow, 1.8, glowBlur);
			},
		);
	}

	renderTransferCurves(
		samples: Float32Array | Uint8Array,
		hz: number,
		sampleRate: number,
		cycles: number,
		triggerLevel: number,
		zoom: number,
		palette: ScopeThemePalette,
		scopeWindow: ScopeWindow | undefined,
		glowBlur: number,
		dtMs: number,
		silent = false,
	): void {
		if (this.isContextLost || !this.resources) return;
		const win =
			scopeWindow ??
			resolveScopeWindow(samples, hz, sampleRate, cycles, triggerLevel);
		if (win.count < 16) {
			this.renderBackdrop(palette, "transferCurves", zoom);
			return;
		}
		const normalized = normalizeWindowedSamples(samples, win.start, win.count);
		const drive = Math.max(1.75, zoom * 2.8);
		const step = Math.max(1, Math.floor(normalized.length / 512));
		const maxPts = Math.ceil(normalized.length / step);
		this.ensurePointsCapacity(maxPts);

		let pointCount = 0;
		for (let i = 0; i < normalized.length; i += step) {
			const input = Math.max(-1, Math.min(1, normalized[i] * drive));
			const folded = Math.sin(input * Math.PI * 0.5);
			const curved = Math.tanh((input + folded * 0.35) * drive);
			this.pointsScratch[pointCount * 2] =
				this.cssWidth * 0.5 + input * (this.cssWidth * 0.44);
			this.pointsScratch[pointCount * 2 + 1] =
				this.cssHeight * 0.5 - curved * (this.cssHeight * 0.48);
			pointCount++;
		}

		this.ribbonBatch.reset();
		const halfWidth = this.ribbonHalfWidth(2.0, glowBlur);
		this.ribbonBatch.addPolyline(
			this.pointsScratch,
			pointCount,
			halfWidth,
			1.0,
		);

		const core = parseHexRgbNormalized(palette.accentSoft);
		const glow = parseHexRgbNormalized(palette.glow);
		const light = parseHexRgbNormalized(palette.light);

		this.renderWithPersistence(
			`transferCurves|${palette.theme}`,
			palette,
			3,
			zoom,
			glowBlur,
			dtMs,
			0.72,
			silent,
			() => {
				this.drawRibbonBatch(this.ribbonBatch, core, glow, 2.0, glowBlur);
			},
		);

		// Reference markers along tanh(input * drive) drawn crisp on top.
		this.shapeBatch.reset();
		for (let marker = 0; marker <= 8; marker++) {
			const input = marker / 4 - 1;
			const curved = Math.tanh(input * drive);
			const mx = this.cssWidth * 0.5 + input * (this.cssWidth * 0.44);
			const my = this.cssHeight * 0.5 - curved * (this.cssHeight * 0.48);
			this.shapeBatch.addRect(
				mx - 1.2,
				my - 1.2,
				2.4,
				2.4,
				light[0],
				light[1],
				light[2],
				0.95,
			);
		}
		this.drawShapeBatch(this.shapeBatch);
	}

	renderHistory(
		state: HistoryRendererState,
		mode: "scopeHistory" | "spectrumWaterfall",
		cycles: number,
		zoom: number,
		palette: ScopeThemePalette,
		glowBlur: number,
	): void {
		if (this.isContextLost || !this.resources) return;
		this.persistenceFadeFrames = 0;
		this.persistenceTailActive = false;
		this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
		this.gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		this.gl.disable(this.gl.BLEND);
		this.drawBackdropQuad(palette, 1, zoom);

		const rowCount = state.count;
		if (rowCount === 0) return;

		const horizon = this.cssHeight * 0.13;
		const usableHeight =
			mode === "scopeHistory" ? this.cssHeight * 0.72 : this.cssHeight * 0.78;
		const verticalScale = Math.max(0.25, Math.min(4, zoom));
		const horizontalScale =
			mode === "spectrumWaterfall"
				? Math.max(0.5, Math.min(2, 2 / Math.max(0.5, cycles)))
				: 1;
		const plotWidth = this.cssWidth * horizontalScale;
		const plotStart = (this.cssWidth - plotWidth) * 0.5;
		const denom = Math.max(1, rowCount - 1);
		const baseLineWidth = Math.max(1, this.cssWidth / 1000);
		const ringCap = state.capacity;
		const oldestIndex =
			ringCap > 0 ? (state.head - state.count + ringCap) % ringCap : 0;

		this.ribbonBatch.reset();
		this.frontRibbonBatch.reset();
		const dimHalfWidth = this.ribbonHalfWidth(baseLineWidth * 1.15, 0);
		const brightHalfWidth = this.ribbonHalfWidth(baseLineWidth * 1.6, glowBlur);

		for (let row = 0; row < rowCount; row++) {
			const values = state.history[(oldestIndex + row) % ringCap];
			if (!values || values.length < 2) continue;
			const depth = row / denom;
			const baseline = horizon + depth * usableHeight;
			const perspective = 0.45 + depth * 0.55;
			const inset = (1 - perspective) * plotWidth * 0.28;
			const spanWidth = plotWidth - inset * 2;
			const xOrigin = plotStart + inset;
			const xStep = spanWidth / Math.max(1, values.length - 1);
			const yAmp =
				this.cssHeight *
				(mode === "scopeHistory" ? 0.03 + depth * 0.085 : 0.05 + depth * 0.23) *
				verticalScale;

			this.ensurePointsCapacity(values.length);
			for (let pt = 0; pt < values.length; pt++) {
				this.pointsScratch[pt * 2] = xOrigin + pt * xStep;
				this.pointsScratch[pt * 2 + 1] = baseline - values[pt] * yAmp;
			}

			const alpha = 0.14 + depth * 0.78;
			if (row === rowCount - 1) {
				this.frontRibbonBatch.addPolyline(
					this.pointsScratch,
					values.length,
					brightHalfWidth,
					0.98,
				);
			} else if (depth > 0.72) {
				this.frontRibbonBatch.addPolyline(
					this.pointsScratch,
					values.length,
					this.ribbonHalfWidth(
						baseLineWidth * (0.8 + depth * 0.8),
						glowBlur * 0.4,
					),
					alpha,
				);
			} else {
				this.ribbonBatch.addPolyline(
					this.pointsScratch,
					values.length,
					dimHalfWidth,
					alpha,
				);
			}
		}

		this.gl.enable(this.gl.BLEND);
		this.gl.blendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA);
		if (this.ribbonBatch.count > 0) {
			const dimCol = parseHexRgbNormalized(palette.accentDim);
			this.drawRibbonBatch(
				this.ribbonBatch,
				dimCol,
				dimCol,
				baseLineWidth * 1.15,
				0,
			);
		}
		if (this.frontRibbonBatch.count > 0) {
			const softCol = parseHexRgbNormalized(palette.accentSoft);
			const glowCol = parseHexRgbNormalized(palette.glow);
			this.drawRibbonBatch(
				this.frontRibbonBatch,
				softCol,
				glowCol,
				baseLineWidth * 1.6,
				glowBlur,
			);
		}
	}

	renderSpectrogram(
		bins: Uint8Array<ArrayBufferLike>,
		binCount: number,
		cycles: number,
		zoom: number,
		palette: ScopeThemePalette,
	): void {
		if (this.isContextLost || !this.resources || binCount <= 0) return;
		this.persistenceFadeFrames = 0;
		this.persistenceTailActive = false;
		const gl = this.gl;
		const scrollWidth = Math.max(64, Math.min(512, Math.round(this.cssWidth)));
		const spec = this.ensureSpectrogramTexture(scrollWidth, binCount);
		if (!spec) return;

		const effectiveBins = downsampleBins(
			bins,
			binCount,
			spec.downsampleScratch,
		);
		const timeScale = Math.max(0.5, Math.min(2, cycles / 2));
		const columnsToWrite = Math.max(1, Math.min(4, Math.round(timeScale)));

		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, spec.texture);
		gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
		for (let i = 0; i < binCount; i++) {
			spec.columnScratch[i] = effectiveBins[i] ?? 0;
		}
		for (let c = 0; c < columnsToWrite; c++) {
			gl.texSubImage2D(
				gl.TEXTURE_2D,
				0,
				spec.headColumn,
				0,
				1,
				binCount,
				gl.RED,
				gl.UNSIGNED_BYTE,
				spec.columnScratch,
			);
			spec.headColumn = (spec.headColumn + 1) % spec.width;
		}

		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		gl.disable(gl.BLEND);

		const prog = this.resources.spectrogram;
		this.activateProgram(prog.program);
		gl.bindVertexArray(this.resources.emptyVao);
		gl.uniform1i(prog.uSpecTex, 0);
		gl.uniform2f(prog.uResolution, this.cssWidth, this.cssHeight);
		gl.uniform2f(
			prog.uScrollParams,
			(spec.width - 1) / spec.width,
			(spec.headColumn + 0.5) / spec.width,
		);
		gl.uniform1f(prog.uMagnitudeScale, Math.max(0.25, Math.min(4, zoom)));
		this.setVec3(prog.uBackground, parseHexRgbNormalized(palette.background));
		this.setVec3(prog.uGridColor, parseHexRgbNormalized(palette.grid));
		this.setVec3(prog.uLowColor, parseHexRgbNormalized(palette.spectrogramLow));
		this.setVec3(prog.uMidColor, parseHexRgbNormalized(palette.spectrogramMid));
		this.setVec3(
			prog.uHighColor,
			parseHexRgbNormalized(palette.spectrogramHigh),
		);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	renderAsteroids(
		samples: Uint8Array | Float32Array,
		hz: number,
		sampleRate: number,
		cycles: number,
		triggerLevel: number,
		zoom: number,
		palette: ScopeThemePalette,
		pressedKeys: ReadonlySet<string>,
		intensityMultiplier: number,
		glowBlur: number,
	): void {
		if (this.isContextLost || !this.resources) return;
		this.persistenceFadeFrames = 0;
		this.persistenceTailActive = false;
		const { state, energy, now } = stepAsteroidsSimulation(
			this.canvas,
			this.cssWidth,
			this.cssHeight,
			samples,
			hz,
			sampleRate,
			cycles,
			triggerLevel,
			zoom,
			pressedKeys,
			intensityMultiplier,
		);

		this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
		this.gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		this.gl.disable(this.gl.BLEND);
		this.drawBackdropQuad(palette, 4, zoom);

		// Stars, sparks, ship fill, thrusters, health bar in one flat-shape batch.
		this.shapeBatch.reset();
		const dim = parseHexRgbNormalized(palette.dim);
		for (let star = 0; star < 42; star++) {
			const twinkle = Math.min(
				1,
				0.45 + Math.sin(now * 0.002 + star) * 0.25 + energy * 0.3,
			);
			const sx = ((star * 53.1) % 1) * this.cssWidth;
			const sy = ((star * 29.7) % 1) * this.cssHeight;
			this.shapeBatch.addRect(
				sx,
				sy,
				1.5,
				1.5,
				dim[0],
				dim[1],
				dim[2],
				twinkle,
			);
		}

		const highlight = parseHexRgbNormalized(palette.highlight);
		for (const spark of state.sparks) {
			const alpha = Math.max(0, 1 - spark.age / 0.42);
			for (let dot = 0; dot < 7; dot++) {
				const angle = spark.seed + dot * 0.9;
				const distance = spark.age * (28 + dot * 4);
				this.shapeBatch.addRect(
					spark.x + Math.cos(angle) * distance,
					spark.y + Math.sin(angle) * distance,
					2.2,
					2.2,
					highlight[0],
					highlight[1],
					highlight[2],
					alpha,
				);
			}
		}

		// Ship body & thrusters
		if (state.explodingUntil <= now && state.health > 0) {
			const shipAlpha = now < state.hitUntil ? 0.42 : 1;
			const shipCol = parseHexRgbNormalized(
				now < state.hitUntil ? palette.alert : palette.light,
			);
			const cosA = Math.cos(state.shipAngle);
			const sinA = Math.sin(state.shipAngle);
			const tx = (lx: number, ly: number) =>
				state.shipX + lx * cosA - ly * sinA;
			const ty = (lx: number, ly: number) =>
				state.shipY + lx * sinA + ly * cosA;
			// Split concave ship chevron into two triangles
			const noseX = tx(14, 0);
			const noseY = ty(14, 0);
			const tailX = tx(-6, 0);
			const tailY = ty(-6, 0);
			const topWingX = tx(-10, -8);
			const topWingY = ty(-10, -8);
			const botWingX = tx(-10, 8);
			const botWingY = ty(-10, 8);
			this.shapeBatch.addTriangle(
				noseX,
				noseY,
				topWingX,
				topWingY,
				tailX,
				tailY,
				shipCol[0],
				shipCol[1],
				shipCol[2],
				shipAlpha,
			);
			this.shapeBatch.addTriangle(
				noseX,
				noseY,
				tailX,
				tailY,
				botWingX,
				botWingY,
				shipCol[0],
				shipCol[1],
				shipCol[2],
				shipAlpha,
			);
			if (pressedKeys.has("ArrowUp")) {
				const warm = parseHexRgbNormalized(palette.warm);
				for (let flame = 0; flame < 4; flame++) {
					const fx = tx(-14 - flame * 3, 0);
					const fy = ty(-14 - flame * 3, 0);
					const size = 4 + flame * 0.5;
					this.shapeBatch.addRect(
						fx - size * 0.5,
						fy - size * 0.5,
						size,
						size,
						warm[0],
						warm[1],
						warm[2],
						0.9,
					);
				}
			}
		}

		// Health bar
		const sec = parseHexRgbNormalized(palette.accentSecondary);
		const healthCol = parseHexRgbNormalized(
			state.health <= 25 ? palette.alert : palette.accentSoft,
		);
		this.shapeBatch.addRect(
			6,
			this.cssHeight - 7,
			62,
			3,
			sec[0],
			sec[1],
			sec[2],
			0.45,
		);
		this.shapeBatch.addRect(
			6,
			this.cssHeight - 7,
			62 * Math.max(0, state.health / ASTEROIDS_MAX_HEALTH),
			3,
			healthCol[0],
			healthCol[1],
			healthCol[2],
			1.0,
		);

		this.gl.enable(this.gl.BLEND);
		this.gl.blendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA);
		this.drawShapeBatch(this.shapeBatch);

		// Asteroids vector outlines in one ribbon draw call
		this.ribbonBatch.reset();
		const rockHalfWidth = this.ribbonHalfWidth(1.5, glowBlur * 0.45);
		this.ensurePointsCapacity(9);
		for (const asteroid of state.asteroids) {
			const rot = now * 0.0008 + asteroid.seed;
			for (let point = 0; point < 9; point++) {
				const angle = rot + (point / 9) * Math.PI * 2;
				const radius =
					asteroid.radius * (0.75 + ((point * 0.21 + asteroid.seed) % 0.34));
				this.pointsScratch[point * 2] = asteroid.x + Math.cos(angle) * radius;
				this.pointsScratch[point * 2 + 1] =
					asteroid.y + Math.sin(angle) * radius;
			}
			this.ribbonBatch.addPolyline(
				this.pointsScratch,
				9,
				rockHalfWidth,
				0.95,
				true,
			);
		}
		if (this.ribbonBatch.count > 0) {
			const soft = parseHexRgbNormalized(palette.accentSoft);
			const glow = parseHexRgbNormalized(palette.glow);
			this.drawRibbonBatch(this.ribbonBatch, soft, glow, 1.5, glowBlur * 0.45);
		}

		// Bullets & explosion rays in one glowing ribbon draw call
		this.frontRibbonBatch.reset();
		const bulletHalfWidth = this.ribbonHalfWidth(2.0, glowBlur);
		for (const bullet of state.bullets) {
			this.frontRibbonBatch.addSegment(
				bullet.x,
				bullet.y,
				bullet.x - bullet.vx * 0.035,
				bullet.y - bullet.vy * 0.035,
				bulletHalfWidth,
				1.0,
			);
		}
		if (state.explodingUntil > now) {
			const progress = Math.max(
				0,
				Math.min(1, 1 - (state.explodingUntil - now) / 700),
			);
			const inner = 3 + progress * 9;
			const outer = 12 + progress * 34;
			for (let ray = 0; ray < 14; ray++) {
				const angle = (ray / 14) * Math.PI * 2;
				this.frontRibbonBatch.addSegment(
					state.shipX + Math.cos(angle) * inner,
					state.shipY + Math.sin(angle) * inner,
					state.shipX + Math.cos(angle) * outer,
					state.shipY + Math.sin(angle) * outer,
					bulletHalfWidth,
					1 - progress,
				);
			}
		}
		if (this.frontRibbonBatch.count > 0) {
			const bright = parseHexRgbNormalized(palette.bright);
			const glow = parseHexRgbNormalized(palette.glow);
			this.drawRibbonBatch(this.frontRibbonBatch, bright, glow, 2.0, glowBlur);
		}
	}

	private ribbonHalfWidth(coreWidth: number, glowBlur: number): number {
		// Expand strip enough to house both core stroke and smooth exponential halo.
		const glowSpread = glowBlur > 0 ? Math.min(10, glowBlur * 1.15) : 1.2;
		return Math.max(1.5, coreWidth * 0.5 + glowSpread);
	}

	private ensurePointsCapacity(pointCount: number): void {
		const needed = pointCount * 2;
		if (this.pointsScratch.length >= needed) return;
		let next = this.pointsScratch.length;
		while (next < needed) next *= 2;
		this.pointsScratch = new Float32Array(next);
	}

	private activateProgram(program: WebGLProgram): void {
		// biome-ignore lint/correctness/useHookAtTopLevel: WebGL2RenderingContext.useProgram is a WebGL API, not a React hook
		this.gl.useProgram(program);
	}

	private setVec3(location: WebGLUniformLocation | null, rgb: RgbVec3): void {
		this.gl.uniform3f(location, rgb[0], rgb[1], rgb[2]);
	}

	private drawBackdropQuad(
		palette: ScopeThemePalette,
		gridMode: number,
		zoom: number,
	): void {
		if (!this.resources) return;
		const gl = this.gl;
		const prog = this.resources.backdrop;
		const minDim = Math.min(this.cssWidth, this.cssHeight);
		const radiusBase = minDim * 0.23;
		const radiusOuter = radiusBase + minDim * 0.27 * zoom * 0.65;

		this.activateProgram(prog.program);
		gl.bindVertexArray(this.resources.emptyVao);
		gl.uniform2f(prog.uResolution, this.cssWidth, this.cssHeight);
		this.setVec3(prog.uBackground, parseHexRgbNormalized(palette.background));
		this.setVec3(prog.uGridColor, parseHexRgbNormalized(palette.grid));
		this.setVec3(
			prog.uCenterLineColor,
			parseHexRgbNormalized(palette.centerLine),
		);
		this.setVec3(prog.uAccentDim, parseHexRgbNormalized(palette.accentDim));
		gl.uniform1i(prog.uGridMode, gridMode);
		gl.uniform1f(prog.uOrbitalRadiusBase, radiusBase);
		gl.uniform1f(prog.uOrbitalRadiusOuter, radiusOuter);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	private drawRibbonBatch(
		batch: RibbonBatchBuilder,
		coreColor: RgbVec3,
		glowColor: RgbVec3,
		coreWidth: number,
		glowBlur: number,
	): void {
		if (!this.resources || batch.count === 0) return;
		const gl = this.gl;
		const data = batch.view();
		const prog = this.resources.ribbon;
		const halfWidth = this.ribbonHalfWidth(coreWidth, glowBlur);
		const coreRatio = Math.min(0.85, (coreWidth * 0.5 + 0.35) / halfWidth);
		const glowIntensity =
			glowBlur > 0 ? Math.min(0.62, 0.2 + glowBlur * 0.05) : 0;
		const glowFalloff = glowBlur > 0 ? 3.8 : 8.0;

		this.activateProgram(prog.program);
		gl.bindVertexArray(this.resources.ribbonVao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.resources.ribbonVbo);
		if (data.byteLength > this.resources.ribbonVboBytes) {
			const nextBytes = Math.max(
				data.byteLength,
				this.resources.ribbonVboBytes * 2,
			);
			gl.bufferData(gl.ARRAY_BUFFER, nextBytes, gl.DYNAMIC_DRAW);
			this.resources.ribbonVboBytes = nextBytes;
		}
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);

		gl.uniform2f(prog.uViewport, this.cssWidth, this.cssHeight);
		this.setVec3(prog.uCoreColor, coreColor);
		this.setVec3(prog.uGlowColor, glowColor);
		gl.uniform1f(prog.uCoreRatio, coreRatio);
		gl.uniform1f(prog.uGlowIntensity, glowIntensity);
		gl.uniform1f(prog.uGlowFalloff, glowFalloff);

		gl.drawArrays(gl.TRIANGLE_STRIP, 0, batch.count);
	}

	private drawShapeBatch(batch: FlatShapeBatchBuilder): void {
		if (!this.resources || batch.count === 0) return;
		const gl = this.gl;
		const data = batch.view();
		const prog = this.resources.shape;

		this.activateProgram(prog.program);
		gl.bindVertexArray(this.resources.shapeVao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.resources.shapeVbo);
		if (data.byteLength > this.resources.shapeVboBytes) {
			const nextBytes = Math.max(
				data.byteLength,
				this.resources.shapeVboBytes * 2,
			);
			gl.bufferData(gl.ARRAY_BUFFER, nextBytes, gl.DYNAMIC_DRAW);
			this.resources.shapeVboBytes = nextBytes;
		}
		gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
		gl.uniform2f(prog.uViewport, this.cssWidth, this.cssHeight);
		gl.drawArrays(gl.TRIANGLES, 0, batch.count);
	}

	/**
	 * Renders a trace through a ping-pong phosphor persistence FBO when glow is
	 * enabled, giving authentic CRT afterglow, then composites over the grid.
	 * Skips the FBO on low quality (`glowBlur === 0`) for minimal GPU bandwidth.
	 */
	private renderWithPersistence(
		persistenceKey: string,
		palette: ScopeThemePalette,
		gridMode: number,
		zoom: number,
		glowBlur: number,
		dtMs: number,
		baseDecayPer60Hz: number,
		silent: boolean,
		drawTrace: () => void,
	): void {
		if (!this.resources) return;
		const gl = this.gl;

		if (glowBlur <= 0) {
			this.persistenceFadeFrames = 0;
			this.persistenceTailActive = false;
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
			gl.disable(gl.BLEND);
			this.drawBackdropQuad(palette, gridMode, zoom);
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
			drawTrace();
			return;
		}

		const target = this.ensurePersistenceTarget(persistenceKey);
		if (!target) {
			this.persistenceFadeFrames = 0;
			this.persistenceTailActive = false;
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
			gl.disable(gl.BLEND);
			this.drawBackdropQuad(palette, gridMode, zoom);
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
			drawTrace();
			return;
		}

		let effectiveDecayBase = baseDecayPer60Hz;
		if (silent) {
			if (this.persistenceFadeFrames <= 1) {
				this.persistenceFadeFrames = 0;
				this.persistenceTailActive = false;
				this.clearPersistence(target);
				effectiveDecayBase = 0;
			} else {
				this.persistenceFadeFrames--;
				this.persistenceTailActive = true;
				effectiveDecayBase = Math.min(baseDecayPer60Hz, 0.62);
			}
		} else {
			this.persistenceFadeFrames = 8;
			this.persistenceTailActive = false;
		}

		const readIdx = target.readIndex;
		const writeIdx: 0 | 1 = readIdx === 0 ? 1 : 0;
		const clampedDt = Math.max(4, Math.min(80, dtMs > 0 ? dtMs : 16.67));
		const decay =
			effectiveDecayBase > 0 ? effectiveDecayBase ** (clampedDt / 16.67) : 0;

		// 1. Write faded previous phosphor + fresh trace into write FBO
		gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffers[writeIdx]);
		gl.viewport(0, 0, target.width, target.height);
		gl.disable(gl.BLEND);
		this.drawTextureQuad(target.textures[readIdx], decay);

		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		drawTrace();

		target.readIndex = writeIdx;

		// 2. Render CRT backdrop onto default framebuffer and composite persistence on top
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.viewport(0, 0, this.pixelWidth, this.pixelHeight);
		gl.disable(gl.BLEND);
		this.drawBackdropQuad(palette, gridMode, zoom);

		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		this.drawTextureQuad(target.textures[writeIdx], 1.0);
	}

	private drawTextureQuad(texture: WebGLTexture, factor: number): void {
		if (!this.resources) return;
		const gl = this.gl;
		const prog = this.resources.composite;
		this.activateProgram(prog.program);
		gl.bindVertexArray(this.resources.emptyVao);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.uniform1i(prog.uTexture, 0);
		gl.uniform1f(prog.uFactor, factor);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	private ensurePersistenceTarget(key: string): PersistenceTarget | null {
		const gl = this.gl;
		if (
			this.persistence &&
			this.persistence.width === this.pixelWidth &&
			this.persistence.height === this.pixelHeight
		) {
			if (this.persistence.dirtyKey !== key) {
				this.clearPersistence(this.persistence);
				this.persistence.dirtyKey = key;
			}
			return this.persistence;
		}

		this.disposePersistence();
		const textures: WebGLTexture[] = [];
		const framebuffers: WebGLFramebuffer[] = [];
		for (let i = 0; i < 2; i++) {
			const tex = gl.createTexture();
			const fb = gl.createFramebuffer();
			if (!tex || !fb) {
				if (tex) gl.deleteTexture(tex);
				if (fb) gl.deleteFramebuffer(fb);
				for (const t of textures) gl.deleteTexture(t);
				for (const f of framebuffers) gl.deleteFramebuffer(f);
				return null;
			}
			gl.bindTexture(gl.TEXTURE_2D, tex);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			gl.texImage2D(
				gl.TEXTURE_2D,
				0,
				gl.RGBA8,
				this.pixelWidth,
				this.pixelHeight,
				0,
				gl.RGBA,
				gl.UNSIGNED_BYTE,
				null,
			);
			gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
			gl.framebufferTexture2D(
				gl.FRAMEBUFFER,
				gl.COLOR_ATTACHMENT0,
				gl.TEXTURE_2D,
				tex,
				0,
			);
			if (
				gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
			) {
				gl.bindFramebuffer(gl.FRAMEBUFFER, null);
				gl.deleteTexture(tex);
				gl.deleteFramebuffer(fb);
				for (const t of textures) gl.deleteTexture(t);
				for (const f of framebuffers) gl.deleteFramebuffer(f);
				return null;
			}
			textures.push(tex);
			framebuffers.push(fb);
		}
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);

		const created: PersistenceTarget = {
			width: this.pixelWidth,
			height: this.pixelHeight,
			textures: [textures[0], textures[1]],
			framebuffers: [framebuffers[0], framebuffers[1]],
			readIndex: 0,
			dirtyKey: key,
		};
		this.clearPersistence(created);
		this.persistence = created;
		return created;
	}

	private clearPersistence(target: PersistenceTarget): void {
		const gl = this.gl;
		gl.clearColor(0, 0, 0, 0);
		for (const fb of target.framebuffers) {
			gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
			gl.clear(gl.COLOR_BUFFER_BIT);
		}
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
	}

	private disposePersistence(): void {
		if (!this.persistence) return;
		const gl = this.gl;
		for (const fb of this.persistence.framebuffers) gl.deleteFramebuffer(fb);
		for (const tex of this.persistence.textures) gl.deleteTexture(tex);
		this.persistence = null;
	}

	private ensureSpectrogramTexture(
		width: number,
		binCount: number,
	): SpectrogramTextureState | null {
		const gl = this.gl;
		if (
			this.spectrogram &&
			this.spectrogram.width === width &&
			this.spectrogram.binCount === binCount
		) {
			return this.spectrogram;
		}
		this.disposeSpectrogram();
		const texture = gl.createTexture();
		if (!texture) return null;
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texImage2D(
			gl.TEXTURE_2D,
			0,
			gl.R8,
			width,
			binCount,
			0,
			gl.RED,
			gl.UNSIGNED_BYTE,
			new Uint8Array(width * binCount),
		);
		this.spectrogram = {
			texture,
			width,
			binCount,
			headColumn: 0,
			columnScratch: new Uint8Array(binCount),
			downsampleScratch: new Uint8Array(binCount),
		};
		return this.spectrogram;
	}

	private disposeSpectrogram(): void {
		if (!this.spectrogram) return;
		this.gl.deleteTexture(this.spectrogram.texture);
		this.spectrogram = null;
	}
}
