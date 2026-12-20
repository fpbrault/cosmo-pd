import {
	FX_DEFINITIONS_V1,
	type FxSlotConfig,
	type ModControl,
	type ModDestination,
	type ModMatrix,
	type SynthParams,
} from "./bindings/synth";

export type FxIds = NonNullable<SynthParams["fxInstanceIds"]>;
export const defaultFxIds: FxIds = [1, 2, 3, 4, 5, 6];
const owners = new Map(
	FX_DEFINITIONS_V1.flatMap((def) =>
		def.controls.flatMap((c) =>
			c.modDestinationKey ? [[c.modDestinationKey, def.slotType] as const] : [],
		),
	),
);
export function fxTarget(id: number, key: ModDestination): ModDestination {
	return `fx${id}.${key as ModControl}`;
}
export function fxControl(key: ModDestination): ModDestination {
	return key.replace(/^fx\d+\./, "") as ModDestination;
}
export function validFxIds(ids: FxIds | undefined): FxIds {
	if (
		ids?.length !== 6 ||
		new Set(ids).size !== 6 ||
		ids.some((id) => !Number.isInteger(id) || id < 1 || id > 0xffffffff)
	)
		return [...defaultFxIds];
	return [...ids];
}
export function singleton(type: string) {
	return type === "phaseMod" || type === "vibrato";
}

// Expand legacy broadcasts once, before the user can change the chain.
// A missing target stays unbound (id 0), even if its effect is later added.
export function migrateFxMatrix(
	matrix: ModMatrix,
	slots: FxSlotConfig[],
	ids: FxIds,
): ModMatrix {
	function targets(key: ModDestination): ModDestination[] {
		const control = fxControl(key);
		const owner = owners.get(control);
		if (!owner) return [key];
		const matches = slots.flatMap((s, i) =>
			s.type === owner ? [fxTarget(ids[i], control)] : [],
		);
		const active = singleton(owner) ? matches.slice(0, 1) : matches;
		if (control !== key)
			return [active.includes(key) ? key : fxTarget(0, control)];
		return active.length ? active : [fxTarget(0, control)];
	}
	const routes = (matrix.routes ?? []).flatMap((r) =>
		targets(r.destination).map((destination) => ({ ...r, destination })),
	);
	// Preserve the first column in place. The normal matrix placement pass
	// fills spare columns for duplicates and keeps overflow in Routes.
	const layout = matrix.layout ? structuredClone(matrix.layout) : undefined;
	for (const page of layout?.pages ?? []) {
		page.destinations?.forEach((d, i) => {
			if (d && page.destinations) page.destinations[i] = targets(d)[0];
		});
	}
	return { routes, layout };
}

export function removeFxRoutes(matrix: ModMatrix, id: number): ModMatrix {
	const prefix = `fx${id}.`;
	const layout = matrix.layout ? structuredClone(matrix.layout) : undefined;
	for (const page of layout?.pages ?? []) {
		page.destinations?.forEach((d, i) => {
			if (!d?.startsWith(prefix) || !page.destinations) return;
			page.destinations[i] = null;
			for (const row of page.cells ?? []) if (row) row[i] = null;
		});
	}
	return {
		routes:
			matrix.routes?.filter((r) => !r.destination.startsWith(prefix)) ?? [],
		layout,
	};
}
