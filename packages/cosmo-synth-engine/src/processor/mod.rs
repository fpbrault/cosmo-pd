//! Top-level Cosmo PD-101 synthesizer engine.

extern crate alloc;

mod input;
mod notes;
mod process;
#[cfg(all(test, feature = "std"))]
mod retrigger;
pub mod state;
pub mod utils;

pub use self::input::{CosmoInputEvent, CosmoTimedInputEvent, CosmoTransportState};
pub use utils::midi_note_to_freq;

use alloc::sync::Arc;
use arrayvec::ArrayVec;
use core::array;

use crate::dsp_utils::random_hold_value;
use crate::envelope::{
    EnvelopeTimingCache, compute_env_level_norms, normalize_synth_params_envelopes_to_raw_if_human,
};
use crate::fx::FxChain;
use crate::module_presets;
use crate::params::{
    DEFAULT_VOICE_LIMIT, FxSlotConfig, FxSlotType, LineParams, MAX_VOICES, ModEnvRetrigMode,
    SynthParams,
};
use crate::render_cache::CompiledSynthParams;
use crate::simd::{SimdBackend, detect_simd_backend};
use crate::voice::{AdsrEnv, Voice};

pub use self::state::{
    MonoStackEntry, NoteEntry, RuntimeModEnvState, RuntimeModSources, RuntimeVoiceDebugState,
    RuntimeVoiceEnvState, RuntimeVoiceLineState,
};

#[derive(Debug, Clone, Copy)]
struct PendingMonoRetrigger {
    note: u8,
    frequency: f32,
    velocity: f32,
    source_voice_idx: usize,
    timeout_samples: u32,
    previous_sample: f32,
}

// Outgoing audio only. These slots never participate in note allocation,
// sustain, UI voice counts or voice selection for global modulation.
const MAX_STEAL_TAILS: usize = 4;

struct StealTail {
    voice: Voice,
    remaining: u32,
    length: u32,
}

/// The main synthesizer processor, managing voices, FX, modulation sources,
/// and the sample-by-sample audio process loop.
pub struct CosmoProcessor {
    pub voices: [Voice; MAX_VOICES],
    steal_tails: ArrayVec<StealTail, MAX_STEAL_TAILS>,
    pub fx: FxChain,
    pub active_notes: ArrayVec<NoteEntry, MAX_VOICES>,
    pub mono_stack: ArrayVec<MonoStackEntry, MAX_VOICES>,
    pub mono_held_notes: ArrayVec<u8, MAX_VOICES>,
    pending_mono_retrigger: Option<PendingMonoRetrigger>,
    pub sustain_on: bool,
    pub lfo_phase: f32,
    pub lfo2_phase: f32,
    pub random_phase: f32,
    pub random_step: i32,
    pub random_hold: f32,
    pub params: Arc<SynthParams>,
    pub sample_rate: f32,
    pub pitch_bend: f32,
    pub mod_wheel: f32,
    pub aftertouch: f32,
    pub macro1: f32,
    pub macro2: f32,
    pub macro3: f32,
    pub macro4: f32,
    pub note_on_counter: u64,
    pub last_runtime_mod_sources: RuntimeModSources,
    pub simd_backend: SimdBackend,
    host_transport_tempo_bpm: Option<f32>,
    host_transport_playing: bool,
    host_transport_position_beats: f64,
    compiled_params: CompiledSynthParams,
    compiled_params_dirty: bool,
    line1_scratch: LineParams,
    line2_scratch: LineParams,
    envelope_timing: EnvelopeTimingCache,
    voice_limit: usize,
    render_voice_limit: usize,
    global_velocity_curve: f32,
    pub shared_mod_env: AdsrEnv,
}

impl CosmoProcessor {
    /// Create a new processor with default parameters and FX state.
    pub fn new(sample_rate: f32) -> Self {
        let params = Arc::new(SynthParams::default());
        let compiled_params = CompiledSynthParams::from_params(params.as_ref());
        let mut proc = Self {
            voices: array::from_fn(|_| Voice::new()),
            steal_tails: ArrayVec::new(),
            fx: FxChain::new(sample_rate),
            active_notes: ArrayVec::new(),
            mono_stack: ArrayVec::new(),
            mono_held_notes: ArrayVec::new(),
            pending_mono_retrigger: None,
            sustain_on: false,
            lfo_phase: 0.0,
            lfo2_phase: 0.0,
            random_phase: 0.0,
            random_step: 0,
            random_hold: random_hold_value(0),
            params,
            sample_rate,
            pitch_bend: 0.0,
            mod_wheel: 0.0,
            aftertouch: 0.0,
            macro1: 0.0,
            macro2: 0.0,
            macro3: 0.0,
            macro4: 0.0,
            note_on_counter: 0,
            last_runtime_mod_sources: RuntimeModSources::default(),
            simd_backend: detect_simd_backend(),
            host_transport_tempo_bpm: None,
            host_transport_playing: false,
            host_transport_position_beats: 0.0,
            compiled_params,
            compiled_params_dirty: false,
            line1_scratch: LineParams::default(),
            line2_scratch: LineParams::default(),
            envelope_timing: EnvelopeTimingCache::new(sample_rate),
            voice_limit: DEFAULT_VOICE_LIMIT,
            render_voice_limit: DEFAULT_VOICE_LIMIT,
            global_velocity_curve: 0.0,
            shared_mod_env: AdsrEnv::default(),
        };
        proc.update_fx();
        proc
    }

    pub fn set_global_velocity_curve(&mut self, curve: f32) {
        self.global_velocity_curve = if curve.is_finite() {
            curve.clamp(-1.0, 1.0)
        } else {
            0.0
        };
    }

    pub fn global_velocity_curve(&self) -> f32 {
        self.global_velocity_curve
    }

    pub fn runtime_mod_sources(&self) -> RuntimeModSources {
        self.last_runtime_mod_sources
    }

    pub fn runtime_voice_debug_state(&self) -> Vec<RuntimeVoiceDebugState> {
        let mut output = Vec::with_capacity(self.voices.len());
        self.write_runtime_voice_debug_state(&mut output);
        output
    }

    pub fn write_runtime_voice_debug_state(&self, output: &mut Vec<RuntimeVoiceDebugState>) {
        output.resize(self.voices.len(), RuntimeVoiceDebugState::default());
        self.write_runtime_voice_debug_state_slice(output);
    }

    pub fn write_runtime_voice_debug_state_slice(
        &self,
        output: &mut [RuntimeVoiceDebugState],
    ) -> usize {
        let is_shared_mod_env = self.params.mod_env.retrig_mode != ModEnvRetrigMode::Poly;
        let shared_mod_env = RuntimeModEnvState {
            value: self.shared_mod_env.output,
            phase: self.shared_mod_env.phase(),
            releasing: self.shared_mod_env.is_releasing(),
            release_start: self.shared_mod_env.release_start(),
        };
        let count = output.len().min(self.voices.len());
        for (index, (slot, voice)) in output
            .iter_mut()
            .zip(self.voices.iter())
            .take(count)
            .enumerate()
        {
            *slot = RuntimeVoiceDebugState {
                index,
                active: !voice.is_silent,
                is_releasing: voice.is_releasing,
                sustained: voice.sustained,
                note: voice.note,
                env_note: voice.env_note,
                velocity: voice.velocity,
                frequency: voice.frequency,
                current_freq: voice.current_freq,
                target_freq: voice.target_freq,
                phase1: voice.phi1,
                phase2: voice.phi2,
                anti_click_fade: voice.anti_click_fade,
                anti_click_attack: voice.anti_click_attack,
                release_tail_level: voice.release_tail_level,
                mod_env: if is_shared_mod_env {
                    shared_mod_env
                } else {
                    RuntimeModEnvState {
                        value: voice.mod_env.output,
                        phase: voice.mod_env.phase(),
                        releasing: voice.mod_env.is_releasing(),
                        release_start: voice.mod_env.release_start(),
                    }
                },
                line1: RuntimeVoiceLineState {
                    dco: RuntimeVoiceEnvState {
                        value: voice.line1_env.dco.output,
                        step: voice.line1_env.dco.step,
                        releasing: voice.line1_env.dco.releasing,
                        step_pos: voice.line1_env.dco.step_pos,
                        prev_level: voice.line1_env.dco.prev_level,
                    },
                    dcw: RuntimeVoiceEnvState {
                        value: voice.line1_env.dcw.output,
                        step: voice.line1_env.dcw.step,
                        releasing: voice.line1_env.dcw.releasing,
                        step_pos: voice.line1_env.dcw.step_pos,
                        prev_level: voice.line1_env.dcw.prev_level,
                    },
                    dca: RuntimeVoiceEnvState {
                        value: voice.line1_env.dca.output,
                        step: voice.line1_env.dca.step,
                        releasing: voice.line1_env.dca.releasing,
                        step_pos: voice.line1_env.dca.step_pos,
                        prev_level: voice.line1_env.dca.prev_level,
                    },
                },
                line2: RuntimeVoiceLineState {
                    dco: RuntimeVoiceEnvState {
                        value: voice.line2_env.dco.output,
                        step: voice.line2_env.dco.step,
                        releasing: voice.line2_env.dco.releasing,
                        step_pos: voice.line2_env.dco.step_pos,
                        prev_level: voice.line2_env.dco.prev_level,
                    },
                    dcw: RuntimeVoiceEnvState {
                        value: voice.line2_env.dcw.output,
                        step: voice.line2_env.dcw.step,
                        releasing: voice.line2_env.dcw.releasing,
                        step_pos: voice.line2_env.dcw.step_pos,
                        prev_level: voice.line2_env.dcw.prev_level,
                    },
                    dca: RuntimeVoiceEnvState {
                        value: voice.line2_env.dca.output,
                        step: voice.line2_env.dca.step,
                        releasing: voice.line2_env.dca.releasing,
                        step_pos: voice.line2_env.dca.step_pos,
                        prev_level: voice.line2_env.dca.prev_level,
                    },
                },
            };
        }
        count
    }

