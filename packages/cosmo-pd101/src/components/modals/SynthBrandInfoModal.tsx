import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import logoSrc from "@/assets/logo.png";
import Button from "@/components/controls/Button";
import {
	APPLE_STANDARD_EULA_URL,
	COMMERCIAL_LICENSE_TEXT,
	THIRD_PARTY_NOTICES_TEXT,
} from "@/lib/legalNotices";

function isIosHost(): boolean {
	return (
		typeof window !== "undefined" &&
		(window as Window & { __czHostPlatform?: string }).__czHostPlatform ===
			"ios"
	);
}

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
	const [showNotices, setShowNotices] = useState(false);
	const [activeTab, setActiveTab] = useState<"license" | "thirdParty">(
		"license",
	);

	useEffect(() => {
		if (!open) {
			setShowNotices(false);
			return;
		}

		const handleEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			event.preventDefault();
			onClose();
		};

		window.addEventListener("keydown", handleEscape);
		return () => window.removeEventListener("keydown", handleEscape);
	}, [open, onClose]);

	if (!open) return null;

	const ios = isIosHost();
	const licenseText = ios
		? t("brandInfo.iosLicenseNotice", { url: APPLE_STANDARD_EULA_URL })
		: COMMERCIAL_LICENSE_TEXT;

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
			<div className="border-cz-border bg-cz-surface text-cz-cream relative flex max-h-[90%] w-[min(36rem,94%)] flex-col rounded-md border p-5 shadow-2xl">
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
					<div className="pt-2">
						<Button
							type="button"
							className="btn btn-xs border-cz-border bg-cz-surface text-cz-cream-dim hover:text-cz-cream font-mono"
							onClick={() => setShowNotices((prev) => !prev)}
							aria-expanded={showNotices}
						>
							{showNotices
								? t("brandInfo.hideNotices")
								: t("brandInfo.showNotices")}
						</Button>
					</div>
				</div>

				{showNotices && (
					<div className="border-cz-border bg-cz-inset/80 mt-3 flex min-h-0 flex-1 flex-col rounded-md border p-3">
						<div className="mb-2 flex gap-2" role="tablist">
							<Button
								type="button"
								role="tab"
								aria-selected={activeTab === "license"}
								className={`btn btn-xs font-mono ${
									activeTab === "license"
										? "border-cz-light-blue bg-cz-surface text-cz-cream"
										: "border-cz-border bg-cz-inset text-cz-cream-dim"
								}`}
								onClick={() => setActiveTab("license")}
							>
								{ios
									? t("brandInfo.iosLicenseTab")
									: t("brandInfo.desktopLicenseTab")}
							</Button>
							<Button
								type="button"
								role="tab"
								aria-selected={activeTab === "thirdParty"}
								className={`btn btn-xs font-mono ${
									activeTab === "thirdParty"
										? "border-cz-light-blue bg-cz-surface text-cz-cream"
										: "border-cz-border bg-cz-inset text-cz-cream-dim"
								}`}
								onClick={() => setActiveTab("thirdParty")}
							>
								{t("brandInfo.thirdPartyTab")}
							</Button>
						</div>
						<pre
							data-allow-selection="true"
							className="text-2xs text-cz-cream-dim max-h-56 overflow-y-auto font-mono leading-relaxed whitespace-pre-wrap select-text"
						>
							{activeTab === "license" ? licenseText : THIRD_PARTY_NOTICES_TEXT}
						</pre>
					</div>
				)}
			</div>
		</div>
	);
}
