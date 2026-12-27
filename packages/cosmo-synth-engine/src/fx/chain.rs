use super::bitcrusher::BitcrusherFx;
use super::chorus::ChorusFx;
use super::compressor::CompressorFx;
use super::delay::DelayFx;
use super::distortion::DistortionFx;
use super::eq::EqFx;
use super::flanger::FlangerFx;
use super::grain_delay::GrainDelayFx;
use super::juno_chorus::JunoChorusFx;
use super::lofi::LoFiFx;
use super::multimode_filter::MultimodeFilterFx;
use super::phaser::PhaserFx;
use super::reverb::FdnReverb;
use super::ring_mod::RingModFx;
use super::shimmer_verb::ShimmerVerbFx;
use super::tremolo::TremoloFx;
use super::wavefolder::WavefolderFx;
use crate::params::FxSlotConfig;
use crate::params::FxSlotType;
use crate::params::ModMatrixCache;
use crate::params::SynthParams;

// ---------------------------------------------------------------------------
// FxChain — hosts all effects and dispatches per slot
// ---------------------------------------------------------------------------

struct FxSlotProcessors {
    chorus: ChorusFx,
    phaser: PhaserFx,
    delay: DelayFx,
    reverb: FdnReverb,
    compressor: CompressorFx,
    eq: EqFx,
    grain_delay: GrainDelayFx,
    bitcrusher: BitcrusherFx,
    shimmer_verb: ShimmerVerbFx,
    distortion: DistortionFx,
    juno_chorus: JunoChorusFx,
    ring_mod: RingModFx,
    tremolo: TremoloFx,
    wavefolder: WavefolderFx,
    lofi: LoFiFx,
    multimode_filter: MultimodeFilterFx,
    flanger: FlangerFx,
}

impl FxSlotProcessors {
    fn new(sr: f32) -> Self {
        Self {
            chorus: ChorusFx::new(sr),
            phaser: PhaserFx::new(sr),
            delay: DelayFx::new(sr),
            reverb: FdnReverb::new(sr),
            compressor: CompressorFx::new(sr),
            eq: EqFx::new(sr),
            grain_delay: GrainDelayFx::with_line(sr, None),
            bitcrusher: BitcrusherFx::new(),
            shimmer_verb: ShimmerVerbFx::new(sr),
            distortion: DistortionFx::new(sr),
            juno_chorus: JunoChorusFx::new(sr),
            ring_mod: RingModFx::new(sr),
            tremolo: TremoloFx::new(sr),
            wavefolder: WavefolderFx::new(),
            lofi: LoFiFx::new(sr),
            multimode_filter: MultimodeFilterFx::new(sr),
            flanger: FlangerFx::new(sr),
        }
    }

    fn clear_history(&mut self, sr: f32) {
        self.chorus.clear_history();
        self.phaser = PhaserFx::new(sr);
        self.delay.clear_history();
        self.reverb.clear_history();
        self.compressor = CompressorFx::new(sr);
        self.eq = EqFx::new(sr);
        self.grain_delay.clear_history();
        self.bitcrusher = BitcrusherFx::new();
        self.shimmer_verb.clear_history();
        self.distortion = DistortionFx::new(sr);
        self.juno_chorus.clear_history();
        self.ring_mod = RingModFx::new(sr);
        self.tremolo = TremoloFx::new(sr);
        self.wavefolder = WavefolderFx::new();
        self.lofi.clear_history();
        self.multimode_filter = MultimodeFilterFx::new(sr);
        self.flanger.clear_history();
    }

    // These two processors are mutually exclusive and both use a two-second
    // ring. Transfer it only on a change of owner, never on a parameter edit.
    fn select_delay(&mut self, grain: bool) {
        if grain == self.grain_delay.delay_line.is_some() {
            return;
        }
        self.delay.clear_history();
        self.grain_delay.clear_history();
        core::mem::swap(&mut self.delay.delay_line, &mut self.grain_delay.delay_line);
    }