    /// Copy FX-relevant fields from `self.params` into the `FxChain`.
    pub fn update_fx(&mut self) {
        self.fx.sync_from_params(self.params.as_ref());
    }

    pub(crate) fn rebuild_compiled_params(&mut self) {
        self.compiled_params = CompiledSynthParams::from_params(self.params.as_ref());
        self.compiled_params_dirty = false;
    }

    /// Copy a `SynthParams` snapshot into the processor.
    pub fn set_params(&mut self, mut params: SynthParams) {
        normalize_synth_params_envelopes_to_raw_if_human(&mut params);
        self.set_shared_params(Arc::new(params));
    }

    pub fn set_params_raw(&mut self, mut params: SynthParams) {
        compute_env_level_norms(&mut params);
        self.set_shared_params(Arc::new(params));
    }

    /// Clone parameter values into the processor for non-real-time callers.
    pub fn set_params_from_ref(&mut self, params: &SynthParams) {
        self.set_params(params.clone());
    }

    /// Swap in a pre-normalized shared parameter snapshot without cloning.
    pub fn set_shared_params(&mut self, params: Arc<SynthParams>) {
        self.set_voice_limit(params.voice_limit as usize);
        self.macro1 = params.macro1;
        self.macro2 = params.macro2;
        self.macro3 = params.macro3;
        self.macro4 = params.macro4;
        self.line1_scratch = params.line1;
        self.line2_scratch = params.line2;
        self.params = params;
        self.rebuild_compiled_params();
        self.update_fx();
    }

    /// Mutable parameter access for non-real-time mutation paths and tests.
    pub fn params_mut(&mut self) -> &mut SynthParams {
        self.compiled_params_dirty = true;
        Arc::make_mut(&mut self.params)
    }

    fn debug_assert_note_storage_bounds(&self) {
        debug_assert!(self.active_notes.len() <= MAX_VOICES);
        debug_assert!(self.mono_stack.len() <= MAX_VOICES);
        debug_assert!(self.mono_held_notes.len() <= MAX_VOICES);
        debug_assert_eq!(self.active_notes.capacity(), MAX_VOICES);
        debug_assert_eq!(self.mono_stack.capacity(), MAX_VOICES);
        debug_assert_eq!(self.mono_held_notes.capacity(), MAX_VOICES);
    }

    /// Silence every note immediately, including release and steal tails.
    /// Keep FX and controller settings intact on the audio thread.
    pub fn cut_voices(&mut self) {
        for voice in &mut self.voices {
            *voice = Voice::new();
        }
        self.steal_tails.clear();
        self.active_notes.clear();
        self.mono_stack.clear();
        self.mono_held_notes.clear();
        self.pending_mono_retrigger = None;
        self.sustain_on = false;
        self.render_voice_limit = self.voice_limit;
    }

    /// Clear effect tails and restore the current patch without replacing buffers.
    pub fn clear_effect_history(&mut self) {
        self.fx.clear_history(self.sample_rate);
        self.update_fx();
    }

    /// Hard reset runtime voice/FX state while keeping current parameters.
    pub fn reset_audio_state(&mut self) {
        self.cut_voices();
        self.clear_effect_history();
        self.lfo_phase = 0.0;
        self.lfo2_phase = 0.0;
        self.random_phase = 0.0;
        self.random_step = 0;
        self.random_hold = random_hold_value(0);
        self.pitch_bend = 0.0;
        self.mod_wheel = 0.0;
        self.aftertouch = 0.0;
        self.macro1 = 0.0;
        self.macro2 = 0.0;
        self.macro3 = 0.0;
        self.macro4 = 0.0;
        self.note_on_counter = 0;
        self.last_runtime_mod_sources = RuntimeModSources::default();
        self.simd_backend = detect_simd_backend();
        self.host_transport_tempo_bpm = None;
        self.host_transport_playing = false;
        self.host_transport_position_beats = 0.0;
        self.line1_scratch = self.params.line1;
        self.line2_scratch = self.params.line2;
        self.envelope_timing = EnvelopeTimingCache::new(self.sample_rate);
        self.rebuild_compiled_params();
    }

    /// Set which effect type occupies a given FX slot (0–5).
    pub fn set_fx_slot_type(&mut self, slot: usize, slot_type: FxSlotType) {
        if slot < 6 {
            self.params_mut().fx_slots[slot] = FxSlotConfig::default_for_type(slot_type);
            self.update_fx();
            self.rebuild_compiled_params();
        }
    }

    /// Return the current FX slot type layout.
    pub fn get_fx_slot_types(&self) -> [FxSlotType; 6] {
        core::array::from_fn(|i| self.params.fx_slots[i].slot_type())
    }

    /// Apply a named module preset to the current parameters.
    pub fn apply_module_preset(&mut self, module: &str, preset: &str) -> bool {
        let applied = module_presets::apply_module_preset(self.params_mut(), module, preset);
        if applied {
            self.update_fx();
            self.rebuild_compiled_params();
        }
        applied
    }

    /// Set pitch bend. `value` is normalised [-1.0, 1.0].
    pub fn set_pitch_bend(&mut self, value: f32) {
        self.pitch_bend = value.clamp(-1.0, 1.0);
    }

    /// Set mod wheel. `value` is normalised [0.0, 1.0].
    pub fn set_mod_wheel(&mut self, value: f32) {
        self.mod_wheel = value.clamp(0.0, 1.0);
    }

    /// Set aftertouch/channel pressure. `value` is normalised [0.0, 1.0].
    pub fn set_aftertouch(&mut self, value: f32) {
        self.aftertouch = value.clamp(0.0, 1.0);
        for voice in &mut self.voices {
            if voice.note.is_some() {
                voice.aftertouch = self.aftertouch;
            }
        }
    }

    /// Set polyphonic aftertouch for a specific MIDI note.
    /// `value` is normalised [0.0, 1.0].
    /// Also updates global aftertouch so the per-block mod matrix cache reflects the value.
    pub fn set_poly_aftertouch(&mut self, note: u8, value: f32) {
        let clamped = value.clamp(0.0, 1.0);
        for voice in &mut self.voices {
            if voice.note == Some(note) {
                voice.aftertouch = clamped;
            }
        }
        self.aftertouch = clamped;
    }

    /// Apply host transport timing for BPM-synced modulation.
    pub fn set_host_transport(&mut self, tempo_bpm: f32, playing: bool, position_beats: f64) {
        self.host_transport_tempo_bpm = tempo_bpm.is_finite().then_some(tempo_bpm.max(0.0));
        self.host_transport_playing = playing;
        if position_beats.is_finite() {
            self.host_transport_position_beats = position_beats;
        }
    }

    /// Clear any active host transport override and fall back to manual tempo.
    pub fn clear_host_transport(&mut self) {
        self.host_transport_tempo_bpm = None;
        self.host_transport_playing = false;
    }

    /// Maximum number of voices available for note allocation.
    /// Reflects the user's chosen polyphony limit, clamped to [MIN_VOICE_LIMIT, MAX_VOICES].
    pub fn active_voice_limit(&self) -> usize {
        self.voice_limit
    }

    /// Number of voices to actually render in the process loop.
    /// May temporarily exceed `active_voice_limit()` while release tails ring out above the limit.
    pub fn render_voice_limit(&self) -> usize {
        self.render_voice_limit
    }

    /// Set a new user-visible voice limit and recompute the render limit.
    /// Values outside [MIN_VOICE_LIMIT, MAX_VOICES] are clamped.
    /// When reducing, the render limit stays expanded until release tails
    /// above the limit finish ringing out.
    pub fn set_voice_limit(&mut self, limit: usize) {
        use crate::params::MIN_VOICE_LIMIT;
        let new_limit = limit.clamp(MIN_VOICE_LIMIT, MAX_VOICES);
        let old_limit = self.voice_limit;
        self.voice_limit = new_limit;
        if new_limit > old_limit {
            self.render_voice_limit = new_limit;
        } else {
            self.update_render_voice_limit();
        }
    }

