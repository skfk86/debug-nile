# Debug Nile

تطبيق أندرويد (Capacitor 8) يُبنى تلقائيًا عبر GitHub Actions. ملفات الويب في `www/`.

## أول مرة (من Termux)
```
cd debug-nile-app
git init -b main
git add -A && git commit -m "first commit"
gh repo create debug-nile --private --source=. --push      # بعد gh auth login
```
بعد الدفع افتح تبويب Actions: سيظهر بناء "Android build". عند نجاحه نزّل الملف:
```
gh run download -n app-debug-apk
```
ثم ثبّت ملف `app-debug.apk` على الهاتف.

## تحديث التطبيق
استبدل `www/index.html` ثم: `git add -A && git commit -m "update" && git push`

## نسخة موقّعة للنشر (APK + AAB)
أضف الأسرار الأربعة (KEYSTORE_BASE64 وKEYSTORE_PASSWORD وKEY_ALIAS وKEY_PASSWORD) ثم ادفع وسمًا:
`git tag v1.0.0 && git push --tags` — ستجد الملفات الموقّعة في Releases وفي artifact باسم `app-release-signed`.

## الإصدار ٢ — ما الجديد
- تصميم وهوية جديدة بالكامل (`www/css/app.css`) مع حركات وانتقالات، وتلوين شيفرة محسّن (أقواس ملونة، فئات، خصائص) وأرقام أسطر وإكمال تلقائي للأقواس وشريط رموز.
- **تشغيل آمن:** شيفرة المستخدم تعمل داخل Web Worker معزول بلا شبكة ويُقتل بعد ٤ ثوانٍ (الحلقات اللانهائية لا تجمّد التطبيق) + سياسة CSP صارمة.
- ٩٦ تحديًا (٧٤ JavaScript و٢٢ بايثون)، ١٢ مسارًا، ١٦ درسًا في الأكاديمية، ٤ اختبارات بشهادات.
- **Pro:** محلل أخطاء (٣٣ نمطًا لـ JS وبايثون وأندرويد)، مراجعة شيفرة آلية، مراجعة الأخطاء بالتكرار المتباعد، مسارات ودروس متقدمة، بدون إعلانات.
- `npm run verify` يتحقق أن كل خطأ يفشل وأن كل حل ينجح (يعمل أيضًا في CI).

### هيكل الملفات
`www/js/data.js` (المحتوى الأصلي) • `www/js/content-plus.js` (المحتوى الجديد والدروس والاختبارات وقواعد المحلل) • `www/js/sandbox.js` • `www/js/premium.js` • `www/js/highlight.js` • `www/js/app.js`

## الاشتراك (Google Play Billing)
- يستخدم `cordova-plugin-purchase` (يُضاف تلقائيًا عبر `npx cap sync`).
- في Play Console → Monetize → Subscriptions أنشئ اشتراكًا بالمعرّف `debugnile_pro` مع خطتين أساسيتين (شهرية وسنوية، ويمكن إضافة تجربة مجانية).
- الإعدادات في `www/premium.config.js`. لا تنشر `devUnlock: true` أبدًا.
- المشتريات تعمل فقط في نسخة موقّعة مثبتة من Play (مسار اختبار داخلي على الأقل) وبحساب مضاف كمختبر ترخيص.
- للحماية القوية من التلاعب أضف خادم تحقق في `validatorUrl` (مثل Iaptic أو خادمك).

## ملاحظات
- معرّف التطبيق: `com.kairosapp.debugnile` (يتغيّر في `capacitor.config.json` قبل أول نشر فقط).
- مجلد `android/` يُنشأ داخل CI تلقائيًا (`npx cap add android`).
- أيقونات شريط الحالة: الإعداد `SystemBars.style = DARK` في `capacitor.config.json`. إن ظهرت الأيقونات غير مقروءة على جهازك غيّرها إلى `LIGHT`.

## الإعلانات (بدون بانر)
- **إعلان مكافئ:** زر «كشف الحل بمشاهدة إعلان قصير» يظهر بعد طلب التلميح. إن لم يتوفر إعلان (بدون إنترنت مثلًا) يُكشف الحل مجانًا حتى يبقى التطبيق قابلًا للاستخدام.
- **إعلان بيني:** عند الضغط على «التحدي التالي»، بعد ٣ تحديات بلا إعلانات، ثم مرة كل ٣ تحديات وبفاصل لا يقل عن دقيقتين.
- الإعدادات في `www/ads.config.js`. حاليًا إعلانات Google **التجريبية** (`useTestAds: true`)، وتتحول إلى الحقيقية تلقائيًا في بناء الوسوم `v*` فقط.
- **قبل النشر:** ضع معرّف تطبيق AdMob (فيه `~`) في `scripts/patch_android.sh`، ومعرّفَي وحدتَي interstitial وrewarded (فيهما `/`) في `www/ads.config.js`. لا تضغط على الإعلانات الحقيقية من جهازك.