    fn sync_from_config(&mut self, config: &FxSlotConfig) {
        match config {
            FxSlotConfig::Chorus(ch) => {
                self.chorus.enabled = ch.enabled;
                self.chorus.rate = ch.rate;
                self.chorus.depth = ch.depth;
                self.chorus.mix = ch.mix;
            }
            FxSlotConfig::Phaser(ph) => {
                self.phaser.enabled = ph.enabled;
                self.phaser.rate = ph.rate;
                self.phaser.depth = ph.depth;
                self.phaser.mix = ph.mix;
                self.phaser.feedback = ph.feedback;
            }
            FxSlotConfig::Delay(d) => {
                self.select_delay(false);
                self.delay.enabled = d.enabled;
                self.delay.time = d.time;
                self.delay.feedback = d.feedback;
                self.delay.mix = d.mix;
                self.delay.tape_mode = d.tape_mode;
                self.delay.warmth = d.warmth;
                self.delay.time_mode = d.time_mode;
                self.delay.sync_division = d.sync_division;
            }
            FxSlotConfig::Reverb(rv) => {
                self.reverb.enabled = rv.enabled;
                self.reverb.mix = rv.mix;
                self.reverb.space = rv.space;
                self.reverb.predelay = rv.predelay;
                self.reverb.distance = rv.distance;
                self.reverb.character = rv.character;
            }
            FxSlotConfig::Compressor(c) => {
                self.compressor.enabled = c.enabled;
                self.compressor.threshold_db = c.threshold_db;
                self.compressor.ratio = c.ratio;
                self.compressor.attack_ms = c.attack_ms;
                self.compressor.release_ms = c.release_ms;
                self.compressor.makeup_db = c.makeup_db;
                self.compressor.mix = c.mix;
            }
            FxSlotConfig::Eq8Band(eq) => {
                self.eq.enabled = eq.enabled;
                self.eq.set_gain(0, eq.gain_band1);
                self.eq.set_gain(1, eq.gain_band2);
                self.eq.set_gain(2, eq.gain_band3);
                self.eq.set_gain(3, eq.gain_band4);
                self.eq.set_gain(4, eq.gain_band5);
                self.eq.set_gain(5, eq.gain_band6);
                self.eq.set_gain(6, eq.gain_band7);
                self.eq.set_gain(7, eq.gain_band8);
            }
            FxSlotConfig::GrainDelay(gd) => {
                self.select_delay(true);
                self.grain_delay.enabled = gd.enabled;
                self.grain_delay.time = gd.time;
                self.grain_delay.feedback = gd.feedback;
                self.grain_delay.scatter = gd.scatter;
                self.grain_delay.density = gd.density;
                self.grain_delay.mix = gd.mix;
                self.grain_delay.time_mode = gd.time_mode;
                self.grain_delay.sync_division = gd.sync_division;
                self.grain_delay.pitch_semitones = gd.pitch_semitones;
            }
            FxSlotConfig::Bitcrusher(bc) => {
                self.bitcrusher.enabled = bc.enabled;
                self.bitcrusher.bits = bc.bits;
                self.bitcrusher.rate_reduction = bc.rate_reduction;
                self.bitcrusher.mix = bc.mix;
            }
            FxSlotConfig::ShimmerVerb(sv) => {
                self.shimmer_verb.enabled = sv.enabled;
                self.shimmer_verb.shimmer = sv.shimmer;
                self.shimmer_verb.space = sv.space;
                self.shimmer_verb.mix = sv.mix;
            }
            FxSlotConfig::Distortion(dist) => {
                self.distortion.enabled = dist.enabled;
                self.distortion.mode = dist.mode;
                self.distortion.drive = dist.drive;
                self.distortion.tone = dist.tone;
                self.distortion.mix = dist.mix;
            }
            FxSlotConfig::JunoChorus(jc) => {
                self.juno_chorus.enabled = jc.enabled;
                self.juno_chorus.mode = jc.mode;
                self.juno_chorus.mix = jc.mix;
            }
            FxSlotConfig::RingMod(rm) => {
                self.ring_mod.enabled = rm.enabled;
                self.ring_mod.carrier_hz = rm.carrier_hz;
                self.ring_mod.mix = rm.mix;
            }
            FxSlotConfig::Tremolo(tr) => {
                self.tremolo.enabled = tr.enabled;
                self.tremolo.rate = tr.rate;
                self.tremolo.depth = tr.depth;
                self.tremolo.waveform = tr.waveform;
                self.tremolo.mix = tr.mix;
                self.tremolo.rate_mode = tr.rate_mode;
                self.tremolo.sync_division = tr.sync_division;
            }
            FxSlotConfig::Wavefolder(wf) => {
                self.wavefolder.enabled = wf.enabled;
                self.wavefolder.drive = wf.drive;
                self.wavefolder.folds = wf.folds;
                self.wavefolder.mix = wf.mix;
            }
            FxSlotConfig::LoFi(lofi) => {
                self.lofi.enabled = lofi.enabled;
                self.lofi.wow = lofi.wow;
                self.lofi.flutter = lofi.flutter;
                self.lofi.degrade = lofi.degrade;
                self.lofi.filter = lofi.filter;
                self.lofi.crackle = lofi.crackle;
                self.lofi.noise = lofi.noise;
                self.lofi.saturation = lofi.saturation;
                self.lofi.mix = lofi.mix;
            }
            FxSlotConfig::MultimodeFilter(filter) => {
                self.multimode_filter.enabled = filter.enabled;
                self.multimode_filter.mode = filter.mode;
                self.multimode_filter.four_pole = filter.four_pole;
                self.multimode_filter.cutoff_hz = filter.cutoff_hz;
                self.multimode_filter.resonance = filter.resonance;
                self.multimode_filter.drive = filter.drive;
                self.multimode_filter.mix = filter.mix;
            }
            FxSlotConfig::Flanger(flanger) => {
                self.flanger.enabled = flanger.enabled;
                self.flanger.rate = flanger.rate;
                self.flanger.depth = flanger.depth;
                self.flanger.delay_ms = flanger.delay_ms;
                self.flanger.feedback = flanger.feedback;
                self.flanger.through_zero = flanger.through_zero;
                self.flanger.mix = flanger.mix;
            }
            // Empty, Vibrato, PhaseMod are handled at voice level or pass through.
            FxSlotConfig::Empty | FxSlotConfig::Vibrato(_) | FxSlotConfig::PhaseMod(_) => {}
        }
    }

