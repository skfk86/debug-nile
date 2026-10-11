#!/usr/bin/env bash
# يُشغَّل داخل CI بعد `cap add android` وقبل `cap sync`: يضيف معرّف تطبيق AdMob إلى AndroidManifest.
set -euo pipefail
TEST_ID="ca-app-pub-3940256099942544~3347511713"
# ضع هنا معرّف تطبيقك الحقيقي من AdMob (يحتوي على "~") قبل النشر على Google Play:
APP_ID="$TEST_ID"
# أيقونة التطبيق: انسخ موارد الأيقونة الجاهزة إلى مشروع أندرويد (بعد cap add android)
if [ -d resources/android/res ] && [ -d android/app/src/main/res ]; then
  cp -a resources/android/res/. android/app/src/main/res/
  # احذف الأيقونات الافتراضية القديمة (vector) كي لا تتعارض
  rm -f android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml android/app/src/main/res/drawable/ic_launcher_background.xml
  echo "app icon installed"
else
  echo "::warning::no resources/android/res or android/ project - default icon kept"
fi
python3 scripts/add_admob_android.py --project . --app-id "$APP_ID"
if [ "$APP_ID" = "$TEST_ID" ] && [[ "${GITHUB_REF:-}" == refs/tags/v* ]]; then
  echo "::warning::AdMob test App ID still set in scripts/patch_android.sh - replace it before publishing"
fi
