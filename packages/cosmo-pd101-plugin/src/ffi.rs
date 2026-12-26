use std::cell::UnsafeCell;
use std::ffi::CStr;
use std::os::raw::c_char;
use std::ptr;
use std::slice;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, OnceLock};

use cosmo_synth_engine::envelope::{
    compute_env_level_norms, normalize_synth_params_envelopes_to_raw_if_human,
};
use cosmo_synth_engine::fx::FxChain;
use cosmo_synth_engine::params::{
    EngineParamReadoutFormatV1, SynthParams, engine_param_default_v1, engine_param_ui_meta_v1,
    set_parameter_value_by_key,
};
use cosmo_synth_engine::processor::state::{RuntimeModSources, RuntimeVoiceDebugState};
use cosmo_synth_engine::processor::{CosmoProcessor, midi_note_to_freq};
use crossbeam_queue::ArrayQueue;

use crate::preset_library::PresetLibraryEntry;

const SCOPE_CAPACITY: usize = 4096;
const PARAM_KEY_CAPACITY: usize = 64;
const PARAM_LABEL_CAPACITY: usize = 64;
const PARAM_FLAG_AUTOMATABLE: u32 = 1 << 0;
const COMMAND_QUEUE_CAPACITY: usize = 1024;
mod library;
mod midi_learn;
mod timeline;
use timeline::{Automation, EventSource, Timeline};
const FACTORY_PRESETS_JSON: &str = include_str!(concat!(env!("OUT_DIR"), "/minified_presets.json"));

struct FactoryPresetEntry {
    id: String,
    name: String,
    params_json: String,
    params: SynthParams,
}

static FACTORY_PRESETS: OnceLock<Vec<FactoryPresetEntry>> = OnceLock::new();

fn factory_presets() -> &'static [FactoryPresetEntry] {
    FACTORY_PRESETS.get_or_init(load_factory_presets).as_slice()
}

pub(crate) fn factory_preset_count() -> usize {
    factory_presets().len()
}

fn load_factory_presets() -> Vec<FactoryPresetEntry> {
    let Ok(entries) = serde_json::from_str::<Vec<PresetLibraryEntry>>(FACTORY_PRESETS_JSON) else {
        return Vec::new();
    };

    entries
        .iter()
        .filter_map(|entry| {
            let params_value = entry.data.get("params")?;
            let parsed_params = serde_json::from_value::<SynthParams>(params_value.clone()).ok()?;
            Some(FactoryPresetEntry {
                id: entry.id.clone(),
                name: entry.name.clone(),
                params_json: params_value.to_string(),
                params: parsed_params,
            })
        })
        .collect()
}

pub(crate) fn factory_preset_identity(index: usize) -> Option<(&'static str, &'static str)> {
    factory_presets()
        .get(index)
        .map(|preset| (preset.id.as_str(), preset.name.as_str()))
}

pub(crate) fn factory_preset_params(index: usize) -> Option<&'static SynthParams> {
    factory_presets().get(index).map(|preset| &preset.params)
}

#[repr(C)]
#[derive(Debug, Clone, Copy)]
pub struct CosmoPd101FfiParamInfo {
    pub id: u32,
    pub key: [c_char; PARAM_KEY_CAPACITY],
    pub label: [c_char; PARAM_LABEL_CAPACITY],
    pub default_value: f32,
    pub min_value: f32,
    pub max_value: f32,
    pub flags: u32,
}

impl Default for CosmoPd101FfiParamInfo {
    fn default() -> Self {
        Self {
            id: 0,
            key: [0; PARAM_KEY_CAPACITY],
            label: [0; PARAM_LABEL_CAPACITY],
            default_value: 0.0,
            min_value: 0.0,
            max_value: 1.0,
            flags: 0,
        }
    }
}

#[derive(Debug, Clone, Copy)]
struct AutomatableParamSpec {
    id: u32,
    key: &'static str,
    min: f32,
    max: f32,
}

const AUTOMATABLE_PARAMS: &[AutomatableParamSpec] = &[
    AutomatableParamSpec {
        id: 1,
        key: "volume",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 2,
        key: "warpAAmount",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 3,
        key: "warpBAmount",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 4,
        key: "algoBlendA",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 5,
        key: "algoBlendB",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 6,
        key: "line1Level",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 7,
        key: "line2Level",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 8,
        key: "line1Octave",
        min: -2.0,
        max: 2.0,
    },
    AutomatableParamSpec {
        id: 9,
        key: "line2Octave",
        min: -2.0,
        max: 2.0,
    },
    AutomatableParamSpec {
        id: 10,
        key: "line2DetuneNote",
        min: -11.0,
        max: 11.0,
    },
    AutomatableParamSpec {
        id: 11,
        key: "line2DetuneFine",
        min: -60.0,
        max: 60.0,
    },
    AutomatableParamSpec {
        id: 12,
        key: "velocityCurve",
        min: -1.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 13,
        key: "pitchBendRange",
        min: 1.0,
        max: 24.0,
    },
    AutomatableParamSpec {
        id: 14,
        key: "portamentoRate",
        min: 0.0,
        max: 127.0,
    },
    AutomatableParamSpec {
        id: 15,
        key: "portamentoTime",
        min: 0.0,
        max: 5.0,
    },
    AutomatableParamSpec {
        id: 16,
        key: "lfoRate",
        min: 0.01,
        max: 30.0,
    },
    AutomatableParamSpec {
        id: 17,
        key: "lfoDepth",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 18,
        key: "lfoOffset",
        min: -1.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 19,
        key: "lfo2Rate",
        min: 0.01,
        max: 30.0,
    },
    AutomatableParamSpec {
        id: 20,
        key: "lfo2Depth",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 21,
        key: "lfo2Offset",
        min: -1.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 22,
        key: "randomRate",
        min: 0.01,
        max: 30.0,
    },
    AutomatableParamSpec {
        id: 23,
        key: "modEnvAttack",
        min: 0.0,
        max: 10.0,
    },
    AutomatableParamSpec {
        id: 24,
        key: "modEnvDecay",
        min: 0.0,
        max: 10.0,
    },
    AutomatableParamSpec {
        id: 25,
        key: "modEnvSustain",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 26,
        key: "modEnvRelease",
        min: 0.0,
        max: 10.0,
    },
    AutomatableParamSpec {
        id: 27,
        key: "macro1",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 28,
        key: "macro2",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 29,
        key: "macro3",
        min: 0.0,
        max: 1.0,
    },
    AutomatableParamSpec {
        id: 30,
        key: "macro4",
        min: 0.0,
        max: 1.0,
    },
];

#[repr(C)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CosmoPd101FfiStatus {
    Ok = 0,
    NullPointer = 1,
    InvalidArgument = 2,
    BufferTooSmall = 3,
    JsonError = 4,
    QueueFull = 5,
    ConcurrentRender = 6,
}

struct ScopeRing {
    samples: Vec<f32>,
    len: usize,
    cursor: usize,
    sample_rate: f32,
    hz: f32,
}

impl ScopeRing {
    fn new(sample_rate: f32) -> Self {
        Self {
            samples: vec![0.0; SCOPE_CAPACITY],
            len: 0,
            cursor: 0,
            sample_rate,
            hz: 220.0,
        }
    }

