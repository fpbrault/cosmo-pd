import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { homedir, platform } from "node:os";
import { join } from "node:path";
import { includeLinuxEditor } from "./linux-editor-package.mjs";

const [command, ...args] = process.argv.slice(2);
const windows = platform() === "win32";
if (windows || platform() === "linux") {
	// Truce defaults to x86-64-v3, which excludes older CPUs and some VMs.
	args.push("--target-cpu", "baseline");
	// Truce's Linux packager only builds the standalone binary inline when
	// `standalone` is passed via `--formats`; pass it explicitly for both
	// Windows and Linux packaging.
	if (command === "package" && !args.includes("--formats")) {
		args.push("--formats", "clap,vst3,standalone");
	}
}
if (windows) {
	// Keep the runtime self-contained in both slices of the installer.
	for (const arch of ["X86_64", "AARCH64"]) {
		const key = `CARGO_TARGET_${arch}_PC_WINDOWS_MSVC_RUSTFLAGS`;
		process.env[key] =
			`${process.env[key] ?? ""} -C target-feature=+crt-static`.trim();
	}
}
const run = (...cmd) => execFileSync("cargo", cmd, { stdio: "inherit" });
if (platform() === "linux") {
	const target = JSON.parse(
		execFileSync("cargo", ["metadata", "--no-deps", "--format-version", "1"], {
			encoding: "utf8",
		}),
	).target_directory;
	const helper = join(target, "release", "cosmo-linux-editor");
	run(
		"build",
		"--release",
		"-p",
		"cosmo-pd101-plugin",
		"--features",
		"linux-editor",
		"--bin",
		"cosmo-linux-editor",
	);
	const start = Date.now();
	run("truce", command, ...args);
	if (command === "install") {
		execFileSync("install", [
			"-Dm755",
			helper,
			join(homedir(), ".local/lib/cosmo-pd101/cosmo-linux-editor"),
		]);
	}
	if (command === "package") {
		const dist = join(target, "dist");
		const archives = readdirSync(dist).filter(
			(name) =>
				/^cosmo-pd101-plugin-.+-linux-.+\.tar\.gz$/.test(name) &&
				statSync(join(dist, name)).mtimeMs >= start - 1000,
		);
		if (archives.length !== 1)
			throw new Error("Expected one native Linux package");
		includeLinuxEditor(join(dist, archives[0]), helper);
	}
} else {
	run("truce", command, ...args);
}
if (windows && command === "package") {
	execFileSync(
		"pwsh.exe",
		["-NoProfile", "-File", `${import.meta.dir}/package-webview2.ps1`],
		{ stdio: "inherit" },
	);
}
