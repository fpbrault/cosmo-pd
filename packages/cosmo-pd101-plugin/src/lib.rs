#![recursion_limit = "256"]

#[cfg(all(test, debug_assertions))]
#[global_allocator]
static TEST_ALLOCATOR: assert_no_alloc::AllocDisabler = assert_no_alloc::AllocDisabler;

pub mod audio_runtime;
pub mod diagnostics;
mod factory_program;
pub mod ffi;
pub mod global_settings;
pub mod gui;
pub mod ipc;
pub mod midi_learn;
pub mod params;
pub mod plugin;
pub mod preset_library;
pub mod preset_library_path;
pub mod preset_service;
pub mod runtime_state;
pub mod scope_analyzer;
pub mod session_state;

#[cfg(test)]
mod adapter_contract_tests;

pub use cosmo_synth_engine::params::SynthParams;
pub use diagnostics::{
    append_log, append_log_debug, append_log_error, append_log_warn, init_panic_hook,
    plugin_log_path,
};
pub use params::CzPluginParams;
pub use plugin::{CzPlugin, Plugin};
