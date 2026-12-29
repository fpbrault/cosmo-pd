//! Cross-adapter behavior contract tests (#425).
//!
//! Runs the same host inputs through both maintained native adapters:
//! - Desktop Truce (`CzPlugin` / `CzPluginDspState`)
//! - Dedicated iPad AUv3 Rust FFI (`CosmoPd101FfiEngine` / `cosmo_pd101_ffi_*`)
//!
//! Asserts observable parity across timed notes (#412), automation (#412/#416),
//! tempo/loop/stop transport (#413), MIDI learn & CC timing (#414), performance
//! macros (#415), parameter defaults & feedback (#416/#424), and session recall
//! (#417/#427).

use std::ffi::{CStr, CString, c_void};
use std::fs;
use std::sync::Arc;
use std::sync::atomic::Ordering;
use std::time::{SystemTime, UNIX_EPOCH};

use cosmo_synth_engine::params::{FxSlotConfig, LfoRateMode, SynthParams, TremoloParams};
use truce::prelude::*;
use truce_core::events::TransportInfo;

use crate::ffi::midi_learn::{cosmo_pd101_ffi_midi_bind, cosmo_pd101_ffi_midi_binding};
use crate::ffi::timeline::{
    Timeline, cosmo_pd101_ffi_render_events, cosmo_pd101_ffi_timed_midi,
    cosmo_pd101_ffi_timed_parameter, cosmo_pd101_ffi_transport,
};
use crate::ffi::{
    CosmoPd101FfiEngine, CosmoPd101FfiParamInfo, CosmoPd101FfiStatus,
    cosmo_pd101_ffi_engine_create, cosmo_pd101_ffi_engine_destroy,
    cosmo_pd101_ffi_get_parameter_count, cosmo_pd101_ffi_get_parameter_info,
    cosmo_pd101_ffi_get_parameter_value, cosmo_pd101_ffi_get_params_json,
    cosmo_pd101_ffi_params_revision, cosmo_pd101_ffi_set_params_json,
    cosmo_pd101_ffi_set_params_json_raw,
};
use crate::params::{CzPluginParams, DAW_PARAM_IDS, daw_param_id_by_key};
use crate::plugin::{CzPlugin, CzPluginDspState};

const SAMPLE_RATE: f64 = 48_000.0;
const BLOCK_SIZE: usize = 64;
const AUDIO_TOLERANCE: f32 = 1.0e-6;

#[derive(Clone, Copy)]
struct CommonTransport {
    bpm: f64,
    playing: bool,
    beats: f64,
}

impl Default for CommonTransport {
    fn default() -> Self {
        Self {
            bpm: 120.0,
            playing: false,
            beats: 0.0,
        }
    }
}

#[derive(Clone, Copy)]
enum CommonEvent {
    NoteOn {
        offset: usize,
        note: u8,
        velocity: u8,
    },
    NoteOff {
        offset: usize,
        note: u8,
    },
    ControlChange {
        offset: usize,
        channel: u8,
        cc: u8,
        value: u8,
    },
    PitchBend {
        offset: usize,
        channel: u8,
        /// 14-bit MIDI 1.0 pitch bend (0..=16383, center 8192).
        value_14bit: u16,
    },
    Aftertouch {
        offset: usize,
        channel: u8,
        value: u8,
    },
    ParamStep {
        offset: usize,
        key: &'static str,
        value: f32,
    },
}

struct FfiEngineGuard(*mut CosmoPd101FfiEngine);

impl FfiEngineGuard {
    fn new(sample_rate: f64, max_frames: usize) -> Self {
        let ptr = cosmo_pd101_ffi_engine_create(sample_rate as f32, max_frames);
        assert!(!ptr.is_null(), "FFI engine creation failed");
        Self(ptr)
    }

    fn as_ptr(&self) -> *mut CosmoPd101FfiEngine {
        self.0
    }

