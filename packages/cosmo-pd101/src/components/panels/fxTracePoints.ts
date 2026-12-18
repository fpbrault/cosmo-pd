import type { FxSlotType, LfoSyncDivision } from "@/lib/synth/bindings/synth";
import { getSyncCyclesPerBeat } from "./drawer-modules/syncDivisions";

// Repeatable texture keeps grain positions and crackles stable across renders.
function noise(i: number) {
	const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return 2 * (n - Math.floor(n)) - 1;
}

export function traceTiming(params: Record<string, unknown>, tempo: number) {
	const hz =
		(Math.max(1, tempo) / 60) *
		getSyncCyclesPerBeat(params.syncDivision as LfoSyncDivision);
	return {
		time: params.timeMode === "sync" ? 1 / hz : Number(params.time ?? 0.25),
		rate: params.rateMode === "sync" ? hz : Number(params.rate ?? 1),
	};
}

// Parameter sketches, independent of the audio and spectrum render loops.
export function trace(
	type: FxSlotType,
	params: Record<string, unknown>,
	tempo: number,
	offset = 0,
) {
	const value = (key: string, fallback = 0) =>
		typeof params[key] === "number" ? params[key] : fallback;
	const { time, rate } = traceTiming(params, tempo);
	const depth = value("depth", 1);
	const points = [];
	for (let i = 0; i <= 320; i++) {
		const x = i / 320;
		const phase = x * Math.PI * 2 * (1 + Math.sqrt(Math.max(0, rate)));
		const wave = Math.sin(phase);
		let y = wave;
		switch (type) {
			case "delay":
			case "grainDelay": {
				const grain = type === "grainDelay";
				const step = 14 + Math.sqrt(time) * 80;
				const tape = !grain && params.tapeMode;
				const warmth = tape ? value("warmth") : 0;
				const echo = Math.max(1, Math.round(i / step));
				const jitter = grain ? noise(echo) * value("scatter") * step * 0.32 : 0;
				const delta = i - step * echo - jitter;
				const width = grain
					? 3 + step * value("density") * 0.4
					: 1.4 + warmth * echo;
				const envelope =
					Math.exp(-Math.abs(delta) / width) *
					value("feedback", 0.4) ** (echo - 1);
				if (grain) {
					const pitch = 2 ** (value("pitchSemitones") / 12);
					const grains =
						Math.cos(delta * pitch * 0.55) + value("density") * 0.35 * noise(i);
					y = envelope * grains;
				} else {
					const shape = tape ? 1.6 / (1 + 0.2 * warmth * echo) : 2;
					y = -1 + (i === 0 ? 2 : shape * envelope);
				}
				break;
			}
			case "reverb":
			case "shimmerVerb": {
				const start = value("predelay") * 2 + value("distance") * 0.12;
				const elapsed = x - start;
				const tail = Math.exp((-elapsed * 4) / (0.15 + value("space", 0.5)));
				const reflection =
					1 - value("distance") * 0.6 * Math.exp(-elapsed * 12);
				const texture = Math.sin(
					(x - start) * 320 * (1.1 + value("character") * 0.9),
				);
				y =
					elapsed < 0
						? 0
						: reflection *
							tail *
							(texture * 0.8 + value("shimmer") * 0.65 * Math.sin(i * 2.7));
				break;
			}
			case "eq8Band": {
				const band = Math.min(6, Math.floor(x * 7));
				const a = value(`gainBand${band + 1}`),
					b = value(`gainBand${band + 2}`);
				y = (a + (b - a) * (x * 7 - band)) / 12;
				break;
			}
			case "multimodeFilter": {
				const center = Math.log10(Math.max(20, value("cutoffHz")) / 20) / 3;
				const d = (x - center) * (params.fourPole ? 42 : 20);
				const low = 1 / (1 + Math.exp(d));
				const peak = Math.exp(-d * d * 0.4);
				const pass =
					value("mode") === 1
						? 1 - low
						: value("mode") === 2
							? 4 * low * (1 - low)
							: low;
				y =
					-0.95 +
					1.2 * pass +
					0.8 * peak * value("resonance") +
					0.45 * value("drive") * Math.sqrt(pass);
				break;
			}
			case "distortion": {
				const gain = wave * (1 + value("drive") * 8);
				const mode = value("mode");
				const clip =
					mode === 0
						? Math.tanh(gain)
						: mode === 1
							? Math.max(-1, Math.min(1, gain))
							: Math.tanh(4 * gain + 0.6);
				y =
					wave * 0.45 * (1 - value("tone")) +
					clip * (0.55 + 0.45 * value("tone"));
				break;
			}
			case "wavefolder":
				y = Math.sin(
					wave * (0.55 + value("drive") * 1.6) * (1 + value("folds") * 6),
				);
				break;
			case "bitcrusher": {
				const levels = 2 ** value("bits", 4);
				const step = Math.max(1, Math.round(value("rateReduction", 1)));
				const held = Math.sin(
					((Math.floor(i / step) * step) / 320) * 4 * Math.PI,
				);
				y = Math.round(held * levels) / levels;
				break;
			}
			case "vibrato":
			case "tremolo": {
				const shape = value("waveform", type === "vibrato" ? 1 : 0);
				const saw = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
				const level = type === "vibrato" ? depth / 50 : depth;
				if (shape === 1) y = 2 * Math.abs(saw) - 1;
				else if (shape === 2 && type === "vibrato") y = saw;
				else if (shape === 3) y = -saw;
				else if (shape !== 0) y = Math.sign(wave);
				const onset = type === "vibrato" ? value("delay") / 6000 : 0;
				y *= level * (onset > 0 ? Math.min(1, x / onset) : 1);
				break;
			}
			case "phaser":
			case "flanger": {
				const feedback = value("feedback");
				const delay = value("delayMs", 2);
				const travel = wave * depth;
				const center =
					type === "flanger"
						? delay / 5 + (params.throughZero ? travel : 1 + travel)
						: 1 + travel;
				const interference = Math.cos(x * center * 24);
				y = (interference - feedback) / (1 - feedback * interference);
				break;
			}
			case "chorus":
				y = Math.sin(phase + offset * (0.3 + depth)) * 0.8;
				break;
			case "junoChorus": {
				const mode = value("mode");
				const slow = Math.sin(x * 8 + offset * 0.7);
				const fast = Math.sin(x * 18 + offset * 1.2);
				y = 0.8 * (mode === 0 ? slow : mode === 1 ? fast : (slow + fast) / 2);
				break;
			}
			case "phaseMod": {
				const amount = value("amount", value("intPmAmount")) * 5;
				const ratio = value("ratio", value("intPmRatio", 2));
				const mod = Math.sin(phase * ratio);
				y = Math.sin(phase + amount * mod);
				break;
			}
			case "ringMod":
				y = wave * Math.sin(x * Math.sqrt(value("carrierHz")) * 5);
				break;
			case "loFi": {
				const bend =
					phase +
					value("wow") * Math.cos(phase * 2) +
					value("flutter") * 0.32 * Math.sin(i * 0.55);
				const filter = value("filter");
				const grit =
					value("degrade") * 0.25 * Math.sin(i * 2) +
					value("noise") * 0.32 * noise(i);
				const pops =
					noise(i + 300) > 0.92 ? noise(i + 500) * value("crackle") : 0;
				const signal =
					Math.sin(bend) * (0.8 - 0.55 * Math.max(0, filter)) +
					(grit + pops) * (1 + 0.8 * filter);
				y = Math.tanh(signal * (1 + value("saturation") * 3));
				break;
			}
			default:
				y = wave * depth;
		}
		points.push(`${i},${(50 - 43 * Math.max(-1, Math.min(1, y))).toFixed(2)}`);
	}
	return points.join(" ");
}
