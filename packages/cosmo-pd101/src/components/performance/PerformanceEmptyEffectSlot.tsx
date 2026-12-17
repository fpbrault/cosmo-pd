import type { MutableRefObject } from "react";
import FxTypeSelectorPopover from "@/components/panels/FxTypeSelectorPopover";
import type { FxSlotType } from "@/lib/synth/bindings/synth";
import PerformanceEffectSlotShell from "./PerformanceEffectSlotShell";

type PerformanceEmptyEffectSlotProps = {
	slot: number;
	open: boolean;
	triggerRef: MutableRefObject<HTMLButtonElement | null>;
	onOpen: () => void;
	onClose: () => void;
	onSelect: (type: FxSlotType) => void;
};

export default function PerformanceEmptyEffectSlot({
	slot,
	open,
	triggerRef,
	onOpen,
	onClose,
	onSelect,
}: PerformanceEmptyEffectSlotProps) {
	return (
		<PerformanceEffectSlotShell>
			<button
				ref={(element) => {
					triggerRef.current = element;
				}}
				type="button"
				aria-label={`Add effect in slot ${slot + 1}`}
				className="btn btn-ghost btn-sm border-cz-cream/20 text-cz-cream/55 hover:border-cz-light-blue/70 hover:text-cz-light-blue size-[4rem] min-h-0 rounded-full border-2 border-dashed text-xl"
				onClick={onOpen}
			>
				+
			</button>
			<FxTypeSelectorPopover
				open={open}
				triggerRef={triggerRef}
				currentType="empty"
				showRemove={false}
				onSelect={onSelect}
				onClose={onClose}
			/>
		</PerformanceEffectSlotShell>
	);
}
