import CzSelector, { type SelectorIcon } from "./CzSelector";
import {
	getFxControlLabel,
	getFxControlOptionLabel,
	getFxControlOptionTooltip,
} from "./custom/utils";
import { useFxSlotModule } from "./FxSlotModuleContext";
import type { ButtonGroupControlDef } from "./fxSlotModuleConfig";

// Option IDs are local to each effect, independent of translated labels.
const icons: Record<string, Partial<Record<number, SelectorIcon>>> = {
	"vibrato.waveform": {
		1: "triangle",
		2: "saw",
		3: "invertedSaw",
		4: "square",
	},
	"multimodeFilter.mode": { 0: "lowPass", 1: "highPass", 2: "bandPass" },
	"tremolo.waveform": { 0: "sine", 1: "triangle", 2: "square" },
};

export default function FxSelector({
	ctrl,
	value,
}: {
	ctrl: ButtonGroupControlDef;
	value: unknown;
}) {
	const { config, slot, params, setFxSlotParams } = useFxSlotModule();
	const { type } = config;
	const { param } = ctrl;
	const isSlope = type === "multimodeFilter" && param === "poles";
	return (
		<CzSelector
			label={getFxControlLabel(type, param)}
			value={isSlope ? Number(params.fourPole ?? false) : value}
			options={ctrl.options.map(({ value }) => ({
				value,
				label: getFxControlOptionLabel(type, param, value),
				tooltip: getFxControlOptionTooltip(type, param, value),
				preserveCase: isSlope,
				shape: icons[`${type}.${param}`]?.[value],
			}))}
			onChange={(next) =>
				setFxSlotParams(
					slot,
					isSlope ? { fourPole: next === 1 } : { [param]: next },
				)
			}
		/>
	);
}
