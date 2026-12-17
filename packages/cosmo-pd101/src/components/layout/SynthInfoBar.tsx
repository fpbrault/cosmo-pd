import { type ReactNode, useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MdPiano, MdSettings } from "react-icons/md";
import Button from "@/components/controls/Button";
import { KeyboardSettingsPopover } from "@/components/modals/KeyboardSettingsPopover";
import { useHoverInfoHandlers } from "./HoverInfo";

type SynthInfoBarProps = {
	infoText: string;
	bottomBarExtra?: ReactNode;
	keyboardSettingsExtra?: ReactNode;
	showKeyboardToggle: boolean;
	keyboardVisible: boolean;
	onKeyboardToggle: () => void;
};

export default function SynthInfoBar({
	infoText,
	bottomBarExtra,
	keyboardSettingsExtra,
	showKeyboardToggle,
	keyboardVisible,
	onKeyboardToggle,
}: SynthInfoBarProps) {
	const { t } = useTranslation("synth");
	const [settingsOpen, setSettingsOpen] = useState(false);
	const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
	const keyboardTooltip = keyboardVisible
		? t("tooltips.keyboard.hide")
		: t("tooltips.keyboard.show");
	const settingsTooltip = "Performance and keyboard settings";
	const keyboardHoverHandlers = useHoverInfoHandlers(keyboardTooltip);
	const settingsHoverHandlers = useHoverInfoHandlers(settingsTooltip);

	const handleSettingsClick = useCallback(() => {
		setSettingsOpen((prev) => !prev);
	}, []);

	return (
		<div className="border-cz-border/80 bg-cz-body text-cz-cream/80 relative z-20 mt-1 flex min-h-8 flex-nowrap items-center gap-x-3 gap-y-1 rounded-t-sm border px-3 py-1 font-mono text-[0.62rem] tracking-[0.22em] uppercase shadow-inner">
			<span className="text-cz-light-blue/80">{t("infoBar.info")}</span>
			<span className="min-w-0 flex-1 truncate whitespace-nowrap">
				{infoText}
			</span>
			{bottomBarExtra ? (
				<div className="flex items-center gap-2 text-[0.54rem] tracking-[0.18em]">
					{bottomBarExtra}
				</div>
			) : null}
			{showKeyboardToggle ? (
				<div className="flex items-center gap-1">
					<Button
						type="button"
						onClick={onKeyboardToggle}
						aria-label={
							keyboardVisible ? t("infoBar.hideKeys") : t("infoBar.showKeys")
						}
						title={keyboardTooltip}
						data-hover-info={keyboardTooltip}
						{...keyboardHoverHandlers}
						className={`btn btn-sm px-2 py-1 ${
							keyboardVisible
								? "border-cz-gold bg-cz-gold/10 text-cz-gold"
								: "border-cz-border text-cz-cream/70 hover:text-cz-cream bg-transparent"
						}`}
					>
						<MdPiano className="h-3.5 w-3.5" />
					</Button>
					<Button
						ref={settingsBtnRef}
						type="button"
						onClick={handleSettingsClick}
						aria-label={settingsTooltip}
						title={settingsTooltip}
						data-hover-info={settingsTooltip}
						{...settingsHoverHandlers}
						className="btn btn-sm border-cz-border text-cz-cream/70 hover:text-cz-cream bg-transparent px-2 py-1"
					>
						<MdSettings className="h-4 w-4" />
					</Button>
					<KeyboardSettingsPopover
						open={settingsOpen}
						triggerRef={settingsBtnRef}
						onClose={() => setSettingsOpen(false)}
						extraSettings={keyboardSettingsExtra}
					/>
				</div>
			) : null}
		</div>
	);
}