    fn params_snapshot(&self) -> SynthParams {
        let mut buf = vec![0_u8; 256 * 1024];
        let written =
            unsafe { cosmo_pd101_ffi_get_params_json(self.0, buf.as_mut_ptr(), buf.len()) };
        assert!(written > 0 && written <= buf.len());
        let json = std::str::from_utf8(&buf[..written]).unwrap();
        serde_json::from_str(json).unwrap()
    }

    fn set_params(&self, params: &SynthParams) {
        let json = serde_json::to_string(params).unwrap();
        let c_json = CString::new(json).unwrap();
        let status = unsafe { cosmo_pd101_ffi_set_params_json(self.0, c_json.as_ptr()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
    }

    fn set_params_raw(&self, params: &SynthParams) {
        let json = serde_json::to_string(params).unwrap();
        let c_json = CString::new(json).unwrap();
        let status = unsafe { cosmo_pd101_ffi_set_params_json_raw(self.0, c_json.as_ptr()) };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
    }
}

fn ffi_param_id(target_key: &str) -> u32 {
    let count = cosmo_pd101_ffi_get_parameter_count();
    for index in 0..count {
        let mut info = CosmoPd101FfiParamInfo::default();
        assert_eq!(
            unsafe { cosmo_pd101_ffi_get_parameter_info(index, &mut info) },
            CosmoPd101FfiStatus::Ok
        );
        let key = unsafe { CStr::from_ptr(info.key.as_ptr()) }
            .to_str()
            .unwrap();
        if key == target_key {
            return info.id;
        }
    }
    panic!("AUv3 FFI missing parameter key {target_key}");
}

impl Drop for FfiEngineGuard {
    fn drop(&mut self) {
        unsafe { cosmo_pd101_ffi_engine_destroy(self.0) };
    }
}

fn with_isolated_data_dir<T>(f: impl FnOnce() -> T) -> T {
    let _guard = crate::global_settings::TEST_DATA_DIR_LOCK
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner());
    let unique = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or_default();
    let dir = std::env::temp_dir().join(format!("cosmo-adapter-contract-{unique}"));
    fs::create_dir_all(&dir).unwrap();
    unsafe {
        std::env::set_var("COSMO_PD101_DATA_DIR", &dir);
    }
    crate::global_settings::reset_global_settings_cache();
    crate::midi_learn::reset_global_midi_bindings();
    let result = f();
    crate::global_settings::reset_global_settings_cache();
    crate::midi_learn::reset_global_midi_bindings();
    unsafe {
        std::env::remove_var("COSMO_PD101_DATA_DIR");
    }
    let _ = fs::remove_dir_all(dir);
    result
}

fn render_truce_block(
    plugin: &mut CzPluginDspState,
    transport: CommonTransport,
    events: &[CommonEvent],
) -> (Vec<f32>, Vec<f32>) {
    let mut left = vec![0.0_f32; BLOCK_SIZE];
    let mut right = vec![0.0_f32; BLOCK_SIZE];
    let inputs: [&[f32]; 0] = [];
    let mut outputs: [&mut [f32]; 2] = [&mut left, &mut right];
    let mut buffer = AudioBuffer::from_slices_checked(&inputs, &mut outputs, BLOCK_SIZE);

    let truce_transport = TransportInfo {
        tempo: transport.bpm,
        playing: transport.playing,
        position_beats: transport.beats,
        ..TransportInfo::default()
    };

    let mut list = EventList::default();
    for event in events {
        let (offset, body) = match *event {
            CommonEvent::NoteOn {
                offset,
                note,
                velocity,
            } => (
                offset as u32,
                EventBody::NoteOn {
                    group: 0,
                    channel: 0,
                    note,
                    velocity,
                },
            ),
            CommonEvent::NoteOff { offset, note } => (
                offset as u32,
                EventBody::NoteOff {
                    group: 0,
                    channel: 0,
                    note,
                    velocity: 0,
                },
            ),
            CommonEvent::ControlChange {
                offset,
                channel,
                cc,
                value,
            } => (
                offset as u32,
                EventBody::ControlChange {
                    group: 0,
                    channel,
                    cc,
                    value,
                },
            ),
            CommonEvent::PitchBend {
                offset,
                channel,
                value_14bit,
            } => (
                offset as u32,
                EventBody::PitchBend {
                    group: 0,
                    channel,
                    value: value_14bit,
                },
            ),
            CommonEvent::Aftertouch {
                offset,
                channel,
                value,
            } => (
                offset as u32,
                EventBody::ChannelPressure {
                    group: 0,
                    channel,
                    pressure: value,
                },
            ),
            CommonEvent::ParamStep { offset, key, value } => (
                offset as u32,
                EventBody::ParamChange {
                    id: daw_param_id_by_key(key).expect("truce param key"),
                    value: f64::from(value),
                },
            ),
        };
        list.push(Event {
            sample_offset: offset,
            port: 0,
            body,
        });
    }

    let mut output_events = EventList::default();
    let mut context = ProcessContext::new(
        &truce_transport,
        SAMPLE_RATE,
        BLOCK_SIZE,
        &mut output_events,
    );
    let params = plugin.test_params();
    <CzPlugin as PluginLogic>::process(plugin, params.as_ref(), &mut buffer, &list, &mut context);
    (left, right)
}

fn render_ffi_block(
    engine: &FfiEngineGuard,
    transport: CommonTransport,
    events: &[CommonEvent],
) -> (Vec<f32>, Vec<f32>) {
    struct Payload<'a> {
        transport: CommonTransport,
        events: &'a [CommonEvent],
    }

