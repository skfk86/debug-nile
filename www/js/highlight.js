/* Debug Nile — tokenizer-based highlighter for JS and Python.
 * Adds rainbow bracket pairs, class names, property access, regex literals. Output is fully escaped. */
(function () {
  "use strict";
  const KW = /^(function|return|if|else|for|while|do|const|let|var|new|of|in|typeof|async|await|break|continue|switch|case|default|throw|try|catch|finally|class|extends|this|super|delete|instanceof|void|import|export|from|yield|static|get|set)$/;
  const LT = /^(true|false|null|undefined|NaN|Infinity)$/;
  const TK = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|`(?:\\.|[^`\\])*`?)|(\d[\d_]*\.?\d*(?:e[+-]?\d+)?n?|\.\d+)|([A-Za-z_$][\w$]*)|(\s+)|([\s\S])/y;
  const RX = /\/(?![*\/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])+\/[a-z]*/y;
  const KWP = /^(def|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|class|try|except|finally|raise|with|pass|break|continue|lambda|yield|global|nonlocal|del|assert|self|async|await)$/;
  const LTP = /^(None|True|False)$/;
  const BIP = /^(print|len|range|int|str|float|list|dict|set|tuple|input|sorted|sum|min|max|open|enumerate|zip|map|filter|isinstance|type)$/;
  const TKP = /(#[^\n]*)|("{3}[\s\S]*?(?:"{3}|$)|'{3}[\s\S]*?(?:'{3}|$)|[fFrRbB]{0,2}(?:'(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?))|(\d[\d_]*\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_]\w*)|(\s+)|([\s\S])/y;
  const E = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const S = (c, t) => `<span class="${c}">${E(t)}</span>`;

  function hl(s, py) {
    let o = "", i = 0, pv = "", lw = "", depth = 0, m;
    const T = py ? TKP : TK;
    while (i < s.length) {
      T.lastIndex = i; m = T.exec(s); if (!m) break;
      const t = m[0]; i += t.length;
      if (m[1]) o += S("c", t);
      else if (m[2]) { o += S("s", t); pv = "n"; lw = ""; }
      else if (m[3]) { o += S("n", t); pv = "n"; lw = ""; }
      else if (m[4]) {
        if ((py ? KWP : KW).test(t)) { o += S("k", t); pv = "k"; lw = t; }
        else if ((py ? LTP : LT).test(t)) { o += S("n", t); pv = "n"; lw = ""; }
        else {
          const call = /^[ \t]*\(/.test(s.slice(i, i + 40));
          const decl = lw === "function" || lw === "def" || lw === "class" || lw === "new" || lw === "extends";
          let c = "";
          if (decl && /^[A-Z]/.test(t)) c = "cl";
          else if (decl || call) c = "f";
          else if (/^[A-Z]/.test(t)) c = "cl";
          else if (py && BIP.test(t)) c = "f";
          else if (pv === ".") c = "pr";
          o += c ? S(c, t) : E(t); pv = "i"; lw = "";
        }
      }
      else if (m[5]) o += t;
      else {
        if (!py && t === "/" && pv !== "i" && pv !== "n" && pv !== ")" && pv !== "]") {
          RX.lastIndex = i - 1; const r = RX.exec(s);
          if (r) { o += S("r", r[0]); i = i - 1 + r[0].length; pv = "n"; lw = ""; continue; }
        }
        if ("([{".includes(t)) { o += S("b" + (depth % 3), t); depth++; }
        else if (")]}".includes(t)) { depth = Math.max(0, depth - 1); o += S("b" + (depth % 3), t); }
        else o += S(/[;,.:]/.test(t) ? "p" : "o", t);
        pv = t; lw = "";
      }
    }
    return o;
  }
  window.hl = hl;
  window.escHtml = E;
})();
