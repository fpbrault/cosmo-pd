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
| Linux CI | The Rust Tests job runs both native debug suites, including the negative control. Host automation and MIDI factory program changes are required. |

Run the default checks with `cargo test -p cosmo-synth-engine` and
`cargo test -p cosmo-pd101-plugin -- --test-threads=1`. Both of these
commands run a native harness directly. DAW wrappers, hosted audio timing and
WASM are outside the allocation coverage of these tests.

## Desktop callback coverage

The desktop tests cover a scheduled volume change and 256 automation points
between note-on and note-off in a 64-sample block on a fresh audio thread.
They check the final UI value, saved state and note release. The program change test
switches twice within one block, checks that the second switch cuts the
old note and verifies the saved name, ID and automation. A separate guard
copies every factory patch and compares it with the control path.
The editor test sends a real LoadPreset request, then a burst of SetParams
edits before another block. The callback swaps in the latest prepared patch
and sends old storage back for reclamation on the editor thread. Only a
preset selection cuts held notes. The test also checks scheduled automation
and a subsequent MIDI program switch. The guard covers desktop processing,
excluding IPC parsing, host state restoration and editor-side allocation.

## Blocking and file access

The allocation guard has no visibility into mutex waits or filesystem calls.
The separate `midi_learn_defers_settings_until_worker_runs` test
sends a CC with MIDI Learn armed and reads the temporary settings file
before and after running the host worker. Only the worker should change the file.
This behavioral test runs in debug and release. The audio callback records
the first CC in an atomic slot. The host worker consumes it, with a fallback
when the editor reads or changes the learning state before the worker runs.

## Effect reset measurement

A local macOS release probe ran 201 hard resets after warm-up with the
default patch. The probe counted requested allocator bytes and timed each
reset with Rust's monotonic clock. These numbers describe one engine in a
standalone process. They do not measure device memory pressure or host audio
deadlines.

| Sample rate | FX chain heap requests at construction | Previous median reset | Reused median reset |
| --- | ---: | ---: | ---: |
| 44.1 kHz | 5,616,504 B | 26.54 µs | 1.96 µs |
| 48 kHz | 6,112,416 B | 27.75 µs | 1.75 µs |
| 96 kHz | 12,218,400 B | 38.25 µs | 1.79 µs |

Construction still makes 168 allocations. Reset went from 168 to zero at
all three rates. The AU no longer queues a second chain for preset cuts.
Delay lines track how many samples have been written since the last reset,
so old audio is inaudible without filling the buffers with zeros.