    fn push_block(&mut self, mono: &[f32], sample_rate: f32, hz: f32) {
        self.sample_rate = sample_rate;
        self.hz = hz;
        for &sample in mono {
            if self.len < SCOPE_CAPACITY {
                self.samples[self.len] = sample;
                self.len += 1;
            } else {
                self.samples[self.cursor] = sample;
                self.cursor = (self.cursor + 1) % SCOPE_CAPACITY;
            }
        }
    }

    fn copy_linear_i8(&self, output: &mut [i8]) -> Result<usize, CosmoPd101FfiStatus> {
        let sample_count = self.len;
        if output.len() < sample_count {
            return Err(CosmoPd101FfiStatus::BufferTooSmall);
        }

        if sample_count < SCOPE_CAPACITY {
            for (dest, sample) in output.iter_mut().zip(self.samples[..self.len].iter()) {
                *dest = sample_to_i8(*sample);
            }
            return Ok(sample_count);
        }

        let (head, tail) = output.split_at_mut(SCOPE_CAPACITY - self.cursor);
        for (dest, sample) in head.iter_mut().zip(self.samples[self.cursor..].iter()) {
            *dest = sample_to_i8(*sample);
        }
        for (dest, sample) in tail.iter_mut().zip(self.samples[..self.cursor].iter()) {
            *dest = sample_to_i8(*sample);
        }
        Ok(sample_count)
    }

    fn copy_linear_f32(&self, output: &mut [f32]) -> Result<usize, CosmoPd101FfiStatus> {
        let sample_count = self.len;
        if output.len() < sample_count {
            return Err(CosmoPd101FfiStatus::BufferTooSmall);
        }

        if sample_count < SCOPE_CAPACITY {
            output[..sample_count].copy_from_slice(&self.samples[..self.len]);
            return Ok(sample_count);
        }

        let (head, tail) = output.split_at_mut(SCOPE_CAPACITY - self.cursor);
        head.copy_from_slice(&self.samples[self.cursor..]);
        tail.copy_from_slice(&self.samples[..self.cursor]);
        Ok(sample_count)
    }

    fn copy_tail_f32(&self, output: &mut [f32]) -> usize {
        let count = output.len().min(self.len);
        if count == 0 {
            return 0;
        }
        if self.len < SCOPE_CAPACITY {
            let start = self.len - count;
            output[..count].copy_from_slice(&self.samples[start..self.len]);
            return count;
        }
        let start = (self.cursor + SCOPE_CAPACITY - count) % SCOPE_CAPACITY;
        let first = count.min(SCOPE_CAPACITY - start);
        output[..first].copy_from_slice(&self.samples[start..start + first]);
        if first < count {
            output[first..count].copy_from_slice(&self.samples[..count - first]);
        }
        count
    }

    fn copy_from(&mut self, source: &Self) {
        self.samples.copy_from_slice(&source.samples);
        self.len = source.len;
        self.cursor = source.cursor;
        self.sample_rate = source.sample_rate;
        self.hz = source.hz;
    }
}

enum EngineCommand {
    ResetAudioState,
    SetVoiceLimit(usize),
    SetParams(Arc<SynthParams>, u32),
    SetScalar(u32, f32),
    NoteOn {
        note: u8,
        frequency: f32,
        velocity: f32,
    },
    NoteOff(u8),
    AllNotesOff,
    CutVoices,
    SetSustain(bool),
    SetPitchBend(f32),
    SetModWheel(f32),
    SetAftertouch(f32),
    SetPolyAftertouch {
        note: u8,
        value: f32,
    },
}

struct FfiAudioState {
    processor: CosmoProcessor,
    automation: Automation,
    scratch: Vec<f32>,
    max_frames: usize,
    scope: ScopeRing,
    last_scope_hz: f32,
    voice_snapshot: Vec<RuntimeVoiceDebugState>,
}

impl FfiAudioState {
    fn new(sample_rate: f32, max_frames: usize) -> Self {
        Self {
            processor: CosmoProcessor::new(sample_rate),
            automation: Automation::default(),
            scratch: vec![0.0; max_frames],
            max_frames,
            scope: ScopeRing::new(sample_rate),
            last_scope_hz: 220.0,
            voice_snapshot: Vec::with_capacity(cosmo_synth_engine::params::MAX_VOICES),
        }
    }

    fn active_hz(&self) -> f32 {
        self.processor
            .voices
            .iter()
            .filter(|voice| !voice.is_silent && voice.note.is_some())
            .map(|voice| voice.current_freq)
            .max_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal))
            .unwrap_or(0.0)
    }

    fn apply_command(&mut self, command: EngineCommand, engine: &CosmoPd101FfiEngine) {
        match command {
            EngineCommand::ResetAudioState => self.processor.reset_audio_state(),
            EngineCommand::SetVoiceLimit(limit) => self.processor.set_voice_limit(limit),
            EngineCommand::SetScalar(id, value) => Timeline::new(self, 0).parameter(id, value, 0),
            EngineCommand::SetParams(mut params, preserve) => {
                let previous = Arc::clone(&self.processor.params);
                // A render event can arrive after the editor submitted its snapshot.
                self.automation.retain(preserve);
                if preserve != 0 {
                    copy_scalars(
                        Arc::get_mut(&mut params).expect("private render snapshot"),
                        &previous,
                        preserve,
                    );
                }
                self.processor.set_shared_params(params);
                if let Err(previous) = engine.retired_params.push(previous) {
                    std::mem::forget(previous);
                }
            }
            EngineCommand::NoteOn {
                note,
                frequency,
                velocity,
            } => self.processor.note_on(note, frequency, velocity),
            EngineCommand::NoteOff(note) => self.processor.note_off(note),
            EngineCommand::AllNotesOff => self.processor.all_notes_off(),
            EngineCommand::CutVoices => {
                self.processor.cut_voices();
                // Several preset cuts can arrive before the next render. No audio
                // enters the effects between those commands, so one swap suffices.
                if let Some(mut clean) = engine.prepared_fx.pop() {
                    std::mem::swap(&mut self.processor.fx, &mut *clean);
                    self.processor.update_fx();
                    let result = engine.retired_fx.push(clean);
                    debug_assert!(result.is_ok());
                }
            }
            EngineCommand::SetSustain(on) => self.processor.set_sustain(on),
            EngineCommand::SetPitchBend(value) => self.processor.set_pitch_bend(value),
            EngineCommand::SetModWheel(value) => self.processor.set_mod_wheel(value),
            EngineCommand::SetAftertouch(value) => self.processor.set_aftertouch(value),
            EngineCommand::SetPolyAftertouch { note, value } => {
                self.processor.set_poly_aftertouch(note, value);
            }
        }
    }

    fn render_to_scratch(
        &mut self,
        engine: &CosmoPd101FfiEngine,
        frames: usize,
        events: Option<EventSource>,
    ) -> CosmoPd101FfiStatus {
        if frames > self.max_frames {
            return CosmoPd101FfiStatus::InvalidArgument;
        }

        while let Some(command) = engine.commands.pop() {
            self.apply_command(command, engine);
        }
        self.scratch[..frames].fill(0.0);
        let mut timeline = Timeline::new(self, frames);
        timeline.midi = Some(&engine.midi);
        if let Some(events) = events {
            events.deliver(&mut timeline);
        }
        timeline.advance(frames);
        self.automation.publish(engine, &self.processor.params);
        let raw_hz = self.active_hz();
        let hz = if raw_hz > 0.0 {
            self.last_scope_hz = raw_hz;
            raw_hz
        } else {
            self.last_scope_hz
        };
        self.scope
            .push_block(&self.scratch[..frames], self.processor.sample_rate, hz);
        if let Ok(mut published_scope) = engine.scope_snapshot.try_lock() {
            published_scope.copy_from(&self.scope);
        }
        if let Ok(mut published_voices) = engine.voice_snapshot.try_lock() {
            self.processor
                .write_runtime_voice_debug_state(&mut self.voice_snapshot);
            published_voices.clear();
            published_voices.extend_from_slice(&self.voice_snapshot);
        }
        if let Ok(mut published_mod_sources) = engine.mod_snapshot.try_lock() {
            *published_mod_sources = self.processor.runtime_mod_sources();
        }
        CosmoPd101FfiStatus::Ok
    }
}