    fn process(&mut self, effect_type: FxSlotType, sample: f32) -> f32 {
        match effect_type {
            FxSlotType::Chorus => self.chorus.process(sample),
            FxSlotType::Phaser => self.phaser.process(sample),
            FxSlotType::Delay => self.delay.process(sample),
            FxSlotType::Reverb => {
                if !self.reverb.enabled {
                    sample
                } else {
                    self.reverb.process(sample)
                }
            }
            FxSlotType::Compressor => self.compressor.process(sample),
            FxSlotType::Eq8Band => self.eq.process(sample),
            FxSlotType::GrainDelay => self.grain_delay.process(sample),
            FxSlotType::Bitcrusher => self.bitcrusher.process(sample),
            FxSlotType::ShimmerVerb => self.shimmer_verb.process(sample),
            FxSlotType::Distortion => self.distortion.process(sample),
            FxSlotType::JunoChorus => self.juno_chorus.process(sample),
            FxSlotType::RingMod => self.ring_mod.process(sample),
            FxSlotType::Tremolo => self.tremolo.process(sample),
            FxSlotType::Wavefolder => self.wavefolder.process(sample),
            FxSlotType::LoFi => self.lofi.process(sample),
            FxSlotType::MultimodeFilter => self.multimode_filter.process(sample),
            FxSlotType::Flanger => self.flanger.process(sample),
            // Voice-level effects and empty slots pass through.
            FxSlotType::Vibrato | FxSlotType::PhaseMod | FxSlotType::Empty => sample,
        }
    }
}

pub struct FxChain {
    slots: [FxSlotProcessors; 6],

    /// Which effect type is in each of the 6 FX slots.
    pub slot_types: [FxSlotType; 6],
    active_slots: [usize; 6],
    pub(crate) active_slot_count: usize,
}

impl FxChain {
    pub fn new(sr: f32) -> Self {
        Self {
            slots: core::array::from_fn(|_| FxSlotProcessors::new(sr)),
            slot_types: [FxSlotType::Empty; 6],
            active_slots: [0, 1, 2, 3, 4, 5],
            active_slot_count: 0,
        }
    }

