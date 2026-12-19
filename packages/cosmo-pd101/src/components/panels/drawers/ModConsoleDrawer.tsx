import LfoModule from "../drawer-modules/LFOModule";
import ModEnveloppeModule from "../drawer-modules/ModEnveloppeModule";
import RandomModule from "../drawer-modules/RandomModule";
import ModMatrixPanel from "../modulation-matrix/ModMatrixPanel";

export default function ModConsoleDrawer() {
	return (
		<div
			data-testid="mod-console"
			className="grid h-full min-h-0 min-w-0 touch-pan-x grid-cols-[minmax(34rem,1.9fr)_minmax(16rem,1fr)] gap-2 overflow-x-auto"
		>
			<div className="[container-type:size] order-1 grid min-h-0 grid-cols-2 grid-rows-[minmax(0,1fr)_minmax(0,0.61fr)_minmax(0,0.45fr)] gap-1.5">
				<LfoModule id={1} color="#80adee" />
				<LfoModule id={2} color="#edc256" />
				<ModEnveloppeModule />
				<RandomModule />
			</div>

			<div className="order-2 min-h-0 min-w-[12rem]">
				<ModMatrixPanel />
			</div>
		</div>
	);
}
