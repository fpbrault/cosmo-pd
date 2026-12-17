import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdArrowDropDown, MdPowerSettingsNew, MdTune } from "react-icons/md";
import ControlKnob from "@/components/controls/ControlKnob";
import {
	FX_SLOT_MODULE_CONFIGS,
	FX_UI_META,
} from "@/components/panels/drawer-modules/fxSlotModuleConfig";
import { getFxTypeLabel } from "@/components/panels/fxTypeCategories";
import { useSynthStore } from "@/features/synth/synthStore";
import {
	FX_DEFINITIONS_V1,
	type FxControlV1,
	type FxSlotConfig,
	type FxSlotType,
	type ModDestination,
} from "@/lib/synth/bindings/synth";
import FxIcon from "../panels/FxIcon";
import FxTypeSelectorPopover from "../panels/FxTypeSelectorPopover";
import PerformanceEffectEditor from "./PerformanceEffectEditor";
import PerformanceEffectSlotShell from "./PerformanceEffectSlotShell";
import PerformanceEmptyEffectSlot from "./PerformanceEmptyEffectSlot";

const iconSurface =
	"relative grid size-7 place-items-center rounded group-hover/fx:bg-white/10 group-active/fx:bg-white/20 group-focus-visible/fx:ring-1 group-focus-visible/fx:ring-cz-cream";

function getQuickControl(type: FxSlotType): FxControlV1 | null {
	const definition = FX_DEFINITIONS_V1.find((entry) => entry.slotType === type);
	if (!definition) return null;
	const preferredId =
		type === "vibrato" ? "depth" : type === "phaseMod" ? "intPmAmount" : "mix";
	return (
		definition.controls.find((control) => control.id === preferredId) ?? null
	);
}

export default function PerformanceEffectSlot({ slot }: { slot: number }) {
	const { t } = useTranslation("synth");
	const config = useSynthStore((state) => state.fxSlots[slot]) as
		| FxSlotConfig
		| undefined;
	const setFxSlotType = useSynthStore((state) => state.setFxSlotType);
	const setFxSlotEnabled = useSynthStore((state) => state.setFxSlotEnabled);
	const setFxSlotParams = useSynthStore((state) => state.setFxSlotParams);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const settingsRef = useRef<HTMLButtonElement>(null);
	const [pickerOpen, setPickerOpen] = useState(false);
	const [settingsOpen, setSettingsOpen] = useState(false);

	if (!config || config.type === "empty") {
		return (
			<PerformanceEmptyEffectSlot
				slot={slot}
				open={pickerOpen}
				triggerRef={triggerRef}
				onOpen={() => setPickerOpen(true)}
				onClose={() => setPickerOpen(false)}
				onSelect={(type) => {
					if (type !== "empty") setFxSlotType(slot, type);
					setPickerOpen(false);
				}}
			/>
		);
	}

	const params = config.params as Record<string, unknown>;
	const color = FX_UI_META[config.type].color;
	const enabled = params.enabled !== false;
	const effectLabel = getFxTypeLabel(config.type);
	const moduleConfig = FX_SLOT_MODULE_CONFIGS[config.type];
	const quickControl = getQuickControl(config.type);
	const quickValue = quickControl
		? Number(
				params[quickControl.id] ??
					quickControl.defaultF32 ??
					quickControl.min ??
					0,
			)
		: 0;
	return (
		<PerformanceEffectSlotShell>
			{settingsOpen && (
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 size-full overflow-visible"
				>
					<rect width="100%" height="100%" fill={color} fillOpacity=".08" />
				</svg>
			)}
			<div className="relative z-10 flex h-11 w-full shrink-0 justify-between">
				<button
					type="button"
					role="switch"
					aria-checked={enabled}
					aria-label={`${enabled ? "Bypass" : "Enable"} ${effectLabel}`}
					onClick={() => setFxSlotEnabled(slot, !enabled)}
					className="group/fx text-cz-cream/40 flex size-11 cursor-pointer justify-start pl-0.5 focus-visible:outline-none"
				>
					<span className={iconSurface}>
						<MdPowerSettingsNew
							className="size-5"
							color={enabled ? color : undefined}
						/>
					</span>
				</button>
				<button
					ref={settingsRef}
					type="button"
					aria-label={`Edit ${effectLabel}`}
					aria-haspopup="dialog"
					aria-expanded={settingsOpen}
					onClick={() => setSettingsOpen((current) => !current)}
					className="group/fx flex size-11 cursor-pointer justify-end pr-0.5 focus-visible:outline-none"
				>
					<span className={iconSurface}>
						{settingsOpen && (
							<svg aria-hidden="true" className="absolute size-full">
								<rect width="100%" height="100%" rx="4" fill={color} />
							</svg>
						)}
						<MdTune
							className={`relative size-5 ${settingsOpen ? "text-black" : "text-cz-cream/80"}`}
						/>
					</span>
				</button>
			</div>
			<div
				className={`relative bottom-2.5 grid min-h-0 flex-1 place-content-center ${enabled ? "" : "opacity-55"}`}
			>
				{quickControl ? (
					<ControlKnob
						label={`${slot + 1} · ${effectLabel}`}
						value={Number.isFinite(quickValue) ? quickValue : 0}
						onChange={(value) =>
							setFxSlotParams(slot, { [quickControl.id]: value })
						}
						min={quickControl.min ?? 0}
						max={quickControl.max ?? 1}
						defaultValue={quickControl.defaultF32 ?? undefined}
						size={96}
						labelClassName="hidden"
						color={color}
						modDestination={
							(quickControl.modDestinationKey ?? undefined) as
								| ModDestination
								| undefined
						}
						valueVisibility="hover"
						valueFormatter={(value) =>
							`${Math.round(((value - (quickControl.min ?? 0)) / Math.max(0.0001, (quickControl.max ?? 1) - (quickControl.min ?? 0))) * 100)}%`
						}
					/>
				) : (
					<span className="text-cz-cream/50">—</span>
				)}
			</div>
			<button
				type="button"
				ref={triggerRef}
				aria-haspopup="dialog"
				aria-expanded={pickerOpen}
				aria-label={t("fxSlot.changeTypeAria", { label: effectLabel })}
				onClick={() => setPickerOpen((open) => !open)}
				className="relative flex h-11 w-full shrink-0 items-center px-1.5"
			>
				<span className="text-cz-cream flex min-h-8 w-full items-center justify-between gap-0.5 rounded border border-white/10 bg-black/35 px-1 font-mono text-[0.6rem] leading-tight font-bold uppercase hover:border-white/30">
					<FxIcon type={config.type} />
					<span>{effectLabel}</span>
					<MdArrowDropDown className="size-4 shrink-0" />
				</span>
			</button>
			<FxTypeSelectorPopover
				open={pickerOpen}
				triggerRef={triggerRef}
				placement="top-end"
				currentType={config.type}
				showRemove
				onClose={() => setPickerOpen(false)}
				onSelect={(type) => {
					setPickerOpen(false);
					if (type === config.type) return;
					setSettingsOpen(false);
					setFxSlotType(slot, type);
					if (type !== "empty" && !enabled) setFxSlotEnabled(slot, false);
				}}
			/>
			<PerformanceEffectEditor
				open={settingsOpen}
				triggerRef={settingsRef}
				effectLabel={effectLabel}
				moduleConfig={moduleConfig}
				slot={slot}
				onClose={() => setSettingsOpen(false)}
				onRemove={() => {
					setFxSlotType(slot, "empty");
					setSettingsOpen(false);
				}}
			/>
		</PerformanceEffectSlotShell>
	);
}
