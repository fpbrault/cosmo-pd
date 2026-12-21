import { execFileSync } from "node:child_process";
import { platform } from "node:os";

const [command, ...args] = process.argv.slice(2);
const windows = platform() === "win32";
if (windows || platform() === "linux") {
	// Truce defaults to x86-64-v3, which excludes older CPUs and some VMs.
	args.push("--target-cpu", "baseline");
}
if (windows) {
	// Keep the runtime self-contained in both slices of the installer.
	for (const arch of ["X86_64", "AARCH64"]) {
		const key = `CARGO_TARGET_${arch}_PC_WINDOWS_MSVC_RUSTFLAGS`;
		process.env[key] =
			`${process.env[key] ?? ""} -C target-feature=+crt-static`.trim();
	}
}
execFileSync("cargo", ["truce", command, ...args], { stdio: "inherit" });
if (windows && command === "package") {
	execFileSync(
		"powershell.exe",
		["-NoProfile", "-File", `${import.meta.dir}/package-webview2.ps1`],
		{ stdio: "inherit" },
	);
}
