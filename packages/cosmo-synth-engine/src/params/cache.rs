use crate::params::modulation::{ModDestination, ModSource};
use crate::params::{ENV_STEP_DEST_FIRST, ENV_STEP_DEST_LAST, NUM_MOD_DESTINATIONS};
use crate::voice::ModSources;

#[derive(Debug, Clone)]
pub(crate) struct ModMatrixCache {
    pub fx: FxModulation,
    pub values: [f32; NUM_MOD_DESTINATIONS],
    pub ref_mod_env: f32,
    pub ref_velocity: f32,
    pub ref_aftertouch: f32,
    pub has_env_step_routes: bool,
    amounts_by_source: [[f32; NUM_MOD_DESTINATIONS]; 11],
    active_destinations: [usize; NUM_MOD_DESTINATIONS],
    active_destination_count: usize,
    per_voice_mod_env_amounts: [f32; NUM_MOD_DESTINATIONS],
    per_voice_velocity_amounts: [f32; NUM_MOD_DESTINATIONS],
    per_voice_aftertouch_amounts: [f32; NUM_MOD_DESTINATIONS],
}

impl ModMatrixCache {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn rebuild_routes(&mut self, params: &super::SynthParams) {
        let matrix = &params.mod_matrix;
        self.fx = FxModulation::default();
        self.values.fill(0.0);
        for source_amounts in &mut self.amounts_by_source {
            source_amounts.fill(0.0);
        }
        self.active_destination_count = 0;
        self.per_voice_mod_env_amounts.fill(0.0);
        self.per_voice_velocity_amounts.fill(0.0);
        self.per_voice_aftertouch_amounts.fill(0.0);
        self.has_env_step_routes = false;

        let mut active_marks = [false; NUM_MOD_DESTINATIONS];

        for route in &matrix.routes {
            if !route.enabled {
                continue;
            }
            let idx = route.destination.control as usize;
            if let Some(id) = route.destination.instance {
                let Some(slot) = params
                    .fx_instance_ids
                    .iter()
                    .position(|&v| v == id && id != 0)
                else {
                    continue;
                };
                let kind = params.fx_slots[slot].slot_type();
                if Some(kind) != route.destination.effect {
                    continue;
                }
                if matches!(
                    kind,
                    super::FxSlotType::Vibrato | super::FxSlotType::PhaseMod
                ) {
                    if params.fx_slots[..slot]
                        .iter()
                        .any(|s| s.slot_type() == kind)
                    {
                        continue;
                    }
                } else {
                    self.fx
                        .add(slot, idx, source_index(route.source), route.amount);
                    continue;
                }
            }
            self.amounts_by_source[source_index(route.source)][idx] += route.amount;
            if !active_marks[idx] {
                active_marks[idx] = true;
                self.active_destinations[self.active_destination_count] = idx;
                self.active_destination_count += 1;
            }
            if !self.has_env_step_routes
                && (ENV_STEP_DEST_FIRST..=ENV_STEP_DEST_LAST).contains(&idx)
            {
                self.has_env_step_routes = true;
            }

            if route.source == ModSource::ModEnv || route.source == ModSource::Velocity {
                if route.source == ModSource::ModEnv {
                    self.per_voice_mod_env_amounts[idx] += route.amount;
                } else {
                    self.per_voice_velocity_amounts[idx] += route.amount;
                }
            }
            if route.source == ModSource::Aftertouch {
                self.per_voice_aftertouch_amounts[idx] += route.amount;
            }
        }
    }

