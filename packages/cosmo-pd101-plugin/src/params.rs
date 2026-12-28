use std::sync::{Arc, OnceLock};

use crate::runtime_state::PluginSharedState;
use cosmo_synth_engine::params::SynthParams;
use truce::prelude::*;

#[derive(Params)]
pub struct CzPluginParams {
    #[skip]
    shared_state: OnceLock<Arc<PluginSharedState>>,

    #[param(name = "Volume", range = "linear(0.0, 1.0)", default = 1.0, unit = "%")]
    pub volume: FloatParam,

    #[param(name = "Warp A Amount", range = "linear(0.0, 1.0)", default = 0.0)]
    pub warp_a_amount: FloatParam,

    #[param(name = "Warp B Amount", range = "linear(0.0, 1.0)", default = 0.0)]
    pub warp_b_amount: FloatParam,

    #[param(name = "Algo Blend A", range = "linear(0.0, 1.0)", default = 0.5)]
    pub algo_blend_a: FloatParam,

    #[param(name = "Algo Blend B", range = "linear(0.0, 1.0)", default = 0.5)]
    pub algo_blend_b: FloatParam,

    #[param(name = "Line 1 Level", range = "linear(0.0, 1.0)", default = 0.8)]
    pub line1_level: FloatParam,

    #[param(name = "Line 2 Level", range = "linear(0.0, 1.0)", default = 0.8)]
    pub line2_level: FloatParam,

    #[param(name = "Line 1 Octave", range = "linear(-2.0, 2.0)", default = 0.0)]
    pub line1_octave: FloatParam,

    #[param(name = "Line 2 Octave", range = "linear(-2.0, 2.0)", default = 0.0)]
    pub line2_octave: FloatParam,

    #[param(name = "Detune Note", range = "linear(-11.0, 11.0)", default = 0.0)]
    pub detune_note: FloatParam,

    #[param(name = "Detune Fine", range = "linear(-60.0, 60.0)", default = 0.0)]
    pub detune_fine: FloatParam,

    #[param(name = "Velocity Curve", range = "linear(-1.0, 1.0)", default = 0.0)]
    pub velocity_curve: FloatParam,

    #[param(name = "Pitch Bend Range", range = "linear(1.0, 24.0)", default = 2.0)]
    pub pitch_bend_range: FloatParam,

    #[param(name = "Portamento Rate", range = "linear(0.0, 127.0)", default = 85.0)]
    pub portamento_rate: FloatParam,

    #[param(name = "Portamento Time", range = "linear(0.0, 5.0)", default = 0.1)]
    pub portamento_time: FloatParam,

    #[param(name = "LFO Rate", range = "linear(0.01, 30.0)", default = 5.0)]
    pub lfo_rate: FloatParam,

    #[param(name = "LFO Depth", range = "linear(0.0, 1.0)", default = 0.2)]
    pub lfo_depth: FloatParam,

    #[param(name = "LFO Offset", range = "linear(-1.0, 1.0)", default = 0.0)]
    pub lfo_offset: FloatParam,

    #[param(name = "LFO 2 Rate", range = "linear(0.01, 30.0)", default = 3.0)]
    pub lfo2_rate: FloatParam,

    #[param(name = "LFO 2 Depth", range = "linear(0.0, 1.0)", default = 0.0)]
    pub lfo2_depth: FloatParam,

    #[param(name = "LFO 2 Offset", range = "linear(-1.0, 1.0)", default = 0.0)]
    pub lfo2_offset: FloatParam,

    #[param(name = "Random Rate", range = "linear(0.01, 30.0)", default = 2.0)]
    pub random_rate: FloatParam,

    #[param(name = "Mod Env Attack", range = "linear(0.0, 10.0)", default = 0.1)]
    pub mod_env_attack: FloatParam,

    #[param(name = "Mod Env Decay", range = "linear(0.0, 10.0)", default = 0.5)]
    pub mod_env_decay: FloatParam,

    #[param(name = "Mod Env Sustain", range = "linear(0.0, 1.0)", default = 0.5)]
    pub mod_env_sustain: FloatParam,

    #[param(name = "Mod Env Release", range = "linear(0.0, 10.0)", default = 2.0)]
    pub mod_env_release: FloatParam,

    #[param(name = "Macro 1", range = "linear(0.0, 1.0)", default = 0.0)]
    pub macro1: FloatParam,

    #[param(name = "Macro 2", range = "linear(0.0, 1.0)", default = 0.0)]
    pub macro2: FloatParam,

