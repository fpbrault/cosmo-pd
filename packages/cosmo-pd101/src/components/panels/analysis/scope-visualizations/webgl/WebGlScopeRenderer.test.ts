import { describe, expect, it, vi } from "vitest";
import { WebGlScopeRenderer } from "./WebGlScopeRenderer";

function createMockWebGl2Context(options?: {
	compileStatus?: boolean;
	linkStatus?: boolean;
}) {
	let contextLost = false;
	const compileStatus = options?.compileStatus ?? true;
	const linkStatus = options?.linkStatus ?? true;

	const gl = {
		VERTEX_SHADER: 0x8b31,
		FRAGMENT_SHADER: 0x8b30,
		COMPILE_STATUS: 0x8b81,
		LINK_STATUS: 0x8b82,
		ARRAY_BUFFER: 0x8892,
		DYNAMIC_DRAW: 0x88e8,
		FLOAT: 0x1406,
		TRIANGLES: 0x0004,
		TRIANGLE_STRIP: 0x0005,
		FRAMEBUFFER: 0x8d40,
		COLOR_ATTACHMENT0: 0x8ce0,
		FRAMEBUFFER_COMPLETE: 0x8cd5,
		TEXTURE_2D: 0x0de1,
		TEXTURE0: 0x84c0,
		TEXTURE_MIN_FILTER: 0x2801,
		TEXTURE_MAG_FILTER: 0x2800,
		TEXTURE_WRAP_S: 0x2802,
		TEXTURE_WRAP_T: 0x2803,
		LINEAR: 0x2601,
		REPEAT: 0x2901,
		CLAMP_TO_EDGE: 0x812f,
		UNPACK_ALIGNMENT: 0x0cf5,
		R8: 0x8229,
		RED: 0x1903,
		RGBA8: 0x8058,
		RGBA: 0x1908,
		UNSIGNED_BYTE: 0x1401,
		BLEND: 0x0be2,
		ONE: 1,
		ONE_MINUS_SRC_ALPHA: 0x0303,
		COLOR_BUFFER_BIT: 0x4000,
		createShader: vi.fn(() => ({})),
		shaderSource: vi.fn(),
		compileShader: vi.fn(),
		getShaderParameter: vi.fn(() => compileStatus),
		deleteShader: vi.fn(),
		createProgram: vi.fn(() => ({})),
		attachShader: vi.fn(),
		linkProgram: vi.fn(),
		getProgramParameter: vi.fn(() => linkStatus),
		deleteProgram: vi.fn(),
		createVertexArray: vi.fn(() => ({})),
		bindVertexArray: vi.fn(),
		deleteVertexArray: vi.fn(),
		createBuffer: vi.fn(() => ({})),
		bindBuffer: vi.fn(),
		bufferData: vi.fn(),
		bufferSubData: vi.fn(),
		deleteBuffer: vi.fn(),
		enableVertexAttribArray: vi.fn(),
		vertexAttribPointer: vi.fn(),
		getUniformLocation: vi.fn(() => ({})),
		useProgram: vi.fn(),
		uniform1i: vi.fn(),
		uniform1f: vi.fn(),
		uniform2f: vi.fn(),
		uniform3f: vi.fn(),
		viewport: vi.fn(),
		bindFramebuffer: vi.fn(),
		createFramebuffer: vi.fn(() => ({})),
		deleteFramebuffer: vi.fn(),
		framebufferTexture2D: vi.fn(),
		checkFramebufferStatus: vi.fn(() => 0x8cd5),
		createTexture: vi.fn(() => ({})),
		deleteTexture: vi.fn(),
		activeTexture: vi.fn(),
		bindTexture: vi.fn(),
		pixelStorei: vi.fn(),
		texParameteri: vi.fn(),
		texImage2D: vi.fn(),
		texSubImage2D: vi.fn(),
		clearColor: vi.fn(),
		clear: vi.fn(),
		enable: vi.fn(),
		disable: vi.fn(),
		blendFunc: vi.fn(),
		drawArrays: vi.fn(),
		isContextLost: vi.fn(() => contextLost),
	};

	return {
		gl,
		setContextLost(lost: boolean) {
			contextLost = lost;
		},
	};
}

describe("WebGlScopeRenderer", () => {
	it("returns null when webgl2 context is unavailable or mocked as 2D", () => {
		const canvasNull = {
			getContext: vi.fn(() => null),
		} as unknown as HTMLCanvasElement;
		expect(WebGlScopeRenderer.tryCreate(canvasNull)).toBeNull();

		const canvas2dMock = {
			getContext: vi.fn(() => ({
				fillRect: vi.fn(),
				beginPath: vi.fn(),
			})),
		} as unknown as HTMLCanvasElement;
		expect(WebGlScopeRenderer.tryCreate(canvas2dMock)).toBeNull();
	});

	it("returns null cleanly if shader compilation fails", () => {
		const { gl } = createMockWebGl2Context({ compileStatus: false });
		const canvas = {
			width: 320,
			height: 180,
			getContext: vi.fn(() => gl),
		} as unknown as HTMLCanvasElement;

		expect(WebGlScopeRenderer.tryCreate(canvas)).toBeNull();
		expect(gl.deleteShader).toHaveBeenCalled();
	});

	it("handles context loss and restores GL programs cleanly", () => {
		const { gl, setContextLost } = createMockWebGl2Context();
		const canvas = {
			width: 320,
			height: 180,
			getContext: vi.fn(() => gl),
		} as unknown as HTMLCanvasElement;

		const renderer = WebGlScopeRenderer.tryCreate(canvas);
		expect(renderer).not.toBeNull();
		if (!renderer) return;

		expect(renderer.isContextLost).toBe(false);
		const initialCreateProgramCalls = gl.createProgram.mock.calls.length;

		setContextLost(true);
		renderer.handleContextLost();
		expect(renderer.isContextLost).toBe(true);
		expect(renderer.handleContextRestored()).toBe(false);

		setContextLost(false);
		expect(renderer.handleContextRestored()).toBe(true);
		expect(renderer.isContextLost).toBe(false);
		expect(gl.createProgram.mock.calls.length).toBeGreaterThan(
			initialCreateProgramCalls,
		);

		renderer.dispose();
		expect(gl.deleteProgram).toHaveBeenCalled();
	});
});
