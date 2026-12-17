import FxChain, { type FxSelection } from "../panels/FxChain";
import SimpleSectionHeader from "./SimpleSectionHeader";
export default function PerformanceEffectsPanel({
	onCollapse,
	...selection
}: FxSelection & { onCollapse: () => void }) {
	return (
		<div
			className="border-cz-border flex h-full min-w-0 flex-col border-l pl-2"
			data-testid="simple-effects-panel"
		>
			<SimpleSectionHeader>
				<button
					type="button"
					className="size-full text-[0.6rem] uppercase"
					onClick={onCollapse}
				>
					Effects −
				</button>
			</SimpleSectionHeader>
			<FxChain layout="simple" {...selection} />
		</div>
	);
}