    unsafe extern "C" fn deliver(context: *mut c_void, timeline: *mut Timeline<'_>) {
        let payload = unsafe { &*(context as *const Payload<'_>) };
        let timeline = unsafe { &mut *timeline };
        unsafe {
            cosmo_pd101_ffi_transport(
                timeline,
                payload.transport.bpm,
                payload.transport.playing,
                payload.transport.beats,
            );
        }
        for event in payload.events {
            match *event {
                CommonEvent::NoteOn {
                    offset,
                    note,
                    velocity,
                } => unsafe {
                    cosmo_pd101_ffi_timed_midi(timeline, offset, 0x90, note, velocity);
                },
                CommonEvent::NoteOff { offset, note } => unsafe {
                    cosmo_pd101_ffi_timed_midi(timeline, offset, 0x80, note, 0);
                },
                CommonEvent::ControlChange {
                    offset,
                    channel,
                    cc,
                    value,
                } => unsafe {
                    cosmo_pd101_ffi_timed_midi(
                        timeline,
                        offset,
                        0xB0 | (channel & 0x0F),
                        cc,
                        value,
                    );
                },
                CommonEvent::PitchBend {
                    offset,
                    channel,
                    value_14bit,
                } => unsafe {
                    let lsb = (value_14bit & 0x7F) as u8;
                    let msb = ((value_14bit >> 7) & 0x7F) as u8;
                    cosmo_pd101_ffi_timed_midi(timeline, offset, 0xE0 | (channel & 0x0F), lsb, msb);
                },
                CommonEvent::Aftertouch {
                    offset,
                    channel,
                    value,
                } => unsafe {
                    cosmo_pd101_ffi_timed_midi(timeline, offset, 0xD0 | (channel & 0x0F), value, 0);
                },
                CommonEvent::ParamStep { offset, key, value } => unsafe {
                    cosmo_pd101_ffi_timed_parameter(timeline, offset, ffi_param_id(key), value, 0);
                },
            }
        }
    }

    let payload = Payload { transport, events };
    let mut left = vec![0.0_f32; BLOCK_SIZE];
    let mut right = vec![0.0_f32; BLOCK_SIZE];
    let status = unsafe {
        cosmo_pd101_ffi_render_events(
            engine.as_ptr(),
            left.as_mut_ptr(),
            right.as_mut_ptr(),
            BLOCK_SIZE,
            (&raw const payload).cast_mut().cast(),
            deliver,
        )
    };
    assert_eq!(status, CosmoPd101FfiStatus::Ok);
    (left, right)
}

fn assert_audio_matches(label: &str, truce: &(Vec<f32>, Vec<f32>), ffi: &(Vec<f32>, Vec<f32>)) {
    assert_eq!(truce.0.len(), ffi.0.len(), "{label}: left length mismatch");
    assert_eq!(truce.1.len(), ffi.1.len(), "{label}: right length mismatch");
    for (i, (&tl, &fl)) in truce.0.iter().zip(ffi.0.iter()).enumerate() {
        assert!(
            (tl - fl).abs() <= AUDIO_TOLERANCE,
            "{label}: left sample {i} diverged (truce={tl}, ffi={fl})"
        );
    }
    for (i, (&tr, &fr)) in truce.1.iter().zip(ffi.1.iter()).enumerate() {
        assert!(
            (tr - fr).abs() <= AUDIO_TOLERANCE,
            "{label}: right sample {i} diverged (truce={tr}, ffi={fr})"
        );
    }
}

fn set_truce_params(truce: &mut CzPluginDspState, params: SynthParams) {
    let host_params = truce.test_params();
    crate::params::sync_all_daw_params_from_synth(host_params.as_ref(), &params);
    let rt_params = crate::plugin::build_rt_synth_params(&params);
    truce.audio.cached_rt_synth_params = rt_params.clone();
    if let Some(processor) = truce.audio.processor.as_mut() {
        processor.set_shared_params(Arc::new(rt_params));
        processor.reset_audio_state();
    }
    truce
        .shared_state
        .synth
        .synth_params
        .store(Arc::new(params));
    let next_ver = truce
        .shared_state
        .synth
        .synth_params_version
        .fetch_add(1, Ordering::AcqRel)
        + 1;
    truce.audio.cached_synth_params_version = next_ver;
}

fn make_pair() -> (CzPluginDspState, FfiEngineGuard) {
    let mut truce = CzPlugin::new(Arc::new(CzPluginParams::new()));
    truce.reset(SAMPLE_RATE, BLOCK_SIZE);
    let default_params = SynthParams::default();
    set_truce_params(&mut truce, default_params.clone());
    let ffi = FfiEngineGuard::new(SAMPLE_RATE, BLOCK_SIZE);
    ffi.set_params(&default_params);
    (truce, ffi)
}

#[test]
fn contract_timed_notes_match_across_adapters() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();
        let events = [
            CommonEvent::NoteOn {
                offset: 16,
                note: 60,
                velocity: 127,
            },
            CommonEvent::NoteOff {
                offset: 48,
                note: 60,
            },
        ];

        let truce_out = render_truce_block(&mut truce, CommonTransport::default(), &events);
        let ffi_out = render_ffi_block(&ffi, CommonTransport::default(), &events);

        assert!(truce_out.0[..16].iter().all(|&s| s == 0.0));
        assert!(ffi_out.0[..16].iter().all(|&s| s == 0.0));
        assert!(truce_out.0[16..48].iter().any(|&s| s.abs() > 1.0e-4));
        assert_audio_matches("timed_notes", &truce_out, &ffi_out);
    });
}

