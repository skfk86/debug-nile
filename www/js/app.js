/* Debug Nile — app core v2 */
(function () {
"use strict";
const P = window.DN_PLUS;
const $ = id => document.getElementById(id);
const esc = window.escHtml;
const ico = p => `<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;
const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const strip = h => String(h).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const I = {
  home:"M4 11l8-7 8 7v9H4z", learn:"M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
  pro:"M3 8l4 4 5-7 5 7 4-4-2 11H5z", me:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  check:"M5 13l4 4L19 7", chev:"M15 6l-6 6 6 6", code:"M8 6l-5 6 5 6M16 6l5 6-5 6", lock:"M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  bug:"M8 8a4 4 0 0 1 8 0v2H8zM6 10h12v5a6 6 0 0 1-12 0zM12 10v11M3 13h3M18 13h3M4 7l3 2M20 7l-3 2M4 20l3-2M20 20l-3-2",
  scan:"M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10",
  review:"M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2", exam:"M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  kit:"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z",
  map:"M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14", fire:"M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z",
  star:"M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z", info:"M12 8v.01M11 12h1v5h1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  tip:"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z", warn:"M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  clock:"M12 6v6l4 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", target:"M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
};

/* ===================== Content assembly ===================== */
const ALL = CH;                       // CH (from data.js) is extended in place
P.NEW.forEach(c => ALL.push(c));
P.PY2.forEach(c => ALL.push(c));
const TRACKS = TR.concat(P.TR2);
const PRO_IDS = new Set(P.TR2.filter(t => t.pro).flatMap(t => t.ids));
ALL.forEach(c => { if (PRO_IDS.has(c.id)) c.pro = true; if (!c.cat) c.cat = c.lang === "py" ? "بايثون" : "عام"; });
ALL.sort((x, y) => x.d - y.d);
const byId = id => ALL.find(c => c.id === id);
const RANKS = ["متدرّب", "مصحّح", "صائد أخطاء", "محقق الشيفرة", "مهندس النيل", "حارس الشيفرة", "أسطورة التنقيح"];
const AC = [
  {id:"first",t:"أول إصلاح",s:"أصلح أول خطأ",g:1,p:a=>a.n,ic:I.check},
  {id:"half",t:"في منتصف النهر",s:"أصلح ٥ أخطاء",g:5,p:a=>a.n,ic:"M3 12c3-4 6 4 9 0s6 4 9 0"},
  {id:"ten",t:"عشرة إصلاحات",s:"أصلح ١٠ أخطاء",g:10,p:a=>a.n,ic:"M12 3v18M3 12h18"},
  {id:"twenty",t:"عشرون إصلاحًا",s:"أصلح ٢٠ خطأً",g:20,p:a=>a.n,ic:"M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"},
  {id:"fifty",t:"صائد محترف",s:"أصلح ٥٠ خطأً",g:50,p:a=>a.n,ic:I.bug},
  {id:"all",t:"سيّد النيل",s:"أصلح كل التحديات",g:ALL.length,p:a=>a.n,ic:I.star},
  {id:"clean",t:"بدون تلميح",s:"أصلح ١٠ أخطاء دون تلميح",g:10,p:a=>a.clean,ic:I.tip},
  {id:"acc",t:"تصويب دقيق",s:"أصلح ١٠ أخطاء من أول محاولة",g:10,p:a=>a.first,ic:I.target},
  {id:"str3",t:"ثلاثة أيام متتالية",s:"حافظ على سلسلة ٣ أيام",g:3,p:a=>a.streak,ic:I.fire},
  {id:"str7",t:"أسبوع كامل",s:"حافظ على سلسلة ٧ أيام",g:7,p:a=>a.streak,ic:I.fire},
  {id:"track",t:"خريج مسار",s:"أنهِ مسارًا كاملًا",g:1,p:a=>a.tdone,ic:"M5 21V4M5 4h11l-2 4 2 4H5"},
  {id:"hard",t:"قاهر الصعب",s:"أصلح ٥ تحديات صعبة",g:5,p:a=>a.hard,ic:"M4 20l6-14 4 8 2-4 4 10z"},
  {id:"scholar",t:"طالب علم",s:"أنهِ ٥ دروس في الأكاديمية",g:5,p:a=>a.lessons,ic:I.learn},
  {id:"exam",t:"ناجح بامتياز",s:"اجتز اختبارًا",g:1,p:a=>a.exams,ic:I.exam},
  {id:"sec",t:"حارس الأمان",s:"أصلح كل تحديات الأمان",g:5,p:a=>a.sec,ic:"M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"}
];

/* ===================== State ===================== */
const K = "debugnile.v1";
const DEF = () => ({ v:2, solved:{}, att:0, ok:0, days:{}, xp:0, unl:[], set:{fs:14,hap:true,snd:true,keys:true}, mist:{}, lessons:{}, exams:{}, an:{} });
function loadState() {
  let s;
  try { s = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { s = null; }
  const d = DEF();
  if (!s || typeof s !== "object") return d;
  const obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
  const num = x => Number.isFinite(x) && x >= 0 ? x : 0;
  return {
    v:2, solved:obj(s.solved), att:num(s.att), ok:num(s.ok), days:obj(s.days), xp:num(s.xp),
    unl:Array.isArray(s.unl) ? s.unl.filter(x => typeof x === "string") : [],
    set:Object.assign(d.set, obj(s.set)), mist:obj(s.mist), lessons:obj(s.lessons), exams:obj(s.exams), an:obj(s.an)
  };
}
let S = loadState();
const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { toast("تعذّر حفظ التقدم: مساحة التخزين ممتلئة"); } };
const dk = d => { const x = new Date(d); return x.getFullYear() + "-" + (x.getMonth() + 1) + "-" + x.getDate(); };
const today = () => dk(new Date());
function streak() { let n = 0, d = new Date(); if (!S.days[dk(d)]) d.setDate(d.getDate() - 1); while (S.days[dk(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function agg() {
  const v = Object.values(S.solved);
  return { n:v.length, clean:v.filter(x => !x.h).length, first:v.filter(x => x.a === 1).length,
    hard:ALL.filter(c => c.d === 3 && S.solved[c.id]).length, streak:streak(),
    tdone:TRACKS.filter(t => t.ids.every(id => S.solved[id])).length,
    lessons:Object.keys(S.lessons).length, exams:Object.values(S.exams).filter(e => e.passed).length,
    sec:ALL.filter(c => c.cat === "أمان" && S.solved[c.id]).length };
}
function lvl() { const l = Math.floor(S.xp / 150); return { l:l + 1, p:Math.round((S.xp % 150) / 1.5), x:S.xp % 150, r:RANKS[Math.min(l, RANKS.length - 1)] }; }
const pro = () => window.Premium && Premium.isPro();
const buzz = n => { if (S.set.hap && navigator.vibrate) navigator.vibrate(n); };
let tt; function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2800); }
let actx; function beep(ok) {
  if (!S.set.snd) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [523, 659, 784] : [220, 180];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .09;
      o.frequency.value = f; o.type = ok ? "triangle" : "sine"; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .25); });
  } catch (e) {}
}

/* ===================== Confetti ===================== */
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("fx"), x = c.getContext("2d"), dpr = devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
  const cols = ["#2EC4B6", "#F4B740", "#3DDC97", "#A78BFA", "#7CC4FF", "#FF9E80"];
  const ps = [...Array(110)].map(() => ({ x:innerWidth / 2 + (Math.random() - .5) * 60, y:innerHeight * .55, vx:(Math.random() - .5) * 13, vy:-Math.random() * 15 - 6,
    r:Math.random() * 6 + 3, c:cols[Math.random() * cols.length | 0], a:Math.random() * 6, va:(Math.random() - .5) * .4 }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - f / 110); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (++f < 110) requestAnimationFrame(tick); else x.clearRect(0, 0, innerWidth, innerHeight);
  })();
}
function countUp(el, to, ms = 900) {
  if (!el) return; const t0 = performance.now();
  (function f(t) { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = ar(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); })(t0);
}

/* ===================== Navigation stack ===================== */
const stack = [];   // open layer ids
function pushLayer(id) { $(id).classList.add("open"); stack.push(id); history.pushState({ l:id }, ""); }
function popLayer() {
  const id = stack.pop(); if (!id) return false;
  $(id).classList.remove("open");
  if (id === "ex") stopExam();
  if (id === "ch" || id === "ls") refreshUnder();
  return true;
}
function refreshUnder() { const top = stack[stack.length - 1]; if (top === "tool" && toolRedraw) toolRedraw(); render(true); }
window.addEventListener("popstate", () => {
  if ($("sheet").classList.contains("on")) return sheetClose();
  if ($("dr").classList.contains("on")) return drOpen(false);
  popLayer();
});
function back() { history.back(); }

/* ===================== Tabs & views ===================== */
let tab = "home", filt = "all", learnSeg = "tracks";
const TABS = [["home", "الرئيسية", I.home], ["learn", "تعلّم", I.learn], ["pro", "أدوات Pro", I.pro], ["me", "ملفي", I.me]];
function nav() {
  $("nav").innerHTML = TABS.map(t => `<button class="${t[0] === tab ? "on" : ""}" data-t="${t[0]}"><span class="ni">${ico(t[2])}</span><span>${t[1]}</span>${t[0] === "pro" && !pro() ? '<span class="badge">PRO</span>' : ""}</button>`).join("");
}
const diff = d => [1, 2, 3].map(i => `<i class="${i <= d ? "f" : ""}"></i>`).join("");
const locked = c => c.pro && !pro();
function chCard(c, n, tk) {
  const s = S.solved[c.id], lk = locked(c);
  return `<button class="card ${lk ? "locked" : ""}" data-c="${c.id}" ${tk ? `data-tk="${tk}"` : ""}><div class="ico ${s ? "done" : ""}">${s ? ico(I.check) : lk ? ico(I.lock) : ar(n)}</div><div class="t"><b>${c.title}</b><small>${s ? "تم الإصلاح" : `${c.lang === "py" ? "بايثون" : c.cat} • +${ar(c.xp)} نقطة`}</small></div><div class="diff">${diff(c.d)}</div></button>`;
}
function dailyPick() {
  const pool = ALL.filter(c => !locked(c));
  let h = 0; for (const ch of today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}
function nextUn(track) {
  if (track) { const t = TRACKS.find(x => x.id === track); return t.ids.map(byId).find(c => c && !S.solved[c.id] && !locked(c)) || null; }
  return ALL.find(c => !S.solved[c.id] && !locked(c) && c.lang !== "py") || ALL.find(c => !S.solved[c.id] && !locked(c)) || null;
}

function home() {
  const v = lvl(), a = agg(), next = nextUn(), daily = dailyPick(), dDone = S.solved[daily.id] && S.solved[daily.id].day === today();
  const C = 2 * Math.PI * 42;
  const mistOpen = Object.entries(S.mist).filter(([id, m]) => !m.fixed && byId(id)).length;
  let h = `<div class="stagger">
  <div class="hero"><div class="ring"><svg viewBox="0 0 96 96"><circle class="bgc" cx="48" cy="48" r="42"/><circle class="fg" id="ringFg" cx="48" cy="48" r="42" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="in"><div><b id="lvN">${ar(v.l)}</b><small>المستوى</small></div></div></div>
   <div class="info"><span class="rank">${ico(I.star)}${v.r}</span><div class="lvl"><span id="xpN">${ar(S.xp)}</span> نقطة</div><div class="xp">${ar(150 - v.x)} نقطة للمستوى التالي</div></div>
   <svg class="waves" viewBox="0 0 800 46" preserveAspectRatio="none"><path d="M0 26 Q50 10 100 26 T200 26 T300 26 T400 26 T500 26 T600 26 T700 26 T800 26 V46 H0Z" fill="#2EC4B622"/></svg></div>
  <div class="stats3"><div class="stat"><b>${ar(a.n)}</b><small>من ${ar(ALL.length)} تحدٍّ</small></div><div class="stat"><b>${ar(a.streak)}</b><small>أيام متتالية</small></div><div class="stat"><b>${ar(S.att ? Math.round(S.ok / S.att * 100) : 0)}٪</b><small>الدقة</small></div></div>`;
  h += `<h2>تحدي اليوم <small>${dDone ? "أنجزته ✓" : "+٢٠ نقطة إضافية"}</small></h2>
  <button class="card feat" data-c="${daily.id}" data-daily="1"><div class="ico">${ico(I.fire)}</div><div class="t"><span class="tagx">${daily.lang === "py" ? "Python" : "JavaScript"}</span><b>${daily.title}</b><small>${daily.cat}</small></div><div class="diff">${diff(daily.d)}</div></button>`;
  h += `<h2>أدواتك</h2><div class="tools">
   <button class="tool" data-tool="analyzer"><div class="ico pro">${ico(I.scan)}</div><b>محلل الأخطاء</b><small>الصق الرسالة</small>${pro() ? "" : '<span class="lk">PRO</span>'}</button>
   <button class="tool" data-tool="review"><div class="ico bad">${ico(I.review)}</div><b>مراجعة أخطائي</b><small>${mistOpen ? ar(mistOpen) + " بانتظارك" : "لا شيء الآن"}</small>${pro() ? "" : '<span class="lk">PRO</span>'}</button>
   <button class="tool" data-tool="exams"><div class="ico gold">${ico(I.exam)}</div><b>الاختبارات</b><small>شهادات مستوى</small></button></div>`;
  if (next) h += `<h2>تابع من حيث توقفت</h2>${chCard(next, ALL.indexOf(next) + 1)}`;
  const cats = ["all", ...new Set(ALL.map(c => c.cat))];
  h += `<h2>كل التحديات <small>${ar(ALL.length)}</small></h2><div class="fl">${cats.map(k => `<button class="${k === filt ? "on" : ""}" data-fl="${esc(k)}">${k === "all" ? "الكل" : k}</button>`).join("")}</div>`;
  h += `</div><div class="stagger" id="list">` + ALL.filter(c => filt === "all" || c.cat === filt).map(c => chCard(c, ALL.indexOf(c) + 1)).join("") + `</div>`;
  $("view").innerHTML = `<div class="page">${h}</div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => { const r = $("ringFg"); if (r) r.style.strokeDashoffset = C * (1 - Math.max(v.p, 3) / 100); countUp($("xpN"), S.xp); }));
}

