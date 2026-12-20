import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
	FX_DEFINITIONS_V1,
	type ModDestination,
} from "@/lib/synth/bindings/synth";
import {
	defaultFxIds,
	fxControl,
	fxTarget,
	singleton,
} from "@/lib/synth/fxRouting";
import {
	getModDestinationGroups,
	getModDestinationLabel,
} from "@/lib/synth/modTargets";
import { useSynthStore } from "./synthStore";

export function useFxInstanceId(slot: number) {
	return useSynthStore((s) => s.fxInstanceIds?.[slot] ?? slot + 1);
}

export function useFxTargets() {
	const slots = useSynthStore((s) => s.fxSlots);
	const ids = useSynthStore((s) => s.fxInstanceIds) ?? defaultFxIds;
	const { t } = useTranslation("synth");
	return useMemo(() => {
		const labels = new Map<ModDestination, string>();
		const groups = getModDestinationGroups().flatMap((group) => {
			if (group.label !== "FX") return [group];
			return (slots ?? []).flatMap((slot, i) => {
				if (
					slot.type === "empty" ||
					(singleton(slot.type) &&
						slots.findIndex((s) => s.type === slot.type) !== i)
				)
					return [];
				const def = FX_DEFINITIONS_V1.find((d) => d.slotType === slot.type);
				if (!def) return [];
				const prefix = `${String(i + 1).padStart(2, "0")} ${def.name}`;
				const label = slot.params.enabled
					? prefix
					: `${prefix} · ${t("fxSlot.bypassed")}`;
				const destinations = def.controls.flatMap((c) => {
					if (!c.modDestinationKey) return [];
					const value = fxTarget(ids[i], c.modDestinationKey as ModDestination);
					const text = `${prefix} · ${c.label}`;
					labels.set(value, text);
					return [{ value, label: text }];
				});
				return destinations.length ? [{ label, destinations }] : [];
			});
		});
		function destinationLabel(d: ModDestination | null) {
			if (!d) return t("fxSlot.unassigned");
			if (fxControl(d) === d) return getModDestinationLabel(d);
			return (
				labels.get(d) ??
				t("fxSlot.missing", { control: getModDestinationLabel(d) })
			);
		}
		return { groups, destinationLabel };
	}, [slots, ids, t]);
}
