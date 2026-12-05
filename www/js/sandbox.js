/* Debug Nile — secure code runner.
 * User code never runs on the UI thread. Each check spins up a fresh Web Worker
 * (from a Blob), with network / storage APIs removed, and is terminated after a
 * hard timeout — so infinite loops or hostile code cannot freeze or escape the app.
 */
(function () {
  "use strict";

  const WORKER_SRC = `
"use strict";
// Strip capabilities user code must not have.
for (const k of ["fetch","XMLHttpRequest","WebSocket","EventSource","importScripts","indexedDB","caches","BroadcastChannel","Worker","SharedWorker","navigator"]) {
  try { Object.defineProperty(self, k, { value: undefined, writable: false, configurable: false }); } catch (e) {}
}
const fmt = v => {
  if (v === undefined) return "undefined";
  if (typeof v === "function") return "[Function]";
  if (typeof v === "number" && !isFinite(v)) return String(v);
  try { return JSON.stringify(v, (k, x) => typeof x === "number" && !isFinite(x) ? String(x) : x === undefined ? "undefined" : x); }
  catch (e) { return String(v); }
};
const same = (a, b) => fmt(a) === fmt(b);
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("انتهت المهلة (" + ms + " مللي ثانية)")), ms))]);
const logs = [];
const cons = {}; for (const m of ["log","info","warn","error","debug"]) cons[m] = (...a) => { if (logs.length < 50) logs.push(a.map(x => typeof x === "string" ? x : fmt(x)).join(" ")); };

self.onmessage = async (ev) => {
  const { code, fn, tests, chk } = ev.data;
  const out = { rows: [], logs, syntax: null };
  let f;
  try {
    f = new Function("console", code + "\\n;return (typeof " + fn + " !== 'undefined') ? " + fn + " : undefined;")(cons);
    if (typeof f !== "function") throw new Error("لم يتم العثور على الدالة " + fn);
  } catch (e) {
    out.syntax = (e && e.name ? e.name + ": " : "") + (e && e.message || String(e));
    self.postMessage(out); return;
  }
  let items = [];
  try {
    if (chk) {
      const c = new Function("return (" + chk + ")")();
      items = await withTimeout(Promise.resolve(c(f)), 2500);
    } else {
      items = tests.map(([args, exp]) => {
        let got;
        try { got = f(...structuredClone(args)); } catch (e) { got = { __err: (e.name || "Error") + ": " + e.message }; }
        return { call: fn + "(" + args.map(x => JSON.stringify(x)).join(", ") + ")", got, exp };
      });
    }
  } catch (e) { items = [{ call: "التحقق", got: { __err: (e.name || "Error") + ": " + e.message }, exp: "-" }]; }
  for (const it of items) {
    let got;
    try { got = await withTimeout(Promise.resolve(it.got), 2000); } catch (e) { got = { __err: (e.name || "Error") + ": " + e.message }; }
    const err = got && typeof got === "object" && got.__err;
    out.rows.push({ call: String(it.call), ok: !err && same(got, it.exp), got: err ? got.__err : fmt(got), exp: fmt(it.exp), err: !!err });
  }
  self.postMessage(out);
};`;

  let url = null;
  function workerUrl() {
    if (!url) url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    return url;
  }

  /** Run a challenge against its tests. Resolves {rows, logs, syntax, timeout}. */
  function run(ch, code, timeoutMs = 4000) {
    return new Promise((resolve) => {
      let w;
      try { w = new Worker(workerUrl()); }
      catch (e) { resolve({ rows: [], logs: [], syntax: "تعذّر تشغيل بيئة الاختبار الآمنة: " + e.message }); return; }
      const kill = setTimeout(() => {
        w.terminate();
        resolve({ rows: [], logs: [], syntax: null, timeout: true });
      }, timeoutMs);
      w.onmessage = (e) => { clearTimeout(kill); w.terminate(); resolve(e.data); };
      w.onerror = (e) => { clearTimeout(kill); w.terminate(); resolve({ rows: [], logs: [], syntax: e.message || "خطأ غير معروف" }); e.preventDefault(); };
      w.postMessage({
        code: String(code).slice(0, 20000),
        fn: ch.fn,
        tests: ch.tests || null,
        chk: ch.chk ? ch.chk.toString() : null
      });
    });
  }

  window.Sandbox = { run };
})();
