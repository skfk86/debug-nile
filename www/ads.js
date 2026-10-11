/* ads.js - AdMob wrapper for single-file Capacitor apps (no bundler needed).
 *
 * Uses the native plugin @capacitor-community/admob through window.Capacitor.Plugins.AdMob, so a plain
 * <script src="ads.js"> works. Every call is a safe no-op in a normal browser and when ads are removed.
 *
 * Optional config BEFORE this script loads:
 *   window.ADS_CONFIG = {
 *     useTestAds: true,              // default true = Google demo ad units. Set false ONLY for production builds.
 *     ids: { banner:'ca-app-pub-.../...', interstitial:'...', rewarded:'...' },   // your real ad unit IDs
 *     bannerPosition: 'BOTTOM_CENTER', bannerMargin: 0,   // margin in dp: set to the bottom-nav height to sit above it
 *     interstitialEveryN: 3,         // show an interstitial after every N "natural breaks"
 *     warmupBreaks: 0,               // breaks at the start with no interstitial at all (new users get a free start)
 *     interstitialMinIntervalMs: 120000,
 *     childDirected: false, underAgeOfConsent: false, maxAdContentRating: undefined   // 'General'|'ParentalGuidance'|'Teen'|'MatureAudience'
 *   };
 *
 * API: Ads.init() -> {ok, reason?, privacyOptionsRequired?}      Ads.showBanner() / hideBanner() / removeBanner()
 *      Ads.onNaturalBreak()                                       (counts breaks, shows an interstitial when allowed)
 *      Ads.showRewarded() -> Promise<{rewarded:boolean, reason?}> Ads.showPrivacyOptions()
 *      Ads.setAdsRemoved(bool)  (e.g. after a purchase; persisted)   Ads.isReady()
 * The banner height (dp) is exposed as CSS variable --ad-h on <html> so layouts can pad themselves.
 */
