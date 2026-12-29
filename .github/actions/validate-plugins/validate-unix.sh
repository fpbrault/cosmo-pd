#!/usr/bin/env bash
# Only run on fresh GitHub-hosted VMs. The macOS installer is system-wide.
set -euo pipefail
[[ ${RUNNER_ENVIRONMENT:-} == github-hosted ]]
shopt -s nullglob
name='Cosmo PD-101'
installer="$RUNNER_TEMP/cosmo-installer"
au_failed=0
case "$RUNNER_OS" in
  macOS)
    files=("$installer"/*.pkg)
    [[ ${#files[@]} == 1 ]]
    app="/Applications/$name.app"
    root=/Library/Audio/Plug-Ins
    vst="$root/VST3/$name.vst3"
    clap="$root/CLAP/$name.clap"
    au="$root/Components/$name.component"
    extension="$app/Contents/PlugIns/AUExt.appex"
    products=("$app" "$vst" "$clap" "$au")
    for product in "${products[@]}"; do [[ ! -e "$product" ]]; done
    pkgutil --check-signature "${files[0]}"
    spctl --assess --type install --verbose "${files[0]}"
    install_candidate() { sudo installer -pkg "${files[0]}" -target /; }
    install_candidate
    for product in "${products[@]}" "$extension"; do codesign --verify --deep --strict "$product"; done
    open "$app"
    # Require a real standalone window before testing the hosted extension.
    swift - <<'SWIFT'
import AppKit
let deadline = Date().addingTimeInterval(60)
while Date() < deadline {
    if let app = NSWorkspace.shared.runningApplications.first(where: {
        $0.bundleURL?.path == "/Applications/Cosmo PD-101.app"
    }), let windows = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]],
       windows.contains(where: {
           ($0[kCGWindowOwnerPID as String] as? pid_t) == app.processIdentifier &&
           ($0[kCGWindowLayer as String] as? Int) == 0
       }) {
        app.terminate()
        exit(0)
    }
    Thread.sleep(forTimeInterval: 1)
}
fatalError("Standalone app did not present a window")
SWIFT
    pluginkit -a "$extension"
    for subtype in Copd Cpd3; do
      # Keep testing independent formats after a failure, without retrying it.
      if ! auval -v aumu "$subtype" PurA | tee "$RUNNER_TEMP/$subtype.log" ||
         ! grep -q 'AU VALIDATION SUCCEEDED' "$RUNNER_TEMP/$subtype.log"; then
        echo "::error::auval failed for $subtype"
        au_failed=1
      fi
    done
    ;;
  Linux)
    files=("$installer"/*.tar.gz)
    [[ ${#files[@]} == 1 ]]
    stage=$(mktemp -d)
    tar -xzf "${files[0]}" -C "$stage"
    export HOME="$stage/home"
    mkdir "$HOME"
    install_candidate() { "$stage"/*/install.sh --user; }
    install_candidate
    vst="$HOME/.vst3/$name.vst3"
    clap="$HOME/.clap/$name.clap"
    helper="$HOME/.local/lib/cosmo-pd101/cosmo-linux-editor"
    standalone="$HOME/.local/bin/cosmo-pd101-standalone"
    desktop_entry="$HOME/.local/share/applications/cosmo-pd101-standalone.desktop"
    [[ -x "$helper" ]]
    [[ -x "$standalone" ]]
    [[ -f "$desktop_entry" ]]
    if command -v ldd >/dev/null 2>&1 && ldd "$standalone" | grep 'not found'; then exit 1; fi
    products=("$vst" "$clap" "$helper" "$standalone" "$desktop_entry")
    ;;
  *) exit 1 ;;
esac

# Keep GUI tests enabled, including first editor creation.
pluginval --validate "$vst" --strictness-level 10
clap-validator validate "$clap"

# Exercise the installer's overwrite path, then remove only the fresh VM's
# Cosmo payloads, as a user would for formats without an uninstaller.
install_candidate
mkdir "$RUNNER_TEMP/removed"
for product in "${products[@]}"; do
  [[ -e "$product" ]]
  if [[ "$RUNNER_OS" == macOS ]]; then
    sudo mv "$product" "$RUNNER_TEMP/removed/"
  else
    mv "$product" "$RUNNER_TEMP/removed/"
  fi
  [[ ! -e "$product" ]]
done
exit "$au_failed"
