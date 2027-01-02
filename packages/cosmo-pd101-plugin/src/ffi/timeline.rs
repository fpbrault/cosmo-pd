//! Stream the ordered AU list synchronously under the engine's render guard.
//! No fixed event limit, UI command queue or per-event telemetry copies.
use super::*;
use cosmo_synth_engine::processor::{CosmoInputEvent, CosmoTransportState};
use std::ffi::c_void;

type Deliver = unsafe extern "C" fn(*mut c_void, *mut Timeline<'_>);
pub(super) struct EventSource {
    context: *mut c_void,
    callback: Deliver,
}

impl EventSource {
    pub(super) fn deliver(self, timeline: &mut Timeline<'_>) {
        unsafe { (self.callback)(self.context, timeline) }
    }
}

#[derive(Clone, Copy)]
struct Ramp {
    start: f32,
    target: f32,
    elapsed: u32,
    duration: u32,
}

#[derive(Default)]
pub(super) struct Automation {
    ramps: [Option<Ramp>; AUTOMATABLE_PARAMS.len()],
    active: u32,
    dirty: u32,
}

impl Automation {
    pub(super) fn retain(&mut self, mask: u32) {
        self.active &= mask;
        self.dirty &= mask;
    }

    // A busy state reader defers publication until the next block. Never
    // overwrite a newer control snapshot waiting in the command queue.
    pub(super) fn publish(&mut self, engine: &CosmoPd101FfiEngine, source: &SynthParams) {
        if self.dirty == 0 {
            return;
        }
        let Ok(mut published) = engine.params.try_lock() else {
            return;
        };
        if !engine.commands.is_empty() {
            return;
        }
        let Some(params) = Arc::get_mut(&mut published) else {
            return;
        };
        while self.dirty != 0 {
            let index = self.dirty.trailing_zeros() as usize;
            self.dirty &= self.dirty - 1;
            let key = AUTOMATABLE_PARAMS[index].key;
            if let Some(value) = parameter_value(source, key) {
                set_parameter_value(params, key, value);
            }
        }
        engine.revision.fetch_add(1, Ordering::Release);
    }
}

pub(crate) struct Timeline<'a> {
    pub(super) midi: Option<&'a midi_learn::Mappings>,
    audio: &'a mut FfiAudioState,
    cursor: usize,
    frames: usize,
}

impl<'a> Timeline<'a> {
    pub(super) fn new(audio: &'a mut FfiAudioState, frames: usize) -> Self {
        Self {
            audio,
            midi: None,
            cursor: 0,
            frames,
        }
    }

    pub(super) fn advance(&mut self, offset: usize) {
        let end = offset.min(self.frames);
        while self.cursor < end {
            let mut active = self.audio.automation.active;
            let next = if active == 0 { end } else { self.cursor + 1 };
            self.audio
                .processor
                .process(&mut self.audio.scratch[self.cursor..next]);
            self.cursor = next;
            // The start sample has the initial value. The target is reached
            // exactly duration samples later, even across callback boundaries.
            while active != 0 {
                let i = active.trailing_zeros() as usize;
                active &= active - 1;
                let ramp = self.audio.automation.ramps[i].as_mut().unwrap();
                ramp.elapsed += 1;
                let value = if ramp.elapsed == ramp.duration {
                    self.audio.automation.active &= !(1 << i);
                    ramp.target
                } else {
                    ramp.start
                        + (ramp.target - ramp.start) * (ramp.elapsed as f32 / ramp.duration as f32)
                };
                self.write(i, value);
            }
        }
    }

    fn write(&mut self, i: usize, value: f32) {
        let applied = self
            .audio
            .processor
            .try_set_render_parameter(AUTOMATABLE_PARAMS[i].key, value);
        debug_assert!(applied);
        self.audio.automation.dirty |= 1 << i;
    }