    pub(crate) fn clear_history(&mut self, sr: f32) {
        // Inactive slots may still contain tails from an earlier patch.
        for slot in &mut self.slots {
            slot.clear_history(sr);
        }
    }

    pub fn sync_from_params(&mut self, params: &SynthParams) {
        self.active_slot_count = 0;
        for (i, config) in params.fx_slots.iter().enumerate() {
            self.slots[i].sync_from_config(config);
            let slot_type = config.slot_type();
            self.slot_types[i] = slot_type;
            // Voice-level or empty effects are handled elsewhere and can be skipped here.
            if !matches!(
                slot_type,
                FxSlotType::Empty | FxSlotType::Vibrato | FxSlotType::PhaseMod
            ) {
                self.active_slots[self.active_slot_count] = i;
                self.active_slot_count += 1;
            }
        }
    }

    pub fn set_tempo_bpm(&mut self, tempo_bpm: f32) {
        let tempo = tempo_bpm.max(1.0);
        for slot in &mut self.slots {
            slot.delay.tempo_bpm = tempo;
            slot.grain_delay.tempo_bpm = tempo;
            slot.tremolo.tempo_bpm = tempo;
        }
    }

    pub(crate) fn apply_modulated_params(
        &mut self,
        params: &SynthParams,
        mod_cache: &ModMatrixCache,
    ) {
        for active_idx in 0..self.active_slot_count {
            let slot_idx = self.active_slots[active_idx];
            let config = &params.fx_slots[slot_idx];
            let slot = &mut self.slots[slot_idx];
            let values = mod_cache.fx.values(slot_idx, &mod_cache.values);
            match config {
                FxSlotConfig::Chorus(ch) => slot.chorus.apply_modulation(ch, values),
                FxSlotConfig::Phaser(ph) => slot.phaser.apply_modulation(ph, values),
                FxSlotConfig::Delay(d) => slot.delay.apply_modulation(d, values),
                FxSlotConfig::Reverb(rv) => slot.reverb.apply_modulation(rv, values),
                FxSlotConfig::Compressor(c) => {
                    slot.compressor.apply_modulation(c, values);
                }
                FxSlotConfig::Eq8Band(eq) => slot.eq.apply_modulation(eq, values),
                FxSlotConfig::GrainDelay(gd) => {
                    slot.grain_delay.apply_modulation(gd, values);
                }
                FxSlotConfig::Bitcrusher(bc) => {
                    slot.bitcrusher.apply_modulation(bc, values);
                }
                FxSlotConfig::ShimmerVerb(sv) => {
                    slot.shimmer_verb.apply_modulation(sv, values);
                }
                FxSlotConfig::Distortion(dist) => {
                    slot.distortion.apply_modulation(dist, values);
                }
                FxSlotConfig::JunoChorus(jc) => {
                    slot.juno_chorus.apply_modulation(jc, values);
                }
                FxSlotConfig::RingMod(rm) => {
                    slot.ring_mod.apply_modulation(rm, values);
                }
                FxSlotConfig::Tremolo(tr) => slot.tremolo.apply_modulation(tr, values),
                FxSlotConfig::Wavefolder(wf) => {
                    slot.wavefolder.apply_modulation(wf, values);
                }
                FxSlotConfig::LoFi(lofi) => slot.lofi.apply_modulation(lofi, values),
                FxSlotConfig::MultimodeFilter(mm) => {
                    slot.multimode_filter.apply_modulation(mm, values);
                }
                FxSlotConfig::Flanger(fl) => slot.flanger.apply_modulation(fl, values),
                FxSlotConfig::Empty | FxSlotConfig::Vibrato(_) | FxSlotConfig::PhaseMod(_) => {}
            }
        }
    }

    /// Process one sample through all 6 FX slots in series.
    pub fn process(&mut self, sample: f32) -> f32 {
        let mut out = sample;
        for active_idx in 0..self.active_slot_count {
            let slot = self.active_slots[active_idx];
            out = self.process_slot(slot, out);
        }
        out
    }

