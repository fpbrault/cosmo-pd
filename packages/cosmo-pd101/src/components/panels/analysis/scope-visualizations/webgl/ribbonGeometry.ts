/**
 * Zero-allocation screen-space SDF ribbon & flat-shape geometry builders.
 *
 * Expands 2D polylines into normal-extruded triangle strips with clamped miter
 * joins and degenerate bridges so multiple polylines (e.g. 40 perspective
 * waterfall rows or Asteroids polygons) batch into a single GPU draw call.
 */

export const RIBBON_FLOATS_PER_VERTEX = 4; // x, y, sideDist (-1..1), alpha
export const SHAPE_FLOATS_PER_VERTEX = 6; // x, y, r, g, b, a

export class RibbonBatchBuilder {
	private data: Float32Array;
	private vertexCount = 0;

	constructor(initialVertexCapacity = 16_384) {
		this.data = new Float32Array(
			initialVertexCapacity * RIBBON_FLOATS_PER_VERTEX,
		);
	}

	reset(): void {
		this.vertexCount = 0;
	}

	get count(): number {
		return this.vertexCount;
	}

	view(): Float32Array {
		return this.data.subarray(0, this.vertexCount * RIBBON_FLOATS_PER_VERTEX);
	}

	private ensureCapacity(extraVertices: number): void {
		const needed = this.vertexCount + extraVertices;
		const currentCap = this.data.length / RIBBON_FLOATS_PER_VERTEX;
		if (needed <= currentCap) return;
		let nextCap = Math.max(256, currentCap);
		while (nextCap < needed) nextCap *= 2;
		const next = new Float32Array(nextCap * RIBBON_FLOATS_PER_VERTEX);
		next.set(
			this.data.subarray(0, this.vertexCount * RIBBON_FLOATS_PER_VERTEX),
		);
		this.data = next;
	}

	private pushVertex(x: number, y: number, side: number, alpha: number): void {
		const offset = this.vertexCount * RIBBON_FLOATS_PER_VERTEX;
		this.data[offset] = x;
		this.data[offset + 1] = y;
		this.data[offset + 2] = side;
		this.data[offset + 3] = alpha;
		this.vertexCount++;
	}

	/**
	 * Append a polyline stored as interleaved `[x0, y0, x1, y1, ...]` into the
	 * triangle strip batch. Automatically inserts degenerate bridge vertices
	 * when joining multiple polylines in one draw call.
	 */
	addPolyline(
		points: Float32Array,
		pointCount: number,
		halfWidth: number,
		alpha: number,
		closed = false,
	): void {
		if (pointCount < 2) return;
		const totalSteps = closed ? pointCount + 1 : pointCount;
		// Reserve space for optional degenerate bridge (2 verts) + 2 verts per step.
		this.ensureCapacity(totalSteps * 2 + 4);

		const hadPrevious = this.vertexCount > 0;
		const miterLimit = 2.4;

		for (let i = 0; i < totalSteps; i++) {
			const currIdx = (i % pointCount) * 2;
			const cx = points[currIdx];
			const cy = points[currIdx + 1];

			let nx: number;
			let ny: number;

			if (i === 0 && !closed) {
				const dx = points[2] - cx;
				const dy = points[3] - cy;
				const len = Math.hypot(dx, dy) || 1;
				nx = -dy / len;
				ny = dx / len;
			} else if (i === totalSteps - 1 && !closed) {
				const prevIdx = (pointCount - 2) * 2;
				const dx = cx - points[prevIdx];
				const dy = cy - points[prevIdx + 1];
				const len = Math.hypot(dx, dy) || 1;
				nx = -dy / len;
				ny = dx / len;
			} else {
				const prevPoint = (i - 1 + pointCount) % pointCount;
				const nextPoint = (i + 1) % pointCount;
				const dx1 = cx - points[prevPoint * 2];
				const dy1 = cy - points[prevPoint * 2 + 1];
				const len1 = Math.hypot(dx1, dy1) || 1;
				const n1x = -dy1 / len1;
				const n1y = dx1 / len1;

				const dx2 = points[nextPoint * 2] - cx;
				const dy2 = points[nextPoint * 2 + 1] - cy;
				const len2 = Math.hypot(dx2, dy2) || 1;
				const n2x = -dy2 / len2;
				const n2y = dx2 / len2;

				let mx = n1x + n2x;
				let my = n1y + n2y;
				const mLen = Math.hypot(mx, my);
				if (mLen < 0.001) {
					nx = n1x;
					ny = n1y;
				} else {
					mx /= mLen;
					my /= mLen;
					const dot = mx * n1x + my * n1y;
					const scale = Math.min(miterLimit, 1 / Math.max(0.25, Math.abs(dot)));
					nx = mx * scale;
					ny = my * scale;
				}
			}

			const ox = nx * halfWidth;
			const oy = ny * halfWidth;
			const leftX = cx - ox;
			const leftY = cy - oy;
			const rightX = cx + ox;
			const rightY = cy + oy;

			if (i === 0 && hadPrevious) {
				// Duplicate previous last vertex and new first vertex to form a
				// zero-area degenerate bridge between disconnected strokes.
				const prevOff = (this.vertexCount - 1) * RIBBON_FLOATS_PER_VERTEX;
				this.pushVertex(this.data[prevOff], this.data[prevOff + 1], 0, 0);
				this.pushVertex(leftX, leftY, -1, 0);
			}

			this.pushVertex(leftX, leftY, -1, alpha);
			this.pushVertex(rightX, rightY, 1, alpha);
		}
	}

