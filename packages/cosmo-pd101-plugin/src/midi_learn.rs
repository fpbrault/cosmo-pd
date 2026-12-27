use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Arc, Mutex, RwLock};

use arc_swap::ArcSwap;

use crate::diagnostics::append_log_warn;
use crate::runtime_state::SharedMidiMappings;
use crate::session_state::{MidiLearnBinding, MidiLearnState};

static GLOBAL_MIDI_BINDINGS: RwLock<Option<Arc<SharedMidiBindings>>> = RwLock::new(None);

struct SharedMidiBindings {
    values: Mutex<Vec<MidiLearnBinding>>,
    snapshot: ArcSwap<Vec<MidiLearnBinding>>,
    version: AtomicU32,
}

impl SharedMidiBindings {
    fn new(bindings: Vec<MidiLearnBinding>) -> Self {
        Self {
            values: Mutex::new(bindings.clone()),
            snapshot: ArcSwap::from_pointee(bindings),
            version: AtomicU32::new(0),
        }
    }

    fn replace_binding(&self, binding: MidiLearnBinding) -> bool {
        self.mutate(|bindings| {
            bindings.retain(|existing| existing.param_key != binding.param_key);
            bindings.push(binding);
        })
    }

    fn remove_binding(&self, binding: &MidiLearnBinding) -> bool {
        self.mutate(|bindings| bindings.retain(|existing| existing != binding))
    }

    fn clear(&self) -> bool {
        self.mutate(Vec::clear)
    }

    fn mutate(&self, update: impl FnOnce(&mut Vec<MidiLearnBinding>)) -> bool {
        let mut bindings = self.values.lock().unwrap();
        let previous = bindings.clone();
        update(&mut bindings);
        if *bindings == previous {
            return false;
        }
        self.snapshot.store(Arc::new(bindings.clone()));
        self.version.fetch_add(1, Ordering::Release);
        true
    }
}

fn global_midi_bindings(initial: Vec<MidiLearnBinding>) -> Arc<SharedMidiBindings> {
    if let Some(bindings) = GLOBAL_MIDI_BINDINGS.read().unwrap().as_ref() {
        return bindings.clone();
    }

    let mut global = GLOBAL_MIDI_BINDINGS.write().unwrap();
    global
        .get_or_insert_with(|| Arc::new(SharedMidiBindings::new(initial)))
        .clone()
}

// The editor owns the target string. Only a single CC crosses the audio
// boundary, so learning never depends on available space in the UI queue.
const ARMED: u32 = 1 << 31;
const CAPTURED: u32 = 1 << 30;

#[derive(Clone)]
pub struct MidiLearnService {
    capture: Arc<AtomicU32>,
    editor_state: SharedMidiMappings,
    bindings: Arc<SharedMidiBindings>,
}

impl MidiLearnService {
    pub fn new(mut state: MidiLearnState) -> Self {
        let bindings = global_midi_bindings(std::mem::take(&mut state.bindings));
        Self {
            capture: Arc::new(AtomicU32::new(
                if state.learn_mode && state.pending_param_key.is_some() {
                    ARMED
                } else {
                    0
                },
            )),
            editor_state: Arc::new(Mutex::new(state)),
            bindings,
        }
    }

    pub fn snapshot(&self) -> MidiLearnState {
        self.finish_capture();
        let mut state = self
            .editor_state
            .lock()
            .map(|state| state.clone())
            .unwrap_or_default();
        state.bindings = self.bindings.snapshot.load_full().as_ref().clone();
        state.version = state
            .version
            .wrapping_add(self.bindings.version.load(Ordering::Acquire));
        state
    }

    pub fn bindings_snapshot(&self) -> Arc<Vec<MidiLearnBinding>> {
        self.bindings.snapshot.load_full()
    }

    pub fn version(&self) -> u32 {
        self.finish_capture();
        let editor_version = self
            .editor_state
            .lock()
            .map(|state| state.version)
            .unwrap_or_default();
        editor_version.wrapping_add(self.bindings.version.load(Ordering::Acquire))
    }

    fn edit_target(&self, edit: impl FnOnce(&mut MidiLearnState)) {
        let mut state = self.editor_state.lock().unwrap();
        // Serialize a captured CC against retargeting or leaving learn mode.
        let old = self.capture.swap(0, Ordering::AcqRel);
        self.commit_capture(&mut state, old);
        edit(&mut state);
        state.version = state.version.wrapping_add(1);
        if state.learn_mode && state.pending_param_key.is_some() {
            self.capture.store(ARMED, Ordering::Release);
        }
    }

    pub fn set_learn_mode(&self, mode: bool) {
        self.edit_target(|state| {
            state.learn_mode = mode;
            if !mode {
                state.pending_param_key = None;
            }
        });
    }

    pub fn set_pending_param_key(&self, param_key: Option<String>) {
        self.edit_target(|state| state.pending_param_key = param_key);
    }

    pub fn replace_binding(&self, binding: MidiLearnBinding) {
        self.finish_capture();
        self.store_binding(binding);
    }

    fn store_binding(&self, binding: MidiLearnBinding) {
        if self.bindings.replace_binding(binding) {
            self.persist();
        }
    }

    pub fn remove_binding(&self, binding: &MidiLearnBinding) {
        self.finish_capture();
        if self.bindings.remove_binding(binding) {
            self.persist();
        }
    }

    pub fn clear_bindings(&self) {
        self.set_pending_param_key(None);
        if self.bindings.clear() {
            self.persist();
        }
    }

    pub fn capture_pending_binding(&self, channel: u8, cc: u8) -> bool {
        let event = CAPTURED | (u32::from(channel) << 8) | u32::from(cc);
        self.capture
            .compare_exchange(ARMED, event, Ordering::AcqRel, Ordering::Relaxed)
            .is_ok()
    }

    pub(crate) fn has_capture(&self) -> bool {
        self.capture.load(Ordering::Acquire) & CAPTURED != 0
    }

    // Called by the host worker, or a control-side read if the host does
    // not provide a task executor. Never called by process().
    pub(crate) fn finish_capture(&self) {
        if !self.has_capture() {
            return;
        }
        let mut state = self.editor_state.lock().unwrap();
        if self.has_capture() {
            let event = self.capture.swap(0, Ordering::AcqRel);
            self.commit_capture(&mut state, event);
        }
    }

    fn commit_capture(&self, state: &mut MidiLearnState, event: u32) {
        if event & CAPTURED == 0 {
            return;
        }
        let Some(param_key) = state.pending_param_key.take() else {
            return;
        };
        state.version = state.version.wrapping_add(1);
        self.store_binding(MidiLearnBinding {
            param_key,
            channel: ((event >> 8) & 255) as i32,
            cc: (event & 255) as i32,
        });
    }

    fn persist(&self) {
        let bindings = self.bindings.snapshot.load_full().as_ref().clone();
        if let Err(error) = crate::global_settings::save_midi_learn_bindings(bindings) {
            append_log_warn(&format!(
                "failed to persist global midi learn bindings: {}",
                error
            ));
        }
    }

    #[cfg(test)]
    pub fn replace_bindings_for_test(&self, bindings: Vec<MidiLearnBinding>) {
        let _ = self.bindings.mutate(|current| *current = bindings);
    }
}

#[cfg(test)]
pub(crate) fn reset_global_midi_bindings() {
    *GLOBAL_MIDI_BINDINGS.write().unwrap() = None;
}
