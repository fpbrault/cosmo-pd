#!/usr/bin/env bash
set -euo pipefail
shopt -s nullglob
archives=(target/dist/cosmo-pd101-plugin-*-linux-x86_64.tar.gz)
if (( ${#archives[@]} != 1 )); then
  echo "Expected one Linux x86_64 installer" >&2
  exit 1
fi
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
tar -xzf "${archives[0]}" -C "$stage"
export HOME="$stage/home"
mkdir "$HOME"
"$stage"/*/install.sh --user
editor="$HOME/.local/lib/cosmo-pd101/cosmo-linux-editor"
test -x "$editor"
ldd "$editor" > "$stage/dependencies"
if grep 'not found' "$stage/dependencies"; then exit 1; fi
standalone="$HOME/.local/bin/cosmo-pd101-standalone"
test -x "$standalone"
ldd "$standalone" > "$stage/standalone-dependencies"
if grep 'not found' "$stage/standalone-dependencies"; then exit 1; fi
test -f "$HOME/.local/share/applications/cosmo-pd101-standalone.desktop"
python3 scripts/check-plugin-factory.py clap "$HOME/.clap/Cosmo PD-101.clap"
python3 scripts/check-plugin-factory.py vst3 "$HOME/.vst3/Cosmo PD-101.vst3/Contents/x86_64-linux/Cosmo PD-101.so"