	/** Append a single line segment `(x0, y0) -> (x1, y1)`. */
	addSegment(
		x0: number,
		y0: number,
		x1: number,
		y1: number,
		halfWidth: number,
		alpha: number,
	): void {
		const dx = x1 - x0;
		const dy = y1 - y0;
		const len = Math.hypot(dx, dy);
		if (len < 1e-4) return;
		this.ensureCapacity(6);
		const nx = (-dy / len) * halfWidth;
		const ny = (dx / len) * halfWidth;
		if (this.vertexCount > 0) {
			const prevOff = (this.vertexCount - 1) * RIBBON_FLOATS_PER_VERTEX;
			this.pushVertex(this.data[prevOff], this.data[prevOff + 1], 0, 0);
			this.pushVertex(x0 - nx, y0 - ny, -1, 0);
		}
		this.pushVertex(x0 - nx, y0 - ny, -1, alpha);
		this.pushVertex(x0 + nx, y0 + ny, 1, alpha);
		this.pushVertex(x1 - nx, y1 - ny, -1, alpha);
		this.pushVertex(x1 + nx, y1 + ny, 1, alpha);
	}
}

export class FlatShapeBatchBuilder {
	private data: Float32Array;
	private vertexCount = 0;

	constructor(initialVertexCapacity = 2_048) {
		this.data = new Float32Array(
			initialVertexCapacity * SHAPE_FLOATS_PER_VERTEX,
		);
	}

	reset(): void {
		this.vertexCount = 0;
	}

	get count(): number {
		return this.vertexCount;
	}

	view(): Float32Array {
		return this.data.subarray(0, this.vertexCount * SHAPE_FLOATS_PER_VERTEX);
	}

	private ensureCapacity(extraVertices: number): void {
		const needed = this.vertexCount + extraVertices;
		const currentCap = this.data.length / SHAPE_FLOATS_PER_VERTEX;
		if (needed <= currentCap) return;
		let nextCap = Math.max(128, currentCap);
		while (nextCap < needed) nextCap *= 2;
		const next = new Float32Array(nextCap * SHAPE_FLOATS_PER_VERTEX);
		next.set(this.data.subarray(0, this.vertexCount * SHAPE_FLOATS_PER_VERTEX));
		this.data = next;
	}

	addTriangle(
		x0: number,
		y0: number,
		x1: number,
		y1: number,
		x2: number,
		y2: number,
		r: number,
		g: number,
		b: number,
		a: number,
	): void {
		this.ensureCapacity(3);
		let off = this.vertexCount * SHAPE_FLOATS_PER_VERTEX;
		this.data[off++] = x0;
		this.data[off++] = y0;
		this.data[off++] = r;
		this.data[off++] = g;
		this.data[off++] = b;
		this.data[off++] = a;

		this.data[off++] = x1;
		this.data[off++] = y1;
		this.data[off++] = r;
		this.data[off++] = g;
		this.data[off++] = b;
		this.data[off++] = a;

		this.data[off++] = x2;
		this.data[off++] = y2;
		this.data[off++] = r;
		this.data[off++] = g;
		this.data[off++] = b;
		this.data[off++] = a;
		this.vertexCount += 3;
	}

	addRect(
		x: number,
		y: number,
		w: number,
		h: number,
		r: number,
		g: number,
		b: number,
		a: number,
	): void {
		const x2 = x + w;
		const y2 = y + h;
		this.addTriangle(x, y, x2, y, x, y2, r, g, b, a);
		this.addTriangle(x2, y, x2, y2, x, y2, r, g, b, a);
	}
}