#[test]
fn contract_automation_step_and_auv3_ramp_reach_matching_target() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();
        let step_events = [
            CommonEvent::NoteOn {
                offset: 0,
                note: 60,
                velocity: 127,
            },
            CommonEvent::ParamStep {
                offset: 32,
                key: "volume",
                value: 0.25,
            },
        ];

        let truce_out = render_truce_block(&mut truce, CommonTransport::default(), &step_events);
        let ffi_out = render_ffi_block(&ffi, CommonTransport::default(), &step_events);

        assert_audio_matches("automation_step", &truce_out, &ffi_out);
        assert!((truce.shared_state.synth.synth_params.load().volume - 0.25).abs() < 1e-6);
        assert!((ffi.params_snapshot().volume - 0.25).abs() < 1e-6);

        // Intentional platform difference: AUv3 natively interpolates timed
        // parameter ramps per sample; confirm the ramp reaches target cleanly.
        unsafe extern "C" fn deliver_ramp(_ctx: *mut c_void, timeline: *mut Timeline<'_>) {
            let timeline = unsafe { &mut *timeline };
            unsafe {
                cosmo_pd101_ffi_timed_parameter(timeline, 0, ffi_param_id("volume"), 0.75, 32);
            }
        }
        let mut left = vec![0.0_f32; BLOCK_SIZE];
        let mut right = vec![0.0_f32; BLOCK_SIZE];
        let status = unsafe {
            cosmo_pd101_ffi_render_events(
                ffi.as_ptr(),
                left.as_mut_ptr(),
                right.as_mut_ptr(),
                BLOCK_SIZE,
                std::ptr::null_mut(),
                deliver_ramp,
            )
        };
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        assert!((ffi.params_snapshot().volume - 0.75).abs() < 1e-5);
    });
}