(function (global) {
  'use strict';
  var TEST = { // Google's published demo ad units (Android)
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  };
  var user = global.ADS_CONFIG || {};
  var cfg = {
    useTestAds: user.useTestAds !== false,
    ids: user.ids || {},
    bannerPosition: user.bannerPosition || 'BOTTOM_CENTER',
    bannerMargin: user.bannerMargin || 0,
    everyN: user.interstitialEveryN || 3,
    warmup: user.warmupBreaks || 0,
    minInterval: user.interstitialMinIntervalMs != null ? user.interstitialMinIntervalMs : 120000,
    childDirected: !!user.childDirected,
    underAgeOfConsent: !!user.underAgeOfConsent,
    maxAdContentRating: user.maxAdContentRating,
    consentDebug: user.consentDebug,
    now: user.now || function () { return Date.now(); }
  };
  var st = { ready: false, canRequestAds: false, interstitialReady: false, rewardedReady: false,
             breaks: -(user.warmupBreaks || 0), lastInterstitial: -Infinity, adsRemoved: false, sizeListener: false };
  try { st.adsRemoved = global.localStorage && global.localStorage.getItem('ads_removed') === '1'; } catch (e) {}
  var initPromise = null;

  function log() { try { console.log.apply(console, ['[ads]'].concat([].slice.call(arguments))); } catch (e) {} }
  function plugin() { var C = global.Capacitor; return (C && C.Plugins && C.Plugins.AdMob) || null; }
  function isNative() {
    var C = global.Capacitor;
    if (!C) return false;
    if (typeof C.isNativePlatform === 'function') return !!C.isNativePlatform();
    if (typeof C.getPlatform === 'function') return C.getPlatform() !== 'web';
    return false;
  }
  function adId(kind) {
    var id = cfg.useTestAds ? TEST[kind] : cfg.ids[kind];
    if (!id) log('no ad unit id for', kind, '(set ADS_CONFIG.ids.' + kind + ' for production)');
    return id || null;
  }
  function setAdHeight(h) { try { global.document.documentElement.style.setProperty('--ad-h', (h || 0) + 'px'); } catch (e) {} }

  async function preloadInterstitial() {
    var id = adId('interstitial'); if (!id || !st.ready) return;
    try { await plugin().prepareInterstitial({ adId: id, isTesting: cfg.useTestAds }); st.interstitialReady = true; }
    catch (e) { st.interstitialReady = false; log('interstitial load failed', e && e.message); }
  }
  async function preloadRewarded() {
    var id = adId('rewarded'); if (!id || !st.ready) return;
    try { await plugin().prepareRewardVideoAd({ adId: id, isTesting: cfg.useTestAds }); st.rewardedReady = true; }
    catch (e) { st.rewardedReady = false; log('rewarded load failed', e && e.message); }
  }

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async function () {
      if (!isNative() || !plugin()) return { ok: false, reason: 'not-native' };
      if (st.adsRemoved) return { ok: false, reason: 'ads-removed' };
      try {
        var P = plugin(), o = {};
        if (cfg.childDirected) o.tagForChildDirectedTreatment = true;
        if (cfg.underAgeOfConsent) o.tagForUnderAgeOfConsent = true;
        if (cfg.maxAdContentRating) o.maxAdContentRating = cfg.maxAdContentRating;
        await P.initialize(o);                                   // plugin README order: initialize, then consent
        var info = await P.requestConsentInfo(cfg.consentDebug);
        if (info.isConsentFormAvailable && info.status === 'REQUIRED') info = await P.showConsentForm();
        st.canRequestAds = typeof info.canRequestAds === 'boolean'
          ? info.canRequestAds : (info.status === 'OBTAINED' || info.status === 'NOT_REQUIRED');
        if (!st.canRequestAds) return { ok: false, reason: 'no-consent' };   // never request ads without consent
        st.ready = true;
        if (!st.sizeListener) {
          st.sizeListener = true;
          await P.addListener('bannerAdSizeChanged', function (s) { setAdHeight(s && s.height); });
        }
        preloadInterstitial(); preloadRewarded();
        return { ok: true, privacyOptionsRequired: info.privacyOptionsRequirementStatus === 'REQUIRED' };
      } catch (e) { log('init failed', e && e.message); return { ok: false, reason: 'error', error: e }; }
    })();
    return initPromise;
  }

  async function showBanner() {
    var id = adId('banner');
    if (!st.ready || st.adsRemoved || !id) return false;
    try {
      await plugin().showBanner({ adId: id, adSize: 'ADAPTIVE_BANNER', position: cfg.bannerPosition,
        margin: cfg.bannerMargin, isTesting: cfg.useTestAds });
      return true;
    } catch (e) { log('banner failed', e && e.message); return false; }
  }
  async function hideBanner() { if (!st.ready) return; try { await plugin().hideBanner(); setAdHeight(0); } catch (e) {} }
  async function removeBanner() { if (!st.ready) return; try { await plugin().removeBanner(); setAdHeight(0); } catch (e) {} }

  async function showInterstitial() {
    st.interstitialReady = false;
    try { await plugin().showInterstitial(); } catch (e) { log('interstitial show failed', e && e.message); }
    st.lastInterstitial = cfg.now(); st.breaks = 0;
    preloadInterstitial();
  }
  /** Call at natural pauses (result screen, level end). Never mid-task. */
  async function onNaturalBreak() {
    if (!st.ready || st.adsRemoved) return false;
    st.breaks++;
    if (st.interstitialReady && st.breaks >= cfg.everyN && cfg.now() - st.lastInterstitial >= cfg.minInterval) {
      await showInterstitial(); return true;
    }
    return false;
  }

  function showRewarded() {
    if (!st.ready || st.adsRemoved || !st.rewardedReady) { preloadRewarded(); return Promise.resolve({ rewarded: false, reason: 'not-ready' }); }
    var P = plugin(), handles = [], earned = false, done = false;
    return new Promise(function (resolve) {
      function finish(r) {
        if (done) return; done = true;
        handles.forEach(function (h) { try { h && h.remove && h.remove(); } catch (e) {} });
        st.rewardedReady = false; preloadRewarded(); resolve(r);
      }
      (async function () {
        try {
          handles.push(await P.addListener('onRewardedVideoAdReward', function () { earned = true; }));
          handles.push(await P.addListener('onRewardedVideoAdDismissed', function () { finish({ rewarded: earned, reason: earned ? undefined : 'dismissed' }); }));
          handles.push(await P.addListener('onRewardedVideoAdFailedToShow', function () { finish({ rewarded: false, reason: 'failed-to-show' }); }));
          await P.showRewardVideoAd();            // resolves when the reward is earned
          finish({ rewarded: true });
        } catch (e) { finish({ rewarded: earned, reason: earned ? undefined : 'error' }); }
      })();
    });
  }

  async function showPrivacyOptions() { try { await plugin().showPrivacyOptionsForm(); } catch (e) { log('privacy form failed', e && e.message); } }
  function setAdsRemoved(v) {
    st.adsRemoved = !!v;
    try { global.localStorage && global.localStorage.setItem('ads_removed', v ? '1' : '0'); } catch (e) {}
    if (v) removeBanner();
  }

  global.Ads = { init: init, showBanner: showBanner, hideBanner: hideBanner, removeBanner: removeBanner,
    onNaturalBreak: onNaturalBreak, showRewarded: showRewarded, showPrivacyOptions: showPrivacyOptions,
    setAdsRemoved: setAdsRemoved, isReady: function () { return st.ready && !st.adsRemoved; }, TEST_IDS: TEST };
})(typeof window !== 'undefined' ? window : globalThis);
