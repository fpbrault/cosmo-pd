import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

function yaml(file) {
	return JSON.parse(
		execFileSync(
			"bun",
			[
				"-e",
				"console.log(JSON.stringify(Bun.YAML.parse(await Bun.file(process.argv[1]).text())))",
				file,
			],
			{ encoding: "utf8" },
		),
	);
}
const jobs = yaml(".github/workflows/release.yml").jobs;
const gate = jobs["validate-plugins"];
const validator = yaml(".github/actions/validate-plugins/action.yml").runs
	.steps;
const platforms = {
	macos: "macos.pkg",
	windows: "windows.exe",
	linux: "linux-x86_64.tar.gz",
};

test("both publishers require every validation and verify hashes before publishing", () => {
	assert.deepEqual(
		gate.strategy.matrix.include.map((row) => row.platform).sort(),
		Object.keys(platforms).sort(),
	);
	assert.equal(gate["continue-on-error"], undefined);
	assert.equal(gate.strategy["fail-fast"], false);
	for (const step of [...validator, ...gate.steps]) {
		assert.equal(step["continue-on-error"], undefined);
	}
	assert.match(gate.steps.at(-2).uses, /validate-plugins$/);
	assert.match(gate.steps.at(-1).uses, /upload-artifact/);
	assert.equal(gate.steps.at(-1).if, undefined);
	for (const name of ["create-release", "upload-to-gumroad"]) {
		const job = jobs[name];
		assert.ok(job.needs.includes("validate-plugins"));
		assert.doesNotMatch(job.if, /always\(|failure\(|cancelled\(/);
		const verify = job.steps.findIndex(
			(s) => s.uses === "./.github/actions/verified-installers",
		);
		assert.ok(verify >= 0 && verify < job.steps.length - 1);
		assert.equal(job.steps[verify].if, undefined);
		assert.equal(job.steps[verify]["continue-on-error"], undefined);
	}
	assert.equal(
		jobs["upload-to-gumroad"].if,
		"needs.release-metadata.outputs.is_prerelease == 'false'",
	);
	const replay = yaml(".github/workflows/installer-replay.yml");
	assert.deepEqual(Object.keys(replay.on), ["workflow_dispatch"]);
	const prepare = jobs["prepare-release"].steps
		.map((s) => s.run ?? "")
		.join("\n");
	assert.doesNotMatch(prepare, /git tag\b|git push\b.*refs\/tags\//);
	const ghRelease = jobs["create-release"].steps.at(-1);
	assert.match(
		ghRelease.with.target_commitish,
		/^\$\{\{ needs\.release-metadata\.outputs\.release_sha \}\}$/,
	);
});

test("a failed validator withholds its record and changed bytes fail verification", (t) => {
	if (process.platform === "win32") return t.skip("Publication runs on Linux");
	const dir = mkdtempSync(join(tmpdir(), "release-gates-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const assets = join(dir, "plugin-assets"),
		records = join(dir, "validation-records");
	mkdirSync(assets);
	mkdirSync(records);
	const verify = () =>
		spawnSync(
			"bash",
			[resolve(".github/actions/verified-installers/verify.sh")],
			{
				cwd: dir,
				env: { ...process.env, RELEASE_SHA: "a".repeat(40) },
				encoding: "utf8",
			},
		);
	const action = resolve(".github/actions/validate-plugins");
	for (const [platform, suffix] of Object.entries(platforms)) {
		const temp = join(dir, platform);
		const install = join(temp, "cosmo-installer");
		mkdirSync(install, { recursive: true });
		const file = `cosmo-pd101-plugin-1.2.3-${suffix}`;
		const input = join(install, file);
		writeFileSync(input, platform);
		copyFileSync(input, join(assets, file));
		const run = (...args) =>
			spawnSync(process.execPath, [join(action, "fingerprint.mjs"), ...args], {
				env: { ...process.env, PLATFORM: platform, RUNNER_TEMP: temp },
				encoding: "utf8",
			});
		assert.equal(run().status, 0);
		writeFileSync(input, "modified");
		assert.equal(run("verify").status, 1);
		writeFileSync(input, platform);
		assert.equal(run("verify").status, 0);
		if (platform === "linux") {
			// Exercise the real validation script on a disposable fake archive.
			const root = join(temp, "package");
			mkdirSync(root);
			writeFileSync(
				join(root, "install.sh"),
				[
					"#!/bin/sh",
					'mkdir -p "$HOME/.local/lib/cosmo-pd101" "$HOME/.local/bin" "$HOME/.local/share/applications"',
					'cp /bin/sh "$HOME/.local/lib/cosmo-pd101/cosmo-linux-editor"',
					'cp /bin/sh "$HOME/.local/bin/cosmo-pd101-standalone"',
					'printf "[Desktop Entry]\\nName=Cosmo PD-101\\n" > "$HOME/.local/share/applications/cosmo-pd101-standalone.desktop"',
					"",
				].join("\n"),
				{ mode: 0o755 },
			);
			writeFileSync(join(temp, "pluginval"), "#!/bin/sh\nexit 37\n", {
				mode: 0o755,
			});
			execFileSync("tar", ["-czf", input, "-C", temp, "package"]);
			const fail = spawnSync("bash", [join(action, "validate-unix.sh")], {
				env: {
					...process.env,
					RUNNER_ENVIRONMENT: "github-hosted",
					RUNNER_OS: "Linux",
					RUNNER_TEMP: temp,
					PATH: `${temp}:${process.env.PATH}`,
				},
				encoding: "utf8",
			});
			assert.equal(fail.status, 37, fail.stderr);
			assert.notEqual(verify().status, 0);
		}
		renameSync(
			join(temp, `${platform}.sha256`),
			join(records, `${platform}.sha256`),
		);
	}
	// Start the next publisher with a clean download.
	const ok = verify();
	assert.equal(ok.status, 0, ok.stderr + ok.stdout);
	rmSync(join(assets, `SHA256SUMS-${"a".repeat(40)}`));
	writeFileSync(
		join(assets, "cosmo-pd101-plugin-1.2.3-windows.exe"),
		"tampered",
	);
	assert.notEqual(verify().status, 0);
});