pub struct CosmoPd101FfiEngine {
    audio: UnsafeCell<FfiAudioState>,
    render_active: AtomicBool,
    commands: ArrayQueue<EngineCommand>,
    sample_rate: f32,
    prepared_fx: ArrayQueue<Box<FxChain>>,
    retired_fx: ArrayQueue<Box<FxChain>>,
    retired_params: ArrayQueue<Arc<SynthParams>>,
    midi: midi_learn::Mappings,
    revision: AtomicU64,
    params: Mutex<Arc<SynthParams>>,
    scope_snapshot: Mutex<ScopeRing>,
    voice_snapshot: Mutex<Vec<RuntimeVoiceDebugState>>,
    mod_snapshot: Mutex<RuntimeModSources>,
}

// SAFETY: only the render functions dereference `audio`, guarded against
// concurrent entry by `render_active`. Other threads use queues and snapshots.
unsafe impl Send for CosmoPd101FfiEngine {}
unsafe impl Sync for CosmoPd101FfiEngine {}

impl CosmoPd101FfiEngine {
    fn new(sample_rate: f32, max_frames: usize) -> Self {
        let params = Arc::new(SynthParams::default());
        Self {
            audio: UnsafeCell::new(FfiAudioState::new(sample_rate, max_frames)),
            render_active: AtomicBool::new(false),
            commands: ArrayQueue::new(COMMAND_QUEUE_CAPACITY),
            sample_rate,
            prepared_fx: ArrayQueue::new(1),
            // One swap may be in flight while the control thread prepares the next.
            retired_fx: ArrayQueue::new(2),
            retired_params: ArrayQueue::new(COMMAND_QUEUE_CAPACITY),
            midi: midi_learn::Mappings::new(),
            revision: AtomicU64::new(0),
            params: Mutex::new(params),
            scope_snapshot: Mutex::new(ScopeRing::new(sample_rate)),
            voice_snapshot: Mutex::new(Vec::with_capacity(cosmo_synth_engine::params::MAX_VOICES)),
            mod_snapshot: Mutex::new(RuntimeModSources::default()),
        }
    }

    fn drain_retired_params(&self) {
        while self.retired_params.pop().is_some() {}
    }

    fn enqueue(&self, command: EngineCommand) -> CosmoPd101FfiStatus {
        self.drain_retired_params();
        match self.commands.push(command) {
            Ok(()) => CosmoPd101FfiStatus::Ok,
            Err(_) => CosmoPd101FfiStatus::QueueFull,
        }
    }

    fn render_mono(&self, frames: usize, output: &mut [f32]) -> CosmoPd101FfiStatus {
        if self
            .render_active
            .compare_exchange(false, true, Ordering::Acquire, Ordering::Relaxed)
            .is_err()
        {
            return CosmoPd101FfiStatus::ConcurrentRender;
        }
        let status = unsafe { &mut *self.audio.get() }.render_to_scratch(self, frames, None);
        if status == CosmoPd101FfiStatus::Ok {
            let audio = unsafe { &*self.audio.get() };
            output.copy_from_slice(&audio.scratch[..frames]);
        }
        self.render_active.store(false, Ordering::Release);
        status
    }

    fn render_stereo(
        &self,
        frames: usize,
        left: &mut [f32],
        right: &mut [f32],
        events: Option<EventSource>,
    ) -> CosmoPd101FfiStatus {
        if self
            .render_active
            .compare_exchange(false, true, Ordering::Acquire, Ordering::Relaxed)
            .is_err()
        {
            return CosmoPd101FfiStatus::ConcurrentRender;
        }
        let status = unsafe { &mut *self.audio.get() }.render_to_scratch(self, frames, events);
        if status == CosmoPd101FfiStatus::Ok {
            let audio = unsafe { &*self.audio.get() };
            left.copy_from_slice(&audio.scratch[..frames]);
            right.copy_from_slice(&audio.scratch[..frames]);
        }
        self.render_active.store(false, Ordering::Release);
        status
    }
}

fn sample_to_i8(sample: f32) -> i8 {
    (sample.clamp(-1.0, 1.0) * 127.0) as i8
}

fn automatable_param_by_id(id: u32) -> Option<&'static AutomatableParamSpec> {
    AUTOMATABLE_PARAMS.iter().find(|spec| spec.id == id)
}

fn automatable_param_by_index(index: usize) -> Option<&'static AutomatableParamSpec> {
    AUTOMATABLE_PARAMS.get(index)
}

fn meta_label_for_key(key: &str) -> String {
    engine_param_ui_meta_v1()
        .iter()
        .find(|meta| meta.key == key)
        .map(|meta| match meta.readout_format {
            EngineParamReadoutFormatV1::Integer => "Int".to_owned(),
            EngineParamReadoutFormatV1::Semitones => "St".to_owned(),
            EngineParamReadoutFormatV1::OnOff => "On/Off".to_owned(),
            EngineParamReadoutFormatV1::Percent => "%".to_owned(),
            EngineParamReadoutFormatV1::Decimal => "Dec".to_owned(),
            EngineParamReadoutFormatV1::Hertz => "Hz".to_owned(),
            EngineParamReadoutFormatV1::Milliseconds => "ms".to_owned(),
            EngineParamReadoutFormatV1::Seconds2 => "s".to_owned(),
            EngineParamReadoutFormatV1::Uppercase
            | EngineParamReadoutFormatV1::Raw
            | EngineParamReadoutFormatV1::EnumMap { .. } => key.to_owned(),
            EngineParamReadoutFormatV1::BipolarPercent | EngineParamReadoutFormatV1::Degrees => {
                key.to_owned()
            }
        })
        .unwrap_or_else(|| "Parameter".to_owned())
}

fn is_stepped_key(key: &str) -> bool {
    engine_param_ui_meta_v1()
        .iter()
        .find(|meta| meta.key == key)
        .map(|meta| {
            matches!(
                meta.readout_format,
                EngineParamReadoutFormatV1::Integer
                    | EngineParamReadoutFormatV1::Semitones
                    | EngineParamReadoutFormatV1::OnOff
            )
        })
        .unwrap_or(false)
}

fn write_c_char_array<const N: usize>(dest: &mut [c_char; N], value: &str) {
    dest.fill(0);
    let bytes = value.as_bytes();
    let len = bytes.len().min(N.saturating_sub(1));
    for (index, byte) in bytes[..len].iter().enumerate() {
        dest[index] = *byte as c_char;
    }
}

