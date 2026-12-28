import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { bumpLock } from "./release-lock.mjs";

test("release bump only changes exact workspace entries and rejects stale versions", () => {
	const lock =
		'[[package]]\nname = "cosmo"\nversion = "1.0.0"\n\n[[package]]\nname = "other"\nversion = "1.0.0"\n';
	const bump = (input) => bumpLock(input, "1.0.0", "1.1.0", ["cosmo"]);
	assert.equal(bump(lock), lock.replace("1.0.0", "1.1.0"));
	assert.throws(() => bump(lock.replace("1.0.0", "0.9.0")), /stale/);
	assert.throws(() => bump(lock + lock), /stale/);
});

test("release packaging uses the reviewed runtime revision for both CLI and cache", () => {
	const workflow = readFileSync(".github/workflows/release.yml", "utf8");
	assert.doesNotMatch(
		workflow,
		/bun-version: latest|bun install\s*\n|cargo generate-lockfile/,
	);
	assert.match(workflow, /key: cargo-truce-.+steps.truce.outputs.rev/);
	assert.match(workflow, /--rev \$\{\{ steps.truce.outputs.rev \}\}/);
	assert.match(workflow, /cargo metadata --locked --format-version/);
	assert.match(workflow, /git diff --exit-code HEAD -- Cargo.lock bun.lock/);
	assert.match(
		workflow,
		/command -v sha256sum[\s\S]+sha256sum Cargo\.lock bun\.lock/,
	);
});