    pub(super) fn parameter(&mut self, id: u32, value: f32, duration: u32) {
        let Some(i) = AUTOMATABLE_PARAMS.iter().position(|s| s.id == id) else {
            return;
        };
        if !value.is_finite() {
            return;
        }
        let spec = AUTOMATABLE_PARAMS[i];
        let target = value.clamp(spec.min, spec.max);
        if duration == 0 {
            self.audio.automation.active &= !(1 << i);
            self.write(i, target);
        } else if let Some(start) = parameter_value(&self.audio.processor.params, spec.key) {
            self.audio.automation.ramps[i] = Some(Ramp {
                start,
                target,
                elapsed: 0,
                duration,
            });
            self.audio.automation.active |= 1 << i;
        }
    }
}

/// Apply once, before the first event, so splitting a block never rewinds
/// synchronized modulation. Return the effective BPM for editor telemetry.
///
/// # Safety
/// Only call with the timeline supplied by the active render callback.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_transport(
    timeline: &mut Timeline<'_>,
    bpm: f64,
    playing: bool,
    beats: f64,
) -> f64 {
    let processor = &mut timeline.audio.processor;
    let host = bpm as f32;
    let tempo = (host.is_finite() && host > 0.0).then_some(host);
    let effective = tempo.unwrap_or(processor.params.tempo_bpm);
    processor.apply_transport_state(CosmoTransportState {
        // Even a transport-only host must be able to stop held notes.
        tempo_bpm: tempo.or_else(|| playing.then_some(effective)),
        playing,
        position_beats: beats,
    });
    f64::from(effective)
}

/// # Safety
/// The host supplies a live engine and two disjoint writable buffers of
/// `frames` samples. The callback must only use the timeline synchronously.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_render_events(
    engine: *mut CosmoPd101FfiEngine,
    left: *mut f32,
    right: *mut f32,
    frames: usize,
    context: *mut c_void,
    callback: Deliver,
) -> CosmoPd101FfiStatus {
    let Ok(engine) = engine_ref(engine) else {
        return CosmoPd101FfiStatus::NullPointer;
    };
    if left.is_null() || right.is_null() {
        return CosmoPd101FfiStatus::NullPointer;
    }
    let (left, right) = unsafe {
        (
            slice::from_raw_parts_mut(left, frames),
            slice::from_raw_parts_mut(right, frames),
        )
    };
    engine.render_stereo(frames, left, right, Some(EventSource { context, callback }))
}

/// # Safety
/// Only call with the timeline supplied by the active render callback.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_timed_parameter(
    timeline: &mut Timeline<'_>,
    offset: usize,
    id: u32,
    value: f32,
    duration: u32,
) {
    timeline.advance(offset);
    timeline.parameter(id, value, duration);
}

