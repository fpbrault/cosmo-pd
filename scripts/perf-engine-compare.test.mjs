import assert from "node:assert/strict";
import { test } from "node:test";
import { compareReports } from "./perf-engine-compare.mjs";

function report(cost, voices = 3) {
	return {
		cases: [
			{
				scenario: "chord",
				voices: 3,
				blockSize: 128,
				sampleRate: 48000,
				renderedSamples: 72000,
				iterations: 3,
				warmupIterations: 1,
				summary: {
					p50Ms: cost,
					rtCpuPercentP50: cost / 15,
					nsPerSampleP50: (cost * 1e6) / 72000,
					checksum: 100,
					meanVoices: voices,
					nsPerVoiceFrame: (cost * 1e6) / 72000 / voices,
				},
			},
		],
	};
}

test("a larger workload still trips the raw CPU gate even when normalized cost improves", () => {
	const result = compareReports([[report(100), report(150, 6)]]);
	assert.equal(result.regressions, 1);
	assert.ok(Math.abs(result.rows[0].cpu - 50) < 1e-6);
	assert.ok(Math.abs(result.rows[0].normalized + 25) < 1e-6);
	assert.match(result.markdown, /3.00 → 6.00/);
});

test("median of paired changes resists an outlier and reports the range", () => {
	const pairs = [
		[100, 101],
		[200, 208],
		[10, 20],
	].map(([a, b]) => [report(a), report(b)]);
	const result = compareReports(pairs);
	assert.equal(result.regressions, 0);
	assert.ok(Math.abs(result.rows[0].cpu - 4) < 1e-6);
	assert.equal(result.rows[0].range, "+1.0% … +100.0%");
});

test("legacy baseline, checksum and burst timing are diagnostic", () => {
	const a = report(100),
		b = report(100);
	delete a.cases[0].summary.meanVoices;
	delete a.cases[0].summary.nsPerVoiceFrame;
	b.cases[0].summary.checksum = 250;
	b.cases[0].summary.eventBlockUsP95 = 200;
	const result = compareReports([[a, b]]);
	assert.equal(result.regressions, 0);
	assert.equal(result.rows[0].normalized, null);
	assert.equal(result.rows[0].checksum, 150);
	assert.match(result.markdown, /— → 200.0/);
});

test("reject invalid measurements, different settings, and missing cases", () => {
	const a = report(100),
		b = report(100);
	b.cases[0].sampleRate = 44100;
	assert.throws(() => compareReports([[a, b]]), /sampleRate/);
	b.cases[0].scenario = "other";
	assert.throws(() => compareReports([[a, b]]), /Missing PR case/);
	b.cases[0].summary.p50Ms = null;
	assert.throws(() => compareReports([[a, b]]), /p50Ms/);
});
