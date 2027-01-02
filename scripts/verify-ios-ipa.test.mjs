import assert from "node:assert/strict";
import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { appleVersion, projectPath } from "./apple-version.mjs";
import {
	checkSigningPrerequisites,
	EXPECTED_APP_BUNDLE_ID,
	EXPECTED_APP_GROUP,
	EXPECTED_EXTENSION_BUNDLE_ID,
	EXPECTED_EXTENSION_POINT,
	expectedDeploymentTarget,
	verifyIosIpa,
	verifySignedAppBundle,
} from "./verify-ios-ipa.mjs";

const projectText = readFileSync(projectPath, "utf8");
const { marketing, build } = appleVersion(projectText);
const deploymentTarget = expectedDeploymentTarget(projectText);

function makeTempDir(t) {
	const dir = mkdtempSync(join(tmpdir(), "cosmo-ios-verify-test-"));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	return dir;
}

function createFakeAppBundle(rootDir, { flattenedAssets = false } = {}) {
	const appDir = join(rootDir, "CosmoPD101AUv3Ext-macOS.app");
	const extDir = join(
		appDir,
		"PlugIns",
		"CosmoPD101AUv3Ext-macOSExtension.appex",
	);
	mkdirSync(extDir, { recursive: true });
	writeFileSync(join(appDir, "PrivacyInfo.xcprivacy"), "<plist/>");
	writeFileSync(join(extDir, "PrivacyInfo.xcprivacy"), "<plist/>");
	writeFileSync(join(appDir, "embedded.mobileprovision"), "profile");
	writeFileSync(join(extDir, "embedded.mobileprovision"), "profile");
	writeFileSync(join(extDir, "index.html"), "<html></html>");
	if (flattenedAssets) {
		writeFileSync(join(extDir, "index.js"), "console.log(1);");
		writeFileSync(join(extDir, "index.css"), "body{}");
	} else {
		mkdirSync(join(extDir, "assets"), { recursive: true });
		writeFileSync(join(extDir, "assets", "index.js"), "console.log(1);");
		writeFileSync(join(extDir, "assets", "index.css"), "body{}");
	}
	return { appDir, extDir };
}

function stubOptions(overrides = {}) {
	return {
		expectedTeamId: "7KAQ48GU7S",
		readPlist: (file, key) => {
			const isExt = file.includes(".appex");
			if (key === "CFBundleShortVersionString") return marketing;
			if (key === "CFBundleVersion") return build;
			if (key === "CFBundleIdentifier") {
				return isExt ? EXPECTED_EXTENSION_BUNDLE_ID : EXPECTED_APP_BUNDLE_ID;
			}
			if (key === "NSExtension.NSExtensionPointIdentifier") {
				return EXPECTED_EXTENSION_POINT;
			}
			if (key === "DTSDKName") return "iphoneos27.2";
			if (key === "MinimumOSVersion") return deploymentTarget;
			throw new Error(`Unexpected plist key: ${key}`);
		},
		inspectCodesign: () => ({
			authorities: ["Apple Distribution: Example (7KAQ48GU7S)"],
			teamId: "7KAQ48GU7S",
			signature: "size=4800",
		}),
		readEntitlements: (bundlePath) => ({
			"com.apple.security.application-groups": [EXPECTED_APP_GROUP],
			...(bundlePath.endsWith(".app") ? { "inter-app-audio": true } : {}),
		}),
		...overrides,
	};
}

test("verifySignedAppBundle accepts a valid signed iOS app and extension", (t) => {
	const dir = makeTempDir(t);
	const { appDir } = createFakeAppBundle(dir);
	const report = verifySignedAppBundle(appDir, stubOptions());
	assert.equal(report.appBundleId, EXPECTED_APP_BUNDLE_ID);
	assert.equal(report.extensionBundleId, EXPECTED_EXTENSION_BUNDLE_ID);
	assert.equal(report.marketingVersion, marketing);
	assert.equal(report.buildNumber, build);
	assert.equal(report.sdkName, "iphoneos27.2");
	assert.equal(report.deploymentTarget, deploymentTarget);
	assert.equal(report.appGroup, EXPECTED_APP_GROUP);
	assert.equal(report.teamId, "7KAQ48GU7S");
});

test("verifySignedAppBundle requires matching iOS device SDKs from 27 onward", (t) => {
	const { appDir } = createFakeAppBundle(makeTempDir(t));
	const base = stubOptions();
	function verify(appSdk, extSdk = appSdk) {
		return verifySignedAppBundle(appDir, {
			...base,
			readPlist: (file, key) => {
				if (key !== "DTSDKName") return base.readPlist(file, key);
				return file.includes(".appex") ? extSdk : appSdk;
			},
		});
	}

	for (const sdk of [
		"iphoneos26.5",
		"iphonesimulator27.2",
		"iphoneos27beta",
		"",
	]) {
		assert.throws(() => verify(sdk), /matching iOS device SDK/);
	}
	assert.throws(
		() => verify("iphoneos27.2", "iphoneos26.5"),
		/matching iOS device SDK/,
	);
	assert.throws(
		() => verify("iphoneos27.0", "iphoneos27.2"),
		/matching iOS device SDK/,
	);
	assert.equal(verify("iphoneos27.0").sdkName, "iphoneos27.0");
	assert.equal(verify("iphoneos28.0").sdkName, "iphoneos28.0");
});

