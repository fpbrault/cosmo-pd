import { createHash } from "node:crypto";
import {
	createReadStream,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";

const { PLATFORM, RUNNER_TEMP } = process.env;
const suffix = {
	windows: "-windows.exe",
	linux: "-linux-x86_64.tar.gz",
	macos: "-macos.pkg",
}[PLATFORM];
const directory = join(RUNNER_TEMP, "cosmo-installer");
const files = readdirSync(directory);
if (
	!suffix ||
	files.length !== 1 ||
	!files[0].endsWith(suffix) ||
	!/^cosmo-pd101-plugin-[\w.+-]+$/.test(files[0])
)
	throw Error("Expected exactly one platform installer");
const hash = createHash("sha256");
for await (const chunk of createReadStream(join(directory, files[0])))
	hash.update(chunk);
const record = `${hash.digest("hex")}  ${files[0]}\n`;
const output = join(RUNNER_TEMP, `${PLATFORM}.sha256`);
if (process.argv[2] === "verify") {
	if (readFileSync(output, "utf8") !== record)
		throw Error("Installer changed during validation");
	console.log(record);
} else writeFileSync(output, record);
