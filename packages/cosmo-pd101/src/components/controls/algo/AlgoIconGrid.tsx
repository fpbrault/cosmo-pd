import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdClose } from "react-icons/md";
import {
	HoverInfoTrigger,
	useHoverInfoHandlers,
} from "@/components/layout/HoverInfo";
import Popover from "@/components/primitives/Popover";
import {
	getPdAlgoBehaviorDescription,
	PD_ALGOS,
} from "@/lib/synth/algoUiCatalog";
import { useAlgoUiText } from "@/lib/synth/i18nAlgo";
import type { PdAlgo } from "@/lib/synth/pdAlgorithms";
import AlgorithmMark from "./AlgorithmMark";

type AlgoIconGridProps = {
	value: PdAlgo | null;
	onChange: (value: PdAlgo | null) => void;

	disabled?: boolean;
	color?: string;
	variant?: "standard" | "compact";
	allowNone?: boolean;
	ariaLabel?: string;
	popoverAriaLabel?: string;
	popoverTitle?: string;
	popoverFooter?: ReactNode;
	closeOnSelect?: boolean;
	onOpen?: () => void;
	className?: string;
};

export default function AlgoIconGrid({
	value,
	onChange,

	disabled = false,
	color,
	variant = "standard",
	allowNone = false,
	ariaLabel,
	popoverAriaLabel,
	popoverTitle,
	popoverFooter,
	closeOnSelect = true,
	onOpen,
	className,
}: AlgoIconGridProps) {
	const { t } = useTranslation("synth");
	const [popoverOpen, setPopoverOpen] = useState(false);

	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const previousLabel = useAlgoUiText("previousAlgorithm");
	const nextLabel = useAlgoUiText("nextAlgorithm");
	const previousTooltip = t("tooltips.algorithm.previous");
	const nextTooltip = t("tooltips.algorithm.next");
	const previousHoverHandlers = useHoverInfoHandlers(previousTooltip);
	const nextHoverHandlers = useHoverInfoHandlers(nextTooltip);
	const behaviorPrefix = useAlgoUiText("behaviorTooltip");
	const changeAlgorithmLabel = useAlgoUiText("changeAlgorithm");
	const options: Array<PdAlgo | null> = [
		...PD_ALGOS.map((algorithm) => algorithm.value),
		...(allowNone ? [null] : []),
	];
	const currentIndex = options.indexOf(value);
	const normalizedIndex = Math.max(currentIndex, 0);
	const currentAlgo =
		value === null
			? null
			: (PD_ALGOS.find((algorithm) => algorithm.value === value) ??
				PD_ALGOS[0]);
	const currentLabel = currentAlgo?.label ?? "None";

	const navigate = (direction: 1 | -1) => {
		if (disabled) return;
		const nextIndex =
			(normalizedIndex + direction + options.length) % options.length;
		onChange(options[nextIndex]);
	};

	const togglePopover = () => {
		if (disabled) return;
		onOpen?.();
		setPopoverOpen((open) => !open);
	};

	const tooltipText = currentAlgo
		? behaviorPrefix
				.replace("{{index}}", `${normalizedIndex + 1}`)
				.replace(
					"{{behavior}}",
					getPdAlgoBehaviorDescription(currentAlgo.value),
				)
		: "No algorithm selected";
	const algoButtonLabel =
		ariaLabel ??
		(currentAlgo
			? changeAlgorithmLabel
					.replace("{{index}}", `${normalizedIndex + 1}`)
					.replace("{{label}}", currentAlgo.label)
			: "Select algorithm");

	const picker = (
		<div
			data-testid="algorithm-picker-grid"
			className="grid w-max grid-cols-5 p-1"
		>
			{PD_ALGOS.map((algorithm, index) => {
				const optionTooltip = behaviorPrefix
					.replace("{{index}}", `${index + 1}`)
					.replace(
						"{{behavior}}",
						getPdAlgoBehaviorDescription(algorithm.value),
					);
				return (
					<HoverInfoTrigger key={algorithm.key} message={optionTooltip}>
						{(hoverHandlers) => (
							<button
								type="button"
								disabled={disabled}
								aria-label={algorithm.label}
								aria-pressed={algorithm.value === value}
								data-hover-info={optionTooltip}
								{...hoverHandlers}
								onClick={() => {
									onChange(algorithm.value);
									if (closeOnSelect) setPopoverOpen(false);
								}}
								className="border-cz-border bg-cz-surface text-cz-gold hover:border-cz-light-blue aria-pressed:border-cz-light-blue aria-pressed:bg-cz-inset flex size-16 flex-col items-center justify-center border font-mono text-[0.45rem] uppercase hover:text-white aria-pressed:text-white"
							>
								<AlgorithmMark value={algorithm.value} size="popover" />
								<span className="max-w-14 truncate">{algorithm.label}</span>
							</button>
						)}
					</HoverInfoTrigger>
				);
			})}
			{allowNone ? (
				<HoverInfoTrigger message="None: Disable this algorithm slot.">
					{(hoverHandlers) => (
						<button
							type="button"
							disabled={disabled}
							aria-label="None"
							aria-pressed={value === null}
							data-hover-info="None: Disable this algorithm slot."
							{...hoverHandlers}
							onClick={() => {
								onChange(null);
								if (closeOnSelect) setPopoverOpen(false);
							}}
							className="border-cz-border bg-cz-surface text-cz-gold hover:border-cz-light-blue aria-pressed:border-cz-light-blue aria-pressed:bg-cz-inset flex size-16 flex-col items-center justify-center border font-mono text-[0.45rem] uppercase hover:text-white aria-pressed:text-white"
						>
							<span className="text-2xl">—</span>
							<span>None</span>
						</button>
					)}
				</HoverInfoTrigger>
			) : null}
		</div>
	);

	if (variant === "compact") {
		return (
			<>
				<div
					className={`border-cz-border bg-cz-surface focus-within:ring-cz-light-blue grid shrink-0 grid-cols-[1fr_1.25rem] grid-rows-[1.1rem_1fr_1fr_1.35rem] overflow-hidden border [grid-template-areas:'spacer_spacer''icon_up''icon_down''label_label'] focus-within:ring-1 ${disabled ? "opacity-35" : ""} ${className ?? "w-[4.25rem]"}`}
				>
					<span
						aria-hidden="true"
						className="border-cz-border bg-cz-inset border-b [grid-area:spacer]"
					/>
					<button
						ref={triggerRef}
						type="button"
						disabled={disabled}
						aria-label={algoButtonLabel}
						aria-haspopup="dialog"
						aria-expanded={popoverOpen}
						onClick={togglePopover}
						className="text-cz-gold hover:bg-cz-inset flex items-center justify-center transition-colors [grid-area:icon] focus:outline-none"
					>
						{currentAlgo ? (
							<AlgorithmMark value={currentAlgo.value} size="compact" />
						) : (
							<span className="font-mono text-2xl">—</span>
						)}
					</button>
					<button
						type="button"
						disabled={disabled}
						aria-label={previousLabel}
						onClick={() => navigate(-1)}
						className="border-cz-border hover:bg-cz-inset flex items-center justify-center border-b text-[0.55rem] transition-colors [grid-area:up] focus:outline-none disabled:cursor-not-allowed"
						style={color ? { color } : undefined}
					>
						▲
					</button>
					<button
						type="button"
						disabled={disabled}
						aria-label={nextLabel}
						onClick={() => navigate(1)}
						className="hover:bg-cz-inset flex items-center justify-center text-[0.55rem] transition-colors [grid-area:down] focus:outline-none disabled:cursor-not-allowed"
						style={color ? { color } : undefined}
					>
						▼
					</button>
					<button
						type="button"
						disabled={disabled}
						aria-label={`${ariaLabel ?? "Algorithm"} name: ${currentLabel}`}
						aria-haspopup="dialog"
						aria-expanded={popoverOpen}
						onClick={togglePopover}
						className="border-cz-border bg-cz-inset hover:bg-cz-inset flex min-w-0 items-center justify-center border-t px-1 font-mono text-[0.52rem] tracking-[0.1em] uppercase transition-colors [grid-area:label] focus:outline-none"
						style={color ? { color } : undefined}
					>
						<span className="max-w-full truncate">{currentLabel}</span>
					</button>
				</div>
				<Popover
					open={popoverOpen}
					onClose={() => setPopoverOpen(false)}
					triggerRef={triggerRef}
					ariaLabel={popoverAriaLabel ?? ariaLabel ?? "Select algorithm"}
					placement="top"
				>
					{popoverFooter || popoverTitle ? (
						<div className="flex flex-col gap-1.5 p-1.5">
							{popoverTitle ? (
								<div className="flex items-center justify-between gap-2 px-1">
									<span className="text-cz-cream font-mono text-[0.58rem] font-bold tracking-[0.16em] uppercase">
										{popoverTitle}
									</span>
									<button
										type="button"
										onClick={() => setPopoverOpen(false)}
										aria-label={t("simpleMode.algorithm.closeEditor")}
										className="btn btn-ghost btn-xs text-cz-cream/75 hover:text-cz-cream size-6 min-h-0 p-0"
									>
										<MdClose size={14} />
									</button>
								</div>
							) : null}
							{picker}
							{popoverFooter ? (
								<div
									className="border-cz-border border-t pt-2"
									data-testid="algorithm-popover-controls"
								>
									{popoverFooter}
								</div>
							) : null}
						</div>
					) : (
						picker
					)}
				</Popover>
			</>
		);
	}

	return (
		<div
			className={`relative w-full ${disabled ? "pointer-events-none opacity-30" : ""}`}
		>
			<div className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-stretch gap-1">
				<button
					type="button"
					disabled={disabled}
					onClick={() => navigate(-1)}
					aria-label={previousLabel}
					title={previousTooltip}
					data-hover-info={previousTooltip}
					{...previousHoverHandlers}
					className="phase-step"
				>
					◁
				</button>
				<HoverInfoTrigger message={tooltipText}>
					{(hoverHandlers) => (
						<button
							type="button"
							{...hoverHandlers}
							disabled={disabled}
							onClick={togglePopover}
							aria-label={algoButtonLabel}
							aria-expanded={popoverOpen}
							aria-haspopup="dialog"
							ref={triggerRef}
							className="bg-cz-inset flex h-12 min-w-0 items-center justify-center gap-1 rounded-sm font-mono text-sm tracking-widest uppercase shadow-inner"
						>
							{currentAlgo && (
								<span className="text-cz-gold size-12 shrink-0 @max-[750px]/phase:hidden">
									<AlgorithmMark value={currentAlgo.value} />
								</span>
							)}
							<span className="truncate" style={color ? { color } : undefined}>
								{currentLabel}
							</span>
						</button>
					)}
				</HoverInfoTrigger>
				<button
					type="button"
					disabled={disabled}
					onClick={() => navigate(1)}
					aria-label={nextLabel}
					title={nextTooltip}
					data-hover-info={nextTooltip}
					{...nextHoverHandlers}
					className="phase-step"
				>
					▷
				</button>
			</div>
			<Popover
				open={popoverOpen}
				onClose={() => setPopoverOpen(false)}
				triggerRef={triggerRef}
				ariaLabel={popoverAriaLabel ?? algoButtonLabel}
				placement="bottom"
			>
				{picker}
			</Popover>
		</div>
	);
}