    /// Scan voices above the voice limit and adjust the render limit down
    /// once release tails have finished.
    pub(crate) fn update_render_voice_limit(&mut self) {
        let start = self.voice_limit;
        let highest_active = self.voices[start..MAX_VOICES]
            .iter()
            .enumerate()
            .rev()
            .find(|(_, v)| !v.is_silent)
            .map(|(idx, _)| start + idx);
        self.render_voice_limit = match highest_active {
            Some(i) => i + 1,
            None => start,
        };
    }

    /// Set a macro knob value. `value` is normalised [0.0, 1.0].
    pub fn set_macro(&mut self, index: usize, value: f32) {
        let clamped = value.clamp(0.0, 1.0);
        match index {
            0 => self.macro1 = clamped,
            1 => self.macro2 = clamped,
            2 => self.macro3 = clamped,
            3 => self.macro4 = clamped,
            _ => {}
        }
    }

    pub fn all_notes_off(&mut self) {
        self.set_sustain(false);
        for note in 0u8..=127u8 {
            self.note_off(note);
        }
    }

    pub fn apply_input_event(&mut self, event: CosmoInputEvent) {
        input::apply_input_event(self, event);
    }

    pub fn apply_transport_state(&mut self, transport: CosmoTransportState) {
        input::apply_transport_state(self, transport);
    }

    pub fn process_block(
        &mut self,
        output: &mut [f32],
        events: &[CosmoTimedInputEvent],
        transport: CosmoTransportState,
    ) {
        input::process_block(self, output, events, transport);
    }

    /// Extra oscillator frames scheduled outside the normal voice slots for
    /// the next block. Sample-value fades do not render a second oscillator.
    pub fn steal_tail_frames(&self, frames: usize) -> usize {
        self.steal_tails
            .iter()
            .map(|tail| frames.min(tail.remaining as usize))
            .sum()
    }

