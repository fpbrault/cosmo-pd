//! The audio thread only writes fixed atomic slots. It never takes an
//! ArcSwap guard (which can allocate on first use on a new render thread).
//! Full snapshots are materialized by state readers.
use super::*;
use crate::params::{DAW_PARAM_IDS, write_daw_param_by_id};

pub struct ParamSnapshots {
    base: ArcSwap<SynthParams>,
    values: [AtomicU32; DAW_PARAM_IDS.len()],
    changed: AtomicU32,
}

impl ParamSnapshots {
    pub fn new(base: SynthParams) -> Self {
        const { assert!(DAW_PARAM_IDS.len() <= u32::BITS as usize) };
        Self {
            base: ArcSwap::from_pointee(base),
            values: Default::default(),
            changed: AtomicU32::new(0),
        }
    }

    pub fn store(&self, base: Arc<SynthParams>) {
        self.changed.store(0, Ordering::Release);
        self.base.store(base);
    }

    pub(crate) fn automate(&self, index: usize, value: f32) {
        self.values[index].store(value.to_bits(), Ordering::Relaxed);
        self.changed.fetch_or(1 << index, Ordering::Release);
    }

    pub fn load_full(&self) -> Arc<SynthParams> {
        let mut result = self.base.load_full();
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
        result
    }

    pub fn load(&self) -> arc_swap::Guard<Arc<SynthParams>> {
        arc_swap::Guard::from_inner(self.load_full())
    }
}

pub struct PresetSnapshots {
    base: ArcSwap<PresetSession>,
    automated: AtomicBool,
}

impl PresetSnapshots {
    pub fn new(base: PresetSession) -> Self {
        Self {
            base: ArcSwap::from_pointee(base),
            automated: AtomicBool::new(false),
        }
    }

    pub(crate) fn mark_dirty(&self) {
        self.automated.store(true, Ordering::Release);
    }

    pub fn load_full(&self) -> Arc<PresetSession> {
        let mut result = self.base.load_full();
        if !result.is_dirty && self.automated.load(Ordering::Acquire) {
            Arc::make_mut(&mut result).is_dirty = true;
        }
        result
    }

    pub fn load(&self) -> arc_swap::Guard<Arc<PresetSession>> {
        arc_swap::Guard::from_inner(self.load_full())
    }

    pub fn store(&self, base: Arc<PresetSession>) {
        self.automated.store(false, Ordering::Release);
        self.base.store(base);
    }

    pub fn rcu(&self, mut update: impl FnMut(&Arc<PresetSession>) -> PresetSession) {
        let dirty = self.automated.swap(false, Ordering::AcqRel);
        self.base.rcu(|session| {
            let mut current = Arc::clone(session);
            if dirty {
                Arc::make_mut(&mut current).is_dirty = true;
            }
            update(&current)
        });
    }
}
