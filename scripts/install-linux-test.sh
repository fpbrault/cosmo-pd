#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ $(id -u) == 0 || $(uname -sm) != "Linux x86_64" ]]; then
    echo "Run as your normal user on 64-bit x86 Linux." >&2
    exit 1
fi
if pgrep -x -u "$(id -u)" reaper >/dev/null; then
    echo "Close REAPER before installing." >&2
    exit 1
fi
vst='Cosmo PD-101.vst3/Contents/x86_64-linux/Cosmo PD-101.so'
clap='Cosmo PD-101.clap'
helper='.local/lib/cosmo-pd101/cosmo-linux-editor'
if [[ -f SHA256SUMS ]]; then sha256sum -c SHA256SUMS; fi
for src in cosmo-linux-editor "VST3/$vst" "CLAP/$clap"; do
    test -s "$src" || { echo "Missing $src" >&2; exit 1; }
    if ldd "$src" | grep 'not found'; then
        echo "Install the missing libraries before continuing." >&2
        exit 1
    fi
done
backup=$(mktemp -d "$HOME/cosmo-backup-XXXXXX")
echo "Backups: $backup"
for f in ".vst3/$vst" ".clap/$clap" "$helper"; do
    if [[ -f "$HOME/$f" ]]; then
        mkdir -p "$backup/$(dirname "$f")"
        cp -p "$HOME/$f" "$backup/$f"
    fi
done
install -Dm755 cosmo-linux-editor "$HOME/$helper"
install -Dm755 "VST3/$vst" "$HOME/.vst3/$vst"
install -Dm755 "CLAP/$clap" "$HOME/.clap/$clap"
echo "Installed the isolated editor, VST3 and CLAP. Rescan both formats."
