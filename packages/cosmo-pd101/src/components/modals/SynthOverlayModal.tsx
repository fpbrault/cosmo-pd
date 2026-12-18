import type { ReactNode } from "react";
import { useEffect } from "react";
import Button from "@/components/controls/Button";

export function SynthOverlayModal({
	open,
	onClose,
	title,
	ariaLabel,
	widthClassName,
	children,
}: {
	open: boolean;
	onClose: () => void;
	title: string;
	ariaLabel: string;
	widthClassName: string;
	children: ReactNode;
}) {
	useEffect(() => {
		if (!open) return;
		const handleEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			event.preventDefault();
			onClose();
		};
		window.addEventListener("keydown", handleEscape);
		return () => window.removeEventListener("keydown", handleEscape);
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div
			className="absolute inset-0 z-45 flex items-center justify-center"
			role="dialog"
			aria-modal="true"
			aria-label={ariaLabel}
		>
			<button
				type="button"
				className="bg-cz-body/80 absolute inset-0 backdrop-blur-sm"
				onClick={onClose}
				aria-label={`Close ${ariaLabel}`}
			/>
			<div
				className={`border-cz-border bg-cz-surface relative rounded-md border p-4 shadow-2xl ${widthClassName}`}
			>
				<div className="mb-2 flex items-center justify-between px-1">
					<p className="text-2xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
						{title}
					</p>
					<Button
						type="button"
						className="btn btn-sm border-cz-border bg-cz-inset text-cz-cream"
						onClick={onClose}
					>
						Close
					</Button>
				</div>
				{children}
			</div>
		</div>
	);
}
