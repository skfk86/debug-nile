// Tests for the Pro tools engine (error analyzer + code review).
// Usage: node scripts/test_protools.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..", "www", "js");
const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "content-plus.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "protools.js"), "utf8"), ctx);
const T = ctx.window.ProTools;
let pass = 0, fail = 0;
const ok = (cond, name, extra) => { if (cond) pass++; else { fail++; console.log("✗", name, extra !== undefined ? JSON.stringify(extra) : ""); } };

/* ---------- Analyzer: each sample must hit the expected rule first ---------- */
const A = [
  ["TypeError: Cannot read properties of undefined (reading 'map')\n    at ProductList (src/ProductList.jsx:18:22)\n    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:16305:18)", "قراءة خاصية من قيمة فارغة"],
  ["Uncaught TypeError: Cannot read property 'length' of null", "قراءة خاصية من قيمة فارغة"],
  ["TypeError: users.map is not a function", "استدعاء ما ليس دالة"],
  ["ReferenceError: total is not defined\n    at main (app.js:4:3)", "اسم غير معرّف"],
  ["ReferenceError: Cannot access 'cfg' before initialization", "وصول قبل التهيئة (TDZ)"],
  ["TypeError: Assignment to constant variable.", "تعديل ثابت"],
  ["RangeError: Maximum call stack size exceeded", "تجاوز المكدس"],
  ["SyntaxError: Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON", "JSON غير صالح"],
  ["Access to fetch at 'https://api.x.com' from origin 'http://localhost:3000' has been blocked by CORS policy", "سياسة CORS"],
  ["TypeError: Failed to fetch", "فشل الشبكة"],
  ["Uncaught (in promise) Error: boom", "وعد مرفوض بلا معالجة"],
  ["TypeError: Reduce of empty array with no initial value", "reduce على مصفوفة فارغة"],
  ["TypeError: obj is not iterable", "قيمة غير قابلة للتكرار"],
  ["TypeError: Converting circular structure to JSON", "بنية دائرية"],
  ["Error: Too many re-renders. React limits the number of renders", "React: إعادة رسم لا نهائية"],
  ["Warning: Each child in a list should have a unique \"key\" prop.", "React: مفتاح القائمة"],
  ["Error: Cannot find module 'express'\nRequire stack:\n- /app/server.js", "Node: وحدة غير موجودة"],
  ["Module not found: Error: Can't resolve './Header' in '/src'", "Node: وحدة غير موجودة"],
  ["Error: ENOENT: no such file or directory, open 'data.json'", "Node: ملف غير موجود"],
  ["Error: listen EADDRINUSE: address already in use :::3000", "Node: المنفذ مستخدم"],
  ["npm ERR! code ERESOLVE\nnpm ERR! ERESOLVE unable to resolve dependency tree", "npm: تعارض اعتماديات"],
  ["error TS2339: Property 'nmae' does not exist on type 'User'.", "TypeScript: خاصية غير موجودة على النوع"],
  ["Type 'string | undefined' is not assignable to type 'string'.", "TypeScript: نوع غير متوافق"],
  ["SyntaxError: await is only valid in async functions and the top level bodies of modules", "await خارج دالة async"],
  ["SyntaxError: Identifier 'x' has already been declared", "تعريف مكرر"],
  ["Traceback (most recent call last):\n  File \"app.py\", line 3, in <module>\n    print(nme)\nNameError: name 'nme' is not defined", "بايثون: اسم غير معرّف"],
  ["  File \"a.py\", line 2\n    print(x)\n    ^\nIndentationError: expected an indented block", "بايثون: مسافة بادئة"],
  ["TypeError: can only concatenate str (not \"int\") to str", "بايثون: أنواع غير متوافقة"],
  ["AttributeError: 'NoneType' object has no attribute 'append'", "بايثون: قيمة None غير متوقعة"],
  ["KeyError: 'age'", "بايثون: مفتاح غير موجود"],
  ["IndexError: list index out of range", "بايثون: فهرس خارج المدى"],
  ["ModuleNotFoundError: No module named 'requests'", "بايثون: وحدة غير مثبتة"],
  ["ZeroDivisionError: division by zero", "بايثون: قسمة على صفر"],
  ["ValueError: invalid literal for int() with base 10: 'abc'", "بايثون: تحويل نص لرقم"],
  ["AttributeError: 'list' object has no attribute 'push'", "بايثون: خاصية غير موجودة"],
  ["UnboundLocalError: cannot access local variable 'count' where it is not associated with a value", "بايثون: متغير محلي قبل الإسناد"],
  ["TypeError: greet() missing 1 required positional argument: 'name'", "بايثون: عدد المعاملات"],
  ["FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'", "بايثون: ملف غير موجود"],
  ["java.lang.NullPointerException: Attempt to invoke virtual method on a null object reference\n\tat com.app.Main.onCreate(Main.java:42)", "Java/Kotlin: مؤشر فارغ"],
  ["android.os.NetworkOnMainThreadException", "أندرويد: شبكة على الخيط الرئيسي"],
  ["java.io.IOException: Cleartext HTTP traffic to example.com not permitted", "أندرويد: HTTP غير مشفر ممنوع"],
  ["Execution failed for task ':app:compileDebugKotlin'.", "Gradle: فشل البناء"],
  ["ERROR: duplicate key value violates unique constraint \"users_email_key\"", "قاعدة بيانات: قيمة مكررة"],
  ["ERROR: relation \"orders\" does not exist", "قاعدة بيانات: جدول غير موجود"],
  ["CONFLICT (content): Merge conflict in app.js\nAutomatic merge failed; fix conflicts and then commit the result.", "Git: تعارض دمج"],
  ["! [rejected]        main -> main (fetch first)", "Git: الدفع مرفوض"],
  ["total is NaN after calculation", "ظهور NaN"]
];
for (const [txt, want] of A) {
  const r = T.analyze(txt);
  ok(r.hits.length && r.hits[0].rule.t === want, "analyze → " + want, r.hits.map(h => h.rule.t));
  if (r.hits[0]) { let c; try { c = r.hits[0].rule.cause(r.hits[0].m); } catch (e) { c = null; } ok(typeof c === "string" && c.length > 10, "cause() renders: " + want); }
}
// No rule should throw on cause() for any matched sample, and every rule must have steps.
for (const r of T.RULES) ok(Array.isArray(r.steps) && r.steps.length, "rule has steps: " + r.t);
// Language detection
ok(T.detectLang(A[25][0]) === "Python", "lang python");
ok(T.detectLang(A[38][0]).startsWith("Java"), "lang java");
ok(T.detectLang(A[21][0]) === "TypeScript", "lang ts");
ok(T.detectLang(A[0][0]) === "JavaScript", "lang js");
// Stack frames: own code vs library
{ const r = T.analyze(A[0][0]); ok(r.frames.length === 2, "2 frames", r.frames); ok(r.firstOwn && r.firstOwn.file === "src/ProductList.jsx" && r.firstOwn.line === 18 && r.firstOwn.col === 22, "first own frame", r.firstOwn); ok(r.frames[1].lib, "react-dom frame is library"); }
{ const r = T.analyze(A[25][0]); ok(r.firstOwn && r.firstOwn.file === "app.py" && r.firstOwn.line === 3, "python frame", r.firstOwn); }
{ const r = T.analyze(A[38][0]); ok(r.firstOwn && r.firstOwn.file === "Main.java" && r.firstOwn.line === 42, "java frame", r.firstOwn); }
ok(T.analyze("hello world").hits.length === 0, "no false hit on plain text");
ok(T.analyze("").hits.length === 0, "empty input safe");
ok(T.analyze("x".repeat(100000)).hits.length === 0, "huge input safe");

