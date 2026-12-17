import { memo } from "react";

import LineSelectControl from "@/components/controls/LineSelectControl";
import MasterVolumeControl from "@/components/controls/MasterVolumeControl";
import ModModeControl from "@/components/controls/ModModeControl";
import VoiceModeControl from "@/components/controls/VoiceModeControl";

export default memo(function SynthRendererTopBar() {
	return (
		<div className="border-cz-border bg-cz-body relative flex shrink-0 items-center overflow-hidden rounded-md border px-3 shadow-inner">
			<MasterVolumeControl />

			<div className="ml-auto flex shrink-0 items-end gap-1">
				<div className="divider divider-horizontal mx-0 px-0 py-2"></div>
				<VoiceModeControl />
				<div className="divider divider-horizontal mx-0 px-0 py-2"></div>
				<LineSelectControl />
				<div className="divider divider-horizontal mx-0 px-0 py-2"></div>
				<ModModeControl />
			</div>
		</div>
	);
});
