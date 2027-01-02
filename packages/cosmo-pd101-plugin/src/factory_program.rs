//! Reserve the variable-sized parts of both render patches before MIDI playback.
use crate::ffi::{factory_preset_count, factory_preset_params};
use cosmo_synth_engine::envelope::normalize_synth_params_envelopes_to_raw_if_human;
use cosmo_synth_engine::params::SynthParams;
use std::sync::OnceLock;

pub(crate) fn reserve(dst: &mut SynthParams) {
    static LIMITS: OnceLock<(usize, usize)> = OnceLock::new();
    let &(routes, bytes) = LIMITS.get_or_init(|| {
        let mut limits = (0usize, 0usize);
        for params in (0..factory_preset_count()).filter_map(factory_preset_params) {
            limits.0 = limits.0.max(params.mod_matrix.routes.len());
            for label in &params.macro_labels {
                limits.1 = limits.1.max(label.len());
            }
        }
        limits
    });
    let buffer = &mut dst.mod_matrix.routes;
    buffer.reserve(routes.saturating_sub(buffer.len()));
    for label in &mut dst.macro_labels {
        label.reserve(bytes.saturating_sub(label.len()));
    }
}

pub(crate) fn copy_program(dst: &mut SynthParams, src: &SynthParams) {
    // Exhaustive construction makes new fields a compile-time review point.
    // Derived Clone on the enclosing structs would replace the reserved buffers.
    dst.mod_matrix.routes.clone_from(&src.mod_matrix.routes);
    dst.mod_matrix.layout.clone_from(&src.mod_matrix.layout);
    for (label, source) in dst.macro_labels.iter_mut().zip(&src.macro_labels) {
        label.clone_from(source);
    }
    *dst = SynthParams {
        line_select: src.line_select,
        mod_mode: src.mod_mode,
        ring_gain: src.ring_gain,
        octave: src.octave,
        line1: src.line1,
        line2: src.line2,
        frequency: src.frequency,
        tempo_bpm: src.tempo_bpm,
        volume: src.volume,
        poly_mode: src.poly_mode,
        voice_limit: src.voice_limit,
        legato: src.legato,
        portamento: src.portamento.clone(),
        lfo: src.lfo.clone(),
        lfo2: src.lfo2.clone(),
        velocity_curve: src.velocity_curve,
        pitch_bend_range: src.pitch_bend_range,
        mod_matrix: std::mem::take(&mut dst.mod_matrix),
        random: src.random.clone(),
        mod_env: src.mod_env.clone(),
        fx_slots: src.fx_slots.clone(),
        fx_instance_ids: src.fx_instance_ids,
        macro1: src.macro1,
        macro2: src.macro2,
        macro3: src.macro3,
        macro4: src.macro4,
        macro_labels: std::mem::take(&mut dst.macro_labels),
    };
    normalize_synth_params_envelopes_to_raw_if_human(dst);
}

#[cfg(all(test, debug_assertions))]
#[test]
fn every_program_matches_the_control_path_without_allocating() {
    let mut dst = factory_preset_params(0).unwrap().clone();
    reserve(&mut dst);
    for index in 0..factory_preset_count() {
        let src = factory_preset_params(index).unwrap();
        assert_no_alloc::assert_no_alloc(|| copy_program(&mut dst, src));
        assert_eq!(
            serde_json::to_value(&dst).unwrap(),
            serde_json::to_value(crate::plugin::build_rt_synth_params(src)).unwrap(),
            "program {index}"
        );
    }
}