    #[param(name = "Macro 3", range = "linear(0.0, 1.0)", default = 0.0)]
    pub macro3: FloatParam,

    #[param(name = "Macro 4", range = "linear(0.0, 1.0)", default = 0.0)]
    pub macro4: FloatParam,

    #[meter]
    pub meter_l: MeterSlot,
    #[meter]
    pub meter_r: MeterSlot,
}

impl CzPluginParams {
    pub(crate) fn set_shared_state(&self, shared_state: Arc<PluginSharedState>) {
        let _ = self.shared_state.set(shared_state);
    }

    pub(crate) fn shared_state(&self) -> Option<Arc<PluginSharedState>> {
        self.shared_state.get().cloned()
    }
}

pub fn apply_daw_params(synth: &mut SynthParams, params: &CzPluginParams) {
    for &id in DAW_PARAM_IDS {
        if let Some(value) = params.get_plain(id) {
            write_daw_param_by_id(synth, id, value);
        }
    }
}

pub fn write_daw_param_by_id(synth: &mut SynthParams, id: u32, value: f64) -> bool {
    let value = value as f32;
    match id {
        x if x == CzPluginParamsParamId::Volume as u32 => synth.volume = value,
        x if x == CzPluginParamsParamId::WarpAAmount as u32 => synth.line1.dcw_base = value,
        x if x == CzPluginParamsParamId::WarpBAmount as u32 => synth.line2.dcw_base = value,
        x if x == CzPluginParamsParamId::AlgoBlendA as u32 => synth.line1.algo_blend = value,
        x if x == CzPluginParamsParamId::AlgoBlendB as u32 => synth.line2.algo_blend = value,
        x if x == CzPluginParamsParamId::Line1Level as u32 => synth.line1.dca_base = value,
        x if x == CzPluginParamsParamId::Line2Level as u32 => synth.line2.dca_base = value,
        x if x == CzPluginParamsParamId::Line1Octave as u32 => synth.line1.octave = value,
        x if x == CzPluginParamsParamId::Line2Octave as u32 => synth.line2.octave = value,
        x if x == CzPluginParamsParamId::DetuneNote as u32 => synth.line2.detune_note = value,
        x if x == CzPluginParamsParamId::DetuneFine as u32 => synth.line2.detune_fine = value,
        x if x == CzPluginParamsParamId::VelocityCurve as u32 => synth.velocity_curve = value,
        x if x == CzPluginParamsParamId::PitchBendRange as u32 => synth.pitch_bend_range = value,
        x if x == CzPluginParamsParamId::PortamentoRate as u32 => synth.portamento.rate = value,
        x if x == CzPluginParamsParamId::PortamentoTime as u32 => synth.portamento.time = value,
        x if x == CzPluginParamsParamId::LfoRate as u32 => synth.lfo.rate = value,
        x if x == CzPluginParamsParamId::LfoDepth as u32 => synth.lfo.depth = value,
        x if x == CzPluginParamsParamId::LfoOffset as u32 => synth.lfo.offset = value,
        x if x == CzPluginParamsParamId::Lfo2Rate as u32 => synth.lfo2.rate = value,
        x if x == CzPluginParamsParamId::Lfo2Depth as u32 => synth.lfo2.depth = value,
        x if x == CzPluginParamsParamId::Lfo2Offset as u32 => synth.lfo2.offset = value,
        x if x == CzPluginParamsParamId::RandomRate as u32 => synth.random.rate = value,
        x if x == CzPluginParamsParamId::ModEnvAttack as u32 => synth.mod_env.attack = value,
        x if x == CzPluginParamsParamId::ModEnvDecay as u32 => synth.mod_env.decay = value,
        x if x == CzPluginParamsParamId::ModEnvSustain as u32 => synth.mod_env.sustain = value,
        x if x == CzPluginParamsParamId::ModEnvRelease as u32 => synth.mod_env.release = value,
        x if x == CzPluginParamsParamId::Macro1 as u32 => synth.macro1 = value,
        x if x == CzPluginParamsParamId::Macro2 as u32 => synth.macro2 = value,
        x if x == CzPluginParamsParamId::Macro3 as u32 => synth.macro3 = value,
        x if x == CzPluginParamsParamId::Macro4 as u32 => synth.macro4 = value,
        _ => return false,
    }
    true
}

