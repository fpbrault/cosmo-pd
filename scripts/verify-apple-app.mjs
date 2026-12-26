import { verifyAppleApp } from "./apple-version.mjs";

if (process.argv.length !== 3)
	throw new Error("Pass the path to the built .app");
verifyAppleApp(process.argv[2]);
