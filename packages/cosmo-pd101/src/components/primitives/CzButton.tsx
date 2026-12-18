import { motion } from "motion/react";
import type React from "react";
import { forwardRef } from "react";
import { useHoverInfoHandlers } from "../layout/HoverInfo";

type CzButtonProps = {
	ariaExpanded?: boolean;
	ariaLabel?: string;
	ariaPressed?: boolean;
	active?: boolean;
	onClick?: () => void;
	children: React.ReactNode;
	className?: string;
	disabled?: boolean;
	type?: "button" | "submit" | "reset";
	compact?: boolean; // Put the label on the face and omit the LED row.
	led?: boolean; // whether to show the LED indicator above the button
	style?: React.CSSProperties;
	tooltip?: string;
};

/**
 * CZ-101 hardware-style selector button.
 * LED indicator sits above the button body; label text is on the button face.
 *
 * Structure:
 *   <div>          ← wrapper (flex col, items-center)
 *     <span>       ← LED dot (red when active, dim when inactive)
 *     <button>     ← button face with label text only
 *   </div>
 */
const CzButton = forwardRef<HTMLButtonElement, CzButtonProps>(function CzButton(
	{
		ariaExpanded,
		ariaLabel,
		ariaPressed,
		active = false,
		onClick,
		children,
		className = "",
		disabled = false,
		type = "button",
		compact = false,
		led = true,
		style,
		tooltip,
	},
	ref,
) {
	const resolvedTooltip = tooltip?.trim() ? tooltip : undefined;
	const hoverHandlers = useHoverInfoHandlers(resolvedTooltip);

	const buttonFace = (
		<motion.button
			ref={ref}
			aria-expanded={ariaExpanded}
			aria-label={ariaLabel}
			aria-pressed={ariaPressed}
			type={type}
			disabled={disabled}
			onClick={onClick}
			data-hover-info={resolvedTooltip}
			{...hoverHandlers}
			initial={{
				boxShadow:
					"0 3px 0 rgba(0,0,0,0.6), 0 4px 6px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
				y: 0,
			}}
			whileTap={
				disabled
					? undefined
					: {
							boxShadow:
								"0 1px 0 rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.25), inset 0 0px 0px rgba(0,0,0,0)",
							y: 2,
						}
			}
			whileHover={disabled ? undefined : { y: -1 }}
			transition={{ duration: 0.08, ease: "easeOut" }}
			className={`border-cz-btn-border bg-cz-btn inline-flex h-5 w-8 cursor-pointer items-center justify-center rounded-[3px] border px-2 py-0.75 select-none disabled:cursor-not-allowed disabled:opacity-40 ${
				compact
					? "text-xs font-semibold text-black/80"
					: active
						? "text-cz-cream"
						: "text-cz-cream-dim"
			}`}
		>
			{compact ? children : null}
		</motion.button>
	);

	return (
		<div
			className={`flex flex-col items-center gap-1 ${className}`}
			style={style}
		>
			{/* LED above the button */}
			{compact ? null : led ? (
				<motion.span
					animate={
						active
							? {
									backgroundColor: "var(--color-cz-led-on, #ff3b3b)",
									boxShadow:
										"0 0 5px 2px rgba(255,50,50,0.7), inset 0 1px 0 rgba(255,160,160,0.25)",
									scaleX: 1.18,
								}
							: {
									backgroundColor: "var(--color-cz-led-off, #3a1a1a)",
									boxShadow: "inset 0 1px 3px rgba(0,0,0,0.7)",
									scaleX: 1,
								}
					}
					transition={{
						backgroundColor: { duration: 0.05 },
						scaleX: { type: "spring", stiffness: 900, damping: 16 },
						boxShadow: { duration: 0.12, ease: "easeOut" },
					}}
					className={`mb-1 inline-block h-1 w-3 rounded-[1px] ${active ? "bg-cz-led-on" : "bg-cz-led-off"}`}
					aria-hidden="true"
				/>
			) : (
				// Placeholder to keep buttons aligned when LED is disabled
				<span className="mb-1 inline-block h-1 w-3" aria-hidden="true" />
			)}
			{/* Button face */}
			{buttonFace}
			{!compact && (
				<div className="font-mono text-[0.6rem] font-semibold tracking-[0.12em] uppercase">
					{children}
				</div>
			)}
		</div>
	);
});

export default CzButton;
