# Real-time audio testing

The native Rust engine and plugin unit-test binaries install the
`assert_no_alloc` allocator in builds with debug assertions. The allocator
rejects heap allocation and deallocation on the guarded thread. The plugin
suite runs a negative control in a child process and requires an allocator
failure from a deliberate 4096-byte allocation.

| Build | Checks |
| --- | --- |
| Native debug | The engine renders a timed MIDI block under the guard. The plugin runs its full processing callback with note-on and note-off events and publishes telemetry under the guard. The negative control runs by default. |
| Native release (`cargo test --release`) | The allocation tests and checking allocator are compiled out with the standard release profile. Behavioral tests still run. |
| Linux CI | The Rust Tests job runs both native debug suites, including the negative control. Host automation is required. Factory program changes run separately as a diagnostic. |

Run the default checks with `cargo test -p cosmo-synth-engine` and
`cargo test -p cosmo-pd101-plugin -- --test-threads=1`. Both of these
commands run a native harness directly. DAW wrappers, hosted audio timing and
WASM are outside the allocation coverage of these tests.

## Known callback allocations

The desktop tests cover a scheduled volume change and 256 automation points
between note-on and note-off in a 64-sample block on a fresh audio thread.
They check the final UI value, saved state and note release. Factory program
changes still allocate and remain a separate diagnostic under [#410](https://github.com/fpbrault/cosmo-pd/issues/410).

```sh
cargo test -p cosmo-pd101-plugin --lib program_change_does_not_allocate -- --ignored --nocapture
```

## Blocking and file access

The allocation guard has no visibility into mutex waits or filesystem calls.
The separate `midi_learn_currently_writes_settings_from_the_callback` test
sends a CC with MIDI Learn armed and reads the temporary settings file
immediately after the callback returns to confirm the synchronous write.
This behavioral test runs in debug and release. Code inspection also finds
that `MidiLearnService::capture_pending_binding` takes the editor state mutex
and that binding updates take the bindings mutex. Issue #410 tracks removing
those callback dependencies and verifying their absence.
