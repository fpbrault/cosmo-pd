import LfoModule from "../drawer-modules/LFOModule";
import ModEnveloppeModule from "../drawer-modules/ModEnveloppeModule";
import RandomModule from "../drawer-modules/RandomModule";
import ModMatrixPanel from "../modulation-matrix/ModMatrixPanel";

export default function ModConsoleDrawer() {
	return (
		<div className="grid h-full min-h-0 min-w-0 touch-pan-x grid-cols-[minmax(38rem,1.8fr)_minmax(19rem,1fr)] gap-3 overflow-x-auto">
			<div className="order-1 grid min-h-[37rem] grid-cols-2 grid-rows-[2.5fr_1.4fr_1fr] gap-2">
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
