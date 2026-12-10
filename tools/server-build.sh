#!/bin/bash
# Läuft auf dem Server in /srv/projects/pegel: baut die signierte APK im Container pegel-build.
# Beim ersten Mal wird ein eigener Signaturschlüssel in keys/ erzeugt (nie löschen!).
set -euo pipefail
cd /srv/projects/pegel
VC=${1:?versionCode}
if [ ! -f keys/release.jks ]; then
  P=$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')
  printf 'KS_PASS=%s\n' "$P" > keys/env; chmod 600 keys/env
  docker run --rm --user 1000:1000 -v "$PWD/keys:/keys" pegel-build keytool -genkeypair -keystore /keys/release.jks -alias pegel \
    -keyalg RSA -keysize 2048 -validity 10000 -storepass "$P" -keypass "$P" -dname "CN=Pegel, O=bdnils" >/dev/null 2>&1
  chmod 600 keys/release.jks
  echo "Neuer Schlüssel erzeugt"
fi
mkdir -p cache/gradle cache/npm out
docker run --rm --user 1000:1000 --env-file keys/env -e KS_FILE=/keys/release.jks -e VC="$VC" -e HOME=/tmp/h \
  -e GRADLE_USER_HOME=/cache/gradle -e npm_config_cache=/cache/npm \
  -v "$PWD/src:/work" -v "$PWD/keys:/keys:ro" -v "$PWD/cache:/cache" -w /work pegel-build bash tools/build-apk.sh
cp src/pegel.apk out/pegel.apk
ls -la out/pegel.apk
