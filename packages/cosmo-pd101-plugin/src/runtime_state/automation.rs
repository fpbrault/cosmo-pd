//! The audio thread only writes fixed atomic slots. It never takes an
//! ArcSwap guard (which can allocate on first use on a new render thread).
//! Full snapshots are materialized by state readers.
use super::*;
use crate::midi_learn::EXTRA_KEYS;
use crate::params::{DAW_PARAM_IDS, write_daw_param_by_id};
use std::sync::atomic::AtomicUsize;

const NO_PROGRAM: usize = usize::MAX;

pub struct ParamSnapshots {
    base: ArcSwap<SynthParams>,
    raw: bool,
    program: AtomicUsize,
    values: [AtomicU32; DAW_PARAM_IDS.len()],
    changed: AtomicU32,
    midi: [AtomicU8; EXTRA_KEYS.len()],
}

impl ParamSnapshots {
    pub(crate) fn new_raw(base: SynthParams) -> Self {
        Self {
            raw: true,
            ..Self::new(base)
        }
    }
    pub fn new(base: SynthParams) -> Self {
        const { assert!(DAW_PARAM_IDS.len() <= u32::BITS as usize) };
        Self {
            base: ArcSwap::from_pointee(base),
            program: AtomicUsize::new(NO_PROGRAM),
            raw: false,
            values: Default::default(),
            changed: AtomicU32::new(0),
            midi: std::array::from_fn(|_| AtomicU8::new(u8::MAX)),
        }
    }

    pub fn store(&self, base: Arc<SynthParams>) {
        self.base.store(base);
        self.select_program(NO_PROGRAM);
    }

    pub(crate) fn select_program(&self, index: usize) {
        for cc in &self.midi {
            cc.store(u8::MAX, Ordering::Release);
        }
        self.changed.store(0, Ordering::Release);
        self.program.store(index, Ordering::Release);
    }

    pub(crate) fn map_cc(&self, index: usize, value: u8) {
        self.midi[index].store(value, Ordering::Release);
    }

    pub(crate) fn automate(&self, index: usize, value: f32) {
        self.values[index].store(value.to_bits(), Ordering::Relaxed);
        self.changed.fetch_or(1 << index, Ordering::Release);
    }

    pub fn load_full(&self) -> Arc<SynthParams> {
        let index = self.program.load(Ordering::Acquire);
        let mut result = if index == NO_PROGRAM {
            self.base.load_full()
        } else {
            let params = crate::ffi::factory_preset_params(index).expect("selected program");
            Arc::new(if self.raw {
                crate::plugin::build_rt_synth_params(params)
            } else {
                params.clone()
            })
        };
        let mut mask = self.changed.load(Ordering::Acquire);
        if mask != 0 {
            let params = Arc::make_mut(&mut result);
            while mask != 0 {
                let index = mask.trailing_zeros() as usize;
                mask &= mask - 1;
                let value = f32::from_bits(self.values[index].load(Ordering::Relaxed));
                write_daw_param_by_id(params, DAW_PARAM_IDS[index], f64::from(value));
            }
        }
        for (slot, key) in self.midi.iter().zip(EXTRA_KEYS) {
            let cc = slot.load(Ordering::Acquire);
            if cc <= 127 {
                cosmo_synth_engine::params::apply_midi_target(
                    Arc::make_mut(&mut result),
                    key,
                    f32::from(cc) / 127.0,
                );
            }
        }
        result
    }

    pub fn load(&self) -> arc_swap::Guard<Arc<SynthParams>> {
        arc_swap::Guard::from_inner(self.load_full())
    }
}

pub struct PresetSnapshots {
    base: ArcSwap<PresetSession>,
    program: AtomicUsize,
    automated: AtomicBool,
}

impl PresetSnapshots {
    pub fn new(base: PresetSession) -> Self {
        Self {
            base: ArcSwap::from_pointee(base),
            program: AtomicUsize::new(NO_PROGRAM),
            automated: AtomicBool::new(false),
        }
    }

    pub(crate) fn select_program(&self, index: usize) {
        self.automated.store(false, Ordering::Release);
        self.program.store(index, Ordering::Release);
    }

    fn apply_program(session: &mut Arc<PresetSession>, index: usize) {
        if index != NO_PROGRAM
            && let Some((id, name)) = crate::ffi::factory_preset_identity(index)
        {
            let session = Arc::make_mut(session);
            session.loaded_preset_id = Some(id.to_owned());
            session.active_preset_name_base = name.to_owned();
            session.is_dirty = false;
        }
    }

    pub(crate) fn mark_dirty(&self) {
        self.automated.store(true, Ordering::Release);
    }

    pub fn load_full(&self) -> Arc<PresetSession> {
        let mut result = self.base.load_full();
        Self::apply_program(&mut result, self.program.load(Ordering::Acquire));
        if !result.is_dirty && self.automated.load(Ordering::Acquire) {
            Arc::make_mut(&mut result).is_dirty = true;
        }
        result
    }

    pub fn load(&self) -> arc_swap::Guard<Arc<PresetSession>> {
        arc_swap::Guard::from_inner(self.load_full())
    }

    pub fn store(&self, base: Arc<PresetSession>) {
        self.base.store(base);
        self.select_program(NO_PROGRAM);
    }

    pub fn rcu(&self, mut update: impl FnMut(&Arc<PresetSession>) -> PresetSession) {
        let program = self.program.load(Ordering::Acquire);
        let dirty = self.automated.swap(false, Ordering::AcqRel);
        self.base.rcu(|session| {
            let mut current = Arc::clone(session);
            Self::apply_program(&mut current, program);
            if dirty {
                Arc::make_mut(&mut current).is_dirty = true;
            }
            update(&current)
        });
        let _ =
            self.program
                .compare_exchange(program, NO_PROGRAM, Ordering::AcqRel, Ordering::Acquire);
    }
}