    pub fn compute(&mut self, sources: &ModSources) {
        for idx in self.active_destinations[..self.active_destination_count]
            .iter()
            .copied()
        {
            self.values[idx] = (self.amounts_by_source[source_index(ModSource::Lfo1)][idx]
                * sources.lfo1
                + self.amounts_by_source[source_index(ModSource::Lfo2)][idx] * sources.lfo2
                + self.amounts_by_source[source_index(ModSource::Random)][idx] * sources.random
                + self.amounts_by_source[source_index(ModSource::ModEnv)][idx] * sources.mod_env
                + self.amounts_by_source[source_index(ModSource::Velocity)][idx]
                    * sources.velocity
                + self.amounts_by_source[source_index(ModSource::ModWheel)][idx]
                    * sources.mod_wheel
                + self.amounts_by_source[source_index(ModSource::Aftertouch)][idx]
                    * sources.aftertouch
                + self.amounts_by_source[source_index(ModSource::Macro1)][idx] * sources.macro1
                + self.amounts_by_source[source_index(ModSource::Macro2)][idx] * sources.macro2
                + self.amounts_by_source[source_index(ModSource::Macro3)][idx] * sources.macro3
                + self.amounts_by_source[source_index(ModSource::Macro4)][idx] * sources.macro4)
                .clamp(-1.0, 1.0);
        }

        self.fx.compute(
            sources,
            &self.values,
            &self.active_destinations[..self.active_destination_count],
        );
        self.ref_mod_env = sources.mod_env;
        self.ref_velocity = sources.velocity;
        self.ref_aftertouch = sources.aftertouch;
    }

    #[inline]
    pub fn get(&self, dest: ModDestination, sources: &ModSources) -> f32 {
        let idx = dest as usize;
        let mut v = self.values[idx];
        let env_amt = self.per_voice_mod_env_amounts[idx];
        if env_amt != 0.0 {
            v += env_amt * (sources.mod_env - self.ref_mod_env);
        }
        let vel_amt = self.per_voice_velocity_amounts[idx];
        if vel_amt != 0.0 {
            v += vel_amt * (sources.velocity - self.ref_velocity);
        }
        let aftertouch_amt = self.per_voice_aftertouch_amounts[idx];
        if aftertouch_amt != 0.0 {
            v += aftertouch_amt * (sources.aftertouch - self.ref_aftertouch);
        }

        v.clamp(-1.0, 1.0)
    }
}

impl Default for ModMatrixCache {
    fn default() -> Self {
        Self {
            fx: FxModulation::default(),
            values: [0.0; NUM_MOD_DESTINATIONS],
            ref_mod_env: 0.0,
            ref_velocity: 0.0,
            ref_aftertouch: 0.0,
            has_env_step_routes: false,
            amounts_by_source: [[0.0; NUM_MOD_DESTINATIONS]; 11],
            active_destinations: [0; NUM_MOD_DESTINATIONS],
            active_destination_count: 0,
            per_voice_mod_env_amounts: [0.0; NUM_MOD_DESTINATIONS],
            per_voice_velocity_amounts: [0.0; NUM_MOD_DESTINATIONS],
            per_voice_aftertouch_amounts: [0.0; NUM_MOD_DESTINATIONS],
        }
    }
}

#[inline(always)]
fn source_index(source: ModSource) -> usize {
    match source {
        ModSource::Lfo1 => 0,
        ModSource::Lfo2 => 1,
        ModSource::Random => 2,
        ModSource::ModEnv => 3,
        ModSource::Velocity => 4,
        ModSource::ModWheel => 5,
        ModSource::Aftertouch => 6,
        ModSource::Macro1 => 7,
        ModSource::Macro2 => 8,
        ModSource::Macro3 => 9,
        ModSource::Macro4 => 10,
    }
}

