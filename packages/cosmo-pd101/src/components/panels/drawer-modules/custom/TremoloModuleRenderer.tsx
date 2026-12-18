import {
	asNumber,
	getButtonGroupControl,
} from "@/components/panels/drawer-modules/custom/utils";
import FxSlotKnob from "@/components/panels/drawer-modules/FxSlotKnob";
import { useFxSlotModule } from "@/components/panels/drawer-modules/FxSlotModuleContext";
import ModuleFrame from "@/components/primitives/ModuleFrame";
import FxSelector from "../FxSelector";

export default function TremoloModuleRenderer() {
	const {
		config,
		slot,
		selectedPreset,
		presetOptions,
		setFxSlotParams,
		params,
		enabled,
		handlePresetChange,
		builtinPresetIds,
		handleSavePreset,
		handleDeletePreset,
	} = useFxSlotModule();
	const waveformControl = getButtonGroupControl(config, "waveform");
	const waveformValue = asNumber(params.waveform, 0);

	return (
		<ModuleFrame
			title={config.title}
			color={config.color}
			columns={3}
			enabled={enabled}
			onToggleEnabled={() => setFxSlotParams(slot, { enabled: !enabled })}
			presetValue={selectedPreset}
			presetOptions={presetOptions}
			onPresetChange={handlePresetChange}
			builtinPresetIds={builtinPresetIds}
			onSavePreset={handleSavePreset}
			onDeletePreset={handleDeletePreset}
		>
			<div className="col-span-3">
				{waveformControl && (
					<FxSelector ctrl={waveformControl} value={waveformValue} />
				)}
			</div>
			<FxSlotKnob param="rate" metaParamKey="tremoloRate" sync />
			<FxSlotKnob param="depth" metaParamKey="tremoloDepth" />
			<FxSlotKnob param="mix" metaParamKey="tremoloMix" />
		</ModuleFrame>
	);
}
