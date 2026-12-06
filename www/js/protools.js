/* Debug Nile — Pro tools engine (pure logic, no DOM). Tested by scripts/test_protools.js.
 *  ProTools.analyze(text)  → { lang, hits:[{rule, m}], frames:[{file,line,col,fn,lib}], firstOwn, summary }
 *  ProTools.lint(code)     → { syntax, brackets, issues:[{id,t,d,lv,lines}], score, stats }
 */
(function (root) {
"use strict";
const P = root.DN_PLUS;

/* ===================== Extra analyzer rules ===================== */
const EXTRA = [
{re:/Cannot find module '([^']+)'|ERR_MODULE_NOT_FOUND|Module not found: (?:Error: )?Can't resolve '([^']+)'/i,t:"Node: وحدة غير موجودة",lang:"js",
 cause:m=>`المحرك لم يجد الوحدة <code>${m[1]||m[2]||""}</code>.`,
 steps:["إن كانت حزمة: ثبّتها بـ <code>npm install</code> وتأكد أنها في package.json.","إن كانت ملفًا محليًا: تحقق من المسار النسبي (<code>./</code>) وامتداد الملف وحالة الأحرف (لينكس يفرّق بينها).","في ES modules اكتب الامتداد كاملًا: <code>./utils.js</code>."],ex:"import { sum } from './utils.js';"},
{re:/ENOENT[:,]? no such file or directory(?:, \w+ '([^']+)')?/i,t:"Node: ملف غير موجود",lang:"js",
 cause:m=>`محاولة فتح ملف أو مجلد غير موجود${m[1]?`: <code>${m[1]}</code>`:""}.`,
 steps:["المسارات النسبية تُحسب من مجلد التشغيل الحالي لا من مكان الملف.","استخدم <code>path.join(__dirname, 'file')</code> أو <code>new URL('./file', import.meta.url)</code>."],ex:"const p = path.join(__dirname, 'data.json');"},
{re:/EADDRINUSE.*?:(\d+)/i,t:"Node: المنفذ مستخدم",lang:"js",cause:m=>`المنفذ ${m[1]} مشغول بعملية أخرى (غالبًا نسخة سابقة من خادمك).`,steps:["أوقف العملية القديمة أو غيّر المنفذ.","لمعرفة العملية: <code>lsof -i :"+"PORT</code>."],ex:"const port = process.env.PORT || 3001;"},
{re:/ECONNREFUSED/i,t:"اتصال مرفوض",lang:"js",cause:()=>"لا يوجد خادم يستمع على العنوان والمنفذ المطلوبين.",steps:["تأكد أن الخادم/قاعدة البيانات تعمل.","تحقق من المضيف والمنفذ (localhost داخل Docker يعني الحاوية نفسها)."],ex:""},
{re:/ERESOLVE|peer dep(?:endency)? conflict|Could not resolve dependency/i,t:"npm: تعارض اعتماديات",lang:"js",cause:()=>"حزمتان تطلبان إصدارين غير متوافقين من اعتمادية مشتركة.",steps:["اقرأ أي حزمة تطلب أي إصدار في الرسالة.","حدّث الحزمة القديمة لإصدار متوافق.","كحل مؤقت فقط: <code>npm install --legacy-peer-deps</code>."],ex:""},
{re:/Property '([^']+)' does not exist on type '([^']+)'/,t:"TypeScript: خاصية غير موجودة على النوع",lang:"js",cause:m=>`النوع <code>${m[2]}</code> لا يعرّف <code>${m[1]}</code>.`,steps:["خطأ إملائي؟","أضف الخاصية لتعريف النوع/الواجهة.","إن كان النوع اتحادًا، ضيّقه أولًا (<code>if ('x' in obj)</code>)."],ex:"interface User { id: number; name: string }"},
{re:/Type '([^']+)' is not assignable to type '([^']+)'/,t:"TypeScript: نوع غير متوافق",lang:"js",cause:m=>`تحاول إسناد <code>${m[1]}</code> حيث يُتوقع <code>${m[2]}</code>.`,steps:["إن كان <code>undefined</code>: عالج غياب القيمة (<code>??</code>) قبل الإسناد.","لا تلجأ لـ <code>as any</code>؛ أصلح مصدر النوع."],ex:"const n: number = maybe ?? 0;"},
{re:/Object is possibly '(undefined|null)'|'(\w+)' is possibly '(undefined|null)'/,t:"TypeScript: قيمة قد تكون فارغة",lang:"js",cause:()=>"المترجم يحميك من خطأ وقت التشغيل: القيمة قد تكون null/undefined.",steps:["افحص القيمة قبل الاستخدام أو استخدم <code>?.</code>.","استخدم <code>!</code> فقط إن كنت متأكدًا 100٪."],ex:"if (user) console.log(user.name);"},
{re:/await is only valid in async function|Unexpected reserved word.*await/i,t:"await خارج دالة async",lang:"js",cause:()=>"استخدمت <code>await</code> داخل دالة ليست async.",steps:["أضف <code>async</code> للدالة المحيطة (وتذكر أنها ستُرجع وعدًا).","داخل callback مثل map/forEach: الدالة الداخلية هي التي تحتاج async."],ex:"async function load() {\n  const r = await fetch(url);\n}"},
{re:/Identifier '([^']+)' has already been declared/,t:"تعريف مكرر",lang:"js",cause:m=>`<code>${m[1]}</code> معرّف مرتين بـ let/const في نفس النطاق.`,steps:["غيّر اسم أحدهما أو احذف <code>let</code> من الثاني إن كنت تقصد إعادة الإسناد."],ex:""},
{re:/Invalid hook call|Rendered (?:more|fewer) hooks than/i,t:"React: استخدام خاطئ للـ Hooks",lang:"js",cause:()=>"الـ Hooks تُستدعى بشرط أو داخل حلقة أو خارج مكوّن.",steps:["استدعِ الـ Hooks في أعلى المكوّن فقط، بلا if أو حلقات.","تأكد من وجود نسخة واحدة من React (<code>npm ls react</code>)."],ex:""},
{re:/Can't perform a React state update on an unmounted|memory leak/i,t:"React: تحديث بعد الإزالة",lang:"js",cause:()=>"عملية غير متزامنة انتهت بعد إزالة المكوّن.",steps:["أعد دالة تنظيف من useEffect تلغي الطلب (AbortController)."],ex:"useEffect(() => {\n  const c = new AbortController();\n  fetch(url, { signal: c.signal });\n  return () => c.abort();\n}, [url]);"},
{re:/AttributeError: '(?!NoneType)(\w+)' object has no attribute '(\w+)'/,t:"بايثون: خاصية غير موجودة",lang:"py",cause:m=>`الكائن من نوع <code>${m[1]}</code> لا يملك <code>${m[2]}</code>.`,steps:["اطبع <code>type(x)</code> و<code>dir(x)</code>.","إن كان النوع غير متوقع، تتبع من أين جاءت القيمة.","خطأ إملائي في اسم الدالة؟"],ex:"print(type(data), dir(data))"},
{re:/UnboundLocalError: (?:local variable|cannot access local variable) '(\w+)'/,t:"بايثون: متغير محلي قبل الإسناد",lang:"py",cause:m=>`إسناد <code>${m[1]}</code> داخل الدالة يجعله محليًا في كل الدالة، حتى قبل سطر الإسناد.`,steps:["إن كنت تقصد المتغير العام، أضف <code>global "+"x</code> (أو مرّره كمعامل وهو الأفضل)."],ex:"def inc(count):\n    return count + 1"},
{re:/SyntaxError: invalid syntax|SyntaxError: expected ':'/,t:"بايثون: خطأ صياغة",lang:"py",cause:()=>"بايثون لم تفهم السطر: نقطتان ناقصتان، قوس غير مغلق في السطر السابق، أو = بدل ==.",steps:["انظر للسطر المشار إليه وللسطر الذي قبله.","كل if/for/def/class ينتهي بـ :"],ex:"if x == 5:\n    print(x)"},
{re:/TypeError: (\w+)\(\) (?:takes|missing) .*?(?:positional )?argument/,t:"بايثون: عدد المعاملات",lang:"py",cause:m=>`استدعاء <code>${m[1]}()</code> بعدد معاملات خاطئ.`,steps:["قارن الاستدعاء بتعريف الدالة.","في الفئات: هل نسيت <code>self</code> كأول معامل؟"],ex:"class A:\n    def run(self, x):\n        ..."},
{re:/FileNotFoundError: \[Errno 2\] No such file or directory: '([^']+)'/,t:"بايثون: ملف غير موجود",lang:"py",cause:m=>`الملف <code>${m[1]}</code> غير موجود بالنسبة لمجلد التشغيل الحالي.`,steps:["استخدم مسارًا مبنيًا من موقع الملف: <code>Path(__file__).parent / 'data.csv'</code>."],ex:"from pathlib import Path\np = Path(__file__).parent / 'data.csv'"},
{re:/IndexOutOfBoundsException|ArrayIndexOutOfBoundsException/,t:"Java/Kotlin: فهرس خارج المدى",lang:"java",cause:()=>"فهرس سالب أو ≥ الحجم.",steps:["افحص الحجم قبل الوصول.","في Kotlin: <code>getOrNull(i)</code>."],ex:"val x = list.getOrNull(i) ?: return"},
{re:/NetworkOnMainThreadException/,t:"أندرويد: شبكة على الخيط الرئيسي",lang:"java",cause:()=>"طلب شبكة على خيط الواجهة، وهذا ممنوع.",steps:["انقل الطلب إلى Coroutine (<code>Dispatchers.IO</code>) أو خيط خلفي."],ex:"lifecycleScope.launch(Dispatchers.IO) { api.load() }"},
{re:/Cleartext HTTP traffic .* not permitted/i,t:"أندرويد: HTTP غير مشفر ممنوع",lang:"java",cause:()=>"أندرويد 9+ يمنع http:// افتراضيًا.",steps:["استخدم https:// (الحل الصحيح).","أو اسمح بنطاق محدد عبر network_security_config."],ex:""},
{re:/ActivityNotFoundException|Unable to start activity/,t:"أندرويد: نشاط غير موجود",lang:"java",cause:()=>"النشاط غير معرّف في AndroidManifest أو لا يوجد تطبيق يعالج الـ Intent.",steps:["عرّف النشاط في الـ Manifest.","تحقق بـ <code>resolveActivity</code> قبل startActivity."],ex:""},
{re:/duplicate key value violates unique constraint|UNIQUE constraint failed/i,t:"قاعدة بيانات: قيمة مكررة",lang:"sql",cause:()=>"إدخال صف بقيمة موجودة في عمود فريد.",steps:["افحص الوجود قبل الإدخال، أو استخدم UPSERT (<code>ON CONFLICT</code>)."],ex:"INSERT INTO users(email) VALUES ($1)\nON CONFLICT (email) DO NOTHING;"},
{re:/relation "([^"]+)" does not exist|no such table: (\w+)/i,t:"قاعدة بيانات: جدول غير موجود",lang:"sql",cause:m=>`الجدول <code>${m[1]||m[2]}</code> غير موجود.`,steps:["هل شغّلت الترحيلات (migrations)؟","تحقق من اسم المخطط (schema) وحالة الأحرف."],ex:""},
{re:/CONFLICT \(content\)|Automatic merge failed/i,t:"Git: تعارض دمج",lang:"git",cause:()=>"تغييران مختلفان على نفس الأسطر.",steps:["افتح الملفات المذكورة وابحث عن <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>.","اختر/ادمج التغييرات، ثم <code>git add</code> و<code>git commit</code>."],ex:"git status\ngit add file.js\ngit commit"},
{re:/rejected.*\(fetch first\)|non-fast-forward/i,t:"Git: الدفع مرفوض",lang:"git",cause:()=>"الفرع البعيد فيه إيداعات ليست عندك.",steps:["اسحب أولًا: <code>git pull --rebase</code> ثم ادفع.","لا تستخدم --force على فرع مشترك."],ex:"git pull --rebase\ngit push"}
];
const RULES = (P ? P.ERR_RULES : []).concat(EXTRA);
// Specific rules must win over generic ones (e.g. "NaN" or "unexpected token").
const GENERIC = new Set(["ظهور NaN", "خطأ صياغة", "فشل الشبكة"]);

