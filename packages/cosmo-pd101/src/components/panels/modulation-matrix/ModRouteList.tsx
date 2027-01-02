import { useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	MOD_SOURCE_META,
	MOD_SOURCE_OPTIONS,
} from "@/components/controls/modulation/modRouteMeta";
import { useModMatrix } from "@/context/ModMatrixContext";
import { useFxTargets } from "@/features/synth/useFxTargets";
import type { ModRoute } from "@/lib/synth/bindings/synth";
import { routeKey } from "@/lib/synth/modMatrixModel";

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
	const { groups, destinationLabel } = useFxTargets();
	const { modMatrix, setModMatrix } = useModMatrix();
	const routes = modMatrix.routes ?? [];
	const [selected, select] = useState<string | null>(null);
	const [draft, setDraft] = useState<ModRoute | null>(null);
	const keys = routeKeys(routes);
	const index = selected ? keys.indexOf(selected) : -1;
	const current = draft ?? (index >= 0 ? routes[index] : undefined);
	function commit(next: ModRoute[]) {
		setModMatrix({ ...modMatrix, routes: next });
	}
	function change(patch: Partial<ModRoute>) {
		if (!current) return;
		const next = { ...current, ...patch };
		if (draft) setDraft(next);
		else {
			const updated = routes.map((r, i) => (i === index ? next : r));
			select(routeKeys(updated)[index]);
			commit(updated);
		}
	}
	const editorRef = useRef<HTMLDivElement>(null);
	const activeKey = draft ? "draft" : index >= 0 ? keys[index] : undefined;
	useLayoutEffect(() => {
		if (activeKey) editorRef.current?.scrollIntoView?.({ block: "nearest" });
	}, [activeKey]);

	function saveDraft() {
		if (!draft) return;
		const updated = [...routes, draft];
		select(routeKeys(updated)[routes.length]);
		commit(updated);
		setDraft(null);
	}
	const items = draft ? [...routes, draft] : routes;
	return (
		<div className="bg-cz-inset mt-2 min-h-0 flex-1 overflow-y-auto rounded-md font-mono text-xs">
			{items.map((route, i) => {
				const meta = MOD_SOURCE_META[route.source];
				const color =
					route.source === "lfo2" ? "text-amber-300" : meta.colorClass;
				const amount = (
					<strong className={route.enabled ? "" : "line-through opacity-60"}>
						{percent(route.amount)}
					</strong>
				);
				const row =
					"grid w-full grid-cols-[5.6rem_0.8rem_minmax(0,1fr)_auto] items-center gap-1 px-2 text-left font-bold min-h-9";
				if (i !== (draft ? routes.length : index)) {
					return (
						<button
							key={keys[i]}
							type="button"
							className={`${row} border-b border-white/10 hover:bg-white/10`}
							onClick={() => {
								select(keys[i]);
								setDraft(null);
							}}
						>
							<span className={color}>{meta.label}</span>
							<span aria-hidden="true">→</span>
							<span className="wrap-anywhere">
								{destinationLabel(route.destination)}
							</span>
							{amount}
						</button>
					);
				}
				const picker =
					"min-w-0 w-full cursor-pointer bg-transparent py-2 text-xs font-bold focus-visible:outline-cz-light-blue [&_option]:bg-cz-inset [&_optgroup]:bg-cz-inset";
				return (
					<div
						ref={editorRef}
						key="editor"
						className="bg-cz-surface border-cz-light-blue/40 border-b"
					>
						<div className={`${row} bg-cz-light-blue/25`}>
							<select
								className={`${picker} ${color}`}
								aria-label={t("modMatrix.sourceHeading")}
								value={route.source}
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
							<span aria-hidden="true">→</span>
							<select
								className={picker}
								title={destinationLabel(route.destination)}
								aria-label={t("modMatrix.destinationHeading")}
								value={route.destination}
								onChange={(e) =>
									change({
										destination: e.target.value as ModRoute["destination"],
									})
								}
							>
								{route.destination.startsWith("fx0.") && (
									<option disabled value={route.destination}>
										{destinationLabel(route.destination)}
									</option>
								)}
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
							{amount}
						</div>
						<div className="flex items-center gap-3 px-2 py-1">
							<label className="flex min-w-0 flex-1 flex-col pt-1 text-[0.6rem] font-bold tracking-widest uppercase">
								{t("modMatrix.depthLabel")}
								<input
									type="range"
									className="mod-depth-slider h-7 w-full cursor-ew-resize appearance-none bg-transparent"
									min={-100}
									max={100}
									value={Math.round((route.amount ?? 0) * 100)}
									aria-label={t("modMatrix.depthPercentAria")}
									onChange={(e) =>
										change({ amount: e.target.valueAsNumber / 100 })
									}
								/>
							</label>
							{draft && (
								<button
									type="button"
									className="btn btn-xs btn-primary"
									onClick={saveDraft}
								>
									{t("modMatrix.addRoute")}
								</button>
							)}
							<button
								type="button"
								className="btn btn-ghost btn-sm px-1 font-mono text-[0.62rem] text-red-300 uppercase"
								aria-label={t(
									draft ? "modMatrix.closeInspector" : "modMatrix.removeRoute",
								)}
								onClick={() => {
									if (draft) {
										setDraft(null);
										return;
									}
									select(null);
									commit(routes.filter((_, j) => j !== index));
								}}
							>
								{t(draft ? "modMatrix.cancel" : "modMatrix.remove")}
							</button>
						</div>
					</div>
				);
			})}
			{!items.length && (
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
	);
}