function learn() {
  let h = `<div class="seg"><button class="${learnSeg === "tracks" ? "on" : ""}" data-seg="tracks">المسارات</button><button class="${learnSeg === "academy" ? "on" : ""}" data-seg="academy">الأكاديمية</button></div>`;
  if (learnSeg === "tracks") {
    h += `<p class="sub" style="margin:10px 0 6px">كل مسار يجمع تحديات في موضوع واحد، من الأسهل إلى الأصعب.</p><div class="stagger">` +
      TRACKS.map(t => { const d = t.ids.filter(id => S.solved[id]).length, n = t.ids.length, lk = t.pro && !pro();
        return `<button class="card ${lk ? "locked" : ""}" data-tr="${t.id}"><div class="ico ${d === n ? "done" : ""}">${ico(d === n ? I.check : t.ic)}</div><div class="t"><b>${t.t}</b><small>${t.d}</small><div class="bar" style="margin-top:8px"><i style="width:${d / n * 100}%"></i></div></div><small class="muted">${ar(d)}/${ar(n)}</small></button>`; }).join("") + `</div>`;
  } else {
    const done = Object.keys(S.lessons).length;
    h += `<p class="sub" style="margin:10px 0 6px">دروس مركّزة تبني عقلية المحترف: منهجية، أدوات، وأنماط الأخطاء الحقيقية. أنهيت ${ar(done)} من ${ar(P.LESSONS.length)}.</p><div class="stagger">` +
      P.LESSONS.map((l, i) => { const d = S.lessons[l.id], lk = l.pro && !pro();
        return `<button class="card ${lk ? "locked" : ""}" data-lesson="${l.id}"><div class="ico ${d ? "done" : "gold"}">${ico(d ? I.check : l.ic)}</div><div class="t"><b>${ar(i + 1)}. ${l.t}</b><small>${ar(l.min)} دقائق • ${["", "مبتدئ", "متوسط", "متقدم"][l.lvl]}</small></div>${ico(I.chev)}</button>`; }).join("") + `</div>`;
  }
  $("view").innerHTML = `<div class="page">${h}</div>`;
}

function proTab() {
  const p = pro();
  let h = `<div class="stagger">`;
  if (!p) h += `<div class="hero" style="background:linear-gradient(150deg,#241A45,#111A2E);border-color:#A78BFA55"><div class="info"><span class="rank" style="color:var(--pro);background:#A78BFA1A;border-color:#A78BFA44">${ico(I.pro)} Debug Nile Pro</span><div class="lvl">كن محترف التنقيح</div><div class="xp">محلل أخطاء ذكي، مراجعة شيفرة، اختبارات بشهادات، ٤ مسارات متقدمة، ١١ درسًا احترافيًا، وبدون إعلانات.</div><button class="btn prob" data-paywall style="width:100%;margin-top:14px">اكتشف Pro</button></div></div>`;
  else h += `<div class="hero" style="background:linear-gradient(150deg,#241A45,#111A2E);border-color:#A78BFA55"><div class="info"><span class="rank" style="color:var(--pro);background:#A78BFA1A;border-color:#A78BFA44">${ico(I.check)} أنت مشترك في Pro</span><div class="lvl">كل الأدوات مفتوحة</div><div class="xp">شكرًا لدعمك تطوير Debug Nile.</div></div></div>`;
  const tools = [
    ["analyzer", I.scan, "pro", "محلل الأخطاء", "الصق أي رسالة خطأ أو Traceback من JS أو بايثون أو أندرويد، واحصل على السبب وخطوات الحل ومثال.", !p ? `٣ تحليلات مجانية يوميًا` : ""],
    ["lint", I.bug, "gold", "مراجعة الشيفرة", "الصق شيفرة جافاسكربت ليُفحص بناؤها ويُكشف أكثر من ٢٠ نمطًا خطيرًا أو خاطئًا.", ""],
    ["review", I.review, "bad", "مراجعة أخطائي", "التحديات التي تعثرت فيها تعود لك بتكرار متباعد حتى تتقنها.", ""],
    ["exams", I.exam, "", "الاختبارات والشهادات", "اختبارات مؤقتة بأسئلة عشوائية لقياس مستواك الحقيقي.", ""]
  ];
  h += tools.map(t => `<button class="card ${(!p && t[0] !== "exams" && t[0] !== "analyzer") ? "locked" : ""}" data-tool="${t[0]}"><div class="ico ${t[2]}">${ico(t[1])}</div><div class="t"><b>${t[3]}</b><small>${t[4]}${t[5] ? "<br>" + t[5] : ""}</small></div>${ico(I.chev)}</button>`).join("");
  h += `</div>`;
  if (p) h += `<button class="set" data-manage><div class="t"><b>إدارة الاشتراك</b><small>عبر Google Play</small></div>${ico(I.chev)}</button>`;
  $("view").innerHTML = `<div class="page">${h}</div>`;
}

