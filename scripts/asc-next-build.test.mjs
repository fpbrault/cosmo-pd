import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import { test } from "node:test";
import {
	computeNextBuild,
	createAscJwt,
	fetchAscBuildNumbers,
	parseBuildNumber,
	resolveNextIosBuild,
} from "./asc-next-build.mjs";

const { privateKey, publicKey } = generateKeyPairSync("ec", {
	namedCurve: "prime256v1",
});
const privateKeyPem = privateKey.export({ type: "pkcs8", format: "pem" });

test("createAscJwt generates a valid ES256 JWT for App Store Connect", () => {
	const token = createAscJwt({
		keyId: "ABC123DEF4",
		issuerId: "11111111-2222-3333-4444-555555555555",
		privateKeyPem,
		nowSeconds: 1_700_000_000,
		ttlSeconds: 300,
	});

	const parts = token.split(".");
	assert.equal(parts.length, 3);

	const header = JSON.parse(
		Buffer.from(parts[0], "base64url").toString("utf8"),
	);
	const payload = JSON.parse(
		Buffer.from(parts[1], "base64url").toString("utf8"),
	);
	assert.deepEqual(header, { alg: "ES256", kid: "ABC123DEF4", typ: "JWT" });
	assert.deepEqual(payload, {
		iss: "11111111-2222-3333-4444-555555555555",
		iat: 1_700_000_000,
		exp: 1_700_000_300,
		aud: "appstoreconnect-v1",
	});

	const sig = Buffer.from(parts[2], "base64url");
	assert.equal(sig.length, 64);
	const ok = verify(
		"sha256",
		Buffer.from(`${parts[0]}.${parts[1]}`, "utf8"),
		{ key: publicKey, dsaEncoding: "ieee-p1363" },
		sig,
	);
	assert.equal(ok, true);
});

test("parseBuildNumber accepts positive integers and rejects non-numeric strings", () => {
	assert.equal(parseBuildNumber("8"), 8);
	assert.equal(parseBuildNumber(" 42 "), 42);
	assert.equal(parseBuildNumber(12), 12);
	assert.equal(parseBuildNumber("0"), null);
	assert.equal(parseBuildNumber("-1"), null);
	assert.equal(parseBuildNumber("1.2.3"), null);
	assert.equal(parseBuildNumber("abc"), null);
	assert.equal(parseBuildNumber(""), null);
});

test("computeNextBuild returns max(committed, latest + 1)", () => {
	assert.deepEqual(
		computeNextBuild({ committedBuild: "8", ascBuildNumbers: [] }),
		{ committedBuild: "8", latestAscBuild: null, nextBuild: "8" },
	);
	assert.deepEqual(
		computeNextBuild({ committedBuild: "8", ascBuildNumbers: ["3", "5"] }),
		{ committedBuild: "8", latestAscBuild: "5", nextBuild: "8" },
	);
	assert.deepEqual(
		computeNextBuild({ committedBuild: "8", ascBuildNumbers: ["8"] }),
		{ committedBuild: "8", latestAscBuild: "8", nextBuild: "9" },
	);
	assert.deepEqual(
		computeNextBuild({
			committedBuild: "8",
			ascBuildNumbers: ["7", "12", "1.0.0", "10"],
		}),
		{ committedBuild: "8", latestAscBuild: "12", nextBuild: "13" },
	);
});

test("resolveNextIosBuild paginates builds and computes next build number", async () => {
	const requests = [];
	const fetchImpl = async (url, init) => {
		requests.push({ url, auth: init.headers.Authorization });
		if (url.includes("/v1/apps?")) {
			return new Response(
				JSON.stringify({
					data: [
						{
							id: "6470000001",
							attributes: { bundleId: "dev.purraudio.cosmo-pd101.ios" },
						},
					],
				}),
				{ status: 200 },
			);
		}
		if (url.includes("cursor=page2")) {
			return new Response(
				JSON.stringify({
					data: [{ attributes: { version: "14" } }],
					links: {},
				}),
				{ status: 200 },
			);
		}
		if (url.includes("/v1/builds?")) {
			return new Response(
				JSON.stringify({
					data: [
						{ attributes: { version: "9" } },
						{ attributes: { version: "11" } },
					],
					links: {
						next: "https://api.appstoreconnect.apple.com/v1/builds?cursor=page2",
					},
				}),
				{ status: 200 },
			);
		}
		return new Response("Not found", { status: 404 });
	};

	const result = await resolveNextIosBuild({
		bundleId: "dev.purraudio.cosmo-pd101.ios",
		committedBuild: "8",
		keyId: "ABC123DEF4",
		issuerId: "11111111-2222-3333-4444-555555555555",
		privateKeyPem,
		fetchImpl,
	});

	assert.deepEqual(result, {
		appId: "6470000001",
		committedBuild: "8",
		latestAscBuild: "14",
		nextBuild: "15",
	});
	assert.equal(requests.length, 3);
	assert.ok(requests.every((r) => r.auth.startsWith("Bearer ")));
});

test("fetchAscBuildNumbers throws when bundle ID is not found or API fails", async () => {
	await assert.rejects(
		() =>
			fetchAscBuildNumbers({
				bundleId: "dev.purraudio.missing",
				token: "tok",
				fetchImpl: async () =>
					new Response(JSON.stringify({ data: [] }), { status: 200 }),
			}),
		/No App Store Connect app found/,
	);

	await assert.rejects(
		() =>
			fetchAscBuildNumbers({
				bundleId: "dev.purraudio.cosmo-pd101.ios",
				token: "tok",
				fetchImpl: async () => new Response("Unauthorized", { status: 401 }),
			}),
		/401/,
	);
});
