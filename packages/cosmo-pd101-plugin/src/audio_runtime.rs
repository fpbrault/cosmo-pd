use std::sync::atomic::Ordering;

use cosmo_pd101_bridge_types::UiAlgoControlSection;
use cosmo_synth_engine::params::{
    AppliedMidiAlgoControlSection, AppliedMidiParamTarget, SynthParams, apply_midi_target,
};
use cosmo_synth_engine::processor::{CosmoInputEvent, CosmoProcessor, CosmoTransportState};
use truce::prelude::*;
use truce_core::events::TransportInfo;
use truce_core::midi::{norm_7bit, norm_pitch_bend};

use crate::params::{
    CzPluginParamsParamId, DAW_PARAM_IDS, apply_daw_params, daw_param, daw_param_key_by_id,
    read_current_daw_param_by_id, read_daw_param_by_id, write_daw_param_by_id,
};
use crate::plugin::CzPluginDspState;
use crate::runtime_state::{NativeUiParamChange, ScopeFrame};
use std::sync::Arc;

pub(crate) const MAX_UI_INPUT_EVENTS_PER_BLOCK: usize = 64;

pub struct AudioRuntime {
    pub(crate) processor: Option<CosmoProcessor>,
    pub(crate) cached_synth_params_version: u64,
    pub(crate) cached_rt_synth_params: SynthParams,
    pending_ui: u32,
    pub(crate) mono_output: Vec<f32>,
    pub(crate) last_scope_hz: f32,
    pub(crate) scope_frame: ScopeFrame,
    pub(crate) voice_limit: usize,
}

impl AudioRuntime {
    pub fn new(default_rt_params: SynthParams) -> Self {
        Self {
            processor: None,
            cached_synth_params_version: 0,
            cached_rt_synth_params: default_rt_params,
            pending_ui: 0,
            mono_output: Vec::new(),
            last_scope_hz: 220.0,
            scope_frame: ScopeFrame::default(),
            voice_limit: crate::global_settings::DEFAULT_VOICE_LIMIT as usize,
        }
    }

    pub(crate) fn prepare_program_storage(&mut self) {
        if let Some(proc) = &mut self.processor {
            crate::factory_program::reserve(&mut self.cached_rt_synth_params);
            crate::factory_program::reserve(
                Arc::get_mut(&mut proc.params).expect("private render patch"),
            );
        }
    }

    pub(crate) fn set_voice_limit(&mut self, limit: usize) {
        self.voice_limit = limit.clamp(
            crate::global_settings::MIN_VOICE_LIMIT as usize,
            crate::global_settings::MAX_VOICE_LIMIT as usize,
        );
        if let Some(proc) = self.processor.as_mut() {
            proc.set_voice_limit(self.voice_limit);
        }
    }
}

impl CzPluginDspState {
    fn enqueue_static_ui_scalar(&self, key: &'static str, value: f32) {
        let _ = self
            .shared_state
            .ui
            .ui_param_change_queue
            .push(NativeUiParamChange::Scalar { key, value });
    }

    fn enqueue_daw_ui_param_changes(&self, id: u32, params: &SynthParams) {
        if id == CzPluginParamsParamId::Line1Octave as u32 {
            self.enqueue_static_ui_scalar("lineOctave", params.line1.octave);
            self.enqueue_static_ui_scalar(
                "line2DetuneOctave",
                params.line2.octave - params.line1.octave,
            );
            return;
        }
        if id == CzPluginParamsParamId::Line2Octave as u32 {
            self.enqueue_static_ui_scalar(
                "line2DetuneOctave",
                params.line2.octave - params.line1.octave,
            );
            return;
        }
        let (Some(key), Some(value)) = (daw_param_key_by_id(id), read_daw_param_by_id(params, id))
        else {
            return;
        };
        self.enqueue_static_ui_scalar(key, value);
    }

