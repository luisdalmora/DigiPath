#!/usr/bin/env bash
set -eu
: "${BT:?}" "${ANDROID_JAR:?}" "${KEYSTORE:?}" "${PASSFILE:?}"
out=android/out
rm -rf "$out"
mkdir -p "$out"/{assets,classes,dex}
node android/snapshot.mjs "$out/assets"
"$BT/aapt2" compile --dir android/res -o "$out/res.zip"
"$BT/aapt2" link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A "$out/assets" -o "$out/base.apk" "$out/res.zip"
if [ -n "${ECJ:-}" ]; then
 java -jar "$ECJ" -8 -proc:none -encoding UTF-8 -bootclasspath "$ANDROID_JAR:$BT/core-lambda-stubs.jar" -d "$out/classes" android/src/*.java
else
 javac -source 8 -target 8 -encoding UTF-8 -bootclasspath "$ANDROID_JAR:$BT/core-lambda-stubs.jar" -d "$out/classes" android/src/*.java
fi
"$BT/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$out/dex" "$out"/classes/br/digipath/guia/*.class
(cd "$out/dex" && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f 4 "$out/base.apk" "$out/aligned.apk"
apk="$out/DigiPath-1.1.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$PASSFILE" --ks-key-alias digipath --out "$apk" "$out/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$apk"
"$BT/zipalign" -c 4 "$apk"
sha256sum "$apk"
