import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { appleVersion, projectPath, verifyAppleApp } from "./apple-version.mjs";

export const EXPECTED_APP_BUNDLE_ID = "dev.purraudio.cosmo-pd101.ios";
export const EXPECTED_EXTENSION_BUNDLE_ID =
	"dev.purraudio.cosmo-pd101.ios.auv3";
export const EXPECTED_APP_GROUP = "group.dev.purraudio.cosmo-pd101";
export const EXPECTED_EXTENSION_POINT = "com.apple.AudioUnit-UI";

function defaultPlistValue(file, key) {
	return execFileSync("plutil", ["-extract", key, "raw", "-o", "-", file], {
		encoding: "utf8",
	}).trim();
}

function defaultInspectCodesign(bundlePath) {
	execFileSync(
		"codesign",
		["--verify", "--deep", "--strict", "--verbose=2", bundlePath],
		{ stdio: ["ignore", "pipe", "pipe"] },
	);
	const output = execFileSync(
		"/bin/sh",
		["-c", 'codesign -dvvv "$1" 2>&1', "--", bundlePath],
		{ encoding: "utf8" },
	);
	const authorities = [...output.matchAll(/^Authority=(.+)$/gm)].map((m) =>
		m[1].trim(),
	);
	const teamMatch = output.match(/^TeamIdentifier=(.+)$/m);
	const signatureMatch = output.match(/^Signature=(.+)$/m);
	return {
		authorities,
		teamId: teamMatch?.[1]?.trim() ?? "",
		signature: signatureMatch?.[1]?.trim() ?? "",
	};
}