#[test]
fn contract_host_tempo_loop_and_stop_match_across_adapters() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();

        // Enable tempo-synced LFO + tremolo so host BPM and beat jumps are audible.
        let mut synced = SynthParams {
            tempo_bpm: 110.0,
            ..SynthParams::default()
        };
        synced.lfo.rate_mode = LfoRateMode::Sync;
        synced.fx_slots[0] = FxSlotConfig::Tremolo(TremoloParams {
            enabled: true,
            rate_mode: LfoRateMode::Sync,
            depth: 1.0,
            ..Default::default()
        });
        set_truce_params(&mut truce, synced.clone());
        ffi.set_params(&synced);

        let note_on = [CommonEvent::NoteOn {
            offset: 0,
            note: 60,
            velocity: 110,
        }];

        // 1. Playing at 60 BPM.
        let t60 = CommonTransport {
            bpm: 60.0,
            playing: true,
            beats: 0.0,
        };
        assert_audio_matches(
            "tempo_60",
            &render_truce_block(&mut truce, t60, &note_on),
            &render_ffi_block(&ffi, t60, &note_on),
        );

        // 2. Tempo change to 150 BPM.
        let t150 = CommonTransport {
            bpm: 150.0,
            playing: true,
            beats: 0.25,
        };
        assert_audio_matches(
            "tempo_150",
            &render_truce_block(&mut truce, t150, &[]),
            &render_ffi_block(&ffi, t150, &[]),
        );

        // 3. Loop jump back to beat 0.0.
        let loop_back = CommonTransport {
            bpm: 150.0,
            playing: true,
            beats: 0.0,
        };
        assert_audio_matches(
            "loop_return",
            &render_truce_block(&mut truce, loop_back, &[]),
            &render_ffi_block(&ffi, loop_back, &[]),
        );

        // Saved patch manual tempo must stay untouched on both adapters.
        assert_eq!(
            truce.shared_state.synth.synth_params.load().tempo_bpm,
            110.0
        );
        assert_eq!(ffi.params_snapshot().tempo_bpm, 110.0);

        // 4. Transition from playing to stopped releases held notes on both.
        let stopped = CommonTransport {
            bpm: 150.0,
            playing: false,
            beats: 0.5,
        };
        assert_audio_matches(
            "transport_stop",
            &render_truce_block(&mut truce, stopped, &[]),
            &render_ffi_block(&ffi, stopped, &[]),
        );
    });
}