// At most eight modulatable controls per effect in the current catalogue.
// Combine repeated routes during compilation; no allocation or key lookup
// occurs in the render loop.
#[derive(Debug, Clone, Copy, Default)]
struct FxSum {
    slot: usize,
    control: usize,
    amounts: [f32; 11],
}
#[derive(Debug, Clone)]
pub(crate) struct FxModulation {
    sums: [FxSum; 48],
    count: usize,
    active: [bool; 6],
    values: [[f32; NUM_MOD_DESTINATIONS]; 6],
}
impl Default for FxModulation {
    fn default() -> Self {
        Self {
            sums: [FxSum::default(); 48],
            count: 0,
            active: [false; 6],
            values: [[0.; NUM_MOD_DESTINATIONS]; 6],
        }
    }
}
impl FxModulation {
    fn add(&mut self, slot: usize, control: usize, source: usize, amount: f32) {
        let index = self.sums[..self.count]
            .iter()
            .position(|s| s.slot == slot && s.control == control)
            .unwrap_or_else(|| {
                let i = self.count;
                self.sums[i] = FxSum {
                    slot,
                    control,
                    ..Default::default()
                };
                self.count += 1;
                self.active[slot] = true;
                i
            });
        self.sums[index].amounts[source] += amount;
    }
    fn compute(
        &mut self,
        s: &ModSources,
        global: &[f32; NUM_MOD_DESTINATIONS],
        global_keys: &[usize],
    ) {
        if self.count == 0 {
            return;
        }
        // Imported patches can combine a legacy broadcast with scoped routes.
        for (slot, active) in self.active.iter().enumerate() {
            if *active {
                for &key in global_keys {
                    self.values[slot][key] = global[key];
                }
            }
        }
        let input = [
            s.lfo1,
            s.lfo2,
            s.random,
            s.mod_env,
            s.velocity,
            s.mod_wheel,
            s.aftertouch,
            s.macro1,
            s.macro2,
            s.macro3,
            s.macro4,
        ];
        for sum in &self.sums[..self.count] {
            let value = sum
                .amounts
                .iter()
                .zip(input)
                .fold(global[sum.control], |v, (a, b)| v + a * b);
            self.values[sum.slot][sum.control] = value.clamp(-1., 1.);
        }
    }
    pub fn values<'a>(&'a self, slot: usize, global: &'a [f32]) -> &'a [f32] {
        if self.active[slot] {
            &self.values[slot]
        } else {
            global
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::params::{FxSlotConfig, FxSlotType, SynthParams};

    #[test]
    fn fx_capacity_covers_catalogue() {
        for def in crate::fx::FX_DEFINITIONS_V1 {
            assert!(
                def.controls
                    .iter()
                    .filter(|c| c.mod_destination_key.is_some())
                    .count()
                    <= 8
            );
        }
    }

    #[test]
    fn delay_routes_follow_identity_and_legacy_routes_broadcast() {
        let mut params = SynthParams::default();
        for slot in [0, 1] {
            params.fx_slots[slot] = FxSlotConfig::default_for_type(FxSlotType::Delay);
        }
        params.mod_matrix = serde_json::from_value(serde_json::json!({"routes":[
        {"source":"macro1","destination":"fx1.delayMix","amount":0.25,"enabled":true},
        {"source":"macro1","destination":"fx2.delayMix","amount":0.5,"enabled":true},
        {"source":"macro1","destination":"fx0.delayMix","amount":1,"enabled":true},
        {"source":"macro1","destination":"delayFeedback","amount":0.125,"enabled":true}
        ]}))
        .unwrap();
        let read = |p: &SynthParams| {
            let mut c = ModMatrixCache::new();
            c.rebuild_routes(p);
            c.compute(&ModSources::new(0., 0., 0., 0., 0., 0., 0., 1., 0., 0., 0.));
            [0, 1].map(|i| {
                let v = c.fx.values(i, &c.values);
                assert_eq!(v[ModDestination::DelayFeedback as usize], 0.125);
                v[ModDestination::DelayMix as usize]
            })
        };
        assert_eq!(read(&params), [0.25, 0.5]);
        params.fx_instance_ids.swap(0, 1);
        assert_eq!(read(&params), [0.5, 0.25]);
        let json = serde_json::to_string(&params).unwrap();
        assert_eq!(read(&serde_json::from_str(&json).unwrap()), [0.5, 0.25]);
        params.fx_slots[0] = FxSlotConfig::Empty;
        assert_eq!(read(&params), [0.0, 0.25]);
    }
}