pub fn daw_param_key_by_id(id: u32) -> Option<&'static str> {
    match id {
        x if x == CzPluginParamsParamId::Volume as u32 => Some("volume"),
        x if x == CzPluginParamsParamId::WarpAAmount as u32 => Some("warpAAmount"),
        x if x == CzPluginParamsParamId::WarpBAmount as u32 => Some("warpBAmount"),
        x if x == CzPluginParamsParamId::AlgoBlendA as u32 => Some("algoBlendA"),
        x if x == CzPluginParamsParamId::AlgoBlendB as u32 => Some("algoBlendB"),
        x if x == CzPluginParamsParamId::Line1Level as u32 => Some("line1Level"),
        x if x == CzPluginParamsParamId::Line2Level as u32 => Some("line2Level"),
        x if x == CzPluginParamsParamId::Line1Octave as u32 => Some("line1Octave"),
        x if x == CzPluginParamsParamId::Line2Octave as u32 => Some("line2Octave"),
        x if x == CzPluginParamsParamId::DetuneNote as u32 => Some("line2DetuneNote"),
        x if x == CzPluginParamsParamId::DetuneFine as u32 => Some("line2DetuneFine"),
        x if x == CzPluginParamsParamId::VelocityCurve as u32 => Some("velocityCurve"),
        x if x == CzPluginParamsParamId::PitchBendRange as u32 => Some("pitchBendRange"),
        x if x == CzPluginParamsParamId::PortamentoRate as u32 => Some("portamentoRate"),
        x if x == CzPluginParamsParamId::PortamentoTime as u32 => Some("portamentoTime"),
        x if x == CzPluginParamsParamId::LfoRate as u32 => Some("lfoRate"),
        x if x == CzPluginParamsParamId::LfoDepth as u32 => Some("lfoDepth"),
        x if x == CzPluginParamsParamId::LfoOffset as u32 => Some("lfoOffset"),
        x if x == CzPluginParamsParamId::Lfo2Rate as u32 => Some("lfo2Rate"),
        x if x == CzPluginParamsParamId::Lfo2Depth as u32 => Some("lfo2Depth"),
        x if x == CzPluginParamsParamId::Lfo2Offset as u32 => Some("lfo2Offset"),
        x if x == CzPluginParamsParamId::RandomRate as u32 => Some("randomRate"),
        x if x == CzPluginParamsParamId::ModEnvAttack as u32 => Some("modEnvAttack"),
        x if x == CzPluginParamsParamId::ModEnvDecay as u32 => Some("modEnvDecay"),
        x if x == CzPluginParamsParamId::ModEnvSustain as u32 => Some("modEnvSustain"),
        x if x == CzPluginParamsParamId::ModEnvRelease as u32 => Some("modEnvRelease"),
        x if x == CzPluginParamsParamId::Macro1 as u32 => Some("macro1"),
        x if x == CzPluginParamsParamId::Macro2 as u32 => Some("macro2"),
        x if x == CzPluginParamsParamId::Macro3 as u32 => Some("macro3"),
        x if x == CzPluginParamsParamId::Macro4 as u32 => Some("macro4"),
        _ => None,
    }
}

#[cfg(any(feature = "vst3", test))]
pub fn daw_param_id_by_key(key: &str) -> Option<u32> {
    match key {
        "volume" => Some(CzPluginParamsParamId::Volume as u32),
        "warpAAmount" => Some(CzPluginParamsParamId::WarpAAmount as u32),
        "warpBAmount" => Some(CzPluginParamsParamId::WarpBAmount as u32),
        "algoBlendA" => Some(CzPluginParamsParamId::AlgoBlendA as u32),
        "algoBlendB" => Some(CzPluginParamsParamId::AlgoBlendB as u32),
        "line1Level" => Some(CzPluginParamsParamId::Line1Level as u32),
        "line2Level" => Some(CzPluginParamsParamId::Line2Level as u32),
        "line1Octave" => Some(CzPluginParamsParamId::Line1Octave as u32),
        "line2Octave" => Some(CzPluginParamsParamId::Line2Octave as u32),
        "line2DetuneNote" => Some(CzPluginParamsParamId::DetuneNote as u32),
        "line2DetuneFine" => Some(CzPluginParamsParamId::DetuneFine as u32),
        "velocityCurve" => Some(CzPluginParamsParamId::VelocityCurve as u32),
        "pitchBendRange" => Some(CzPluginParamsParamId::PitchBendRange as u32),
        "portamentoRate" => Some(CzPluginParamsParamId::PortamentoRate as u32),
        "portamentoTime" => Some(CzPluginParamsParamId::PortamentoTime as u32),
        "lfoRate" => Some(CzPluginParamsParamId::LfoRate as u32),
        "lfoDepth" => Some(CzPluginParamsParamId::LfoDepth as u32),
        "lfoOffset" => Some(CzPluginParamsParamId::LfoOffset as u32),
        "lfo2Rate" => Some(CzPluginParamsParamId::Lfo2Rate as u32),
        "lfo2Depth" => Some(CzPluginParamsParamId::Lfo2Depth as u32),
        "lfo2Offset" => Some(CzPluginParamsParamId::Lfo2Offset as u32),
        "randomRate" => Some(CzPluginParamsParamId::RandomRate as u32),
        "modEnvAttack" => Some(CzPluginParamsParamId::ModEnvAttack as u32),
        "modEnvDecay" => Some(CzPluginParamsParamId::ModEnvDecay as u32),
        "modEnvSustain" => Some(CzPluginParamsParamId::ModEnvSustain as u32),
        "modEnvRelease" => Some(CzPluginParamsParamId::ModEnvRelease as u32),
        "macro1" => Some(CzPluginParamsParamId::Macro1 as u32),
        "macro2" => Some(CzPluginParamsParamId::Macro2 as u32),
        "macro3" => Some(CzPluginParamsParamId::Macro3 as u32),
        "macro4" => Some(CzPluginParamsParamId::Macro4 as u32),
        _ => None,
    }
}

