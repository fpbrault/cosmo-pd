import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
	normalizeLicense,
	renderThirdPartyNotices,
} from "./generate-third-party-notices.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

test("normalizeLicense converts legacy slash expressions to sorted SPDX OR", () => {
	assert.equal(normalizeLicense("MIT/Apache-2.0"), "Apache-2.0 OR MIT");
	assert.equal(normalizeLicense("MIT OR Apache-2.0"), "MIT OR Apache-2.0");
	assert.equal(normalizeLicense(""), "UNKNOWN");
});

test("renderThirdPartyNotices groups Rust and JS packages by license", () => {
	const out = renderThirdPartyNotices(
		new Map([
			["truce", "LicenseRef-TruceLicense-1.0"],
			["serde", "MIT OR Apache-2.0"],
		]),
		new Map([["react", "MIT"]]),
	);
	assert.ok(
		out.includes("Licensed under LicenseRef-TruceLicense-1.0:\n  truce"),
	);
	assert.ok(out.includes("Licensed under MIT OR Apache-2.0:\n  serde"));
	assert.ok(out.includes("Licensed under MIT:\n  react"));
});

test("LICENSE-THIRD-PARTY and legalNotices.ts match current dependencies", () => {
	const output = execFileSync(
		process.execPath,
		[
			path.join(REPO_ROOT, "scripts/generate-third-party-notices.mjs"),
			"--check",
		],
		{ cwd: REPO_ROOT, encoding: "utf8" },
	);
	assert.match(output, /Verified third-party notices/);
});