    fn process_slot(&mut self, slot: usize, sample: f32) -> f32 {
        self.slots[slot].process(self.slot_types[slot], sample)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::params::{ChorusParams, DelayParams, ModDestination, ReverbParams};

    #[test]
    fn each_slot_has_one_long_ring_and_type_changes_cannot_replay_audio() {
        let sr = 8000.;
        let mut chain = FxChain::new(sr);
        let mut params = SynthParams::default();
        let delay = FxSlotConfig::Delay(DelayParams {
            enabled: true,
            mix: 0.45,
            time: 0.3,
            ..Default::default()
        });
        let grain = FxSlotConfig::GrainDelay(crate::params::GrainDelayParams {
            enabled: true,
            mix: 0.45,
            time: 0.25,
            ..Default::default()
        });
        // Each transition must behave like fresh processors, even after
        // wrapping the old ring. Re-syncing the same type must retain tails.
        for config in [&delay, &grain, &delay, &grain] {
            params.fx_slots = core::array::from_fn(|_| config.clone());
            // Standalone processors own their rings independently of the chain.
            let mut delays: [DelayFx; 6] = core::array::from_fn(|_| {
                let mut fx = DelayFx::new(sr);
                fx.enabled = true;
                fx.mix = 0.45;
                fx
            });
            let mut grains: [GrainDelayFx; 6] = core::array::from_fn(|_| {
                let mut fx = GrainDelayFx::new(sr);
                fx.enabled = true;
                fx.mix = 0.45;
                fx
            });
            let mut render = || {
                chain.sync_from_params(&params);
                for slot in &chain.slots {
                    assert_ne!(
                        slot.delay.delay_line.is_some(),
                        slot.grain_delay.delay_line.is_some()
                    );
                    assert_eq!(
                        slot.delay.delay_line.is_some(),
                        matches!(config, FxSlotConfig::Delay(_))
                    );
                }
                let mut heard_tail = false;
                for i in 0..18000 {
                    if i == 4000 {
                        chain.sync_from_params(&params);
                    }
                    let input = if (3000..3500).contains(&i) || i >= 15000 {
                        0.125
                    } else {
                        0.
                    };
                    let output = chain.process(input);
                    let expected = match config {
                        FxSlotConfig::Delay(_) => {
                            delays.iter_mut().fold(input, |x, fx| fx.process(x))
                        }
                        FxSlotConfig::GrainDelay(_) => {
                            grains.iter_mut().fold(input, |x, fx| fx.process(x))
                        }
                        _ => unreachable!(),
                    };
                    assert_eq!(output, expected);
                    if (4001..15000).contains(&i) && output.abs() > 0.0001 {
                        heard_tail = true;
                    }
                }
                assert!(heard_tail);
            };
            #[cfg(all(debug_assertions, feature = "std", not(target_arch = "wasm32")))]
            assert_no_alloc::assert_no_alloc(&mut render);
            #[cfg(not(all(debug_assertions, feature = "std", not(target_arch = "wasm32"))))]
            render();
        }
    }

    #[test]
    fn returning_fx_macro_to_zero_restores_each_base_mix() {
        let mut params = SynthParams::default();
        params.fx_slots[2] = FxSlotConfig::Chorus(ChorusParams {
            enabled: true,
            mix: 0.0,
            ..Default::default()
        });
        params.fx_slots[4] = FxSlotConfig::Delay(DelayParams {
            enabled: true,
            mix: 0.0,
            ..Default::default()
        });
        params.fx_slots[5] = FxSlotConfig::Reverb(ReverbParams {
            enabled: true,
            mix: 0.125,
            ..Default::default()
        });
        let mut chain = FxChain::new(44100.0);
        chain.sync_from_params(&params);
        let mut cache = ModMatrixCache::default();
        for amount in [0.25, 0.0] {
            cache.values[ModDestination::ChorusMix as usize] = amount;
            cache.values[ModDestination::DelayMix as usize] = amount;
            cache.values[ModDestination::ReverbMix as usize] = amount;
            chain.apply_modulated_params(&params, &cache);
            assert_eq!(chain.slots[2].chorus.mix, amount);
            assert_eq!(chain.slots[4].delay.mix, amount);
            assert_eq!(chain.slots[5].reverb.mix, 0.125 + amount);
        }
    }
}
