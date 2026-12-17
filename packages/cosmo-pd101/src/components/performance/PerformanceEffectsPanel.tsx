import PerformanceEffectSlot from "./PerformanceEffectSlot";
import SimpleSectionHeader from "./SimpleSectionHeader";

export default function PerformanceEffectsPanel() {
	return (
		<div
			className="border-cz-border flex h-full min-w-0 flex-1 flex-col border-l pl-2"
			data-testid="simple-effects-panel"
		>
			<SimpleSectionHeader className="text-[0.6rem]">
				Effects
			</SimpleSectionHeader>
			<div
				className="divide-cz-border mt-1 flex min-h-0 flex-1 divide-x"
				data-testid="performance-fx-slots"
			>
				{[0, 1, 2, 3, 4, 5].map((slot) => (
					<PerformanceEffectSlot key={slot} slot={slot} />
				))}
			</div>
		</div>
	);
}
