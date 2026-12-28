#!/usr/bin/env bun
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

const { values } = parseArgs({
	options: {
		"engine-compare": { type: "string" },
		"base-ref": { type: "string", default: "main" },
		out: { type: "string" },
	},
});

if (!values.out) throw new Error("Missing required --out argument");

const report = values["engine-compare"]
	? await readFile(values["engine-compare"], "utf8").catch(() => "")
	: "";
const comparison = report.trim().replaceAll("\\n", "\n");

const markdown = [
	"<!-- perf-benchmark-comment -->",
	`## Engine Benchmarks vs ${values["base-ref"]}`,
	"",
	"### Rust Engine",
	comparison ? `\n${comparison}` : "Unavailable.",
	"",
	`_Updated: ${new Date().toISOString()}_`,
].join("\n");

await writeFile(values.out, `${markdown}\n`, "utf8");
console.log(markdown);
