import type { ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import Popover from "@/components/primitives/Popover";
import { useGlobalSynthSettings } from "@/features/synth/globalSynthSettingsStore";
import GlobalVoicePanel from "../panels/voice/GlobalVoicePanel";

export function KeyboardSettingsPopover({
	open,
	triggerRef,
	onClose,
	extraSettings,
}: {
	open: boolean;
	triggerRef: RefObject<Element | null>;
	onClose: () => void;
	extraSettings?: ReactNode;
}) {
	const { t } = useTranslation("synth");
	const keyboardInputMode = useGlobalSynthSettings((s) => s.keyboardInputMode);
	const pcKeyboardOverlayVisible = useGlobalSynthSettings(
		(s) => s.pcKeyboardOverlayVisible,
	);
	const setKeyboardInputMode = useGlobalSynthSettings(
		(s) => s.setKeyboardInputMode,
	);
	const setPcKeyboardOverlayVisible = useGlobalSynthSettings(
		(s) => s.setPcKeyboardOverlayVisible,
	);

	return (
		<Popover
			open={open}
			onClose={onClose}
			triggerRef={triggerRef}
			role="dialog"
			ariaLabel={t("tooltips.keyboard.settings")}
			placement="top-end"
		>
			<div className="max-h-[85vh] w-[min(26rem,94vw)] overflow-auto p-3">
				<GlobalVoicePanel />
				<div className="space-y-3">
					<div className="space-y-1.5">
						<p className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
							Key Touch
						</p>
						<div className="flex gap-1">
							<Button
								type="button"
								onClick={() => setKeyboardInputMode("velocity")}
								className={`btn btn-sm flex-1 border text-xs ${
									keyboardInputMode === "velocity"
										? "border-cz-gold bg-cz-gold/10 text-cz-gold"
										: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
								}`}
							>
								Velocity
							</Button>
							<Button
								type="button"
								onClick={() => setKeyboardInputMode("aftertouch")}
								className={`btn btn-sm flex-1 border text-xs ${
									keyboardInputMode === "aftertouch"
										? "border-cz-gold bg-cz-gold/10 text-cz-gold"
										: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
								}`}
							>
								Aftertouch
							</Button>
						</div>
						<p className="text-4xs text-cz-cream-dim/60 pt-1 font-mono">
							{keyboardInputMode === "velocity"
								? "Press position on key sets velocity. Top = 127, bottom = 1."
								: "Note-on uses default velocity. Drag up after pressing for aftertouch."}
						</p>
					</div>
					<div className="space-y-1.5">
						<p className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
							PC Key Labels
						</p>
						<div className="flex gap-1">
							<Button
								type="button"
								onClick={() => setPcKeyboardOverlayVisible(true)}
								className={`btn btn-sm flex-1 border text-xs ${
									pcKeyboardOverlayVisible
										? "border-cz-gold bg-cz-gold/10 text-cz-gold"
										: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
								}`}
							>
								Show
							</Button>
							<Button
								type="button"
								onClick={() => setPcKeyboardOverlayVisible(false)}
								className={`btn btn-sm flex-1 border text-xs ${
									!pcKeyboardOverlayVisible
										? "border-cz-gold bg-cz-gold/10 text-cz-gold"
										: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
								}`}
							>
								Hide
							</Button>
						</div>
						<p className="text-4xs text-cz-cream-dim/60 pt-1 font-mono">
							Shows PC keyboard key labels on the on-screen mini keyboard.
						</p>
					</div>
					{extraSettings}
				</div>
			</div>
		</Popover>
	);
}
