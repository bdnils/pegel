# Baut die APK auf dem Server und veröffentlicht sie als GitHub-Release.
# Aufruf im Ordner Pegel:  powershell -File tools/release.ps1 -VC <versionCode> -Notes "Text"
param([Parameter(Mandatory)][int]$VC, [string]$Notes = "Neue Version")
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$V = (Get-Content package.json -Raw | ConvertFrom-Json).version
$tmp = "$env:TEMP\pegel-src.tar"
tar -cf $tmp package.json capacitor.config.json app/index.html app/style.css app/data.js app/online.js app/app.js app/icon.png app/fonts android-res android-src tools
scp -q -o BatchMode=yes $tmp myserver:/srv/projects/pegel/src.tar
ssh -o BatchMode=yes myserver "cd /srv/projects/pegel && tar -xf src.tar -C src && rm src.tar && sed -i 's/\r$//' src/tools/*.sh && bash src/tools/server-build.sh $VC 2>&1 | grep -v '^WARNING' | tail -5"
New-Item -ItemType Directory -Force release | Out-Null
scp -q -o BatchMode=yes myserver:/srv/projects/pegel/out/pegel.apk release/pegel.apk
git tag "v$V"
git push -q origin main "v$V"
gh release create "v$V" release/pegel.apk -R bdnils/pegel --title "Pegel $V" --notes $Notes