fn parameter_value(params: &SynthParams, key: &str) -> Option<f32> {
    match key {
        "volume" => Some(params.volume),
        "warpAAmount" => Some(params.line1.dcw_base),
        "warpBAmount" => Some(params.line2.dcw_base),
        "algoBlendA" => Some(params.line1.algo_blend),
        "algoBlendB" => Some(params.line2.algo_blend),
        "line1Level" => Some(params.line1.dca_base),
        "line2Level" => Some(params.line2.dca_base),
        "line1Octave" => Some(params.line1.octave),
        "line2Octave" => Some(params.line2.octave),
        "line2DetuneNote" => Some(params.line2.detune_note),
        "line2DetuneFine" => Some(params.line2.detune_fine),
        "velocityCurve" => Some(params.velocity_curve),
        "pitchBendRange" => Some(params.pitch_bend_range),
        "portamentoRate" => Some(params.portamento.rate),
        "portamentoTime" => Some(params.portamento.time),
        "lfoRate" => Some(params.lfo.rate),
        "lfoDepth" => Some(params.lfo.depth),
        "lfoOffset" => Some(params.lfo.offset),
        "lfo2Rate" => Some(params.lfo2.rate),
        "lfo2Depth" => Some(params.lfo2.depth),
        "lfo2Offset" => Some(params.lfo2.offset),
        "randomRate" => Some(params.random.rate),
        "modEnvAttack" => Some(params.mod_env.attack),
        "modEnvDecay" => Some(params.mod_env.decay),
        "modEnvSustain" => Some(params.mod_env.sustain),
        "modEnvRelease" => Some(params.mod_env.release),
        "macro1" => Some(params.macro1),
        "macro2" => Some(params.macro2),
        "macro3" => Some(params.macro3),
        "macro4" => Some(params.macro4),
        _ => None,
    }
}

pub(crate) fn set_parameter_value(params: &mut SynthParams, key: &str, value: f32) -> bool {
    set_parameter_value_by_key(params, key, value)
}

fn engine_ref<'a>(
    engine: *const CosmoPd101FfiEngine,
) -> Result<&'a CosmoPd101FfiEngine, CosmoPd101FfiStatus> {
    if engine.is_null() {
        return Err(CosmoPd101FfiStatus::NullPointer);
    }
    Ok(unsafe { &*engine })
}

unsafe fn output_slice_mut<'a, T>(
    output: *mut T,
    len: usize,
) -> Result<&'a mut [T], CosmoPd101FfiStatus> {
    unsafe {
        if output.is_null() && len > 0 {
            return Err(CosmoPd101FfiStatus::NullPointer);
        }
        Ok(slice::from_raw_parts_mut(output, len))
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_params_revision(engine: *const CosmoPd101FfiEngine) -> u64 {
    engine_ref(engine).map_or(0, |e| e.revision.load(Ordering::Acquire))
}

/// # Safety
/// Both strings must be valid NUL-terminated editor snapshots for a live engine.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_edit_params_json(
    engine: *mut CosmoPd101FfiEngine,
    json: *const c_char,
    baseline: *const c_char,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    if json.is_null() || baseline.is_null() {
        return CosmoPd101FfiStatus::NullPointer;
    }
    let parse = |s| serde_json::from_slice::<SynthParams>(unsafe { CStr::from_ptr(s) }.to_bytes());
    let (Ok(mut next), Ok(before)) = (parse(json), parse(baseline)) else {
        return CosmoPd101FfiStatus::JsonError;
    };
    let mut preserve = 0;
    for (i, spec) in AUTOMATABLE_PARAMS.iter().enumerate() {
        if parameter_value(&next, spec.key) == parameter_value(&before, spec.key) {
            preserve |= 1 << i;
        }
    }
    normalize_synth_params_envelopes_to_raw_if_human(&mut next);
    submit_snapshot(engine, next, preserve)
}

fn set_params_snapshot(engine: &CosmoPd101FfiEngine, params: SynthParams) -> CosmoPd101FfiStatus {
    submit_snapshot(engine, params, 0)
}

fn copy_scalars(dest: &mut SynthParams, src: &SynthParams, mask: u32) {
    for (i, spec) in AUTOMATABLE_PARAMS.iter().enumerate() {
        if mask & (1 << i) != 0
            && let Some(value) = parameter_value(src, spec.key)
        {
            set_parameter_value(dest, spec.key, value);
        }
    }
}

