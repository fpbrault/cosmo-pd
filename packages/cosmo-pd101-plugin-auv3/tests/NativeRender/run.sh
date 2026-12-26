#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../../../.."
a=packages/cosmo-pd101-plugin-auv3
d="$a/CosmoPD101Host/CosmoPD101AUv3Ext-macOSExtension/Common"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
cargo build -p cosmo-pd101-plugin --lib --no-default-features
lib="${CARGO_TARGET_DIR:-target}/debug"
swiftc -emit-module -emit-library -module-name CosmoPd101AUv3Support "$a/Sources/CosmoPd101AUv3Support/InstrumentSession.swift" -o "$out/libCosmoPd101AUv3Support.dylib"
swiftc -I "$out" -L "$out" -lCosmoPd101AUv3Support -L "$lib" -lcosmo_pd101_plugin "$d/Audio Unit/"*.swift "$d/../Parameters/Parameters.swift" "$a/tests/NativeRender/main.swift" -o "$out/test"
DYLD_LIBRARY_PATH="$out:$lib" "$out/test"
