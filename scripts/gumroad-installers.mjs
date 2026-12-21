import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const platforms = ["macos", "windows", "linux-x86_64"];
const extensions = ["pkg", "exe", "tar.gz"];

function check(ok, message) {
	if (!ok) throw new Error(message);
}

// Gumroad can leave the display name blank and show the storage filename.
// Inspect only the path locally. Never fetch or log a signed URL.
function filename(file) {
	if (file.name?.trim()) return file.name.trim();
	try {
		const url = new URL(file.url);
		if (url.protocol === "https:")
			return decodeURIComponent(url.pathname.split("/").pop());
	} catch {
		// Missing or malformed URLs cannot identify an existing installer.
	}
	return "";
}

function matchesType(file, index) {
	const type = file.filetype?.toLowerCase();
	return (
		type === extensions[index] ||
		(extensions[index] === "tar.gz" && type === "gz")
	);
}

function installer(file) {
	const match =
		/^cosmo-pd101-plugin-(\d+\.\d+\.\d+)-(macos|windows|linux-x86_64)(?:\.(pkg|exe|tar\.gz))?$/.exec(
			filename(file),
		);
	if (!match) return null;
	const index = platforms.indexOf(match[2]);
	if ((match[3] && match[3] !== extensions[index]) || !matchesType(file, index))
		return null;
	return { index, version: match[1] };
}

function visit(nodes, callback) {
	for (const node of nodes) {
		if (node.type === "fileEmbed") callback(node);
		if (node.content) visit(node.content, callback);
	}
}

function contents(page) {
	const value = page.description;
	return Array.isArray(value) ? value : value.content;
}

function updatePages(pages, replacements, ids) {
	const result = structuredClone(pages);
	if (!result.length) result.push({ title: "Downloads", description: [] });
	const seen = new Set();
	for (const page of result)
		visit(contents(page), (node) => {
			const replacement = replacements.get(node.attrs.id);
			if (replacement) node.attrs.id = replacement;
			seen.add(node.attrs.id);
		});
	const missing = ids.filter((id) => !seen.has(id));
	if (missing.length)
		contents(result[0]).push({
			type: "fileEmbedGroup",
			attrs: { uid: randomUUID(), name: "Installers" },
			content: missing.map((id) => ({
				type: "fileEmbed",
				attrs: { id, uid: randomUUID(), collapsed: false },
			})),
		});
	return result;
}

function verify(product, ids, expectedFiles) {
	const files = new Set(product.files.map((f) => f.id));
	check(
		expectedFiles.every((id) => files.has(id)),
		"Expected file missing from product",
	);
	const embeds = new Set();
	for (const page of product.rich_content)
		visit(contents(page), (node) => embeds.add(node.attrs.id));
	check(
		ids.every((id) => embeds.has(id)),
		"Installer missing from product content",
	);
}

export async function replaceInstallers(request, version, urls) {
	check(
		/^\d+\.\d+\.\d+$/.test(version) &&
			urls.length === platforms.length &&
			urls.every((url) => url.startsWith("https://")),
		"Expected three stable installer uploads",
	);
	async function read() {
		const { product } = await request();
		check(
			Array.isArray(product?.files) &&
				product.files.every((f) => f.id) &&
				Array.isArray(product.rich_content) &&
				product.has_same_rich_content_for_all_variants === true,
			"Expected a product with shared files and pages",
		);
		return product;
	}
	const before = await read();
	const ids = platforms.map(() => null);
	const obsolete = new Map();
	const keep = [];
	for (const file of before.files) {
		const info = installer(file);
		if (info && info.version !== version) {
			check(
				info.version.localeCompare(version, "en", { numeric: true }) < 0,
				"Refusing to downgrade installers",
			);
			obsolete.set(file.id, info.index);
		} else {
			keep.push(file.id);
			if (info) {
				check(!ids[info.index], "Duplicate installer for this version");
				ids[info.index] = file.id;
			}
		}
	}
	// Existing downloads have signed URLs. Send ID-only entries to retain them.
	const uploads = ids.map((id, index) =>
		id
			? null
			: {
					id: `cli-upload-${randomUUID()}`,
					url: urls[index],
					display_name: `cosmo-pd101-plugin-${version}-${platforms[index]}`,
				},
	);
	if (uploads.some(Boolean)) {
		const { file_id_mappings: mapping } = await request({
			files: [
				...before.files.map(({ id }) => ({ id })),
				...uploads.filter(Boolean),
			],
		});
		for (const [i, upload] of uploads.entries())
			if (upload) {
				ids[i] = mapping?.[upload.id];
				check(ids[i], "Missing Gumroad file ID mapping");
				keep.push(ids[i]);
			}
	}
	// Retry only reads if the product listing lags behind the attachment.
	const replacementsPending = uploads.some(Boolean);
	let attached;
	for (let attempt = 0; attempt < 3; attempt++) {
		attached = await read();
		const mismatch = ids.findIndex((id, i) => {
			const info = installer(
				attached.files.find((file) => file.id === id) ?? {},
			);
			return info?.version !== version || info.index !== i;
		});
		if (mismatch === -1) break;
		if (replacementsPending && attempt < 2) {
			await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
			continue;
		}
		const file = attached.files.find((item) => item.id === ids[mismatch]);
		const reason = !file
			? "mapped ID absent"
			: !matchesType(file, mismatch)
				? "file type mismatch"
				: !filename(file)
					? "filename unavailable"
					: "filename or version mismatch";
		throw new Error(
			`Unexpected installer metadata for ${platforms[mismatch]} ${version} (${reason})`,
		);
	}
	const replacements = new Map(
		[...obsolete].map(([id, index]) => [id, ids[index]]),
	);
	const pages = updatePages(attached.rich_content, replacements, ids);
	if (JSON.stringify(pages) !== JSON.stringify(attached.rich_content))
		await request({ rich_content: pages });
	const linked = await read();
	verify(linked, ids, keep);
	if (obsolete.size) {
		check(
			linked.files.every((f) => obsolete.has(f.id) || keep.includes(f.id)),
			"Product changed during upload",
		);
		for (const page of linked.rich_content)
			visit(contents(page), (node) =>
				check(!obsolete.has(node.attrs.id), "Old installer still linked"),
			);
		await request({ files: keep.map((id) => ({ id })) });
		const final = await read();
		verify(final, ids, keep);
		check(
			!final.files.some((f) => obsolete.has(f.id)),
			"Old installers remain",
		);
	}
}

async function gumroad(payload) {
	const { GUMROAD_PRODUCT_ID: id, GUMROAD_ACCESS_TOKEN: token } = process.env;
	check(id && token, "Missing Gumroad credentials");
	const response = await fetch(
		`https://api.gumroad.com/v2/products/${encodeURIComponent(id)}`,
		{
			method: payload ? "PUT" : "GET",
			headers: {
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(payload),
			signal: AbortSignal.timeout(60000),
		},
	);
	check(
		response.ok,
		`Gumroad product request failed (HTTP ${response.status})`,
	);
	const result = await response.json();
	check(result.success, "Gumroad rejected product request");
	return result;
}
if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(process.argv[1]).href
) {
	await replaceInstallers(
		gumroad,
		process.env.RELEASE_VERSION,
		readFileSync(0, "utf8").trim().split("\n"),
	);
	console.log("Verified macOS, Windows and Linux installer embeds");
}
