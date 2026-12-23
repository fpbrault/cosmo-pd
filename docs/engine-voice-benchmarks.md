# Interpreting engine CPU measurements

The PR check compares each branch with its immediate base. The revisions and raw reports are in the engine-benchmark artifact, including when the timing gate fails.

- **Total Δ** is the median paired change in nanoseconds per output sample. Positive means slower. The range shows the minimum and maximum observed changes across three pairs. It is not a confidence interval.
- **RT CPU** is elapsed render time divided by audio duration. A change from 3% to 4% consumes one additional percentage point of the real-time budget, a relative increase of 33%. This includes scheduling noise and checksum accumulation. A DAW also has host and plugin overhead.
- **Voices** estimates average work. At each block start, count non-silent slots, including releases, then weight by the number of frames. A voice ending halfway through a block counts for that whole block. Extra live crossfades contribute their remaining frames up to the block length. A fade from a stored sample contributes no extra oscillator. The releasing column is a subset of the regular slots.
- **Per voice Δ** divides total cost by estimated voice-frames. It includes shared effects, modulation, idle slots and mixing. Spreading fixed costs over more voices can drive it down. Use held controls to check for actual changes at constant load.
- **Checksum Δ** compares sums of absolute output samples. Different release lengths or crossfades can change it. It cannot detect a click reliably. Use the audio regression tests separately.

## Workloads

The suffix is the starting key count. All cases use an eight-voice limit. The original 33 cases retain their MIDI and parameter sequences. Compare opt-render-vectorization and opt-all-combined-v2 against their held counterparts at the same starting count. The held versions use the same patch without further note events.

Soft Brass includes held chords, one repeated key with alternating note-off and note-on, and a full eight-note chord followed by bursts of one, four or eight replacements. Events occur every 19 blocks at 48 kHz and 128 frames (about 51 ms). The burst p95 measures the first complete block including the note events and voice sampling during the trace pass. It can reveal spikes hidden in the passage average. The deadline is 2,667 µs at these settings.

## Reproduce

Build the release binary for both revisions before measuring. Run each command in its own checkout and save separate files.

```sh
cargo build --release -p cosmo-synth-engine --bin render-bench
target/release/render-bench --all --json --seconds 1.5 --iterations 3 --warmup 1 > report.json
```

Run base then PR, PR then base, and base then PR. Pass the files in base/PR order for each pair.

```sh
bun run scripts/perf-engine-compare.mjs base-1.json pr-1.json base-2.json pr-2.json base-3.json pr-3.json --markdown-out comparison.md --fail-on-regressions
```

The 5% gate still applies to total median time, real-time budget use and time per output sample. Voice counts, normalized costs, p95 bursts and checksums are diagnostic. A single pair also works for local checks. For longer investigations change the duration and iteration caps on both sides equally, using a single scenario to bypass the matrix caps.

```sh
target/release/render-bench --scenario brass-repeat --voices 1 --seconds 10 --iterations 7 --json
target/release/render-bench --scenario brass-steal-4 --voices 8 --seconds 10 --iterations 7 --json
```
