import { memo } from "react";
import PhaseLinesSection from "@/components/editor/PhaseLinesSection";

import SynthRendererDrawer from "./SynthRendererDrawer";
import SynthRendererTopBar from "./SynthRendererTopBar";

export default memo(function SynthRendererMainPanel() {
	return (
		<main className="@container/phase flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-2xl [container-type:size]">
			<SynthRendererTopBar />
			<div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
				<PhaseLinesSection className="main-panel-fill absolute inset-0" />
				<SynthRendererDrawer />
			</div>
		</main>
	);
});