    fn automate(&mut self, index: usize, value: f32) {
        let id = DAW_PARAM_IDS[index];
        let Some(key) = daw_param_key_by_id(id) else {
            return;
        };
        if !value.is_finite() {
            return;
        }
        if let Some(processor) = &mut self.audio.processor {
            let applied = processor.try_set_render_parameter(key, value);
            debug_assert!(applied, "renderer must own its parameter snapshot");
            if !applied {
                return;
            }
        }
        write_daw_param_by_id(&mut self.audio.cached_rt_synth_params, id, f64::from(value));
        self.shared_state.synth.synth_params.automate(index, value);
        self.shared_state
            .synth
            .rt_synth_params
            .automate(index, value);
        self.shared_state.presets.session.mark_dirty();
        self.audio.cached_synth_params_version += 1;
        self.shared_state
            .synth
            .synth_params_version
            .fetch_add(1, Ordering::Release);
        self.audio.pending_ui |= 1 << index;
    }

    fn flush_automation_ui(&mut self) {
        // A sweep can contain more points than the UI queue can hold.
        // Preserve every DSP event but publish only the final knob position.
        while self.audio.pending_ui != 0 {
            let index = self.audio.pending_ui.trailing_zeros() as usize;
            self.audio.pending_ui &= self.audio.pending_ui - 1;
            self.enqueue_daw_ui_param_changes(
                DAW_PARAM_IDS[index],
                &self.audio.cached_rt_synth_params,
            );
        }
    }

    fn mapped_scalar(&mut self, params: &crate::params::CzPluginParams, i: usize, value: f32) {
        self.automate(i, value);
        if let Some(param) = daw_param(params, DAW_PARAM_IDS[i]) {
            param.set_value(f64::from(value));
        }
    }

    fn apply_midi_mapping(
        &mut self,
        params: &crate::params::CzPluginParams,
        channel: u8,
        cc: u8,
        value: u8,
    ) {
        use crate::midi_learn::{EXTRA_KEYS, ROUTES};
        let normalized = f32::from(value) / 127.0;
        for i in 0..ROUTES {
            let Some(key) = self.shared_state.midi_learn.mapped_key(i, channel, cc) else {
                continue;
            };
            let Some((mapped, target)) =
                apply_midi_target(&mut self.audio.cached_rt_synth_params, key, normalized)
            else {
                continue;
            };
            if i < DAW_PARAM_IDS.len() {
                self.mapped_scalar(params, i, mapped);
                continue;
            }
            if matches!(key, "lineOctave" | "line2DetuneOctave") {
                // Resolve relative controls once, then publish absolute octaves
                // so later host automation and document restore agree.
                for id in [
                    CzPluginParamsParamId::Line1Octave as u32,
                    CzPluginParamsParamId::Line2Octave as u32,
                ] {
                    let index = DAW_PARAM_IDS.iter().position(|&k| k == id).unwrap();
                    let octave =
                        read_daw_param_by_id(&self.audio.cached_rt_synth_params, id).unwrap();
                    self.mapped_scalar(params, index, octave);
                }
                continue;
            }
            let slot = i - (ROUTES - EXTRA_KEYS.len());
            if let Some(proc) = self.audio.processor.as_mut() {
                debug_assert_eq!(Arc::strong_count(&proc.params), 1);
                apply_midi_target(proc.params_mut(), key, normalized);
            }
            let synth = &self.shared_state.synth;
            synth.synth_params.map_cc(slot, value);
            synth.rt_synth_params.map_cc(slot, value);
            self.shared_state.presets.session.mark_dirty();
            self.audio.cached_synth_params_version += 1;
            synth.synth_params_version.fetch_add(1, Ordering::Release);
            let change = match target {
                AppliedMidiParamTarget::Scalar => {
                    NativeUiParamChange::Scalar { key, value: mapped }
                }
                AppliedMidiParamTarget::AlgoControl {
                    line,
                    section,
                    control_id,
                } => NativeUiParamChange::AlgoControl {
                    line,
                    section: match section {
                        AppliedMidiAlgoControlSection::A => UiAlgoControlSection::A,
                        AppliedMidiAlgoControlSection::B => UiAlgoControlSection::B,
                    },
                    control_id,
                    value: mapped,
                },
            };
            let _ = self.shared_state.ui.ui_param_change_queue.push(change);
        }
    }