    /// Apply a scalar to an exclusively owned render snapshot. This avoids
    /// copy-on-write, route recompilation and FX setup at audio rate.
    #[cfg(not(target_arch = "wasm32"))]
    pub fn try_set_render_parameter(&mut self, key: &str, value: f32) -> bool {
        let Some(params) = Arc::get_mut(&mut self.params) else {
            return false;
        };
        if !crate::params::set_parameter_value_by_key(params, key, value) {
            return false;
        }
        match key {
            "volume" => self.compiled_params.norm = crate::render_cache::compute_norm(params),
            "macro1" => self.macro1 = value,
            "macro2" => self.macro2 = value,
            "macro3" => self.macro3 = value,
            "macro4" => self.macro4 = value,
            _ => {}
        }
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::envelope_map::{EnvelopeKind, human_level_to_raw, human_rate_to_raw};
    use crate::params::{
        Algo, AlgoControlId, AlgoControlValueV1, DelayParams, EnvStep, FxSlotConfig, LineSelect,
        ModDestination, ModEnvMode, ModEnvRetrigMode, ModRoute, ModSource, PolyMode,
        ShimmerVerbParams, StepEnvData, VibratoParams,
    };

    fn active_voice_indices_for_note(proc: &CosmoProcessor, note: u8) -> Vec<usize> {
        proc.voices
            .iter()
            .enumerate()
            .filter_map(|(idx, voice)| {
                (voice.note == Some(note) && !voice.is_releasing && !voice.is_silent).then_some(idx)
            })
            .collect()
    }

    fn current_active_note(proc: &CosmoProcessor) -> Option<u8> {
        proc.active_notes.last().map(|entry| entry.note)
    }

    fn dca_step(level: u8, rate: u8) -> EnvStep {
        EnvStep {
            level: human_level_to_raw(EnvelopeKind::Dca, level),
            rate: human_rate_to_raw(EnvelopeKind::Dca, rate),
            level_norm: level as f32 / 99.0,
        }
    }

    fn configure_bright_poly_steal_patch(proc: &mut CosmoProcessor) {
        proc.set_voice_limit(1);
        proc.params_mut().poly_mode = PolyMode::Poly8;
        proc.params_mut().line_select = LineSelect::L1;
        proc.params_mut().line1.dca_base = 1.0;
        proc.params_mut().line1.dcw_base = 1.0;
        proc.params_mut().line1.algo = Algo::Saw;
        proc.params_mut().line1.dca_env = StepEnvData {
            steps: [
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
            ],
            sustain_step: 0,
            step_count: 2,
            loop_: false,
        };
    }

    fn process_until_pending_mono_retrigger_clears(proc: &mut CosmoProcessor) {
        let mut scratch = [0.0_f32; 1];
        for _ in 0..512 {
            if proc.pending_mono_retrigger.is_none() {
                break;
            }
            proc.process(&mut scratch);
        }
    }

    #[test]
    fn releasing_sustain_does_not_latch_old_voice_on_same_note_retrigger() {
        let mut proc = CosmoProcessor::new(48_000.0);
        let note = 60_u8;
        let freq = utils::midi_note_to_freq(note);

        proc.note_on(note, freq, 1.0);
        proc.set_sustain(true);
        proc.note_off(note);

        proc.note_on(note, freq, 1.0);

        proc.set_sustain(false);

        let active_voice_indices = active_voice_indices_for_note(&proc, note);
        assert_eq!(
            active_voice_indices.len(),
            1,
            "expected only the latest retriggered voice to remain active",
        );

        proc.note_off(note);
        let mut scratch = [0.0_f32; 128];
        for _ in 0..400 {
            proc.process(&mut scratch);
        }

        let lingering = active_voice_indices_for_note(&proc, note);
        assert!(
            lingering.is_empty(),
            "note should fully release after note-off and enough process cycles",
        );
    }

    #[test]
    fn lfo_rate_destination_changes_runtime_lfo_phase_advance() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_mod_wheel(1.0);
        proc.params_mut().mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::Lfo1Rate.into(),
            amount: 1.0,
            enabled: true,
        }];

        let base_rate = proc.params.lfo.rate;
        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        let expected_without_mod = base_rate / proc.sample_rate;
        assert!(proc.lfo_phase > expected_without_mod);
    }

    #[test]
    fn sync_lfo_uses_manual_tempo_when_host_transport_is_absent() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().tempo_bpm = 120.0;
        proc.params_mut().lfo.rate_mode = crate::params::LfoRateMode::Sync;
        proc.params_mut().lfo.sync_division = crate::params::LfoSyncDivision::Quarter;

        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        let expected_phase = 2.0 / 48_000.0;
        assert!((proc.lfo_phase - expected_phase).abs() < 1.0e-6);
    }

    #[test]
    fn sync_lfo_prefers_host_transport_tempo_when_available() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().tempo_bpm = 120.0;
        proc.params_mut().lfo.rate_mode = crate::params::LfoRateMode::Sync;
        proc.params_mut().lfo.sync_division = crate::params::LfoSyncDivision::Quarter;
        proc.set_host_transport(60.0, false, 0.0);

        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        let expected_phase = 1.0 / 48_000.0;
        assert!((proc.lfo_phase - expected_phase).abs() < 1.0e-6);
    }

    #[test]
    fn sync_random_uses_manual_tempo_when_host_transport_is_absent() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().tempo_bpm = 120.0;
        proc.params_mut().random.rate_mode = crate::params::LfoRateMode::Sync;
        proc.params_mut().random.sync_division = crate::params::LfoSyncDivision::Quarter;

        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        let expected_phase = 2.0 / 48_000.0;
        assert!((proc.random_phase - expected_phase).abs() < 1.0e-6);
    }

    #[test]
    fn fx_destination_route_does_not_break_processing() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_mod_wheel(1.0);
        proc.params_mut().mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::ChorusRate.into(),
            amount: 1.0,
            enabled: true,
        }];
        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        assert!(out[0].is_finite());
    }

    #[test]
    fn no_mod_matrix_rendering_remains_finite_and_nonzero() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_matrix.routes.clear();
        proc.note_on(60, utils::midi_note_to_freq(60), 1.0);

        let mut out = [0.0_f32; 256];
        proc.process(&mut out);

        assert!(out.iter().all(|sample| sample.is_finite()));
        assert!(out.iter().any(|sample| sample.abs() > 1e-6));
    }

    #[test]
    fn params_mut_fx_changes_sync_on_next_process() {
        let mut proc = CosmoProcessor::new(48_000.0);
        assert_eq!(proc.fx.slot_types[0], FxSlotType::Empty);

        proc.params_mut().fx_slots[0] = FxSlotConfig::Delay(DelayParams {
            enabled: true,
            time: 0.25,
            feedback: 0.4,
            mix: 0.5,
            tape_mode: false,
            warmth: 0.5,
            time_mode: crate::params::LfoRateMode::Hz,
            sync_division: crate::params::LfoSyncDivision::Quarter,
        });

        assert_eq!(proc.fx.slot_types[0], FxSlotType::Empty);

        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        assert_eq!(proc.fx.slot_types[0], FxSlotType::Delay);
    }

    #[test]
    fn set_shared_params_rebuilds_compiled_cz_controls() {
        let mut proc = CosmoProcessor::new(48_000.0);
        let mut params = SynthParams::default();
        params.line1.algo = Algo::Cz101;
        params.line1.algo_controls_a[0] = Some(AlgoControlValueV1 {
            id: AlgoControlId::Waveform1,
            value: 1.0,
        });
        params.line1.algo_controls_a[1] = Some(AlgoControlValueV1 {
            id: AlgoControlId::Waveform2,
            value: 2.0,
        });

        proc.set_shared_params(Arc::new(params));

        assert_eq!(
            proc.compiled_params.line1.primary.algo_for_cycle(0),
            Algo::Square
        );
        assert_eq!(
            proc.compiled_params.line1.primary.algo_for_cycle(1),
            Algo::Pulse
        );
    }

    #[test]
    fn modulated_algo_blend_changes_rendered_audio() {
        fn render_sum(mut params: SynthParams) -> f32 {
            let mut proc = CosmoProcessor::new(48_000.0);
            params.line_select = LineSelect::L1;
            params.line1.algo = Algo::Skew;
            params.line1.algo2 = Some(Algo::Saw);
            params.line1.algo_blend = 0.0;
            params.line1.dca_base = 0.9;
            params.line1.dcw_base = 0.7;
            proc.set_params(params);
            proc.set_mod_wheel(1.0);
            proc.note_on(60, utils::midi_note_to_freq(60), 1.0);

            let mut out = [0.0_f32; 512];
            proc.process(&mut out);
            out.iter().map(|sample| sample.abs()).sum()
        }

        let dry = SynthParams::default();
        let mut modded = SynthParams::default();
        modded.mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::Line1AlgoBlend.into(),
            amount: 1.0,
            enabled: true,
        }];

        let dry_sum = render_sum(dry);
        let modded_sum = render_sum(modded);

        assert!(
            (dry_sum - modded_sum).abs() > 1e-4,
            "expected line blend modulation to affect rendered audio"
        );
    }

    #[test]
    fn line2_detune_note_modulation_reaches_full_span() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_mod_wheel(1.0);
        proc.params_mut().mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::Line2DetuneNote.into(),
            amount: 1.0,
            enabled: true,
        }];
        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        assert_eq!(
            proc.line2_scratch.detune_note, 11.0,
            "line2 detune note should reach full +11 semitone span at 100% modulation",
        );
    }

    #[test]
    fn line2_detune_fine_modulation_reaches_full_span() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_mod_wheel(1.0);
        proc.params_mut().mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::Line2DetuneFine.into(),
            amount: 1.0,
            enabled: true,
        }];
        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        assert_eq!(
            proc.line2_scratch.detune_fine, 60.0,
            "line2 detune fine should reach full +60 span at 100% modulation",
        );
    }

    #[test]
    fn modulated_delay_mix_changes_rendered_audio_when_base_mix_is_zero() {
        fn render_sum(with_route: bool) -> f32 {
            let mut proc = CosmoProcessor::new(48_000.0);
            proc.params_mut().line_select = LineSelect::L1;
            proc.params_mut().line1.dca_base = 1.0;
            proc.params_mut().line1.dcw_base = 0.8;
            proc.params_mut().line1.algo = Algo::Skew;
            proc.params_mut().fx_slots[0] = FxSlotConfig::Delay(DelayParams {
                enabled: true,
                time: 0.1,
                feedback: 0.6,
                mix: 0.0,
                tape_mode: false,
                warmth: 0.5,
                time_mode: crate::params::LfoRateMode::Hz,
                sync_division: crate::params::LfoSyncDivision::Quarter,
            });
            if with_route {
                proc.params_mut().mod_matrix.routes = vec![ModRoute {
                    source: ModSource::ModWheel,
                    destination: ModDestination::DelayMix.into(),
                    amount: 1.0,
                    enabled: true,
                }];
                proc.set_mod_wheel(1.0);
            }
            proc.update_fx();
            proc.note_on(60, utils::midi_note_to_freq(60), 1.0);
            let mut out = [0.0_f32; 1024];
            proc.process(&mut out);
            out.iter().map(|sample| sample.abs()).sum()
        }

        let dry = render_sum(false);
        let modded = render_sum(true);
        assert!(
            (modded - dry).abs() > 1e-3,
            "delay mix modulation should alter rendered output when base mix is zero",
        );
    }

    #[test]
    fn modulated_reverb_mix_changes_rendered_audio_when_base_mix_is_zero() {
        fn render_sum(with_route: bool) -> f32 {
            let mut proc = CosmoProcessor::new(48_000.0);
            proc.params_mut().line_select = LineSelect::L1;
            proc.params_mut().line1.dca_base = 1.0;
            proc.params_mut().line1.dcw_base = 0.8;
            proc.params_mut().line1.algo = Algo::Skew;
            proc.params_mut().fx_slots[0] = FxSlotConfig::Reverb(crate::params::ReverbParams {
                enabled: true,
                mix: 0.0,
                space: 0.8,
                predelay: 0.02,
                distance: 0.3,
                character: 0.65,
            });
            if with_route {
                proc.params_mut().mod_matrix.routes = vec![ModRoute {
                    source: ModSource::ModWheel,
                    destination: ModDestination::ReverbMix.into(),
                    amount: 1.0,
                    enabled: true,
                }];
                proc.set_mod_wheel(1.0);
            }
            proc.update_fx();
            proc.note_on(60, utils::midi_note_to_freq(60), 1.0);
            let mut out = [0.0_f32; 1024];
            proc.process(&mut out);
            out.iter().map(|sample| sample.abs()).sum()
        }

        let dry = render_sum(false);
        let modded = render_sum(true);
        assert!(
            (modded - dry).abs() > 1e-3,
            "reverb mix modulation should alter rendered output when base mix is zero",
        );
    }

    #[test]
    fn mono_releasing_previous_note_is_not_restored_after_new_note_off() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        let note_a = 60_u8;
        let note_b = 64_u8;
        let freq_a = utils::midi_note_to_freq(note_a);
        let freq_b = utils::midi_note_to_freq(note_b);

        proc.note_on(note_a, freq_a, 1.0);
        proc.note_off(note_a);
        assert!(proc.voices[0].is_releasing);

        proc.note_on(note_b, freq_b, 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);
        let active_b = active_voice_indices_for_note(&proc, note_b);
        assert_eq!(active_b.len(), 1, "expected one active voice for note B");
        let b_idx = active_b[0];
        assert!(!proc.voices[b_idx].is_releasing);

        proc.note_off(note_b);
        assert!(proc.voices[b_idx].is_releasing);

        let active_a = active_voice_indices_for_note(&proc, note_a);
        assert!(
            active_a.is_empty(),
            "old note A should not be restored as an active note after releasing B"
        );
    }

    #[test]
    fn poly_sustain_steals_oldest_sounding_voice_first() {
        let mut proc = CosmoProcessor::new(48_000.0);
        let notes: Vec<u8> = (60_u8..60_u8 + MAX_VOICES as u8).collect();

        for &note in &notes {
            proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        }

        proc.set_sustain(true);
        proc.note_off(notes[0]);

        let replacement = 84_u8;
        proc.note_on(replacement, utils::midi_note_to_freq(replacement), 1.0);

        assert!(
            proc.voices.iter().all(|voice| voice.note != Some(notes[0])),
            "oldest sounding sustained note should be stolen first"
        );
        assert_eq!(active_voice_indices_for_note(&proc, replacement).len(), 1);
    }

    #[test]
    fn poly_voice_steal_follows_the_outgoing_waveform_into_a_quiet_attack() {
        for (rate, length) in [(44100., 176), (48000., 192), (96000., 384)] {
            let mut proc = CosmoProcessor::new(rate);
            let mut control = CosmoProcessor::new(rate);
            for synth in [&mut proc, &mut control] {
                configure_bright_poly_steal_patch(synth);
                synth.params_mut().fx_slots = [const { FxSlotConfig::Empty }; 6];
                synth.note_on(60, midi_note_to_freq(60), 1.);
                synth.process(&mut [0.; 2048]);
            }
            proc.note_on(67, midi_note_to_freq(67), 0.01);
            assert_eq!(proc.find_voice_for_note(67), Some(0));
            assert_eq!(proc.steal_tails.len(), 1);
            assert_eq!(proc.steal_tails[0].remaining, length);
            let mut peak = 0.0_f32;
            for frame in 0..=length {
                let mut actual = [0.];
                let mut old = [0.];
                proc.process(&mut actual);
                control.process(&mut old);
                peak = peak.max(old[0].abs());
                // The public output now combines two voices. Verify each sample
                // against an uninterrupted oscillator through both endpoints.
                let t = frame as f32 / length as f32;
                let gain = 1.0 - t * t * (3.0 - 2.0 * t);
                let incoming = proc.voices[0].last_output_sample * proc.compiled_params.norm;
                let expected = old[0] * gain + incoming;
                assert!(
                    (actual[0] - expected).abs() < 1e-5,
                    "{rate} Hz frame {frame}"
                );
                if frame == 0 {
                    assert_eq!(actual, old);
                }
            }
            assert!(peak > 0.01);
            assert!(proc.steal_tails.is_empty());
            assert_eq!(proc.voices[0].voice_steal_fade, 0);
        }
    }

    #[test]
    fn preset_panic_cuts_held_released_sustained_and_stolen_voices() {
        let mut proc = CosmoProcessor::new(48_000.);
        proc.set_voice_limit(3);
        for note in 60..63 {
            proc.note_on(note, midi_note_to_freq(note), 1.);
        }
        proc.process(&mut [0.; 2048]);
        proc.note_off(61);
        proc.set_sustain(true);
        proc.note_off(62);
        proc.note_on(64, midi_note_to_freq(64), 1.);
        assert!(!proc.steal_tails.is_empty());

        let mut next = (*proc.params).clone();
        next.volume = 0.7;
        proc.set_params_raw(next.clone());
        let mut output = [0.; 64];
        proc.process(&mut output);
        assert!(output.iter().any(|sample| sample.abs() > 0.0001));

        proc.apply_input_event(CosmoInputEvent::Panic);
        proc.set_params_raw(next);
        proc.process(&mut output);
        assert_eq!(output, [0.; 64]);
        assert!(!proc.sustain_on);
        assert!(proc.steal_tails.is_empty());
        proc.note_on(64, midi_note_to_freq(64), 1.);
        proc.process(&mut [0.; 2048]);
        proc.process(&mut output);
        assert!(output.iter().any(|sample| sample.abs() > 0.0001));
    }

    #[test]
    fn steals_keep_oldest_first_even_with_younger_releases_and_a_full_tail_pool() {
        let mut proc = CosmoProcessor::new(48000.);
        proc.set_voice_limit(8);
        for note in 48..56 {
            proc.note_on(note, midi_note_to_freq(note), 1.);
        }
        proc.process(&mut [0.; 2048]);
        proc.note_off(55);
        for idx in 0..8 {
            let note = 72 + idx as u8;
            let previous = proc.voices[idx].last_output_sample;
            proc.note_on(note, midi_note_to_freq(note), 0.7);
            assert_eq!(proc.find_voice_for_note(note), Some(idx));
            if idx >= MAX_STEAL_TAILS {
                assert_eq!(proc.voices[idx].voice_steal_fade_sample, previous);
            }
        }
        assert_eq!(proc.steal_tails.len(), MAX_STEAL_TAILS);
        assert_eq!(proc.steal_tail_frames(128), MAX_STEAL_TAILS * 128);
        proc.process(&mut [0.; 32]);
        assert_eq!(proc.steal_tail_frames(256), MAX_STEAL_TAILS * (192 - 32));
        proc.note_on(88, midi_note_to_freq(88), 1.);
        assert_eq!(proc.find_voice_for_note(88), Some(0));
        assert_eq!(proc.steal_tails.len(), MAX_STEAL_TAILS);
        proc.reset_audio_state();
        assert!(proc.steal_tails.is_empty());
        assert_eq!(proc.steal_tail_frames(128), 0);
        let mut output = [1.; 256];
        proc.process(&mut output);
        assert_eq!(output, [0.; 256]);
    }

    #[test]
    fn same_note_note_on_retriggers_active_voice() {
        let mut proc = CosmoProcessor::new(48_000.0);
        let note = 60_u8;

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("missing first active note");

        let mut scratch = [0.0_f32; 32];
        proc.process(&mut scratch);
        let previous_step_pos = proc.voices[voice_idx].line1_env.dca.step_pos;

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);

        assert_eq!(proc.find_voice_for_note(note), Some(voice_idx));
        assert!(
            proc.voices[voice_idx].line1_env.dca.step_pos < previous_step_pos,
            "same-note note-on should retrigger the active voice",
        );
    }

    #[test]
    fn retriggering_bright_voice_preserves_dcw_smoothing_state() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().line_select = LineSelect::L1;
        proc.params_mut().line1.dcw_base = 1.0;
        proc.params_mut().line1.dca_base = 1.0;
        proc.params_mut().line1.algo = Algo::Saw;

        let note = 60_u8;
        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("missing bright voice");

        let mut scratch = [0.0_f32; 64];
        proc.process(&mut scratch);
        let prev_smoothed_dcw = proc.voices[voice_idx].smoothed_dcw1;
        assert!(
            prev_smoothed_dcw > 0.1,
            "expected bright voice to build DCW state"
        );

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);

        assert!(
            proc.voices[voice_idx].smoothed_dcw1 >= prev_smoothed_dcw * 0.9,
            "retrigger should preserve most of the live DCW smoothing state",
        );
    }

    #[test]
    fn poly_sustain_same_note_retrigger_allocates_new_voice() {
        let mut proc = CosmoProcessor::new(48_000.0);
        let note = 60_u8;

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        let original_voice_idx = proc.find_voice_for_note(note).expect("missing first note");

        proc.set_sustain(true);
        proc.note_off(note);
        assert!(proc.voices[original_voice_idx].sustained);

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);

        let retriggered_voice_idx = proc
            .find_voice_for_note(note)
            .expect("missing retriggered note");
        assert_ne!(retriggered_voice_idx, original_voice_idx);
        assert_eq!(
            proc.voices
                .iter()
                .filter(|voice| voice.note == Some(note) && !voice.is_silent)
                .count(),
            2,
            "poly sustain retrigger should overlap the old sustained note with a fresh voice",
        );
    }

    #[test]
    fn poly_sustain_same_note_retrigger_steals_oldest_other_voice_when_full() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_voice_limit(MAX_VOICES);
        let notes: Vec<u8> = (60_u8..60_u8 + MAX_VOICES as u8).collect();

        for &note in &notes {
            proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        }

        let sustained_note = notes[0];
        proc.set_sustain(true);
        proc.note_off(sustained_note);

        proc.note_on(
            sustained_note,
            utils::midi_note_to_freq(sustained_note),
            1.0,
        );

        assert_eq!(
            proc.voices
                .iter()
                .filter(|voice| voice.note == Some(sustained_note) && !voice.is_silent)
                .count(),
            2,
            "retriggered note should overlap with its sustained predecessor even when voices are full",
        );
        assert!(
            proc.voices.iter().all(|voice| voice.note != Some(notes[1])),
            "oldest other voice should be stolen before the sustained same-note voice",
        );
    }

    #[test]
    fn mono_release_falls_back_to_most_recent_still_held_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        for note in [60_u8, 62_u8, 65_u8] {
            proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
            process_until_pending_mono_retrigger_clears(&mut proc);
        }
        assert_eq!(current_active_note(&proc), Some(65));

        proc.note_off(62);
        assert_eq!(current_active_note(&proc), Some(65));

        proc.note_off(65);
        assert!(
            proc.pending_mono_retrigger.is_some(),
            "fallback to the previous held note should wait for the mono retrigger gate",
        );
        assert_eq!(current_active_note(&proc), None);
        process_until_pending_mono_retrigger_clears(&mut proc);
        assert_eq!(current_active_note(&proc), Some(60));
    }

    #[test]
    fn mono_current_note_release_fallback_is_delayed_until_process() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        let first_note = 60_u8;
        let second_note = 64_u8;
        proc.note_on(first_note, utils::midi_note_to_freq(first_note), 1.0);
        proc.note_on(second_note, utils::midi_note_to_freq(second_note), 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);
        assert_eq!(current_active_note(&proc), Some(second_note));

        proc.note_off(second_note);

        assert!(
            proc.pending_mono_retrigger.is_some(),
            "held-note fallback should not restore the older voice immediately",
        );
        assert_eq!(current_active_note(&proc), None);

        process_until_pending_mono_retrigger_clears(&mut proc);

        assert_eq!(current_active_note(&proc), Some(first_note));
    }

    #[test]
    fn mono_non_current_note_release_does_not_change_current_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        for note in [60_u8, 67_u8, 64_u8, 62_u8] {
            proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
            process_until_pending_mono_retrigger_clears(&mut proc);
        }
        assert_eq!(current_active_note(&proc), Some(62));

        proc.note_off(67);
        assert_eq!(current_active_note(&proc), Some(62));
    }

    #[test]
    fn mono_portamento_legato_reuses_sustained_voice() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().portamento.enabled = true;
        proc.params_mut().portamento.time = 0.1;

        let first_note = 60_u8;
        proc.note_on(first_note, utils::midi_note_to_freq(first_note), 1.0);
        let original_voice_idx = proc
            .find_voice_for_note(first_note)
            .expect("missing first note");

        let mut scratch = [0.0_f32; 32];
        proc.process(&mut scratch);
        let previous_step_pos = proc.voices[original_voice_idx].line1_env.dca.step_pos;

        proc.set_sustain(true);
        proc.note_off(first_note);

        let next_note = 67_u8;
        proc.note_on(next_note, utils::midi_note_to_freq(next_note), 1.0);

        let reused_voice_idx = proc
            .find_voice_for_note(next_note)
            .expect("missing legato note");
        assert_eq!(reused_voice_idx, original_voice_idx);
        assert_eq!(proc.voices[reused_voice_idx].note, Some(next_note));
        assert_eq!(proc.voices[reused_voice_idx].glide_progress, 0.0);
        assert!(
            proc.voices[reused_voice_idx].line1_env.dca.step_pos >= previous_step_pos,
            "legato takeover should not retrigger the envelope from zero",
        );
    }

    #[test]
    fn mono_without_portamento_retriggers_when_taking_over_sustained_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        let first_note = 60_u8;
        proc.note_on(first_note, utils::midi_note_to_freq(first_note), 1.0);
        let original_voice_idx = proc
            .find_voice_for_note(first_note)
            .expect("missing first note");

        let mut scratch = [0.0_f32; 32];
        proc.process(&mut scratch);
        let previous_step_pos = proc.voices[original_voice_idx].line1_env.dca.step_pos;

        proc.set_sustain(true);
        proc.note_off(first_note);

        let next_note = 67_u8;
        proc.note_on(next_note, utils::midi_note_to_freq(next_note), 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);

        let active_voice_idx = proc
            .find_voice_for_note(next_note)
            .expect("missing retriggered note");
        assert_eq!(active_voice_idx, original_voice_idx);
        assert!(
            proc.voices[active_voice_idx].line1_env.dca.step_pos < previous_step_pos,
            "non-portamento takeover should retrigger the envelope",
        );
    }

    #[test]
    fn mono_sustain_same_note_retrigger_queues_until_process() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        let note = 60_u8;

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        let voice_idx = proc.find_voice_for_note(note).expect("missing first note");
        proc.set_sustain(true);
        proc.note_off(note);

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);

        assert!(proc.pending_mono_retrigger.is_some());
        assert!(proc.active_notes.is_empty());
        assert!(proc.voices[voice_idx].is_releasing);
    }

    #[test]
    fn mono_sustain_same_note_retrigger_fires_after_zero_cross_or_timeout() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().line_select = LineSelect::L1;
        proc.params_mut().line1.dca_base = 1.0;
        proc.params_mut().line1.algo = Algo::Saw;
        let note = 60_u8;

        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);
        proc.set_sustain(true);
        proc.note_off(note);
        proc.note_on(note, utils::midi_note_to_freq(note), 1.0);

        let mut scratch = [0.0_f32; 1];
        for _ in 0..512 {
            proc.process(&mut scratch);
            if proc.pending_mono_retrigger.is_none() {
                break;
            }
        }

        assert!(proc.pending_mono_retrigger.is_none());
        assert_eq!(current_active_note(&proc), Some(note));
    }

    #[test]
    fn mono_sustain_release_does_not_restore_displaced_held_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        let low_note = 60_u8;
        let high_note = 67_u8;

        proc.note_on(low_note, utils::midi_note_to_freq(low_note), 1.0);
        proc.set_sustain(true);
        proc.note_on(high_note, utils::midi_note_to_freq(high_note), 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);
        proc.note_off(high_note);

        assert!(proc.active_notes.is_empty());
        assert_eq!(
            proc.voices
                .iter()
                .filter(|voice| voice.note == Some(high_note) && voice.sustained)
                .count(),
            1,
        );

        proc.set_sustain(false);

        assert!(
            active_voice_indices_for_note(&proc, low_note).is_empty(),
            "pedal-up should not resurrect the displaced held note",
        );
    }

    #[test]
    fn random_rate_destination_changes_random_phase_advance() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_mod_wheel(1.0);
        proc.params_mut().mod_matrix.routes = vec![ModRoute {
            source: ModSource::ModWheel,
            destination: ModDestination::RandomRate.into(),
            amount: 1.0,
            enabled: true,
        }];

        let base_rate = proc.params.random.rate;
        let mut out = [0.0_f32; 1];
        proc.process(&mut out);

        let expected_without_mod = base_rate / proc.sample_rate;
        assert!(proc.random_phase > expected_without_mod);
    }

    #[test]
    fn one_shot_envelope_voice_auto_releases_without_note_off() {
        fn dca_step(level: u8, rate: u8) -> EnvStep {
            EnvStep {
                level: human_level_to_raw(EnvelopeKind::Dca, level),
                rate: human_rate_to_raw(EnvelopeKind::Dca, rate),
                level_norm: level as f32 / 99.0,
            }
        }

        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().line_select = LineSelect::L1;
        proc.params_mut().line1.dca_env = StepEnvData {
            steps: [
                dca_step(99, 99),
                dca_step(0, 99),
                dca_step(0, 99),
                dca_step(0, 99),
                dca_step(0, 99),
                dca_step(0, 99),
                dca_step(0, 99),
                dca_step(0, 99),
            ],
            sustain_step: 1,
            step_count: 2,
            loop_: false,
        };

        let note = 60_u8;
        let freq = utils::midi_note_to_freq(note);
        proc.note_on(note, freq, 1.0);

        let mut scratch = [0.0_f32; 128];
        for _ in 0..128 {
            proc.process(&mut scratch);
        }

        let still_active = proc.voices.iter().any(|voice| !voice.is_silent);
        assert!(
            !still_active,
            "one-shot voice should auto-release at envelope end"
        );
    }

    #[test]
    fn note_storage_remains_bounded_after_repeated_retriggers() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;

        for step in 0..256 {
            let note = 60_u8 + (step % 8) as u8;
            let freq = utils::midi_note_to_freq(note);
            proc.note_on(note, freq, 1.0);
            if step % 2 == 0 {
                proc.note_off(note);
            }
        }

        assert!(proc.active_notes.len() <= MAX_VOICES);
        assert!(proc.mono_stack.len() <= MAX_VOICES);
        assert!(proc.active_notes.capacity() >= MAX_VOICES);
        assert!(proc.mono_stack.capacity() >= MAX_VOICES);
    }

    #[test]
    fn mini_keyboard_drag_note_switch_keeps_peak_delta_bounded() {
        fn dca_step(level: u8, rate: u8) -> EnvStep {
            EnvStep {
                level: human_level_to_raw(EnvelopeKind::Dca, level),
                rate: human_rate_to_raw(EnvelopeKind::Dca, rate),
                level_norm: level as f32 / 99.0,
            }
        }

        fn dcw_step(level: u8, rate: u8) -> EnvStep {
            EnvStep {
                level: human_level_to_raw(EnvelopeKind::Dcw, level),
                rate: human_rate_to_raw(EnvelopeKind::Dcw, rate),
                level_norm: level as f32 / 99.0,
            }
        }

        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().line_select = LineSelect::L2;
        proc.params_mut().line2.dcw_key_follow = 2.0;
        proc.params_mut().line2.dca_key_follow = 2.0;
        proc.params_mut().line2.dca_env = StepEnvData {
            steps: [
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
                dca_step(99, 99),
            ],
            sustain_step: 0,
            step_count: 2,
            loop_: false,
        };
        proc.params_mut().line2.dcw_env = StepEnvData {
            steps: [
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
                dcw_step(80, 99),
            ],
            sustain_step: 0,
            step_count: 2,
            loop_: false,
        };

        proc.params_mut().portamento.enabled = true;
        proc.params_mut().portamento.time = 0.1;
        proc.params_mut().fx_slots = [
            FxSlotConfig::Vibrato(VibratoParams {
                enabled: true,
                waveform: 1,
                rate: 40.0,
                depth: 5.895899,
                delay: 600.0,
                rate_mode: crate::params::LfoRateMode::Hz,
                sync_division: crate::params::LfoSyncDivision::Quarter,
            }),
            FxSlotConfig::Empty,
            FxSlotConfig::Empty,
            FxSlotConfig::Empty,
            FxSlotConfig::Delay(DelayParams {
                enabled: true,
                time: 0.5151404,
                feedback: 0.46,
                mix: 0.34496948,
                tape_mode: true,
                warmth: 0.72,
                time_mode: crate::params::LfoRateMode::Hz,
                sync_division: crate::params::LfoSyncDivision::Quarter,
            }),
            FxSlotConfig::ShimmerVerb(ShimmerVerbParams {
                enabled: true,
                shimmer: 0.85,
                space: 0.95,
                mix: 0.1144397,
            }),
        ];
        proc.update_fx();

        let mut peak_delta = 0.0_f32;
        let mut peak_curvature = 0.0_f32;
        let mut prev = 0.0_f32;
        let mut prev_delta = 0.0_f32;
        let mut block = [0.0_f32; 1];

        let mut current_note = 60_u8;
        proc.note_on(current_note, utils::midi_note_to_freq(current_note), 1.0);
        for _ in 0..32 {
            proc.process(&mut block);
            let delta = block[0] - prev;
            peak_delta = peak_delta.max((delta).abs());
            peak_curvature = peak_curvature.max((delta - prev_delta).abs());
            prev_delta = delta;
            prev = block[0];
        }

        for step in 0..192 {
            let next_note = 48 + (step % 24) as u8;
            if next_note != current_note {
                // Mirror mini-keyboard drag behavior: release old note and
                // trigger the new one in immediate succession.
                proc.note_off(current_note);
                proc.note_on(next_note, utils::midi_note_to_freq(next_note), 1.0);
                current_note = next_note;
            }

            proc.process(&mut block);
            let delta = block[0] - prev;
            peak_delta = peak_delta.max((delta).abs());
            peak_curvature = peak_curvature.max((delta - prev_delta).abs());
            prev_delta = delta;
            prev = block[0];
        }

        proc.note_off(current_note);
        for _ in 0..64 {
            proc.process(&mut block);
            let delta = block[0] - prev;
            peak_delta = peak_delta.max((delta).abs());
            peak_curvature = peak_curvature.max((delta - prev_delta).abs());
            prev_delta = delta;
            prev = block[0];
        }

        assert!(peak_delta.is_finite());
        assert!(peak_curvature.is_finite());
        assert!(
            peak_delta < 0.02,
            "mini-keyboard drag transient too sharp (peak delta = {peak_delta})"
        );
        assert!(
            peak_curvature < 0.03,
            "mini-keyboard drag click-like curvature too high (peak curvature = {peak_curvature})"
        );
    }

    #[test]
    fn mono_legato_preserves_mod_env_on_overlapping_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().mod_env.retrig_mode = ModEnvRetrigMode::Legato;
        proc.params_mut().mod_env.attack = 0.0;
        proc.params_mut().mod_env.decay = 0.5;
        proc.params_mut().mod_env.sustain = 0.7;
        proc.params_mut().mod_env.release = 0.5;

        let first_note = 60_u8;
        proc.note_on(first_note, midi_note_to_freq(first_note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(first_note)
            .expect("missing first note");

        let mut scratch = [0.0_f32; 1];
        for _ in 0..1024 {
            proc.process(&mut scratch);
        }
        let held = proc.voices[voice_idx].mod_env.output;
        assert!(
            held > 0.0,
            "mod env should be in decay/sustain (>0) before overlap, got {held}",
        );

        let next_note = 67_u8;
        proc.note_on(next_note, midi_note_to_freq(next_note), 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);

        let preserved = proc.voices[voice_idx].mod_env.output;
        assert!(
            preserved > 0.0,
            "legato overlap should preserve mod env (not reset to zero), got {preserved}",
        );
    }

    #[test]
    fn mono_default_retrig_resets_mod_env_on_overlapping_note() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().mod_env.attack = 0.0;
        proc.params_mut().mod_env.decay = 0.5;
        proc.params_mut().mod_env.sustain = 0.7;
        proc.params_mut().mod_env.release = 0.5;

        let first_note = 60_u8;
        proc.note_on(first_note, midi_note_to_freq(first_note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(first_note)
            .expect("missing first note");

        let mut scratch = [0.0_f32; 1];
        for _ in 0..1024 {
            proc.process(&mut scratch);
        }
        let held = proc.voices[voice_idx].mod_env.output;
        assert!(held > 0.0, "mod env should be > 0 before overlap");

        let next_note = 67_u8;
        proc.note_on(next_note, midi_note_to_freq(next_note), 1.0);
        process_until_pending_mono_retrigger_clears(&mut proc);

        let retrigged = proc.voices[voice_idx].mod_env.output;
        assert!(
            retrigged < held,
            "default mono retrig should restart mod env from a lower value (retrigged={retrigged}, held={held})",
        );
    }

    #[test]
    fn adsr_mod_env_releases_over_time_after_note_off() {
        let mut proc = CosmoProcessor::new(48_000.0);
        // Default Poly retrig, ADSR with generous release time
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.1;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let note = 60_u8;
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("voice should be active");

        // Process past attack+decay into sustain
        let sustain_samples = ((0.001 + 0.1) * proc.sample_rate) as usize + 100;
        let mut scratch = [0.0_f32; 64];
        for _ in 0..sustain_samples / 64 + 1 {
            proc.process(&mut scratch);
        }

        let pre_release = proc.voices[voice_idx].mod_env.output;
        assert!(
            (pre_release - 0.5).abs() < 0.01,
            "mod env should be at sustain level before note-off, got {pre_release}",
        );

        // Note-off → should start releasing at release rate
        proc.note_off(note);

        // Process a few samples — output should drop from sustain
        proc.process(&mut scratch);
        let one_block = proc.voices[voice_idx].mod_env.output;
        assert!(
            one_block < pre_release,
            "mod env should decrease after note-off: {one_block} >= {pre_release}",
        );

        // Process enough samples for a full release (release=0.2s = 9600 @ 48kHz)
        // Add margin — should hit zero within 0.25s
        let release_samples = (0.25 * proc.sample_rate) as usize;
        for _ in 0..release_samples / 64 + 1 {
            proc.process(&mut scratch);
        }

        let after_release = proc.voices[voice_idx].mod_env.output;
        assert!(
            after_release.abs() < 1e-4,
            "mod env should reach near-zero after full release time, got {after_release}",
        );
    }

    #[test]
    fn adsr_release_during_decay_jumps_to_sustain() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.3;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let note = 60_u8;
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("voice should be active");

        // Process just past attack into decay (0.005s = ~240 samples)
        let midway_samples = (0.005 * proc.sample_rate) as usize;
        let mut scratch = [0.0_f32; 64];
        for _ in 0..midway_samples / 64 + 1 {
            proc.process(&mut scratch);
        }

        // Should still be in decay, above sustain
        let decay_level = proc.voices[voice_idx].mod_env.output;
        assert!(
            decay_level > 0.5 && decay_level < 1.0,
            "should be in decay (between 0.5 and 1.0), got {decay_level}",
        );

        // Note-off during decay — should jump to sustain level 0.5
        proc.note_off(note);

        proc.process(&mut scratch);
        let release_start = proc.voices[voice_idx].mod_env.output;
        assert!(
            (release_start - 0.5).abs() < 0.01,
            "release should jump to sustain level (0.5), got {release_start}",
        );

        // After full release (0.2s), should be near zero
        let release_samples = (0.3 * proc.sample_rate) as usize;
        for _ in 0..release_samples / 64 + 1 {
            proc.process(&mut scratch);
        }
        let after = proc.voices[voice_idx].mod_env.output;
        assert!(
            after.abs() < 1e-4,
            "mod env should reach zero after release time, got {after}",
        );
    }

    #[test]
    fn adsr_release_during_attack_jumps_to_sustain() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.1;
        proc.params_mut().mod_env.decay = 0.3;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let note = 60_u8;
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("voice should be active");

        // Process a few samples into attack (0.01s = ~480 samples at 48kHz)
        let attack_midway = (0.01 * proc.sample_rate) as usize;
        let mut scratch = [0.0_f32; 64];
        for _ in 0..attack_midway / 64 + 1 {
            proc.process(&mut scratch);
        }

        // Should be in attack, not yet at peak
        let attack_level = proc.voices[voice_idx].mod_env.output;
        assert!(
            attack_level > 0.0 && attack_level < 1.0,
            "should be in attack (between 0 and 1.0), got {attack_level}",
        );

        // Note-off during attack — should jump to sustain level 0.5
        proc.note_off(note);

        proc.process(&mut scratch);
        let release_start = proc.voices[voice_idx].mod_env.output;
        assert!(
            (release_start - 0.5).abs() < 0.01,
            "release should jump to sustain level (0.5), got {release_start}",
        );

        // After full release (0.2s), should be near zero
        let release_samples = (0.3 * proc.sample_rate) as usize;
        for _ in 0..release_samples / 64 + 1 {
            proc.process(&mut scratch);
        }
        let after = proc.voices[voice_idx].mod_env.output;
        assert!(
            after.abs() < 1e-4,
            "mod env should reach zero after release time, got {after}",
        );
    }

    #[test]
    fn adr_note_off_does_not_interrupt_env_progression() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.1;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;
        proc.params_mut().mod_env.mode = ModEnvMode::Adr;

        let note = 60_u8;
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("voice should be active");

        // Process past attack into decay (0.005s)
        let midway = (0.005 * proc.sample_rate) as usize;
        let mut scratch = [0.0_f32; 64];
        for _ in 0..midway / 64 + 1 {
            proc.process(&mut scratch);
        }

        let before = proc.voices[voice_idx].mod_env.output;
        assert!(before > 0.0, "ADR should be active before note_off");

        // Note-off — ADR ignores this
        proc.note_off(note);

        // Next sample should still show progression (not reset to 0)
        proc.process(&mut scratch);
        let after_note_off = proc.voices[voice_idx].mod_env.output;
        assert!(
            after_note_off > 0.0,
            "ADR note_off should NOT silence envelope, got {after_note_off}",
        );

        // Envelope should complete its natural progression through decay→release
        // Without being cut short by note_off
        let total_samples = ((0.001 + 0.3) * proc.sample_rate) as usize;
        for _ in 0..total_samples / 64 + 2 {
            proc.process(&mut scratch);
        }

        // Should eventually reach zero (natural progression)
        let final_val = proc.voices[voice_idx].mod_env.output;
        assert!(
            final_val.abs() < 1e-4,
            "ADR should reach zero naturally, got {final_val}",
        );

        // But should NOT go to zero instantly — verify progression continues
        // by checking values during the progression
        // Replay with samples captured
    }

    #[test]
    fn adr_note_off_during_decay_leaves_env_untouched_on_first_advance() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.3;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;
        proc.params_mut().mod_env.mode = ModEnvMode::Adr;

        let note = 60_u8;
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc
            .find_voice_for_note(note)
            .expect("voice should be active");

        // Process into decay where output > sustain
        let into_decay = (0.01 * proc.sample_rate) as usize;
        let mut scratch = [0.0_f32; 64];
        for _ in 0..into_decay / 64 + 1 {
            proc.process(&mut scratch);
        }

        let decay_val = proc.voices[voice_idx].mod_env.output;
        assert!(
            decay_val < 1.0 && decay_val > 0.5,
            "ADR should be in decay: {decay_val}",
        );

        // Note-off — ADR ignores
        proc.note_off(note);

        // Next advance should continue decaying, NOT start release
        proc.process(&mut scratch);
        let next = proc.voices[voice_idx].mod_env.output;
        assert!(
            next < decay_val,
            "ADR should continue decaying after note_off: {next} >= {decay_val}",
        );
    }

    #[test]
    fn adr_mono_mod_env_retriggers_from_zero() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().mod_env.retrig_mode = ModEnvRetrigMode::Mono;
        proc.params_mut().mod_env.mode = ModEnvMode::Adr;
        proc.params_mut().mod_env.attack = 0.05;
        proc.params_mut().mod_env.decay = 0.3;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let mut scratch = [0.0_f32; 64];
        proc.note_on(60, midi_note_to_freq(60), 1.0);
        for _ in 0..4 {
            proc.process(&mut scratch);
        }
        let previous = proc.shared_mod_env.output;
        assert!(previous > 0.0, "first ADR trigger should have advanced");

        proc.note_on(62, midi_note_to_freq(62), 1.0);
        assert_eq!(
            proc.shared_mod_env.output, 0.0,
            "mono ADR retrigger must restart from zero, not from {previous}",
        );
    }

    #[test]
    fn adsr_mono_mod_env_retriggers_from_zero() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().poly_mode = PolyMode::Mono;
        proc.params_mut().mod_env.retrig_mode = ModEnvRetrigMode::Mono;
        proc.params_mut().mod_env.mode = ModEnvMode::Adsr;
        proc.params_mut().mod_env.attack = 0.05;
        proc.params_mut().mod_env.decay = 0.3;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let mut scratch = [0.0_f32; 64];
        proc.note_on(60, midi_note_to_freq(60), 1.0);
        for _ in 0..4 {
            proc.process(&mut scratch);
        }
        let previous = proc.shared_mod_env.output;
        assert!(previous > 0.0, "first ADSR trigger should have advanced");

        proc.note_on(62, midi_note_to_freq(62), 1.0);
        assert_eq!(
            proc.shared_mod_env.output, 0.0,
            "mono ADSR retrigger must restart from zero, not from {previous}",
        );
    }

    #[test]
    fn adsr_poly_sustain_note_off_does_not_release_mod_env() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.02;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let note = 60_u8;
        let mut scratch = [0.0_f32; 64];
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc.find_voice_for_note(note).expect("voice should exist");
        for _ in 0..24 {
            proc.process(&mut scratch);
        }
        assert!(
            (proc.voices[voice_idx].mod_env.output - 0.5).abs() < 0.01,
            "mod env should reach sustain before pedal-held note-off",
        );

        proc.set_sustain(true);
        proc.note_off(note);
        proc.process(&mut scratch);

        assert!(
            proc.voices[voice_idx].sustained,
            "voice should be held by sustain pedal",
        );
        assert!(
            !proc.voices[voice_idx].mod_env.is_releasing(),
            "sustain-held note-off must not release mod env",
        );
        assert!(
            (proc.voices[voice_idx].mod_env.output - 0.5).abs() < 0.01,
            "mod env should remain at sustain while pedal holds the voice",
        );
    }

    #[test]
    fn adsr_poly_sustain_pedal_up_releases_audio_without_mod_env_release() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.params_mut().mod_env.attack = 0.001;
        proc.params_mut().mod_env.decay = 0.02;
        proc.params_mut().mod_env.sustain = 0.5;
        proc.params_mut().mod_env.release = 0.2;

        let note = 60_u8;
        let mut scratch = [0.0_f32; 64];
        proc.note_on(note, midi_note_to_freq(note), 1.0);
        let voice_idx = proc.find_voice_for_note(note).expect("voice should exist");
        for _ in 0..24 {
            proc.process(&mut scratch);
        }

        proc.set_sustain(true);
        proc.note_off(note);
        proc.set_sustain(false);
        proc.process(&mut scratch);

        assert!(
            proc.voices[voice_idx].is_releasing,
            "pedal-up should release the sustained audio voice",
        );
        assert!(
            !proc.voices[voice_idx].mod_env.is_releasing(),
            "pedal-up must not newly trigger mod env release",
        );
        assert!(
            (proc.voices[voice_idx].mod_env.output - 0.5).abs() < 0.01,
            "mod env should remain at sustain when pedal-up releases the audio voice",
        );
    }

    #[test]
    fn set_params_applies_and_clamps_voice_limit() {
        let mut proc = CosmoProcessor::new(48_000.0);
        assert_eq!(proc.active_voice_limit(), DEFAULT_VOICE_LIMIT);

        proc.set_params(SynthParams {
            voice_limit: 4,
            ..Default::default()
        });
        assert_eq!(proc.active_voice_limit(), 4);

        proc.set_params(SynthParams {
            voice_limit: 0,
            ..Default::default()
        });
        assert_eq!(proc.active_voice_limit(), crate::params::MIN_VOICE_LIMIT);

        proc.set_params(SynthParams {
            voice_limit: 99,
            ..Default::default()
        });
        assert_eq!(proc.active_voice_limit(), MAX_VOICES);
    }

    #[test]
    fn global_velocity_curve_shapes_note_velocity_and_survives_preset_changes() {
        let mut proc = CosmoProcessor::new(48_000.0);
        proc.set_global_velocity_curve(0.5);
        proc.set_params(SynthParams::default());
        assert_eq!(proc.global_velocity_curve(), 0.5);

        proc.note_on(60, 261.63, 0.5);
        let soft_vel = proc
            .voices
            .iter()
            .find(|v| v.note == Some(60))
            .unwrap()
            .velocity;

        proc.set_global_velocity_curve(0.0);
        proc.note_on(62, 293.66, 0.5);
        let linear_vel = proc
            .voices
            .iter()
            .find(|v| v.note == Some(62))
            .unwrap()
            .velocity;

        proc.set_global_velocity_curve(-0.5);
        proc.note_on(64, 329.63, 0.5);
        let hard_vel = proc
            .voices
            .iter()
            .find(|v| v.note == Some(64))
            .unwrap()
            .velocity;

        assert!(
            soft_vel > linear_vel && linear_vel > hard_vel,
            "expected soft ({soft_vel}) > linear ({linear_vel}) > hard ({hard_vel})"
        );
        assert!((linear_vel - 0.5).abs() < 1e-4);

        proc.set_global_velocity_curve(f32::NAN);
        assert_eq!(proc.global_velocity_curve(), 0.0);
        proc.set_global_velocity_curve(5.0);
        assert_eq!(proc.global_velocity_curve(), 1.0);
        proc.set_global_velocity_curve(-5.0);
        assert_eq!(proc.global_velocity_curve(), -1.0);
    }
}
