# Cosmo PD-101 iPad App & AUv3

Dedicated iPadOS standalone app (`dev.purraudio.cosmo-pd101.ios`) and embedded AUv3 extension (`dev.purraudio.cosmo-pd101.ios.auv3`) wrapping the Rust `cosmo-pd101-plugin` DSP FFI.

> **Product ownership:** This package ships **only on iPadOS** (via TestFlight / Apple App Store). **macOS desktop AUv3** ships inside the Truce installer built from `packages/cosmo-pd101-plugin` (see [docs/release-matrix.md](../../docs/release-matrix.md)). The local macOS commands below (`build:plugin:auv3`, `bundle:plugin:auv3`, `install:plugin:auv3`) are for developer verification on Mac only and are not shipped to macOS users.

The canonical iPad AUv3 build targets are in the Xcode project at
`CosmoPD101Host/CosmoPD101Host.xcodeproj`.

## Swift Source Layout

The canonical AUv3 extension source tree lives in:

`CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension`

Reusable Swift support code that can be unit-tested independently lives in:

`Sources/CosmoPd101AUv3Support`

The support module is imported by the AUv3 extension target via Swift Package
Manager integration in the Xcode project. Do not duplicate support files between
the Xcode source tree and the Swift package source tree.

CLI commands stage shared assets and invoke Xcode so Bun and Xcode build the same app/extension outputs.

## Build Assets

From the repository root:

```sh
bun run build:plugin:auv3
```

This builds the shared webview, copies the UI bundle into Swift resources, and stages the macOS Rust library/header in `Artifacts/`.

To create a local AUv3 containing app bundle:

```sh
bun run bundle:plugin:auv3
```

This command uses `xcodebuild` against `CosmoPD101Host.xcodeproj` and writes the staged app to `packages/cosmo-pd101-plugin-auv3/Build/Cosmo PD-101.app`.

To install and register the AUv3 for local testing:

```sh
bun run install:plugin:auv3
```

This installs a containing app at `~/Applications/Cosmo PD-101.app` and registers the embedded `.appex` with `pluginkit`.

The AUv3 uses subtype `Cpd3` so it can coexist with the existing AUv2 component, which uses subtype `Copd`.

The AUv3 bridge throttles analyzer/scope polling to keep host UI threads responsive while testing in DAWs.

Then validate the registered Audio Unit:

```sh
auval -v aumu Cpd3 PurA
```

## iPad / iOS Simulator Assets

Build the shared webview plus Rust static libraries for iPad device and Apple Silicon iOS Simulator, then package them as an XCFramework:

```sh
bun run build:plugin:auv3:ios
```

This stages:

- `CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension/UI` — bundled React plugin UI consumed by the extension target.
- `Artifacts/libcosmo_pd101_plugin.a` and `Artifacts/cosmo_pd101_ffi.h` for the macOS containing app flow.
- `Artifacts/CosmoPd101Plugin.xcframework` — Rust DSP FFI library for `aarch64-apple-ios` and `aarch64-apple-ios-sim`.
- `Artifacts/cosmo_pd101_ffi.h` — C ABI header for bridge-header workflows.

To run on iPad or iPad Simulator from Xcode, open `CosmoPD101Host.xcodeproj`, ensure the extension target links `Artifacts/CosmoPd101Plugin.xcframework`, then build/run the containing app and extension schemes.

## Xcode Target Wiring

The extension target should:

- Use the Xcode target plist and source tree under `CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension`.
- Link `Artifacts/libcosmo_pd101_plugin.a` for macOS or `Artifacts/CosmoPd101Plugin.xcframework` for iOS/iPadOS.
- Add `Artifacts/` to header search paths for `cosmo_pd101_ffi.h` if a C bridge is preferred.
- Copy `CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension/UI` into the extension bundle resources.

## Host automation

Desktop and AUv3 share Truce parameter names, ranges and engine defaults.
The published AU addresses and desktop IDs are paired by engine key in
`cosmo-pd101-plugin/src/ffi/parameter_contract.rs`. Keep existing pairs stable
when adding controls. Apple units and ramp flags follow the AU adapter.

After editing the Truce definitions, regenerate the checked-in Swift and Rust
tables from the repository root with
`COSMO_UPDATE_AUTOMATION=1 cargo test -p cosmo-pd101-plugin --lib auv3_parameter_metadata`.
Normal plugin tests check the tables without updating them. On macOS, run `bash packages/cosmo-pd101-plugin-auv3/tests/NativeRender/run.sh` to exercise the real parameter tree, C ABI FFI bridge, and render events under both `-Onone` (Debug) and `-O` (Release).

For signed device archives and TestFlight uploads, run the manual `.github/workflows/ios-release.yml` workflow (see [docs/release-automation.md](../../docs/release-automation.md)). Simulator builds verify compilation only and do not establish physical iPad acceptance.

## Release versions

Run release commands from the repository root. A workspace bump updates the
Xcode marketing version to the numeric part of the release (for example,
`0.15.0-rc.1` becomes `0.15.0`) and advances one shared Apple build number.
All targets and configurations use the same number. The counter starts at 2
for the 0.14.1 alignment and stops at 9999. Check the latest uploaded number
before the first upload and reconcile any builds made outside Git.

For each additional upload of the same version, start from the latest
committed candidate, run `node scripts/bump-version.mjs --ios-build-only`,
and commit the Xcode project before archiving. Serialize candidate commits
to avoid reusing a number across branches. Local rebuilds keep their number.
Exact desktop releases tag existing source and do not reserve Apple builds.

Before exporting an iOS archive, check the built app and embedded extension
against the checkout used to archive it. Stop on a nonzero exit.

```sh
node scripts/verify-apple-app.mjs "$ARCHIVE_PATH"/Products/Applications/*.app
```

The macOS bundle command runs this check before copying the app to Build.
For desktop downloads, the GitHub release asset `SHA256SUMS-<commit>`
identifies the source revision and lists the SHA-256 digest of each installer. Compare the downloaded file
with the corresponding entry using `shasum -a 256 <installer>`.

## Session and preset ownership

- A project keeps the complete sound in `CzParamsJson`. The audio unit also
  stores preset identity, display name, dirty state, editor settings and MIDI
  bindings in `CosmoSessionV1` as property-list-safe JSON data. Older documents
  restore their sound with empty session details. No restore reads a preset
  from disk, even when the original entry was renamed or deleted.
- The audio unit owns this session across editor lifetimes. MIDI learn mode,
  the pending target, focus, popovers and telemetry subscriptions are temporary.
  Voice limit and standalone audio/MIDI settings stay in their existing user defaults.
- The iOS app and hosted AUv3 use the App Group's `preset_library.sqlite3`.
  Library work runs on a serial worker with a cross-process file lock. A Darwin
  notification asks open editors to refresh after a committed change. Missing
  App Group access fails the request instead of creating a private database.
- Each old webview store is read before its first library request. Presets,
  favorites, FX presets and import markers commit in one SQLite transaction.
  An interrupted import can retry. Previously imported IDs stay marked after
  deletion. IndexedDB remains intact for recovery. Launch each context that
  held old presets to make its records available in the shared library.
- macOS AUv3 retains its existing storage. There is no device synchronization.

For device validation, save a new sound in the app, close it, and open two
hosted instances. Load it in one and rename it in the other. Check that both
lists refresh. Edit the sound and editor settings, save the DAW project,
delete the library entry and reopen the project. Compare the sound, preset
label, dirty state, MIDI assignments and editor settings before and after.
