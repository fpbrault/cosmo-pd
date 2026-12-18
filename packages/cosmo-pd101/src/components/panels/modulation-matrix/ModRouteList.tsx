import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
	MOD_SOURCE_META,
	MOD_SOURCE_OPTIONS,
} from "@/components/controls/modulation/modRouteMeta";
import { useModMatrix } from "@/context/ModMatrixContext";
import type { ModRoute } from "@/lib/synth/bindings/synth";
import { routeKey } from "@/lib/synth/modMatrixModel";
import {
	getModDestinationGroups,
	getModDestinationLabel,
} from "@/lib/synth/modTargets";

// Matrix pages can contain repeated pairs and reorder routes after edits.
function routeKeys(routes: ModRoute[]) {
	const seen = new Map<string, number>();
	return routes.map(({ source, destination }) => {
		const pair = routeKey(source, destination);
		const occurrence = seen.get(pair) ?? 0;
		seen.set(pair, occurrence + 1);
		return `${pair}:${occurrence}`;
	});
}
const groups = getModDestinationGroups();
const initial: ModRoute = {
	source: "lfo1",
	destination: "volume",
	amount: 0.25,
	enabled: true,
};
function percent(amount: ModRoute["amount"]) {
	const n = Math.round((amount ?? 0) * 100);
	return `${n > 0 ? "+" : ""}${n}%`;
}
export default function ModRouteList() {
	const { t } = useTranslation("synth");
	const { modMatrix, setModMatrix } = useModMatrix();
	const routes = modMatrix.routes ?? [];
	const [selected, select] = useState("");
	const [draft, setDraft] = useState<ModRoute | null>(null);
	const keys = routeKeys(routes);
	const index = Math.max(0, keys.indexOf(selected));
	const current = draft ?? routes[index];
	function commit(next: ModRoute[]) {
		setModMatrix({ ...modMatrix, routes: next });
	}
	function change(patch: Partial<ModRoute>) {
		const next = { ...current, ...patch };
		if (draft) setDraft(next);
		else {
			const updated = routes.map((r, i) => (i === index ? next : r));
			select(routeKeys(updated)[index]);
			commit(updated);
		}
	}
	return (
		<div className="flex min-h-0 flex-1 flex-col gap-2 pt-2 font-mono text-xs">
			<div className="bg-cz-inset flex-1 overflow-y-auto rounded-md">
				{routes.map((route, i) => {
					const meta = MOD_SOURCE_META[route.source];
					return (
						<button
							type="button"
							key={keys[i]}
							aria-pressed={!draft && i === index}
							onClick={() => {
								select(keys[i]);
								setDraft(null);
							}}
							className="aria-pressed:bg-cz-light-blue/25 grid min-h-9 w-full grid-cols-[5rem_1rem_1fr_auto] items-center gap-1 border-b border-white/10 px-2 text-left font-bold hover:bg-white/10"
						>
							<span
								className={
									route.source === "lfo2" ? "text-amber-300" : meta.colorClass
								}
							>
								{meta.label}
							</span>
							<span aria-hidden="true">→</span>
							<span className="wrap-anywhere">
								{getModDestinationLabel(route.destination)}
							</span>
							<span className={route.enabled ? "" : "line-through opacity-60"}>
								{percent(route.amount)}
							</span>
						</button>
					);
				})}
				{!routes.length && (
					<p className="text-cz-cream/75 p-4 text-center">
						{t("modMatrix.emptyRoutes")}
					</p>
				)}
				{!draft && (
					<button
						type="button"
						className="btn btn-sm btn-ghost text-cz-light-blue w-full"
						onClick={() => setDraft(initial)}
					>
						+ {t("modMatrix.addRoute")}
					</button>
				)}
			</div>
			{current && (
				<div className="bg-cz-inset flex flex-col gap-2 rounded-md p-2">
					<div className="flex items-center gap-1">
						<select
							className="select select-xs min-w-0 flex-1"
							aria-label={t("modMatrix.sourceHeading")}
							value={current.source}
							onChange={(e) =>
								change({ source: e.target.value as ModRoute["source"] })
							}
						>
							{MOD_SOURCE_OPTIONS.map((o) => (
								<option key={o.value} value={o.value}>
									{o.label}
								</option>
							))}
						</select>
						→
						<select
							className="select select-xs min-w-0 flex-1"
							aria-label={t("modMatrix.destinationHeading")}
							value={current.destination}
							onChange={(e) =>
								change({
									destination: e.target.value as ModRoute["destination"],
								})
							}
						>
							{groups.map((g) => (
								<optgroup key={g.label} label={g.label}>
									{g.destinations.map((o) => (
										<option key={o.value} value={o.value}>
											{o.label}
										</option>
									))}
								</optgroup>
							))}
						</select>
						<button
							type="button"
							className="btn btn-xs btn-square"
							aria-label={t(
								draft ? "modMatrix.closeInspector" : "modMatrix.removeRoute",
							)}
							onClick={() =>
								draft
									? setDraft(null)
									: commit(routes.filter((_, i) => i !== index))
							}
						>
							×
						</button>
					</div>
					<div className="flex items-center justify-between">
						<label className="flex items-center gap-1">
							<input
								type="checkbox"
								checked={current.enabled}
								onChange={(e) => change({ enabled: e.target.checked })}
							/>
							{t("modMatrix.enabled")}
						</label>
						{draft && (
							<button
								type="button"
								className="btn btn-xs btn-primary"
								onClick={() => {
									commit([...routes, draft]);
									select(routeKeys([...routes, draft])[routes.length]);
									setDraft(null);
								}}
							>
								{t("modMatrix.addRoute")}
							</button>
						)}
						<strong className="text-cz-light-blue">
							{percent(current.amount)}
						</strong>
					</div>
					<input
						className="accent-cz-light-blue w-full"
						type="range"
						min={-100}
						max={100}
						value={Math.round((current.amount ?? 0) * 100)}
						aria-label={t("modMatrix.depthPercentAria")}
						onChange={(e) => change({ amount: e.target.valueAsNumber / 100 })}
					/>
				</div>
			)}
		</div>
	);
}