fn submit_snapshot(
    engine: &CosmoPd101FfiEngine,
    mut params: SynthParams,
    preserve: u32,
) -> CosmoPd101FfiStatus {
    let mut published = engine
        .params
        .lock()
        .unwrap_or_else(|poison| poison.into_inner());
    copy_scalars(&mut params, &published, preserve);
    engine.drain_retired_params();
    if engine
        .commands
        .push(EngineCommand::SetParams(Arc::new(params.clone()), preserve))
        .is_err()
    {
        return CosmoPd101FfiStatus::QueueFull;
    }
    *published = Arc::new(params);
    engine.revision.fetch_add(1, Ordering::Release);
    CosmoPd101FfiStatus::Ok
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_engine_create(
    sample_rate: f32,
    max_frames: usize,
) -> *mut CosmoPd101FfiEngine {
    if !sample_rate.is_finite() || sample_rate <= 0.0 || max_frames == 0 {
        return ptr::null_mut();
    }

    Arc::into_raw(Arc::new(CosmoPd101FfiEngine::new(sample_rate, max_frames))).cast_mut()
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`] and must not have been destroyed yet.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_engine_destroy(engine: *mut CosmoPd101FfiEngine) {
    unsafe {
        if !engine.is_null() {
            Arc::decrement_strong_count(engine);
        }
    }
}

/// # Safety
///
/// `engine` must be a live pointer returned by [`cosmo_pd101_ffi_engine_create`].
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_engine_retain(engine: *mut CosmoPd101FfiEngine) {
    unsafe {
        if !engine.is_null() {
            Arc::increment_strong_count(engine);
        }
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_reset_audio_state(
    engine: *mut CosmoPd101FfiEngine,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::ResetAudioState)
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_voice_limit(
    engine: *mut CosmoPd101FfiEngine,
    limit: usize,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetVoiceLimit(limit))
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `json` must be a non-null,
/// nul-terminated C string.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_set_params_json(
    engine: *mut CosmoPd101FfiEngine,
    json: *const c_char,
) -> CosmoPd101FfiStatus {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        if json.is_null() {
            return CosmoPd101FfiStatus::NullPointer;
        }

        let Ok(json) = CStr::from_ptr(json).to_str() else {
            return CosmoPd101FfiStatus::InvalidArgument;
        };
        let Ok(mut params) = serde_json::from_str::<SynthParams>(json) else {
            return CosmoPd101FfiStatus::JsonError;
        };
        normalize_synth_params_envelopes_to_raw_if_human(&mut params);
        set_params_snapshot(engine, params)
    }
}

/// Apply `SynthParams` from JSON whose envelope level/rate values are already
/// in the internal raw [0, 127] range (as produced by
/// [`cosmo_pd101_ffi_get_params_json`]). Skips the human→raw envelope
/// normalization that [`cosmo_pd101_ffi_set_params_json`] performs, so safe
/// to use for restoring engine state that was serialized from a live engine.
///
/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `json` must be a non-null,
/// nul-terminated C string.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_set_params_json_raw(
    engine: *mut CosmoPd101FfiEngine,
    json: *const c_char,
) -> CosmoPd101FfiStatus {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        if json.is_null() {
            return CosmoPd101FfiStatus::NullPointer;
        }

        let Ok(json) = CStr::from_ptr(json).to_str() else {
            return CosmoPd101FfiStatus::InvalidArgument;
        };
        let Ok(mut params) = serde_json::from_str::<SynthParams>(json) else {
            return CosmoPd101FfiStatus::JsonError;
        };
        compute_env_level_norms(&mut params);
        set_params_snapshot(engine, params)
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` bytes when `output_len > 0`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_params_json(
    engine: *const CosmoPd101FfiEngine,
    output: *mut u8,
    output_len: usize,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let params = engine
            .params
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        let Ok(json) = serde_json::to_string(params.as_ref()) else {
            return 0;
        };
        let bytes = json.as_bytes();
        if output.is_null() || output_len == 0 {
            return bytes.len();
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        let bytes_to_write = bytes.len().min(output.len());
        output[..bytes_to_write].copy_from_slice(&bytes[..bytes_to_write]);
        bytes.len()
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_get_factory_preset_count() -> usize {
    factory_preset_count()
}

/// # Safety
///
/// `output` must be non-null and point to a buffer of at least `output_len`
/// bytes when `output_len > 0`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_factory_preset_name(
    index: usize,
    output: *mut u8,
    output_len: usize,
) -> usize {
    unsafe {
        let Some(name) = factory_presets()
            .get(index)
            .map(|preset| preset.name.as_str())
        else {
            return 0;
        };
        let bytes = name.as_bytes();
        if output.is_null() || output_len == 0 {
            return bytes.len();
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        let bytes_to_write = bytes.len().min(output.len());
        output[..bytes_to_write].copy_from_slice(&bytes[..bytes_to_write]);
        bytes.len()
    }
}

/// # Safety
///
/// `output` must be non-null and point to a buffer of at least `output_len`
/// bytes when `output_len > 0`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_factory_preset_params_json(
    index: usize,
    output: *mut u8,
    output_len: usize,
) -> usize {
    unsafe {
        let Some(params_json) = factory_presets()
            .get(index)
            .map(|preset| &preset.params_json)
        else {
            return 0;
        };
        let bytes = params_json.as_bytes();
        if output.is_null() || output_len == 0 {
            return bytes.len();
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        let bytes_to_write = bytes.len().min(output.len());
        output[..bytes_to_write].copy_from_slice(&bytes[..bytes_to_write]);
        bytes.len()
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` bytes when `output_len > 0`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_runtime_voice_states_json(
    engine: *const CosmoPd101FfiEngine,
    output: *mut u8,
    output_len: usize,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let snapshot = engine
            .voice_snapshot
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        let Ok(json) = serde_json::to_string(&*snapshot) else {
            return 0;
        };
        let bytes = json.as_bytes();
        if output.is_null() || output_len == 0 {
            return bytes.len();
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        let bytes_to_write = bytes.len().min(output.len());
        output[..bytes_to_write].copy_from_slice(&bytes[..bytes_to_write]);
        bytes.len()
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` bytes when `output_len > 0`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_runtime_mod_sources_json(
    engine: *const CosmoPd101FfiEngine,
    output: *mut u8,
    output_len: usize,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let snapshot = engine
            .mod_snapshot
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        let Ok(json) = serde_json::to_string(&*snapshot) else {
            return 0;
        };
        let bytes = json.as_bytes();
        if output.is_null() || output_len == 0 {
            return bytes.len();
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        let bytes_to_write = bytes.len().min(output.len());
        output[..bytes_to_write].copy_from_slice(&bytes[..bytes_to_write]);
        bytes.len()
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_get_parameter_count() -> usize {
    AUTOMATABLE_PARAMS.len()
}

/// # Safety
///
/// `out_info` must be non-null and point to a valid `CosmoPd101FfiParamInfo`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_parameter_info(
    index: usize,
    out_info: *mut CosmoPd101FfiParamInfo,
) -> CosmoPd101FfiStatus {
    unsafe {
        if out_info.is_null() {
            return CosmoPd101FfiStatus::NullPointer;
        }
        let Some(spec) = automatable_param_by_index(index) else {
            return CosmoPd101FfiStatus::InvalidArgument;
        };

        let info = &mut *out_info;
        *info = CosmoPd101FfiParamInfo::default();
        info.id = spec.id;
        info.default_value = engine_param_default_v1(spec.key).unwrap_or(spec.min);
        info.min_value = spec.min;
        info.max_value = spec.max;
        info.flags = PARAM_FLAG_AUTOMATABLE;
        if is_stepped_key(spec.key) {
            info.flags |= 1 << 1;
        }
        write_c_char_array(&mut info.key, spec.key);
        write_c_char_array(&mut info.label, &meta_label_for_key(spec.key));
        CosmoPd101FfiStatus::Ok
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `out_value` must be non-null.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_get_parameter_value(
    engine: *const CosmoPd101FfiEngine,
    id: u32,
    out_value: *mut f32,
) -> CosmoPd101FfiStatus {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        if out_value.is_null() {
            return CosmoPd101FfiStatus::NullPointer;
        }
        let Some(spec) = automatable_param_by_id(id) else {
            return CosmoPd101FfiStatus::InvalidArgument;
        };
        engine.drain_retired_params();
        let params = engine
            .params
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        let Some(value) = parameter_value(params.as_ref(), spec.key) else {
            return CosmoPd101FfiStatus::InvalidArgument;
        };
        *out_value = value;
        CosmoPd101FfiStatus::Ok
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_parameter_value(
    engine: *mut CosmoPd101FfiEngine,
    id: u32,
    value: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    let Some(spec) = automatable_param_by_id(id) else {
        return CosmoPd101FfiStatus::InvalidArgument;
    };
    if !value.is_finite() {
        return CosmoPd101FfiStatus::InvalidArgument;
    }

    let mut published = engine
        .params
        .lock()
        .unwrap_or_else(|poison| poison.into_inner());
    let value = value.clamp(spec.min, spec.max);
    let status = engine.enqueue(EngineCommand::SetScalar(id, value));
    if status == CosmoPd101FfiStatus::Ok {
        set_parameter_value(Arc::make_mut(&mut published), spec.key, value);
        engine.revision.fetch_add(1, Ordering::Release);
    }
    status
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_note_on(
    engine: *mut CosmoPd101FfiEngine,
    note: u8,
    frequency: f32,
    velocity: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    let frequency = if frequency > 0.0 {
        frequency
    } else {
        midi_note_to_freq(note)
    };
    engine.enqueue(EngineCommand::NoteOn {
        note,
        frequency,
        velocity: velocity.clamp(0.0, 1.0),
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_note_off(
    engine: *mut CosmoPd101FfiEngine,
    note: u8,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::NoteOff(note))
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_all_notes_off(
    engine: *mut CosmoPd101FfiEngine,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::AllNotesOff)
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_cut_voices(
    engine: *mut CosmoPd101FfiEngine,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    // Preset changes run on the control thread. Keep allocation and destruction
    // of delay/reverb buffers here, including when the host suspends rendering.
    let _guard = engine
        .params
        .lock()
        .unwrap_or_else(|poison| poison.into_inner());
    if engine.prepared_fx.is_empty() {
        while engine.retired_fx.pop().is_some() {}
        let clean = Box::new(FxChain::new(engine.sample_rate));
        let result = engine.prepared_fx.push(clean);
        debug_assert!(result.is_ok());
    }
    engine.enqueue(EngineCommand::CutVoices)
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_sustain(
    engine: *mut CosmoPd101FfiEngine,
    on: bool,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetSustain(on))
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_pitch_bend(
    engine: *mut CosmoPd101FfiEngine,
    value: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetPitchBend(value.clamp(-1.0, 1.0)))
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_mod_wheel(
    engine: *mut CosmoPd101FfiEngine,
    value: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetModWheel(value.clamp(0.0, 1.0)))
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_aftertouch(
    engine: *mut CosmoPd101FfiEngine,
    value: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetAftertouch(value.clamp(0.0, 1.0)))
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_set_poly_aftertouch(
    engine: *mut CosmoPd101FfiEngine,
    note: u8,
    value: f32,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    engine.enqueue(EngineCommand::SetPolyAftertouch {
        note,
        value: value.clamp(0.0, 1.0),
    })
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `frames` floats.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_render_mono(
    engine: *mut CosmoPd101FfiEngine,
    output: *mut f32,
    frames: usize,
) -> CosmoPd101FfiStatus {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        let Ok(output) = output_slice_mut(output, frames) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        engine.render_mono(frames, output)
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output_left` and `output_right` must be
/// non-null and each point to a buffer of at least `frames` floats.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_render_stereo(
    engine: *mut CosmoPd101FfiEngine,
    output_left: *mut f32,
    output_right: *mut f32,
    frames: usize,
) -> CosmoPd101FfiStatus {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        let Ok(left) = output_slice_mut(output_left, frames) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        let Ok(right) = output_slice_mut(output_right, frames) else {
            return CosmoPd101FfiStatus::NullPointer;
        };
        engine.render_stereo(frames, left, right, None)
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` i8s when `output_len > 0`.
/// `out_sample_rate` and `out_hz` may be null.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_copy_scope_i8(
    engine: *const CosmoPd101FfiEngine,
    output: *mut i8,
    output_len: usize,
    out_sample_rate: *mut f32,
    out_hz: *mut f32,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let scope = engine
            .scope_snapshot
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        if !out_sample_rate.is_null() {
            *out_sample_rate = scope.sample_rate;
        }
        if !out_hz.is_null() {
            *out_hz = scope.hz;
        }
        if output.is_null() || output_len == 0 {
            return scope.len;
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        scope.copy_linear_i8(output).unwrap_or(0)
    }
}

/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` f32s when `output_len > 0`.
/// `out_sample_rate` and `out_hz` may be null.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_copy_scope_f32(
    engine: *const CosmoPd101FfiEngine,
    output: *mut f32,
    output_len: usize,
    out_sample_rate: *mut f32,
    out_hz: *mut f32,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let scope = engine
            .scope_snapshot
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        if !out_sample_rate.is_null() {
            *out_sample_rate = scope.sample_rate;
        }
        if !out_hz.is_null() {
            *out_hz = scope.hz;
        }
        if output.is_null() || output_len == 0 {
            return scope.len;
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        scope.copy_linear_f32(output).unwrap_or(0)
    }
}

/// Copy the newest `output_len` scope samples in chronological order.
///
/// This windowed variant accepts an output buffer smaller than the native
/// ring, allowing AUv3 to retain enough cycles for phase locking without
/// transferring all 4096 samples on every poll.
///
/// # Safety
///
/// `engine` must be a valid, non-null pointer returned by
/// [`cosmo_pd101_ffi_engine_create`]. `output` must be non-null and point to a
/// buffer of at least `output_len` f32s when `output_len > 0`.
/// `out_sample_rate` and `out_hz` may be null.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_copy_scope_f32_tail(
    engine: *const CosmoPd101FfiEngine,
    output: *mut f32,
    output_len: usize,
    out_sample_rate: *mut f32,
    out_hz: *mut f32,
) -> usize {
    unsafe {
        let Ok(engine) = engine_ref(engine) else {
            return 0;
        };
        engine.drain_retired_params();
        let scope = engine
            .scope_snapshot
            .lock()
            .unwrap_or_else(|poison| poison.into_inner());
        if !out_sample_rate.is_null() {
            *out_sample_rate = scope.sample_rate;
        }
        if !out_hz.is_null() {
            *out_hz = scope.hz;
        }
        if output.is_null() || output_len == 0 {
            return scope.len;
        }
        let Ok(output) = output_slice_mut(output, output_len) else {
            return 0;
        };
        scope.copy_tail_f32(output)
    }
}

#[cfg(test)]
mod tests {
    use std::ffi::CString;
    use std::thread;

    use super::*;

    #[test]
    fn ffi_engine_renders_nonzero_audio_after_note_on() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 128);
        assert!(!engine.is_null());

        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 60, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );
        let mut left = vec![0.0; 128];
        let mut right = vec![0.0; 128];
        let status = unsafe {
            cosmo_pd101_ffi_render_stereo(engine, left.as_mut_ptr(), right.as_mut_ptr(), 128)
        };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        assert!(left.iter().any(|sample| sample.abs() > 0.000_001));
        assert_eq!(left, right);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_preset_cut_respects_queued_note_order() {
        let engine = cosmo_pd101_ffi_engine_create(48_000., 128);
        let mut output = [0.; 128];
        let render = |output: &mut [f32]| {
            assert_eq!(
                unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) },
                CosmoPd101FfiStatus::Ok
            );
        };
        cosmo_pd101_ffi_note_on(engine, 60, 0., 1.);
        render(&mut output);
        assert!(output.iter().any(|s| s.abs() > 0.0001));
        cosmo_pd101_ffi_note_on(engine, 62, 0., 1.);
        cosmo_pd101_ffi_cut_voices(engine);
        render(&mut output);
        assert_eq!(output, [0.; 128]);
        cosmo_pd101_ffi_cut_voices(engine);
        cosmo_pd101_ffi_note_on(engine, 60, 0., 1.);
        render(&mut output);
        assert!(output.iter().any(|s| s.abs() > 0.0001));
        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn returning_to_anomalous_transmission_does_not_replay_effect_history() {
        let render = |play: bool| {
            let engine = cosmo_pd101_ffi_engine_create(48_000., 128);
            let mut block = [0.; 128];
            let mut returned = Vec::new();
            for (i, name) in [
                "Anomalous Transmission",
                "Blissful Brass",
                "Anomalous Transmission",
            ]
            .iter()
            .enumerate()
            {
                let preset = factory_presets().iter().find(|p| p.name == *name).unwrap();
                let json = std::ffi::CString::new(preset.params_json.as_str()).unwrap();
                assert_eq!(cosmo_pd101_ffi_cut_voices(engine), CosmoPd101FfiStatus::Ok);
                assert_eq!(
                    unsafe { cosmo_pd101_ffi_set_params_json(engine, json.as_ptr()) },
                    CosmoPd101FfiStatus::Ok
                );
                if play && i == 0 {
                    assert_eq!(
                        cosmo_pd101_ffi_note_on(engine, 60, 261.626, 1.),
                        CosmoPd101FfiStatus::Ok
                    );
                }
                let mut peak = 0.0_f32;
                for _ in 0..375 {
                    assert_eq!(
                        unsafe {
                            cosmo_pd101_ffi_render_mono(engine, block.as_mut_ptr(), block.len())
                        },
                        CosmoPd101FfiStatus::Ok
                    );
                    peak = block.iter().fold(peak, |m, s| m.max(s.abs()));
                    if i == 2 {
                        returned.extend_from_slice(&block);
                    }
                }
                if play && i == 0 {
                    assert!(peak > 0.05);
                }
                if i == 1 {
                    assert_eq!(peak, 0.);
                }
            }
            unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
            returned
        };
        // Lo-fi generates a noise floor even with no notes. Compare against a silent performance.
        let residual = render(true)
            .iter()
            .zip(render(false))
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f32, f32::max);
        assert!(residual < 1e-6, "previous preset leaked audio: {residual}");
    }

    #[test]
    fn scope_ring_tail_copy_returns_latest_samples_in_order() {
        let mut ring = ScopeRing::new(48_000.0);
        let samples: Vec<f32> = (0..(SCOPE_CAPACITY + 17)).map(|i| i as f32).collect();
        ring.push_block(&samples, 48_000.0, 110.0);

        let tail_len = 40;
        let mut tail = vec![0.0; tail_len];
        assert_eq!(ring.copy_tail_f32(&mut tail), tail.len());
        assert_eq!(
            tail,
            (SCOPE_CAPACITY + 17 - tail_len..SCOPE_CAPACITY + 17)
                .map(|i| i as f32)
                .collect::<Vec<_>>()
        );
    }

    #[test]
    fn ffi_params_roundtrip_uses_caller_owned_buffer() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());

        let params = SynthParams {
            volume: 0.23,
            ..Default::default()
        };
        let json = CString::new(serde_json::to_string(&params).unwrap()).unwrap();
        let status = unsafe { cosmo_pd101_ffi_set_params_json(engine, json.as_ptr()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let required = unsafe { cosmo_pd101_ffi_get_params_json(engine, ptr::null_mut(), 0) };
        assert!(required > 0);
        let mut buffer = vec![0; required];
        let written =
            unsafe { cosmo_pd101_ffi_get_params_json(engine, buffer.as_mut_ptr(), buffer.len()) };
        assert_eq!(written, required);

        let decoded: SynthParams = serde_json::from_slice(&buffer).unwrap();
        assert_eq!(decoded.volume, 0.23);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_rejects_render_blocks_larger_than_preallocated_capacity() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 8);
        assert!(!engine.is_null());
        let mut output = vec![0.0; 16];

        let status = unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), 16) };
        assert_eq!(status, CosmoPd101FfiStatus::InvalidArgument);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_set_voice_limit_rejects_null_engine() {
        assert_eq!(
            cosmo_pd101_ffi_set_voice_limit(ptr::null_mut(), 1),
            CosmoPd101FfiStatus::NullPointer,
        );
    }

    #[test]
    fn ffi_set_voice_limit_accepts_valid_and_out_of_range_values() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());
        let mut output = vec![0.0; 64];

        assert_eq!(
            cosmo_pd101_ffi_set_voice_limit(engine, 4),
            CosmoPd101FfiStatus::Ok,
        );
        unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) };
        assert_eq!(
            unsafe { &*engine }.mod_snapshot.lock().unwrap().voice_limit,
            4
        );

        assert_eq!(
            cosmo_pd101_ffi_set_voice_limit(engine, 0),
            CosmoPd101FfiStatus::Ok,
        );
        unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) };
        assert_eq!(
            unsafe { &*engine }.mod_snapshot.lock().unwrap().voice_limit as usize,
            cosmo_synth_engine::params::MIN_VOICE_LIMIT,
        );

        assert_eq!(
            cosmo_pd101_ffi_set_voice_limit(engine, usize::MAX),
            CosmoPd101FfiStatus::Ok,
        );
        unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) };
        assert_eq!(
            unsafe { &*engine }.mod_snapshot.lock().unwrap().voice_limit as usize,
            cosmo_synth_engine::params::MAX_VOICES,
        );

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_set_voice_limit_one_reuses_single_poly_voice() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());

        assert_eq!(
            cosmo_pd101_ffi_set_voice_limit(engine, 1),
            CosmoPd101FfiStatus::Ok,
        );
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 60, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 64, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );

        let mut output = vec![0.0; 64];
        unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) };
        let voices = unsafe { &*engine }.voice_snapshot.lock().unwrap();
        let active_notes: Vec<_> = voices
            .iter()
            .filter(|voice| voice.active && voice.note.is_some())
            .map(|voice| (voice.index, voice.note))
            .collect();
        assert_eq!(active_notes, vec![(0, Some(64))]);
        drop(voices);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_parameter_info_exposes_stable_automatable_metadata() {
        let count = cosmo_pd101_ffi_get_parameter_count();
        assert!(count >= 20);

        let mut info = CosmoPd101FfiParamInfo::default();
        let status = unsafe { cosmo_pd101_ffi_get_parameter_info(0, &mut info) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        assert_eq!(info.id, 1);

        let key = unsafe { CStr::from_ptr(info.key.as_ptr()) }
            .to_str()
            .unwrap();
        let label = unsafe { CStr::from_ptr(info.label.as_ptr()) }
            .to_str()
            .unwrap();
        assert_eq!(key, "volume");
        assert_eq!(label, "%");
        assert_eq!(info.min_value, 0.0);
        assert_eq!(info.max_value, 1.0);
        assert_eq!(info.flags & PARAM_FLAG_AUTOMATABLE, PARAM_FLAG_AUTOMATABLE);
    }

    #[test]
    fn ffi_parameter_value_updates_synth_params() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());

        let status = cosmo_pd101_ffi_set_parameter_value(engine, 1, 0.61);
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let mut value = 0.0;
        let status = unsafe { cosmo_pd101_ffi_get_parameter_value(engine, 1, &mut value) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        assert!((value - 0.61).abs() < 0.000_001);

        let required = unsafe { cosmo_pd101_ffi_get_params_json(engine, ptr::null_mut(), 0) };
        let mut buffer = vec![0; required];
        unsafe { cosmo_pd101_ffi_get_params_json(engine, buffer.as_mut_ptr(), buffer.len()) };
        let decoded: SynthParams = serde_json::from_slice(&buffer).unwrap();
        assert!((decoded.volume - 0.61).abs() < 0.000_001);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_scope_copy_returns_rendered_samples_and_metadata() {
        let engine = cosmo_pd101_ffi_engine_create(48_000.0, 32);
        assert!(!engine.is_null());
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 57, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );

        let mut mono = vec![0.0; 32];
        let status = unsafe { cosmo_pd101_ffi_render_mono(engine, mono.as_mut_ptr(), mono.len()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let mut scope = vec![0; 32];
        let mut sample_rate = 0.0;
        let mut hz = 0.0;
        let copied = unsafe {
            cosmo_pd101_ffi_copy_scope_i8(
                engine,
                scope.as_mut_ptr(),
                scope.len(),
                &mut sample_rate,
                &mut hz,
            )
        };
        assert_eq!(copied, 32);
        assert_eq!(sample_rate, 48_000.0);
        assert!(hz > 0.0);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_scope_copy_f32_preserves_float_samples() {
        let engine = cosmo_pd101_ffi_engine_create(48_000.0, 32);
        assert!(!engine.is_null());
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 57, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );

        let mut mono = vec![0.0; 32];
        let status = unsafe { cosmo_pd101_ffi_render_mono(engine, mono.as_mut_ptr(), mono.len()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let required = unsafe {
            cosmo_pd101_ffi_copy_scope_f32(
                engine,
                ptr::null_mut(),
                0,
                ptr::null_mut(),
                ptr::null_mut(),
            )
        };
        assert_eq!(required, 32);
        let mut scope = vec![0.0; required];
        let mut sample_rate = 0.0;
        let mut hz = 0.0;
        let copied = unsafe {
            cosmo_pd101_ffi_copy_scope_f32(
                engine,
                scope.as_mut_ptr(),
                scope.len(),
                &mut sample_rate,
                &mut hz,
            )
        };
        assert_eq!(copied, 32);
        assert_eq!(sample_rate, 48_000.0);
        assert!(hz > 0.0);
        assert_eq!(scope, mono);

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_mod_routes_roundtrip_and_produce_audible_lfo_output() {
        use cosmo_synth_engine::params::{ModDestination, ModMatrix, ModRoute, ModSource};

        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 512);
        assert!(!engine.is_null());

        // Build SynthParams with an active LFO1→Volume mod route and non-zero LFO depth.
        let mut params = SynthParams::default();
        assert!(
            params.lfo.depth > 0.0,
            "SynthParams::default() must have lfo.depth > 0 (Rust default is 0.2)"
        );
        params.mod_matrix = ModMatrix {
            routes: vec![ModRoute {
                source: ModSource::Lfo1,
                destination: ModDestination::Volume.into(),
                amount: 1.0,
                enabled: true,
            }],
            layout: None,
        };
        let json = CString::new(serde_json::to_string(&params).unwrap()).unwrap();
        let status = unsafe { cosmo_pd101_ffi_set_params_json(engine, json.as_ptr()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        // Verify mod routes survive the JSON roundtrip.
        let required = unsafe { cosmo_pd101_ffi_get_params_json(engine, ptr::null_mut(), 0) };
        assert!(required > 0);
        let mut buffer = vec![0u8; required];
        let written =
            unsafe { cosmo_pd101_ffi_get_params_json(engine, buffer.as_mut_ptr(), buffer.len()) };
        assert_eq!(written, required);
        let decoded: SynthParams = serde_json::from_slice(&buffer).unwrap();
        assert_eq!(decoded.mod_matrix.routes.len(), 1);
        assert!(decoded.mod_matrix.routes[0].enabled);
        assert_eq!(decoded.mod_matrix.routes[0].source, ModSource::Lfo1);
        assert_eq!(
            decoded.mod_matrix.routes[0].destination.control,
            ModDestination::Volume
        );
        assert!((decoded.mod_matrix.routes[0].amount - 1.0).abs() < 0.000_001);

        // Render two 512-sample blocks with a held note and verify that the peak amplitude
        // differs between them — confirming that the LFO is actually modulating the volume.
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 60, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok
        );
        let mut block1 = vec![0.0f32; 512];
        let mut block2 = vec![0.0f32; 512];
        let status =
            unsafe { cosmo_pd101_ffi_render_mono(engine, block1.as_mut_ptr(), block1.len()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        let status =
            unsafe { cosmo_pd101_ffi_render_mono(engine, block2.as_mut_ptr(), block2.len()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let peak1: f32 = block1.iter().map(|s| s.abs()).fold(0.0, f32::max);
        let peak2: f32 = block2.iter().map(|s| s.abs()).fold(0.0, f32::max);
        assert!(peak1 > 0.0, "block1 should have audio output");
        assert!(peak2 > 0.0, "block2 should have audio output");
        // With LFO1 modulating volume at 5 Hz (1 full cycle / 44100 * 5 samples ≈ 8820),
        // two adjacent 512-sample blocks will have slightly different peak amplitudes.
        assert!(
            (peak1 - peak2).abs() > 0.000_001,
            "LFO modulation should produce differing peak amplitudes between blocks (peak1={peak1:.6}, peak2={peak2:.6})"
        );

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_runtime_voice_states_json_reports_active_note() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 60, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok,
        );

        let mut output = vec![0.0; 64];
        let status = unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), 64) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);

        let required =
            unsafe { cosmo_pd101_ffi_get_runtime_voice_states_json(engine, ptr::null_mut(), 0) };
        assert!(required > 0);

        let mut buffer = vec![0; required];
        let written = unsafe {
            cosmo_pd101_ffi_get_runtime_voice_states_json(engine, buffer.as_mut_ptr(), buffer.len())
        };
        assert_eq!(written, required);

        let decoded: serde_json::Value = serde_json::from_slice(&buffer).unwrap();
        let voices = decoded.as_array().unwrap();
        assert!(voices.iter().any(|voice| {
            voice.get("active").and_then(|value| value.as_bool()) == Some(true)
                && voice.get("note").and_then(|value| value.as_u64()) == Some(60)
        }));

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_retained_handle_survives_root_release() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());

        unsafe {
            cosmo_pd101_ffi_engine_retain(engine);
            cosmo_pd101_ffi_engine_destroy(engine);
        }
        assert_eq!(
            cosmo_pd101_ffi_note_on(engine, 60, 0.0, 1.0),
            CosmoPd101FfiStatus::Ok
        );
        let mut output = vec![0.0; 64];
        assert_eq!(
            unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) },
            CosmoPd101FfiStatus::Ok
        );
        assert!(output.iter().any(|sample| sample.abs() > 0.000_001));

        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_control_and_snapshot_calls_are_safe_during_rendering() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());
        let engine_address = engine as usize;

        unsafe { cosmo_pd101_ffi_engine_retain(engine) };
        let control = thread::spawn(move || {
            let engine = engine_address as *mut CosmoPd101FfiEngine;
            for index in 0..500 {
                assert_eq!(
                    cosmo_pd101_ffi_set_mod_wheel(engine, (index % 100) as f32 / 100.0),
                    CosmoPd101FfiStatus::Ok
                );
                let mut value = 0.0;
                assert_eq!(
                    unsafe { cosmo_pd101_ffi_get_parameter_value(engine, 1, &mut value) },
                    CosmoPd101FfiStatus::Ok
                );
            }
            unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
        });

        let mut output = vec![0.0; 64];
        for _ in 0..500 {
            assert_eq!(
                unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) },
                CosmoPd101FfiStatus::Ok
            );
        }
        control.join().unwrap();
        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }

    #[test]
    fn ffi_rejects_concurrent_render_entry() {
        let engine = cosmo_pd101_ffi_engine_create(44_100.0, 64);
        assert!(!engine.is_null());
        unsafe { &*engine }
            .render_active
            .store(true, Ordering::Release);
        let mut output = vec![0.0; 64];
        assert_eq!(
            unsafe { cosmo_pd101_ffi_render_mono(engine, output.as_mut_ptr(), output.len()) },
            CosmoPd101FfiStatus::ConcurrentRender
        );
        unsafe { &*engine }
            .render_active
            .store(false, Ordering::Release);
        unsafe { cosmo_pd101_ffi_engine_destroy(engine) };
    }
}
