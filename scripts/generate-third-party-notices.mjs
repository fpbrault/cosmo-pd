#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

export const APPLE_STANDARD_EULA_URL =
	"https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

const DISALLOWED_SINGLE_LICENSE_RE = /\b(A?GPL|EUPL)\b/i;

function hasPermissiveAlternative(license) {
	return license
		.split(/\s+OR\s+/i)
		.some((part) => !DISALLOWED_SINGLE_LICENSE_RE.test(part.trim()));
}

export function normalizeLicense(raw) {
	const trimmed = (raw || "UNKNOWN").trim();
	// Normalize legacy "/" separators (e.g. "MIT/Apache-2.0") to SPDX "OR".
	if (trimmed.includes("/") && !trimmed.includes(" ")) {
		return trimmed
			.split("/")
			.map((s) => s.trim())
			.sort()
			.join(" OR ");
	}
	return trimmed;
}

export function collectRustRuntimeDeps(
	featureArgsList = [[], ["--no-default-features", "--features", "au"]],
) {
	const crates = new Map();

	for (const extraArgs of featureArgsList) {
		const raw = execFileSync(
			"cargo",
			["metadata", "--format-version", "1", ...extraArgs],
			{
				cwd: REPO_ROOT,
				maxBuffer: 64 * 1024 * 1024,
				encoding: "utf8",
			},
		);
		const meta = JSON.parse(raw);
		const pkgById = new Map(meta.packages.map((p) => [p.id, p]));
		const nodeById = new Map(meta.resolve.nodes.map((n) => [n.id, n]));
		const root = meta.packages.find((p) => p.name === "cosmo-pd101-plugin");
		if (!root) {
			throw new Error("Could not find cosmo-pd101-plugin in cargo metadata");
		}

		const visited = new Set();
		const stack = [root.id];
		while (stack.length > 0) {
			const id = stack.pop();
			if (visited.has(id)) continue;
			visited.add(id);
			const node = nodeById.get(id);
			if (!node) continue;
			for (const dep of node.deps) {
				const isNormal = dep.dep_kinds.some((k) => k.kind === null);
				if (isNormal) stack.push(dep.pkg);
			}
		}

		for (const id of visited) {
			const pkg = pkgById.get(id);
			if (!pkg) continue;
			if (pkg.source === null && pkg.name.startsWith("cosmo-")) continue;
			const license = normalizeLicense(pkg.license || pkg.license_file);
			if (
				DISALLOWED_SINGLE_LICENSE_RE.test(license) &&
				!hasPermissiveAlternative(license)
			) {
				throw new Error(
					`Disallowed strong-copyleft runtime Rust dependency: ${pkg.name}@${pkg.version} (${license})`,
				);
			}
			crates.set(pkg.name, license);
		}
	}

	return crates;
}

export function collectJsRuntimeDeps() {
	const manifestPaths = [
		path.join(REPO_ROOT, "packages/cosmo-pd101/package.json"),
		path.join(REPO_ROOT, "packages/cosmo-pd101-plugin/webview/package.json"),
	];
	const depNames = new Set(["react", "react-dom"]);
	const excluded = new Set(["tsdown", "@tsdown/css"]);

	for (const manifestPath of manifestPaths) {
		const pkg = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
		for (const name of Object.keys(pkg.dependencies || {})) {
			if (name.startsWith("@cosmo/") || excluded.has(name)) continue;
			depNames.add(name);
		}
	}

	const result = new Map();
	for (const name of [...depNames].sort()) {
		const candidates = [
			path.join(REPO_ROOT, "node_modules", name, "package.json"),
			path.join(
				REPO_ROOT,
				"packages/cosmo-pd101/node_modules",
				name,
				"package.json",
			),
			path.join(
				REPO_ROOT,
				"packages/cosmo-pd101-plugin/webview/node_modules",
				name,
				"package.json",
			),
		];
		const pkgFile = candidates.find((c) => fs.existsSync(c));
		if (!pkgFile) {
			throw new Error(`Could not resolve installed package.json for ${name}`);
		}
		const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
		const license = normalizeLicense(
			typeof pkg.license === "string" ? pkg.license : pkg.license?.type,
		);
		if (
			DISALLOWED_SINGLE_LICENSE_RE.test(license) &&
			!hasPermissiveAlternative(license)
		) {
			throw new Error(
				`Disallowed strong-copyleft runtime JS dependency: ${name} (${license})`,
			);
		}
		result.set(name, license);
	}

	return result;
}