test("verifySignedAppBundle accepts an expectedBuild override", (t) => {
	const dir = makeTempDir(t);
	const { appDir } = createFakeAppBundle(dir);
	const nextBuild = String(Number(build) + 3);
	const base = stubOptions();
	const report = verifySignedAppBundle(appDir, {
		...base,
		expectedBuild: nextBuild,
		readPlist: (file, key) =>
			key === "CFBundleVersion" ? nextBuild : base.readPlist(file, key),
	});
	assert.equal(report.buildNumber, nextBuild);

	assert.throws(
		() =>
			verifySignedAppBundle(appDir, stubOptions({ expectedBuild: nextBuild })),
		new RegExp(`expected CFBundleVersion ${nextBuild}`),
	);
});

test("verifySignedAppBundle accepts flattened Xcode editor assets", (t) => {
	const dir = makeTempDir(t);
	const { appDir } = createFakeAppBundle(dir, { flattenedAssets: true });
	const report = verifySignedAppBundle(appDir, stubOptions());
	assert.equal(report.appBundleId, EXPECTED_APP_BUNDLE_ID);
});

test("verifySignedAppBundle rejects missing editor assets, wrong entitlements, adhoc signing, and wrong team", (t) => {
	const dir = makeTempDir(t);
	const { appDir, extDir } = createFakeAppBundle(dir);

	assert.throws(
		() =>
			verifySignedAppBundle(
				appDir,
				stubOptions({
					inspectCodesign: () => ({
						authorities: [],
						teamId: "not set",
						signature: "adhoc",
					}),
				}),
			),
		/not signed with a distribution certificate/,
	);

	assert.throws(
		() =>
			verifySignedAppBundle(
				appDir,
				stubOptions({ expectedTeamId: "DIFFERENT1" }),
			),
		/TeamIdentifier mismatch/,
	);

	assert.throws(
		() =>
			verifySignedAppBundle(
				appDir,
				stubOptions({
					readEntitlements: () => ({
						"com.apple.security.application-groups": ["group.wrong"],
					}),
				}),
			),
		/missing App Group/,
	);

	assert.throws(
		() =>
			verifySignedAppBundle(
				appDir,
				stubOptions({
					readEntitlements: () => ({
						"com.apple.security.application-groups": [EXPECTED_APP_GROUP],
					}),
				}),
			),
		/app entitlements missing inter-app-audio/,
	);

	assert.throws(
		() =>
			verifySignedAppBundle(
				appDir,
				stubOptions({
					readEntitlements: () => ({
						"com.apple.security.application-groups": [EXPECTED_APP_GROUP],
						"inter-app-audio": true,
					}),
				}),
			),
		/extension entitlements must not include inter-app-audio/,
	);

	rmSync(join(extDir, "PrivacyInfo.xcprivacy"));
	assert.throws(
		() => verifySignedAppBundle(appDir, stubOptions()),
		/Missing or empty PrivacyInfo\.xcprivacy in extension bundle/,
	);
	writeFileSync(join(extDir, "PrivacyInfo.xcprivacy"), "<plist/>");

	rmSync(join(extDir, "assets", "index.css"));
	assert.throws(
		() => verifySignedAppBundle(appDir, stubOptions()),
		/Missing or empty editor index\.css/,
	);
});

test("verifyIosIpa extracts Payload and returns checksum with metadata", (t) => {
	const dir = makeTempDir(t);
	const ipaPath = join(dir, "Cosmo.ipa");
	writeFileSync(ipaPath, "fake-ipa-bytes");

	const report = verifyIosIpa(ipaPath, {
		...stubOptions(),
		unzip: (_src, destDir) => {
			const payload = join(destDir, "Payload");
			mkdirSync(payload, { recursive: true });
			createFakeAppBundle(payload);
		},
	});

	assert.match(report.sha256, /^[0-9a-f]{64}$/);
	assert.equal(report.appBundleId, EXPECTED_APP_BUNDLE_ID);
});

test("checkSigningPrerequisites rejects missing secrets or invalid p8 encoding", () => {
	assert.throws(
		() => checkSigningPrerequisites({}),
		/Missing required iOS signing prerequisites: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8_BASE64, TEAM_ID/,
	);

	assert.throws(
		() =>
			checkSigningPrerequisites({
				ASC_KEY_ID: "KEY123",
				ASC_ISSUER_ID: "ISSUER-123",
				ASC_KEY_P8_BASE64: Buffer.from("not-a-key").toString("base64"),
				TEAM_ID: "7KAQ48GU7S",
			}),
		/valid PKCS#8/,
	);

	const validKey = Buffer.from(
		"-----BEGIN PRIVATE KEY-----\nTEST\n-----END PRIVATE KEY-----\n",
	).toString("base64");
	assert.doesNotThrow(() =>
		checkSigningPrerequisites({
			ASC_KEY_ID: "KEY123",
			ASC_ISSUER_ID: "ISSUER-123",
			ASC_KEY_P8_BASE64: validKey,
			TEAM_ID: "7KAQ48GU7S",
		}),
	);
});
