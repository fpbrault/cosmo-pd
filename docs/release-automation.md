# Protected releases

Run **Release** from the default branch. A patch, minor or major bump builds the engine and opens a release PR. GitHub enforces the normal checks. The workflow waits up to 50 minutes for squash merge, verifies its ancestry and tree, and creates the release tag only after packaging and installer validation pass. Exact releases still target an existing commit without a bump.

## One-time setup

1. Install a dedicated GitHub App on this repository only. Grant Contents and Pull requests read/write. Leave the ruleset enabled with no App bypass. The App creates the PR so its checks can start.
2. Under Actions settings, set repository variable `RELEASE_APP_CLIENT_ID` and secret `RELEASE_APP_PRIVATE_KEY` (the full PEM). Keep auto-merge and squash merging enabled.
3. Merge the workflow changes before dispatching. Check the run summary for the release PR.

## Recovery

A timeout stops tagging but GitHub auto-merge may still be active. Disable auto-merge before abandoning a release. If checks fail, rerun them on the same commit. If main advances, close the stale PR and delete its release branch before starting a fresh bump. The workflow refuses to overwrite existing branches or tag a modified tree.

If the PR merged after timeout, verify the merged version and use an exact release with that merge SHA and version after confirming the tag is absent. Do not bump again.

## Gumroad

Only stable releases publish installers. The upload token needs product read and edit access. Keep the existing GUMROAD_ACCESS_TOKEN and GUMROAD_PRODUCT_ID secrets. Use shared content for all three platforms. Avoid editing the product during a release because Gumroad replaces entire collections.

The job recognizes versioned Cosmo macOS PKGs, Windows EXEs and Linux x86_64 tar.gz archives. It retains unrelated files by ID, updates the existing embed nodes and verifies all three links before deleting earlier installers. Missing links are added to the first page. A retry reuses files already attached for the version, so publish a new version for a changed binary.

Test against an unpublished product first. Use a separate test repository with the test product ID and test credentials, and verify all three links from the product preview. Run the offline suite with `node --test scripts/gumroad-installers.test.mjs`.

## Reproducing a desktop build

Use the candidate's `.bun-version`, frozen `bun.lock`, Rust 1.101.0 and the Truce revision in its workspace Cargo.toml. Release packaging uses the full revision for the CLI and cache. The WASM step uses wasm-pack 0.13.1 and Windows uses Inno Setup 6.7.1. Update these pins in a separate reviewed change. Release bumps edit only workspace versions in Cargo.lock and compare that expected file after building WASM. Locked Cargo metadata checks precede builds and a final diff rejects changes by nested Truce commands.

Compare the per-platform toolchain files alongside the installer checksums for two builds of the same revision. Compare source, Truce, compiler, Bun and both lockfile hashes first. Hosted SDKs, distro libraries and the signed WebView2 bootstrapper can change independently. Their versions or hashes are recorded for diagnosis. The dedicated iPad build records Xcode, SDK, Rust and Bun separately in its CI log.

## Installer validation

The validation matrix downloads each candidate from the current run, fingerprints it and installs it on a fresh hosted runner. Windows checks VST3 and CLAP and runs the uninstaller. Linux runs both validators under Xvfb. macOS also verifies the package signature, opens the standalone window, and checks AUv2 and desktop AUv3 separately. Leave GUI tests enabled. A validator failure stops the platform before it uploads its checksum record.

GitHub release creation and stable Gumroad uploads both require a successful matrix and compare all three downloads with those records. A prerelease retains the installers in Actions and publishes the checksum manifest on GitHub only. Reuse a version only when retrying the identical validated files. Gumroad can retain previously attached files by version.

To diagnose a validator change without publishing, run **Replay installer validation** against a successful Release run with all three artifacts still retained. The replay has read-only permissions. It cannot sign, tag or publish. Run `node --test scripts/release-validation.test.mjs` for a local failure injection and checksum tampering check.

A same-version reinstall tests the overwrite path. Before promoting a candidate, separately record an upgrade from the previous version and first editor interaction in each supported host. Confirm that removing the plug-ins and rescanning removes their entries. Record any failure even if a later run passes. The standalone window check cannot detect blank editor contents.

## iOS release candidate

The **iOS Release** workflow (`.github/workflows/ios-release.yml`) runs independently of desktop releases, GitHub Releases and Gumroad publishing. Dispatch it manually with a target `ref` (must resolve to a commit contained in `origin/main`) and optional `upload_to_testflight` flag (off by default).

### Prerequisites

Configure these GitHub Actions secrets before running:

- `ASC_KEY_ID`: App Store Connect API Key ID (Admin role, so Xcode cloud signing can manage the distribution certificate).
- `ASC_ISSUER_ID`: App Store Connect Issuer ID.
- `ASC_KEY_P8_BASE64`: Base64-encoded `.p8` private key.
- `TEAM_ID`: Apple Developer Team ID (`7KAQ48GU7S`).

The permanent App Store Connect identifiers must exist with App Group `group.dev.purraudio.cosmo-pd101` enabled on both `dev.purraudio.cosmo-pd101.ios` and `dev.purraudio.cosmo-pd101.ios.auv3`, plus Inter-App Audio enabled on `dev.purraudio.cosmo-pd101.ios` so the standalone app can host its embedded AUv3 extension via `AVAudioUnitComponentManager`. Keep "iPhone and iPad Apps on Apple Silicon Macs" disabled in App Store Connect so the iPad extension cannot collide with the desktop Truce AUv3 (`aumu`/`Cpd3`/`PurA`).

### Verification and handoff

The workflow fails before archiving if signing secrets are missing or malformed, if workspace and Xcode versions disagree, if Swift/bridge tests fail, or if the unsigned simulator build check fails. After archiving and exporting the signed `.ipa`, `scripts/verify-ios-ipa.mjs` verifies the exact exported `.ipa` (one signed `.appex`, matching marketing version and build number, bundle IDs, `MinimumOSVersion`, App Group entitlements on both bundles, `inter-app-audio` on the app only, `PrivacyInfo.xcprivacy` on both bundles, and non-empty editor HTML/JS/CSS) and writes `SHA256SUMS.txt` and `ios-release-manifest.txt` without exposing credentials.

To retrieve and submit a verified candidate:

1. Download the `ios-candidate-<version>-b<build>-<sha>` artifact from the workflow run and confirm the `.ipa` matches `SHA256SUMS.txt`.
2. Either re-dispatch with `upload_to_testflight: true` on the same commit (which uploads via `xcrun altool` only after verification passes) or submit the downloaded `.ipa` with Apple Transporter.
3. Install the TestFlight build on a physical iPad and record the commit, build number, `.ipa` SHA-256 and test results under [#428](https://github.com/fpbrault/cosmo-pd/issues/428). Confirm privacy declarations in the exported archive under [#429](https://github.com/fpbrault/cosmo-pd/issues/429) before App Store submission.
