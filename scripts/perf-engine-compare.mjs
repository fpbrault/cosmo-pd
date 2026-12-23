#!/usr/bin/env bun
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const budget = 5;
const median = (values) =>
	[...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const delta = (a, b) => (a === 0 ? (b === 0 ? 0 : null) : (100 * (b - a)) / a);
const fmt = (v, n = 2) => (v == null ? "—" : v.toFixed(n));
const pct = (v) => (v == null ? "—" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`);
const arrow = (a, b, n = 2) => `${fmt(a, n)} → ${fmt(b, n)}`;

function index(report) {
	if (!report?.cases?.length) throw Error("Empty engine report");
	const map = new Map();
	for (const entry of report.cases) {
		const key = `${entry.scenario}:${entry.voices}`;
		if (!entry.scenario || !(entry.voices > 0) || map.has(key))
			throw Error(`Invalid or duplicate case ${key}`);
		for (const metric of [
			"p50Ms",
			"nsPerSampleP50",
			"rtCpuPercentP50",
			"checksum",
		]) {
			const value = entry.summary?.[metric];
			if (
				!Number.isFinite(value) ||
				value < 0 ||
				(metric !== "checksum" && value === 0)
			)
				throw Error(`Invalid ${metric} for ${key}`);
		}
		map.set(key, entry);
	}
	return map;
}

function compareCase(key, pairs) {
	const reference = pairs[0][0];
	for (const entry of pairs.flat()) {
		for (const field of [
			"sampleRate",
			"blockSize",
			"renderedSamples",
			"iterations",
			"warmupIterations",
		]) {
			if (!Number.isFinite(entry[field]) || entry[field] !== reference[field])
				throw Error(`Mismatched ${field} for ${key}`);
		}
		if ((entry.voiceLimit ?? 8) !== (reference.voiceLimit ?? 8))
			throw Error(`Mismatched voice limit for ${key}`);
	}
	const values = (metric, side) =>
		pairs.map((pair) => pair[side].summary[metric]);
	const mid = (metric, side) => {
		const v = values(metric, side);
		return v.every(Number.isFinite) ? median(v) : null;
	};
	const deltas = (metric) =>
		pairs.map(([a, b]) => delta(a.summary[metric], b.summary[metric]));
	const change = (metric) => {
		const changes = deltas(metric);
		return changes.every(Number.isFinite) ? median(changes) : null;
	};
	const times = deltas("nsPerSampleP50");
	const cpu = median(times);
	const regression = [cpu, change("rtCpuPercentP50"), change("p50Ms")].some(
		(d) => d > budget,
	);
	const metricPair = (name, n) => arrow(mid(name, 0), mid(name, 1), n);
	return {
		key,
		cpu,
		regression,
		range:
			times.length > 1
				? `${pct(Math.min(...times))} … ${pct(Math.max(...times))}`
				: "—",
		rt: metricPair("rtCpuPercentP50"),
		load: metricPair("meanVoices"),
		releases: metricPair("meanReleasing"),
		tails: metricPair("meanStealTails"),
		normalized: change("nsPerVoiceFrame"),
		block:
			mid("eventBlockUsP95", 1) == null
				? null
				: metricPair("eventBlockUsP95", 1),
		checksum: change("checksum"),
	};
}

export function compareReports(reports) {
	if (!reports.length || reports.length % 2 === 0)
		throw Error("Expected an odd number of base/head pairs");
	const pairs = reports.map(([base, head]) => [index(base), index(head)]);
	const [base, head] = pairs[0];
	for (const pair of pairs) {
		for (const side of [0, 1]) {
			const first = pairs[0][side];
			if (
				pair[side].size !== first.size ||
				[...first.keys()].some((key) => !pair[side].has(key))
			)
				throw Error("Inconsistent case sets across pairs");
		}
	}
	const rows = [...base.keys()].map((key) => {
		if (!head.has(key)) throw Error(`Missing PR case ${key}`);
		return compareCase(
			key,
			pairs.map(([a, b]) => [a.get(key), b.get(key)]),
		);
	});
	const added = [...head.keys()].filter((key) => !base.has(key));
	const regressions = rows.filter((row) => row.regression).length;
	const lines = [
		`${rows.length} matched cases · ${reports.length} paired run(s) · **${regressions} above +${budget}% total time**`,
		"",
		"RT CPU is render time as a percentage of the audio deadline. Arrows show base → PR medians. Δ is the median paired change in ns/output sample. Range spans all pairs.",
		"",
		"Voices are block-sampled active slots including releases, plus scheduled crossfade work. Per-voice cost divides total time by voice-frames, including shared FX. Only total time gates CI. Checksum tracks output changes.",
		"",
	];
	if (added.length)
		lines.push(
			`${added.length} new cases have no baseline yet. Their raw timings are in the PR artifact.`,
			"",
		);
	if (rows.some((r) => r.block)) {
		lines.push(
			"#### Steal bursts · first block including note events",
			"",
			"| Case | p95 µs | Mean extra voices |",
			"|---|---:|---:|",
		);
		for (const r of rows.filter((r) => r.block))
			lines.push(`| ${r.key} | ${r.block} | ${r.tails} |`);
		lines.push("");
	}
	const focused = (r) =>
		r.key.startsWith("brass-") || r.key.startsWith("held-");
	for (const [title, group] of [
		["Held chords, repeats and steals", rows.filter(focused)],
		["Existing playback scenarios", rows.filter((r) => !focused(r))],
	]) {
		if (!group.length) continue;
		lines.push(
			`#### ${title}`,
			"",
			"| Case × starting keys | RT CPU % | Total Δ | Range | Voices | Releasing | Per voice Δ | Checksum Δ |",
			"|---|---:|---:|---:|---:|---:|---:|---:|",
		);
		for (const r of group)
			lines.push(
				`| ${r.key} | ${r.rt} | ${r.regression ? `**${pct(r.cpu)}**` : pct(r.cpu)} | ${r.range} | ${r.load} | ${r.releases} | ${pct(r.normalized)} | ${pct(r.checksum)} |`,
			);
		lines.push("");
	}
	return { rows, regressions, markdown: lines.join("\n") };
}

async function main(args) {
	const paths = [];
	let out,
		fail = false;
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (arg === "--markdown-out") out = args[++i];
		else if (arg === "--fail-on-regressions") fail = true;
		else if (arg.startsWith("--")) throw Error(`Unknown argument ${arg}`);
		else paths.push(arg);
	}
	if (!paths.length || paths.length % 2)
		throw Error("Expected base.json head.json [base2.json head2.json ...]");
	const reports = await Promise.all(
		paths.map(async (path) => JSON.parse(await readFile(path, "utf8"))),
	);
	const pairs = [];
	for (let i = 0; i < reports.length; i += 2)
		pairs.push(reports.slice(i, i + 2));
	const { markdown, regressions } = compareReports(pairs);
	console.log(markdown);
	if (out) await writeFile(out, markdown);
	if (fail && regressions) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
	await main(process.argv.slice(2));
