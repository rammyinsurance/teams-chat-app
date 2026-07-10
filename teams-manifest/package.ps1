# Builds package/team-chat-app.zip containing manifest.json, color.png, outline.png
# (the three files Teams requires at the ROOT of the zip for sideloading).

$manifestDir = $PSScriptRoot
$outDir = Join-Path $manifestDir "package"
$zipPath = Join-Path $outDir "team-chat-app.zip"

New-Item -ItemType Directory -Force -Path $outDir | Out-Null
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

Compress-Archive -Path @(
    (Join-Path $manifestDir "manifest.json"),
    (Join-Path $manifestDir "color.png"),
    (Join-Path $manifestDir "outline.png")
) -DestinationPath $zipPath

Write-Host "Package written to $zipPath"
