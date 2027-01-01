import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { MdPowerSettingsNew } from "react-icons/md";
import Button from "@/components/controls/Button";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import {
	useFxEditorHeaderSlot,
	useFxSlotContext,
} from "@/components/panels/FxSlotContext";
import PresetPopover from "@/components/primitives/PresetPopover";

// --- UTILS ---
function contrastColor(hex: string): "black" | "white" {
	const r = parseInt(hex.slice(1, 3), 16) / 255;
	const g = parseInt(hex.slice(3, 5), 16) / 255;
	const b = parseInt(hex.slice(5, 7), 16) / 255;
	const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
	return luminance > 0.55 ? "black" : "white";
}

// --- TYPES ---
import type { PresetOption } from "@/components/primitives/PresetPopover";

// --- HEADER COMPONENT ---
type ModuleHeaderProps = {
	title: string;
	color: string;
	textColor: "black" | "white";
	meta?: string;
	headerAction?: React.ReactNode;
	enabled: boolean;
	hideToggle?: boolean;
	onToggleEnabled?: () => void;
};

function ModuleHeader({
	title,
	color,
	textColor,
	headerAction,
	enabled,
	hideToggle = false,
	onToggleEnabled,
}: ModuleHeaderProps) {
	const { t } = useTranslation("synth");

	const resolvedHeaderAction = headerAction;
	const powerTooltip = t(
		enabled ? "tooltips.module.disable" : "tooltips.module.enable",
		{ title },
	);
	const powerHoverHandlers = useHoverInfoHandlers(powerTooltip);

	return (
		<div
			data-header
			style={{ backgroundColor: color, color: textColor }}
			className="relative flex w-full items-center gap-1 px-1.5 pb-1"
		>
			{!hideToggle && (
				<Button
					type="button"
					onClick={onToggleEnabled}
					disabled={!onToggleEnabled}
					aria-label={powerTooltip}
					title={powerTooltip}
					data-hover-info={powerTooltip}
					{...powerHoverHandlers}
					className={`btn btn-circle btn-neutral size-6 p-0 ${enabled ? "text-cyan-300" : ""}`}
				>
					<MdPowerSettingsNew />
				</Button>
			)}

			<div className="pointer-events-none absolute inset-0 flex items-center justify-center">
				<span className="pointer-events-none font-mono text-xs font-bold tracking-[0.28em] uppercase">
					{title}
				</span>
			</div>

			<span className="inline-block h-4 w-4 shrink-0" />

			<div className="relative z-20 flex shrink-0 items-center">
				{resolvedHeaderAction}
			</div>
		</div>
	);
}

// --- MAIN FRAME COMPONENT ---
type ModuleFrameProps = {
	modulation?: "lfo1" | "lfo2" | "env" | "random";
	title: string;
	color: string;
	headerAction?: React.ReactNode;
	presetValue?: string;
	presetOptions?: PresetOption[];
	onPresetChange?: (value: string) => void;
	presetDisabled?: boolean;
	builtinPresetIds?: Set<string>;
	onSavePreset?: (name: string) => void;
	onDeletePreset?: (presetId: string) => void;
	enabled: boolean;
	hideToggle?: boolean;
	onToggleEnabled?: () => void;
	className?: string;
	columns?: number;
	expandEditor?: boolean;
	children: React.ReactNode;
};

const MODULE_GRID_COLUMN_CLASS: Record<number, string> = {
	1: "grid-cols-1",
	2: "grid-cols-2",
	3: "grid-cols-3",
	4: "grid-cols-4",
	5: "grid-cols-5",
	6: "grid-cols-6",
	7: "grid-cols-7",
	8: "grid-cols-8",
};