const LIB = /node_modules|react-dom|webpack|internal\/|node:|chunk-|vendor|\/lib\/python|site-packages|<anonymous>|java\.|android\.|kotlin\.|dalvik\./i;
function frames(text) {
  const out = [];
  const add = (fn, file, line, col) => { if (out.length < 12) out.push({ fn: fn || "", file, line: +line, col: col ? +col : null, lib: LIB.test(file) }); };
  let m;
  const js = /at (?:(?:async )?([\w$.<>\[\] ]+?) \()?((?:[a-z]+:\/\/)?[^\s()]+?):(\d+):(\d+)\)?/g;
  while ((m = js.exec(text))) add(m[1], m[2], m[3], m[4]);
  const py = /File "([^"]+)", line (\d+)(?:, in (\S+))?/g;
  while ((m = py.exec(text))) add(m[3], m[1], m[2]);
  const jv = /at ([\w$.]+)\(([\w$]+\.(?:java|kt)):(\d+)\)/g;
  while ((m = jv.exec(text))) add(m[1], m[2], m[3]);
  if (!out.length) { const g = /([\w./\\-]+\.(?:m?js|jsx|tsx?|vue|py|java|kt|dart)):(\d+)(?::(\d+))?/g; while ((m = g.exec(text))) add("", m[1], m[2], m[3]); }
  return out;
}
function detectLang(text) {
  if (/Traceback \(most recent call last\)|File ".*", line \d+|\b(?:NameError|KeyError|IndexError|AttributeError|IndentationError|ModuleNotFoundError|ZeroDivisionError|ValueError)\b/.test(text)) return "Python";
  if (/\.(java|kt):\d+\)|Exception in thread|java\.lang\.|android\.|gradle|NullPointerException/i.test(text)) return "Java / Kotlin / Android";
  if (/\bTS\d{4}\b|does not exist on type|is not assignable to type/.test(text)) return "TypeScript";
  if (/SQLSTATE|relation ".*" does not exist|no such table|constraint/i.test(text)) return "SQL";
  if (/^(?:error|fatal|hint):|git (?:push|pull|merge)/im.test(text)) return "Git";
  return "JavaScript";
}
function analyze(text) {
  text = String(text || "").slice(0, 12000);
  const hits = [];
  for (const rule of RULES) { const m = text.match(rule.re); if (m) hits.push({ rule, m, at: m.index, gen: GENERIC.has(rule.t) }); }
  hits.sort((a, b) => (a.gen - b.gen) || (a.at - b.at));
  const fr = frames(text);
  const firstOwn = fr.find(f => !f.lib) || null;
  const firstLine = (text.split("\n").find(l => l.trim()) || "").trim().slice(0, 300);
  return { lang: detectLang(text), hits, frames: fr, firstOwn, summary: firstLine };
}

