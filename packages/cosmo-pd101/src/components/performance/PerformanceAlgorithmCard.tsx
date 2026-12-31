import { useTranslation } from "react-i18next";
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
	const { t } = useTranslation("synth");
	const slotLabel = slot.slotId.toUpperCase();
	const editAriaLabel = t("simpleMode.algorithm.editAria", {
		line: lineIndex,
		slot: slotLabel,
	});
	const popoverTitle = t("simpleMode.algorithm.popoverTitle", {
		line: lineIndex,
		slot: slotLabel,
	});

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
				ariaLabel={editAriaLabel}
				popoverAriaLabel={editAriaLabel}
				popoverTitle={popoverTitle}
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
