import type { ReactNode, RefObject } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import Popover from "@/components/primitives/Popover";
import { useGlobalSynthSettings } from "@/features/synth/globalSynthSettingsStore";
import GlobalVoicePanel from "../panels/voice/GlobalVoicePanel";

const VELOCITY_CURVE_PRESETS = [
	{ label: "Soft", value: 0.5 },
	{ label: "Medium", value: 0 },
	{ label: "Hard", value: -0.5 },
] as const;

function formatVelocityCurveLabel(curve: number): string {
	if (Math.abs(curve) < 0.025) return "Linear";
	const pct = Math.round(curve * 100);
	return pct > 0 ? `Soft +${pct}%` : `Hard ${pct}%`;
}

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
	const velocityCurve = useGlobalSynthSettings((s) => s.velocityCurve);
	const setKeyboardInputMode = useGlobalSynthSettings(
		(s) => s.setKeyboardInputMode,
	);
	const setPcKeyboardOverlayVisible = useGlobalSynthSettings(
		(s) => s.setPcKeyboardOverlayVisible,
	);
	const setVelocityCurve = useGlobalSynthSettings((s) => s.setVelocityCurve);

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
						<div className="flex items-center justify-between">
							<p className="text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase">
								Velocity Curve
							</p>
							<span className="text-4xs text-cz-cream-dim/70 font-mono">
								{formatVelocityCurveLabel(velocityCurve)}
							</span>
						</div>
						<div className="flex gap-1">
							{VELOCITY_CURVE_PRESETS.map((preset) => {
								const active = Math.abs(velocityCurve - preset.value) < 0.025;
								return (
									<Button
										key={preset.label}
										type="button"
										onClick={() => setVelocityCurve(preset.value)}
										className={`btn btn-sm flex-1 border text-xs ${
											active
												? "border-cz-gold bg-cz-gold/10 text-cz-gold"
												: "border-cz-border bg-cz-inset text-cz-cream/70 hover:text-cz-cream"
										}`}
									>
										{preset.label}
									</Button>
								);
							})}
						</div>
						<input
							type="range"
							aria-label="Velocity Curve"
							min={-1}
							max={1}
							step={0.05}
							value={velocityCurve}
							onChange={(event) =>
								setVelocityCurve(Number.parseFloat(event.currentTarget.value))
							}
							className="range range-xs range-warning w-full"
						/>
						<p className="text-4xs text-cz-cream-dim/60 font-mono">
							Shapes incoming MIDI and keyboard velocity response globally.
						</p>
					</div>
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
