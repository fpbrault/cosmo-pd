import { memo } from "react";
import AlgoControlsGroup from "@/components/controls/algo/AlgoControlsGroup";
import AlgoIconGrid from "@/components/controls/algo/AlgoIconGrid";
import type { LineIndex } from "@/components/controls/algo/algoControlTypes";
import Card from "@/components/primitives/Card";
import type { AlgoSlotViewModel } from "./phaseLineTypes";

type AlgoSectionCardProps = {
	slot: AlgoSlotViewModel;
	lineIndex: LineIndex;
	color?: string;
};

function AlgoSectionCard({ slot, lineIndex, color }: AlgoSectionCardProps) {
	return (
		<Card
			variant="subtle"
			padding="none"
			className="flex min-h-0 flex-1 flex-col p-1"
		>
			<div className="flex justify-center">
				<AlgoIconGrid
					value={slot.value}
					onChange={slot.onChange}
					allowNone={slot.allowNone}
					color={color}
				/>
			</div>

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
				color={color}
			/>
		</Card>
	);
}

export default memo(AlgoSectionCard);