/* ===================== Lint engine ===================== */
// Replace strings, template literals, comments and regex literals with spaces (keeps line/col positions).
function mask(code) {
  let out = "", i = 0, prev = "";
  const n = code.length, blank = s => s.replace(/[^\n]/g, " ");
  while (i < n) {
    const c = code[i], d = code[i + 1];
    if (c === "/" && d === "/") { const e = code.indexOf("\n", i); const j = e < 0 ? n : e; out += blank(code.slice(i, j)); i = j; continue; }
    if (c === "/" && d === "*") { const e = code.indexOf("*/", i + 2); const j = e < 0 ? n : e + 2; out += blank(code.slice(i, j)); i = j; continue; }
    if (c === "'" || c === "\"" || c === "`") {
      let j = i + 1; while (j < n && code[j] !== c) { if (code[j] === "\\") j++; else if (c !== "`" && code[j] === "\n") break; j++; }
      out += c + blank(code.slice(i + 1, j)) + (j < n ? c : ""); i = j + 1; prev = "s"; continue;
    }
    if (c === "/" && !/[\w$)\]]/.test(prev)) {
      const r = /\/(?![*\/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])+\/[a-z]*/y; r.lastIndex = i; const m = r.exec(code);
      if (m) { out += "/" + blank(m[0].slice(1, -1)) + "/"; i += m[0].length; prev = "s"; continue; }
    }
    out += c; if (!/\s/.test(c)) prev = c; i++;
  }
  return out;
}
function brackets(masked) {
  const st = [], pair = { ")": "(", "]": "[", "}": "{" };
  let line = 1;
  for (const ch of masked) {
    if (ch === "\n") line++;
    else if ("([{".includes(ch)) st.push({ ch, line });
    else if (")]}".includes(ch)) {
      const top = st.pop();
      if (!top) return { line, msg: `قوس إغلاق <code>${ch}</code> زائد في السطر ${line}` };
      if (top.ch !== pair[ch]) return { line, msg: `القوس <code>${top.ch}</code> المفتوح في السطر ${top.line} أُغلق بـ <code>${ch}</code> في السطر ${line}` };
    }
  }
  if (st.length) { const t = st[st.length - 1]; return { line: t.line, msg: `القوس <code>${t.ch}</code> المفتوح في السطر ${t.line} لم يُغلق` }; }
  return null;
}
// [id, regex (on masked line unless raw), title, description, level, raw?]
const LINT = [
 ["offby", /for\s*\([^;]*;\s*\w+\s*<=\s*[\w.$]+\.length\b/, "فرق بواحد في الحلقة", "<code>&lt;= arr.length</code> يقرأ عنصرًا بعد النهاية (undefined). استخدم <code>&lt;</code>.", "bad"],
 ["assign-if", /\b(?:if|while)\s*\(\s*[\w$.\[\]]+\s*=(?![=>])\s*[^=]/, "إسناد داخل الشرط", "<code>if (x = 5)</code> يُسند ولا يقارن، والشرط صحيح دائمًا تقريبًا. استخدم <code>===</code>.", "bad"],
 ["eqnan", /[!=]==?\s*NaN\b|\bNaN\s*[!=]==?/, "مقارنة مع NaN", "<code>NaN</code> لا يساوي نفسه أبدًا. استخدم <code>Number.isNaN(x)</code>.", "bad"],
 ["typeof-array", /typeof\s+[\w$.]+\s*===?\s*['"]array['"]/, "typeof لا يعطي 'array'", "<code>typeof []</code> هو <code>'object'</code>. استخدم <code>Array.isArray(x)</code>.", "bad", true],
 ["typeof-null", /typeof\s+[\w$.]+\s*===?\s*['"]null['"]/, "typeof لا يعطي 'null'", "<code>typeof null</code> هو <code>'object'</code>. قارن بـ <code>x === null</code>.", "bad", true],
 ["map-parseint", /\.map\(\s*parseInt\s*\)/, "map(parseInt)", "map تمرر الفهرس كأساس لـ parseInt فتنتج NaN. اكتب <code>map(s =&gt; parseInt(s, 10))</code>.", "bad"],
 ["sort-nocmp", /\.sort\(\s*\)/, "sort بلا دالة مقارنة", "الترتيب الافتراضي نصي: <code>[10, 9, 1].sort()</code> يعطي <code>[1, 10, 9]</code>. للأرقام: <code>sort((a, b) =&gt; a - b)</code>.", "bad"],
 ["foreach-async", /\.forEach\(\s*async\b/, "async داخل forEach", "forEach لا ينتظر الوعود. استخدم <code>for...of</code> مع await أو <code>Promise.all(arr.map(...))</code>.", "bad"],
 ["fill-obj", /\.fill\(\s*(?:\{|\[)/, "fill بكائن مشترك", "<code>new Array(3).fill({})</code> يضع <b>نفس</b> الكائن في كل الخانات. استخدم <code>Array.from({length: 3}, () =&gt; ({}))</code>.", "bad"],
 ["innerhtml", /\.(?:innerHTML|outerHTML)\s*\+?=(?!=)|insertAdjacentHTML\s*\(/, "إدراج HTML (خطر XSS)", "إن احتوت القيمة على مدخل مستخدم فهذه ثغرة حقن. استخدم <code>textContent</code> أو عقّم المدخل.", "bad"],
 ["eval", /(?:^|[^\w$.])eval\s*\(|new\s+Function\s*\(/, "eval / new Function", "تنفيذ نص كشيفرة خطير أمنيًا وبطيء. غالبًا يوجد بديل آمن مثل <code>JSON.parse</code>.", "bad"],
 ["settimeout-str", /set(?:Timeout|Interval)\(\s*['"`]/, "مؤقت بنص", "يعمل مثل eval. مرّر دالة.", "bad", true],
 ["fetch-noawait", /(?:^|[^\w$.])(?:const|let|var)\s+\w+\s*=\s*fetch\(/, "نسيان await مع fetch", "المتغير سيكون وعدًا لا استجابة. أضف <code>await</code>.", "bad"],
 ["secret", /(?:api[_-]?key|secret|token|passw(?:or)?d)\w*\s*[:=]\s*['"`][^'"`\s]{8,}['"`]/i, "سر مكتوب في الشيفرة", "مفاتيح API وكلمات المرور في شيفرة العميل يمكن لأي أحد قراءتها. انقلها للخادم.", "bad", true],
 ["getyear", /\.getYear\(\)/, "getYear قديمة", "ترجع السنة ناقص 1900. استخدم <code>getFullYear()</code>.", "bad"],
 ["delete-arr", /\bdelete\s+[\w$.]+\[/, "delete على عنصر مصفوفة", "يترك ثغرة <code>empty</code> ولا يغيّر الطول. استخدم <code>splice</code> أو <code>filter</code>.", "warn"],
 ["loose-eq", /[^=!<>]==[^=]|[^=!]!=[^=]/, "مقارنة غير صارمة", "<code>==</code> و<code>!=</code> يحوّلان الأنواع ضمنيًا (<code>0 == ''</code> صحيح!). استخدم <code>===</code> و<code>!==</code>.", "warn"],
 ["var", /(?:^|[^\w$.])var\s+[\w$]/, "استخدام var", "<code>var</code> نطاقه الدالة ويُرفع، ويسبب أخطاء الإغلاق في الحلقات. استخدم <code>let</code>/<code>const</code>.", "warn"],
 ["empty-catch", /catch\s*(?:\([^)]*\))?\s*\{\s*\}/, "catch فارغ", "ابتلاع الأخطاء بصمت يحوّلها إلى ألغاز. سجّل الخطأ على الأقل.", "warn"],
 ["for-in-arr", /for\s*\(\s*(?:const|let|var)\s+\w+\s+in\s+\w*(?:arr|list|items|array|rows|nums|values)\w*\s*\)/i, "for...in على مصفوفة", "for...in يمر على المفاتيح كنصوص (وعلى الخصائص الموروثة). استخدم <code>for...of</code>.", "warn"],
 ["reduce-noinit", /\.reduce\(\s*(?:\([^)]*\)|\w+)\s*=>\s*[^,()]*(?:\([^()]*\))?[^,()]*\)/, "reduce بلا قيمة ابتدائية", "يرمي TypeError على مصفوفة فارغة. أضف القيمة الابتدائية: <code>reduce(fn, 0)</code>.", "warn"],
 ["while-true", /while\s*\(\s*(?:true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/, "حلقة لا نهائية مقصودة", "تأكد من وجود break يُبلغ دائمًا، وإلا ستتجمد الصفحة.", "warn"],
 ["json-parse", /JSON\.parse\(/, "JSON.parse بلا حماية", "يرمي SyntaxError عند نص غير صالح. غلّفه بـ try/catch إن كان المصدر خارجيًا.", "info"],
 ["random-token", /Math\.random\(\)[^;\n]*(?:token|id|key|secret|otp|code)|(?:token|secret|otp)\w*\s*=.*Math\.random/i, "Math.random للأمان", "غير آمن تشفيريًا. استخدم <code>crypto.getRandomValues</code> أو <code>crypto.randomUUID()</code>.", "warn", true],
 ["http", /['"`]http:\/\/(?!localhost|127\.0\.0\.1|10\.|192\.168\.)/, "رابط HTTP غير مشفّر", "البيانات تُرسل بلا تشفير، وأندرويد يمنعها افتراضيًا. استخدم https.", "warn", true],
 ["parseint-radix", /parseInt\(\s*[^,()]+\)/, "parseInt بلا أساس", "حدد الأساس دائمًا: <code>parseInt(s, 10)</code>.", "info"],
 ["or-default", /\|\|\s*(?:0|''|""|false)\b/, "|| مع قيمة افتراضية", "<code>||</code> يستبدل 0 و'' أيضًا. إن كانت قيمًا صالحة استخدم <code>??</code>.", "info", true],
 ["float-money", /(?:price|amount|total|cost|balance)\w*\s*[+\-*]=?\s*[\w.]*\d\.\d|toFixed\(/i, "حساب مالي بأرقام عشرية", "الأعداد العشرية تقريبية (<code>0.1 + 0.2</code>). احسب بأصغر وحدة كأعداد صحيحة، وقرّب عند العرض فقط.", "info"],
 ["localstorage", /localStorage\.setItem\(/, "localStorage قد يفشل", "قد يرمي QuotaExceededError أو يفشل في الوضع الخاص. غلّفه بـ try/catch.", "info"],
 ["console", /console\.(?:log|debug)\(/, "console.log متروك", "احذف الطباعة التشخيصية قبل النشر.", "info"],
 ["debugger", /(?:^|[^\w$])debugger\s*;?/, "debugger متروك", "سيوقف التنفيذ عند فتح أدوات المطوّر. احذفه قبل النشر.", "warn"]
];
function lint(code) {
  code = String(code || "").slice(0, 40000);
  const res = { syntax: null, brackets: null, issues: [], score: 100, stats: { lines: 0, bad: 0, warn: 0, info: 0 } };
  if (!code.trim()) return res;
  const masked = mask(code), mLines = masked.split("\n"), rLines = code.split("\n");
  res.stats.lines = rLines.length;
  res.brackets = brackets(masked);
  try { new Function(code); }          // parse only — never invoked
  catch (e) {
    let ok = false;
    try { new Function("return async function(){\n" + code + "\n}"); ok = true; } catch (e2) {}
    if (!ok && !/^\s*(?:import|export)\b/m.test(code)) res.syntax = (e.name || "SyntaxError") + ": " + e.message;
  }
  for (const [id, re, t, d, lv, raw] of LINT) {
    const src = raw ? rLines : mLines, lines = [];
    src.forEach((l, i) => { if (re.test(l)) lines.push(i + 1); });
    if (lines.length) res.issues.push({ id, t, d, lv, lines });
  }
  const ord = { bad: 0, warn: 1, info: 2 }; res.issues.sort((a, b) => ord[a.lv] - ord[b.lv]);
  for (const x of res.issues) res.stats[x.lv]++;
  const pen = res.issues.reduce((s, x) => s + (x.lv === "bad" ? 14 : x.lv === "warn" ? 6 : 2) * Math.min(x.lines.length, 3), 0);
  res.score = Math.max(0, Math.round(100 - pen - (res.syntax || res.brackets ? 35 : 0)));
  return res;
}

root.ProTools = { analyze, lint, mask, brackets, frames, detectLang, RULES, LINT };
})(typeof window !== "undefined" ? window : globalThis);