export default function ModuleFrame({
	modulation,
	title,
	color,
	headerAction,
	presetValue,
	presetOptions,
	onPresetChange,
	presetDisabled = false,
	builtinPresetIds,
	onSavePreset,
	onDeletePreset,
	enabled,
	hideToggle = false,
	onToggleEnabled,
	className = "",
	columns = 4,
	expandEditor = false,
	children,
}: ModuleFrameProps) {
	const dimmed = !enabled;
	const textColor = contrastColor(color);
	const showPresetFooter =
		presetOptions !== undefined && onPresetChange !== undefined;

	const safeColumns = Math.min(Math.max(columns, 1), 8);
	const columnClass = MODULE_GRID_COLUMN_CLASS[safeColumns] ?? "grid-cols-4";

	const layout = useFxSlotContext();
	const headerPresetSlot = useFxEditorHeaderSlot();
	const preset = showPresetFooter ? (
		<PresetPopover
			title={`${title} Presets`}
			value={presetValue ?? ""}
			options={presetOptions}
			onChange={onPresetChange}
			accentColor={color}
			disabled={presetDisabled || presetOptions.length === 0}
			builtinPresetIds={builtinPresetIds}
			onSavePreset={onSavePreset}
			onDeletePreset={onDeletePreset}
			size={layout === "inline-split" ? "md" : "sm"}
		/>
	) : null;
	if (modulation) {
		const accent = {
			lfo1: "text-[#80adee]",
			lfo2: "text-[#edc256]",
			env: "text-[#ed80ae]",
			random: "text-[#ef9455]",
		}[modulation];
		const isLfo = modulation === "lfo1" || modulation === "lfo2";
		const grid = isLfo
			? "grid-cols-4"
			: modulation === "env"
				? "grid-cols-[minmax(0,1fr)_repeat(4,4.3rem)]"
				: "grid-cols-[minmax(0,1fr)_5rem]";
		return (
			<section
				className={`bg-cz-surface border-cz-border flex min-h-0 flex-col gap-1 rounded-xl border px-2 py-[clamp(3px,calc(6cqh_-_30px),10px)] ${isLfo ? "" : "col-span-2"}`}
			>
				<header className="flex min-h-5 items-center gap-2">
					<h3
						className={`${accent} mr-auto bg-current px-5 py-0.5 font-mono text-xs font-bold tracking-[0.18em] uppercase [clip-path:polygon(10px_0,100%_0,calc(100%_-_10px)_100%,0_100%)]`}
					>
						<span className="text-black">{title}</span>
					</h3>
					{headerAction}
					{preset}
				</header>
				<div
					className={`grid ${grid} ${accent} my-auto items-center justify-items-center gap-1`}
				>
					{children}
				</div>
			</section>
		);
	}
	if (layout === "compact")
		return (
			<>
				<div className="flex min-w-0 flex-1 [scrollbar-width:thin] items-center justify-around gap-3 overflow-x-auto overflow-y-hidden [&>*]:shrink-0 [&>.join]:w-auto">
					{children}
				</div>
				{preset}
			</>
		);
	if (layout === "focus" || layout === "inline-split")
		return (
			<>
				<div
					className={
						expandEditor
							? `flex ${layout === "inline-split" ? "min-h-0" : "min-h-64"} flex-1`
							: `grid ${columnClass} w-full items-center justify-items-center ${layout === "inline-split" ? "gap-2 py-0.5" : "gap-3 py-1"}`
					}
				>
					{children}
				</div>
				{preset ? (
					headerPresetSlot ? (
						createPortal(preset, headerPresetSlot)
					) : (
						<div className="flex justify-end">{preset}</div>
					)
				) : null}
			</>
		);
	return (
		<section
			style={{ borderColor: color }}
			// Removed overflow-hidden so the popover isn't clipped
			className={`bg-cz-surface relative flex h-full min-h-0 flex-col rounded-t-lg rounded-b-sm border-4 shadow-lg transition-[filter] ${
				dimmed ? "brightness-80" : ""
			} ${className}`}
		>
			<ModuleHeader
				title={title}
				color={color}
				textColor={textColor}
				headerAction={headerAction}
				enabled={enabled}
				hideToggle={hideToggle}
				onToggleEnabled={onToggleEnabled}
			/>

			<div className="flex min-h-0 flex-1 px-3 py-3">
				<div className="flex w-full flex-1 flex-col gap-2">
					<div
						className={`grid ${columnClass} my-auto w-full items-start justify-center justify-items-center gap-2.5`}
					>
						{children}
					</div>
				</div>
			</div>

			{showPresetFooter ? (
				<div
					data-footer
					style={{ backgroundColor: color, color: textColor }}
					className="relative flex w-full items-end justify-end pt-1 text-xs font-medium"
				>
					{preset}
				</div>
			) : null}
		</section>
	);
}
