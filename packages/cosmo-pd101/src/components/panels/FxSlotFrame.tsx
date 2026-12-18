import { useSortable } from "@dnd-kit/sortable";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	MdArrowDropDown,
	MdDragIndicator,
	MdKeyboardArrowDown,
	MdPowerSettingsNew,
	MdTune,
} from "react-icons/md";
import { useSynthStore } from "@/features/synth/synthStore";
import PerformanceEffectSlot from "../performance/PerformanceEffectSlot";
import { FX_UI_META } from "./drawer-modules/fxSlotModuleConfig";
import type { FxLayout, FxSelection } from "./FxChain";
import FxIcon from "./FxIcon";
import FxTypeSelectorPopover from "./FxTypeSelectorPopover";
import { getFxTypeLabel } from "./fxTypeCategories";

const iconSurface =
	"relative grid size-7 place-items-center rounded group-hover/fx:bg-white/10 group-active/fx:bg-white/20 group-focus-visible/fx:ring-1 group-focus-visible/fx:ring-cz-cream";

export default function FxSlotFrame({
	slot,
	selected,
	onSelect,
	layout,
}: FxSelection & { slot: number; layout: FxLayout }) {
	const { t } = useTranslation("synth");
	const config = useSynthStore((s) => s.fxSlots[slot]);
	const setType = useSynthStore((s) => s.setFxSlotType);
	const setEnabled = useSynthStore((s) => s.setFxSlotEnabled);
	const [open, setOpen] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const empty = config.type === "empty";
	const {
		attributes,
		listeners,
		setNodeRef,
		setActivatorNodeRef,
		isDragging,
		isOver,
		active,
	} = useSortable({ id: slot, disabled: { draggable: empty } });
	const focus = layout === "focus";
	const enabled = config.type !== "empty" && config.params.enabled !== false;
	const label = getFxTypeLabel(config.type);
	const current = selected === slot;
	const edge =
		active && Number(active.id) < slot
			? focus
				? "bottom-0 inset-x-0 h-1"
				: "right-0 inset-y-0 w-1"
			: focus
				? "top-0 inset-x-0 h-1"
				: "left-0 inset-y-0 w-1";
	const color = FX_UI_META[config.type].color;
	const moveHandle = (
		<button
			ref={setActivatorNodeRef}
			{...attributes}
			{...listeners}
			type="button"
			aria-label={t("fxSlot.moveAria", { label })}
			className={`group/fx hover:text-cz-cream focus-visible:text-cz-cream active:text-cz-cream aria-pressed:text-cz-cream pointer-events-auto flex cursor-grab touch-none items-center justify-center text-[#93979e] focus-visible:outline-none active:cursor-grabbing ${focus ? "h-11 w-8 shrink-0" : "h-7 min-w-0 flex-1"}`}
		>
			<span className={iconSurface}>
				<MdDragIndicator className={focus ? "size-5" : "size-5 rotate-90"} />
			</span>
		</button>
	);
	return (
		<div
			ref={setNodeRef}
			data-fx-slot={slot}
			className={`relative flex min-h-0 min-w-0 items-center justify-center ${focus ? "bg-cz-surface gap-1 px-2" : "flex-col"} ${current && focus ? "border-cz-light-blue border-b-2 bg-white/5" : ""} ${isDragging ? "outline-cz-cream opacity-85 -outline-offset-4 outline-dashed" : isOver && active ? "ring-cz-light-blue bg-cz-light-blue/25 ring-2 ring-inset" : ""}`}
		>
			{isOver && active && !isDragging && (
				<span
					aria-hidden="true"
					className={`pointer-events-none absolute bg-cyan-200 ${edge}`}
				/>
			)}
			{!focus && config.type !== "empty" ? (
				<>
					{current && (
						<svg
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 size-full overflow-visible"
						>
							<rect width="100%" height="100%" fill={color} fillOpacity=".08" />
						</svg>
					)}
					<div className="pointer-events-none relative z-10 flex h-11 w-full shrink-0 justify-between">
						<button
							type="button"
							role="switch"
							aria-checked={enabled}
							aria-label={`${enabled ? "Bypass" : "Enable"} ${label}`}
							onClick={() => setEnabled(slot, !enabled)}
							className="group/fx text-cz-cream/40 pointer-events-auto flex h-9 min-w-0 flex-1 cursor-pointer justify-start pl-0.5 focus-visible:outline-none"
						>
							<span className={iconSurface}>
								<MdPowerSettingsNew
									className="size-5"
									color={enabled ? color : undefined}
								/>
							</span>
						</button>
						{moveHandle}
						<button
							type="button"
							aria-label={`Edit ${label}`}
							aria-expanded={current}
							onClick={() => onSelect(current ? null : slot)}
							className="group/fx pointer-events-auto flex h-9 min-w-0 flex-1 cursor-pointer justify-end pr-0.5 focus-visible:outline-none"
						>
							<span className={iconSurface}>
								{current && (
									<svg aria-hidden="true" className="absolute size-full">
										<rect width="100%" height="100%" rx="4" fill={color} />
									</svg>
								)}
								<MdTune
									className={`relative size-5 ${current ? "text-black" : "text-cz-cream/80"}`}
								/>
							</span>
						</button>
					</div>
					<div
						className={`pointer-events-none relative bottom-2.5 grid min-h-0 flex-1 place-content-center ${enabled ? "" : "opacity-55"}`}
					>
						{/* Keep the transparent SVG margins outside the knob hit area. */}
						<div
							className={
								active ? undefined : "[&_[data-knob-body]]:pointer-events-auto"
							}
						>
							<PerformanceEffectSlot config={config} slot={slot} />
						</div>
					</div>
					<button
						type="button"
						ref={trigger}
						aria-haspopup="dialog"
						aria-expanded={open}
						aria-label={t("fxSlot.changeTypeAria", { label })}
						onClick={() => setOpen(!open)}
						className="relative flex h-11 w-full shrink-0 items-center px-1.5"
					>
						<span className="text-cz-cream flex min-h-8 w-full items-center justify-between gap-0.5 rounded border border-white/10 bg-black/35 px-1 font-mono text-[0.6rem] leading-tight font-bold uppercase hover:border-white/30">
							<FxIcon type={config.type} />
							<span>{label}</span>
							<MdArrowDropDown className="size-4 shrink-0" />
						</span>
					</button>
				</>
			) : (
				<div className="relative flex w-full min-w-0 items-center justify-center">
					{focus && (
						<div className="relative mr-1 flex w-8 shrink-0 justify-center">
							<span
								className={`text-cz-cream/70 font-mono text-xs ${empty ? "" : "pointer-events-none absolute -top-2"}`}
							>
								0{slot + 1}
							</span>
							{!empty && moveHandle}
						</div>
					)}
					{!empty && (
						<>
							<button
								type="button"
								aria-label={`Edit ${label}`}
								aria-expanded={current}
								onClick={() => onSelect(slot)}
								className={`flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-1 text-left font-mono text-xs font-bold tracking-wider uppercase ${enabled ? "text-cz-cream" : "text-cz-cream/50"}`}
							>
								<span
									className={`flex items-center ${enabled ? "" : "opacity-40"}`}
								>
									<FxIcon type={config.type} />
								</span>
								<span className="truncate">{label}</span>
							</button>
							<button
								type="button"
								role="switch"
								aria-checked={enabled}
								aria-label={`${enabled ? "Bypass" : "Enable"} ${label}`}
								onClick={() => setEnabled(slot, !enabled)}
								className="btn btn-ghost btn-square text-cz-cream/45 size-11 min-h-0 shrink-0 p-0 aria-checked:text-cyan-300"
							>
								<MdPowerSettingsNew className="size-5" />
							</button>
						</>
					)}
					<button
						ref={trigger}
						type="button"
						aria-expanded={open}
						aria-haspopup="dialog"
						aria-label={
							empty
								? `Add effect in slot ${slot + 1}`
								: t("fxSlot.changeTypeAria", { label })
						}
						onClick={() => setOpen(!open)}
						className={
							empty && !focus
								? "text-cz-cream/80 focus-visible:ring-cz-cream grid size-14 cursor-pointer place-items-center rounded-full border border-dashed border-white/30 font-mono text-lg hover:border-white/60 hover:bg-white/10 focus-visible:ring-1 focus-visible:outline-none"
								: `btn btn-ghost text-cz-cream/80 min-h-0 p-0 ${empty ? "h-full min-h-8 flex-1 font-mono text-lg" : "size-11 shrink-0"}`
						}
					>
						{empty ? "+" : <MdKeyboardArrowDown className="size-5" />}
					</button>
				</div>
			)}
			<FxTypeSelectorPopover
				triggerRef={trigger}
				open={open}
				placement={focus ? "right-start" : "top-end"}
				currentType={config.type}
				showRemove={!empty}
				onClose={() => setOpen(false)}
				onSelect={(type) => {
					setOpen(false);
					if (type === config.type) return;
					setType(slot, type);
					if (type === "empty") {
						if (current) onSelect(null);
						return;
					}
					if (!empty && !enabled) setEnabled(slot, false);
					if (focus) onSelect(slot);
				}}
			/>
		</div>
	);
}
