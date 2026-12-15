#!/bin/bash
# Baut die signierte APK. Aufruf im Projektordner: VC=<versionCode> bash tools/build-apk.sh
# Erwartet KS_FILE (Pfad zum Keystore) und KS_PASS; ohne die wird eine Debug-APK gebaut.
set -euo pipefail
VC=${VC:-1}
rm -rf www android
npm install --no-audit --no-fund --silent
mkdir -p www/cap
cp app/index.html app/style.css app/data.js app/online.js app/app.js app/icon.png www/
cp -r app/fonts www/
cp node_modules/@capacitor/core/dist/capacitor.js www/cap/core.js
TAGS='<script src="cap/core.js"></script>'
for p in app status-bar share filesystem browser; do
  [ -f node_modules/@capacitor/$p/dist/plugin.js ] || continue
  cp node_modules/@capacitor/$p/dist/plugin.js www/cap/$p.js
  TAGS="$TAGS<script src=\"cap/$p.js\"></script>"
done
sed -i "s#<script src=\"data.js\"></script>#$TAGS\n<script src=\"data.js\"></script>#" www/index.html
grep -q 'cap/core.js' www/index.html

npx cap add android >/dev/null
RES=android/app/src/main/res
cp -r android-res/* $RES/
cp android-src/MainActivity.java android/app/src/main/java/de/bdnils/pegel/MainActivity.java
sed -i 's#@drawable/splash#@color/pegel_bg#g' $RES/values/styles.xml
sed -i 's#<item name="windowNoTitle">true</item>#<item name="windowNoTitle">true</item>\n        <item name="android:windowBackground">@color/pegel_bg</item>#' $RES/values/styles.xml
MAN=android/app/src/main/AndroidManifest.xml
sed -i 's#\(<uses-permission android:name="android.permission.INTERNET" />\)#\1\n    <uses-permission android:name="android.permission.VIBRATE" />#' $MAN
sed -i 's#<activity#<activity android:screenOrientation="portrait"#' $MAN
sed -i 's#</activity>#    <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="pegel" android:host="callback" />\n            </intent-filter>\n        </activity>#' $MAN
grep -q 'android:scheme="pegel"' $MAN
V=$(node -p "require('./package.json').version")
sed -i "s/versionCode [0-9]\+/versionCode $VC/; s/versionName \"[^\"]*\"/versionName \"$V\"/" android/app/build.gradle
npx cap sync android >/dev/null

cd android; chmod +x gradlew
if [ -n "${KS_FILE:-}" ]; then
  ./gradlew assembleRelease --no-daemon -q
  zipalign -p -f 4 app/build/outputs/apk/release/app-release-unsigned.apk aligned.apk
  apksigner sign --ks "$KS_FILE" --ks-pass env:KS_PASS --ks-key-alias "${KS_ALIAS:-pegel}" --key-pass env:KS_PASS --out ../pegel.apk aligned.apk
  apksigner verify ../pegel.apk
else
  ./gradlew assembleDebug --no-daemon -q
  cp app/build/outputs/apk/debug/app-debug.apk ../pegel.apk
fi
ls -la ../pegel.apk
