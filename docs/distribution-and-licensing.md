# Distribution & Licensing Model

Cosmo PD-101 is distributed through three distinct channels with explicit terms for each:

| Channel | Product | Governing Terms | Third-Party Notices |
| --- | --- | --- | --- |
| GitHub source repository | Source code | [GPL-3.0-only](../LICENSE) | [LICENSE-THIRD-PARTY](../LICENSE-THIRD-PARTY) |
| Gumroad & direct desktop installers | Pre-compiled macOS (AUv2, AUv3, VST3, CLAP, Standalone), Windows (VST3, CLAP), and Linux (VST3, CLAP) binaries | [Commercial EULA](../LICENSE-COMMERCIAL) | Bundled in app About dialog (`LICENSE-THIRD-PARTY`) |
| Apple App Store (iPadOS) | Pre-compiled iPad AUv3 & Standalone app (`dev.purraudio.cosmo-pd101.ios`) | [Apple Standard EULA](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/) | Bundled in app About dialog (`LICENSE-THIRD-PARTY`) |

## Dependency Inventory & Notice Maintenance

- `LICENSE-THIRD-PARTY` is generated from the actual runtime Rust dependency graphs (`cosmo-pd101-plugin` with desktop default features and iOS `--no-default-features --features au`) and the runtime JS dependencies of `@cosmo/cosmo-pd101` and `@cosmo/cosmo-pd101-plugin-webview`.
- Regenerate notices and the embedded UI copy with:
  ```bash
  node scripts/generate-third-party-notices.mjs
  ```
- Verify that `LICENSE-THIRD-PARTY` and `packages/cosmo-pd101/src/lib/legalNotices.ts` match current dependencies and `LICENSE-COMMERCIAL` with:
  ```bash
  node scripts/generate-third-party-notices.mjs --check
  ```
- Users on every desktop format and on iPad (standalone and AUv3) can open the **About** modal (click the Cosmo PD-101 logo in the header) and expand **License & Third-Party Notices** to view the applicable license terms and complete third-party inventory offline.
