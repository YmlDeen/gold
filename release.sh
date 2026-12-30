#!/usr/bin/env bash
# ใช้: ./release.sh "ข้อความ commit"
set -euo pipefail
cd "$(dirname "$0")"
PKG=com.ymldeen.gold

python tools/build.py
python check.py

if ! adb get-state >/dev/null 2>&1; then
  read -rp "เปิดแก้ไขข้อบกพร่องผ่าน Wi-Fi แล้วใส่พอร์ตหน้าหลัก: " port
  adb connect 127.0.0.1:$port
  adb get-state >/dev/null
fi

git add -u
git add src tools tests static android .github release.sh
git diff --cached --quiet || git commit -m "${1:-update}"
git push
old=$(gh run list --workflow apk -L 1 --json databaseId -q '.[0].databaseId')
gh workflow run apk

sha=$(git rev-parse HEAD)
id=""
for _ in $(seq 20); do
  id=$(gh run list --workflow apk --commit "$sha" -L 1 --json databaseId -q '.[0].databaseId')
  [ -n "$id" ] && [ "$id" != "$old" ] && break
  id=""
  sleep 3
done
[ -n "$id" ] || { echo "ไม่เจอ build"; exit 1; }
gh run watch "$id" --exit-status || { gh run view "$id" --log-failed | tail -40; exit 1; }

d=$(mktemp -d)
gh run download "$id" -n gold-apk -D "$d"
apk=$(ls "$d"/gold-*.apk)
cp "$apk" ~/storage/downloads/

if ! out=$(adb install -r "$apk" 2>&1); then
  echo "$out"
  [[ $out == *UPDATE_INCOMPATIBLE* ]] || exit 1
  # กุญแจเปลี่ยน: สำรองข้อมูลแอพ ลบ ลงใหม่ แล้วคืนข้อมูล
  bak=~/gold-app-backup-$(date +%s).tar
  adb shell am force-stop $PKG
  adb exec-out run-as $PKG tar -cf - --exclude=files/chaquopy files app_webview > "$bak"
  tar -tf "$bak" | grep config.json >/dev/null || { echo "สำรองไม่สำเร็จ ไม่ลบแอพ"; exit 1; }
  echo "สำรองไว้ที่ $bak"
  adb uninstall $PKG
  adb install "$apk"
  adb shell am start -n $PKG/.MainActivity
  sleep 8
  adb shell am force-stop $PKG
  adb exec-in run-as $PKG tar -xf - < "$bak"
fi
adb shell am start -n $PKG/.MainActivity
adb shell dumpsys package $PKG | grep versionName
