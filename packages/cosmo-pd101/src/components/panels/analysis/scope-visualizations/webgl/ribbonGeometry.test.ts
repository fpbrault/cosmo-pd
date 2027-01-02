import { describe, expect, it } from "vitest";
import {
	FlatShapeBatchBuilder,
	RIBBON_FLOATS_PER_VERTEX,
	RibbonBatchBuilder,
	SHAPE_FLOATS_PER_VERTEX,
} from "./ribbonGeometry";

describe("RibbonBatchBuilder", () => {
	it("extrudes an open polyline into a symmetric triangle strip", () => {
		const builder = new RibbonBatchBuilder(16);
		const pts = new Float32Array([0, 10, 10, 10, 20, 10]);
		builder.addPolyline(pts, 3, 2, 0.8);

		expect(builder.count).toBe(6);
		const data = builder.view();
		expect(data.length).toBe(6 * RIBBON_FLOATS_PER_VERTEX);

		// Horizontal line -> normal is (0, +1), so left is y - 2 and right is y + 2.
		expect(data[0]).toBeCloseTo(0);
		expect(data[1]).toBeCloseTo(8);
		expect(data[2]).toBe(-1);
		expect(data[3]).toBeCloseTo(0.8);

		expect(data[4]).toBeCloseTo(0);
		expect(data[5]).toBeCloseTo(12);
		expect(data[6]).toBe(1);
		expect(data[7]).toBeCloseTo(0.8);
	});

	it("inserts zero-alpha degenerate bridge vertices between disconnected polylines", () => {
		const builder = new RibbonBatchBuilder(32);
		builder.addPolyline(new Float32Array([0, 0, 10, 0]), 2, 1, 1);
		expect(builder.count).toBe(4);

		builder.addPolyline(new Float32Array([50, 50, 60, 50]), 2, 1, 0.5);
		// 4 (first) + 2 (bridge) + 4 (second) = 10 vertices
		expect(builder.count).toBe(10);

		const data = builder.view();
		// Bridge vertex 0 duplicates last vertex of first polyline with alpha 0
		expect(data[4 * 4]).toBeCloseTo(data[3 * 4]);
		expect(data[4 * 4 + 1]).toBeCloseTo(data[3 * 4 + 1]);
		expect(data[4 * 4 + 3]).toBe(0);
		// Bridge vertex 1 duplicates first vertex of second polyline with alpha 0
		expect(data[5 * 4]).toBeCloseTo(data[6 * 4]);
		expect(data[5 * 4 + 1]).toBeCloseTo(data[6 * 4 + 1]);
		expect(data[5 * 4 + 3]).toBe(0);
	});

	it("closes polygons cleanly and grows its internal buffer automatically", () => {
		const builder = new RibbonBatchBuilder(4);
		const triangle = new Float32Array([0, 0, 10, 0, 5, 10]);
		builder.addPolyline(triangle, 3, 1.5, 0.9, true);
		// Closed 3-point polygon has 4 steps = 8 vertices
		expect(builder.count).toBe(8);

		builder.addSegment(100, 100, 120, 100, 1, 1);
		// +2 bridge + 4 segment = 14 vertices
		expect(builder.count).toBe(14);

		builder.reset();
		expect(builder.count).toBe(0);
		expect(builder.view().length).toBe(0);
	});
});

describe("FlatShapeBatchBuilder", () => {
	it("appends triangles and rectangles and resets cleanly", () => {
		const builder = new FlatShapeBatchBuilder(4);
		builder.addTriangle(0, 0, 10, 0, 5, 10, 1, 0.5, 0.25, 0.9);
		expect(builder.count).toBe(3);

		builder.addRect(20, 30, 10, 5, 0.2, 0.4, 0.6, 1);
		expect(builder.count).toBe(9);
		expect(builder.view().length).toBe(9 * SHAPE_FLOATS_PER_VERTEX);

		builder.reset();
		expect(builder.count).toBe(0);
	});
});
