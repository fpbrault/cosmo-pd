import CzSelector, { type WaveShape } from "./CzSelector";
import {
	getFxControlLabel,
	getFxControlOptionLabel,
	getFxControlOptionTooltip,
} from "./custom/utils";
import { useFxSlotModule } from "./FxSlotModuleContext";
import type { ButtonGroupControlDef } from "./fxSlotModuleConfig";

// FX waveform IDs are local to each effect, independent of translated labels.
const waveforms: Record<string, Partial<Record<number, WaveShape>>> = {
	vibrato: { 1: "triangle", 2: "saw", 3: "invertedSaw", 4: "square" },
	tremolo: { 0: "sine", 1: "triangle", 2: "square" },
};

export default function FxSelector({
	ctrl,
	value,
}: {
	ctrl: ButtonGroupControlDef;
	value: unknown;
}) {
	const { config, slot, setFxSlotParams } = useFxSlotModule();
	const { type } = config;
	const { param } = ctrl;
	return (
		<CzSelector
			label={getFxControlLabel(type, param)}
			value={value}
			options={ctrl.options.map(({ value }) => ({
				value,
				label: getFxControlOptionLabel(type, param, value),
				tooltip: getFxControlOptionTooltip(type, param, value),
				shape: param === "waveform" ? waveforms[type]?.[value] : undefined,
			}))}
			onChange={(next) => setFxSlotParams(slot, { [param]: next })}
		/>
	);
}
