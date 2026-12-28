#!/usr/bin/env bash
set -euo pipefail
[[ $RELEASE_SHA =~ ^[0-9a-f]{40}$ ]]
cd plugin-assets
shopt -s nullglob
files=(*-macos.pkg *-windows.exe *-linux-x86_64.tar.gz)
[[ ${#files[@]} == 3 && $(find . -type f | wc -l) -eq 3 ]]
manifest="SHA256SUMS-$RELEASE_SHA"
cat ../validation-records/{macos,windows,linux}.sha256 > "../$manifest"
# Compare the complete file list and digests without interpreting record paths.
sha256sum "${files[@]}" | diff -u "../$manifest" -
cp "../$manifest" .
cat "$manifest"
