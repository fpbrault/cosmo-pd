import { useState } from "react";
import { useSynthStore } from "@/features/synth/synthStore";
import SimpleSectionHeader from "../../performance/SimpleSectionHeader";
import FxChain from "../FxChain";
import FxEditor from "../FxEditor";
export default function FxConsoleDrawer() {
	const [selected, setSelected] = useState<number | null>(null);
	const first = useSynthStore((s) =>
		s.fxSlots.findIndex((slot) => slot.type !== "empty"),
	);
	const valid = useSynthStore(
		(s) => selected !== null && s.fxSlots[selected]?.type !== "empty",
	);
	const slot = valid ? selected : first < 0 ? null : first;
	return (
		<div className="flex h-full min-h-0 flex-col gap-1">
			<SimpleSectionHeader>Effects</SimpleSectionHeader>
			<div className="grid min-h-0 flex-1 grid-cols-[16rem_minmax(0,1fr)] gap-1">
				<FxChain selected={slot} onSelect={setSelected} layout="focus" />
				{slot === null ? (
					<div className="text-cz-cream/60 grid place-items-center font-mono text-xs tracking-widest uppercase">
						+ Add effect
					</div>
				) : (
					<FxEditor slot={slot} />
				)}
			</div>
		</div>
	);
}