    pub(crate) fn current_transport_state(transport: &TransportInfo) -> CosmoTransportState {
        CosmoTransportState {
            tempo_bpm: (transport.tempo.is_finite() && transport.tempo > 0.0)
                .then_some(transport.tempo as f32),
            playing: transport.playing,
            position_beats: transport.position_beats,
        }
    }

    pub(crate) fn sync_runtime_params_from_host_with_params(
        &mut self,
        params: &crate::params::CzPluginParams,
        events: &EventList,
    ) {
        // Scheduled parameters retain their previous value until their event.
        let mut scheduled = 0u32;
        for event in events.iter() {
            if let EventBody::ParamChange { id, .. } = event.body
                && let Some(i) = DAW_PARAM_IDS.iter().position(|&key| key == id)
            {
                scheduled |= 1 << i;
            }
        }
        let params_version = self
            .shared_state
            .synth
            .synth_params_version
            .load(Ordering::Acquire);
        if params_version == self.audio.cached_synth_params_version {
            for (i, &id) in DAW_PARAM_IDS.iter().enumerate() {
                if scheduled & (1 << i) == 0
                    && let Some(current) = read_current_daw_param_by_id(params, id)
                    && let Some(cached) =
                        read_daw_param_by_id(&self.audio.cached_rt_synth_params, id)
                    && (current - cached).abs() > 0.000_001
                {
                    self.automate(i, current);
                }
            }
            return;
        }

        // Only full patch changes need to rebuild the render snapshot.
        let mut merged = (*self.shared_state.synth.rt_synth_params.load_full()).clone();
        apply_daw_params(&mut merged, params);
        for (i, &id) in DAW_PARAM_IDS.iter().enumerate() {
            if scheduled & (1 << i) != 0
                && let Some(prev) = read_daw_param_by_id(&self.audio.cached_rt_synth_params, id)
            {
                write_daw_param_by_id(&mut merged, id, f64::from(prev));
            }
        }
        self.audio.cached_rt_synth_params = merged.clone();
        if self
            .shared_state
            .preset_reset_pending
            .swap(false, Ordering::Acquire)
        {
            // Preset change: clear old voices/FX before new params take effect.
            // reset_audio_state() is the hard reset that stops all voices, clears
            // sustain/mod state, and reinitializes FX. Without this, the old voices
            // would receive the new preset params for at least one block.
            if let Some(ref mut proc) = self.audio.processor {
                proc.reset_audio_state();
            }
        }
        if let Some(ref mut proc) = self.audio.processor {
            proc.set_shared_params(Arc::new(merged));
        }
        self.audio.prepare_program_storage();
        self.audio.cached_synth_params_version = params_version;
    }

    #[cfg(test)]
    pub(crate) fn sync_runtime_params_from_host(&mut self, events: &EventList) {
        let params = self.test_params();
        self.sync_runtime_params_from_host_with_params(params.as_ref(), events);
        self.flush_automation_ui();
    }

    pub(crate) fn handle_cc_side_effects(
        &mut self,
        params: &crate::params::CzPluginParams,
        channel: u8,
        cc: u8,
        value: u8,
    ) {
        let _ = self
            .shared_state
            .midi_learn
            .capture_pending_binding(channel, cc);
        self.apply_midi_mapping(params, channel, cc, value);
        let _ = self
            .shared_state
            .ui
            .midi_cc_queue
            .push((channel, cc, value));
    }

    pub(crate) fn handle_host_event_side_effects(
        &mut self,
        params: &crate::params::CzPluginParams,
        body: &EventBody,
    ) {
        match body {
            EventBody::ControlChange {
                channel, cc, value, ..
            } => self.handle_cc_side_effects(params, *channel, *cc, *value),
            EventBody::ControlChange2 {
                channel, cc, value, ..
            } => {
                let raw_value = (*value / 128) as u8;
                self.handle_cc_side_effects(params, *channel, *cc, raw_value);
            }
            EventBody::ParamChange { id, value } => {
                if let Some(i) = DAW_PARAM_IDS.iter().position(|key| key == id) {
                    self.automate(i, *value as f32);
                }
            }
            EventBody::ProgramChange { program, .. }
            | EventBody::ProgramChange2 { program, .. }
                if usize::from(*program) < crate::ffi::factory_preset_count() =>
            {
                self.apply_factory_preset(params, usize::from(*program));
            }
            _ => {}
        }
    }

