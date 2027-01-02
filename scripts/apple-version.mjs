import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const projectPath =
	"packages/cosmo-pd101-plugin-auv3/CosmoPD101Host/CosmoPD101Host.xcodeproj/project.pbxproj";

export function appleVersion(project) {
	const builds = [
		...project.matchAll(/CURRENT_PROJECT_VERSION = ([^;]+);/g),
	].map((m) => m[1]);
	const versions = [...project.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(
		(m) => m[1],
	);
	// Host, containing app and extension, each in Debug and Release.
	if (
		builds.length !== 6 ||
		versions.length !== 6 ||
		new Set(builds).size !== 1 ||
		new Set(versions).size !== 1 ||
		!/^[1-9]\d{0,3}$/.test(builds[0])
	) {
		throw new Error(
			"Expected six consistent Xcode build and marketing versions",
		);
	}
	return { marketing: versions[0], build: builds[0] };
}

export function nextProject(project, version) {
	const { build } = appleVersion(project);
	if (build === "9999") throw new Error("Apple build counter exhausted");
	const marketing = version.split("-")[0];
	return project
		.replaceAll(
			/MARKETING_VERSION = [^;]+;/g,
			`MARKETING_VERSION = ${marketing};`,
		)
		.replaceAll(
			/CURRENT_PROJECT_VERSION = [^;]+;/g,
			`CURRENT_PROJECT_VERSION = ${Number(build) + 1};`,
		);
}

function plistValue(file, key) {
	return execFileSync("plutil", ["-extract", key, "raw", "-o", "-", file], {
		encoding: "utf8",
	}).trim();
}

export function verifyAppleApp(app, read = plistValue, options = {}) {
	const root = fileURLToPath(new URL("../", import.meta.url));
	const { marketing, build } = appleVersion(
		readFileSync(join(root, projectPath), "utf8"),
	);
	const expectedBuild = options.expectedBuild
		? String(options.expectedBuild)
		: build;
	const version = JSON.parse(
		readFileSync(join(root, "package.json"), "utf8"),
	).version;
	if (marketing !== version.split("-")[0])
		throw new Error("Xcode and workspace versions disagree");
	const contents = readdirSync(app).includes("Contents") ? "Contents" : "";
	const plugins = join(app, contents, "PlugIns");
	const extensions = readdirSync(plugins).filter((name) =>
		name.endsWith(".appex"),
	);
	if (extensions.length !== 1)
		throw new Error("Expected one embedded AUv3 extension");
	for (const bundle of [app, join(plugins, extensions[0])]) {
		const file = join(bundle, contents, "Info.plist");
		for (const [key, value] of [
			["CFBundleShortVersionString", marketing],
			["CFBundleVersion", expectedBuild],
		]) {
			const actual = read(file, key);
			if (actual !== value)
				throw new Error(`${file}: expected ${key} ${value}, found ${actual}`);
		}
	}
	console.log(`Verified app and AUv3 extension: ${version} (${expectedBuild})`);
}
