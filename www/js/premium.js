/* Debug Nile — Pro subscription (Google Play Billing via cordova-plugin-purchase v13).
 *
 * Products must exist in Google Play Console → Monetize → Subscriptions with these IDs:
 *   debugnile_pro           (subscription)  base plans: "monthly", "yearly"
 * The plugin talks to Play Billing natively; on the web (browser preview) the store is
 * unavailable and the paywall says so. Entitlement is cached locally so Pro works offline,
 * and is re-checked against the store on every launch (expired/refunded → Pro removed).
 *
 * For stronger anti-tamper, set PREMIUM_CONFIG.validatorUrl to a server endpoint
 * (e.g. RevenueCat/Iaptic or your own) that verifies Play purchase tokens.
 */
(function () {
  "use strict";
  const CFG = Object.assign({
    productId: "debugnile_pro",
    validatorUrl: "",           // optional server-side receipt validation
    devUnlock: false            // NEVER ship true. Lets you test Pro screens in a browser.
  }, window.PREMIUM_CONFIG || {});

  const KEY = "debugnile.pro.v1";
  const listeners = new Set();
  let state = load();
  let offers = [];               // [{id, title, price, period}]
  let storeReady = false;

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s.active === "boolean") return s;
    } catch (e) {}
    return { active: false, until: 0, plan: null, checked: 0 };
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function emit() { listeners.forEach(fn => { try { fn(isPro()); } catch (e) {} }); }
  function set(active, plan, until) {
    const changed = active !== state.active;
    state = { active, plan: plan || null, until: until || 0, checked: Date.now() };
    persist(); if (changed) emit();
  }

  function isPro() {
    if (CFG.devUnlock) return true;
    if (!state.active) return false;
    // Grace: if we could not reach the store, trust the cache for up to 7 days after expiry.
    if (state.until && Date.now() > state.until + 7 * 864e5) return false;
    return true;
  }

  function periodLabel(p) {
    if (!p) return "";
    if (/Y/.test(p)) return "سنويًا";
    if (/M/.test(p)) return /^P1M$/.test(p) ? "شهريًا" : p.replace("P", "").replace("M", " أشهر");
    if (/W/.test(p)) return "أسبوعيًا";
    return p;
  }

  async function init() {
    const CP = window.CdvPurchase;
    if (!CP || !CP.store) return { available: false };
    const { store, ProductType, Platform, LogLevel } = CP;
    store.verbosity = LogLevel.WARNING;
    store.register([{ id: CFG.productId, type: ProductType.PAID_SUBSCRIPTION, platform: Platform.GOOGLE_PLAY }]);
    if (CFG.validatorUrl) store.validator = CFG.validatorUrl;

    store.when()
      .approved(t => CFG.validatorUrl ? t.verify() : t.finish())
      .verified(r => r.finish())
      .finished(() => refresh())
      .productUpdated(() => { collectOffers(); refresh(); })
      .receiptUpdated(() => refresh());

    await store.initialize([Platform.GOOGLE_PLAY]);
    storeReady = true;
    collectOffers();
    refresh();
    return { available: true };

    function collectOffers() {
      const p = store.get(CFG.productId, Platform.GOOGLE_PLAY);
      if (!p) return;
      offers = p.offers.map(o => {
        const ph = o.pricingPhases[o.pricingPhases.length - 1] || {};
        const trial = o.pricingPhases.find(x => x.priceMicros === 0);
        return { id: o.id, offer: o, price: ph.price || "", period: ph.billingPeriod || "", label: periodLabel(ph.billingPeriod), trial: trial ? trial.billingPeriod : null };
      }).sort((a, b) => (/Y/.test(b.period) ? 1 : 0) - (/Y/.test(a.period) ? 1 : 0));
    }
    function refresh() {
      const p = store.get(CFG.productId, Platform.GOOGLE_PLAY);
      const owned = !!(p && p.owned);
      const v = store.verifiedPurchases && store.verifiedPurchases.find(x => x.id === CFG.productId);
      set(owned, owned ? "pro" : null, v && v.expiryDate ? +v.expiryDate : 0);
    }
  }

  async function purchase(offerId) {
    if (CFG.devUnlock) { set(true, "dev", 0); return { ok: true }; }
    if (!storeReady) return { ok: false, reason: "unavailable" };
    const o = offers.find(x => x.id === offerId) || offers[0];
    if (!o) return { ok: false, reason: "no-offer" };
    const err = await o.offer.order();
    if (err) return { ok: false, reason: err.code === window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED ? "cancelled" : "error", message: err.message };
    return { ok: true };
  }

  async function restore() {
    if (!storeReady) return { ok: false, reason: "unavailable" };
    await window.CdvPurchase.store.restorePurchases();
    return { ok: true, pro: isPro() };
  }

  function manage() {
    try { window.CdvPurchase.store.manageSubscriptions(); }
    catch (e) { window.open("https://play.google.com/store/account/subscriptions", "_blank"); }
  }

  window.Premium = {
    init: () => init().catch(e => ({ available: false, error: e && e.message })),
    isPro, purchase, restore, manage,
    offers: () => offers.slice(),
    available: () => storeReady || CFG.devUnlock,
    onChange: fn => { listeners.add(fn); return () => listeners.delete(fn); }
  };
})();
