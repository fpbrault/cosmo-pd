//! Per-instrument routing. Only the control thread builds the shared transfer
//! curves. The render callback reads one atomic word per target and never
//! serializes parameter names or touches the document or editor.
use super::*;
use cosmo_synth_engine::params::apply_midi_mapping_binding;
use std::sync::{LazyLock, atomic::AtomicU32};

const ARMED: u32 = 1 << 31;
const ENABLED: u32 = 1 << 16;
const OMNI: u32 = 16;

static CURVES: LazyLock<Vec<Option<[f32; 128]>>> = LazyLock::new(|| {
    let mut params = SynthParams::default();
    AUTOMATABLE_PARAMS
        .iter()
        .map(|spec| {
            let mut curve = [0.0; 128];
            for (cc_value, entry) in curve.iter_mut().enumerate() {
                *entry = apply_midi_mapping_binding(
                    &mut params,
                    spec.key,
                    -1,
                    0,
                    0,
                    0,
                    cc_value as f32 / 127.0,
                )?
                .value;
            }
            Some(curve)
        })
        .collect()
});

pub(super) struct Mappings {
    slots: [AtomicU32; AUTOMATABLE_PARAMS.len()],
    curves: &'static [Option<[f32; 128]>],
}

fn binding(channel: u32, cc: u8) -> u32 {
    ENABLED | (channel << 8) | u32::from(cc)
}

impl Mappings {
    pub(super) fn new() -> Self {
        Self {
            slots: Default::default(),
            curves: &CURVES,
        }
    }

    pub(super) fn apply(&self, channel: u8, cc: u8, value: u8, mut send: impl FnMut(u32, f32)) {
        let incoming = binding(u32::from(channel), cc);
        for (i, slot) in self.slots.iter().enumerate() {
            let mut route = slot.load(Ordering::Acquire);
            if route & ARMED != 0 {
                // First CC wins. Never overwrite a concurrent cancel or rebind.
                route = match slot.compare_exchange(
                    route,
                    incoming,
                    Ordering::AcqRel,
                    Ordering::Acquire,
                ) {
                    Ok(_) => incoming,
                    Err(current) => current,
                };
            }
            if (route == incoming || route == binding(OMNI, cc))
                && let Some(curve) = &self.curves[i]
            {
                send(AUTOMATABLE_PARAMS[i].id, curve[value as usize]);
            }
        }
    }
}

// CC -1 clears, -2 arms and -3 cancels without losing the prior binding.
#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_midi_bind(
    engine: *const CosmoPd101FfiEngine,
    id: u32,
    channel: i32,
    cc: i32,
) -> i32 {
    let Ok(engine) = engine_ref(engine) else {
        return -1;
    };
    let Some(i) = AUTOMATABLE_PARAMS.iter().position(|s| s.id == id) else {
        return -1;
    };
    if engine.midi.curves[i].is_none() {
        return -1;
    }
    let slot = &engine.midi.slots[i];
    match cc {
        -3 => {
            slot.fetch_and(!ARMED, Ordering::AcqRel);
        }
        -2 => {
            slot.fetch_or(ARMED, Ordering::AcqRel);
        }
        -1 => slot.store(0, Ordering::Release),
        0..=127 if (-1..=15).contains(&channel) => slot.store(
            binding(if channel == -1 { OMNI } else { channel as u32 }, cc as u8),
            Ordering::Release,
        ),
        _ => return -1,
    }
    0
}

#[unsafe(no_mangle)]
pub extern "C" fn cosmo_pd101_ffi_midi_binding(engine: *const CosmoPd101FfiEngine, id: u32) -> i32 {
    let Ok(engine) = engine_ref(engine) else {
        return -1;
    };
    let Some(i) = AUTOMATABLE_PARAMS.iter().position(|s| s.id == id) else {
        return -1;
    };
    let route = engine.midi.slots[i].load(Ordering::Acquire);
    if route & ARMED != 0 {
        -2
    } else if route == 0 {
        -1
    } else {
        (route & 0xffff) as i32
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_advertised_target_has_a_shared_mapping() {
        for (spec, curve) in AUTOMATABLE_PARAMS.iter().zip(CURVES.iter()) {
            assert!(curve.is_some(), "{}", spec.key);
        }
    }
}
