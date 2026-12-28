#!/usr/bin/env bash
set -euo pipefail
shopt -s nullglob
packages=(target/dist/cosmo-pd101-plugin-*-macos.pkg)
if (( ${#packages[@]} != 1 )); then
  echo "Expected one macOS installer" >&2
  exit 1
fi

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
pkgutil --expand-full "${packages[0]}" "$stage/expanded"

# Check the signed app as delivered to customers.
apps=("$stage/expanded"/*.pkg/Payload/"Cosmo PD-101.app")
if (( ${#apps[@]} != 1 )); then
  echo "Expected the Truce desktop host in the installer" >&2
  exit 1
fi
app=${apps[0]}
extension="$app/Contents/PlugIns/AUExt.appex"
plist="$extension/Contents/Info.plist"
test "$(plutil -extract CFBundleSupportedPlatforms.0 raw "$plist")" = MacOSX
test "$(plutil -extract NSExtension.NSExtensionAttributes.AudioComponents.0.subtype raw "$plist")" = Cpd3
if [[ "$(find "$stage/expanded" -name '*.appex' -print)" != "$extension" ]]; then
  echo "Expected only the Truce desktop AUv3 extension" >&2
  exit 1
fi
codesign --verify --deep --strict "$app"
