import { readLegacyPresetLibrary } from "@cosmo/cosmo-pd101";
import { expect, it } from "vitest";
import { ensureAuv3Bridge } from "./auv3Bridge";

it("waits for the migration acknowledgement and keeps IndexedDB for recovery", async () => {
	await readLegacyPresetLibrary();
	const db = await new Promise<IDBDatabase>((resolve, reject) => {
		const open = indexedDB.open("cosmo-pd101-preset-storage");
		open.onsuccess = () => resolve(open.result);
		open.onerror = () => reject(open.error);
	});
	const legacy = {
		id: "legacy",
		name: "Old",
		data: { schemaVersion: 2, params: { volume: 0.4 } },
	};
	const tx = db.transaction(
		["presets", "favorites", "fxModulePresets"],
		"readwrite",
	);
	tx.objectStore("presets").put(legacy);
	tx.objectStore("favorites").put({ id: legacy.id });
	tx.objectStore("fxModulePresets").put({
		id: "fx",
		name: "Echo",
		moduleType: "delay",
		patch: {},
		createdAt: 42,
	});
	await new Promise<void>((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onabort = () => reject(tx.error);
	});
	db.close();
	const calls: string[] = [];
	let attempts = 0;
	window.__czSharedPresetLibrary = true;
	window.webkit = {
		messageHandlers: {
			cosmoPd101: {
				postMessage(message) {
					const { id, method, payload } = message as {
						id: number;
						method: string;
						payload: unknown;
					};
					calls.push(method);
					if (method === "migrateWebLibrary") {
						expect(payload).toMatchObject({
							presets: [legacy],
							favorites: ["legacy"],
							fx: [{ id: "fx", updatedAtUnixMs: 42 }],
						});
						if (++attempts === 1) {
							window.__czIpcResponse?.({ id, error: "interrupted" });
							return;
						}
					}
					window.__czIpcResponse?.({
						id,
						result: method === "getPresetLibrary" ? { entries: [] } : true,
					});
				},
			},
		},
	};
	expect(ensureAuv3Bridge()).toBe(true);
	await expect(window.__czGetPresetLibrary?.()).rejects.toThrow("interrupted");
	expect(calls).not.toContain("getPresetLibrary");
	await Promise.all([
		window.__czGetPresetLibrary?.(),
		window.__czGetPresetLibrary?.(),
	]);
	expect(attempts).toBe(2);
	expect(calls.filter((m) => m === "getPresetLibrary")).toHaveLength(2);
	expect((await readLegacyPresetLibrary()).presets).toContainEqual(legacy);
});