pub fn read_daw_param_by_id(synth: &SynthParams, id: u32) -> Option<f32> {
    match id {
        x if x == CzPluginParamsParamId::Volume as u32 => Some(synth.volume),
        x if x == CzPluginParamsParamId::WarpAAmount as u32 => Some(synth.line1.dcw_base),
        x if x == CzPluginParamsParamId::WarpBAmount as u32 => Some(synth.line2.dcw_base),
        x if x == CzPluginParamsParamId::AlgoBlendA as u32 => Some(synth.line1.algo_blend),
        x if x == CzPluginParamsParamId::AlgoBlendB as u32 => Some(synth.line2.algo_blend),
        x if x == CzPluginParamsParamId::Line1Level as u32 => Some(synth.line1.dca_base),
        x if x == CzPluginParamsParamId::Line2Level as u32 => Some(synth.line2.dca_base),
        x if x == CzPluginParamsParamId::Line1Octave as u32 => Some(synth.line1.octave),
        x if x == CzPluginParamsParamId::Line2Octave as u32 => Some(synth.line2.octave),
        x if x == CzPluginParamsParamId::DetuneNote as u32 => Some(synth.line2.detune_note),
        x if x == CzPluginParamsParamId::DetuneFine as u32 => Some(synth.line2.detune_fine),
        x if x == CzPluginParamsParamId::VelocityCurve as u32 => Some(synth.velocity_curve),
        x if x == CzPluginParamsParamId::PitchBendRange as u32 => Some(synth.pitch_bend_range),
        x if x == CzPluginParamsParamId::PortamentoRate as u32 => Some(synth.portamento.rate),
        x if x == CzPluginParamsParamId::PortamentoTime as u32 => Some(synth.portamento.time),
        x if x == CzPluginParamsParamId::LfoRate as u32 => Some(synth.lfo.rate),
        x if x == CzPluginParamsParamId::LfoDepth as u32 => Some(synth.lfo.depth),
        x if x == CzPluginParamsParamId::LfoOffset as u32 => Some(synth.lfo.offset),
        x if x == CzPluginParamsParamId::Lfo2Rate as u32 => Some(synth.lfo2.rate),
        x if x == CzPluginParamsParamId::Lfo2Depth as u32 => Some(synth.lfo2.depth),
        x if x == CzPluginParamsParamId::Lfo2Offset as u32 => Some(synth.lfo2.offset),
        x if x == CzPluginParamsParamId::RandomRate as u32 => Some(synth.random.rate),
        x if x == CzPluginParamsParamId::ModEnvAttack as u32 => Some(synth.mod_env.attack),
        x if x == CzPluginParamsParamId::ModEnvDecay as u32 => Some(synth.mod_env.decay),
        x if x == CzPluginParamsParamId::ModEnvSustain as u32 => Some(synth.mod_env.sustain),
        x if x == CzPluginParamsParamId::ModEnvRelease as u32 => Some(synth.mod_env.release),
        x if x == CzPluginParamsParamId::Macro1 as u32 => Some(synth.macro1),
        x if x == CzPluginParamsParamId::Macro2 as u32 => Some(synth.macro2),
        x if x == CzPluginParamsParamId::Macro3 as u32 => Some(synth.macro3),
        x if x == CzPluginParamsParamId::Macro4 as u32 => Some(synth.macro4),
        _ => None,
    }
}