    pub(crate) fn host_event_to_engine_event(body: &EventBody) -> Option<CosmoInputEvent> {
        match body {
            EventBody::NoteOff { note, .. } | EventBody::NoteOff2 { note, .. } => {
                Some(CosmoInputEvent::NoteOff { note: *note })
            }
            EventBody::NoteOn { note, velocity, .. } => Some(CosmoInputEvent::NoteOn {
                note: *note,
                velocity: norm_7bit(*velocity),
            }),
            EventBody::NoteOn2 { note, velocity, .. } => Some(CosmoInputEvent::NoteOn {
                note: *note,
                velocity: *velocity as f32 / u16::MAX as f32,
            }),
            EventBody::Aftertouch { pressure, .. }
            | EventBody::ChannelPressure { pressure, .. } => Some(CosmoInputEvent::Aftertouch {
                value: norm_7bit(*pressure),
            }),
            EventBody::ChannelPressure2 { pressure, .. } => Some(CosmoInputEvent::Aftertouch {
                value: *pressure as f32 / u32::MAX as f32,
            }),
            EventBody::ControlChange {
                channel, cc, value, ..
            } => Some(CosmoInputEvent::ControlChange {
                channel: *channel,
                cc: *cc,
                value: *value,
            }),
            EventBody::ControlChange2 {
                channel, cc, value, ..
            } => Some(CosmoInputEvent::ControlChange {
                channel: *channel,
                cc: *cc,
                value: (*value / 128) as u8,
            }),
            EventBody::PitchBend { value, .. } => Some(CosmoInputEvent::PitchBend {
                value: norm_pitch_bend(*value),
            }),
            EventBody::PitchBend2 { value, .. } => Some(CosmoInputEvent::PitchBend {
                value: ((*value as f32 - 2_147_483_648.0) / 2_147_483_648.0).clamp(-1.0, 1.0),
            }),
            _ => None,
        }
    }

    fn process_events(
        &mut self,
        params: &crate::params::CzPluginParams,
        events: &EventList,
        num_samples: usize,
        transport: CosmoTransportState,
    ) {
        let Some(proc) = self.audio.processor.as_mut() else {
            return;
        };
        proc.apply_transport_state(transport);
        for _ in 0..MAX_UI_INPUT_EVENTS_PER_BLOCK {
            let Some(event) = self.shared_state.ui.ui_input_queue.pop() else {
                break;
            };
            proc.apply_input_event(event);
        }
        // Stream the ordered host list. Dense automation must never grow a
        // staging vector or displace a note-off at the end of a block.
        let mut cursor = 0;
        for event in events.iter() {
            let end = (event.sample_offset as usize).min(num_samples);
            if end > cursor {
                self.audio
                    .processor
                    .as_mut()
                    .unwrap()
                    .process(&mut self.audio.mono_output[cursor..end]);
                cursor = end;
            }
            self.handle_host_event_with_params(params, &event.body);
            // Hard resets clear the transport. Keep this block's host tempo
            // for notes following a program change at the same sample.
            if matches!(
                event.body,
                EventBody::ProgramChange { .. } | EventBody::ProgramChange2 { .. }
            ) && let Some(proc) = self.audio.processor.as_mut()
            {
                proc.apply_transport_state(transport);
            }
        }
        self.flush_automation_ui();
        if cursor < num_samples {
            self.audio
                .processor
                .as_mut()
                .unwrap()
                .process(&mut self.audio.mono_output[cursor..num_samples]);
        }
    }

    #[cfg(test)]
    pub(crate) fn process_host_events_into_buffer(
        &mut self,
        events: &EventList,
        num_samples: usize,
    ) {
        let params = self.test_params();
        self.process_host_events_into_buffer_with_params(params.as_ref(), events, num_samples);
    }

