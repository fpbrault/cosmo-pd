import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import { useHoverInfoHandlers } from "@/components/layout/HoverInfo";
import Popover from "@/components/primitives/Popover";

export type PresetOption = {
	id: string;
	label?: string;
};

export type PresetPopoverProps = {
	title: string;
	saveDialogTitle?: string;
	value: string;
	options: PresetOption[];
	onChange: (value: string) => void;
	accentColor?: string;
	disabled?: boolean;
	builtinPresetIds?: Set<string>;
	onSavePreset?: (name: string) => void;
	onDeletePreset?: (presetId: string) => void;
	size?: "sm" | "md";
};

function hexToRgb(hex: string) {
	const normalized = hex.trim();
	if (!/^#[\da-fA-F]{6}$/.test(normalized)) {
		return null;
	}

	return {
		r: Number.parseInt(normalized.slice(1, 3), 16),
		g: Number.parseInt(normalized.slice(3, 5), 16),
		b: Number.parseInt(normalized.slice(5, 7), 16),
	};
}

function colorAlpha(hex: string, alpha: number) {
	const rgb = hexToRgb(hex);
	if (!rgb) {
		return undefined;
	}

	return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function SaveAsDialog({
	open,
	onClose,
	onSave,
	title,
}: {
	open: boolean;
	onClose: () => void;
	onSave: (name: string) => void;
	title: string;
}) {
	const { t } = useTranslation("synth");
	const [name, setName] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);
	const titleId = useId();

	useEffect(() => {
		if (open) {
			setName("");
			setTimeout(() => inputRef.current?.focus(), 0);
		}
	}, [open]);

	return (
		<dialog
			className="modal"
			open={open}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
		>
			<div className="modal-box border-cz-border bg-cz-panel rounded-md border">
				<h3 id={titleId} className="text-cz-cream-light mb-4 text-lg font-bold">
					{title}
				</h3>
				<input
					ref={inputRef}
					type="text"
					className="input input-bordered border-cz-border bg-cz-surface text-cz-cream-light w-full rounded-md"
					placeholder={t("modulePreset.presetNamePlaceholder")}
					value={name}
					onChange={(e) => setName(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && name.trim()) {
							onSave(name.trim());
						}
						if (e.key === "Escape") {
							onClose();
						}
					}}
				/>
				<div className="modal-action">
					<Button
						type="button"
						onClick={onClose}
						className="btn btn-ghost btn-sm text-cz-cream/70"
					>
						{t("modulePreset.cancel")}
					</Button>
					<Button
						type="button"
						onClick={() => onSave(name.trim())}
						disabled={!name.trim()}
						className="btn btn-primary btn-sm"
					>
						{t("modulePreset.save")}
					</Button>
				</div>
			</div>
		</dialog>
	);
}