pub fn read_current_daw_param_by_id(params: &CzPluginParams, id: u32) -> Option<f32> {
    params.get_plain(id).map(|value| value as f32)
}

pub fn sync_all_daw_params_from_synth(params: &CzPluginParams, synth: &SynthParams) {
    for &id in DAW_PARAM_IDS {
        if let Some(value) = read_daw_param_by_id(synth, id) {
            params.set_plain(id, f64::from(value));
        }
    }
}

pub const DAW_PARAM_IDS: &[u32] = &[
    CzPluginParamsParamId::Volume as u32,
    CzPluginParamsParamId::WarpAAmount as u32,
    CzPluginParamsParamId::WarpBAmount as u32,
    CzPluginParamsParamId::AlgoBlendA as u32,
    CzPluginParamsParamId::AlgoBlendB as u32,
    CzPluginParamsParamId::Line1Level as u32,
    CzPluginParamsParamId::Line2Level as u32,
    CzPluginParamsParamId::Line1Octave as u32,
    CzPluginParamsParamId::Line2Octave as u32,
    CzPluginParamsParamId::DetuneNote as u32,
    CzPluginParamsParamId::DetuneFine as u32,
    CzPluginParamsParamId::VelocityCurve as u32,
    CzPluginParamsParamId::PitchBendRange as u32,
    CzPluginParamsParamId::PortamentoRate as u32,
    CzPluginParamsParamId::PortamentoTime as u32,
    CzPluginParamsParamId::LfoRate as u32,
    CzPluginParamsParamId::LfoDepth as u32,
    CzPluginParamsParamId::LfoOffset as u32,
    CzPluginParamsParamId::Lfo2Rate as u32,
    CzPluginParamsParamId::Lfo2Depth as u32,
    CzPluginParamsParamId::Lfo2Offset as u32,
    CzPluginParamsParamId::RandomRate as u32,
    CzPluginParamsParamId::ModEnvAttack as u32,
    CzPluginParamsParamId::ModEnvDecay as u32,
    CzPluginParamsParamId::ModEnvSustain as u32,
    CzPluginParamsParamId::ModEnvRelease as u32,
    CzPluginParamsParamId::Macro1 as u32,
    CzPluginParamsParamId::Macro2 as u32,
    CzPluginParamsParamId::Macro3 as u32,
    CzPluginParamsParamId::Macro4 as u32,
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn daw_parameter_keys_and_ids_round_trip() {
        for &id in DAW_PARAM_IDS {
            let Some(key) = daw_param_key_by_id(id) else {
                panic!("no key for known param id {id}");
            };
            assert_eq!(daw_param_id_by_key(key), Some(id));
        }
    }

    #[test]
    fn all_host_parameters_round_trip_in_plain_units() {
        let host = CzPluginParams::new();
        let restored = CzPluginParams::new();
        let mut synth = SynthParams::default();
        assert_eq!(host.count(), DAW_PARAM_IDS.len());
        for (index, &id) in DAW_PARAM_IDS.iter().enumerate() {
            host.set_normalized(id, (index + 1) as f64 / (DAW_PARAM_IDS.len() + 1) as f64);
        }
        apply_daw_params(&mut synth, &host);
        sync_all_daw_params_from_synth(&restored, &synth);
        for &id in DAW_PARAM_IDS {
            let expected = Some(host.get_plain(id).unwrap() as f32);
            assert_eq!(
                read_current_daw_param_by_id(&host, id),
                expected,
                "host {id}"
            );
            assert_eq!(read_daw_param_by_id(&synth, id), expected, "synth {id}");
            assert_eq!(
                read_current_daw_param_by_id(&restored, id),
                expected,
                "restored {id}"
            );
        }
        assert_eq!(read_current_daw_param_by_id(&host, u32::MAX), None);
    }

    #[test]
    fn writing_a_daw_parameter_updates_the_matching_synth_field() {
        let mut synth = SynthParams::default();
        let id = CzPluginParamsParamId::Macro2 as u32;
        assert!(write_daw_param_by_id(&mut synth, id, 0.75));
        assert_eq!(read_daw_param_by_id(&synth, id), Some(0.75));
    }
}