#[test]
fn contract_midi_learn_and_timed_cc_match_across_adapters() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();

        // Arm MIDI learn for Macro1 on both adapters.
        truce.shared_state.midi_learn.set_learn_mode(true);
        truce
            .shared_state
            .midi_learn
            .set_pending_param_key(Some("macro1".to_owned()));
        let macro1_ffi_id = ffi_param_id("macro1");
        assert_eq!(
            cosmo_pd101_ffi_midi_bind(ffi.as_ptr(), macro1_ffi_id, 0, -2),
            0
        );

        let events = [
            CommonEvent::NoteOn {
                offset: 0,
                note: 60,
                velocity: 120,
            },
            CommonEvent::ControlChange {
                offset: 24,
                channel: 0,
                cc: 74,
                value: 32,
            },
        ];

        let truce_out = render_truce_block(&mut truce, CommonTransport::default(), &events);
        let ffi_out = render_ffi_block(&ffi, CommonTransport::default(), &events);

        assert_audio_matches("midi_learn_timed_cc", &truce_out, &ffi_out);

        // Both adapters learned CC 74 on channel 0 and updated Macro1.
        assert!(truce.shared_state.midi_learn.has_capture());
        assert_eq!(
            cosmo_pd101_ffi_midi_binding(ffi.as_ptr(), macro1_ffi_id),
            74
        );
        let truce_macro = truce.shared_state.synth.synth_params.load().macro1;
        let ffi_macro = ffi.params_snapshot().macro1;
        assert!((truce_macro - ffi_macro).abs() < 1e-5);
    });
}

#[test]
fn contract_performance_macros_match_across_adapters() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();
        let events = [
            CommonEvent::NoteOn {
                offset: 0,
                note: 60,
                velocity: 120,
            },
            CommonEvent::ControlChange {
                offset: 8,
                channel: 0,
                cc: 64, // sustain on
                value: 127,
            },
            CommonEvent::ControlChange {
                offset: 16,
                channel: 0,
                cc: 1, // mod wheel
                value: 96,
            },
            CommonEvent::PitchBend {
                offset: 24,
                channel: 0,
                value_14bit: 12_288, // +0.5 bend
            },
            CommonEvent::Aftertouch {
                offset: 32,
                channel: 0,
                value: 80,
            },
            CommonEvent::NoteOff {
                offset: 40,
                note: 60,
            },
        ];

        let truce_out = render_truce_block(&mut truce, CommonTransport::default(), &events);
        let ffi_out = render_ffi_block(&ffi, CommonTransport::default(), &events);
        assert_audio_matches("performance_macros", &truce_out, &ffi_out);

        // Follow-up block with sustain still held should stay nonzero and identical.
        let truce_tail = render_truce_block(&mut truce, CommonTransport::default(), &[]);
        let ffi_tail = render_ffi_block(&ffi, CommonTransport::default(), &[]);
        assert!(truce_tail.0.iter().any(|&s| s.abs() > 1.0e-4));
        assert_audio_matches("sustain_tail", &truce_tail, &ffi_tail);
    });
}

