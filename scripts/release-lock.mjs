import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Only the four workspace packages inherit the release version. Reject drift
// instead of asking Cargo to resolve the whole workspace again.
export function bumpLock(lock, previous, next, members) {
	let result = lock;
	for (const name of members) {
		const prefix = `[[package]]\nname = "${name}"\nversion = "`;
		const entry = `${prefix}${previous}"\n`;
		if (result.split(entry).length !== 2)
			throw new Error(`Missing or stale workspace version for ${name}`);
		result = result.replace(entry, `${prefix}${next}"\n`);
	}
	return result;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const next = process.argv[2];
	const metadata = JSON.parse(
		execFileSync(
			"cargo",
			["metadata", "--locked", "--no-deps", "--format-version", "1"],
			{ encoding: "utf8" },
		),
	);
	const members = metadata.packages
		.filter((p) => metadata.workspace_members.includes(p.id))
		.map((p) => p.name);
	const previous = metadata.packages[0].version;
	const lock = bumpLock(
		readFileSync("Cargo.lock", "utf8"),
		previous,
		next,
		members,
	);
	execFileSync("node", ["scripts/bump-version.mjs", next], {
		stdio: "inherit",
	});
	writeFileSync("Cargo.lock", lock);
}
