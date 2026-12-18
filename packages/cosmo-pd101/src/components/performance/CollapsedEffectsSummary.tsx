import { useSynthStore } from "@/features/synth/synthStore";
import { FX_SLOT_INDICES } from "../panels/FxChain";
import FxIcon from "../panels/FxIcon";
import { getFxTypeLabel } from "../panels/fxTypeCategories";
import SimpleSectionHeader from "./SimpleSectionHeader";
export default function CollapsedEffectsSummary({
	onExpand,
	onSelect,
}: {
	onExpand: () => void;
	onSelect: (slot: number | null) => void;
}) {
	const slots = useSynthStore((s) => s.fxSlots);
	const count = slots.filter(
		(slot) => slot.type !== "empty" && slot.params.enabled !== false,
	).length;
	return (
		<div
			data-testid="simple-effects-summary"
			className="border-cz-border flex h-full flex-col border-l pl-1"
		>
			<SimpleSectionHeader>
				<button
					type="button"
					className="size-full text-[0.55rem]"
					aria-label="Expand Effects section"
					onClick={onExpand}
				>
					FX +
				</button>
			</SimpleSectionHeader>
			<div className="my-auto grid grid-cols-2 gap-1 px-1">
				{FX_SLOT_INDICES.map((index) => {
					const config = slots[index];
					const empty = config.type === "empty";
					const enabled = !empty && config.params.enabled !== false;
					return (
						<button
							key={index}
							type="button"
							className="bg-cz-inset hover:bg-cz-light-blue/20 flex h-10 items-center justify-center gap-1 rounded-sm font-mono text-xs"
							aria-label={
								empty
									? `Expand effects, slot ${index + 1} empty`
									: `Edit ${getFxTypeLabel(config.type)}, slot ${index + 1}`
							}
							onClick={() => onSelect(empty ? null : index)}
						>
							<span className="text-cz-cream/70">0{index + 1}</span>
							<span className={enabled ? "" : "opacity-40"}>
								{empty ? "—" : <FxIcon type={config.type} />}
							</span>
						</button>
					);
				})}
			</div>
			<span className="text-4xs text-center font-mono tracking-widest uppercase">
				{count} on
			</span>
		</div>
	);
}