    #[cfg(test)]
    pub(crate) fn process_host_events_into_buffer_with_params(
        &mut self,
        params: &crate::params::CzPluginParams,
        events: &EventList,
        num_samples: usize,
    ) {
        self.process_events(params, events, num_samples, CosmoTransportState::default());
    }

    #[cfg(test)]
    pub(crate) fn handle_host_event(&mut self, body: &EventBody) {
        let params = self.test_params();
        self.handle_host_event_with_params(params.as_ref(), body);
        self.flush_automation_ui();
    }

    pub(crate) fn handle_host_event_with_params(
        &mut self,
        params: &crate::params::CzPluginParams,
        body: &EventBody,
    ) {
        if matches!(
            body,
            EventBody::ProgramChange { .. }
                | EventBody::ProgramChange2 { .. }
                | EventBody::ControlChange { .. }
                | EventBody::ControlChange2 { .. }
        ) {
            self.flush_automation_ui();
        }
        self.handle_host_event_side_effects(params, body);
        if let Some(engine_event) = Self::host_event_to_engine_event(body)
            && let Some(proc) = self.audio.processor.as_mut()
        {
            proc.apply_input_event(engine_event);
        }
    }

    pub(crate) fn render_audio_block(
        &mut self,
        params: &crate::params::CzPluginParams,
        buffer: &mut AudioBuffer,
        events: &EventList,
        context: &mut ProcessContext,
    ) -> ProcessStatus {
        let Some(_) = self.audio.processor else {
            return ProcessStatus::Normal;
        };

        let num_samples = buffer.num_samples();
        if num_samples > self.audio.mono_output.len() {
            for ch in 0..buffer.num_output_channels() {
                buffer.output(ch).fill(0.0);
            }
            return ProcessStatus::Normal;
        }

        let shared_voice_limit = self.shared_state.voice_limit.load(Ordering::Relaxed) as usize;
        if shared_voice_limit != self.audio.voice_limit {
            self.audio.set_voice_limit(shared_voice_limit);
        }

        self.process_events(
            params,
            events,
            num_samples,
            Self::current_transport_state(context.transport),
        );

        let mono_output = &mut self.audio.mono_output[..num_samples];

        let Some(proc) = self.audio.processor.as_ref() else {
            return ProcessStatus::Normal;
        };

        let raw_hz = proc
            .voices
            .iter()
            .filter(|voice| !voice.is_silent && voice.note.is_some())
            .map(|voice| voice.current_freq)
            .max_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal))
            .unwrap_or(0.0);
        let hz = if raw_hz > 0.0 {
            self.audio.last_scope_hz = raw_hz;
            raw_hz
        } else {
            self.audio.last_scope_hz
        };
        self.audio
            .scope_frame
            .push_block(mono_output, proc.sample_rate, hz);
        if let Some(mut telemetry) = self.shared_state.telemetry.exchange.acquire_frame() {
            telemetry.mod_sources = proc.runtime_mod_sources();
            telemetry.voice_count =
                proc.write_runtime_voice_debug_state_slice(&mut telemetry.voice_states);
            self.audio
                .scope_frame
                .copy_linear_into(&mut telemetry.scope_samples);
            telemetry.scope_sample_rate = proc.sample_rate;
            telemetry.scope_hz = hz;
            self.shared_state
                .telemetry
                .exchange
                .publish_frame(telemetry);
        }

        let peak = mono_output[..num_samples]
            .iter()
            .fold(0.0f32, |acc, &sample| acc.max(sample.abs()));
        context.set_meter(CzPluginParamsParamId::MeterL as u32, peak);
        context.set_meter(CzPluginParamsParamId::MeterR as u32, peak);

        for ch in 0..buffer.num_output_channels() {
            buffer.output(ch)[..num_samples].copy_from_slice(mono_output);
        }

        let has_tail = proc.voices.iter().any(|voice| !voice.is_silent);
        if has_tail {
            ProcessStatus::Tail((proc.sample_rate * 10.0) as u32)
        } else {
            ProcessStatus::Normal
        }
    }
}
