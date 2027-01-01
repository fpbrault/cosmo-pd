import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MdClose } from "react-icons/md";
import { useSynthStore } from "@/features/synth/synthStore";
import FxSlotModuleRenderer from "./drawer-modules/FxSlotModuleRenderer";
import { FX_SLOT_MODULE_CONFIGS } from "./drawer-modules/fxSlotModuleConfig";
import FxIcon from "./FxIcon";
import { FxEditorHeaderSlotContext, FxSlotContext } from "./FxSlotContext";
import FxTrace from "./FxTrace";

export default function FxEditor({
	slot,
	compact = false,
	inlineSplit = false,
	onClose,
}: {
	slot: number;
	compact?: boolean;
	inlineSplit?: boolean;
	onClose?: () => void;
}) {
	const { t } = useTranslation("synth");
	const [headerPresetSlot, setHeaderPresetSlot] =
		useState<HTMLDivElement | null>(null);
	const type = useSynthStore((s) => s.fxSlots[slot]?.type);
	const config = FX_SLOT_MODULE_CONFIGS[type];
	if (!config) return null;

	const showTrace = compact || type !== "eq8Band";

	if (inlineSplit && !compact) {
		return (
			<section
				aria-label={`Edit ${config.title}`}
				data-testid="fx-editor"
				data-inline-split="true"
				className="bg-cz-surface flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-2.5"
			>
				<div className="flex shrink-0 items-center justify-between gap-2">
					<h3 className="text-cz-cream flex shrink-0 items-center gap-2 font-mono text-sm font-bold tracking-widest uppercase">
						<FxIcon type={type} />
						{`0${slot + 1} · ${config.title}`}
					</h3>
					<div className="flex items-center gap-2">
						<div ref={setHeaderPresetSlot} className="flex items-center" />
						{onClose ? (
							<button
								type="button"
								onClick={onClose}
								aria-label={t("fxSlot.closeEditorAria")}
								className="btn btn-xs border-cz-body bg-cz-panel text-cz-cream size-10 rounded-sm p-0 hover:brightness-125"
							>
								<MdClose size={20} />
							</button>
						) : null}
					</div>
				</div>
				<div className="flex min-h-0 flex-1 items-stretch gap-3 overflow-hidden">
					{showTrace ? (
						<div className="flex h-full min-h-0 w-[36%] shrink-0 flex-col overflow-hidden">
							<FxTrace slot={slot} compact={false} />
						</div>
					) : null}
					<div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center overflow-hidden">
						<FxSlotContext.Provider value="inline-split">
							<FxEditorHeaderSlotContext.Provider value={headerPresetSlot}>
								<FxSlotModuleRenderer
									key={`${type}-${slot}`}
									config={config}
									slot={slot}
								/>
							</FxEditorHeaderSlotContext.Provider>
						</FxSlotContext.Provider>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section
			aria-label={`Edit ${config.title}`}
			data-testid="fx-editor"
			className={
				compact
					? "border-cz-cream/30 flex h-17 items-center gap-3 rounded-md border bg-[#071009]/95 px-3 shadow-lg"
					: "bg-cz-surface flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-auto p-3"
			}
		>
			<div className="flex shrink-0 items-center justify-between gap-2">
				<h3
					className={`text-cz-cream flex shrink-0 items-center gap-2 font-mono font-bold tracking-widest uppercase ${compact ? "text-xs" : "text-base"}`}
				>
					<FxIcon type={type} />
					{!compact && `0${slot + 1} · `}
					{config.title}
				</h3>
				{!compact && onClose ? (
					<button
						type="button"
						onClick={onClose}
						aria-label={t("fxSlot.closeEditorAria")}
						className="btn btn-xs border-cz-body bg-cz-panel text-cz-cream size-8 rounded-sm p-0 hover:brightness-125"
					>
						<MdClose size={17} />
					</button>
				) : null}
			</div>
			{showTrace && <FxTrace slot={slot} compact={compact} />}
			<FxSlotContext.Provider value={compact ? "compact" : "focus"}>
				<FxSlotModuleRenderer
					key={`${type}-${slot}`}
					config={config}
					slot={slot}
				/>
			</FxSlotContext.Provider>
			{compact && onClose ? (
				<button
					type="button"
					onClick={onClose}
					aria-label={t("fxSlot.closeEditorAria")}
					className="btn btn-ghost btn-xs text-cz-cream/80 hover:text-cz-cream ml-auto h-7 min-h-0 w-7 shrink-0 p-0"
				>
					<MdClose size={16} />
				</button>
			) : null}
		</section>
	);
}
