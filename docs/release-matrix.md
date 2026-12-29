# Instrument release matrix

We maintain two permanent AUv3 implementations. The macOS extension ships inside the Truce standalone app. The dedicated iPad app embeds the Swift AUv3 extension. Keep both build paths and qualify updates independently.

## Products and qualification targets

| Platform and architecture | Products | Owner and build path | Primary test hosts |
| --- | --- | --- | --- |
| macOS 11+, Intel and Apple silicon | AUv2, VST3, CLAP, standalone | Desktop maintainers, Truce package | Logic Pro for AUv2, REAPER for VST3, Bitwig Studio for CLAP, direct launch |
| macOS 13+, Intel and Apple silicon | Desktop AUv3 | Desktop maintainers, same Truce installer, AU3 + Standalone component | Logic Pro |
| Windows 11, x64 and ARM64 | VST3, CLAP | Desktop maintainers, Truce installer with WebView2 | REAPER and Bitwig Studio on compatible architectures |
| Ubuntu 24.04 x86_64, X11 or XWayland | VST3, CLAP and editor helper | Desktop maintainers, Truce archive with GTK 3 and WebKitGTK 4.1 | REAPER and Bitwig Studio |
| iPadOS 18.6+, iPad only | iPad AUv3 and standalone | iPad maintainers, Swift/Xcode and Rust FFI | Logic Pro for iPad and direct launch |

These are qualification targets. Report support only for combinations that pass. For each candidate freeze the latest stable version of each listed host at test start and record the exact version. On the minimum OS use the last compatible stable host. Record unavailable combinations as unqualified. Test both the minimum and current OS. Exclude iPhone, Catalyst distribution, a second Mac build from the iPad project and standalone Windows or Linux apps.

The macOS build floor is 11.0. Both slices of the installed 0.15.0 standalone, AUv2, VST3 and CLAP binaries target 11.0. The embedded AUExt executable targets 13.0 on both architectures. Recheck each executable with `xcrun vtool -show-build` before advertising a lower minimum. The iPad project's Mac deployment setting does not define desktop support.

## Build and acceptance

- Desktop — build the editor and run `bun scripts/build-native-plugin.mjs package` from the repository root on each platform. The [release workflow](../.github/workflows/release.yml) packages [the desktop crate](../packages/cosmo-pd101-plugin) using [Truce](../truce.toml). Test the exact signed or packaged downloads per [#419](https://github.com/fpbrault/cosmo-pd/issues/419).
- iPad — build the device framework with `bun run build:plugin:auv3:ios`, then archive the CosmoPD101Host scheme in the [Xcode project](../packages/cosmo-pd101-plugin-auv3/CosmoPD101Host/CosmoPD101Host.xcodeproj). Install the signed candidate on a physical iPad. Include the [host timing checks](auv3-host-timing.md). Simulator CI covers compilation only.

The release maintainer records the revision, installer hash or iPad build number, hardware, OS, host version, format, results and evidence for each row. Keep failures and untested combinations visible.

1. On a clean system install the candidate. Discover each format separately, open the editor, play notes, change a preset and verify sound and controls. Close and reopen the editor during playback. Launch each standalone app independently and test MIDI input and preset recall after relaunch.
2. In each host automate a parameter, change tempo, save, quit and reload. Check patch, automation and timing. On Mac verify AUv2 and AUv3 coexist. On iPad repeat after backgrounding the app.
3. Upgrade a previous release in place. Open a copy of an existing project and user preset in the same format. Check sound, parameter values, automation lanes and preset access. Remove the product on the disposable test system and check host rescanning.

## Compatibility ownership

Desktop maintainers preserve Truce format IDs, including AUv2 Copd and AUv3 Cpd3 under PurA. iPad maintainers preserve the app bundle ID `dev.purraudio.cosmo-pd101.ios`, the extension bundle ID `dev.purraudio.cosmo-pd101.ios.auv3`, the App Group `group.dev.purraudio.cosmo-pd101`, component identity, shared preset storage and session restoration. The iPad extension uses the same `aumu`/`Cpd3`/`PurA` component as the desktop AUv3, so the iPad app must stay unavailable on Mac: keep `SUPPORTS_MAC_DESIGNED_FOR_IPHONE_IPAD = NO` and leave Mac availability disabled in App Store Connect. Shared runtime behavior, capability audits and intentional platform differences are tracked in [adapter-behavior-contract.md](adapter-behavior-contract.md). Each adapter owner preserves parameter addresses and reads prior state. Engine maintainers own shared patch decoding and schema upgrades. Before changing identifiers or serialized state, add previous-version fixtures and verify recall in the affected hosts against [#427](https://github.com/fpbrault/cosmo-pd/issues/427). Existing projects keep their original adapter. Cross-format project conversion is outside this support plan.
