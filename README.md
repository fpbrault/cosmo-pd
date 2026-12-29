# cosmo-pd

A monorepo for Casio CZ-101 phase distortion synthesis — including a preset manager web/desktop app, an in-browser phase distortion synthesizer, and a VST3/CLAP/AUv2/AUv3 plugin.

Pre-built binaries can be obtained from the [Purr Audio store](https://store.purraudio.dev).
Live Web version of the synth can be found here: [Cosmo PD-101](https://cosmo.purraudio.dev).

## Overview

This is a **Bun monorepo** containing:

| Package | Description |
|---------|-------------|
| `packages/cosmo-synth-engine` | Rust WebAssembly phase distortion synth engine |
| `packages/cosmo-pd101` | Reusable library: synth-specific React components, hooks, preset utilities, and SysEx utilities consumed by the plugin webview |
| `packages/cosmo-pd101-plugin` | VST3/CLAP/AUv2/AUv3 plugins with a thin React/Vite WebView shell |
| `packages/cosmo-pd101-plugin-auv3` | Dedicated iPad standalone app and AUv3 extension (Swift and Rust FFI) |
| `packages/cosmo-pd101-docs` | Manual for Cosmo PD-101 |

## Setup

### Prerequisites

- [Bun](https://bun.sh/)
- [Rust](https://www.rust-lang.org/tools/install) 1.95 or newer
- [wasm-pack](https://rustwasm.github.io/wasm-pack/) (auto-installed via `postinstall`)

### Installation

```bash
bun install
```

For native plugin builds, install the same Truce CLI revision as the workspace so local builds and CI use the same macOS bundle identifiers.

```bash
cargo install --force --locked --git https://github.com/fpbrault/truce.git --rev ba37092bf5f12c0585c3db37ed232b4ca4f7536c cargo-truce
```

## Commands

### Development

```bash
# Use bun run dev for relevant packages
```

### Build

```bash
bun run build            # Full build: plugin + desktop
bun run build:plugin     # Build desktop plugins for the current architecture
```

Run `bun run package:plugin:macos` to build the macOS installer for Gumroad. Choose **AU3 + Standalone** in the installer and keep `Cosmo PD-101.app` installed. It contains the Truce desktop AUv3 extension. The installer excludes the dedicated iPad build. Both implementations are maintained. See the [release matrix](docs/release-matrix.md) for deployment targets and host checks.

### Install

```bash
bun run plugin:install
```

### Testing

```bash
bun run test             # All tests across all packages (JS + Rust) — root-level
```

### Lint & Format

```bash
bun run lint             # Biome + cargo fmt/clippy check
bun run lint:fix         # Biome auto-fix + cargo fmt
```

## Architecture

### Synth Engine (`packages/cosmo-synth-engine`)

- Rust compiled to **WebAssembly** via wasm-pack.
- Phase distortion oscillators, CZ envelopes, polyphonic voice management.
- Bindings exported to TypeScript via Specta.

### Synth Library (`packages/cosmo-pd101`)

- Reusable React/TypeScript synth UI and domain library.
- `packages/cosmo-pd101/src/index.ts` exports synth-specific React components (`SynthRenderer`), hooks (`useAudioEngine`, `useSynthState`, etc.), SysEx decoder utilities, preset storage/conversion utilities, and shared types consumed by the plugin webview.

### Plugin (`packages/cosmo-pd101-plugin`)

- Built using [**truce**](https://truce.audio) framework: VST3, CLAP, AUv2 and desktop AUv3 from a single Rust codebase.
- Embeds the cosmo-synth-engine and a thin React/Vite WebView app via WebView IPC.
- The plugin `webview/` stays as a direct child of the Rust crate for plugin webview integration and imports reusable UI from `@cosmo/cosmo-pd101`.

## Development Tools

- **Bun**: Package manager and script runner.
- **Biome**: Linter and formatter (tabs, double quotes).
- **Vitest**: Unit and browser tests.
- **Playwright**: Browser test runner.

## Testing

Two Vitest projects: `unit` (Happy DOM) and `browser` (Playwright/Chromium).

- Unit test files: `*.{test,spec}.{ts,tsx}` (excluding `.browser.test.`)
- Browser test files: `*.browser.test.{ts,tsx}`

For detailed testing patterns, see [docs/component-testing.md](docs/component-testing.md).

## Licensing

Cosmo PD-101 is licensed by distribution channel (see [docs/distribution-and-licensing.md](docs/distribution-and-licensing.md)):

| Channel | License | Applies To |
|---------|---------|------------|
| GitHub (source) | **GPL-3.0-only** — see [`LICENSE`](LICENSE) | Source code, forks, and self-compiled builds |
| Gumroad & direct desktop installers | **Commercial EULA** — see [`LICENSE-COMMERCIAL`](LICENSE-COMMERCIAL) | Pre-compiled signed desktop installers |
| Apple App Store (iPadOS) | **Apple Standard EULA** ([terms](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/)) | Pre-compiled iPad AUv3 & standalone app |

**Source code** on GitHub is free to view, fork, and compile via `cargo build`.
**Pre-compiled desktop binaries** sold on Gumroad are distributed under
[`LICENSE-COMMERCIAL`](LICENSE-COMMERCIAL), which prohibits redistribution of
the installer files. **iPad App Store copies** are governed by Apple's Standard EULA.

Third-party dependency licenses are documented in
[`LICENSE-THIRD-PARTY`](LICENSE-THIRD-PARTY) and are also accessible offline inside the app's **About** dialog.

## SysEx Reference

CZ-101 patch format documentation: [docs/CZ101_SYSEX_FORMAT.md](docs/CZ101_SYSEX_FORMAT.md).
