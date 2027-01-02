/**
 * GLSL ES 3.00 shaders for the hardware-accelerated WebGL2 CRT scope renderer.
 *
 * Four compact programs cover every visualization mode:
 *  1. CRT Backdrop & Graticule Grid (full-screen triangle, procedural grid + vignette + subtle scanlines)
 *  2. SDF Glow Ribbon (anti-aliased triangle-strip traces with optical phosphor bloom)
 *  3. GPU Ring-Buffer Spectrogram (1-column texSubImage2D upload + LUT fragment shader)
 *  4. Phosphor Persistence Composite & Flat 2D Shapes (CRT afterglow FBO blit + markers/asteroids fills)
 */

export const FULLSCREEN_VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
	vec2 pos = vec2(
		(gl_VertexID == 1) ? 3.0 : -1.0,
		(gl_VertexID == 2) ? 3.0 : -1.0
	);
	vUv = pos * 0.5 + 0.5;
	gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const CRT_BACKDROP_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec3 uBackground;
uniform vec3 uGridColor;
uniform vec3 uCenterLineColor;
uniform vec3 uAccentDim;
// 0 = waveform (10x4 + center), 1 = history (12x6), 2 = orbital (10x4 + 2 rings),
// 3 = transferCurves (10x4 + 3 vertical guides), 4 = asteroids (10x4 + dim overlay)
uniform int uGridMode;
uniform float uOrbitalRadiusBase;
uniform float uOrbitalRadiusOuter;

float lineMask(float distPx, float halfWidthPx) {
	return 1.0 - smoothstep(max(0.0, halfWidthPx - 0.6), halfWidthPx + 0.6, distPx);
}

void main() {
	// Top-down pixel coordinates to match Canvas 2D layout exactly.
	vec2 px = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
	vec2 centered = vUv - 0.5;
	float vignette = clamp(1.0 - dot(centered, centered) * 0.42, 0.72, 1.05);
	// Subtle CRT scanline sheen (keeps readability crisp even on mini scopes).
	float scanline = 0.985 + 0.015 * sin(px.y * 3.14159265);
	vec3 col = uBackground * vignette * scanline;

	if (uGridMode == 1) {
		// 12x6 perspective history grid
		float gx = abs(fract(vUv.x * 12.0 + 0.5) - 0.5) * (uResolution.x / 12.0);
		float gy = abs(fract(vUv.y * 6.0 + 0.5) - 0.5) * (uResolution.y / 6.0);
		float grid = max(lineMask(gx, 0.55), lineMask(gy, 0.55));
		col = mix(col, uGridColor, grid * 0.35);
	} else {
		// Standard 10x4 oscilloscope graticule
		float gx = abs(fract(vUv.x * 10.0 + 0.5) - 0.5) * (uResolution.x / 10.0);
		float gy = abs(fract(vUv.y * 4.0 + 0.5) - 0.5) * (uResolution.y / 4.0);
		float grid = max(lineMask(gx, 0.55), lineMask(gy, 0.55));
		col = mix(col, uGridColor, grid * 0.35);

		float centerDist = abs(px.y - uResolution.y * 0.5);
		float centerMask = lineMask(centerDist, 0.85);
		col = mix(col, uCenterLineColor, centerMask * 0.6);
	}

	if (uGridMode == 2) {
		float dist = length(px - uResolution * 0.5);
		float r1 = lineMask(abs(dist - uOrbitalRadiusBase), 0.7);
		float r2 = lineMask(abs(dist - uOrbitalRadiusOuter), 0.7);
		col = mix(col, uAccentDim, max(r1, r2) * 0.85);
	} else if (uGridMode == 3) {
		float inY = step(6.0, px.y) * step(px.y, uResolution.y - 6.0);
		float g1 = lineMask(abs(px.x - uResolution.x * 0.25), 0.6);
		float g2 = lineMask(abs(px.x - uResolution.x * 0.5), 0.6);
		float g3 = lineMask(abs(px.x - uResolution.x * 0.75), 0.6);
		col = mix(col, uAccentDim, max(g1, max(g2, g3)) * inY * 0.85);
	} else if (uGridMode == 4) {
		col *= 0.42;
	}

	fragColor = vec4(col, 1.0);
}
`;

export const SDF_RIBBON_VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
layout(location = 1) in float aSideDist;
layout(location = 2) in float aAlpha;

uniform vec2 uViewport;

out float vSideDist;
out float vAlpha;

void main() {
	// Convert CSS pixel coordinates (top-left origin) into clip space [-1, 1].
	vec2 ndc = vec2(
		(aPosition.x / uViewport.x) * 2.0 - 1.0,
		1.0 - (aPosition.y / uViewport.y) * 2.0
	);
	vSideDist = aSideDist;
	vAlpha = aAlpha;
	gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const SDF_RIBBON_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in float vSideDist;
in float vAlpha;
out vec4 fragColor;

uniform vec3 uCoreColor;
uniform vec3 uGlowColor;
uniform float uCoreRatio;
uniform float uGlowIntensity;
uniform float uGlowFalloff;

void main() {
	float d = abs(vSideDist);
	// Analytic anti-aliased core + optical exponential phosphor halo.
	float aa = max(fwidth(d), 0.04);
	float core = 1.0 - smoothstep(max(0.0, uCoreRatio - aa), uCoreRatio + aa, d);
	float halo = exp(-d * d * uGlowFalloff) * uGlowIntensity;
	float intensity = clamp(core + halo, 0.0, 1.0);
	float alpha = intensity * vAlpha;
	if (alpha < 0.003) discard;
	// Subtle hot-center boost gives the trace a real CRT phosphor core feel.
	vec3 color = mix(uGlowColor, uCoreColor, clamp(core * 1.15, 0.0, 1.0));
	fragColor = vec4(color * alpha, alpha);
}
`;

