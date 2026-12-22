import assert from "node:assert/strict";
import { test } from "node:test";
import { replaceInstallers } from "./gumroad-installers.mjs";

const urls = [
	"https://example.com/mac",
	"https://example.com/win",
	"https://example.com/linux",
];
function files(version) {
	return ["macos", "windows", "linux-x86_64"].map((platform, i) => ({
		id: platform + version,
		name: `cosmo-pd101-plugin-${version}-${platform}`,
		filetype: ["pkg", "exe", "tar.gz"][i],
	}));
}
function fixture() {
	const product = {
		has_same_rich_content_for_all_variants: true,
		files: [
			{ id: "guide", name: "Manual", filetype: "pdf" },
			...files("0.9.0"),
		],
		rich_content: [],
	};
	product.rich_content.push({
		id: "downloads",
		layout: "grid",
		description: {
			type: "doc",
			content: [
				{ type: "paragraph" },
				{
					type: "fileEmbedGroup",
					attrs: { uid: "group" },
					content: product.files.map(({ id }) => ({
						type: "fileEmbed",
						attrs: { id },
					})),
				},
			],
		},
	});
	const writes = [];
	async function request(body) {
		if (!body) return { product: structuredClone(product) };
		writes.push(body);
		if (body.rich_content) {
			product.rich_content = body.rich_content;
			return {};
		}
		const mapping = {};
		product.files = body.files.map((entry) => {
			if (!entry.url) {
				assert.deepEqual(Object.keys(entry), ["id"]);
				return product.files.find((file) => file.id === entry.id);
			}
			const file = files("0.10.0")[urls.indexOf(entry.url)];
			mapping[entry.id] = file.id;
			return file;
		});
		return { file_id_mappings: mapping };
	}
	return { product, request, writes };
}

test("keeps layout and unrelated files, then retries without duplicate writes", async () => {
	const { product, request, writes } = fixture();
	const original = JSON.stringify(product.rich_content);
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(
		JSON.stringify(product.rich_content),
		original.replaceAll("0.9.0", "0.10.0"),
	);
	assert.equal(writes[0].files.length, 7);
	assert.equal(writes[2].files.length, 4);
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(writes.length, 3);
});

test("creates all embeds on an empty product", async () => {
	const { product, request } = fixture();
	product.files = [];
	product.rich_content = [];
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(product.rich_content[0].description[0].content.length, 3);
});

test("failed content update keeps old downloads and retry finishes cleanup", async () => {
	const { product, request } = fixture();
	await assert.rejects(
		replaceInstallers(
			(body) => (body?.rich_content ? {} : request(body)),
			"0.10.0",
			urls,
		),
		/missing from product content/,
	);
	assert.equal(product.files.length, 7);
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(product.files.length, 4);
});

test("rejects downgrades, prereleases and variant-specific content before writing", async () => {
	const { product, request, writes } = fixture();
	await assert.rejects(replaceInstallers(request, "0.8.0", urls), /downgrade/);
	await assert.rejects(replaceInstallers(request, "0.10.0-rc", urls), /stable/);
	product.has_same_rich_content_for_all_variants = false;
	await assert.rejects(replaceInstallers(request, "0.10.0", urls), /shared/);
	assert.equal(writes.length, 0);
});

test("reuses manually attached 0.10.0 files with blank names and signed URLs", async () => {
	const { product, request, writes } = fixture();
	for (const file of product.files.slice(1)) {
		file.url = `https://cdn.example.com/original/${file.name.replace("0.9.0", "0.10.0")}.${file.filetype}?signature=private`;
		file.name = null;
	}
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(writes.length, 0);
});

test("sets display names, tolerates stale listings and replaces unnamed legacy files", async () => {
	const { product, request, writes } = fixture();
	for (const file of product.files.slice(1)) {
		file.url = `https://cdn.example.com/path/${file.name}.${file.filetype}?signature=private`;
		file.name = "";
	}
	const stale = structuredClone(product);
	let delayed = false;
	await replaceInstallers(
		async (body) => {
			if (!body && writes.length === 1 && !delayed) {
				delayed = true;
				return { product: stale };
			}
			return request(body);
		},
		"0.10.0",
		urls,
	);
	assert.deepEqual(
		writes[0].files.filter((f) => f.url).map((f) => f.display_name),
		files("0.10.0").map((f) => f.name),
	);
	assert.deepEqual(product.files.slice(1), files("0.10.0"));
});

test("unexpected file types stop before changing pages without logging URLs", async () => {
	const { request, writes, product } = fixture();
	await assert.rejects(
		replaceInstallers(
			async (body) => {
				const result = await request(body);
				if (body?.files)
					Object.assign(product.files.at(-1), {
						filetype: "pdf",
						url: "https://example.com/?secret=private",
					});
				return result;
			},
			"0.10.0",
			urls,
		),
		{
			message:
				"Unexpected installer metadata for linux-x86_64 0.10.0 (file type mismatch)",
		},
	);
	assert.equal(writes.length, 1);
});

test("adds Linux to a two-platform product and recognizes gz on retry", async () => {
	const { product, request, writes } = fixture();
	product.files.pop();
	product.rich_content[0].description.content[1].content.pop();
	await assert.rejects(
		replaceInstallers(request, "0.10.0", urls.slice(0, 2)),
		/three/,
	);
	assert.equal(writes.length, 0);
	await replaceInstallers(request, "0.10.0", urls);
	assert.deepEqual(product.files.slice(1), files("0.10.0"));
	product.files.at(-1).filetype = "gz";
	await replaceInstallers(request, "0.10.0", urls);
	assert.equal(writes.length, 3);
});