#[test]
fn contract_parameter_defaults_and_feedback_revisions_match() {
    with_isolated_data_dir(|| {
        let (mut truce, ffi) = make_pair();

        // Automatable parameter count and defaults match across both adapters.
        assert_eq!(cosmo_pd101_ffi_get_parameter_count(), DAW_PARAM_IDS.len());
        let truce_defaults = crate::plugin::build_rt_synth_params(
            truce.shared_state.synth.synth_params.load().as_ref(),
        );
        let ffi_defaults = ffi.params_snapshot();
        assert_eq!(
            serde_json::to_value(&truce_defaults).unwrap(),
            serde_json::to_value(&ffi_defaults).unwrap()
        );

        for index in 0..DAW_PARAM_IDS.len() {
            let mut info = CosmoPd101FfiParamInfo::default();
            assert_eq!(
                unsafe { cosmo_pd101_ffi_get_parameter_info(index, &mut info) },
                CosmoPd101FfiStatus::Ok
            );
            let key = unsafe { CStr::from_ptr(info.key.as_ptr()) }
                .to_str()
                .unwrap();
            let label = unsafe { CStr::from_ptr(info.label.as_ptr()) }
                .to_str()
                .unwrap();
            assert!(!key.is_empty());
            assert!(!label.is_empty());

            let mut current = 0.0_f32;
            assert_eq!(
                unsafe { cosmo_pd101_ffi_get_parameter_value(ffi.as_ptr(), info.id, &mut current) },
                CosmoPd101FfiStatus::Ok
            );
            assert!(
                (current - info.default_value).abs() < 1e-5,
                "param {key} initial value {current} != default {}",
                info.default_value
            );
        }

        // Host automation advances editor feedback revisions on both adapters.
        let truce_rev_before = truce
            .shared_state
            .synth
            .synth_params_version
            .load(std::sync::atomic::Ordering::Acquire);
        let ffi_rev_before = cosmo_pd101_ffi_params_revision(ffi.as_ptr());

        let events = [CommonEvent::ParamStep {
            offset: 0,
            key: "volume",
            value: 0.25,
        }];
        render_truce_block(&mut truce, CommonTransport::default(), &events);
        render_ffi_block(&ffi, CommonTransport::default(), &events);

        let truce_rev_after = truce
            .shared_state
            .synth
            .synth_params_version
            .load(std::sync::atomic::Ordering::Acquire);
        let ffi_rev_after = cosmo_pd101_ffi_params_revision(ffi.as_ptr());
        assert!(truce_rev_after > truce_rev_before);
        assert!(ffi_rev_after > ffi_rev_before);
        assert!((truce.shared_state.synth.synth_params.load().volume - 0.25).abs() < 1e-6);
        assert!((ffi.params_snapshot().volume - 0.25).abs() < 1e-6);
    });
}

#[test]
fn contract_session_recall_restores_matching_patch_and_sound() {
    with_isolated_data_dir(|| {
        let (mut truce_a, ffi_a) = make_pair();

        let mut custom = SynthParams {
            volume: 0.42,
            tempo_bpm: 133.0,
            ..SynthParams::default()
        };
        custom.line1.octave = -1.0;
        set_truce_params(&mut truce_a, custom.clone());
        ffi_a.set_params(&custom);

        // Save from adapter A and restore into fresh adapter B.
        let truce_saved = truce_a.save_state();
        let ffi_saved = ffi_a.params_snapshot();

        let (mut truce_b, ffi_b) = make_pair();
        <CzPlugin as PluginLogic>::load_state(&mut truce_b, &truce_saved).unwrap();
        let restored_for_host = (*truce_b.shared_state.synth.synth_params.load_full()).clone();
        crate::params::sync_all_daw_params_from_synth(
            truce_b.test_params().as_ref(),
            &restored_for_host,
        );
        ffi_b.set_params_raw(&ffi_saved);

        let truce_restored = truce_b.shared_state.synth.synth_params.load();
        let ffi_restored = ffi_b.params_snapshot();
        assert!((truce_restored.volume - 0.42).abs() < 1e-5);
        assert!((ffi_restored.volume - 0.42).abs() < 1e-5);
        assert_eq!(truce_restored.tempo_bpm, 133.0);
        assert_eq!(ffi_restored.tempo_bpm, 133.0);
        assert_eq!(truce_restored.line1.octave, -1.0);
        assert_eq!(ffi_restored.line1.octave, -1.0);

        let note = [CommonEvent::NoteOn {
            offset: 0,
            note: 64,
            velocity: 100,
        }];
        assert_audio_matches(
            "session_recall_audio",
            &render_truce_block(&mut truce_b, CommonTransport::default(), &note),
            &render_ffi_block(&ffi_b, CommonTransport::default(), &note),
        );
    });
}
