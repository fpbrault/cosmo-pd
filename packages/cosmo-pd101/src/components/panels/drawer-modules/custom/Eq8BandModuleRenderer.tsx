import {
	getKnobControl,
	getModDestinationByParam,
} from "@/components/panels/drawer-modules/custom/utils";
import { useFxSlotModule } from "@/components/panels/drawer-modules/FxSlotModuleContext";
import FxSlotSlider from "@/components/panels/drawer-modules/FxSlotSlider";
import FxVerticalSliderGroup from "@/components/panels/drawer-modules/FxVerticalSliderGroup";
import ModuleFrame from "@/components/primitives/ModuleFrame";
import { useFxSlotContext } from "../../FxSlotContext";
import FxSlotKnob from "../FxSlotKnob";
import EqGraph from "./EqGraph";
import { EQ_BANDS } from "./eqBands";
export default function Eq8BandModuleRenderer() {
	const {
		config,
		slot,
		selectedPreset,
		presetOptions,
		enabled,
		handlePresetChange,
		params,
		setFxSlotParams,
		builtinPresetIds,
		handleSavePreset,
		handleDeletePreset,
	} = useFxSlotModule();
	const layout = useFxSlotContext();
	const modDestinationByParam = getModDestinationByParam(config.type);

	return (
		<ModuleFrame
			title={config.title}
			color={config.color}
			columns={8}
			expandEditor
			enabled={enabled}
			onToggleEnabled={() => setFxSlotParams(slot, { enabled: !enabled })}
			presetValue={selectedPreset}
			presetOptions={presetOptions}
			onPresetChange={handlePresetChange}
			builtinPresetIds={builtinPresetIds}
			onSavePreset={handleSavePreset}
			onDeletePreset={handleDeletePreset}
		>
			{layout === "focus" ? (
				<EqGraph />
			) : layout === "compact" ? (
				EQ_BANDS.map((band) => (
					<FxSlotKnob
						key={band.param}
						param={band.param}
						label={band.label}
						bipolar
					/>
				))
			) : (
				<div className="bg-cz-inset/25 col-span-full rounded-md px-2 pt-2 pb-1.5">
					<FxVerticalSliderGroup
						rulerTopOffset={17}
						rulerHeight={122}
						rulerLaneWidthClassName="w-1.5"
						rulerTickWidthMajor={8}
						rulerTickWidthMinor={4}
					>
						{EQ_BANDS.map((band) => {
							const control = getKnobControl(config, band.param);
							const sourceIndex = control?.sourceIndex ?? 0;
							const value =
								typeof params[band.param] === "number"
									? (params[band.param] as number)
									: 0;
							return (
								<div
									key={band.param}
									className="flex min-w-0 flex-col items-center"
								>
									<FxSlotSlider
										value={value}
										min={-12}
										max={12}
										step={0.1}
										onChange={(next) =>
											setFxSlotParams(slot, { [band.param]: next })
										}
										orientation="vertical"
										label={band.label}
										tooltip={band.label}
										color="#fbbf24"
										trackLength={122}
										trackThickness={14}
										modDestination={modDestinationByParam[band.param]}
										midiTargetKey={`fxSlot${slot + 1}Knob${sourceIndex + 1}`}
										midiLabel={`FX ${slot + 1} Knob ${sourceIndex + 1}`}
										centerDetent
										centerDetentThreshold={0.35}
										curveMode="fine"
										valueFormatter={(next) =>
											`${next >= 0 ? "+" : ""}${next.toFixed(1)} dB`
										}
									/>
								</div>
							);
						})}
					</FxVerticalSliderGroup>
				</div>
			)}
		</ModuleFrame>
	);
}
