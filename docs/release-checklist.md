# Release Candidate Checklist

Use this checklist for every desktop or iPad release candidate. Copy it into the release tracking issue or PR and fill in **every evidence field**.

> **Hard rule — no evidence substitution:**
> - Browser/Vitest/Playwright mock-host tests **cannot** satisfy Tier 3 (Real Desktop Host) or Tier 4 (Physical iPad) items.
> - iOS Simulator builds **cannot** satisfy Tier 4 (Physical iPad) items.
> - Local Debug (`-Onone`) builds **cannot** substitute for testing the exact signed Release installer or TestFlight/App Store `.ipa`.
> - Leave any untested row unchecked and mark it **Unqualified** in the release notes.

---

## Candidate Metadata

- **Version**: `vX.Y.Z` (iPad build: `N`)
- **Source revision (full SHA)**: `<commit-sha>`
- **Desktop release run URL**: `<github-actions-url>`
- **iOS release run URL**: `<github-actions-url>`
- **Artifact SHA-256 checksums**:
  - macOS `.pkg`: `<sha256>`
  - Windows installer: `<sha256>`
  - Linux `.tar.gz`: `<sha256>`
  - iPad `.ipa`: `<sha256>`

---

## Tier 1 — Source & Automated CI Evidence

- [ ] `bun run lint` (Biome, `cargo fmt --check`, `cargo clippy --all-targets`) passed on `<commit-sha>`
- [ ] `bun run test` (script tests, workspace Vitest, AUv3 bridge contract, Swift tests, `cargo test --workspace`) passed
- [ ] `node scripts/generate-third-party-notices.mjs --check` passed
- [ ] `bash packages/cosmo-pd101-plugin-auv3/tests/NativeRender/run.sh` passed in both `-Onone` and `-O`
- [ ] Webview Playwright E2E suite passed

---

## Tier 2 — Exact Signed Artifact & Installer Validation

- [ ] Desktop clean-runner validation passed in `.github/workflows/release.yml` (macOS AUv2/AUv3/VST3/CLAP + notarization + `auval`, Windows VST3/CLAP, Linux VST3/CLAP)
- [ ] Toolchain manifests (`toolchain-*.txt`) and `SHA256SUMS-<commit>` published with the release
- [ ] Signed iOS `.ipa` passed `scripts/verify-ios-ipa.mjs` (bundle IDs, App Group, Privacy Manifests, flattened editor assets, non-adhoc signing, team ID)
- [ ] App Store Connect / TestFlight upload completed with zero ITMS privacy or entitlement warnings

---

## Tier 3 — Real Desktop Host Acceptance (Exact Release Installers)

Record **OS version, CPU arch, DAW name + exact version, format, sample rate, and buffer size** for each checked item.

- [ ] **macOS clean install & format discovery** (`macOS ___, arch ___, Logic Pro ___ / REAPER ___ / Bitwig ___`):
  - AUv2, Truce AUv3 (`AU3 + Standalone`), VST3, CLAP, and Standalone all load and produce sound
  - AUv2 (`Copd`) and AUv3 (`Cpd3`) coexist without collision
- [ ] **Windows clean install & format discovery** (`Windows 11 ___, arch ___, REAPER ___ / Bitwig ___`):
  - VST3 and CLAP load, render WebView2 UI, and produce sound
- [ ] **Linux clean install & format discovery** (`Ubuntu 24.04, X11/XWayland, REAPER ___ / Bitwig ___`):
  - VST3 and CLAP load with editor helper and produce sound
- [ ] **Audio engine matrix** (desktop):
  - Verified at **44.1 kHz**, **48 kHz**, and **96 kHz** with small/variable buffer sizes (e.g., 64, 128, 512 samples) without clicks/dropouts
- [ ] **Session lifecycle & compatibility** (desktop):
  - Multiple simultaneous instances play independently
  - Parameter automation, tempo sync, offline bounce/export, save, quit, and reopen recall exact patch & automation
  - In-place upgrade over previous release opens an existing project and preserves user presets
  - Real file import/export (JSON / `.syx`) works via native file dialogs
  - About dialog displays Commercial License and Third-Party Notices offline

---

## Tier 4 — Physical iPad Acceptance (Exact Signed Release / TestFlight Build)

Record **iPad model, iPadOS version, TestFlight build number, and Logic Pro for iPad version**.

- **Device**: `iPad ___, iPadOS ___, Build ___ (___), Logic Pro for iPad ___`
- [ ] **Standalone app**: launches cleanly (no black screen), WebUI keyboard and external MIDI produce sound, presets save/recall across force-quit & relaunch
- [ ] **Logic Pro for iPad (AUv3)**: loads without black screen, external MIDI and piano roll produce sound in Release (`-O`), parameter automation and tempo sync work
- [ ] **Multi-instance & shared library**: preset saved in Standalone appears in AUv3 (and vice versa) via App Group `group.dev.purraudio.cosmo-pd101`; two hosted AUv3 instances stay independent
- [ ] **Sample rates & buffers**: verified at 44.1 / 48 kHz and small buffer sizes (e.g., 64 / 128 samples)
- [ ] **iPadOS lifecycle & layout**:
  - Portrait/landscape rotation and Split View / Slide Over keep controls usable
  - Backgrounding/resuming app, screen lock, and audio route changes (speakers ↔ headphones/interface) recover cleanly without stuck notes or silence
  - Editor close/reopen during playback and WebContent recovery restore current sound and UI state
- [ ] **Offline notices**: About dialog displays App Store Terms notice and Third-Party Notices offline