function me() {
  const a = agg(), days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { n:S.days[dk(d)] || 0, w:["ح", "ن", "ث", "ر", "خ", "ج", "س"][d.getDay()] }; });
  const mx = Math.max(1, ...days.map(d => d.n));
  const times = Object.values(S.solved).map(x => x.t).filter(Number.isFinite), avg = times.length ? Math.round(times.reduce((x, y) => x + y, 0) / times.length) : 0;
  const cats = [...new Set(ALL.map(c => c.cat))].map(k => { const cs = ALL.filter(c => c.cat === k); return { k, d:cs.filter(c => S.solved[c.id]).length, n:cs.length }; });
  const sw = (k, t, s) => `<button class="set" data-s="${k}"><div class="t"><b>${t}</b><small>${s}</small></div><div class="sw ${S.set[k] ? "on" : ""}"></div></button>`;
  const h = `<div class="stagger"><h2 style="margin-top:8px">نشاط الأسبوع</h2><div class="weekbars">${days.map((d, i) => `<div class="${i === 6 ? "today" : ""}">${d.n ? ar(d.n) : ""}<span style="height:${d.n / mx * 100}%;animation-delay:${i * .05}s"></span>${d.w}</div>`).join("")}</div>
  <h2>أداؤك</h2><div class="grid2">
   <div class="stat"><b>${ar(S.att ? Math.round(S.ok / S.att * 100) : 0)}٪</b><small>دقة المحاولات</small></div><div class="stat"><b>${ar(S.att)}</b><small>إجمالي المحاولات</small></div>
   <div class="stat"><b>${ar(avg)} ث</b><small>متوسط وقت الحل</small></div><div class="stat"><b>${ar(a.clean)}</b><small>حلول بلا تلميح</small></div>
   <div class="stat"><b>${ar(a.lessons)}</b><small>دروس مكتملة</small></div><div class="stat"><b>${ar(a.exams)}</b><small>اختبارات ناجحة</small></div></div>
  <h2>إتقانك حسب الموضوع</h2>${cats.map(c => `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:6px"><span>${c.k}</span><span class="muted">${ar(c.d)}/${ar(c.n)}</span></div><div class="bar"><i style="width:${c.d / c.n * 100}%"></i></div></div>`).join("")}
  <h2>الإنجازات <small>${ar(S.unl.length)} من ${ar(AC.length)}</small></h2>${AC.map(x => { const p = Math.min(x.p(a), x.g), on = S.unl.includes(x.id); return `<div class="ach ${on ? "on" : ""}"><div class="ic">${ico(x.ic)}</div><div class="t"><b>${x.t}</b><small>${x.s}</small><div class="bar"><i style="width:${p / x.g * 100}%"></i></div></div><small class="muted">${ar(p)}/${ar(x.g)}</small></div>`; }).join("")}
  <h2>الإعدادات</h2>
  <div class="set"><div class="t"><b>حجم خط الشيفرة</b><small>${ar(S.set.fs)} بكسل</small></div><div class="stp"><button data-f="-1">−</button><button data-f="1">+</button></div></div>
  ${sw("keys", "شريط الرموز", "أزرار سريعة للأقواس والرموز فوق لوحة المفاتيح")}${sw("hap", "الاهتزاز", "عند نجاح الإصلاح أو فشله")}${sw("snd", "الصوت", "نغمة قصيرة عند التحقق")}
  ${pro() ? "" : `<button class="set" data-restore><div class="t"><b>استعادة المشتريات</b><small>إن كنت مشتركًا على جهاز آخر</small></div>${ico(I.chev)}</button>`}
  ${window.__priv ? `<button class="set" data-priv><div class="t"><b>خيارات الخصوصية والإعلانات</b><small>تعديل موافقتك على الإعلانات</small></div></button>` : ""}
  <button class="set" data-reset><div class="t"><b class="danger">مسح كل التقدم</b><small>يحذف النقاط والإنجازات والإحصائيات</small></div></button></div>`;
  $("view").innerHTML = `<div class="page">${h}</div>`;
}

function render(keepScroll) {
  nav(); const st = $("view").scrollTop;
  ({ home, learn, pro:proTab, me })[tab]();
  $("sn").textContent = ar(streak()); $("proPill").hidden = !pro();
  $("view").scrollTop = keepScroll ? st : 0;
}

/* ===================== Editor ===================== */
const KEYS = ["⇥", "{", "}", "(", ")", "[", "]", ";", "=", "=>", "'", "\"", "`", "<", ">", "!", "&&", "||", ".", ",", "?.", "??", "+", "-"];
const PAIRS = { "(": ")", "[": "]", "{": "}", "'": "'", "\"": "\"", "`": "`" };
function paint() {
  const h = $("hl"), c = $("code");
  h.innerHTML = hl(c.value) + "\n ";
  const n = c.value.split("\n").length, curLine = c.value.slice(0, c.selectionStart).split("\n").length;
  let g = ""; for (let i = 1; i <= n; i++) g += `<div class="${i === curLine ? "cur" : ""}">${i}</div>`;
  $("gut").innerHTML = g; sync();
}
function sync() { const c = $("code"); $("hl").scrollTop = c.scrollTop; $("hl").scrollLeft = c.scrollLeft; $("gut").scrollTop = c.scrollTop; }
function insert(txt, caretBack = 0) {
  const t = $("code"), s = t.selectionStart, e = t.selectionEnd;
  t.focus();
  // execCommand keeps the native undo stack where supported
  if (!document.execCommand || !document.execCommand("insertText", false, txt)) { t.value = t.value.slice(0, s) + txt + t.value.slice(e); }
  t.selectionStart = t.selectionEnd = s + txt.length - caretBack; paint();
}
function onKey(e) {
  const t = e.target, s = t.selectionStart, v = t.value;
  if (e.key === "Tab") { e.preventDefault(); insert("  "); return; }
  if (e.key === "Enter") {
    e.preventDefault();
    const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s), ind = line.match(/^\s*/)[0];
    const open = /[{[(:]\s*$/.test(line), close = /^[}\])]/.test(v.slice(s));
    if (open && close) { insert("\n" + ind + "  \n" + ind, ind.length + 1); }
    else insert("\n" + ind + (open ? "  " : ""));
    return;
  }
  if (PAIRS[e.key] && s === t.selectionEnd) {
    const nx = v[s];
    if ((e.key === "'" || e.key === "\"" || e.key === "`") && nx === e.key) { e.preventDefault(); t.selectionStart = t.selectionEnd = s + 1; return; }
    if (!nx || /[\s)\]};,]/.test(nx)) { e.preventDefault(); insert(e.key + PAIRS[e.key], 1); return; }
  }
  if (/^[)\]}]$/.test(e.key) && v[s] === e.key) { e.preventDefault(); t.selectionStart = t.selectionEnd = s + 1; return; }
  if (e.key === "Backspace" && s === t.selectionEnd && s > 0 && PAIRS[v[s - 1]] === v[s]) { e.preventDefault(); t.selectionStart = s - 1; t.selectionEnd = s + 1; insert(""); }
}

/* ===================== Challenge flow ===================== */
let cur = null, t0 = 0, tries = 0, hinted = false, sel = null, ord = [], curTrack = null, revealed = false, isDaily = false, solvedNow = false;
function openCh(id, tk, daily) {
  const c = byId(id); if (!c) return;
  if (locked(c)) return paywall("هذا التحدي جزء من المسارات المتقدمة في Pro.");
  cur = c; tries = 0; hinted = false; revealed = false; solvedNow = false; t0 = Date.now(); curTrack = tk || null; isDaily = !!daily;
  $("chT").textContent = c.title; $("chD").innerHTML = diff(c.d);
  const mc = c.kind === "mc";
  $("chTask").innerHTML = `<span class="tag ${mc ? "py" : "js"}">${mc ? "Python" : "JavaScript"}</span>` + c.desc;
  $("code").value = c.code; paint(); $("code").scrollTop = 0; $("code").scrollLeft = 0; sync();
  $("hint").innerHTML = ""; $("res").innerHTML = "";
  $("hintBtn").textContent = "تلميح"; setRun(mc ? "تحقق من الإجابة" : "تشغيل الاختبارات"); $("runBtn").dataset.next = "";
  $("edBox").style.display = mc ? "none" : ""; $("mc").style.display = mc ? "block" : "none"; sel = null;
  $("keys").style.display = S.set.keys ? "" : "none";
  $("keys").innerHTML = KEYS.map(k => `<button data-key="${esc(k)}">${esc(k)}</button>`).join("");
  if (mc) {
    $("mc").innerHTML = c.code.split("\n").map((l, i) => `<div class="ln"><i>${i + 1}</i><span>${hl(l, true) || " "}</span></div>`).join("");
    ord = shuffle([...c.opts.keys()]);
    $("opts").innerHTML = ord.map((k, j) => `<button class="opt" data-o="${j}"><span class="k">${"أبجد"[j]}</span><span>${c.opts[k]}</span></button>`).join("");
  } else { $("opts").innerHTML = ""; $("mc").innerHTML = ""; }
  $("ch").querySelector(".body").scrollTop = 0;
  if (!stack.includes("ch")) pushLayer("ch");
}
function setRun(txt, busy) { $("runBtn").innerHTML = busy ? `<span class="spin"></span>${txt}` : txt; $("runBtn").disabled = !!busy; }
function noteMistake(c) { const m = S.mist[c.id] || { n:0 }; m.n++; m.last = Date.now(); m.fixed = false; m.due = Date.now(); S.mist[c.id] = m; }