function wrapList(items, indent = "  ", maxWidth = 78) {
	const lines = [];
	let current = indent;
	for (let i = 0; i < items.length; i++) {
		const suffix = i < items.length - 1 ? ", " : "";
		const token = `${items[i]}${suffix}`;
		if (current !== indent && current.length + token.length > maxWidth) {
			lines.push(current.trimEnd());
			current = `${indent}${token}`;
		} else {
			current += token;
		}
	}
	if (current.trim().length > 0) {
		lines.push(current.trimEnd());
	}
	return lines.join("\n");
}

function formatLicenseGroups(depMap) {
	const groups = new Map();
	for (const [name, license] of depMap.entries()) {
		if (!groups.has(license)) groups.set(license, []);
		groups.get(license).push(name);
	}
	const sortedLicenses = [...groups.keys()].sort((a, b) => {
		const diff = groups.get(b).length - groups.get(a).length;
		return diff !== 0 ? diff : a.localeCompare(b);
	});
	return sortedLicenses
		.map((license) => {
			const names = groups
				.get(license)
				.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
			return `Licensed under ${license}:\n${wrapList(names)}`;
		})
		.join("\n\n");
}

export function renderThirdPartyNotices(rustDeps, jsDeps) {
	return [
		"Third-Party Licenses for Cosmo PD-101",
		"======================================",
		"",
		"This file lists the licenses of runtime third-party dependencies shipped in",
		"Cosmo PD-101 desktop and iPad builds. Generated by",
		"scripts/generate-third-party-notices.mjs.",
		"",
		"The Cosmo PD-101 source code is GPL-3.0-only (see LICENSE). Pre-compiled",
		"desktop binaries are licensed under LICENSE-COMMERCIAL, and iPad App Store",
		`copies are governed by Apple's Standard EULA (${APPLE_STANDARD_EULA_URL}).`,
		"Third-party dependencies are used under their respective licenses below.",
		"",
		"Rust Crates (runtime dependencies, desktop + iOS)",
		"-------------------------------------------------",
		"",
		formatLicenseGroups(rustDeps),
		"",
		"JavaScript Packages (runtime UI dependencies)",
		"---------------------------------------------",
		"",
		formatLicenseGroups(jsDeps),
		"",
	].join("\n");
}

export function renderLegalNoticesTs(commercialLicense, thirdPartyNotices) {
	return [
		"// biome-ignore-all format: generated by scripts/generate-third-party-notices.mjs",
		"// Generated by scripts/generate-third-party-notices.mjs — do not edit by hand.",
		`export const APPLE_STANDARD_EULA_URL = ${JSON.stringify(APPLE_STANDARD_EULA_URL)};`,
		`export const COMMERCIAL_LICENSE_TEXT = ${JSON.stringify(commercialLicense.trimEnd())};`,
		`export const THIRD_PARTY_NOTICES_TEXT = ${JSON.stringify(thirdPartyNotices.trimEnd())};`,
		"",
	].join("\n");
}

function main() {
	const checkOnly = process.argv.includes("--check");
	const rustDeps = collectRustRuntimeDeps();
	const jsDeps = collectJsRuntimeDeps();
	const commercialPath = path.join(REPO_ROOT, "LICENSE-COMMERCIAL");
	const noticesPath = path.join(REPO_ROOT, "LICENSE-THIRD-PARTY");
	const tsPath = path.join(
		REPO_ROOT,
		"packages/cosmo-pd101/src/lib/legalNotices.ts",
	);

	const commercialText = fs.readFileSync(commercialPath, "utf8");
	const expectedNotices = renderThirdPartyNotices(rustDeps, jsDeps);
	const expectedTs = renderLegalNoticesTs(commercialText, expectedNotices);

	if (checkOnly) {
		const actualNotices = fs.existsSync(noticesPath)
			? fs.readFileSync(noticesPath, "utf8")
			: "";
		const actualTs = fs.existsSync(tsPath)
			? fs.readFileSync(tsPath, "utf8")
			: "";
		const mismatches = [];
		if (actualNotices !== expectedNotices) {
			mismatches.push("LICENSE-THIRD-PARTY");
		}
		if (actualTs !== expectedTs) {
			mismatches.push("packages/cosmo-pd101/src/lib/legalNotices.ts");
		}
		if (mismatches.length > 0) {
			console.error(
				`Out-of-date legal notices: ${mismatches.join(", ")}. Run: node scripts/generate-third-party-notices.mjs`,
			);
			process.exit(1);
		}
		console.log(
			`Verified third-party notices (${rustDeps.size} Rust crates, ${jsDeps.size} JS packages).`,
		);
		return;
	}

	fs.writeFileSync(noticesPath, expectedNotices, "utf8");
	fs.writeFileSync(tsPath, expectedTs, "utf8");
	console.log(
		`Generated LICENSE-THIRD-PARTY and legalNotices.ts (${rustDeps.size} Rust crates, ${jsDeps.size} JS packages).`,
	);
}

if (
	process.argv[1] &&
	path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
	main();
}
