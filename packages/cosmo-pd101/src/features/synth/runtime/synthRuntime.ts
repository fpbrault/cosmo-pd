import type { RefObject } from "react";

export type ScopeFrame = {
	samples: Float32Array;
	sampleRate: number;
	hz: number;
	/** Monotonic audio-advance sequence counter (present on binary v2 frames). */
	seq?: number;
	/** Precomputed recent peak amplitude (present on binary v2 frames). */
	peak?: number;
	/** True when `samples` is already phase-locked & windowed by native Rust. */
	prewindowed?: boolean;
	/** Display cycle count represented by `samples` when `prewindowed` is true. */
	waveformCycles?: number;
	/** True when native analyzer reports silence. */
	silent?: boolean;
	/** Precomputed log-spaced 0..255 spectrum bins from native Rust FFT. */
	logSpectrumBins?: Uint8Array;
};

export type SynthScopeFrameSubscription = (
	onFrame: (frame: ScopeFrame) => void,
) => () => void;

export type SynthRuntime = {
	activeNotes: number[];
	noteVelocities?: Record<number, number>;
	noteAftertouch?: Record<number, number>;
	pitchBend: number;
	modWheel: number;
	sendNoteOn: (note: number, velocity?: number) => void;
	sendNoteOff: (note: number) => void;
	sendPitchBend: (value: number) => void;
	sendModWheel: (value: number) => void;
	sendPolyAftertouch: (note: number, pressure: number) => void;
	panic: () => void;
	audioContextState: "suspended" | "running" | "closed" | null;
	resumeAudio: () => void;
	effectivePitchHz: number;
	scopePerformanceMode?: "standard" | "constrained";
	analyserNodeRef: RefObject<AnalyserNode | null>;
	audioCtxRef: RefObject<AudioContext | null>;
	subscribeScopeFrames?: SynthScopeFrameSubscription;
};
