# Cross-adapter behavior contract

Both native adapters are permanent (see [release-matrix.md](release-matrix.md)):

- **Desktop Truce** (`packages/cosmo-pd101-plugin/src/plugin.rs`, `audio_runtime.rs`, `ipc/`) owns macOS AUv2, macOS AUv3, macOS standalone, Windows VST3/CLAP, and Linux VST3/CLAP.
- **Dedicated iPad AUv3** (`packages/cosmo-pd101-plugin/src/ffi.rs`, `ffi/`, and `packages/cosmo-pd101-plugin-auv3/CosmoPD101Host/`) owns the iPad AUv3 extension and iPad standalone app.

This document records where each behavior lives, which intentional platform differences are permitted, and which CI suites enforce the contract.

## Behavior ownership

| Behavior | Focused issue | Shared Rust engine (`cosmo-synth-engine`) | Desktop Truce (`plugin.rs` / `audio_runtime.rs` / `ipc/`) | Dedicated iPad AUv3 (`ffi/` + Swift host) | Shared React UI (`cosmo-pd101` + `webview/`) |
| --- | --- | --- | --- | --- | --- |
| Sample-accurate notes & automation | [#412](https://github.com/fpbrault/cosmo-pd/issues/412) | Sub-block sample rendering & parameter application | Splits `EventList` by `sample_offset` in `PluginLogic::process` | `ffi/timeline.rs` splits blocks at host event offsets; Swift translates `AURenderEvent` | Sends live UI edits and keyboard events over IPC |
| Host tempo, loop jumps & transport stop | [#413](https://github.com/fpbrault/cosmo-pd/issues/413) | `apply_transport_state` overrides synced LFO/FX tempo without mutating saved `tempo_bpm`; releases held notes on stop | Reads `TransportInfo` once per block before events | Swift reads musical context & transport once per block and calls `cosmo_pd101_ffi_transport` ([auv3-host-timing.md](auv3-host-timing.md)) | Displays transport/tempo state without overriding host sync |
| MIDI learn & CC timing | [#414](https://github.com/fpbrault/cosmo-pd/issues/414) | Shared `apply_midi_mapping_binding` transfer curves | Lock-free RT capture in `midi_learn.rs`; worker persists global settings | Lock-free atomic slots & prebuilt curves in `ffi/midi_learn.rs`; Swift syncs AUv3 session bindings | Arms/cancels learn targets and renders binding list |
| Performance macros (sustain, mod wheel, pitch bend, aftertouch) | [#415](https://github.com/fpbrault/cosmo-pd/issues/415) | Processes `CosmoInputEvent` macros in sample order | Converts Truce MIDI 1/2 events to `CosmoInputEvent` | `cosmo_pd101_ffi_timed_midi` and standalone setters forward `CosmoInputEvent` | Virtual keyboard / mod / pitch controls |
| Host automation & editor feedback | [#416](https://github.com/fpbrault/cosmo-pd/issues/416) | Applies render parameter updates to private patch | Updates `ParamSnapshots`, `synth_params_version`, and `ui_param_change_queue` | Updates `ParamSnapshots` & `cosmo_pd101_ffi_params_revision`; Swift pushes diffs to WebView | Consumes pushed params or polls `getPendingParamChanges` based on `__czBridgeCapabilities` |
| Session restoration across editor & project reloads | [#417](https://github.com/fpbrault/cosmo-pd/issues/417), [#427](https://github.com/fpbrault/cosmo-pd/issues/427) | `SynthParams` serialization & schema migration | `PluginLogic::save_state` / `load_state` (params + preset session + editor state) | Swift `fullState` / `fullStateForDocument` + `savedStateJson` + `cosmo_pd101_ffi_set_params_json_raw` | Rehydrates UI state from `getParams` / `getPresetSession` / `getEditorState` |
| Parameter defaults & automation labels | [#424](https://github.com/fpbrault/cosmo-pd/issues/424) | `SynthParams::default()` | `DAW_PARAM_IDS` & `CzPluginParams` metadata | `ffi/automation.generated.rs` & `ffi/parameter_contract.rs` expose the same table to `AUParameterTree` | Renders controls and labels from shared definitions |
| Preset library storage | [#418](https://github.com/fpbrault/cosmo-pd/issues/418) | Embedded factory presets & patch decoding | `preset_library.rs` SQLite in desktop data directory | `ffi/library.rs` SQLite in iOS App Group (`group.dev.purraudio.cosmo-pd101`) | Shared preset browser via window bridge |

## Intentional platform differences

- **Parameter ramps:** AUv3 hosts deliver `AUParameterEvent` ramps with a frame duration, which `ffi/timeline.rs` interpolates per sample. Desktop VST3/CLAP/AUv2 hosts deliver discrete `EventBody::ParamChange` steps through Truce. Both adapters converge on the same target parameter value and editor feedback snapshot.
- **Disabled AUv3 window bridge methods:** `auv3Bridge.ts` explicitly sets `__czGetPendingParamChanges: false`, `__czGetPresetName: false`, and `__czSetPresetName: false` in `window.__czBridgeCapabilities` and removes those methods from `window`. AUv3 pushes parameter updates directly and uses `getPresetSession` / `setPresetSession` instead of legacy preset-name getters/setters. Any unknown IPC method sent to `AudioUnitViewController.swift` returns an explicit `"unknown method"` error instead of silently claiming success.
- **Update notifications:** `checkForPluginUpdate` skips GitHub Releases checks when `window.__czHostPlatform === "ios"` because iPad builds update through the App Store.

## CI enforcement

- **Rust cross-adapter parity (`cargo test --workspace`):** `packages/cosmo-pd101-plugin/src/adapter_contract_tests.rs` runs common host inputs (timed notes, step automation + AUv3 ramp, tempo changes, loop returns, transport stop, MIDI learn + timed CC, performance macros, parameter defaults/revisions, and session recall) through both `CzPlugin` and `CosmoPd101FfiEngine` and asserts matching audio and state.
- **Bridge & capability audit (`bun --filter @cosmo/cosmo-pd101-plugin-auv3 test`):** `packages/cosmo-pd101-plugin-auv3/tests/auv3BridgeContract.test.ts` asserts every enabled window bridge method is implemented in `AudioUnitViewController.swift`, disabled capabilities stay explicit, unknown methods error explicitly, and UI consumers gate on `__czBridgeCapabilities`.
- **Swift native render harness (macOS):** `bash packages/cosmo-pd101-plugin-auv3/tests/NativeRender/run.sh` exercises the live Swift AUv3 render block and simulated host callbacks.