async function run() {
  if ($("runBtn").dataset.next) {
    try { if (!pro() && window.Ads) Ads.onNaturalBreak(); } catch (e) {}
    const ct = curTrack, n = nextUn(ct);
    if (n) openCh(n.id, ct); else back();
    return;
  }
  if (cur.kind === "mc") return runMc();
  tries++; S.att++; setRun("جارٍ التشغيل…", true);
  const r = await Sandbox.run(cur, $("code").value);
  setRun("تشغيل الاختبارات");
  const rows = [];
  let pass = false;
  if (r.timeout) rows.push(`<div class="sum f">${ico(I.clock)}توقّف التنفيذ بعد ٤ ثوانٍ: حلقة لا نهائية أو شيفرة بطيئة جدًا.</div>`);
  else if (r.syntax) rows.push(`<div class="sum f">${ico(I.warn)}الشيفرة لا تعمل</div><div class="row f"><i>✗</i><span>${esc(r.syntax)}</span></div>`);
  else {
    const ok = r.rows.filter(x => x.ok).length; pass = ok === r.rows.length && ok > 0;
    rows.push(`<div class="sum ${pass ? "p" : "f"}">${ico(pass ? I.check : I.warn)}${pass ? "نجحت كل الاختبارات" : `نجح ${ar(ok)} من ${ar(r.rows.length)} اختبارات`}</div>`);
    r.rows.forEach((x, i) => rows.push(`<div class="row ${x.ok ? "p" : "f"}" style="animation-delay:${i * .06}s"><i>${x.ok ? "✓" : "✗"}</i><span>${esc(x.call)}${x.ok ? "" : `<br>→ ${esc(x.got)}<br><span style="opacity:.7">expected ${esc(x.exp)}</span>`}</span></div>`));
  }
  if (r.logs && r.logs.length) rows.push(`<div class="console">${esc(r.logs.join("\n"))}</div>`);
  $("res").innerHTML = rows.join("");
  $("res").scrollIntoView({ behavior:"smooth", block:"nearest" });
  if (!pass) { fail(); return; }
  win();
}
function fail() { beep(0); buzz([60, 40, 60]); noteMistake(cur); save(); const b = $("edBox").style.display === "none" ? $("opts") : $("edBox"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
function win() {
  S.ok++; beep(1); buzz(40); confetti();
  $("hint").innerHTML = `<div class="hint good"><b>الدرس:</b> ${cur.why || ""}</div>`;
  if (S.mist[cur.id]) { const m = S.mist[cur.id]; m.fixed = true; m.streak = (m.streak || 0) + 1; m.due = Date.now() + [1, 3, 7, 21][Math.min(m.streak - 1, 3)] * 864e5; }
  if (!S.solved[cur.id]) {
    const t = Math.round((Date.now() - t0) / 1000);
    let gain = Math.max(cur.xp - (hinted ? 10 : 0), 5); if (isDaily) gain += 20;
    S.solved[cur.id] = { t, h:hinted, a:tries, day:today() }; S.xp += gain;
    S.days[today()] = (S.days[today()] || 0) + 1;
    unlockCheck();
    toast(`أحسنت! +${ar(gain)} نقطة`);
  } else toast("الحل صحيح");
  save(); $("sn").textContent = ar(streak());
  const n = nextUn(curTrack);
  setRun(n ? "التحدي التالي ←" : curTrack ? "العودة للمسار" : "العودة"); $("runBtn").dataset.next = "1";
  setTimeout(() => $("hint").scrollIntoView({ behavior:"smooth", block:"nearest" }), 250);
}
function unlockCheck() { const a = agg(); AC.forEach(x => { if (!S.unl.includes(x.id) && x.p(a) >= x.g) { S.unl.push(x.id); setTimeout(() => toast("🏆 إنجاز جديد: " + x.t), 1200); } }); }
function runMc() {
  if (sel === null) { toast("اختر إجابة أولًا"); return; }
  tries++; S.att++;
  const bs = [...document.querySelectorAll("#opts .opt")];
  if (ord[sel] !== cur.ans) { bs[sel].classList.remove("sel"); bs[sel].classList.add("bad"); sel = null; fail(); return; }
  bs.forEach((b, i) => { b.disabled = true; b.classList.remove("sel"); if (ord[i] === cur.ans) b.classList.add("good"); });
  win();
}
function showHint() {
  hinted = true;
  $("hint").innerHTML = `<div class="hint">${ico(I.tip)} ${cur.hint}</div>` + (revealed ? "" : `<button class="btn" id="revBtn" style="width:100%;margin-top:10px">${pro() ? "كشف الحل" : "كشف الحل بمشاهدة إعلان قصير"}</button>`);
}
async function reveal() {
  if (revealed) return;
  const b = $("revBtn"); if (b) b.disabled = true;
  let r = { rewarded:true };
  try { if (!pro() && !S.solved[cur.id] && window.Ads && Ads.isReady()) r = await Ads.showRewarded(); } catch (e) {}
  if (!r.rewarded && r.reason === "dismissed") { if (b) b.disabled = false; toast("شاهد الإعلان كاملًا لكشف الحل"); return; }
  if (!r.rewarded) toast("لا يتوفر إعلان الآن، تم كشف الحل");
  revealed = true; hinted = true;
  if (cur.kind === "mc") {
    sel = ord.indexOf(cur.ans);
    document.querySelectorAll("#opts .opt").forEach((o, i) => { o.classList.remove("sel", "bad"); if (i === sel) o.classList.add("sel"); });
    $("hint").innerHTML = `<div class="hint">${cur.hint}<br><b>حدّدنا لك الإجابة الصحيحة. اضغط «تحقق من الإجابة».</b></div>`;
  } else {
    const sol = cur.sol || SOL[cur.fn] || "";
    $("hint").innerHTML = `<div class="hint">${cur.hint}</div><p class="muted" style="margin:12px 0 6px">الحل المقترح:</p><div class="mc hl" style="padding:12px 14px;white-space:pre">${hl(sol)}</div><button class="btn sm" id="useSol" style="margin-top:10px">ضع الحل في المحرر</button>`;
  }
  $("hint").scrollIntoView({ behavior:"smooth", block:"nearest" });
}

/* ===================== Tool layer (tracks, analyzer, lint, review, exams) ===================== */
let toolRedraw = null;
function openTool(title, draw, extra = "") {
  $("toolT").textContent = title; $("toolX").innerHTML = extra;
  toolRedraw = () => { const b = $("toolB"), st = b.scrollTop; b.innerHTML = `<div class="page">${draw()}</div>`; b.scrollTop = st; };
  $("toolB").innerHTML = `<div class="page">${draw()}</div>`; $("toolB").scrollTop = 0;
  if (!stack.includes("tool")) pushLayer("tool");
}
function openTrack(id) {
  const t = TRACKS.find(x => x.id === id);
  if (t.pro && !pro()) return paywall(`مسار «${t.t}» من المسارات المتقدمة في Pro.`);
  openTool(t.t, () => `<p class="sub" style="margin:4px 0 14px">${t.d}</p><div class="stagger">` + t.ids.map((cid, i) => chCard(byId(cid), i + 1, t.id)).join("") + `</div>`);
}

/* ---- Error analyzer ---- */
let lastAnalysis = "";
function analyzerUsedToday() { return S.an[today()] || 0; }
function openAnalyzer() {
  openTool("محلل الأخطاء", () => `<p class="sub" style="margin:4px 0 12px">الصق رسالة الخطأ كاملة مع مسار الاستدعاء (Stack trace / Traceback). يعمل التحليل على جهازك دون إرسال شيفرتك لأي خادم.</p>
   <textarea class="ta" id="anIn" placeholder="TypeError: Cannot read properties of undefined (reading 'map')&#10;    at render (App.js:24:18)">${esc(lastAnalysis)}</textarea>
   <div style="display:flex;gap:10px;margin-top:10px"><button class="btn main" id="anGo">${ico(I.scan)} حلّل الخطأ</button><button class="btn sm" id="anEx">مثال</button></div>
   ${pro() ? "" : `<p class="fine">متبقٍ اليوم: ${ar(Math.max(0, 3 - analyzerUsedToday()))} من ٣ تحليلات مجانية. Pro بلا حدود.</p>`}
   <div id="anOut"></div>`);
}
function analyze(text) {
  text = String(text || "").slice(0, 8000);
  if (!text.trim()) { toast("الصق رسالة الخطأ أولًا"); return; }
  if (!pro()) { if (analyzerUsedToday() >= 3) return paywall("استنفدت التحليلات المجانية لليوم. Pro يمنحك تحليلات غير محدودة."); S.an = { [today()]:analyzerUsedToday() + 1 }; save(); }
  lastAnalysis = text;
  const hits = [];
  for (const r of P.ERR_RULES) { const m = text.match(r.re); if (m) hits.push({ r, m, at:m.index }); }
  hits.sort((a, b) => a.at - b.at);
  const lang = /Traceback|File ".*", line|\b(?:NameError|KeyError|IndexError|AttributeError)\b/.test(text) ? "Python" : /\bat [\w.$]+\(.*\.(java|kt):\d+\)|Exception in thread|gradle/i.test(text) ? "Java / Android" : "JavaScript";
  const locs = [];
  text.replace(/([\w./\\-]+\.(?:m?js|jsx|tsx?|vue|py|java|kt)):(\d+)(?::(\d+))?/g, (_, f, l, c) => { if (locs.length < 4) locs.push(`${f}:${l}${c ? ":" + c : ""}`); });
  text.replace(/File "([^"]+)", line (\d+)/g, (_, f, l) => { locs.push(`${f}:${l}`); });
  let h = "";
  if (!hits.length) {
    h = `<div class="an"><h4>${ico(I.info)} لم نتعرف على نمط محدد</h4><p>هذه منهجية عامة تنجح مع أي خطأ:</p><ol>${STEPS.map(s => `<li>${s}</li>`).join("")}</ol></div>`;
  } else {
    const main = hits[0];
    h += `<div class="an"><h4>${ico(I.target)} ${main.r.t}</h4><div class="chipl"><span>${lang}</span>${hits.length > 1 ? `<span>${ar(hits.length)} أنماط مكتشفة</span>` : ""}</div>
      <div class="lbl">السبب المرجّح</div><p>${main.r.cause(main.m)}</p>
      ${locs.length ? `<div class="lbl">مكان الخطأ (ابدأ من الأعلى، وتجاهل ملفات المكتبات)</div><div class="console" style="margin-top:0">${esc(locs.join("\n"))}</div>` : ""}
      <div class="lbl">خطوات الحل</div><ol>${main.r.steps.map(s => `<li>${s}</li>`).join("")}</ol>
      ${main.r.ex ? `<div class="lbl">مثال إصلاح</div><div class="mc hl" style="padding:12px 14px;white-space:pre;margin-top:0">${hl(main.r.ex, main.r.lang === "py")}</div>` : ""}</div>`;
    hits.slice(1, 3).forEach(x => { h += `<div class="an"><h4>${ico(I.info)} أيضًا: ${x.r.t}</h4><p>${x.r.cause(x.m)}</p><ol>${x.r.steps.slice(0, 2).map(s => `<li>${s}</li>`).join("")}</ol></div>`; });
  }
  const rel = relatedChallenges(text);
  if (rel.length) h += `<h2>تدرّب على هذا النوع</h2>` + rel.map(c => chCard(c, ALL.indexOf(c) + 1)).join("");
  $("anOut").innerHTML = h;
  setTimeout(() => $("anOut").scrollIntoView({ behavior:"smooth", block:"start" }), 60);
}
function relatedChallenges(text) {
  const t = text.toLowerCase(), keys = [["undefined", "قراءة الأخطاء"], ["is not a function", "قراءة الأخطاء"], ["nan", "أرقام"], ["promise", "غير متزامن"], ["await", "غير متزامن"], ["json", "قراءة الأخطاء"], ["call stack", "حلقات"], ["regex", "تعبيرات نمطية"], ["traceback", "بايثون"], ["keyerror", "بايثون"]];
  const cats = new Set(keys.filter(k => t.includes(k[0])).map(k => k[1]));
  return ALL.filter(c => cats.has(c.cat) && !S.solved[c.id] && !locked(c)).slice(0, 3);
}

/* ---- Static code review (lint) ---- */
const LINT = [
  [/for\s*\([^;]*;\s*\w+\s*<=\s*[\w.]+\.length/, "فرق بواحد في الحلقة", "<code>&lt;= arr.length</code> يقرأ عنصرًا بعد النهاية (undefined). استخدم <code>&lt;</code>.", "bad"],
  [/[^=!]==[^=]/, "مقارنة غير صارمة ==", "<code>==</code> يحوّل الأنواع ضمنيًا (<code>0 == ''</code> صحيح!). استخدم <code>===</code>.", "warn"],
  [/!=[^=]/, "مقارنة غير صارمة !=", "استخدم <code>!==</code> بدلًا منها.", "warn"],
  [/\bvar\s/, "استخدام var", "<code>var</code> نطاقه الدالة ويُرفع، ويسبب أخطاء الإغلاق في الحلقات. استخدم <code>let</code>/<code>const</code>.", "warn"],
  [/\.map\(\s*parseInt\s*\)/, "map(parseInt)", "map تمرر الفهرس كأساس لـ parseInt. اكتب <code>map(s => parseInt(s, 10))</code>.", "bad"],
  [/parseInt\(\s*[^,()]+\)/, "parseInt بلا أساس", "حدد الأساس دائمًا: <code>parseInt(s, 10)</code>.", "info"],
  [/\.sort\(\s*\)/, "sort بلا دالة مقارنة", "الترتيب الافتراضي نصي: <code>[10, 9, 1].sort()</code> يعطي <code>[1, 10, 9]</code>. للأرقام: <code>sort((a, b) =&gt; a - b)</code>.", "bad"],
  [/\.forEach\(\s*async/, "async داخل forEach", "forEach لا ينتظر الوعود. استخدم <code>for...of</code> مع await أو <code>Promise.all</code>.", "bad"],
  [/\binnerHTML\s*=/, "innerHTML (خطر XSS)", "إن احتوت القيمة على مدخل مستخدم فهذه ثغرة حقن. استخدم <code>textContent</code>.", "bad"],
  [/\beval\s*\(|new Function\s*\(/, "eval / new Function", "تنفيذ نص كشيفرة خطير أمنيًا وبطيء. غالبًا يوجد بديل آمن مثل <code>JSON.parse</code>.", "bad"],
  [/document\.write\s*\(/, "document.write", "قديم ويمحو الصفحة إن استُدعي بعد التحميل.", "warn"],
  [/(^|[^.\w])fetch\([^)]*\)\s*\.then\(\s*\w+\s*=>\s*\w+\.json\(\)\s*\)/, "fetch بلا فحص res.ok", "fetch لا ترفض عند 404/500. افحص <code>res.ok</code> قبل <code>json()</code>.", "warn"],
  [/(^|[^\w.])(?:const|let)\s+\w+\s*=\s*fetch\(/, "نسيان await مع fetch", "المتغير سيكون وعدًا لا استجابة. أضف <code>await</code>.", "bad"],
  [/catch\s*\(\s*\w*\s*\)\s*\{\s*\}/, "catch فارغ", "ابتلاع الأخطاء بصمت يحوّلها إلى ألغاز. سجّل الخطأ على الأقل.", "warn"],
  [/\|\|\s*0\b|\|\|\s*(?:''|"")/, "|| مع قيمة افتراضية", "<code>||</code> يستبدل 0 و'' أيضًا. إن كانت قيمًا صالحة استخدم <code>??</code>.", "info"],
  [/\.reduce\(\s*\([^)]*\)\s*=>[^,]*\)\s*(;|$)/m, "reduce بلا قيمة ابتدائية", "يرمي TypeError على مصفوفة فارغة. أضف القيمة الابتدائية: <code>reduce(fn, 0)</code>.", "warn"],
  [/new Date\([^)]*\)\.getMonth\(\)\s*(?!\s*\+)/, "getMonth تبدأ من 0", "يناير = 0. تأكد من أنك تتعامل مع ذلك.", "info"],
  [/\.getYear\(\)/, "getYear قديمة", "استخدم <code>getFullYear()</code>.", "bad"],
  [/setTimeout\(\s*["'`]/, "setTimeout بنص", "يعمل كـ eval. مرّر دالة.", "bad"],
  [/0\.1\s*\+\s*0\.2|price|amount|total/i, "حسابات مالية بأرقام عشرية", "الأعداد العشرية تقريبية. للمال استخدم أصغر وحدة (قروش) كأعداد صحيحة أو قرّب في النهاية.", "info"],
  [/localStorage\.setItem\([^)]*\)(?![^;]*catch)/, "localStorage بلا معالجة", "قد يرمي QuotaExceededError أو يفشل في الوضع الخاص. غلّفه بـ try/catch.", "info"],
  [/(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][^"']{8,}["']/i, "سر مكتوب في الشيفرة", "مفاتيح API وكلمات المرور في شيفرة العميل يمكن لأي أحد قراءتها. انقلها للخادم.", "bad"],
  [/while\s*\(\s*true\s*\)/, "while(true)", "تأكد من وجود break يُبلغ دائمًا، وإلا ستتجمد الصفحة.", "warn"],
  [/console\.log\(/, "console.log متروك", "احذف الطباعة التشخيصية قبل النشر.", "info"]
];
let lastLint = "";
function openLint() {
  if (!pro()) return paywall("مراجعة الشيفرة الآلية ميزة في Pro.");
  openTool("مراجعة الشيفرة", () => `<p class="sub" style="margin:4px 0 12px">الصق شيفرة جافاسكربت: نتحقق من صحة البناء ونكشف الأنماط الخطيرة والأخطاء الشائعة. الفحص على جهازك فقط، والشيفرة لا تُنفّذ.</p>
   <textarea class="ta" id="lintIn" style="min-height:200px" placeholder="function total(items) {\n  ...\n}">${esc(lastLint)}</textarea>
   <button class="btn main" id="lintGo" style="width:100%;margin-top:10px">${ico(I.bug)} افحص الشيفرة</button><div id="lintOut"></div>`);
}
function lint(code) {
  code = String(code || "").slice(0, 30000); lastLint = code;
  if (!code.trim()) return toast("الصق الشيفرة أولًا");
  const out = [];
  try { new Function(code); } // parse only — never invoked
  catch (e) {
    let msg = e.message;
    try { new Function("return async function(){" + code + "\n}"); msg = null; } catch (e2) {}
    if (msg) out.push(`<div class="an" style="border-color:#FF5D6C55"><h4>${ico(I.warn)} خطأ صياغة يمنع التشغيل</h4><div class="console" style="margin-top:0">${esc(e.name + ": " + msg)}</div><p class="fine">ابحث في السطر المذكور والسطر الذي قبله عن قوس أو فاصلة أو علامة اقتباس.</p></div>`);
  }
  const lines = code.split("\n"), found = [];
  for (const [re, t, d, lv] of LINT) {
    const at = lines.map((l, i) => re.test(l) ? i + 1 : 0).filter(Boolean);
    if (at.length) found.push({ t, d, lv, at });
  }
  const order = { bad:0, warn:1, info:2 }; found.sort((a, b) => order[a.lv] - order[b.lv]);
  const col = { bad:"var(--bad)", warn:"var(--gold)", info:"var(--nile)" }, lbl = { bad:"خطأ محتمل", warn:"تحذير", info:"ملاحظة" };
  const score = Math.max(0, 100 - found.reduce((s, f) => s + (f.lv === "bad" ? 15 : f.lv === "warn" ? 7 : 2), 0) - (out.length ? 40 : 0));
  out.unshift(`<div class="an" style="text-align:center"><div class="score" style="padding:6px"><div class="big">${ar(score)}</div><div class="muted">درجة جودة الشيفرة</div></div><div class="chipl" style="justify-content:center"><span>${ar(found.filter(f => f.lv === "bad").length)} أخطاء محتملة</span><span>${ar(found.filter(f => f.lv === "warn").length)} تحذيرات</span><span>${ar(found.filter(f => f.lv === "info").length)} ملاحظات</span></div></div>`);
  found.forEach(f => out.push(`<div class="an"><h4><span style="width:8px;height:8px;border-radius:50%;background:${col[f.lv]}"></span>${f.t}</h4><div class="chipl" style="margin:0 0 6px"><span style="color:${col[f.lv]}">${lbl[f.lv]}</span><span>السطر ${ar(f.at.slice(0, 5).join("، "))}</span></div><p>${f.d}</p></div>`));
  if (!found.length && out.length === 1) out.push(`<div class="empty">${ico(I.check)}<br>لم نجد أنماطًا معروفة. هذا لا يضمن خلوّ الشيفرة من الأخطاء المنطقية: اختبرها بالحالات الحدية.</div>`);
  $("lintOut").innerHTML = out.join("");
  setTimeout(() => $("lintOut").scrollIntoView({ behavior:"smooth", block:"start" }), 60);
}

/* ---- Mistakes review (spaced repetition) ---- */
function openReview() {
  if (!pro()) return paywall("مراجعة أخطائك بالتكرار المتباعد ميزة في Pro.");
  openTool("مراجعة أخطائي", () => {
    const list = Object.entries(S.mist).map(([id, m]) => ({ c:byId(id), m })).filter(x => x.c);
    const due = list.filter(x => !x.m.fixed || (x.m.due && x.m.due <= Date.now())).sort((a, b) => b.m.n - a.m.n);
    const later = list.filter(x => !due.includes(x));
    if (!list.length) return `<div class="empty">${ico(I.check)}<br>لا أخطاء مسجّلة بعد. كل تحدٍّ تتعثر فيه سيظهر هنا لتعيد حله حتى تتقنه.</div>`;
    let h = `<p class="sub" style="margin:4px 0 6px">نعيد عليك ما أخطأت فيه بفواصل متزايدة (يوم، ٣ أيام، أسبوع، ٣ أسابيع) — أسرع طريق لترسيخ الفهم.</p>`;
    h += `<h2>للمراجعة الآن <small>${ar(due.length)}</small></h2>` + (due.length ? due.map(x => `<button class="card" data-c="${x.c.id}"><div class="ico bad">${ar(x.m.n)}×</div><div class="t"><b>${x.c.title}</b><small>${x.c.cat} • ${x.m.fixed ? "حان موعد المراجعة" : "لم يُحل بعد"}</small></div><div class="diff">${diff(x.c.d)}</div></button>`).join("") : `<p class="muted">أحسنت! لا شيء مستحق الآن.</p>`);
    if (later.length) h += `<h2>تم إتقانها مؤقتًا <small>${ar(later.length)}</small></h2>` + later.map(x => `<button class="card" data-c="${x.c.id}"><div class="ico done">${ico(I.check)}</div><div class="t"><b>${x.c.title}</b><small>المراجعة بعد ${ar(Math.max(1, Math.ceil((x.m.due - Date.now()) / 864e5)))} يوم</small></div></button>`).join("");
    return h;
  });
}

/* ---- Exams ---- */
let exam = null, exTimer = null;
function openExams() {
  openTool("الاختبارات", () => `<p class="sub" style="margin:4px 0 14px">أسئلة عشوائية مؤقتة من بنك التحديات والدروس. انجح لتحصل على شهادة مستوى.</p><div class="stagger">` +
    P.EXAMS.map(e => { const r = S.exams[e.id], lk = e.pro && !pro();
      return `<button class="card ${lk ? "locked" : ""}" data-exam="${e.id}"><div class="ico ${r && r.passed ? "done" : "gold"}">${ico(r && r.passed ? I.check : I.exam)}</div><div class="t"><b>${e.t}</b><small>${e.d}<br>${ar(e.n)} أسئلة • ${ar(e.mins)} دقيقة • النجاح ${ar(e.pass)}٪${r ? ` • أفضل نتيجة ${ar(r.best)}٪` : ""}</small></div>${ico(I.chev)}</button>`; }).join("") + `</div>`);
}
function buildQuestions(e) {
  const pool = shuffle(ALL.filter(e.filter)), js = ALL.filter(c => c.kind !== "mc" && c.why);
  const qs = [];
  for (const c of pool) {
    if (qs.length >= e.n) break;
    if (c.kind === "mc") qs.push({ title:c.title, desc:c.desc, code:c.code, py:true, opts:c.opts, ans:c.ans, why:c.why });
    else if (c.why) {
      const wrong = shuffle(js.filter(x => x.id !== c.id && x.cat !== c.cat)).slice(0, 3).map(x => strip(x.why).split(/[.،]/)[0]);
      const right = strip(c.why).split(/[.،]/)[0];
      qs.push({ title:c.title, desc:"ما السبب الحقيقي للخطأ في هذه الشيفرة؟<br><small class='muted'>" + c.desc + "</small>", code:c.code, py:false, opts:[right, ...wrong].map(esc), ans:0, why:c.why });
    }
  }
  if (e.id === "e1") { // add academy quizzes for the starter exam
    P.LESSONS.filter(l => !l.pro).flatMap(l => l.blocks.filter(b => b.quiz).map(b => b.quiz)).forEach(q => { if (qs.length < e.n + 2) qs.push({ title:"سؤال منهجية", desc:q.q, opts:q.opts, ans:q.ans, why:q.why }); });
  }
  return shuffle(qs).slice(0, e.n).map(q => { const o = shuffle([...q.opts.keys()]); return Object.assign(q, { ord:o }); });
}
function startExam(id) {
  const e = P.EXAMS.find(x => x.id === id);
  if (e.pro && !pro()) return paywall(`«${e.t}» متاح في Pro.`);
  exam = { e, qs:buildQuestions(e), i:0, score:0, picked:null, end:Date.now() + e.mins * 60000, answered:false };
  $("exT").textContent = e.t; pushLayer("ex"); drawQ();
  clearInterval(exTimer); exTimer = setInterval(tickExam, 1000); tickExam();
}
function tickExam() {
  if (!exam) return; const left = Math.max(0, exam.end - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left / 1000) % 60;
  $("exTimer").innerHTML = ico(I.clock) + ar(m) + ":" + ar(String(s).padStart(2, "0"));
  if (!left) finishExam();
}
function stopExam() { clearInterval(exTimer); exam = null; }
function drawQ() {
  const q = exam.qs[exam.i]; exam.picked = null; exam.answered = false;
  $("exProg").style.width = (exam.i / exam.qs.length * 100) + "%";
  $("exB").innerHTML = `<div class="page"><p class="muted" style="margin:6px 0">السؤال ${ar(exam.i + 1)} من ${ar(exam.qs.length)}</p><div class="task"><b>${q.title}</b><br>${q.desc}</div>
   ${q.code ? `<div class="mc hl">${q.code.split("\n").map((l, i) => `<div class="ln"><i>${i + 1}</i><span>${hl(l, q.py) || " "}</span></div>`).join("")}</div>` : ""}
   <div class="opts">${q.ord.map((k, j) => `<button class="opt" data-xo="${j}"><span class="k">${"أبجد"[j]}</span><span>${q.opts[k]}</span></button>`).join("")}</div><div id="exWhy"></div></div>`;
  $("exB").scrollTop = 0; $("exNext").textContent = "تأكيد الإجابة"; $("exBar").style.display = "";
}
function examNext() {
  if (!exam) return;
  const q = exam.qs[exam.i];
  if (!exam.answered) {
    if (exam.picked === null) return toast("اختر إجابة");
    exam.answered = true; const ok = q.ord[exam.picked] === q.ans; if (ok) exam.score++;
    document.querySelectorAll("#exB .opt").forEach((b, i) => { b.disabled = true; b.classList.remove("sel"); if (q.ord[i] === q.ans) b.classList.add("good"); else if (i === exam.picked) b.classList.add("bad"); });
    $("exWhy").innerHTML = `<div class="hint ${ok ? "good" : ""}">${q.why || ""}</div>`; beep(ok); buzz(ok ? 30 : [50, 30, 50]);
    $("exNext").textContent = exam.i + 1 < exam.qs.length ? "السؤال التالي" : "عرض النتيجة";
    setTimeout(() => $("exWhy").scrollIntoView({ behavior:"smooth", block:"nearest" }), 100);
    return;
  }
  if (++exam.i < exam.qs.length) drawQ(); else finishExam();
}
function finishExam() {
  if (!exam) return; clearInterval(exTimer);
  const e = exam.e, pct = Math.round(exam.score / exam.qs.length * 100), passed = pct >= e.pass;
  const r = S.exams[e.id] || { best:0, passed:false }; r.best = Math.max(r.best, pct); r.passed = r.passed || passed; r.at = Date.now(); S.exams[e.id] = r;
  if (passed) { S.xp += 50; unlockCheck(); confetti(); beep(1); }
  save();
  $("exProg").style.width = "100%"; $("exBar").style.display = "none";
  $("exB").innerHTML = `<div class="page"><div class="score"><div class="big">${ar(pct)}٪</div><p class="muted">${ar(exam.score)} إجابات صحيحة من ${ar(exam.qs.length)}</p><h3 style="margin-top:10px">${passed ? "نجحت! +٥٠ نقطة" : "لم تصل لدرجة النجاح (" + ar(e.pass) + "٪)"}</h3></div>
   ${passed ? `<div class="cert">${ico(I.star)}<div class="muted" style="position:relative">شهادة إتمام</div><b style="position:relative">${e.t}</b><div class="muted" style="position:relative">Debug Nile • ${new Date().toLocaleDateString("ar")}</div></div>` : `<p class="sub" style="text-align:center">راجع الدروس والمسارات المرتبطة ثم أعد المحاولة: الأسئلة تتغير في كل مرة.</p>`}
   <button class="btn main" id="exAgain" data-exam="${e.id}" style="width:100%;margin-top:16px">${passed ? "اختبار مجددًا" : "إعادة المحاولة"}</button></div>`;
  exam = null;
}

/* ---- Lessons ---- */
let curLesson = null;
function openLesson(id) {
  const l = P.LESSONS.find(x => x.id === id);
  if (l.pro && !pro()) return paywall(`درس «${l.t}» من الدروس الاحترافية في Pro.`);
  curLesson = l; $("lsT").textContent = l.t;
  let qn = 0;
  const body = l.blocks.map(b => {
    if (b.p) return `<p>${b.p}</p>`;
    if (b.list) return `<ul>${b.list.map(x => `<li>${x}</li>`).join("")}</ul>`;
    if (b.code) return `<div class="mc hl" style="padding:12px 14px;white-space:pre">${hl(b.code, b.lang === "py")}</div>`;
    if (b.tip) return `<div class="callout tip">${ico(I.tip)}<div>${b.tip}</div></div>`;
    if (b.warn) return `<div class="callout warn">${ico(I.warn)}<div>${b.warn}</div></div>`;
    if (b.quiz) { const q = b.quiz, k = qn++; return `<div class="quiz" data-quiz="${k}"><div class="muted" style="font-size:12px;font-weight:700;margin-bottom:6px">اختبر فهمك</div><div class="q">${q.q}</div><div class="opts">${q.opts.map((o, j) => `<button class="opt" data-qa="${k}:${j}"><span class="k">${"أبجد"[j]}</span><span>${o}</span></button>`).join("")}</div><div class="qwhy"></div></div>`; }
    return "";
  }).join("");
  $("lsB").innerHTML = `<div class="page lsn"><div class="lhead"><div class="ico gold">${ico(l.ic)}</div><h2 style="margin:12px 0 0">${l.t}</h2><div class="meta"><span>${ar(l.min)} دقائق</span><span>${["", "مبتدئ", "متوسط", "متقدم"][l.lvl]}</span>${S.lessons[l.id] ? "<span>✓ مكتمل</span>" : ""}</div></div>${body}</div>`;
  $("lsB").scrollTop = 0; pushLayer("ls");
}
function answerQuiz(k, j, btn) {
  const q = curLesson.blocks.filter(b => b.quiz)[k].quiz, box = btn.closest(".quiz");
  if (box.dataset.done) return; box.dataset.done = 1;
  const ok = j === q.ans; beep(ok); buzz(ok ? 30 : [50, 30, 50]);
  box.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (i === q.ans) b.classList.add("good"); else if (i === j) b.classList.add("bad"); });
  box.querySelector(".qwhy").innerHTML = `<div class="hint ${ok ? "good" : ""}">${ok ? "إجابة صحيحة. " : ""}${q.why}</div>`;
}
function finishLesson() {
  if (!curLesson) return back();
  if (!S.lessons[curLesson.id]) { S.lessons[curLesson.id] = Date.now(); S.xp += 15; S.days[today()] = S.days[today()] || 0; unlockCheck(); save(); toast("أحسنت! +١٥ نقطة"); confetti(); }
  back();
}

/* ===================== Paywall ===================== */
let planSel = null;
function paywall(reason) {
  const offers = window.Premium ? Premium.offers() : [];
  planSel = planSel || (offers[0] && offers[0].id);
  const feats = [["محلل أخطاء غير محدود", "لـ JavaScript وبايثون وأندرويد، مع السبب وخطوات الحل"], ["مراجعة الشيفرة الآلية", "فحص البناء وأكثر من ٢٠ نمطًا خطيرًا"], ["مراجعة أخطائك بالتكرار المتباعد", "حتى لا تقع في نفس الخطأ مرتين"], ["كل الاختبارات والشهادات", "قِس مستواك الحقيقي"], ["٤ مسارات متقدمة و١١ درسًا احترافيًا", "الأمان، غير المتزامن، الأداء، نقاط التوقف…"], ["بدون إعلانات، وكشف الحلول فورًا", ""]];
  const avail = window.Premium && Premium.available();
  sheet(`<div class="pw"><div class="crown">${ico(I.pro)}</div><h3>Debug Nile Pro</h3><p>${reason ? esc(strip(reason)) : "أدوات المحترفين لتصبح عبقريًا في حل الأخطاء."}</p></div>
   <div class="pf">${feats.map(f => `<div>${ico(I.check)}<span><b>${f[0]}</b>${f[1] ? `<br><small class="muted">${f[1]}</small>` : ""}</span></div>`).join("")}</div>
   ${avail && offers.length ? `<div class="plans">${offers.map((o, i) => `<button class="plan ${o.id === planSel ? "on" : ""}" data-plan="${esc(o.id)}">${/Y/.test(o.period) ? '<span class="best">الأوفر</span>' : ""}<span class="rd"></span><span class="t"><b>${o.label || "اشتراك"}</b><small>${o.trial ? "تجربة مجانية ثم " : ""}يتجدد تلقائيًا</small></span><span class="pr">${esc(o.price)}</span></button>`).join("")}</div>
     <button class="btn prob" id="buy" style="width:100%">اشترك الآن</button>`
   : `<div class="callout warn">${ico(I.info)}<div>${avail ? "جارٍ تحميل خطط الاشتراك من Google Play…" : "الاشتراك متاح في تطبيق أندرويد المثبّت من Google Play."}</div></div>`}
   <div style="text-align:center"><button class="lnk" id="restore">استعادة المشتريات</button></div>
   <p class="fine">يُدار الاشتراك ويُدفع عبر Google Play، ويتجدد تلقائيًا ما لم تُلغه قبل ٢٤ ساعة من نهاية الفترة. يمكنك الإلغاء في أي وقت من إعدادات Google Play.</p>`);
}
async function buy() {
  const b = $("buy"); if (b) { b.disabled = true; b.innerHTML = `<span class="spin" style="border-color:#160B3344;border-top-color:#160B33"></span>جارٍ فتح Google Play…`; }
  const r = await Premium.purchase(planSel);
  if (b) { b.disabled = false; b.textContent = "اشترك الآن"; }
  if (r.ok) return;
  if (r.reason === "cancelled") return;
  toast(r.reason === "unavailable" ? "المتجر غير متاح على هذا الجهاز" : "تعذّر إتمام الشراء، حاول مجددًا");
}
async function restore() {
  if (!window.Premium) return;
  const r = await Premium.restore();
  toast(!r.ok ? "المتجر غير متاح على هذا الجهاز" : r.pro ? "تمت استعادة اشتراكك" : "لم نجد اشتراكًا نشطًا لهذا الحساب");
}
function onProChange(isPro) {
  try { window.Ads && Ads.setAdsRemoved && Ads.setAdsRemoved(isPro); } catch (e) {}
  if (isPro) { sheetClose(); toast("مرحبًا بك في Pro! كل الأدوات مفتوحة الآن"); confetti(); }
  render(true); if (toolRedraw && stack.includes("tool")) toolRedraw();
}

/* ===================== Drawer & sheets ===================== */
const MORE = [{ n:"طقس السودان", d:"طقس دقيق لمدن السودان", u:"" }, { n:"Kairos", d:"تطبيق التركيز وإدارة الوقت", u:"" }];
function drawer() {
  $("dr").innerHTML = `<div class="logo" style="flex:none;margin:0 6px 4px"><span class="mk"><svg viewBox="0 0 24 24"><path d="${I.code}"/></svg></span><span>Debug <b>Nile</b></span></div><p class="sub" style="margin:0 8px 16px">أصلح الخطأ، اجرِ مع النيل</p>
  <button class="dbtn" data-go="home">${ico(I.home)}الرئيسية</button>
  <button class="dbtn" data-go="learn">${ico(I.map)}المسارات والأكاديمية</button>
  <button class="dbtn" data-go="analyzer">${ico(I.scan)}محلل الأخطاء</button>
  <button class="dbtn" data-go="exams">${ico(I.exam)}الاختبارات</button>
  <button class="dbtn" data-go="kit">${ico(I.kit)}حقيبة المنقّح</button>
  ${pro() ? "" : `<button class="dbtn" data-go="pro" style="color:var(--pro)">${ico(I.pro)}احصل على Pro</button>`}
  <button class="dbtn" data-go="about">${ico(I.info)}عن التطبيق</button>
  <h2 style="font-size:13px;color:var(--mut);margin:18px 8px 8px">المزيد من التطبيقات</h2>
  ${MORE.map((m, i) => `<button class="card" data-app="${i}" style="min-height:58px"><div class="ico">${m.n[0]}</div><div class="t"><b>${m.n}</b><small>${m.d}</small></div></button>`).join("")}`;
}
function drOpen(o) { $("dr").classList.toggle("on", o); $("scrim").classList.toggle("on", o || $("sheet").classList.contains("on")); }
function sheet(h) { $("sheet").innerHTML = h; $("sheet").classList.add("on"); $("scrim").classList.add("on"); $("sheet").scrollTop = 0; }
function sheetClose() { $("sheet").classList.remove("on"); if (!$("dr").classList.contains("on")) $("scrim").classList.remove("on"); }
function kit() { sheet(`<h3>حقيبة المنقّح</h3><p>ست خطوات تصلح أي خطأ تقريبًا:</p>` + STEPS.map((t, i) => `<div class="st"><i>${ar(i + 1)}</i><div>${t}</div></div>`).join("") + `<h3 style="margin-top:18px">قاموس رسائل الأخطاء</h3>` + ERRS.map(e => `<div class="kb"><b>${e[0]}</b><span>${e[1]}</span></div>`).join("") + `<button class="btn main" id="no" style="width:100%;margin-top:8px">حسنًا</button>`); }
function about() { sheet(`<h3>عن Debug Nile</h3><p>هدف التطبيق أن تصبح قادرًا على التعامل مع معظم المشاكل والأخطاء البرمجية بسهولة بإذن الله. يعطيك شيفرة فيها خطأ وعليك اكتشافه وإصلاحه، وكل حل يُختبر فعليًا بحالات اختبار في بيئة معزولة وآمنة على جهازك.</p><p>${ar(ALL.length)} تحديًا • ${ar(TRACKS.length)} مسارًا • ${ar(P.LESSONS.length)} درسًا • ${ar(P.EXAMS.length)} اختبارات</p><p>الإصدار ٢٫٠٫٠</p><p>تطوير: علوش</p><button class="btn main" id="no" style="width:100%">حسنًا</button>`); }

/* ===================== Events ===================== */
document.addEventListener("click", e => {
  const g = s => e.target.closest(s); let x;
  if (g("#menu")) { drawer(); drOpen(true); }
  else if (g("#scrim")) { drOpen(false); sheetClose(); }
  else if (g("[data-back]")) back();
  else if (x = g("[data-t]")) { tab = x.dataset.t; render(); }
  else if (x = g("[data-seg]")) { learnSeg = x.dataset.seg; learn(); }
  else if (x = g("[data-fl]")) { filt = x.dataset.fl; render(true); }
  else if (x = g("[data-tr]")) openTrack(x.dataset.tr);
  else if (x = g("[data-lesson]")) openLesson(x.dataset.lesson);
  else if (x = g("[data-qa]")) { const [k, j] = x.dataset.qa.split(":").map(Number); answerQuiz(k, j, x); }
  else if (g("#lsDone")) finishLesson();
  else if (x = g("[data-exam]")) { if (stack.includes("ex")) { stopExam(); startExamInPlace(x.dataset.exam); } else startExam(x.dataset.exam); }
  else if (x = g("[data-xo]")) { if (exam && !exam.answered) { exam.picked = +x.dataset.xo; document.querySelectorAll("#exB .opt").forEach(b => b.classList.remove("sel")); x.classList.add("sel"); } }
  else if (g("#exNext")) examNext();
  else if (x = g("[data-tool]")) ({ analyzer:openAnalyzer, lint:openLint, review:openReview, exams:openExams })[x.dataset.tool]();
  else if (g("#anGo")) analyze($("anIn").value);
  else if (g("#anEx")) { $("anIn").value = "Uncaught TypeError: Cannot read properties of undefined (reading 'map')\n    at ProductList (ProductList.jsx:18:22)\n    at renderWithHooks (react-dom.development.js:16305:18)"; }
  else if (g("#lintGo")) lint($("lintIn").value);
  else if (x = g(".opt[data-o]")) { if (!x.disabled) { sel = +x.dataset.o; document.querySelectorAll("#opts .opt").forEach(b => b.classList.remove("sel", "bad")); x.classList.add("sel"); } }
  else if (x = g("[data-c]")) openCh(x.dataset.c, x.dataset.tk, x.dataset.daily);
  else if (x = g("[data-key]")) { const k = x.dataset.key; if (k === "⇥") insert("  "); else if (PAIRS[k]) insert(k + PAIRS[k], 1); else insert(k === "=>" ? " => " : k); }
  else if (g("#resetCode")) { $("code").value = cur.code; paint(); toast("أُعيدت الشيفرة الأصلية"); }
  else if (g("#useSol")) { $("code").value = cur.sol || SOL[cur.fn] || $("code").value; paint(); $("edBox").scrollIntoView({ behavior:"smooth" }); }
  else if (x = g("[data-s]")) { S.set[x.dataset.s] = !S.set[x.dataset.s]; save(); render(true); }
  else if (x = g("[data-f]")) { S.set.fs = Math.min(20, Math.max(11, S.set.fs + +x.dataset.f)); document.documentElement.style.setProperty("--fs", S.set.fs + "px"); save(); render(true); }
  else if (g("[data-reset]")) sheet(`<h3>مسح كل التقدم؟</h3><p>سيتم حذف النقاط والإنجازات والإحصائيات نهائيًا ولا يمكن التراجع. (اشتراك Pro لا يتأثر)</p><div style="display:flex;gap:10px"><button class="btn" id="no">إلغاء</button><button class="btn" id="yes" style="background:var(--bad);color:#fff;border:0">مسح التقدم</button></div>`);
  else if (g("#no")) sheetClose();
  else if (g("#yes")) { const set = S.set; S = DEF(); S.set = set; save(); sheetClose(); render(); toast("تم مسح التقدم"); }
  else if (g("[data-paywall]") || g("#proPill")) paywall();
  else if (x = g("[data-plan]")) { planSel = x.dataset.plan; document.querySelectorAll(".plan").forEach(p => p.classList.toggle("on", p === x)); }
  else if (g("#buy")) buy();
  else if (g("#restore") || g("[data-restore]")) restore();
  else if (g("[data-manage]")) Premium.manage();
  else if (x = g("[data-go]")) {
    drOpen(false); const go = x.dataset.go;
    if (go === "home" || go === "learn") { tab = go; render(); }
    else if (go === "kit") kit(); else if (go === "about") about(); else if (go === "pro") paywall();
    else if (go === "analyzer") openAnalyzer(); else if (go === "exams") openExams();
  }
  else if (x = g("[data-app]")) { const m = MORE[x.dataset.app]; m.u ? window.open(m.u, "_blank", "noopener") : toast("الرابط قريبًا"); }
  else if (g("#revBtn")) reveal();
  else if (g("#hintBtn")) showHint();
  else if (g("[data-priv]")) { try { Ads.showPrivacyOptions(); } catch (err) {} }
  else if (g("#runBtn")) run();
  else if (g("#hdrStreak")) toast(`سلسلتك: ${ar(streak())} يوم. حل تحديًا كل يوم لتحافظ عليها`);
});
function startExamInPlace(id) {
  const e = P.EXAMS.find(x => x.id === id);
  exam = { e, qs:buildQuestions(e), i:0, score:0, picked:null, end:Date.now() + e.mins * 60000, answered:false };
  drawQ(); clearInterval(exTimer); exTimer = setInterval(tickExam, 1000); tickExam();
}
const code = $("code");
code.addEventListener("keydown", onKey);
code.addEventListener("input", paint);
code.addEventListener("click", paint);
code.addEventListener("keyup", e => { if (e.key.startsWith("Arrow")) paint(); });
code.addEventListener("scroll", sync, { passive:true });
let sx = null;
document.addEventListener("touchstart", e => { const t = e.touches[0]; sx = (innerWidth - t.clientX < 22 && !stack.length) ? t.clientX : null; }, { passive:true });
document.addEventListener("touchmove", e => { if (sx !== null && sx - e.touches[0].clientX > 50) { sx = null; drawer(); drOpen(true); } }, { passive:true });

/* ===================== Boot ===================== */
document.documentElement.style.setProperty("--fs", S.set.fs + "px");
render();
if (window.Premium) {
  Premium.onChange(onProChange);
  const boot = () => Premium.init().then(() => { render(true); try { window.Ads && Ads.setAdsRemoved && Ads.setAdsRemoved(pro()); } catch (e) {} });
  if (window.CdvPurchase) boot(); else document.addEventListener("deviceready", boot, { once:true });
}
try { window.Ads && Ads.init().then(r => { window.__priv = !!(r && r.privacyOptionsRequired); if (tab === "me") render(true); try { Ads.setAdsRemoved && Ads.setAdsRemoved(pro()); } catch (e) {} }); } catch (e) {}
})();
