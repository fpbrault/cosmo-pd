$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$stage = 'target/package/windows/plugin/dev.purraudio.cosmo-pd101'
$exe = "$stage/MicrosoftEdgeWebview2Setup.exe"
Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $exe
$signature = Get-AuthenticodeSignature $exe
if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'CN=Microsoft Corporation,') {
  throw 'Unexpected WebView2 publisher or invalid signature'
}
[IO.File]::AppendAllText((Resolve-Path "$stage/installer.iss").Path, ("`r`n" + (Get-Content scripts/webview2.iss -Raw)))
$compiler = "${env:ProgramFiles(x86)}/Inno Setup 6/ISCC.exe"
if (!(Test-Path $compiler)) { $compiler = (Get-Command ISCC.exe).Source }
& $compiler "$stage/installer.iss"
exit $LASTEXITCODE