function defaultReadEntitlements(bundlePath) {
	const xml = execFileSync(
		"codesign",
		["-d", "--entitlements", ":-", "--xml", bundlePath],
		{ encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
	);
	const json = execFileSync("plutil", ["-convert", "json", "-o", "-", "-"], {
		input: xml,
		encoding: "utf8",
		stdio: ["pipe", "pipe", "pipe"],
	});
	return JSON.parse(json);
}

function defaultUnzipIpa(ipaPath, destDir) {
	execFileSync("unzip", ["-q", ipaPath, "-d", destDir], {
		stdio: ["ignore", "pipe", "pipe"],
	});
}

function defaultSha256(filePath) {
	return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function hasNonEmptyFile(filePath) {
	return existsSync(filePath) && statSync(filePath).size > 0;
}

export function expectedDeploymentTarget(projectText) {
	const blocks = projectText.split(/isa = XCBuildConfiguration;/).slice(1);
	const targets = [];
	for (const block of blocks) {
		const idMatch = block.match(/PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);/);
		if (!idMatch) continue;
		const id = idMatch[1].trim();
		if (id !== EXPECTED_APP_BUNDLE_ID && id !== EXPECTED_EXTENSION_BUNDLE_ID) {
			continue;
		}
		const targetMatch = block.match(/IPHONEOS_DEPLOYMENT_TARGET = ([^;]+);/);
		if (targetMatch) {
			targets.push(targetMatch[1].trim());
		}
	}
	if (targets.length !== 4 || new Set(targets).size !== 1) {
		throw new Error(
			"Expected four consistent iOS target IPHONEOS_DEPLOYMENT_TARGET settings",
		);
	}
	return targets[0];
}

export function verifySignedAppBundle(appPath, options = {}) {
	const root =
		options.repoRoot ?? fileURLToPath(new URL("../", import.meta.url));
	const readPlist = options.readPlist ?? defaultPlistValue;
	const inspectCodesign = options.inspectCodesign ?? defaultInspectCodesign;
	const readEntitlements = options.readEntitlements ?? defaultReadEntitlements;
	const expectedTeamId = options.expectedTeamId ?? null;

	const projectText = readFileSync(join(root, projectPath), "utf8");
	const { marketing, build } = appleVersion(projectText);
	const expectedBuild = options.expectedBuild
		? String(options.expectedBuild)
		: build;
	const deploymentTarget = expectedDeploymentTarget(projectText);

	// Reuses #516 version checks across both app and single embedded .appex.
	verifyAppleApp(appPath, readPlist, { expectedBuild });

	const pluginsDir = join(appPath, "PlugIns");
	const extensions = readdirSync(pluginsDir).filter((name) =>
		name.endsWith(".appex"),
	);
	if (extensions.length !== 1) {
		throw new Error(
			`Expected exactly one embedded AUv3 extension, found ${extensions.length}`,
		);
	}
	const extensionPath = join(pluginsDir, extensions[0]);

	const appPlist = join(appPath, "Info.plist");
	const extPlist = join(extensionPath, "Info.plist");

	const appBundleId = readPlist(appPlist, "CFBundleIdentifier");
	if (appBundleId !== EXPECTED_APP_BUNDLE_ID) {
		throw new Error(
			`Unexpected app CFBundleIdentifier: expected ${EXPECTED_APP_BUNDLE_ID}, found ${appBundleId}`,
		);
	}

	const extBundleId = readPlist(extPlist, "CFBundleIdentifier");
	if (extBundleId !== EXPECTED_EXTENSION_BUNDLE_ID) {
		throw new Error(
			`Unexpected extension CFBundleIdentifier: expected ${EXPECTED_EXTENSION_BUNDLE_ID}, found ${extBundleId}`,
		);
	}

	const extensionPoint = readPlist(
		extPlist,
		"NSExtension.NSExtensionPointIdentifier",
	);
	if (extensionPoint !== EXPECTED_EXTENSION_POINT) {
		throw new Error(
			`Unexpected NSExtensionPointIdentifier: expected ${EXPECTED_EXTENSION_POINT}, found ${extensionPoint}`,
		);
	}

	const appSdk = readPlist(appPlist, "DTSDKName");
	const extSdk = readPlist(extPlist, "DTSDKName");
	const sdkMajor = /^iphoneos(\d+)(?:\.\d+)*$/.exec(appSdk)?.[1];
	if (!sdkMajor || Number(sdkMajor) < 27 || appSdk !== extSdk) {
		throw new Error(
			`Expected matching iOS device SDK 27 or later, found app=${appSdk}, extension=${extSdk}`,
		);
	}

	const appMinOs = readPlist(appPlist, "MinimumOSVersion");
	const extMinOs = readPlist(extPlist, "MinimumOSVersion");
	if (appMinOs !== deploymentTarget || extMinOs !== deploymentTarget) {
		throw new Error(
			`Unexpected MinimumOSVersion: expected ${deploymentTarget}, found app=${appMinOs}, extension=${extMinOs}`,
		);
	}

	if (!hasNonEmptyFile(join(extensionPath, "index.html"))) {
		throw new Error("Missing or empty editor index.html in AUv3 extension");
	}
	for (const asset of ["index.js", "index.css"]) {
		const nested = join(extensionPath, "assets", asset);
		const flattened = join(extensionPath, asset);
		if (!hasNonEmptyFile(nested) && !hasNonEmptyFile(flattened)) {
			throw new Error(`Missing or empty editor ${asset} in AUv3 extension`);
		}
	}

	const signatures = {};
	for (const [label, bundlePath] of [
		["app", appPath],
		["extension", extensionPath],
	]) {
		if (!hasNonEmptyFile(join(bundlePath, "PrivacyInfo.xcprivacy"))) {
			throw new Error(
				`Missing or empty PrivacyInfo.xcprivacy in ${label} bundle`,
			);
		}
		if (!hasNonEmptyFile(join(bundlePath, "embedded.mobileprovision"))) {
			throw new Error(`Missing embedded.mobileprovision in ${label} bundle`);
		}

		const signInfo = inspectCodesign(bundlePath);
		if (signInfo.signature === "adhoc" || signInfo.authorities.length === 0) {
			throw new Error(
				`${label} bundle is not signed with a distribution certificate`,
			);
		}
		if (!signInfo.teamId || signInfo.teamId === "not set") {
			throw new Error(`${label} bundle is missing a TeamIdentifier`);
		}
		if (expectedTeamId && signInfo.teamId !== expectedTeamId) {
			throw new Error(
				`${label} TeamIdentifier mismatch: expected ${expectedTeamId}, found ${signInfo.teamId}`,
			);
		}
		signatures[label] = {
			authority: signInfo.authorities[0],
			teamId: signInfo.teamId,
		};

		const entitlements = readEntitlements(bundlePath);
		const groups = entitlements["com.apple.security.application-groups"];
		if (!Array.isArray(groups) || !groups.includes(EXPECTED_APP_GROUP)) {
			throw new Error(
				`${label} entitlements missing App Group ${EXPECTED_APP_GROUP}`,
			);
		}
		if (label === "app") {
			if (entitlements["inter-app-audio"] !== true) {
				throw new Error(
					"app entitlements missing inter-app-audio (required to host embedded AUv3 on iOS)",
				);
			}
		} else if (entitlements["inter-app-audio"]) {
			throw new Error(`${label} entitlements must not include inter-app-audio`);
		}
	}

	if (signatures.app.teamId !== signatures.extension.teamId) {
		throw new Error(
			`App and extension TeamIdentifier mismatch: ${signatures.app.teamId} vs ${signatures.extension.teamId}`,
		);
	}

	return {
		appBundleId,
		extensionBundleId: extBundleId,
		marketingVersion: marketing,
		buildNumber: expectedBuild,
		sdkName: appSdk,
		deploymentTarget,
		appGroup: EXPECTED_APP_GROUP,
		teamId: signatures.app.teamId,
		appSigningAuthority: signatures.app.authority,
		extensionSigningAuthority: signatures.extension.authority,
	};
}

export function verifyIosIpa(ipaPath, options = {}) {
	const resolvedIpa = resolve(ipaPath);
	if (!hasNonEmptyFile(resolvedIpa)) {
		throw new Error(`IPA not found or empty: ${resolvedIpa}`);
	}

	const unzip = options.unzip ?? defaultUnzipIpa;
	const sha256 = (options.sha256 ?? defaultSha256)(resolvedIpa);
	const extractDir = mkdtempSync(join(tmpdir(), "cosmo-ios-ipa-"));

	try {
		unzip(resolvedIpa, extractDir);
		const payloadDir = join(extractDir, "Payload");
		if (!existsSync(payloadDir)) {
			throw new Error("Exported IPA is missing Payload/ directory");
		}
		const apps = readdirSync(payloadDir).filter((name) =>
			name.endsWith(".app"),
		);
		if (apps.length !== 1) {
			throw new Error(
				`Expected exactly one .app in Payload/, found ${apps.length}`,
			);
		}
		const details = verifySignedAppBundle(join(payloadDir, apps[0]), options);
		return {
			ipaPath: resolvedIpa,
			sha256,
			...details,
		};
	} finally {
		rmSync(extractDir, { recursive: true, force: true });
	}
}

export function checkSigningPrerequisites(env = process.env) {
	const required = [
		"ASC_KEY_ID",
		"ASC_ISSUER_ID",
		"ASC_KEY_P8_BASE64",
		"TEAM_ID",
	];
	const missing = required.filter(
		(name) => !env[name] || String(env[name]).trim() === "",
	);
	if (missing.length > 0) {
		throw new Error(
			`Missing required iOS signing prerequisites: ${missing.join(", ")}`,
		);
	}
	const decoded = Buffer.from(env.ASC_KEY_P8_BASE64.trim(), "base64").toString(
		"utf8",
	);
	if (
		!decoded.includes("BEGIN PRIVATE KEY") ||
		!decoded.includes("END PRIVATE KEY")
	) {
		throw new Error(
			"ASC_KEY_P8_BASE64 does not decode to a valid PKCS#8 (.p8) private key",
		);
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2);
	if (args[0] === "--check-signing-env") {
		checkSigningPrerequisites(process.env);
		console.log("iOS signing prerequisites verified.");
	} else {
		const ipaIndex = args.indexOf("--ipa");
		const teamIndex = args.indexOf("--team-id");
		const buildIndex = args.indexOf("--build-number");
		const ipaPath = ipaIndex >= 0 ? args[ipaIndex + 1] : args[0];
		const expectedTeamId = teamIndex >= 0 ? args[teamIndex + 1] : undefined;
		const expectedBuild = buildIndex >= 0 ? args[buildIndex + 1] : undefined;
		if (!ipaPath) {
			console.error(
				"Usage: node scripts/verify-ios-ipa.mjs --ipa <path> [--team-id <id>] [--build-number <N>]",
			);
			process.exit(1);
		}
		const report = verifyIosIpa(ipaPath, { expectedTeamId, expectedBuild });
		console.log(JSON.stringify(report, null, 2));
	}
}
