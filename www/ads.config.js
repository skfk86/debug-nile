// إعدادات الإعلانات. بدون بانر: إعلان مكافئ (كشف الحل) + إعلان بيني بين التحديات.
// useTestAds: true  = إعلانات Google التجريبية. تُحوَّل تلقائيًا إلى false في بناء الوسوم v* فقط.
// عند جاهزية AdMob ضع معرّفات وحدتَي interstitial و rewarded الحقيقية في ids (تحتوي على "/").
window.ADS_CONFIG = {
  useTestAds: true,
  ids: { interstitial: "", rewarded: "" },
  interstitialEveryN: 3,
  warmupBreaks: 3,
  interstitialMinIntervalMs: 120000
};
