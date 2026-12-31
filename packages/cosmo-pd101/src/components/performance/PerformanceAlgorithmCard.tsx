import AlgoControlsGroup from "@/components/controls/algo/AlgoControlsGroup";
import AlgoIconGrid from "@/components/controls/algo/AlgoIconGrid";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";
import type { AlgoSlotViewModel } from "@/components/editor/phaseLineTypes";

export default function PerformanceAlgorithmCard({
	lineIndex,
	slot,
	color,
	onActivate,
	disabled,
}: {
	lineIndex: LineIndex;
	slot: AlgoSlotViewModel;
	color: string;
	onActivate: () => void;
	disabled: boolean;
}) {
	const slotLabel = slot.slotId.toUpperCase();

	return (
		<div
			className="relative aspect-square w-full"
			data-testid={`simple-algorithm-slot-${slot.slotId}`}
		>
			<span className="text-cz-cream/75 pointer-events-none absolute top-1 left-1 z-10 font-mono text-[0.5rem] font-bold uppercase">
				{lineIndex}
				{slot.slotId}
			</span>
			<AlgoIconGrid
				value={slot.value}
				disabled={disabled}
				allowNone={slot.allowNone}
				variant="compact"
				color={color}
				closeOnSelect={false}
				onChange={(value) => {
					onActivate();
					slot.onChange(value);
				}}
				ariaLabel={`Edit line ${lineIndex} algorithm ${slotLabel}`}
				popoverAriaLabel={`Edit line ${lineIndex} algorithm ${slotLabel}`}
				popoverTitle={`Line ${lineIndex} · Algo ${slotLabel}`}
				popoverFooter={
					!slot.controlsDisabled ? (
						<div className="flex min-w-[20rem] flex-col gap-1.5 px-1 pb-1">
							<AlgoControlsGroup
								slot={{
									algo: slot.value,
									controls: slot.controls,
									controlBindings: slot.controlBindings,
									lineIndex,
									algoControlSlotIndex: slot.algoControlSlotIndex,
									getAlgoControlValue: slot.getControlValue,
									setAlgoControlValue: slot.setControlValue,
									getActiveSelectOption: slot.getActiveSelectOption,
									applyOptionAssignments: slot.applyOptionAssignments,
								}}
								disabled={slot.controlsDisabled}
								variant="compact"
								controlSize={64}
								color={color}
							/>
						</div>
					) : null
				}
				onOpen={onActivate}
				className="size-full"
			/>
		</div>
	);
}