/// # Safety
/// Only call with the timeline supplied by the active render callback.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn cosmo_pd101_ffi_timed_midi(
    timeline: &mut Timeline<'_>,
    offset: usize,
    status: u8,
    a: u8,
    b: u8,
) {
    if a > 127 || b > 127 {
        return;
    }
    let event = match status & 0xf0 {
        0x80 => CosmoInputEvent::NoteOff { note: a },
        0x90 => CosmoInputEvent::NoteOn {
            note: a,
            velocity: f32::from(b) / 127.0,
        },
        0xa0 => CosmoInputEvent::PolyAftertouch {
            note: a,
            value: f32::from(b) / 127.0,
        },
        0xb0 => CosmoInputEvent::ControlChange {
            channel: status & 15,
            cc: a,
            value: b,
        },
        0xd0 => CosmoInputEvent::Aftertouch {
            value: f32::from(a) / 127.0,
        },
        0xe0 => CosmoInputEvent::PitchBend {
            value: (f32::from(a) + 128.0 * f32::from(b) - 8192.0) / 8192.0,
        },
        _ => return,
    };
    timeline.advance(offset);
    timeline.audio.processor.apply_input_event(event);
    if status & 0xf0 == 0xb0
        && let Some(midi) = timeline.midi
    {
        midi.apply(status & 15, a, b, |id, value| {
            timeline.parameter(id, value, 0)
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    unsafe extern "C" fn play(_: *mut c_void, timeline: *mut Timeline<'_>) {
        let t = unsafe { &mut *timeline };
        unsafe {
            cosmo_pd101_ffi_timed_midi(t, 13, 0x90, 60, 110);
            cosmo_pd101_ffi_timed_midi(t, 45, 0x80, 60, 0);
        }
    }

    #[test]
    fn learned_volume_matches_timed_host_automation() {
        unsafe extern "C" fn events(mode: *mut c_void, timeline: *mut Timeline<'_>) {
            unsafe {
                let t = &mut *timeline;

                t.advance(48);
                if mode.is_null() {
                    let capture = || cosmo_pd101_ffi_timed_midi(t, 48, 0xb4, 74, 0);
                    #[cfg(debug_assertions)]
                    assert_no_alloc::assert_no_alloc(capture);
                    #[cfg(not(debug_assertions))]
                    {
                        let mut run = capture;
                        run();
                    }
                } else {
                    t.parameter(1, 0.0, 0);
                }
            }
        }
        let render = |context: *mut c_void| {
            let engine = CosmoPd101FfiEngine::new(48000.0, 128);
            engine.enqueue(EngineCommand::NoteOn {
                note: 60,
                frequency: midi_note_to_freq(60),
                velocity: 120.0 / 127.0,
            });
            if context.is_null() {
                assert_eq!(midi_learn::cosmo_pd101_ffi_midi_bind(&engine, 1, -1, -2), 0);
            }
            let mut output = [0.0; 128];
            assert_eq!(
                engine.render_stereo(
                    128,
                    &mut output,
                    &mut [0.0; 128],
                    Some(EventSource {
                        context,
                        callback: events,
                    })
                ),
                CosmoPd101FfiStatus::Ok
            );
            output
        };
        let learned = render(ptr::null_mut());
        assert!(learned[..48].iter().any(|x| *x != 0.0));
        assert!(learned[48..].iter().all(|x| *x == 0.0));
        assert_eq!(learned, render(ptr::dangling_mut()));
    }

    #[test]
    fn short_note_matches_separate_buffers() {
        let engine = CosmoPd101FfiEngine::new(48000.0, 128);
        let mut left = [0.0; 128];
        let mut right = [0.0; 128];
        let status = engine.render_stereo(
            128,
            &mut left,
            &mut right,
            Some(EventSource {
                context: ptr::null_mut(),
                callback: play,
            }),
        );
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        let mut reference = CosmoProcessor::new(48000.0);
        let mut expected = [0.0; 128];
        reference.process(&mut expected[..13]);
        reference.note_on(60, midi_note_to_freq(60), 110.0 / 127.0);
        reference.process(&mut expected[13..45]);
        reference.note_off(60);
        reference.process(&mut expected[45..]);
        assert!(left[..13].iter().all(|v| *v == 0.0));
        assert!(left[13..45].iter().any(|v| *v != 0.0));
        assert_eq!(left, expected);
        assert_eq!(left, right);
    }

    unsafe extern "C" fn ramp(_: *mut c_void, timeline: *mut Timeline<'_>) {
        let t = unsafe { &mut *timeline };
        t.advance(8);
        t.parameter(1, 0.0, 0);
        t.parameter(1, 1.0, 64);
        t.parameter(2, 0.5, 16);
    }

    #[cfg(debug_assertions)]
    #[test]
    fn first_automated_block_publishes_without_allocating() {
        let engine = CosmoPd101FfiEngine::new(48000.0, 128);
        let mut left = [0.; 128];
        let mut right = [0.; 128];
        let status = assert_no_alloc::assert_no_alloc(|| {
            engine.render_stereo(
                128,
                &mut left,
                &mut right,
                Some(EventSource {
                    context: ptr::null_mut(),
                    callback: ramp,
                }),
            )
        });
        assert_eq!(status, CosmoPd101FfiStatus::Ok);
        assert_eq!(engine.revision.load(Ordering::Acquire), 1);
    }

    #[test]
    fn simultaneous_ramps_survive_block_boundaries_and_unrelated_edits() {
        let engine = CosmoPd101FfiEngine::new(48000.0, 128);
        let mut left = [0.; 128];
        let mut right = [0.; 128];
        assert_eq!(
            set_params_snapshot(&engine, SynthParams::default()),
            CosmoPd101FfiStatus::Ok
        );
        let render = |left: &mut [f32], right: &mut [f32], callback| {
            let status = engine.render_stereo(left.len(), left, right, callback);
            assert_eq!(status, CosmoPd101FfiStatus::Ok);
        };
        // Isolate host automation from initial preset/FX setup.
        render(&mut left, &mut right, None);
        let first = || {
            render(
                &mut left[..24],
                &mut right[..24],
                Some(EventSource {
                    context: ptr::null_mut(),
                    callback: ramp,
                }),
            )
        };
        #[cfg(debug_assertions)]
        assert_no_alloc::assert_no_alloc(first);
        #[cfg(not(debug_assertions))]
        {
            let mut render_first = first;
            render_first();
        }
        assert_eq!(engine.params.lock().unwrap().volume, 0.25);
        assert_eq!(engine.params.lock().unwrap().line1.dcw_base, 0.5);
        engine.enqueue(EngineCommand::SetScalar(3, 0.4));
        render(&mut left[..16], &mut right[..16], None);
        assert_eq!(engine.params.lock().unwrap().volume, 0.5);
        render(&mut left, &mut right, None);
        assert_eq!(engine.params.lock().unwrap().volume, 1.0);
    }
}

#[cfg(test)]
mod transport_tests {
    use super::*;
    use cosmo_synth_engine::params::{FxSlotConfig, LfoRateMode, TremoloParams};

    fn synced(bpm: f64, manual: f32) -> (f32, Vec<f32>) {
        let mut audio = FfiAudioState::new(48000.0, 2048);
        let mut params = SynthParams {
            tempo_bpm: manual,
            ..SynthParams::default()
        };
        params.lfo.rate_mode = LfoRateMode::Sync;
        params.fx_slots[0] = FxSlotConfig::Tremolo(TremoloParams {
            enabled: true,
            rate_mode: LfoRateMode::Sync,
            depth: 1.0,
            ..Default::default()
        });
        audio.processor.set_params(params);
        let mut t = Timeline::new(&mut audio, 2048);
        let tempo = unsafe { cosmo_pd101_ffi_transport(&mut t, bpm, false, f64::NAN) };
        t.advance(2048);
        assert!(
            (audio.processor.lfo_phase - tempo as f32 / 60.0 * 2048.0 / 48000.0).abs() < 0.00001
        );
        let samples = (0..256).map(|_| audio.processor.fx.process(1.0)).collect();
        (audio.processor.lfo_phase, samples)
    }

    #[test]
    fn synced_lfo_and_tremolo_follow_host_or_manual_bpm() {
        let slow = synced(60.0, 111.0);
        let fast = synced(150.0, 111.0);
        assert_ne!(slow.1, fast.1);
        assert_eq!(slow, synced(0.0, 60.0));
        assert_eq!(fast, synced(f64::NAN, 150.0));
    }

    #[test]
    fn seeks_reanchor_lfo_and_stop_releases_notes() {
        let mut audio = FfiAudioState::new(48000.0, 64);
        audio.processor.params_mut().lfo.rate_mode = LfoRateMode::Sync;
        for beat in [1.25, 18.5, 1.25] {
            let mut t = Timeline::new(&mut audio, 1);
            unsafe { cosmo_pd101_ffi_transport(&mut t, 90.0, true, beat) };
            t.advance(1);
            assert_eq!(audio.processor.lfo_phase, beat.fract() as f32);
        }
        audio.processor.note_on(60, midi_note_to_freq(60), 1.0);
        let mut t = Timeline::new(&mut audio, 1);
        unsafe { cosmo_pd101_ffi_transport(&mut t, 90.0, false, 1.25) };
        assert!(audio.processor.voices.iter().any(|v| v.is_releasing));
    }
}
