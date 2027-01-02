import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScopeProvider } from "@/context/ScopeContext";
import {
	VISUALIZATION_MODES,
	type VisualizationMode,
} from "@/features/visualization/visualizationModes";
import PerformanceAudioDisplay from "./PerformanceAudioDisplay";

type CanvasFrame = FrameRequestCallback;

function createAnalyser() {
	let phase = 0;
	const timeTargets: Float32Array[] = [];
	const frequencyTargets: Uint8Array[] = [];
	const analyser = {
		fftSize: 256,
		frequencyBinCount: 128,
		getFloatTimeDomainData(target: Float32Array) {
			timeTargets.push(target);
			for (let index = 0; index < target.length; index++) {
				target[index] = Math.sin(index * 0.08 + phase);
			}
			phase += 0.35;
		},
		getByteFrequencyData(target: Uint8Array) {
			frequencyTargets.push(target);
			for (let index = 0; index < target.length; index++) {
				target[index] = (index * 13 + Math.round(phase * 20)) % 255;
			}
		},
	} as unknown as AnalyserNode;
	return { analyser, frequencyTargets, timeTargets };
}

type DisplayMode = VisualizationMode | "scope" | "waterfall";
type CanvasDimensions = {
	clientWidth?: number;
	clientHeight?: number;
	visibleWidth?: number;
	visibleHeight?: number;
};

function mountDisplay(
	mode: DisplayMode,
	{
		clientWidth = 320,
		clientHeight = 180,
		visibleWidth = clientWidth,
		visibleHeight = clientHeight,
	}: CanvasDimensions = {},
) {
	const analyserState = createAnalyser();
	const analyserNodeRef = { current: analyserState.analyser };
	const audioCtxRef = { current: { sampleRate: 48_000 } as AudioContext };
	const renderDisplay = (displayMode: DisplayMode) => (
		<ScopeProvider
			analyserNodeRef={analyserNodeRef}
			audioCtxRef={audioCtxRef}
			effectivePitchHz={220}
		>
			<PerformanceAudioDisplay mode={displayMode} />
		</ScopeProvider>
	);
	const result = render(renderDisplay(mode));
	const canvas = result.container.querySelector("canvas");
	if (!canvas) throw new Error("Expected a performance display canvas");
	Object.defineProperties(canvas, {
		clientWidth: { configurable: true, value: clientWidth },
		clientHeight: { configurable: true, value: clientHeight },
		getBoundingClientRect: {
			configurable: true,
			value: () => ({ width: visibleWidth, height: visibleHeight }),
		},
	});
	return {
		...result,
		analyserState,
		canvas,
		rerenderMode: (nextMode: DisplayMode) =>
			result.rerender(renderDisplay(nextMode)),
	};
}

