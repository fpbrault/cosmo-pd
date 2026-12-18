import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import logoSrc from "@/assets/logo.png";
import Button from "@/components/controls/Button";

export function SynthBrandInfoModal({
	open,
	onClose,
	appVersion,
}: {
	open: boolean;
	onClose: () => void;
	appVersion: string;
}) {
	const { t } = useTranslation("synth");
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
			className="absolute inset-0 z-40 flex items-center justify-center"
			role="dialog"
			aria-modal="true"
			aria-label={t("brandInfo.ariaLabel")}
		>
			<button
				type="button"
				className="bg-cz-body/80 absolute inset-0 backdrop-blur-sm"
				onClick={onClose}
				aria-label={t("brandInfo.closeAriaLabel")}
			/>
			<div className="border-cz-border bg-cz-surface text-cz-cream relative w-[min(32rem,94%)] rounded-md border p-5 shadow-2xl">
				<div className="mb-4 flex items-center justify-between gap-4">
					<div className="flex items-center gap-3">
						<img
							src={logoSrc}
							alt={t("brandInfo.logoAlt")}
							className="h-16 w-16 rounded-md object-contain"
						/>
						<div>
							<p className="text-4xs text-cz-light-blue font-mono tracking-[0.3em] uppercase">
								{t("brandInfo.title")}
							</p>
							<h3 className="text-cz-cream mt-1 font-mono text-sm font-semibold tracking-[0.18em] uppercase">
								{t("brandInfo.subtitle")}
							</h3>
						</div>
					</div>
					<Button
						type="button"
						className="btn btn-sm border-cz-border bg-cz-inset text-cz-cream"
						onClick={onClose}
					>
						{t("brandInfo.close")}
					</Button>
				</div>

				<div className="border-cz-border bg-cz-inset/60 space-y-2 rounded-md border p-4">
					<p className="text-cz-cream font-mono text-xs">
						{t("brandInfo.author")}
					</p>
					<p className="text-2xs text-cz-cream-dim font-mono tracking-[0.14em] uppercase">
						Version: {appVersion}
					</p>
					<p className="text-2xs text-cz-cream-dim font-mono tracking-[0.14em] uppercase">
						{t("brandInfo.version", { year: 2026 })}
					</p>
					<p className="text-cz-gold pt-2 text-sm">
						{t("brandInfo.catsDedication")}
					</p>
				</div>
			</div>
		</div>
	);
}
