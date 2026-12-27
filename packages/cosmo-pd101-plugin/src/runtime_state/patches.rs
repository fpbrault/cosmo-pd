use super::*;
use crate::factory_program::reserve;

/// Both copies belong exclusively to the renderer once delivered. In particular,
/// automation must be able to mutate the processor Arc without copy-on-write.
pub(crate) struct RenderPatch {
    pub cached: SynthParams,
    pub processor: Arc<SynthParams>,
    reset_generation: u64,
}

pub(crate) struct EditorPatches {
    pending: ArrayQueue<Box<RenderPatch>>,
    retired: ArrayQueue<Box<RenderPatch>>,
    generation: AtomicU64,
    applied: AtomicU64,
}

impl Default for EditorPatches {
    fn default() -> Self {
        Self {
            pending: ArrayQueue::new(1),
            // At a drain there can be one patch in flight and one pending.
            // Leave room for both plus the editor's next publication.
            retired: ArrayQueue::new(3),
            generation: AtomicU64::new(0),
            applied: AtomicU64::new(0),
        }
    }
}

impl EditorPatches {
    /// Editor only. Reclaim old buffers and coalesce edits between callbacks.
    pub fn publish(&self, params: &SynthParams, reset: bool, publish_controls: impl FnOnce()) {
        let mut cached = params.clone();
        let mut processor = params.clone();
        reserve(&mut cached);
        reserve(&mut processor);
        while self.retired.pop().is_some() {}
        // A knob edit following a preset selection must carry the same reset
        // until that selection has actually reached the processor.
        let reset_generation = if reset {
            self.generation
                .fetch_add(1, Ordering::Relaxed)
                .wrapping_add(1)
        } else {
            self.generation.load(Ordering::Relaxed)
        };
        let patch = Box::new(RenderPatch {
            cached,
            processor: Arc::new(processor),
            reset_generation,
        });
        // Finish all preparation before changing host-visible controls.
        publish_controls();
        self.pending.force_push(patch);
    }

    /// Single audio consumer. Swap the old storage into the same box and
    /// return it to the editor without dropping any heap data here.
    pub fn consume(&self, install: impl FnOnce(&mut RenderPatch, bool)) -> bool {
        if self.retired.is_full() {
            return false;
        }
        let Some(mut patch) = self.pending.pop() else {
            return false;
        };
        let reset =
            self.applied.swap(patch.reset_generation, Ordering::Relaxed) != patch.reset_generation;
        install(&mut patch, reset);
        // Only this consumer pushes, so the slot checked above is still free.
        self.retired.push(patch).unwrap_or_else(|_| unreachable!());
        true
    }

    /// A host restore or reinitialization installs its own complete snapshot.
    pub fn discard(&self) {
        if let Some(patch) = self.pending.pop() {
            self.applied
                .store(patch.reset_generation, Ordering::Relaxed);
        }
    }

    #[cfg(test)]
    pub fn is_pending(&self) -> bool {
        !self.pending.is_empty()
    }
}

#[cfg(all(test, debug_assertions))]
#[test]
fn concurrent_publications_deliver_the_last_patch_and_reset() {
    let patches = EditorPatches::default();
    let done = AtomicBool::new(false);
    std::thread::scope(|scope| {
        scope.spawn(|| {
            let mut params = SynthParams::default();
            for i in 1..=1024 {
                params.frequency = i as f32;
                patches.publish(&params, i == 512, || {});
            }
            done.store(true, Ordering::Release);
        });
        let mut last = 0.;
        let mut resets = 0;
        while !done.load(Ordering::Acquire) || patches.is_pending() {
            let consumed = assert_no_alloc::assert_no_alloc(|| {
                patches.consume(|patch, reset| {
                    assert!(patch.cached.frequency > last);
                    assert_eq!(patch.cached.frequency, patch.processor.frequency);
                    last = patch.cached.frequency;
                    resets += usize::from(reset);
                })
            });
            if !consumed {
                if done.load(Ordering::Acquire) {
                    assert!(!patches.retired.is_full() || !patches.is_pending());
                }
                std::thread::yield_now();
            }
        }
        assert_eq!(last, 1024.);
        assert_eq!(resets, 1);
    });
}
