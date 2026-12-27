use super::delay_line::DelayLine;
use crate::params::{JunoChorusParams, ModDestination};

// ---------------------------------------------------------------------------
// JunoChorusFx — dual BBD-style chorus inspired by the Roland Juno
//
// Mode 0: single path, slow LFO (~0.5 Hz, 1.7ms center)
// Mode 1: dual path, fast LFO (~3.0 Hz, 1.7ms center)
// Mode 2: dual path, both LFOs blended
// ---------------------------------------------------------------------------

const JUNO_CENTER_S: f32 = 0.0017; // 1.7 ms center delay
const JUNO_DEPTH_S: f32 = 0.0008; // ±0.8 ms swing

pub struct JunoChorusFx {
    delay1: DelayLine,
    delay2: DelayLine,
    lfo1_phase: f32,
    lfo2_phase: f32,
    pub mode: u8, // 0, 1, or 2
    pub mix: f32,
    pub enabled: bool,
    sample_rate: f32,
}

impl JunoChorusFx {
    pub fn new(sr: f32) -> Self {
        let buf_len = (0.01 * sr).round() as usize + 2;
        Self {
            delay1: DelayLine::new(buf_len),
            delay2: DelayLine::new(buf_len),
            lfo1_phase: 0.0,
            lfo2_phase: 0.25, // 90° offset
            mode: 0,
            mix: 0.5,
            enabled: false,
            sample_rate: sr,
        }
    }

    pub(super) fn clear_history(&mut self) {
        self.delay1.clear();
        self.delay2.clear();
        self.lfo1_phase = 0.0;
        self.lfo2_phase = 0.25;
    }

    pub fn process(&mut self, sample: f32) -> f32 {
        if !self.enabled || self.mix <= 0.0 {
            return sample;
        }

        let lfo1_rate = 0.5_f32;
        let lfo2_rate = 3.0_f32;

        self.lfo1_phase += lfo1_rate / self.sample_rate;
        self.lfo2_phase += lfo2_rate / self.sample_rate;
        if self.lfo1_phase >= 1.0 {
            self.lfo1_phase -= 1.0;
        }
        if self.lfo2_phase >= 1.0 {
            self.lfo2_phase -= 1.0;
        }

        let lfo1 = (self.lfo1_phase * core::f32::consts::PI * 2.0).sin();
        let lfo2 = (self.lfo2_phase * core::f32::consts::PI * 2.0).sin();

        let center = JUNO_CENTER_S * self.sample_rate;
        let depth = JUNO_DEPTH_S * self.sample_rate;

        let t1 = (center + lfo1 * depth).max(1.0);
        let t2 = (center + lfo2 * depth).max(1.0);

        self.delay1.write(sample);
        self.delay2.write(sample);

        let wet = match self.mode {
            0 => self.delay1.read_at_fractional(t1),
            1 => self.delay2.read_at_fractional(t2),
            _ => {
                let w1 = self.delay1.read_at_fractional(t1);
                let w2 = self.delay2.read_at_fractional(t2);
                (w1 + w2) * 0.5
            }
        };

        let mix_angle = self.mix * core::f32::consts::PI * 0.5;
        sample * (mix_angle).cos() + wet * (mix_angle).sin()
    }
}

impl JunoChorusFx {
    pub fn apply_modulation(&mut self, config: &JunoChorusParams, mod_values: &[f32]) {
        let mix = mod_values[ModDestination::JunoChorusMix as usize];
        self.mix = (config.mix + mix).clamp(0.0, 1.0);
    }
}

// ---------------------------------------------------------------------------
// Module definition and presets
// ---------------------------------------------------------------------------

use crate::{
    fx::{
        FxControlKindV1, FxControlOptionV1, FxControlV1, FxDefinitionV1, FxPresetOptionV1,
        NO_FX_CONTROL_OPTIONS,
    },
    params::{FxSlotConfig, FxSlotType, SynthParams},
};

const PRESET_OPTIONS: [FxPresetOptionV1; 3] = [
    FxPresetOptionV1 {
        id: "junoI",
        label: "Juno I",
    },
    FxPresetOptionV1 {
        id: "junoII",
        label: "Juno II",
    },
    FxPresetOptionV1 {
        id: "junoFull",
        label: "Juno Full",
    },
];

const MODE_OPTIONS: [FxControlOptionV1; 3] = [
    FxControlOptionV1 {
        value: 0,
        label: "I",
        icon_name: None,
    },
    FxControlOptionV1 {
        value: 1,
        label: "II",
        icon_name: None,
    },
    FxControlOptionV1 {
        value: 2,
        label: "I+II",
        icon_name: None,
    },
];

const CONTROLS: [FxControlV1; 2] = [
    FxControlV1 {
        id: "mode",
        label: "Mode",
        kind: FxControlKindV1::ButtonGroup,
        bipolar: false,
        min: None,
        max: None,
        default_f32: Some(0.0),
        options: &MODE_OPTIONS,
        mod_destination_key: None,
    },
    FxControlV1 {
        id: "mix",
        label: "Mix",
        kind: FxControlKindV1::Knob,
        bipolar: false,
        min: Some(0.0),
        max: Some(1.0),
        default_f32: Some(0.5),
        options: &NO_FX_CONTROL_OPTIONS,
        mod_destination_key: Some("junoChorusMix"),
    },
];

pub const DEFINITION: FxDefinitionV1 = FxDefinitionV1 {
    slot_type: FxSlotType::JunoChorus,
    name: "Juno Chorus",
    controls: &CONTROLS,
    presets: &PRESET_OPTIONS,
};

crate::fx_preset_entry!(pub JunoChorusPresetV1, JunoChorusParams);

pub const JUNO_CHORUS_PRESET_DATA: [JunoChorusPresetV1; 3] = [
    JunoChorusPresetV1 {
        id: "junoI",
        label: "Juno I",
        params: JunoChorusParams {
            enabled: true,
            mode: 0,
            mix: 0.5,
        },
    },
    JunoChorusPresetV1 {
        id: "junoII",
        label: "Juno II",
        params: JunoChorusParams {
            enabled: true,
            mode: 1,
            mix: 0.55,
        },
    },
    JunoChorusPresetV1 {
        id: "junoFull",
        label: "Juno Full",
        params: JunoChorusParams {
            enabled: true,
            mode: 2,
            mix: 0.6,
        },
    },
];

pub fn juno_chorus_preset_data() -> &'static [JunoChorusPresetV1] {
    &JUNO_CHORUS_PRESET_DATA
}

pub fn apply_juno_chorus_preset(params: &mut SynthParams, preset: &str) -> bool {
    let Some(p) = JUNO_CHORUS_PRESET_DATA.iter().find(|p| p.id == preset) else {
        return false;
    };
    let slot = params.fx_slots.iter_mut().find_map(|s| {
        if let FxSlotConfig::JunoChorus(jc) = s {
            Some(jc)
        } else {
            None
        }
    });
    if let Some(jc) = slot {
        *jc = p.params.clone();
        true
    } else {
        false
    }
}
