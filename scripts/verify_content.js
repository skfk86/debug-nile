// Verifies every JS challenge: the buggy code must FAIL and the solution must PASS.
// Usage: node scripts/verify_content.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "www", "js");
const ctx = { window: {}, console, setTimeout, Promise, structuredClone, JSON, Object, Array, Math, Date, Set, Map, Number, String };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "data.js"), "utf8") + "\n;window.CH=CH;window.SOL=SOL;window.TR=TR;", ctx);
vm.runInContext(fs.readFileSync(path.join(root, "content-plus.js"), "utf8"), ctx);
const { CH, SOL, TR } = ctx.window, P = ctx.window.DN_PLUS;

const fmt = v => { if (v === undefined) return "undefined"; if (typeof v === "number" && !isFinite(v)) return String(v);
  try { return JSON.stringify(v, (k, x) => typeof x === "number" && !isFinite(x) ? String(x) : x === undefined ? "undefined" : x); } catch (e) { return String(v); } };
const tmo = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);

async function passes(ch, code) {
  let f;
  try { f = vm.runInNewContext(code + "\n;" + ch.fn, { console: { log() {} }, setTimeout, Promise, structuredClone, Date, JSON, Object, Set, Map, Math }, { timeout: 1500 }); }
  catch (e) { return false; }
  try {
    let items;
    if (ch.chk) { const c = vm.runInNewContext("(" + ch.chk.toString() + ")", { JSON, Object, Promise, setTimeout, Set, Date, Error }); items = await tmo(Promise.resolve(c(f)), 2500); }
    else items = ch.tests.map(([a, exp]) => ({ got: (() => { try { return f(...structuredClone(a)); } catch (e) { return { __err: 1 }; } })(), exp }));
    for (const it of items) { const g = await tmo(Promise.resolve(it.got), 2000); if (fmt(g) !== fmt(it.exp)) return false; }
    return true;
  } catch (e) { return false; }
}

(async () => {
  const all = [...CH.filter(c => c.kind !== "mc"), ...P.NEW];
  let bad = 0;
  const ids = new Set();
  for (const c of [...CH, ...P.NEW, ...P.PY2]) { if (ids.has(c.id)) { console.log("DUP id", c.id); bad++; } ids.add(c.id); }
  for (const t of [...TR, ...P.TR2]) for (const id of t.ids) if (!ids.has(id)) { console.log("track", t.id, "missing", id); bad++; }
  for (const c of all) {
    if (c.id === "while" || c.id === "memo") { /* infinite / exponential bug: sandbox timeout covers it */ }
    else if (await passes(c, c.code)) { console.log("BUGGY PASSES:", c.id); bad++; }
    const sol = c.sol || SOL[c.fn];
    if (!sol) { console.log("NO SOLUTION:", c.id); bad++; continue; }
    if (!(await passes(c, sol))) { console.log("SOLUTION FAILS:", c.id); bad++; }
  }
  for (const c of [...CH.filter(c => c.kind === "mc"), ...P.PY2]) if (!(c.ans >= 0 && c.ans < c.opts.length)) { console.log("bad mc", c.id); bad++; }
  console.log(`${all.length} JS challenges, ${CH.filter(c => c.kind === "mc").length + P.PY2.length} Python, ${P.LESSONS.length} lessons, ${P.ERR_RULES.length} analyzer rules → ${bad ? bad + " problem(s)" : "all OK"}`);
  process.exit(bad ? 1 : 0);
})();
