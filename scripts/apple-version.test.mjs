import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import {
	appleVersion,
	nextProject,
	projectPath,
	verifyAppleApp,
} from "./apple-version.mjs";

function temporary(t) {
	const dir = mkdtempSync(join(tmpdir(), "cosmo-version-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	return dir;
}
const project = readFileSync(projectPath, "utf8");
const current = appleVersion(project);

test("release staging commits Xcode metadata and a repeat candidate advances only the build", (t) => {
	const cwd = temporary(t);
	const run = (cmd, ...args) =>
		execFileSync(cmd, args, { cwd, encoding: "utf8" });
	const git = (...args) => run("git", ...args);
	const workflow = readFileSync(".github/workflows/release.yml", "utf8");
	const paths = workflow
		.split("\n")
		.filter(
			(line) => line.trim().startsWith("git add ") && !line.includes("wasm"),
		)
		.flatMap((line) => line.trim().split(/\s+/).slice(2));
	assert.ok(paths.includes(projectPath));
	for (const path of [
		...paths,
		"scripts/bump-version.mjs",
		"scripts/apple-version.mjs",
	]) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true });
		copyFileSync(path, join(cwd, path));
	}
	git("init", "-q");
	git("config", "user.email", "test@example.invalid");
	git("config", "user.name", "Release Test");
	git("config", "commit.gpgsign", "false");
	git("add", ".");
	git("commit", "-qm", "base");
	const bump = (...args) =>
		run(process.execPath, "scripts/bump-version.mjs", ...args);
	bump("1.2.3-rc.1", "--dry-run");
	assert.equal(git("status", "--porcelain"), "");
	bump("1.2.3-rc.1");
	git("add", ...paths);
	git("commit", "-qm", "candidate");
	assert.deepEqual(appleVersion(git("show", `HEAD:${projectPath}`)), {
		marketing: "1.2.3",
		build: String(Number(current.build) + 1),
	});
	bump("--ios-build-only");
	assert.equal(git("diff", "--name-only").trim(), projectPath);
	assert.deepEqual(appleVersion(readFileSync(join(cwd, projectPath), "utf8")), {
		marketing: "1.2.3",
		build: String(Number(current.build) + 2),
	});
});

test("reject missing or inconsistent Xcode settings", () => {
	for (const key of ["MARKETING_VERSION", "CURRENT_PROJECT_VERSION"]) {
		assert.throws(() => nextProject(project.replace(key, "MISSING"), "1.0.0"));
		assert.throws(() =>
			nextProject(project.replace(`${key} = `, `${key} = 7`), "1.0.0"),
		);
	}
});

test("check both built plists before staging", (t) => {
	const app = temporary(t);
	mkdirSync(join(app, "PlugIns", "Instrument.appex"), { recursive: true });
	const expected = {
		CFBundleVersion: current.build,
		CFBundleShortVersionString: current.marketing,
	};
	verifyAppleApp(app, (_, key) => expected[key]);
	const overrideBuild = String(Number(current.build) + 5);
	verifyAppleApp(
		app,
		(_, key) => (key === "CFBundleVersion" ? overrideBuild : expected[key]),
		{ expectedBuild: overrideBuild },
	);
	assert.throws(
		() =>
			verifyAppleApp(app, (_, key) => expected[key], {
				expectedBuild: overrideBuild,
			}),
		new RegExp(`expected CFBundleVersion ${overrideBuild}`),
	);
	for (const field of Object.keys(expected)) {
		assert.throws(
			() =>
				verifyAppleApp(app, (file, key) =>
					file.includes(".appex") && key === field ? "stale" : expected[key],
				),
			/stale/,
		);
	}
});
