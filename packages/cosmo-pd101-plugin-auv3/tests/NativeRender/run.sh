#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../../../.."
a=packages/cosmo-pd101-plugin-auv3
d="$a/CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension/Common"
ffi_header="packages/cosmo-pd101-plugin/include/cosmo_pd101_ffi.h"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
cargo build -p cosmo-pd101-plugin --lib --no-default-features
lib="${CARGO_TARGET_DIR:-target}/debug"
for opt in -Onone -O; do
  echo "Running NativeRender ($opt)..."
  swiftc "$opt" -emit-module -emit-library -module-name CosmoPd101AUv3Support \
    "$a/Sources/CosmoPd101AUv3Support/GlobalSettingsStore.swift" \
    "$a/Sources/CosmoPd101AUv3Support/InstrumentSession.swift" \
    "$a/Sources/CosmoPd101AUv3Support/UniversalMidiPacketDecoder.swift" \
    -o "$out/libCosmoPd101AUv3Support.dylib"
  swiftc "$opt" -import-objc-header "$ffi_header" \
    -I "$out" -L "$out" -lCosmoPd101AUv3Support -L "$lib" -lcosmo_pd101_plugin \
    "$d/Audio Unit/"*.swift "$d/../Parameters/"*.swift "$a/tests/NativeRender/main.swift" \
    -o "$out/test"
  DYLD_LIBRARY_PATH="$out:$lib" "$out/test"
done