describe("PerformanceAudioDisplay (browser)", () => {
	let frameCallbacks: CanvasFrame[];
	let nextFrameId: number;

	beforeEach(() => {
		frameCallbacks = [];
		nextFrameId = 0;
		vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
			frameCallbacks.push(callback);
			return ++nextFrameId;
		});
		vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
		vi.spyOn(window, "matchMedia").mockImplementation(() => ({
			matches: false,
			media: "(pointer: coarse)",
			addEventListener: () => {},
			removeEventListener: () => {},
			addListener: () => {},
			removeListener: () => {},
			onchange: null,
			dispatchEvent: () => false,
		}));
		Object.defineProperty(window, "devicePixelRatio", {
			configurable: true,
			value: 1,
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	function step(timestamp: number) {
		const callback = frameCallbacks.shift();
		if (!callback) throw new Error("Expected a scheduled animation frame");
		act(() => callback(timestamp));
	}

	it.each([
		"scope",
		"waterfall",
		"waveform",
		"spectrogram",
		"orbital",
		"transferCurves",
		"asteroids",
	] as const)("consumes analyser data and renders frames for %s", (mode) => {
		const { analyserState, canvas } = mountDisplay(mode);
		expect(canvas.dataset.renderBackend).toBe("webgl2");
		step(0);
		const firstImage = canvas.toDataURL();
		step(40);

		expect(canvas.toDataURL()).not.toBe(firstImage);
		expect(canvas.width).toBe(320);
		expect(canvas.height).toBe(180);
		expect(analyserState.timeTargets[1]).toBe(analyserState.timeTargets[0]);
		if (mode === "waterfall" || mode === "spectrogram") {
			expect(analyserState.frequencyTargets[1]).toBe(
				analyserState.frequencyTargets[0],
			);
		}
	});

	it("downshifts the canvas tier under sustained slow frames", () => {
		const { canvas } = mountDisplay("scope");
		step(0);
		const isWebGl2 = canvas.dataset.renderBackend === "webgl2";
		const originalDrawArrays = WebGL2RenderingContext.prototype.drawArrays;
		const slowDrawSpy = isWebGl2
			? vi
					.spyOn(WebGL2RenderingContext.prototype, "drawArrays")
					.mockImplementation(function (
						this: WebGL2RenderingContext,
						mode: number,
						first: number,
						count: number,
					) {
						const deadline = performance.now() + 20;
						while (performance.now() < deadline) {
							// Simulate a slow GPU/compositor frame without changing application code.
						}
						return originalDrawArrays.call(this, mode, first, count);
					})
			: vi
					.spyOn(CanvasRenderingContext2D.prototype, "drawImage")
					.mockImplementation(() => {
						const deadline = performance.now() + 20;
						while (performance.now() < deadline) {
							// Simulate a slow canvas compositor without changing application code.
						}
					});

		const changes: string[] = [];
		let previousTier = canvas.dataset.performanceTier;
		const slowStep = (now: number) => {
			step(now);
			const tier = canvas.dataset.performanceTier;
			if (tier !== previousTier) {
				changes.push(tier ?? "missing");
				previousTier = tier;
			}
		};

		for (let now = 2_000; now <= 12_000; now += 2_000) {
			slowStep(now);
		}
		expect(changes).toEqual(["balanced", "low"]);

		slowDrawSpy.mockRestore();
	});

	it("keeps one full-canvas render target across HiDPI mode switches", () => {
		Object.defineProperty(window, "devicePixelRatio", {
			configurable: true,
			value: 2,
		});
		const { canvas, rerenderMode } = mountDisplay("scopeHistory", {
			clientWidth: 320,
			clientHeight: 180,
			visibleWidth: 160,
			visibleHeight: 90,
		});

		for (const [index, mode] of VISUALIZATION_MODES.entries()) {
			rerenderMode(mode);
			step((index + 1) * 40);

			expect(canvas.width).toBe(320);
			expect(canvas.height).toBe(180);
			expect(canvas.dataset.renderBackend).toBe("webgl2");
		}
	});

	it("falls back cleanly to Canvas 2D when WebGL2 is unavailable", () => {
		const originalGetContext = HTMLCanvasElement.prototype.getContext;
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
			function (this: HTMLCanvasElement, contextId: string, options?: unknown) {
				if (contextId === "webgl2") return null;
				return originalGetContext.call(
					this,
					contextId as "2d",
					options as CanvasRenderingContext2DSettings,
				);
			} as typeof HTMLCanvasElement.prototype.getContext,
		);

		const { canvas } = mountDisplay("waveform");
		expect(canvas.dataset.renderBackend).toBe("2d");
		step(0);
		const firstImage = canvas.toDataURL();
		step(40);

		expect(canvas.toDataURL()).not.toBe(firstImage);
		const transform = canvas.getContext("2d")?.getTransform();
		expect(transform?.a).toBeCloseTo(1);
		expect(transform?.d).toBeCloseTo(1);
	});

	it("handles webglcontextlost and webglcontextrestored without throwing", () => {
		const { canvas } = mountDisplay("waveform");
		expect(canvas.dataset.renderBackend).toBe("webgl2");
		step(0);

		const lostEvent = new Event("webglcontextlost", { cancelable: true });
		act(() => {
			canvas.dispatchEvent(lostEvent);
		});
		expect(lostEvent.defaultPrevented).toBe(true);

		// Should safely no-op while context is lost.
		step(40);

		const restoredEvent = new Event("webglcontextrestored");
		act(() => {
			canvas.dispatchEvent(restoredEvent);
		});

		step(80);
		const frame1 = canvas.toDataURL();
		step(120);
		expect(canvas.toDataURL()).not.toBe(frame1);
	});
});