export default function PresetPopover({
	title,
	saveDialogTitle,
	value,
	options,
	onChange,
	accentColor,
	disabled = false,
	builtinPresetIds,
	onSavePreset,
	onDeletePreset,
	size = "sm",
}: PresetPopoverProps) {
	const { t } = useTranslation("synth");
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const borderColor = colorAlpha(accentColor ?? "", 0.65);
	const activeBgColor = colorAlpha(accentColor ?? "", 0.34);
	const [popoverOpen, setPopoverOpen] = useState(false);
	const [saveDialogOpen, setSaveDialogOpen] = useState(false);
	const [focusedIndex, setFocusedIndex] = useState(-1);
	const presetTooltip = t("tooltips.fx.preset", { title });
	const presetHoverHandlers = useHoverInfoHandlers(presetTooltip);

	const hasManageActions = onSavePreset || (onDeletePreset && builtinPresetIds);

	const handleTriggerClick = useCallback(() => {
		setPopoverOpen((prev) => !prev);
	}, []);

	const handleClose = useCallback(() => {
		setPopoverOpen(false);
	}, []);

	useEffect(() => {
		if (!popoverOpen) {
			setFocusedIndex(-1);
			return;
		}

		const currentIdx = options.findIndex((o) => o.id === value);
		setFocusedIndex(Math.max(currentIdx, 0));
	}, [popoverOpen, options, value]);

	const selectOption = useCallback(
		(optionId: string) => {
			onChange(optionId);
			handleClose();
		},
		[onChange, handleClose],
	);

	const handleListboxKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault();
					setFocusedIndex((prev) => Math.min(prev + 1, options.length - 1));
					break;
				case "ArrowUp":
					e.preventDefault();
					setFocusedIndex((prev) => Math.max(prev - 1, 0));
					break;
				case "Home":
					e.preventDefault();
					setFocusedIndex(0);
					break;
				case "End":
					e.preventDefault();
					setFocusedIndex(options.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault();
					if (focusedIndex >= 0 && focusedIndex < options.length) {
						selectOption(options[focusedIndex].id);
					}
					break;
			}
		},
		[options, focusedIndex, selectOption],
	);

	const triggerSizeClass =
		size === "md"
			? "h-10 min-w-28 gap-2 px-3 text-xs"
			: "h-5 min-w-20 gap-1.5 px-2 text-[0.54rem]";

	if (disabled) {
		return (
			<Button
				type="button"
				disabled
				className={`btn btn-xs bg-cz-inset border-cz-border text-cz-cream/40 flex min-h-0 cursor-not-allowed appearance-none flex-nowrap items-center rounded-sm border font-mono font-bold tracking-[0.14em] uppercase opacity-70 ${triggerSizeClass}`}
				aria-label={t("modulePreset.unavailableAria", { title })}
				title={presetTooltip}
				data-hover-info={presetTooltip}
				{...presetHoverHandlers}
			>
				<span className="bg-cz-cream/25 inline-block h-1 w-1 shrink-0 rounded-full" />
				<span>{t("modulePreset.presets")}</span>
				<span className="text-cz-cream/30">▾</span>
			</Button>
		);
	}

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				onClick={handleTriggerClick}
				aria-label={t("modulePreset.presetsAria", { title })}
				title={presetTooltip}
				data-hover-info={presetTooltip}
				{...presetHoverHandlers}
				aria-haspopup="listbox"
				aria-expanded={popoverOpen}
				className={`btn btn-xs bg-cz-inset border-cz-border text-cz-cream-light flex min-h-0 appearance-none flex-nowrap items-center rounded-sm border font-mono font-bold tracking-[0.14em] uppercase shadow-[0_1px_0_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] hover:brightness-125 ${triggerSizeClass}`}
			>
				<span
					className="inline-block h-1 w-1 shrink-0 rounded-full"
					style={{ backgroundColor: borderColor }}
				/>
				<span>{t("modulePreset.presets")}</span>
				<span className="text-cz-cream-dim">▾</span>
			</button>

			<Popover
				open={popoverOpen}
				onClose={handleClose}
				triggerRef={triggerRef}
				role="dialog"
				ariaLabel={t("modulePreset.presetsAria", { title })}
				placement="bottom-end"
			>
				<div className="w-44" role="presentation">
					{options.length > 0 ? (
						<div
							role="listbox"
							aria-label={t("modulePreset.presetsAria", { title })}
							aria-activedescendant={
								focusedIndex >= 0 ? `preset-opt-${focusedIndex}` : undefined
							}
							tabIndex={0}
							onKeyDown={handleListboxKeyDown}
							className="max-h-64 overflow-y-auto p-1"
						>
							{options.map((option, idx) => {
								const active = option.id === value;
								return (
									<div
										key={option.id}
										role="option"
										id={`preset-opt-${idx}`}
										tabIndex={-1}
										aria-selected={active}
										onClick={() => selectOption(option.id)}
										onKeyDown={(e) => {
											if (e.key === "Enter" || e.key === " ") {
												e.preventDefault();
												selectOption(option.id);
											}
										}}
										onPointerEnter={() => setFocusedIndex(idx)}
										className={`cursor-pointer rounded-sm px-2 py-1 text-xs select-none ${
											active
												? "text-cz-cream-light"
												: "text-cz-cream hover:bg-cz-surface"
										} ${focusedIndex === idx ? "ring-cz-light-blue/40 ring-1" : ""}`}
										style={
											active ? { backgroundColor: activeBgColor } : undefined
										}
									>
										{option.label ?? option.id}
									</div>
								);
							})}
						</div>
					) : null}
					{hasManageActions ? (
						<>
							{options.length > 0 ? (
								<hr className="border-cz-border/50 mx-2 border-t" />
							) : null}
							<div className="p-1" role="presentation">
								{onSavePreset ? (
									<button
										type="button"
										onClick={() => {
											handleClose();
											setSaveDialogOpen(true);
										}}
										className="btn btn-ghost btn-sm text-cz-cream-dim hover:text-cz-cream-light min-h-0 w-full justify-start px-2 py-1 text-xs"
									>
										{t("modulePreset.savePlus")}
									</button>
								) : null}
								{onDeletePreset &&
								builtinPresetIds &&
								value &&
								!builtinPresetIds.has(value) ? (
									<button
										type="button"
										onClick={() => {
											onDeletePreset(value);
											handleClose();
										}}
										className="btn btn-ghost btn-sm min-h-0 w-full justify-start px-2 py-1 text-xs text-red-400 hover:text-red-300"
									>
										{t("modulePreset.delete")}
									</button>
								) : null}
							</div>
						</>
					) : null}
				</div>
			</Popover>

			<SaveAsDialog
				open={saveDialogOpen}
				onClose={() => setSaveDialogOpen(false)}
				title={saveDialogTitle ?? t("modulePreset.saveDialogTitle")}
				onSave={(name) => {
					onSavePreset?.(name);
					setSaveDialogOpen(false);
				}}
			/>
		</>
	);
}
