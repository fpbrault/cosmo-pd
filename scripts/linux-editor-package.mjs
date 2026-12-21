import { execFileSync } from "node:child_process";
import {
	copyFileSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";

// Keep Truce's format selection, user/system scope and dry-run behaviour.
// Stage the helper alongside the installer rather than in a DAW scan path.
export function includeLinuxEditor(archive, helper) {
	const work = mkdtempSync(`${archive}.stage-`);
	try {
		execFileSync("tar", ["-xzf", archive, "-C", work]);
		const entries = readdirSync(work);
		if (entries.length !== 1)
			throw new Error("Unexpected Truce archive layout");
		const root = join(work, entries[0]);
		const installer = join(root, "install.sh");
		const script = readFileSync(installer, "utf8");
		const marker = "for plugin in $PLUGINS_TO_INSTALL; do";
		if (!script.includes(marker)) throw new Error("Unknown Truce installer");
		copyFileSync(helper, join(root, "cosmo-linux-editor"));
		const install = [
			'editor_dir="$USER_BASE_HOME/.local/lib/cosmo-pd101"',
			'[ "$SCOPE" != system ] || editor_dir=/usr/lib/cosmo-pd101',
			'echo "Installing Cosmo editor to $editor_dir"',
			'if [ "$DRY_RUN" -eq 0 ]; then',
			'    $SUDO install -Dm755 cosmo-linux-editor "$editor_dir/cosmo-linux-editor"',
			"fi",
		].join("\n");
		writeFileSync(installer, script.replace(marker, `${install}\n${marker}`));
		const output = join(work, "with-editor.tar.gz");
		execFileSync("tar", ["-czf", output, "-C", work, entries[0]]);
		renameSync(output, archive);
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
}
