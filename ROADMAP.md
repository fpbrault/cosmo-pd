# Cosmo PD: Feature Roadmap

Status snapshot for the `0.15.2` codebase, reviewed on 2026-12-28.

> **Important distinction:** This file tracks **source implementation status** only. A checkmark (`✅`) means the feature exists in source — it does **not** mean every platform or host combination has passed native acceptance. Release support, minimum OS/host versions, and verification gates are tracked separately in [docs/release-matrix.md](docs/release-matrix.md) and [docs/release-checklist.md](docs/release-checklist.md).

## Status Key

| Symbol | Meaning |
| --- | --- |
| ✅ | Implemented in source |
| 🚧 | In progress |
| 🔵 | Planned |

---

## Synth Engine (`packages/cosmo-synth-engine`)

| Feature | Implementation |
| --- | --- |
| Core Phase Distortion engine | ✅ |
| CZ envelope (ADSR + 8-stage MSEG) | ✅ |
| Polyphonic voice management (1–16 voices; default 8) | ✅ |
| Window functions for all algorithms & selectable carrier wave | ✅ |
| Per-FX module presets | ✅ |
| Additional synthesis algorithms (incl. subtractive) | 🔵 |
| Alternative ADSR envelope shapes | 🔵 |
| Additional mod sources (functions, etc.) | 🔵 |
| Ring mod matching CZ-101 hardware behaviour | 🔵 |

---

## Synth UI Library (`packages/cosmo-pd101`)

| Feature | Implementation |
| --- | --- |
| Simple workspace (default) and Advanced editor | ✅ |
| Compact Sound, Envelope, Effects, and Mod Matrix sections | ✅ |
| Interactive envelope editors, reusable envelope presets, and copying | ✅ |
| Multi-file JSON and CZ-101 SysEx import/decoding | ✅ |
| Visual waveform scope and live LFO / Random / Mod envelope displays | ✅ |
| Responsive layouts (desktop and iPad viewport sizes) | ✅ |
| Offline License & Third-Party Notices in About modal | ✅ |
| CZ Direct Control Mode / hardware-limited CZ-101 mode | 🔵 |

---

## Desktop Plugin (`packages/cosmo-pd101-plugin`, Truce)

| Feature | Implementation | Release Verification |
| --- | --- | --- |
| macOS AUv2, AUv3 (`AU3 + Standalone`), VST3, CLAP, Standalone | ✅ | Automated CI + signed installer validation; native DAW acceptance tracked per release in [docs/release-checklist.md](docs/release-checklist.md) |
| Windows VST3, CLAP | ✅ | Automated CI + installer validation; native DAW acceptance tracked per release |
| Linux VST3, CLAP + editor helper | ✅ | Automated CI + archive validation; native DAW acceptance tracked per release |
| Sample-accurate MIDI, host automation, transport sync, MIDI Learn | ✅ | Covered by Rust & cross-adapter parity tests |
| DAW preset list integration ([Issue #51](https://github.com/fpbrault/cosmo-pd/issues/51)) | 🔵 | Not yet implemented |

---

## Dedicated iPad App & AUv3 (`packages/cosmo-pd101-plugin-auv3`, Swift/Xcode + Rust FFI)

| Feature | Implementation | Release Verification |
| --- | --- | --- |
| iPadOS 18.6+ standalone app & embedded AUv3 (`dev.purraudio.cosmo-pd101.ios` / `.auv3`) | ✅ | Signed `.ipa` archive, `verify-ios-ipa.mjs`, Privacy Manifests, and TestFlight upload in `.github/workflows/ios-release.yml` |
| Shared App Group SQLite preset library (`group.dev.purraudio.cosmo-pd101`) | ✅ | Covered by Rust & Swift tests; device acceptance tracked per release |
| MIDI 1.0 & MIDI 2.0 UMP input, host automation, transport sync, MIDI Learn | ✅ | Covered by `NativeRender` (`-Onone` and `-O`) and Swift tests; verified on physical iPad in Standalone + Logic Pro |

---

## Follow-up Work

| Work | Reference |
| --- | --- |
| Consistent DCW amount terminology | [PR #352](https://github.com/fpbrault/cosmo-pd/pull/352) |
| DAW preset integration | [Issue #51](https://github.com/fpbrault/cosmo-pd/issues/51) |
| Complete CZ SysEx compatibility | [Issue #52](https://github.com/fpbrault/cosmo-pd/issues/52) |
| Hardware-limited CZ-101 mode | [Issue #53](https://github.com/fpbrault/cosmo-pd/issues/53) |
| Live CZ hardware editing | [Issue #55](https://github.com/fpbrault/cosmo-pd/issues/55) |
| Alternate envelopes | [Issue #56](https://github.com/fpbrault/cosmo-pd/issues/56) |
| VZ / iPD synthesis | Design notes under `plans/`; prerequisite engine abstractions not yet implemented |