export const PERSISTENCE_COMPOSITE_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform float uFactor;

void main() {
	vec4 texel = texture(uTexture, vUv);
	fragColor = texel * uFactor;
}
`;

export const SPECTROGRAM_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSpecTex;
uniform vec2 uResolution;
// x = (width - 1) / width, y = (headColumn + 0.5) / width (avoids wrap-seam bleed)
uniform vec2 uScrollParams;
uniform float uMagnitudeScale;
uniform vec3 uBackground;
uniform vec3 uGridColor;
uniform vec3 uLowColor;
uniform vec3 uMidColor;
uniform vec3 uHighColor;

float lineMask(float distPx, float halfWidthPx) {
	return 1.0 - smoothstep(max(0.0, halfWidthPx - 0.6), halfWidthPx + 0.6, distPx);
}

void main() {
	// Ring-buffer horizontal UV scroll: newest column sits at the right edge.
	float u = fract(vUv.x * uScrollParams.x + uScrollParams.y);
	float raw = texture(uSpecTex, vec2(u, vUv.y)).r;
	float v = clamp(raw * uMagnitudeScale, 0.0, 1.0);

	vec3 col = uBackground;
	if (v > 0.007) {
		float eased = v * v * (3.0 - 2.0 * v);
		vec3 heat;
		float alpha;
		if (eased <= 0.5) {
			float t = eased * 2.0;
			heat = mix(uLowColor, uMidColor, t);
			alpha = 0.46 + t * 0.30;
		} else {
			float t = (eased - 0.5) * 2.0;
			heat = mix(uMidColor, uHighColor, t);
			alpha = 0.76 + t * 0.18;
		}
		col = mix(uBackground, heat, alpha);
	}

	// Subtle horizontal frequency reference grid (5 divisions matching Canvas 2D).
	float py = (1.0 - vUv.y) * uResolution.y;
	float gy = abs(fract(vUv.y * 5.0 + 0.5) - 0.5) * (uResolution.y / 5.0);
	float grid = lineMask(gy, 0.55) * step(0.05, vUv.y) * step(vUv.y, 0.95);
	col = mix(col, uGridColor, grid * 0.30);

	// Gentle CRT glass vignette + micro-scanline.
	vec2 centered = vUv - 0.5;
	float vignette = clamp(1.0 - dot(centered, centered) * 0.32, 0.78, 1.04);
	float scanline = 0.985 + 0.015 * sin(py * 3.14159265);
	fragColor = vec4(col * vignette * scanline, 1.0);
}
`;

export const FLAT_SHAPE_VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
layout(location = 1) in vec4 aColor;

uniform vec2 uViewport;

out vec4 vColor;

void main() {
	vec2 ndc = vec2(
		(aPosition.x / uViewport.x) * 2.0 - 1.0,
		1.0 - (aPosition.y / uViewport.y) * 2.0
	);
	vColor = aColor;
	gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

export const FLAT_SHAPE_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 fragColor;

void main() {
	fragColor = vec4(vColor.rgb * vColor.a, vColor.a);
}
`;
