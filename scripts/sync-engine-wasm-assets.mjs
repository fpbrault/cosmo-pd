#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = resolve(dirname(fileURLToPath(import.meta.url)));
const rootDir = resolve(scriptDir, "..");

const sourceDir = resolve(
	rootDir,
	"packages/cosmo-pd101/site/public/cosmo-synth-engine-wasm",
);
const targetDir = resolve(
	rootDir,
	"packages/cosmo-pd101-plugin/webview/public/cosmo-synth-engine-wasm",
);

if (!existsSync(sourceDir)) {
	throw new Error(`Missing source WASM directory: ${sourceDir}`);
}

const expected = JSON.parse(
	readFileSync(resolve(rootDir, "package.json"), "utf8"),
).version;
const actual = JSON.parse(
	readFileSync(resolve(sourceDir, "package.json"), "utf8"),
).version;
if (actual !== expected) {
	throw new Error(
		`Engine WASM version ${actual} does not match workspace ${expected}`,
	);
}
if (
	!WebAssembly.validate(
		readFileSync(resolve(sourceDir, "cosmo_synth_engine_bg.wasm")),
	)
) {
	throw new Error("Invalid engine WASM binary");
}

rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });
cpSync(sourceDir, targetDir, { recursive: true });

console.log(`Synced engine WASM assets: ${sourceDir} -> ${targetDir}`);