/* ---------- Mask & brackets ---------- */
{ const m = T.mask("const s = 'a == b'; // x == y\nif (a == b) {}"); ok(!m.split("\n")[0].includes("=="), "== inside string/comment masked", m); ok(m.split("\n")[1].includes("=="), "real == kept"); ok(m.length === "const s = 'a == b'; // x == y\nif (a == b) {}".length, "mask keeps length"); }
{ const m = T.mask("const r = /a==b/g; const t = `x ${y} == z`;"); ok(!/==/.test(m), "regex & template masked", m); }
ok(T.brackets(T.mask("function f() {\n  if (x) {\n    y();\n}")).line === 1, "unclosed { detected at line 1");
ok(/زائد/.test(T.brackets(T.mask("f());")).msg), "extra ) detected");
ok(T.brackets(T.mask("const s = '(';\nf(a[0]);")) === null, "bracket in string ignored");

/* ---------- Lint: each snippet must raise the expected rule id; clean code must not ---------- */
const ids = code => T.lint(code).issues.map(i => i.id);
const L = [
  ["for (let i = 0; i <= arr.length; i++) {}", "offby"],
  ["if (x = 5) { go(); }", "assign-if"],
  ["if (v === NaN) {}", "eqnan"],
  ["if (typeof a === 'array') {}", "typeof-array"],
  ["if (typeof a === 'null') {}", "typeof-null"],
  ["const n = ['1','2'].map(parseInt);", "map-parseint"],
  ["nums.sort();", "sort-nocmp"],
  ["items.forEach(async (it) => { await save(it); });", "foreach-async"],
  ["const grid = new Array(3).fill([]);", "fill-obj"],
  ["el.innerHTML = name;", "innerhtml"],
  ["el.insertAdjacentHTML('beforeend', html);", "innerhtml"],
  ["eval(userInput);", "eval"],
  ["setTimeout('run()', 100);", "settimeout-str"],
  ["const res = fetch('/api');", "fetch-noawait"],
  ["const apiKey = 'sk_live_1234567890abc';", "secret"],
  ["const y = d.getYear();", "getyear"],
  ["delete arr[2];", "delete-arr"],
  ["if (a == b) {}", "loose-eq"],
  ["if (a != b) {}", "loose-eq"],
  ["var x = 1;", "var"],
  ["try { a(); } catch (e) {}", "empty-catch"],
  ["for (const k in items) {}", "for-in-arr"],
  ["const s = arr.reduce((a, b) => a + b);", "reduce-noinit"],
  ["while (true) { step(); }", "while-true"],
  ["const o = JSON.parse(text);", "json-parse"],
  ["const token = Math.random().toString(36);", "random-token"],
  ["fetch('http://example.com/api');", "http"],
  ["const n = parseInt(s);", "parseint-radix"],
  ["const qty = input || 0;", "or-default"],
  ["const total = price * 1.15;", "float-money"],
  ["localStorage.setItem('k', v);", "localstorage"],
  ["console.log(x);", "console"],
  ["debugger;", "debugger"]
];
for (const [code, id] of L) ok(ids(code).includes(id), "lint → " + id, ids(code));
// False-positive guards
const NOFP = [
  ["const msg = 'use == carefully'; // a == b", "loose-eq"],
  ["if (a === b && c !== d) {}", "loose-eq"],
  ["const x = a >= b && c <= d;", "loose-eq"],
  ["const arrow = (a) => a;", "loose-eq"],
  ["for (let i = 0; i < arr.length; i++) {}", "offby"],
  ["nums.sort((a, b) => a - b);", "sort-nocmp"],
  ["const s = arr.reduce((a, b) => a + b, 0);", "reduce-noinit"],
  ["const n = parseInt(s, 10);", "parseint-radix"],
  ["const res = await fetch('/api');", "fetch-noawait"],
  ["el.textContent = name;", "innerhtml"],
  ["const evaluate = x => x; evaluate(1);", "eval"],
  ["const variable = 1;", "var"],
  ["if (x === 5) {}", "assign-if"],
  ["const label = 'console.log(x)';", "console"],
  ["fetch('http://localhost:3000');", "http"],
  ["const re = /a==b|var x/;", "loose-eq"],
  ["const name = 'secret';", "secret"],
  ["for (const it of items) {}", "for-in-arr"]
];
for (const [code, id] of NOFP) ok(!ids(code).includes(id), "no false positive: " + id + " in `" + code + "`", ids(code));
// Syntax & scoring
{ const r = T.lint("function f( {\n  return 1\n}"); ok(r.syntax && /SyntaxError/.test(r.syntax), "syntax error detected", r.syntax); ok(r.score <= 65, "syntax lowers score", r.score); }
{ const r = T.lint("async function f() {}\nconst x = await f();"); ok(!r.syntax, "top-level await accepted", r.syntax); }
{ const r = T.lint("import { a } from './a.js';\nexport const b = a;"); ok(!r.syntax, "ES module syntax accepted", r.syntax); }
{ const clean = "function sum(arr) {\n  let total = 0;\n  for (const x of arr) total += x;\n  return total;\n}"; const r = T.lint(clean); ok(r.issues.length === 0 && r.score === 100 && !r.syntax && !r.brackets, "clean code scores 100", r); }
{ const r = T.lint(""); ok(r.issues.length === 0 && r.score === 100, "empty safe"); }
{ const r = T.lint("var a = 1\nvar b = 2\nif (a == b) eval('x')"); ok(r.issues[0].lv === "bad", "sorted by severity"); ok(r.issues.find(i => i.id === "var").lines.join() === "1,2", "multi-line reporting", r.issues); }
{ const t0 = Date.now(); T.lint("const a = 1;\n".repeat(3000)); ok(Date.now() - t0 < 1500, "3000 lines lint under 1.5s", Date.now() - t0); }

console.log(`ProTools: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
