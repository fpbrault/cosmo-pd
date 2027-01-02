import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "@/components/controls/Button";
import { useHostTransport } from "@/features/synth/hooks/useHostTransport";
import { useSynthParam } from "@/features/synth/SynthParamController";
import { MAX_VOICE_LIMIT, MIN_VOICE_LIMIT } from "@/features/synth/synthStore";

export default function GlobalVoicePanel() {
	const { t } = useTranslation("synth");
	const { value, setValue } = useSynthParam("tempoBpm");
	const { value: voiceLimitValue, setValue: setVoiceLimit } =
		useSynthParam("voiceLimit");
	const tempo = Number(value);
	const [draft, setDraft] = useState<string | null>(null);
	const { available } = useHostTransport();
	const voices = Number(voiceLimitValue);
	const setVoices = (limit: number) => setVoiceLimit(limit);
	function update(next: number) {
		if (!available && Number.isFinite(next))
			setValue(Math.max(20, Math.min(300, Math.round(next * 10) / 10)));
		setDraft(null);
	}
	const label =
		"mb-1.5 block text-3xs text-cz-cream-dim font-mono tracking-[0.18em] uppercase";
	return (
		<div className="border-cz-border mb-3 grid grid-cols-2 gap-3 border-b pb-3">
			<div>
				<label className={label} htmlFor="tempo-input">
					{t("globalVoice.tempo")} ·{" "}
					{available ? t("globalVoice.host") : t("globalVoice.bpm")}
				</label>
				<div className="join flex">
					{[-1, 1].map((delta) => (
						<Button
							key={delta}
							type="button"
							disabled={available}
							aria-label={
								delta < 0
									? t("globalVoice.tempoDec")
									: t("globalVoice.tempoInc")
							}
							className={`join-item btn btn-sm border-cz-border bg-cz-inset text-cz-cream ${delta > 0 ? "order-last" : ""}`}
							onClick={() => update(tempo + delta)}
						>
							{delta < 0 ? "−" : "+"}
						</Button>
					))}
					<input
						id="tempo-input"
						className="join-item border-cz-border bg-cz-inset text-cz-gold h-8 min-w-0 flex-1 border text-center font-mono text-sm"
						type="number"
						min={20}
						max={300}
						step={0.1}
						disabled={available}
						value={available ? tempo.toFixed(1) : (draft ?? tempo.toFixed(1))}
						onChange={(e) => setDraft(e.target.value)}
						onBlur={() => (draft ? update(Number(draft)) : setDraft(null))}
						onKeyDown={(e) => {
							if (e.key === "Enter") e.currentTarget.blur();
							if (e.key === "Escape") setDraft(null);
						}}
					/>
				</div>
			</div>
			<label>
				<span className={label}>{t("globalVoice.voiceLimit")}</span>
				<select
					aria-label={t("globalVoice.voiceLimitAria", { value: voices })}
					value={voices}
					onChange={(e) => setVoices(Number(e.target.value))}
					className="select select-sm border-cz-border bg-cz-inset text-cz-gold w-full font-mono text-sm"
				>
					{Array.from(
						{ length: MAX_VOICE_LIMIT - MIN_VOICE_LIMIT + 1 },
						(_, i) => i + MIN_VOICE_LIMIT,
					).map((n) => (
						<option key={n} value={n}>
							{n === 1
								? t("voiceMode.mono")
								: t("globalVoice.polyphony", { voices: n })}
						</option>
					))}
				</select>
			</label>
		</div>
	);
}
