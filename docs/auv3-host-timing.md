# AUv3 host timing

The AU reads musical context and transport once at the start of each render block. The editor reads the last completed snapshot, so closing it does not interrupt synchronization.

- A positive, finite host BPM overrides the patch tempo for synced modulation and effects. Saving the patch preserves its manual BPM. If musical context is absent, fails or gives an invalid tempo, the next block uses that manual BPM.
- While the transport is moving, synchronized LFOs and random modulation use the host beat position, including after a seek or loop return. Without a new beat position the engine advances from its last position. Synced effects follow tempo and keep their running state across jumps.
- A transition from moving to stopped releases held notes. A host providing only musical context supplies tempo without forcing playback. Missing transport data reports stopped with recording and cycling off. Missing position fields report zero and the meter defaults to 4/4.
- The AU applies scheduled events in host order at their sample offsets. A ramp starts at the current value and reaches its target after the requested frame count, continuing across buffers. A later step or ramp on the same parameter replaces it.

## Verification

On macOS, run `bash packages/cosmo-pd101-plugin-auv3/tests/NativeRender/run.sh` from the repository root. This builds the Rust library and drives the Swift AU directly, including its offline render path and simulated host callbacks.

For a release check in Logic Pro on iPad, play a short MIDI phrase with a volume ramp, a quarter-note synced LFO and synced tremolo. Change tempo from 60 to 150 BPM. Check the pulse against the metronome, loop a bar, seek to another bar and stop during a sustained note. Compare a bounce against live playback. In the standalone app, check that the same sound follows the patch tempo.
