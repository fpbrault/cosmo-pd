#!/usr/bin/env node

import { sign } from "node:crypto";
import { fileURLToPath } from "node:url";

const DEFAULT_BASE_URL = "https://api.appstoreconnect.apple.com";

function base64UrlJson(value) {
	return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

export function createAscJwt({
	keyId,
	issuerId,
	privateKeyPem,
	nowSeconds = Math.floor(Date.now() / 1000),
	ttlSeconds = 300,
}) {
	if (!keyId || !issuerId || !privateKeyPem) {
		throw new Error(
			"Missing required App Store Connect credentials (keyId, issuerId, privateKeyPem)",
		);
	}
	const header = base64UrlJson({ alg: "ES256", kid: keyId, typ: "JWT" });
	const payload = base64UrlJson({
		iss: issuerId,
		iat: nowSeconds,
		exp: nowSeconds + ttlSeconds,
		aud: "appstoreconnect-v1",
	});
	const signingInput = `${header}.${payload}`;
	const signature = sign("sha256", Buffer.from(signingInput, "utf8"), {
		key: privateKeyPem,
		dsaEncoding: "ieee-p1363",
	}).toString("base64url");
	return `${signingInput}.${signature}`;
}

export function parseBuildNumber(value) {
	if (typeof value === "number") {
		return Number.isInteger(value) && value > 0 ? value : null;
	}
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (!/^[1-9]\d*$/.test(trimmed)) return null;
	const parsed = Number(trimmed);
	return Number.isSafeInteger(parsed) ? parsed : null;
}

export function computeNextBuild({ committedBuild, ascBuildNumbers }) {
	const committed = parseBuildNumber(committedBuild);
	if (committed === null) {
		throw new Error(`Invalid committed build number: ${committedBuild}`);
	}
	let latest = null;
	for (const raw of ascBuildNumbers ?? []) {
		const num = parseBuildNumber(raw);
		if (num !== null && (latest === null || num > latest)) {
			latest = num;
		}
	}
	const next = latest === null ? committed : Math.max(committed, latest + 1);
	return {
		committedBuild: String(committed),
		latestAscBuild: latest === null ? null : String(latest),
		nextBuild: String(next),
	};
}

async function ascGetJson(url, token, fetchImpl) {
	const response = await fetchImpl(url, {
		method: "GET",
		headers: {
			Authorization: `Bearer ${token}`,
			Accept: "application/json",
		},
	});
	if (!response.ok) {
		const body = await response.text().catch(() => "");
		throw new Error(
			`App Store Connect API request failed (${response.status} ${response.statusText}) for ${url}: ${body}`,
		);
	}
	return response.json();
}

export async function fetchAscBuildNumbers({
	bundleId,
	token,
	fetchImpl = fetch,
	baseUrl = DEFAULT_BASE_URL,
}) {
	if (!bundleId) {
		throw new Error("bundleId is required");
	}
	const appsUrl = `${baseUrl}/v1/apps?filter[bundleId]=${encodeURIComponent(bundleId)}&fields[apps]=bundleId&limit=1`;
	const appsJson = await ascGetJson(appsUrl, token, fetchImpl);
	const app = appsJson?.data?.find(
		(item) => item?.attributes?.bundleId === bundleId,
	);
	if (!app?.id) {
		throw new Error(
			`No App Store Connect app found for bundle ID "${bundleId}"`,
		);
	}

	const buildNumbers = [];
	let nextUrl = `${baseUrl}/v1/builds?filter[app]=${encodeURIComponent(app.id)}&fields[builds]=version&limit=200`;
	while (nextUrl) {
		const page = await ascGetJson(nextUrl, token, fetchImpl);
		for (const item of page?.data ?? []) {
			if (item?.attributes?.version !== undefined) {
				buildNumbers.push(String(item.attributes.version));
			}
		}
		nextUrl = page?.links?.next ?? null;
	}

	return { appId: app.id, buildNumbers };
}

export async function resolveNextIosBuild({
	bundleId,
	committedBuild,
	keyId,
	issuerId,
	privateKeyPem,
	fetchImpl = fetch,
	baseUrl = DEFAULT_BASE_URL,
}) {
	const token = createAscJwt({ keyId, issuerId, privateKeyPem });
	const { appId, buildNumbers } = await fetchAscBuildNumbers({
		bundleId,
		token,
		fetchImpl,
		baseUrl,
	});
	const result = computeNextBuild({
		committedBuild,
		ascBuildNumbers: buildNumbers,
	});
	return { appId, ...result };
}

function getArg(args, flag) {
	const index = args.indexOf(flag);
	return index >= 0 ? args[index + 1] : undefined;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2);
	const bundleId = getArg(args, "--bundle-id");
	const committedBuild = getArg(args, "--committed-build");
	const asJson = args.includes("--json");

	if (!bundleId || !committedBuild) {
		console.error(
			"Usage: node scripts/asc-next-build.mjs --bundle-id <id> --committed-build <N> [--json]",
		);
		process.exit(1);
	}

	const keyId = process.env.ASC_KEY_ID?.trim();
	const issuerId = process.env.ASC_ISSUER_ID?.trim();
	const keyBase64 = process.env.ASC_KEY_P8_BASE64?.trim();
	if (!keyId || !issuerId || !keyBase64) {
		console.error(
			"Missing required environment variables: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8_BASE64",
		);
		process.exit(1);
	}
	const privateKeyPem = Buffer.from(keyBase64, "base64").toString("utf8");

	const result = await resolveNextIosBuild({
		bundleId,
		committedBuild,
		keyId,
		issuerId,
		privateKeyPem,
	});

	if (asJson) {
		console.log(JSON.stringify(result));
	} else {
		console.log(result.nextBuild);
	}
}
