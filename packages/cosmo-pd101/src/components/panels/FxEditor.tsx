import { MdClose } from "react-icons/md";
import { useSynthStore } from "@/features/synth/synthStore";
import FxSlotModuleRenderer from "./drawer-modules/FxSlotModuleRenderer";
import { FX_SLOT_MODULE_CONFIGS } from "./drawer-modules/fxSlotModuleConfig";
import FxIcon from "./FxIcon";
import { FxSlotContext } from "./FxSlotContext";
import FxTrace from "./FxTrace";

export default function FxEditor({
	slot,
	compact = false,
	onClose,
}: {
	slot: number;
	compact?: boolean;
	onClose?: () => void;
}) {
	const type = useSynthStore((s) => s.fxSlots[slot]?.type);
	const config = FX_SLOT_MODULE_CONFIGS[type];
	if (!config) return null;
	return (
		<section
			aria-label={`Edit ${config.title}`}
			data-testid="fx-editor"
			className={
				compact
					? "border-cz-cream/30 flex h-17 items-center gap-3 rounded-md border bg-[#071009]/95 px-3 shadow-lg"
					: "bg-cz-surface flex min-h-0 flex-col justify-between gap-2 overflow-auto p-4"
			}
		>
			<h3
				className={`text-cz-cream flex shrink-0 items-center gap-2 font-mono font-bold tracking-widest uppercase ${compact ? "text-xs" : "text-lg"}`}
			>
				<FxIcon type={type} />
				{!compact && `0${slot + 1} · `}
				{config.title}
			</h3>
			{(compact || type !== "eq8Band") && (
				<FxTrace slot={slot} compact={compact} />
			)}
			<FxSlotContext.Provider value={compact ? "compact" : "focus"}>
				<FxSlotModuleRenderer
					key={`${type}-${slot}`}
					config={config}
					slot={slot}
				/>
			</FxSlotContext.Provider>
			{compact && onClose ? (
				<button
					type="button"
					onClick={onClose}
					aria-label="Close FX editor"
					className="btn btn-ghost btn-xs text-cz-cream/80 hover:text-cz-cream ml-auto h-7 min-h-0 w-7 shrink-0 p-0"
				>
					<MdClose size={16} />
				</button>
			) : null}
		</section>
	);
}
