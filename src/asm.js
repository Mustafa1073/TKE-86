/* TKE 8086 - asm: Assembly editor (lazy) */
/* Assembly editor: quick keys above the phone keyboard (6) + suggestions while typing (9) */ (() => {
  const g = (i) => document.getElementById(i),
    t = g("asm");
  if (!t) return;
  const coarse = matchMedia("(pointer:coarse)").matches,
    qb = document.createElement("div");
  qb.id = "qb";
  qb.dir = "ltr";
  if (coarse) qb.classList.add("fx");
  qb.innerHTML = "<div class=r id=qs></div><div class=r id=qk></div>";
  const qs = qb.querySelector("#qs"),
    qk = qb.querySelector("#qk");
  const KEYS = [
    ["⇥", "    ", 0],
    ["[", "[]", 1],
    ["]", "]", 0],
    [",", ", ", 0],
    [":", ":", 0],
    [";", "; ", 0],
    ["+", "+", 0],
    ["-", "-", 0],
    ["h", "h", 0],
  ];
  qk.innerHTML = KEYS.map(
    (k, i) =>
      "<button type=button tabindex=-1 data-k=" +
      i +
      ' aria-label="' +
      (k[1].trim() || "tab") +
      '">' +
      k[0] +
      "</button>",
  ).join("");
  if (coarse) document.body.appendChild(qb);
  else t.closest(".ed").insertAdjacentElement("afterend", qb);
  const ins = (x, b) => {
    const a = t.selectionStart;
    if (x === "]" && t.value[a] === "]") {
      t.setSelectionRange(a + 1, a + 1);
      return;
    }
    t.setRangeText(x, a, t.selectionEnd, "end");
    if (b) {
      const p = t.selectionStart - b;
      t.setSelectionRange(p, p);
    }
    t.dispatchEvent(new Event("input"));
  };
  const COMMON =
    "MOV ADD SUB CMP INC DEC JMP JE JNE LOOP PUSH POP CALL RET INT OUT IN AND OR XOR NOT SHL SHR MUL DIV LEA NOP HLT ORG DB DW END".split(
      " ",
    );
  const REG = "AX BX CX DX SI DI SP BP AL AH BL BH CL CH DL DH CS DS ES SS BYTE WORD PTR OFFSET DUP".split(
    " ",
  );
  const NI = "Type an instruction · Tab completes",
    NA = "\u2067اكتب أمراً · Tab يكمل\u2069";
  let cur = null;
  const labels = () => {
    const o = [],
      re = /^\s*([A-Za-z_.?@][\w.?@]*)\s*(?::|\s+(?:db|dw|equ|segment)\b)/gim;
    let m;
    while ((m = re.exec(t.value))) o.push(m[1]);
    return [...new Set(o)];
  };
  const ctx = () => {
    const p = t.selectionStart;
    if (p !== t.selectionEnd) return null;
    const ls = t.value.lastIndexOf("\n", p - 1) + 1,
      ln = t.value.slice(ls, p);
    if (ln.indexOf(";") >= 0) return null;
    let m = ln.match(/^\s*(?:[A-Za-z_.?@][\w.?@]*\s*:)?\s*([A-Za-z]+)$/);
    if (m) return { k: "m", w: m[1], s: p - m[1].length };
    m = ln.match(
      /^\s*(?:[A-Za-z_.?@][\w.?@]*\s*:)?\s*([A-Za-z]+)\s+(?:[^;]*[,\s\[+\-:])?([A-Za-z_.?@][\w.?@]*)$/,
    );
    if (m) return { k: "o", mn: m[1].toUpperCase(), w: m[2], s: p - m[2].length };
    return null;
  };
  const cands = (c) => {
    const W = c.w.toUpperCase();
    let pool;
    if (c.k == "m") {
      const all = window.asmMN || [];
      pool = [...COMMON.filter((x) => all.includes(x)), ...all.filter((x) => !COMMON.includes(x)).sort()];
    } else
      pool = /^(J[A-Z]*|LOOP[A-Z]*|CALL)$/.test(c.mn)
        ? c.mn == "JMP"
          ? ["SHORT", "FAR", ...labels()]
          : c.mn == "CALL"
            ? ["FAR", ...labels()]
            : labels()
        : [...REG, "@DATA", "DWORD", ...labels()];
    return [...new Set(pool)]
      .filter((x) => x.toUpperCase().startsWith(W) && x.toUpperCase() !== W)
      .slice(0, 40);
  };
  const idle = () => "<i class=ah>" + (document.documentElement.lang == "ar" ? NA : NI) + "</i>";
  const refresh = () => {
    cur = null;
    const c = document.activeElement === t ? ctx() : null;
    let l = [];
    if (c && c.w) {
      l = cands(c);
      if (l.length) cur = { s: c.s, k: c.k, l };
    }
    qs.innerHTML = l.length
      ? l.map((x) => '<button type=button tabindex=-1 data-c="' + x + '">' + x + "</button>").join("")
      : coarse
        ? ""
        : idle();
    qs.hidden = coarse && !l.length;
  };
  const acc = (x) => {
    const c = cur;
    if (!c) return;
    const w = t.value.slice(c.s, t.selectionStart),
      lc = w && w === w.toLowerCase(),
      y = lc ? x.toLowerCase() : x;
    t.setRangeText(c.k == "m" ? y + " " : y, c.s, t.selectionStart, "end");
    t.dispatchEvent(new Event("input"));
  };
  window.acTab = () => {
    if (!cur || !cur.l.length) return false;
    acc(cur.l[0]);
    return true;
  };
  qb.addEventListener("mousedown", (e) => e.preventDefault());
  let pd = null;
  qb.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.c) {
      pd = { c: b.dataset.c, x: e.clientX, y: e.clientY, id: e.pointerId };
      return;
    }
    const k = KEYS[+b.dataset.k];
    ins(k[1], k[2]);
    if (coarse) t.focus();
  });
  /* a suggestion is written when the tap ends, so swiping the suggestion row to scroll it never types anything */ qb.addEventListener(
    "pointerup",
    (e) => {
      const d = pd;
      pd = null;
      if (!d || e.pointerId !== d.id || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      acc(d.c);
      if (coarse) t.focus();
    },
  );
  qb.addEventListener("pointercancel", () => {
    pd = null;
  });
  const pos = () => {
    if (!coarse) return;
    const v = window.visualViewport;
    qb.style.bottom = (v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0) + "px";
  };
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", pos);
    visualViewport.addEventListener("scroll", pos);
  }
  t.addEventListener("focus", () => {
    if (coarse) {
      qb.classList.add("on");
      pos();
    }
    refresh();
  });
  t.addEventListener("blur", () =>
    setTimeout(() => {
      if (document.activeElement === t) return;
      if (coarse) qb.classList.remove("on");
      refresh();
    }, 150),
  );
  ["input", "keyup", "click"].forEach((ev) => t.addEventListener(ev, refresh));
  refresh();
})();
(() => {
  const g = (i) => document.getElementById(i),
    H = (n, l) => (n >>> 0).toString(16).toUpperCase().padStart(l, "0");
  const R16 = "AX CX DX BX SP BP SI DI".split(" "),
    R8 = "AL CL DL BL AH CH DH BH".split(" "),
    SR = "ES CS SS DS".split(" ");
  const ALU = { ADD: 0, OR: 1, ADC: 2, SBB: 3, AND: 4, SUB: 5, XOR: 6, CMP: 7 },
    SHF = { ROL: 0, ROR: 1, RCL: 2, RCR: 3, SHL: 4, SAL: 4, SHR: 5, SAR: 7 },
    UNA = { NOT: 2, NEG: 3, MUL: 4, IMUL: 5, DIV: 6, IDIV: 7 };
  const NO = {
    NOP: [144],
    INSB: [108],
    INSW: [109],
    OUTSB: [110],
    OUTSW: [111],
    HLT: [244],
    CLC: [248],
    STC: [249],
    CMC: [245],
    CLD: [252],
    STD: [253],
    CLI: [250],
    STI: [251],
    CBW: [152],
    CWD: [153],
    LAHF: [159],
    SAHF: [158],
    PUSHF: [156],
    POPF: [157],
    XLAT: [215],
    XLATB: [215],
    DAA: [39],
    DAS: [47],
    AAA: [55],
    AAS: [63],
    AAM: [212, 10],
    AAD: [213, 10],
    RET: [195],
    RETF: [203],
    IRET: [207],
    INTO: [206],
    MOVSB: [164],
    MOVSW: [165],
    CMPSB: [166],
    CMPSW: [167],
    STOSB: [170],
    STOSW: [171],
    LODSB: [172],
    LODSW: [173],
    SCASB: [174],
    SCASW: [175],
  };
  const PF = { REP: 243, REPE: 243, REPZ: 243, REPNE: 242, REPNZ: 242, LOCK: 240 };
  const JCC = "JO JNO JB JAE JE JNE JBE JA JS JNS JP JNP JL JGE JLE JG".split(" "),
    ALS = {
      JC: "JB",
      JNAE: "JB",
      JNB: "JAE",
      JNC: "JAE",
      JZ: "JE",
      JNZ: "JNE",
      JNA: "JBE",
      JNBE: "JA",
      JPE: "JP",
      JPO: "JNP",
      JNGE: "JL",
      JNL: "JGE",
      JNG: "JLE",
      JNLE: "JG",
    };
  const LP = { LOOPNE: 224, LOOPNZ: 224, LOOPE: 225, LOOPZ: 225, LOOP: 226, JCXZ: 227 };
  let L = {},
    V = {},
    cur = 0,
    ur = "";
  const xp = (s) => {
    const t = s.match(/\d+|<<|>>|[-+*\/%()&|^~]/g) || [],
      P = { "|": 1, "^": 2, "&": 3, "<<": 4, ">>": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6 };
    let i = 0;
    const pr = () => {
      const c = t[i++];
      if (c == "(") {
        const v = ex(0);
        i++;
        return v;
      }
      if (c == "-") return -pr();
      if (c == "+") return pr();
      if (c == "~") return ~pr();
      if (c === undefined || !/^\d/.test(c)) throw "Bad value";
      return +c;
    };
    const ex = (m) => {
      let a = pr(),
        o;
      while ((o = t[i]) && P[o] > m) {
        i++;
        const b = ex(P[o]);
        a =
          o == "+"
            ? a + b
            : o == "-"
              ? a - b
              : o == "*"
                ? a * b
                : o == "/"
                  ? b
                    ? (a / b) | 0
                    : 0
                  : o == "%"
                    ? b
                      ? a % b
                      : 0
                    : o == "&"
                      ? a & b
                      : o == "|"
                        ? a | b
                        : o == "^"
                          ? a ^ b
                          : o == "<<"
                            ? a << b
                            : a >> b;
      }
      return a;
    };
    const v = ex(0);
    if (i < t.length) throw "Bad value";
    return v | 0;
  };
  /* text of a line without its comment. A ";" or "," between quotes is a character, not a comment or a separator */
  const code = (s) => s.replace(/("[^"]*"|'[^']*')|;.*$/g, (_, q) => q || "");
  const split = (s) => (s.match(/(?:"[^"]*"|'[^']*'|[^,])+/g) || []).map((x) => x.trim());
  const ev = (s) => {
    s = s
      .replace(/('.'|".")|\b(offset|short|near)\b/gi, (_, q) => q || "")
      .replace(/0x[0-9a-f]+\b|\d\w*|'.'|"."|\$|[a-z_.?@][\w.?@]*/gi, (t) => {
        if (t == "$") return cur;
        if (t[0] == "'" || t[0] == '"') return t.charCodeAt(1);
        if (/^0x/i.test(t) || /^\d[0-9a-f]*h$/i.test(t)) return parseInt(t, 16);
        if (/^[01]+b$/i.test(t)) return parseInt(t, 2);
        if (/^\d+$/.test(t)) return parseInt(t, 10);
        if (/^\d/.test(t)) throw "Bad number " + t;
        if (/^@(data|code|stack)$/i.test(t)) return 0;
        const v = L[t.toUpperCase()];
        if (v === undefined) {
          if (/^[0-9a-f]+h$/i.test(t)) return parseInt(t, 16);
          ur = ur || t;
          return 0;
        }
        return v;
      });
    if (!/^[\d\s+\-*\/%()<>&|^~]*$/.test(s)) throw "Bad value: " + s.trim();
    return xp(s);
  };
  /* a value that must fit in z bytes (signed or unsigned); a larger one is an error, never cut silently */
  const fit = (v, z) => {
    const max = z > 1 ? 65535 : 255;
    if (v < -(max + 1) / 2 || v > max)
      throw "Value " + v + " does not fit in " + z * 8 + " bits (" + -(max + 1) / 2 + " to " + max + ")";
    return v;
  };
  const evz = (s, z) => fit(ev(s), z);
  const po = (t) => {
    let m,
      z = 0,
      sg = -1;
    t = t.trim();
    if ((m = t.match(/^(byte|word)\b(\s+ptr\b)?\s*/i))) {
      z = /^b/i.test(m[1]) ? 1 : 2;
      t = t.slice(m[0].length);
    }
    if ((m = t.match(/^(es|cs|ss|ds)\s*:\s*/i))) {
      sg = SR.indexOf(m[1].toUpperCase());
      t = t.slice(m[0].length);
    }
    const u = t.toUpperCase();
    let n;
    if ((n = R16.indexOf(u)) >= 0) return { k: "r", n, z: 2 };
    if ((n = R8.indexOf(u)) >= 0) return { k: "r", n, z: 1 };
    if ((n = SR.indexOf(u)) >= 0) return { k: "s", n };
    if ((m = t.match(/^([^\[]*)\[(.*)\]$/))) {
      const rs = [],
        e = m[2] + (m[1].trim() ? "+" + m[1] : "");
      /* a register can only be added: [BX-SI] or [BX*2] do not exist */
      if (
        /(?:[^+\s]\s*|\w\s+)\b(bx|bp|si|di)\b|\b(bx|bp|si|di)\b\s*[^+\-\s]|\b([acd]x|sp|[a-d][lh])\b/i.test(e)
      )
        throw "Bad address: " + t;
      const d = evz(
          e.replace(/\b(bx|bp|si|di)\b/gi, (a) => (rs.push(a.toUpperCase()), "0")),
          2,
        ),
        rm = { "BP,DI": 3, "BP,SI": 2, "BX,DI": 1, "BX,SI": 0, SI: 4, DI: 5, BP: 6, BX: 7 }[rs.sort().join()];
      if (!rs.length) return { k: "m", rm: 6, md: 0, dl: 2, d, dir: 1, z, g: sg };
      if (rm === undefined) throw "Bad address: " + t;
      const md = d == 0 && rm != 6 ? 0 : d >= -128 && d < 128 ? 1 : 2;
      return { k: "m", rm, md, dl: md, d, z, g: sg };
    }
    const w = V[u];
    if (w) return { k: "m", rm: 6, md: 0, dl: 2, d: evz(t, 2), dir: 1, z: z || w, g: sg };
    return { k: "i", v: t };
  };
  const MM = (x, o) =>
    o.k == "r"
      ? [192 | (x << 3) | o.n]
      : [
          (o.md << 6) | (x << 3) | o.rm,
          ...(o.dl == 1 ? [o.d & 255] : o.dl == 2 ? [o.d & 255, (o.d >> 8) & 255] : []),
        ];
  const SP = (o) => (o.k == "m" && o.g >= 0 ? [[38, 46, 54, 62][o.g]] : []);
  const E = (op, x, o, ib = []) => {
    if (o.k != "r" && o.k != "m") throw "Invalid operand";
    return [...SP(o), op, ...MM(x, o), ...ib];
  };
  const Z = (a, b = {}) => {
    if (a.z && b.z && a.z != b.z) throw "Operand sizes differ";
    return a.z || b.z || 0;
  };
  const im = (v, z) => (z > 1 ? [v & 255, (v >> 8) & 255] : [v & 255]);
  const ti = (o) => {
    if (o.k != "i") throw "Port must be a number or DX";
    const v = ev(o.v);
    if (v < 0 || v > 255)
      throw "Port " + H(v & 65535, 3) + "h needs DX: only ports 0 to 0FFh can be written directly";
    return v;
  };
  const FJ = (mn, ops) => {
    if (ops.length != 1) return null;
    const j = mn == "JMP",
      x = ops[0].trim();
    let m;
    if ((m = x.match(/^(far|dword)\s+(?:ptr\s+)?([\s\S]+)$/i))) {
      const y = m[2].trim();
      if (R16.includes(y.toUpperCase()) || R8.includes(y.toUpperCase()))
        throw mn + " FAR can't use a register: use a label, seg:offset or [memory]";
      if (/\[/.test(y) || V[y.toUpperCase()]) {
        const p = po(y);
        if (p.k != "m") throw mn + " FAR needs a label, seg:offset or [memory]";
        return E(255, j ? 5 : 3, p);
      }
      if (/^dword$/i.test(m[1])) throw "DWORD PTR needs a [memory] operand";
      const t = ev(y);
      return [j ? 234 : 154, t & 255, (t >> 8) & 255, 0, 0];
    }
    if ((m = x.match(/^([^\[\]:]+):([^\[\]:]+)$/)) && !/^(es|cs|ss|ds)$/i.test(m[1].trim())) {
      const sv = evz(m[1], 2),
        of = evz(m[2], 2);
      return [j ? 234 : 154, of & 255, (of >> 8) & 255, sv & 255, (sv >> 8) & 255];
    }
    return null;
  };
  const enc = (mn, ops) => {
    if (mn == "JMP" || mn == "CALL") {
      const fj = FJ(mn, ops);
      if (fj) return fj;
    }
    const a = ops.length ? po(ops[0]) : 0,
      b = ops.length > 1 ? po(ops[1]) : 0,
      jc = JCC.indexOf(ALS[mn] || mn),
      need = (n) => {
        if (ops.length != n) throw mn + " needs " + n + " operand" + (n > 1 ? "s" : "");
      };
    if ((mn == "RET" || mn == "RETF") && ops.length)
      return [mn == "RET" ? 194 : 202, ...im(evz(ops[0], 2), 2)];
    if (NO[mn]) {
      need(0);
      return NO[mn];
    }
    if (mn == "MOVS" || mn == "STOS" || mn == "LODS") {
      const P = ops.map(po),
        mv = mn == "MOVS";
      if (mv ? P.length != 0 && P.length != 2 : P.length > 2)
        throw mn + " needs " + (mv ? "0 or 2" : "0 to 2") + " operands";
      let z = 0,
        src = null;
      P.forEach((o, i) => {
        if (o.k == "r") {
          if (mv || o.n) throw mn + " accepts only AL or AX as a register";
          z = Z({ z }, o);
        } else if (o.k == "m") {
          const dst = mv ? i == 0 : mn == "STOS";
          if (o.rm != (dst ? 5 : 4) || o.d)
            throw (
              mn +
              " uses " +
              (mv
                ? "[DI] as the destination and [SI] as the source"
                : dst
                  ? "[DI] as the destination"
                  : "[SI] as the source")
            );
          if (dst && o.g >= 0 && o.g != 0) throw "The destination segment is always ES";
          if (!dst) src = o;
          z = Z({ z }, o);
        } else throw "Invalid operand";
      });
      if (!z) throw mn + " needs a size: use " + mn + "B / " + mn + "W or add BYTE PTR / WORD PTR";
      return [
        ...(src && src.g >= 0 && src.g != 3 ? SP(src) : []),
        { MOVS: 164, STOS: 170, LODS: 172 }[mn] + (z > 1),
      ];
    }
    if (mn == "INS" || mn == "OUTS") {
      need(2);
      const i = mn == "INS",
        m = i ? a : b,
        p = i ? b : a;
      if (p.k != "r" || p.n != 2 || p.z != 2) throw mn + " needs DX as the port";
      if (m.k != "m" || m.rm != (i ? 5 : 4) || m.d)
        throw mn + " uses " + (i ? "[DI] as the destination" : "[SI] as the source");
      if (i && m.g >= 0 && m.g != 0) throw "The destination segment is always ES";
      if (!m.z) throw mn + " needs a size: use " + mn + "B / " + mn + "W or add BYTE PTR / WORD PTR";
      return [...(!i && m.g >= 0 && m.g != 3 ? SP(m) : []), 108 + (i ? 0 : 2) + (m.z > 1)];
    }
    if (mn == "INT") {
      need(1);
      const v = evz(ops[0], 1) & 255;
      return v == 3 ? [204] : [205, v];
    }
    if (mn in ALU) {
      need(2);
      const i = ALU[mn];
      if (b.k == "i") {
        const v = ev(b.v),
          z = Z(a);
        if (!z) throw "Add BYTE PTR or WORD PTR";
        fit(v, z);
        if (a.k == "r" && !a.n) return z == 1 ? [i * 8 + 4, v & 255] : [i * 8 + 5, ...im(v, 2)];
        return z == 1
          ? E(128, i, a, [v & 255])
          : v >= -128 && v < 128
            ? E(131, i, a, [v & 255])
            : E(129, i, a, im(v, 2));
      }
      if (a.k == "m" && b.k == "m") throw "Memory to memory is not allowed";
      const z = Z(a, b);
      return b.k == "r" && a.k != "r" ? E(i * 8 + (z > 1), b.n, a) : E(i * 8 + 2 + (z > 1), a.n, b);
    }
    if (mn == "MOV") {
      need(2);
      if (a.k == "s" || b.k == "s") {
        if (a.k == "s" && a.n == 1) throw "MOV CS is not valid";
        if (a.k == "s" && (b.k == "i" || b.k == "s")) throw "Invalid MOV to segment register";
        if (a.z == 1 || b.z == 1) throw "Operand sizes differ: a segment register has 16 bits";
        return a.k == "s" ? E(142, a.n, b) : E(140, b.n, a);
      }
      if (b.k == "i") {
        const v = ev(b.v);
        if (a.z) fit(v, a.z);
        if (a.k == "r") return a.z == 1 ? [176 + a.n, v & 255] : [184 + a.n, ...im(v, 2)];
        if (!a.z) throw "Add BYTE PTR or WORD PTR";
        return E(198 + (a.z > 1), 0, a, im(v, a.z));
      }
      if (a.k == "m" && b.k == "m") throw "Memory to memory is not allowed";
      const z = Z(a, b);
      if (a.k == "r" && !a.n && b.dir) return [...SP(b), 160 + (z > 1), b.d & 255, (b.d >> 8) & 255];
      if (b.k == "r" && !b.n && a.dir) return [...SP(a), 162 + (z > 1), a.d & 255, (a.d >> 8) & 255];
      return b.k == "r" && a.k != "r" ? E(136 + (z > 1), b.n, a) : E(138 + (z > 1), a.n, b);
    }
    if (mn == "XCHG") {
      need(2);
      let x = a,
        y = b;
      if (x.k != "r") [x, y] = [y, x];
      if (x.k != "r") throw "XCHG needs a register";
      const z = Z(x, y);
      if (z == 2 && y.k == "r" && (!x.n || !y.n)) return [144 + (x.n || y.n)];
      return E(134 + (z > 1), x.n, y);
    }
    if (mn == "TEST") {
      need(2);
      if (b.k == "i") {
        const v = ev(b.v),
          z = Z(a);
        if (!z) throw "Add BYTE PTR or WORD PTR";
        fit(v, z);
        if (a.k == "r" && !a.n) return z == 1 ? [168, v & 255] : [169, ...im(v, 2)];
        return E(246 + (z > 1), 0, a, im(v, z));
      }
      let x = a,
        y = b;
      if (x.k == "r" && y.k == "m") [x, y] = [y, x];
      if (y.k != "r") throw "Invalid TEST operands";
      return E(132 + (Z(x, y) > 1), y.n, x);
    }
    if (mn == "LEA" || mn == "LDS" || mn == "LES") {
      need(2);
      if (a.k != "r" || a.z != 2 || b.k != "m") throw mn + " needs reg16, [memory]";
      return E({ LEA: 141, LDS: 197, LES: 196 }[mn], a.n, b);
    }
    if (mn == "INC" || mn == "DEC") {
      need(1);
      const d = +(mn == "DEC");
      if (a.k == "r" && a.z == 2) return [64 + d * 8 + a.n];
      const z = Z(a);
      if (!z) throw "Add BYTE PTR or WORD PTR";
      return E(254 + (z > 1), d, a);
    }
    if (mn in UNA) {
      need(1);
      const z = Z(a);
      if (!z) throw "Add BYTE PTR or WORD PTR";
      return E(246 + (z > 1), UNA[mn], a);
    }
    if (mn in SHF) {
      need(2);
      const z = Z(a);
      if (!z) throw "Add BYTE PTR or WORD PTR";
      const cl = b.k == "r" && b.z == 1 && b.n == 1;
      if (!cl && !(b.k == "i" && ev(b.v) == 1)) throw "Shift count must be 1 or CL";
      return E(208 + (z > 1) + 2 * cl, SHF[mn], a);
    }
    if (mn == "PUSH" || mn == "POP") {
      need(1);
      const p = mn == "PUSH";
      if (a.k == "r") {
        if (a.z != 2) throw "Use a 16-bit register";
        return [(p ? 80 : 88) + a.n];
      }
      if (a.k == "s") {
        if (!p && a.n == 1) throw "POP CS is not valid";
        return [(p ? 6 : 7) + a.n * 8];
      }
      return E(p ? 255 : 143, p ? 6 : 0, a);
    }
    if (mn == "IN") {
      need(2);
      if (a.k != "r" || a.n) throw "IN needs AL or AX";
      return b.k == "r" && b.n == 2 && b.z == 2 ? [236 + (a.z > 1)] : [228 + (a.z > 1), ti(b)];
    }
    if (mn == "OUT") {
      need(2);
      if (b.k != "r" || b.n) throw "OUT needs AL or AX";
      return a.k == "r" && a.n == 2 && a.z == 2 ? [238 + (b.z > 1)] : [230 + (b.z > 1), ti(a)];
    }
    if (mn in LP || jc >= 0) {
      need(1);
      const d = ev(ops[0]) - (cur + 2);
      if (!ur && (d < -128 || d > 127)) throw "Jump out of range (" + d + " bytes). Use JMP for long jumps";
      return [mn in LP ? LP[mn] : 112 + jc, d & 255];
    }
    if (mn == "JMP" || mn == "CALL") {
      need(1);
      const j = mn == "JMP";
      if (a.k != "i") return E(255, j ? 4 : 2, a);
      const t = ev(ops[0]),
        d = t - (cur + 2);
      if (j && !/\bnear\b/i.test(ops[0]) && d >= -128 && d < 128) return [235, d & 255];
      const w = t - (cur + 3);
      return [j ? 233 : 232, w & 255, (w >> 8) & 255];
    }
    throw "Unknown instruction " + mn;
  };
  const dat = (w, s) => {
    const o = [],
      put = (v) => {
        fit(v, w ? 2 : 1);
        w ? o.push(v & 255, (v >> 8) & 255) : o.push(v & 255);
      };
    split(s).forEach((t) => {
      let m;
      if (/^("[^"]*"|'[^']*')$/.test(t) && t.length > 3)
        [...t.slice(1, -1)].forEach((c) => put(c.charCodeAt(0)));
      else if ((m = t.match(/^(.+?)\s+dup\s*\((.*)\)$/i))) {
        const n = ev(m[1]),
          v = m[2].trim() == "?" ? 0 : ev(m[2]);
        for (let i = 0; i < n; i++) put(v);
      } else put(t == "?" ? 0 : ev(t));
    });
    return o;
  };
  /* puts the lines at their addresses. base = the lowest address (ORG may also go back to a smaller one), start = the first line */
  const image = (out, err, org) => {
    if (!out.length) return { img: [], base: org, start: org };
    const base = Math.min(...out.map((o) => o.a)),
      img = [],
      by = [];
    out.forEach((o) => {
      let m = o.a + o.b.length > 65536 ? "The code goes past address 0FFFFh" : "";
      o.b.forEach((x, i) => {
        const k = o.a - base + i;
        if (by[k] !== undefined && !m)
          m = "Address " + H(o.a + i, 4) + "h is already used by line " + (by[k] + 1);
        by[k] = o.n;
        img[k] = x & 255;
      });
      if (m) err.push({ n: o.n, m });
    });
    err.sort((a, b) => a.n - b.n);
    return { img: Array.from(img, (x) => x || 0), base, start: out[0].a };
  };
  const pass = (ls) => {
    const N = {},
      out = [],
      err = [],
      at = {}; /* the line that defined each name */
    let ent = null,
      org = null;
    const def = (name, v, n) => {
      const k = name.toUpperCase();
      if (Object.hasOwn(at, k)) throw "Name " + name + " is already used in line " + (at[k] + 1);
      at[k] = n;
      N[k] = v;
    };
    cur = 8192;
    ls.forEach((raw, n) => {
      let s = code(raw).trim(),
        m,
        b,
        pre = [];
      if (!s) return;
      ur = "";
      try {
        if ((m = s.match(/^([a-z_.?@][\w.?@]*)\s+segment\b/i))) {
          N[m[1].toUpperCase()] = 0;
          return;
        }
        if (/^(\.\w+|assume\b|ends\b|endp\b|segment\b)/i.test(s) || /^\S+\s+(endp|ends|segment)\b/i.test(s))
          return;
        if ((m = s.match(/^(\S+)\s+proc\b/i))) {
          def(m[1], cur, n);
          return;
        }
        if ((m = s.match(/^([a-z_.?@][\w.?@]*)\s*:\s*(.*)$/i))) {
          def(m[1], cur, n);
          s = m[2];
        } else if ((m = s.match(/^([a-z_.?@][\w.?@]*)\s+(equ|db|dw)\b\s*(.*)$/i))) {
          if (/^equ$/i.test(m[2])) {
            def(m[1], ev(m[3]), n);
            if (ur) throw "Unknown symbol " + ur;
            s = "";
          } else {
            def(m[1], cur, n);
            V[m[1].toUpperCase()] = /^db$/i.test(m[2]) ? 1 : 2;
            s = m[2] + " " + m[3];
          }
        }
        if (!s) return;
        m = s.match(/^(\S+)\s*(.*)$/);
        let mn = m[1].toUpperCase(),
          rest = m[2].trim();
        while (PF[mn]) {
          pre.push(PF[mn]);
          m = rest.match(/^(\S+)\s*(.*)$/);
          if (!m) throw "Missing instruction after " + mn;
          mn = m[1].toUpperCase();
          rest = m[2].trim();
        }
        if (mn == "END") {
          if (rest) {
            ent = ev(rest) & 65535;
            if (ur) throw "Unknown symbol " + ur;
          }
          return;
        }
        if (mn == "ORG") {
          cur = evz(rest, 2) & 65535;
          org ??= cur;
          return;
        }
        b = pre.concat(mn == "DB" || mn == "DW" ? dat(mn == "DW", rest) : enc(mn, rest ? split(rest) : []));
        if (ur) err.push({ n, m: "Unknown symbol " + ur });
      } catch (e) {
        err.push({ n, m: e.message || String(e) });
        b = 0;
      }
      if (b && b.length) {
        out.push({ n, a: cur, b, t: raw.trim() });
        cur += b.length;
      }
    });
    return { N, out, err, ent, ...image(out, err, org) };
  };
  const asm = (src) => {
    const ls = src.split("\n");
    let r,
      pv = "";
    L = {};
    V = {};
    for (let p = 0; p < 12; p++) {
      r = pass(ls);
      const sg = JSON.stringify(r.N);
      if (sg == pv) break;
      pv = sg;
      L = r.N;
    }
    return r;
  };
  const MN = [
    ...new Set([
      ...Object.keys(NO),
      ...Object.keys(ALU),
      ...Object.keys(SHF),
      ...Object.keys(UNA),
      ...Object.keys(PF),
      ...Object.keys(LP),
      ...JCC,
      ...Object.keys(ALS),
      "MOV",
      "MOVS",
      "STOS",
      "LODS",
      "INS",
      "OUTS",
      "XCHG",
      "TEST",
      "LEA",
      "LDS",
      "LES",
      "INC",
      "DEC",
      "PUSH",
      "POP",
      "IN",
      "OUT",
      "INT",
      "JMP",
      "CALL",
      "RET",
      "RETF",
      "ORG",
      "DB",
      "DW",
      "END",
    ]),
  ];
  window.asmMN = MN;
  const lev = (a, b) => {
    const d = [];
    for (let i = 0; i <= a.length; i++) d[i] = [i];
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1),
        );
    return d[a.length][b.length];
  };
  const near = (w, list) => {
    w = w.toUpperCase();
    let best = "",
      bd = 99;
    list.forEach((x) => {
      if (Math.abs(x.length - w.length) > 2) return;
      const d = lev(w, x);
      if (d < bd) {
        bd = d;
        best = x;
      }
    });
    return bd <= (w.length <= 3 ? 1 : 2) ? best : "";
  };
  const HT = [
    [
      /^Add BYTE PTR or WORD PTR/,
      "The size is unclear. Example: MOV BYTE PTR [BX], 5",
      "الحجم غير واضح. مثال: MOV BYTE PTR [BX], 5",
    ],
    [
      /^Memory to memory/,
      "Go through a register: MOV AL, [SI] then MOV [DI], AL",
      "استخدم مسجلاً كوسيط: MOV AL, [SI] ثم MOV [DI], AL",
    ],
    [
      /^Operand sizes differ/,
      "Use registers of the same size (AL with BL, or AX with BX).",
      "استخدم مسجلات بنفس الحجم (AL مع BL أو AX مع BX).",
    ],
    [
      / needs \d operand/,
      "Check the operands: separate them with a comma, e.g. MOV AX, BX.",
      "تحقق من المعاملات: افصلها بفاصلة مثل MOV AX, BX.",
    ],
    [
      /^Bad (value|number)/,
      "Numbers: 10 decimal, 0Ah or 0x0A hex, 1010b binary. Hex starting with a letter needs a leading 0 (0FFh).",
      "الأرقام: 10 عشري، 0Ah أو 0x0A سداسي، 1010b ثنائي. السداسي الذي يبدأ بحرف يحتاج 0 قبله (0FFh).",
    ],
    [
      /^Value .* does not fit in 8 bits/,
      "One byte holds at most 255 (0FFh). Larger numbers need 16 bits, e.g. MOV AX, 300.",
      "البايت يتسع حتى 255 (0FFh). الأعداد الأكبر تحتاج 16 بت مثل MOV AX, 300.",
    ],
    [
      /^Value .* does not fit in 16 bits/,
      "The largest 16-bit number is 65535 (0FFFFh).",
      "أكبر عدد بحجم 16 بت هو 65535 (0FFFFh).",
    ],
    [
      /^Port .* needs DX/,
      "Put the port number in DX: MOV DX, 300h then OUT DX, AL",
      "ضع رقم المنفذ في DX: اكتب MOV DX, 300h ثم OUT DX, AL",
    ],
    [
      /^Name .* is already used/,
      "Every label or variable needs its own name. Rename one of the two.",
      "لكل label أو متغير اسم خاص به. غيّر أحد الاسمين.",
    ],
    [
      /^Address .* is already used/,
      "Two parts of the code share the same address. Change the ORG address.",
      "جزءان من الكود لهما العنوان نفسه. غيّر العنوان في ORG.",
    ],
    [/^The code goes past/, "Start from a smaller address with ORG.", "ابدأ من عنوان أصغر باستخدام ORG."],
    [
      /^MOV CS/,
      "CS changes only with a jump: JMP FAR, CALL FAR, RETF or IRET.",
      "لا يتغير CS إلا بقفزة: JMP FAR أو CALL FAR أو RETF أو IRET.",
    ],
    [
      /^Bad address/,
      "Allowed: [BX] [BP] [SI] [DI] [BX+SI] [BX+DI] [BP+SI] [BP+DI], plus an optional number.",
      "المسموح: [BX] [BP] [SI] [DI] [BX+SI] [BX+DI] [BP+SI] [BP+DI] مع رقم اختياري.",
    ],
    [/^Invalid operand/, "Use a register or a [memory] operand here.", "استخدم مسجلاً أو [ذاكرة] هنا."],
    [
      /^Missing instruction/,
      "Write an instruction after the prefix, e.g. REP MOVSB.",
      "اكتب أمراً بعد البادئة مثل REP MOVSB.",
    ],
    [
      /^Jump out of range/,
      "Hop over a long jump: JNE skip / JMP far / skip:",
      "اقفز فوق JMP طويل: JNE skip / JMP far / skip:",
    ],
    [
      /^Invalid MOV to segment/,
      "Load the value into AX first, then MOV DS, AX.",
      "ضع القيمة في AX أولاً ثم MOV DS, AX.",
    ],
    [/^(IN|OUT) needs AL or AX/, "Example: OUT 80h, AL   or   IN AL, 80h", "مثال: OUT 80h, AL أو IN AL, 80h"],
    [/^Port must be/, "Example: IN AL, 80h   or   IN AL, DX", "مثال: IN AL, 80h أو IN AL, DX"],
    [/^Shift count/, "Use SHL AX, 1   or   SHL AX, CL", "استخدم SHL AX, 1 أو SHL AX, CL"],
    [
      /^POP CS/,
      "Use another segment register: POP DS, POP ES or POP SS.",
      "استخدم مسجل مقطع آخر: POP DS أو POP ES أو POP SS.",
    ],
    [
      /^Use a 16-bit register/,
      "Use AX BX CX DX SI DI BP or SP here, e.g. PUSH AX.",
      "استخدم AX أو BX أو CX أو DX أو SI أو DI أو BP أو SP هنا مثل PUSH AX.",
    ],
    [
      /^XCHG needs a register/,
      "One side must be a register: XCHG AX, BX or XCHG AL, [SI].",
      "يجب أن يكون أحد الطرفين مسجلاً: XCHG AX, BX أو XCHG AL, [SI].",
    ],
    [/^Invalid TEST/, "Example: TEST AL, 80h   or   TEST AX, BX", "مثال: TEST AL, 80h أو TEST AX, BX"],
    [
      /^The destination segment/,
      "The destination of string instructions is always ES:DI, so remove the override there.",
      "وجهة أوامر السلاسل دائماً ES:DI، لذا احذف الـ override من الوجهة.",
    ],
  ];
  const errHtml = (x) => {
    const m = x.m,
      ar = document.documentElement.lang == "ar";
    let t = "",
      f = null,
      mm;
    if ((mm = m.match(/^Unknown instruction (\S+)/))) {
      const w = mm[1].replace(/[^\w.?@]/g, ""),
        sg = w == mm[1] ? near(w, MN) : "";
      if (sg) {
        t = ar ? "هل تقصد " + sg + "؟ اضغط للتصحيح." : "Did you mean " + sg + "? Tap to fix.";
        f = [w, sg];
      } else
        t = ar
          ? "تحقق من الإملاء. إن كان label فأنهِه بنقطتين (NAME:)."
          : "Check the spelling. If this is a label, end it with a colon (NAME:).";
    } else if ((mm = m.match(/^Unknown symbol (\S+)/))) {
      const w = mm[1].replace(/[^\w.?@]/g, ""),
        sg =
          w == mm[1]
            ? near(
                w,
                Object.keys(L).filter(
                  (k) =>
                    !/^\d/.test(k) && !(/^[a-f]([0-9a-f]|[0-9a-f]*\d[0-9a-f]*)$/i.test(w) && k.length < 4),
                ),
              )
            : "";
      if (sg) {
        t = ar ? "هل تقصد " + sg + "؟ اضغط للتصحيح." : "Did you mean " + sg + "? Tap to fix.";
        f = [w, sg];
      } else if (/^[a-f][0-9a-f]{0,3}$/i.test(w)) {
        /* the lessons and the kit write numbers in hex without h */
        t = ar
          ? "إن قصدت الرقم فاكتبه 0" + w + "h. اضغط للتصحيح."
          : "For the number write 0" + w + "h. Tap to fix.";
        f = [w, "0" + w + "h"];
      } else
        t = ar
          ? "عرّفه أولاً: label (NAME:) أو متغير (NAME DB 0)."
          : "Define it first: a label (NAME:) or a variable (NAME DB 0).";
    } else if ((mm = m.match(/^Bad number (\d[0-9a-f]*)$/i))) {
      t = ar
        ? "أرقام Hex تنتهي بحرف h: اكتب " + mm[1] + "h. اضغط للتصحيح."
        : "Hex numbers end with h: write " + mm[1] + "h. Tap to fix.";
      f = [mm[1], mm[1] + "h"];
    } else {
      const h = HT.find((r) => r[0].test(m));
      if (h) t = ar ? h[2] : h[1];
    }
    return (
      "<span class=e>Line " +
      (x.n + 1) +
      ": " +
      esc(m) +
      "</span>" +
      (t
        ? "\n<span class=hn" +
          (f ? " data-n=" + x.n + " data-w=" + f[0] + " data-r=" + f[1] : "") +
          ">   ↳ " +
          esc(t) +
          "</span>"
        : "")
    );
  };
  const esc = (s) => s.replace(/[&<>]/g, (c) => "&#" + c.charCodeAt(0) + ";");
  window.m86asm = { asm, errHtml, code };
  const doAsm = (fl) => {
    const o = g("alst"),
      r = asm(g("asm").value);
    window.hlErr && hlErr(r.err.map((x) => x.n));
    if (r.err.length) {
      m86end("err");
      o.innerHTML = r.err.map(errHtml).join("\n");
      return;
    }
    if (!r.img.length) {
      o.textContent = "Nothing to assemble yet.";
      return;
    }
    g("ha").value = H(r.base, 4);
    g("hx").value = r.img.map((x) => H(x, 2)).join(" ");
    ld();
    const start = r.ent ?? r.start,
      se = start !== r.base;
    if (se) {
      ip = start;
      note =
        "Loaded " +
        r.img.length +
        " bytes at " +
        H(r.base, 4) +
        (r.ent != null ? "\nStart (END): " : "\nStart: ") +
        H(start, 4) +
        "\nTo run: TTY, GO, " +
        H(start, 4) +
        ", TTY";
      ui();
    }
    o.innerHTML =
      r.out
        .map(
          (x) =>
            "<span class=h>" +
            H(x.a, 4) +
            "</span>  " +
            x.b
              .map((y) => H(y, 2))
              .join(" ")
              .padEnd(12) +
            " " +
            esc(x.t),
        )
        .join("\n") +
      "\n<span class=h>" +
      r.img.length +
      " bytes loaded at " +
      H(r.base, 4) +
      "h" +
      (se ? " · start " + H(start, 4) + "h" : "") +
      "</span>";
    if (!fl) window.m86asmZ && m86asmZ();
    if (fl) {
      led = 0;
      io.fill(0, 160, 168);
      go();
    }
  };
  /* after assembling, the machine code appears line by line; a wrong line shakes */
  const show = () => {
    const bad = () => document.querySelectorAll("#pHex .lt tr.bad, #alst .e");
    requestAnimationFrame(() => {
      if (bad().length) return;
      tkeMv.list(
        document.querySelectorAll("#pHex .lt tr.lr"),
        { opacity: 0, transform: "translateX(-10px)" },
        30,
      );
      tkeMv.one(g("asst"), [
        { transform: "scale(.94)" },
        { transform: "scale(1.06)" },
        { transform: "none" },
      ]);
    });
    /* the table shows the message a moment later */
    setTimeout(
      () => bad().forEach((e) => e.getClientRects().length && tkeMv.one(e, tkeMv.SHAKE, { duration: 340 })),
      90,
    );
  };
  g("asb").onclick = () => (doAsm(0), show());
  g("asr").onclick = () => (doAsm(1), show());
  g("alst").addEventListener("click", (e) => {
    const b = e.target.closest(".hn[data-r]");
    if (!b) return;
    const t = g("asm"),
      n = +b.dataset.n,
      Ls = t.value.split("\n"),
      w = b.dataset.w,
      r = b.dataset.r;
    if (Ls[n] === undefined) return;
    Ls[n] = Ls[n].replace(
      new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"),
      w == w.toLowerCase() ? r.toLowerCase() : r,
    );
    t.value = Ls.join("\n");
    t.dispatchEvent(new Event("input"));
    g("alst").textContent =
      (document.documentElement.lang == "ar" ? "تم تصحيح السطر " : "Fixed line ") +
      (n + 1) +
      (document.documentElement.lang == "ar"
        ? ". اضغط تجميع أو تجميع وتشغيل."
        : ". Press Assemble or Assemble & Run.");
  });
  g("ast").onclick = () => {
    halt();
  };
  /* leaving the editor (Home button or another view) stops the running program */ {
    const D0 = document.documentElement,
      leave = () => run && halt();
    new MutationObserver((m) => {
      if (m[0].oldValue === "asm" && D0.dataset.view !== "asm") leave();
    }).observe(D0, { attributes: true, attributeFilter: ["data-view"], attributeOldValue: true });
    g("hmb").addEventListener("click", () => {
      if (D0.dataset.view === "asm") leave();
    });
  }
  {
    const H0 = document.documentElement,
      sl = () => {
        g("ast").textContent = H0.lang == "ar" ? "إيقاف" : "Stop";
      };
    new MutationObserver(sl).observe(H0, { attributes: true, attributeFilter: ["lang"] });
    sl();
  }
  g("asm").addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key == "Enter") {
      e.preventDefault();
      doAsm(1);
    }
  });
  const nxb = g("nx").children;
  let nxv = -1;
  /* 8x8 LED matrix: row r = port A0h+r, bit 7 = left column. A pre-drawn bead sprite per state; the canvas is redrawn only when a row byte changes */ const mxD =
      g("mx"),
    mxC = g("mxc"),
    mx2 = mxC.getContext("2d"),
    mxP = new Uint8Array(8);
  let mxS = null,
    mxL = -1,
    mxA = 0,
    mxU = 0,
    mxN = 1;
  const mxRR = (x, X, Y, W, R) => {
    x.beginPath();
    x.moveTo(X + R, Y);
    x.arcTo(X + W, Y, X + W, Y + W, R);
    x.arcTo(X + W, Y + W, X, Y + W, R);
    x.arcTo(X, Y + W, X, Y, R);
    x.arcTo(X, Y, X + W, Y, R);
    x.closePath();
  };
  const mxSp = (lite) => {
    const mk = (on) => {
      const c = document.createElement("canvas");
      c.width = c.height = 40;
      const x = c.getContext("2d");
      if (on) {
        if (!lite) {
          const h = x.createRadialGradient(20, 20, 8, 20, 20, 22);
          h.addColorStop(0, "#ff7a1a88");
          h.addColorStop(1, "#ff7a1a00");
          x.fillStyle = h;
          x.fillRect(0, 0, 40, 40);
        }
        const b = x.createLinearGradient(5, 4, 35, 36);
        b.addColorStop(0, "#ffc98a");
        b.addColorStop(0.45, "#ff8a2a");
        b.addColorStop(1, "#d9500a");
        x.fillStyle = b;
        mxRR(x, 4, 4, 32, 8);
        x.fill();
        x.fillStyle = "#ffffff40";
        mxRR(x, 8, 7, 24, 5);
        x.fill();
      } else {
        x.fillStyle = "#1a110c";
        mxRR(x, 4, 4, 32, 8);
        x.fill();
        x.strokeStyle = "#3d2e23";
        x.lineWidth = 1.5;
        x.stroke();
      }
      return c;
    };
    return [mk(0), mk(1)];
  };
  const mxDr = () => {
    const l = document.documentElement.classList.contains("lite") ? 1 : 0;
    if (!mxS || mxL !== l) {
      mxS = mxSp(l);
      mxL = l;
    }
    mx2.fillStyle = "#0b0f18";
    mx2.fillRect(0, 0, 320, 320);
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) mx2.drawImage(mxS[(io[160 + r] >> (7 - c)) & 1], c * 40, r * 40);
  };
  mxD.addEventListener("toggle", () => {
    if (mxA) mxA = 0;
    else mxU = !mxD.open;
    if (mxD.open) mxDr();
  });
  uiPost.push(function () {
    g("lh").textContent = "OUT " + H(led, 2) + "h";
    if (led !== nxv) {
      nxv = led;
      nxb[0].textContent = H((led >> 4) & 15, 1);
      nxb[1].textContent = H(led & 15, 1);
    }
    let ch = 0,
      any = 0;
    for (let i = 0; i < 8; i++) {
      const v = io[160 + i];
      if (v !== mxP[i]) {
        mxP[i] = v;
        ch = 1;
      }
      if (v) any = 1;
    }
    if (any && ch && !mxD.open && !mxU) {
      mxA = 1;
      mxD.open = true;
    }
    if (mxD.open && ch) mxDr();
  });
  ui();
})();
const EX = [
  [
    "Sum of 1..10",
    `; Sum of 1..10  ->  [2100h] and LEDs\n        ORG  2000h\n        MOV  AX, 0\n        MOV  CX, 10\nAGAIN:  ADD  AX, CX\n        LOOP AGAIN\n        MOV  [2100h], AX\n        OUT  80h, AL\n        INT  3\n`,
  ],
  [
    "Running light",
    `; Running light on the 8 LEDs (port 80h)\n        ORG  2000h\n        MOV  AL, 1\nSHOW:   OUT  80h, AL\n        MOV  CX, 0FFFFh\nDELAY:  LOOP DELAY\n        ROL  AL, 1\n        JMP  SHOW\n`,
  ],
  [
    "Binary counter (LEDs)",
    `; Binary counter on the LEDs\n        ORG  2000h\n        MOV  AL, 0\nNEXT:   OUT  80h, AL\n        MOV  CX, 0FFFFh\nWAIT:   LOOP WAIT\n        INC  AL\n        JMP  NEXT\n`,
  ],
  [
    "Traffic light (LEDs)",
    `; D2 red, D0 green, D1 yellow\n        ORG  2000h\nLIGHT:  MOV  AL, 04h\n        CALL SHOW\n        MOV  AL, 01h\n        CALL SHOW\n        MOV  AL, 02h\n        CALL SHOW\n        JMP  LIGHT\nSHOW:   OUT  80h, AL\n        MOV  CX, 0FFFFh\nWAIT:   LOOP WAIT\n        RET\n`,
  ],
  [
    "Fibonacci -> 2100h",
    `; First 10 Fibonacci numbers stored from 2100h\n        ORG  2000h\n        MOV  SI, 2100h\n        MOV  CX, 10\n        MOV  AL, 0\n        MOV  BL, 1\nFIB:    MOV  [SI], AL\n        INC  SI\n        MOV  DL, AL\n        ADD  DL, BL\n        MOV  AL, BL\n        MOV  BL, DL\n        LOOP FIB\n        INT  3\n`,
  ],
  [
    "Factorial of 5",
    `; 5! = 78h -> [2100h] and LEDs\n        ORG  2000h\n        MOV  AX, 1\n        MOV  CX, 5\nFACT:   MUL  CX\n        LOOP FACT\n        MOV  [2100h], AX\n        OUT  80h, AL\n        INT  3\n`,
  ],
  [
    "Largest of 5 bytes",
    `; Largest of 5 bytes -> [2110h] and LEDs\n        ORG  2000h\n        MOV  SI, OFFSET DATA\n        MOV  CX, 5\n        MOV  AL, 0\nSCAN:   CMP  AL, [SI]\n        JAE  SKIP\n        MOV  AL, [SI]\nSKIP:   INC  SI\n        LOOP SCAN\n        MOV  [2110h], AL\n        OUT  80h, AL\n        INT  3\nDATA:   DB   12h, 45h, 0A7h, 3Ch, 8Eh\n`,
  ],
  [
    "Bubble sort (6 bytes)",
    `; Sort 6 bytes at 2100h in ascending order\n        ORG  2000h\n        MOV  DL, 5\nOUTER:  MOV  SI, 2100h\n        MOV  CL, DL\n        MOV  CH, 0\nINNER:  MOV  AL, [SI]\n        CMP  AL, [SI+1]\n        JBE  OK\n        XCHG AL, [SI+1]\n        MOV  [SI], AL\nOK:     INC  SI\n        LOOP INNER\n        DEC  DL\n        JNZ  OUTER\n        INT  3\n        ORG  2100h\n        DB   9, 3, 7, 1, 8, 2\n`,
  ],
  [
    "Copy block (REP MOVSB)",
    `; Copy 8 bytes from 2100h to 2200h\n        ORG  2000h\n        MOV  SI, 2100h\n        MOV  DI, 2200h\n        MOV  CX, 8\n        CLD\n        REP  MOVSB\n        INT  3\n        ORG  2100h\n        DB   11h, 22h, 33h, 44h, 55h, 66h, 77h, 88h\n`,
  ],
  [
    "Matrix: Checkerboard",
    `; 8x8 LED matrix: checkerboard (row r = port A0h + r)\n        ORG  2000h\n        MOV  DX, 00A0h\n        MOV  CX, 8\n        MOV  AL, 0AAh\nROW:    OUT  DX, AL\n        NOT  AL\n        INC  DX\n        LOOP ROW\n        INT  3\n`,
  ],
  [
    "Matrix: Heart",
    `; 8x8 LED matrix: draw a heart from a table of 8 bytes\n        ORG  2000h\n        MOV  SI, 2100h\n        MOV  DX, 00A0h\n        MOV  CX, 8\nROW:    MOV  AL, [SI]\n        OUT  DX, AL\n        INC  SI\n        INC  DX\n        LOOP ROW\n        INT  3\n        ORG  2100h\n        DB   66h, 0FFh, 0FFh, 0FFh, 7Eh, 3Ch, 18h, 00h\n`,
  ],
  [
    "Matrix: Beating heart",
    `; 8x8 LED matrix: a beating heart (two 8-byte frames)\n        ORG  2000h\nBEAT:   MOV  SI, 2100h\n        CALL DRAW\n        CALL WAIT\n        MOV  SI, 2108h\n        CALL DRAW\n        CALL WAIT\n        JMP  BEAT\nDRAW:   MOV  DX, 00A0h\n        MOV  CX, 8\nROW:    MOV  AL, [SI]\n        OUT  DX, AL\n        INC  SI\n        INC  DX\n        LOOP ROW\n        RET\nWAIT:   MOV  BX, 2\nW1:     MOV  CX, 0FFFFh\nW2:     LOOP W2\n        DEC  BX\n        JNZ  W1\n        RET\n        ORG  2100h\n        DB   00h, 00h, 24h, 7Eh, 7Eh, 3Ch, 18h, 00h\n        DB   66h, 0FFh, 0FFh, 0FFh, 7Eh, 3Ch, 18h, 00h\n`,
  ],
  [
    "Matrix: Sweeping pixel",
    `; 8x8 LED matrix: one pixel sweeps every row, left to right\n        ORG  2000h\nSTART:  MOV  DX, 00A0h\n        MOV  BX, 8\nROW:    MOV  AL, 80h\nCOL:    OUT  DX, AL\n        CALL WAIT\n        SHR  AL, 1\n        JNZ  COL\n        OUT  DX, AL\n        INC  DX\n        DEC  BX\n        JNZ  ROW\n        JMP  START\nWAIT:   MOV  CX, 3000h\nW1:     LOOP W1\n        RET\n`,
  ],
  [
    "80186: OUTSB to LEDs",
    `; Intel 80186 only: OUTSB sends a table of bytes to the LEDs (port 80h)\n        ORG  2000h\n        MOV  SI, OFFSET TABLE\n        MOV  DX, 0080h\n        MOV  CX, 4\nSEND:   OUTSB\n        PUSH CX\n        MOV  CX, 0FFFFh\nWAIT:   LOOP WAIT\n        POP  CX\n        LOOP SEND\n        INT  3\nTABLE:  DB   81h, 42h, 24h, 18h\n`,
  ],
  [
    "80186: OUTS heart",
    `; Intel 80186 only: OUTS DX, BYTE PTR [SI] draws a heart on the 8x8 matrix\n        ORG  2000h\n        MOV  SI, OFFSET HEART\n        MOV  DX, 00A0h\n        MOV  CX, 8\nROW:    OUTS DX, BYTE PTR [SI]\n        INC  DX\n        LOOP ROW\n        INT  3\nHEART:  DB   66h, 0FFh, 0FFh, 0FFh, 7Eh, 3Ch, 18h, 00h\n`,
  ],
  [
    "80186: REP INSB",
    `; Intel 80186 only: REP INSB reads port 80h (the LEDs) 8 times into 2100h\n        ORG  2000h\n        MOV  AL, 5Ah\n        OUT  80h, AL\n        MOV  DI, 2100h\n        MOV  DX, 0080h\n        MOV  CX, 8\n        CLD\n        REP  INSB\n        INT  3\n`,
  ],
  [
    "80186: INS word",
    `; Intel 80186 only: INS WORD PTR [DI], DX reads ports A0h and A1h as one word\n        ORG  2000h\n        MOV  AL, 18h\n        OUT  0A0h, AL\n        MOV  AL, 3Ch\n        OUT  0A1h, AL\n        MOV  DX, 00A0h\n        MOV  DI, 2100h\n        INS  WORD PTR [DI], DX\n        INT  3\n`,
  ],
];
/*I30*/ const eb = document.createElement("div");
eb.id = "eb";
t.parentNode.appendChild(eb);
let er = [];
/* line height and top padding of the editor. They depend only on text size, screen size, view and tab, so they are measured again
   only when one of these changes: getComputedStyle makes the browser recalculate the styles of the page */
const edM = (() => {
  const H = document.documentElement,
    card = t.closest(".card");
  let key = "",
    m;
  return () => {
    const k = [
      H.style.getPropertyValue("--fz"),
      innerWidth,
      innerHeight,
      H.className,
      H.lang,
      H.dataset.view,
      H.dataset.theme,
      H.dataset.ed8,
      card.className,
      card.dataset.tab,
      card.open,
    ].join("|");
    if (k !== key || !m) {
      const c = getComputedStyle(t);
      m = { lh: parseFloat(c.lineHeight) || 20.8, pd: parseFloat(c.paddingTop) || 12 };
      key = t.offsetParent ? k : ""; /* hidden: measure again next time */
    }
    return m;
  };
})();
const lh = () => edM().lh,
  pd = () => edM().pd,
  dr = () => {
    if (!er.length) {
      if (eb.firstChild) eb.textContent = "";
      return;
    }
    const h = lh(),
      p = pd();
    eb.innerHTML = er
      .map((n) => '<i style="top:' + (p + n * h - t.scrollTop) + "px;height:" + h + 'px"></i>')
      .join("");
  };
window.hlErr = (a) => {
  er = a;
  if (a.length) {
    const y = pd() + a[0] * lh();
    if (y < t.scrollTop || y > t.scrollTop + t.clientHeight - lh())
      t.scrollTop = Math.max(0, y - t.clientHeight / 3);
  }
  dr();
};
t.addEventListener("input", () => {
  er = [];
  dr();
});
t.addEventListener("scroll", dr);
g("alst").addEventListener("click", (e) => {
  const s = e.target.closest(".e"),
    m = s && s.textContent.match(/\d+/);
  if (!m) return;
  const n = m[0] - 1,
    L = t.value.split("\n");
  let a = 0;
  for (let i = 0; i < n; i++) a += L[i].length + 1;
  t.focus();
  t.setSelectionRange(a, a + (L[n] || "").length);
  t.scrollTop = Math.max(0, n * lh() - t.clientHeight / 3);
});
const sx2 = g("exs");
sx2.innerHTML =
  '<option value="">Examples…</option>' +
  EX.map((e, i) => "<option value=" + i + ">" + e[0] + "</option>").join("");
const EXA = [
  ["مجموع 1..10", "; مجموع الأعداد 1..10  ->  [2100h] والـ LEDs"],
  ["ضوء متحرك", "; ضوء متحرك على الـ LEDs الثمانية (المنفذ 80h)"],
  ["عدّاد ثنائي (LEDs)", "; عدّاد ثنائي على الـ LEDs"],
  ["إشارة مرور (LEDs)", "; D2 أحمر، D0 أخضر، D1 أصفر"],
  ["فيبوناتشي -> 2100h", "; أول 10 أعداد من متتالية فيبوناتشي تُخزَّن من 2100h"],
  ["مضروب 5", "; 5! = 78h -> [2100h] والـ LEDs"],
  ["أكبر قيمة من 5 بايتات", "; أكبر قيمة من 5 بايتات -> [2110h] والـ LEDs"],
  ["ترتيب فقاعي (6 بايتات)", "; رتّب 6 بايتات عند 2100h تصاعدياً"],
  ["نسخ كتلة (REP MOVSB)", "; انسخ 8 بايتات من 2100h إلى 2200h"],
  ["المصفوفة: رقعة شطرنج", "; مصفوفة LED 8x8: رقعة شطرنج (الصف r = المنفذ A0h + r)"],
  ["المصفوفة: قلب", "; مصفوفة LED 8x8: ارسم قلباً من جدول من 8 بايتات"],
  ["المصفوفة: قلب نابض", "; مصفوفة LED 8x8: قلب نابض (إطاران من 8 بايتات)"],
  ["المصفوفة: بكسل يمسح", "; مصفوفة LED 8x8: بكسل واحد يمسح كل صف من اليسار إلى اليمين"],
  [
    "80186: OUTSB إلى الـ LEDs",
    "; خاص بـ Intel 80186: الأمر OUTSB يرسل جدول بايتات إلى الـ LEDs (المنفذ 80h)",
  ],
  ["80186: OUTS قلب", "; خاص بـ Intel 80186: الأمر OUTS DX, BYTE PTR [SI] يرسم قلباً على المصفوفة 8x8"],
  [
    "80186: REP INSB",
    "; خاص بـ Intel 80186: الأمر REP INSB يقرأ المنفذ 80h (الـ LEDs) 8 مرات إلى العنوان 2100h",
  ],
  ["80186: INS كلمة", "; خاص بـ Intel 80186: الأمر INS WORD PTR [DI], DX يقرأ المنفذين A0h وA1h ككلمة واحدة"],
];
window.asmEX = {
  get EX() {
    return EX;
  },
  get EXA() {
    return EXA;
  },
};
const exAr = () => document.documentElement.lang == "ar";
const exRel = () => {
  const a = exAr();
  [...sx2.options].forEach((o, i) => {
    if (i > 0 && EX[i - 1]) o.textContent = a && EXA[i - 1] ? EXA[i - 1][0] : EX[i - 1][0];
  });
};
sx2.onchange = () => {
  if (sx2.value === "") return;
  const i = +sx2.value,
    a = exAr();
  let c = EX[i][1];
  if (a && EXA[i]) c = c.replace(/^;[^\n]*/, EXA[i][1]);
  t.value = c;
  t.dispatchEvent(new Event("input"));
  sx2.selectedIndex = 0;
  t.scrollTop = 0;
  g("alst").textContent = a
    ? "تم تحميل المثال. اضغط Assemble أو Assemble & Run."
    : "Example loaded. Press Assemble or Assemble & Run.";
};
exRel();
new MutationObserver(exRel).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["lang"],
});
/* asm-step.js */
/* asm-step.js - Assembly editor: Step, Step back, Continue, current-line bar, breakpoints (tap a line number), instruction help.
   Touches no CPU logic: it only calls step()/go()/ui() and restores saved state for "Back". */
(() => {
  "use strict";
  const H = document.documentElement,
    g = (i) => document.getElementById(i),
    T = (e, a) => (H.lang == "ar" ? a : e);
  const t = g("asm"),
    ln = g("ln"),
    alst = g("alst"),
    asr = g("asr");
  if (!t || !ln || !alst || !asr || typeof step != "function" || typeof uiPost == "undefined") return;
  /* ---- instruction help (en, ar, flags) ---- */ const SH = "CF ZF SF PF",
    AL = "CF ZF SF PF OF AF",
    LG = "ZF SF PF (CF=0, OF=0)",
    D = {
      MOV: [
        "Copies the source into the destination. The source does not change.",
        "ينسخ المصدر إلى الوجهة ويبقى المصدر كما هو.",
        "",
      ],
      XCHG: ["Swaps the two operands.", "يبدّل قيمتي المعاملين.", ""],
      PUSH: [
        "SP = SP − 2, then stores the 16-bit value on top of the stack (SS:SP).",
        "ينقص SP بمقدار 2 ثم يخزّن القيمة (16 بت) في قمة المكدس SS:SP.",
        "",
      ],
      POP: [
        "Loads the top of the stack into the operand, then SP = SP + 2.",
        "يحمّل قمة المكدس في المعامل ثم يزيد SP بمقدار 2.",
        "",
      ],
      PUSHF: ["Pushes the flags register on the stack.", "يدفع مسجل الـFlags إلى المكدس.", ""],
      POPF: [
        "Pops the top of the stack into the flags register.",
        "يسحب قمة المكدس إلى مسجل الـFlags.",
        "all",
      ],
      LEA: [
        "Loads the offset (effective address) of the memory operand, not the data inside it.",
        "يحمّل الإزاحة (العنوان الفعّال) لمعامل الذاكرة، وليس البيانات المخزّنة فيه.",
        "",
      ],
      LDS: [
        "Loads a register with a word from memory and DS with the next word (far pointer).",
        "يحمّل مسجلاً بكلمة من الذاكرة، ثم يحمّل DS بالكلمة التي تليها (مؤشر بعيد).",
        "",
      ],
      LES: [
        "Loads a register with a word from memory and ES with the next word (far pointer).",
        "يحمّل مسجلاً بكلمة من الذاكرة، ثم يحمّل ES بالكلمة التي تليها (مؤشر بعيد).",
        "",
      ],
      IN: [
        "Reads a byte/word from an I/O port into AL/AX.",
        "يقرأ بايت/كلمة من منفذ إدخال/إخراج إلى AL/AX.",
        "",
      ],
      OUT: ["Writes AL/AX to an I/O port.", "يكتب AL/AX إلى منفذ إدخال/إخراج.", ""],
      ADD: ["Dest = Dest + Source.", "الوجهة = الوجهة + المصدر.", AL],
      ADC: ["Dest = Dest + Source + CF.", "الوجهة = الوجهة + المصدر + CF.", AL],
      SUB: ["Dest = Dest − Source.", "الوجهة = الوجهة − المصدر.", AL],
      SBB: ["Dest = Dest − Source − CF.", "الوجهة = الوجهة − المصدر − CF.", AL],
      INC: ["Adds 1. CF is not changed.", "يزيد القيمة بمقدار 1. لا يتأثر CF.", "ZF SF PF OF AF"],
      DEC: ["Subtracts 1. CF is not changed.", "ينقص القيمة بمقدار 1. لا يتأثر CF.", "ZF SF PF OF AF"],
      NEG: ["Two's complement: Dest = 0 − Dest.", "متمم الاثنين: الوجهة = 0 − الوجهة.", AL],
      MUL: [
        "Unsigned multiply: AX = AL × src (byte) or DX:AX = AX × src (word).",
        "ضرب بلا إشارة: AX = AL × المصدر (بايت) أو DX:AX = AX × المصدر (كلمة).",
        "CF OF",
      ],
      IMUL: [
        "Signed multiply: AX = AL × src (byte) or DX:AX = AX × src (word).",
        "ضرب بإشارة: AX = AL × المصدر (بايت) أو DX:AX = AX × المصدر (كلمة).",
        "CF OF",
      ],
      DIV: [
        "Unsigned divide: AX ÷ src gives AL = quotient, AH = remainder (byte); DX:AX ÷ src gives AX, DX (word).",
        "قسمة بلا إشارة: AX ÷ المصدر → AL الناتج وAH الباقي (بايت)، أو DX:AX ÷ المصدر → AX وDX (كلمة).",
        "undefined",
      ],
      IDIV: [
        "Signed divide: quotient in AL/AX, remainder in AH/DX.",
        "قسمة بإشارة: الناتج في AL/AX والباقي في AH/DX.",
        "undefined",
      ],
      AND: [
        "Dest = Dest AND Source. Used to clear (mask) bits to 0.",
        "الوجهة = الوجهة AND المصدر. تُستعمل لتصفير بتات محددة (القناع).",
        LG,
      ],
      OR: [
        "Dest = Dest OR Source. Used to set bits to 1.",
        "الوجهة = الوجهة OR المصدر. تُستعمل لجعل بتات محددة 1.",
        LG,
      ],
      XOR: [
        "Dest = Dest XOR Source. Complements bits where Source has 1 (XOR AX,AX clears AX).",
        "الوجهة = الوجهة XOR المصدر. تقلب البتات التي تقابل 1 (XOR AX,AX يصفّر AX).",
        LG,
      ],
      NOT: ["Inverts every bit (one's complement).", "يعكس كل البتات (متمم الواحد).", ""],
      TEST: [
        "AND without storing the result: only the flags change.",
        "AND دون تخزين النتيجة: تتغير الـFlags فقط.",
        LG,
      ],
      CMP: [
        "Source1 − Source2 and only the flags change; the destination never changes.",
        "يطرح المعامل الثاني من الأول، وتتغير الـFlags فقط ولا تتغير الوجهة.",
        AL,
      ],
      SHL: [
        "Shift left: the top bit goes to CF, 0 enters on the right (×2).",
        "إزاحة لليسار: البت الأعلى إلى CF ويدخل 0 من اليمين (ضرب في 2).",
        SH,
      ],
      SHR: [
        "Shift right: the lowest bit goes to CF, 0 enters on the left (÷2 unsigned).",
        "إزاحة لليمين: البت الأدنى إلى CF ويدخل 0 من اليسار (قسمة على 2 بلا إشارة).",
        SH,
      ],
      SAR: [
        "Arithmetic shift right: the lowest bit goes to CF and the sign bit is copied (÷2 signed).",
        "إزاحة حسابية لليمين: البت الأدنى إلى CF ويُنسخ بت الإشارة (قسمة على 2 بإشارة).",
        SH,
      ],
      ROL: [
        "Rotate left: the top bit wraps to the right and a copy goes to CF.",
        "تدوير لليسار: البت الأعلى ينتقل إلى أقصى اليمين وتُنسخ قيمته إلى CF.",
        "CF",
      ],
      ROR: [
        "Rotate right: the lowest bit wraps to the left and a copy goes to CF.",
        "تدوير لليمين: البت الأدنى ينتقل إلى أقصى اليسار وتُنسخ قيمته إلى CF.",
        "CF",
      ],
      RCL: [
        "Rotate left through CF: the top bit goes to CF and the old CF enters on the right.",
        "تدوير لليسار عبر CF: البت الأعلى إلى CF ويدخل CF القديم من اليمين.",
        "CF",
      ],
      RCR: [
        "Rotate right through CF: the lowest bit goes to CF and the old CF enters on the left.",
        "تدوير لليمين عبر CF: البت الأدنى إلى CF ويدخل CF القديم من اليسار.",
        "CF",
      ],
      JMP: ["Unconditional jump to the target.", "قفز غير مشروط إلى الهدف.", ""],
      CALL: [
        "Pushes the return address and jumps to the procedure.",
        "يدفع عنوان العودة إلى المكدس ويقفز إلى الإجراء.",
        "",
      ],
      RET: ["Pops the return address from the stack into IP.", "يسحب عنوان العودة من المكدس إلى IP.", ""],
      RETF: ["Far return: pops IP and CS.", "عودة بعيدة: يسحب IP وCS.", ""],
      LOOP: ["CX = CX − 1, then jumps if CX ≠ 0.", "CX = CX − 1 ثم يقفز إذا كان CX ≠ 0.", ""],
      LOOPE: ["CX = CX − 1, jumps if CX ≠ 0 and ZF = 1.", "CX = CX − 1 ويقفز إذا CX ≠ 0 وZF = 1.", ""],
      LOOPNE: ["CX = CX − 1, jumps if CX ≠ 0 and ZF = 0.", "CX = CX − 1 ويقفز إذا CX ≠ 0 وZF = 0.", ""],
      JCXZ: ["Jumps if CX = 0.", "يقفز إذا كان CX = 0.", ""],
      INT: [
        "Software interrupt: pushes flags, CS, IP and calls the handler.",
        "مقاطعة برمجية: يدفع الـFlags وCS وIP ثم يستدعي المعالج (Handler).",
        "",
      ],
      INTO: ["Interrupt 4 if OF = 1.", "ينفّذ المقاطعة 4 إذا كان OF = 1.", ""],
      IRET: [
        "Returns from an interrupt (pops IP, CS and flags).",
        "عودة من مقاطعة (يسحب IP وCS والـFlags).",
        "all",
      ],
      NOP: ["Does nothing for one instruction.", "لا يفعل شيئاً.", ""],
      HLT: ["Stops the CPU.", "يوقف المعالج.", ""],
      CLC: ["Clears CF.", "يصفّر CF.", "CF"],
      STC: ["Sets CF.", "يجعل CF = 1.", "CF"],
      CMC: ["Complements CF.", "يعكس CF.", "CF"],
      CLI: ["Disables interrupts (IF = 0).", "يمنع المقاطعات (IF = 0).", "IF"],
      STI: ["Enables interrupts (IF = 1).", "يسمح بالمقاطعات (IF = 1).", "IF"],
      CLD: [
        "DF = 0: string instructions auto-increment SI/DI.",
        "DF = 0: أوامر السلاسل تزيد SI/DI تلقائياً.",
        "DF",
      ],
      STD: [
        "DF = 1: string instructions auto-decrement SI/DI.",
        "DF = 1: أوامر السلاسل تنقص SI/DI تلقائياً.",
        "DF",
      ],
      MOVS: [
        "Copies a byte/word from DS:[SI] to ES:[DI], then SI/DI ± 1 or 2 according to DF. The size comes from BYTE PTR / WORD PTR. Example: MOVS BYTE PTR [DI], [SI] (same as MOVSB).",
        "ينسخ بايت/كلمة من DS:[SI] إلى ES:[DI] ثم SI/DI ± 1 أو 2 حسب DF. الحجم يأتي من BYTE PTR / WORD PTR. مثال: MOVS BYTE PTR [DI], [SI] (مثل MOVSB).",
        "",
      ],
      STOS: [
        "Stores AL (byte) or AX (word) at ES:[DI], then DI ± 1 or 2 according to DF. Example: STOS BYTE PTR [DI] (same as STOSB).",
        "يخزّن AL (بايت) أو AX (كلمة) في ES:[DI] ثم DI ± 1 أو 2 حسب DF. مثال: STOS BYTE PTR [DI] (مثل STOSB).",
        "",
      ],
      LODS: [
        "Loads AL (byte) or AX (word) from DS:[SI], then SI ± 1 or 2 according to DF. Example: LODS WORD PTR [SI] (same as LODSW).",
        "يحمّل AL (بايت) أو AX (كلمة) من DS:[SI] ثم SI ± 1 أو 2 حسب DF. مثال: LODS WORD PTR [SI] (مثل LODSW).",
        "",
      ],
      INS: [
        "Reads a byte/word from the port in DX into ES:[DI], then DI ± 1 or 2 according to DF. The size comes from BYTE PTR / WORD PTR. Example: INS BYTE PTR [DI], DX (same as INSB).",
        "يقرأ بايت/كلمة من المنفذ الموجود في DX إلى ES:[DI] ثم DI ± 1 أو 2 حسب DF. الحجم يأتي من BYTE PTR / WORD PTR. مثال: INS BYTE PTR [DI], DX (مثل INSB).",
        "",
      ],
      INSB: [
        "Reads a byte from the port in DX into ES:[DI], then DI ± 1 according to DF.",
        "يقرأ بايت من المنفذ في DX إلى ES:[DI] ثم DI ± 1 حسب DF.",
        "",
      ],
      INSW: [
        "Reads a word from the port in DX into ES:[DI], then DI ± 2 according to DF.",
        "يقرأ كلمة من المنفذ في DX إلى ES:[DI] ثم DI ± 2 حسب DF.",
        "",
      ],
      OUTS: [
        "Writes a byte/word from DS:[SI] to the port in DX, then SI ± 1 or 2 according to DF. The size comes from BYTE PTR / WORD PTR. Example: OUTS DX, BYTE PTR [SI] (same as OUTSB).",
        "يكتب بايت/كلمة من DS:[SI] إلى المنفذ في DX ثم SI ± 1 أو 2 حسب DF. الحجم يأتي من BYTE PTR / WORD PTR. مثال: OUTS DX, BYTE PTR [SI] (مثل OUTSB).",
        "",
      ],
      OUTSB: [
        "Writes the byte at DS:[SI] to the port in DX, then SI ± 1 according to DF.",
        "يكتب البايت في DS:[SI] إلى المنفذ في DX ثم SI ± 1 حسب DF.",
        "",
      ],
      OUTSW: [
        "Writes the word at DS:[SI] to the port in DX, then SI ± 2 according to DF.",
        "يكتب الكلمة في DS:[SI] إلى المنفذ في DX ثم SI ± 2 حسب DF.",
        "",
      ],
      MOVSB: [
        "ES:[DI] ← DS:[SI] (byte), then SI/DI ± 1 according to DF.",
        "ES:[DI] ← DS:[SI] (بايت) ثم SI/DI ± 1 حسب DF.",
        "",
      ],
      MOVSW: [
        "ES:[DI] ← DS:[SI] (word), then SI/DI ± 2 according to DF.",
        "ES:[DI] ← DS:[SI] (كلمة) ثم SI/DI ± 2 حسب DF.",
        "",
      ],
      LODSB: ["AL ← DS:[SI], then SI ± 1 according to DF.", "AL ← DS:[SI] ثم SI ± 1 حسب DF.", ""],
      LODSW: ["AX ← DS:[SI], then SI ± 2 according to DF.", "AX ← DS:[SI] ثم SI ± 2 حسب DF.", ""],
      STOSB: ["ES:[DI] ← AL, then DI ± 1 according to DF.", "ES:[DI] ← AL ثم DI ± 1 حسب DF.", ""],
      STOSW: ["ES:[DI] ← AX, then DI ± 2 according to DF.", "ES:[DI] ← AX ثم DI ± 2 حسب DF.", ""],
      CMPSB: [
        "Compares DS:[SI] with ES:[DI] (byte), then SI/DI ± 1.",
        "يقارن DS:[SI] مع ES:[DI] (بايت) ثم SI/DI ± 1.",
        AL,
      ],
      CMPSW: [
        "Compares DS:[SI] with ES:[DI] (word), then SI/DI ± 2.",
        "يقارن DS:[SI] مع ES:[DI] (كلمة) ثم SI/DI ± 2.",
        AL,
      ],
      SCASB: ["Compares AL with ES:[DI], then DI ± 1.", "يقارن AL مع ES:[DI] ثم DI ± 1.", AL],
      SCASW: ["Compares AX with ES:[DI], then DI ± 2.", "يقارن AX مع ES:[DI] ثم DI ± 2.", AL],
      REP: [
        "Repeats the next string instruction CX times (CX decreases each time).",
        "يكرر أمر السلسلة التالي CX مرة (ينقص CX كل مرة).",
        "",
      ],
      REPE: ["Repeats while CX ≠ 0 and ZF = 1.", "يكرر طالما CX ≠ 0 وZF = 1.", ""],
      REPNE: ["Repeats while CX ≠ 0 and ZF = 0.", "يكرر طالما CX ≠ 0 وZF = 0.", ""],
      CBW: ["Extends the sign of AL into AH.", "يمدّد إشارة AL إلى AH.", ""],
      CWD: ["Extends the sign of AX into DX.", "يمدّد إشارة AX إلى DX.", ""],
      XLAT: ["AL ← [BX + AL] (table lookup).", "AL ← [BX + AL] (بحث في جدول).", ""],
      LAHF: ["Copies the low flags into AH.", "ينسخ بايت الـFlags الأدنى إلى AH.", ""],
      SAHF: ["Loads the low flags from AH.", "يحمّل بايت الـFlags الأدنى من AH.", "SF ZF AF PF CF"],
      DAA: ["Decimal adjust after packed BCD addition.", "تصحيح عشري بعد جمع BCD مضغوط.", AL],
      DAS: ["Decimal adjust after packed BCD subtraction.", "تصحيح عشري بعد طرح BCD مضغوط.", AL],
      AAA: ["ASCII adjust after addition.", "تصحيح ASCII بعد الجمع.", "CF AF"],
      AAS: ["ASCII adjust after subtraction.", "تصحيح ASCII بعد الطرح.", "CF AF"],
      AAM: ["ASCII adjust after multiply.", "تصحيح ASCII بعد الضرب.", "SF ZF PF"],
      AAD: ["ASCII adjust before division.", "تصحيح ASCII قبل القسمة.", "SF ZF PF"],
      LOCK: ["Locks the bus for the next instruction.", "يقفل الناقل (Bus) أثناء تنفيذ الأمر التالي.", ""],
      ORG: [
        "Sets the address where the following code is placed.",
        "يحدد العنوان الذي يوضع عنده الكود التالي.",
        "",
      ],
      DB: ["Defines bytes of data.", "يعرّف بيانات بحجم بايت.", ""],
      DW: ["Defines words of data.", "يعرّف بيانات بحجم كلمة.", ""],
      END: ["End of the program source.", "نهاية البرنامج المصدري.", ""],
    };
  D.SAL = D.SHL;
  D.REPZ = D.REPE;
  D.REPNZ = D.REPNE;
  D.LOOPZ = D.LOOPE;
  D.LOOPNZ = D.LOOPNE;
  D.XLATB = D.XLAT;
  /* conditional jumps: [names, condition text, test(F)] */ const Z = 64,
    S = 128,
    C = 1,
    P = 4,
    O = 2048,
    sf = (f) => !!(f & S),
    of = (f) => !!(f & O);
  const J = [
    ["JZ JE", "ZF = 1", "if the result was zero (equal)", "إذا كانت النتيجة صفراً (متساويان)", (f) => f & Z],
    ["JNZ JNE", "ZF = 0", "if the result was not zero", "إذا لم تكن النتيجة صفراً", (f) => !(f & Z)],
    ["JC JB JNAE", "CF = 1", "if carry / below", "عند وجود حمل (أصغر)", (f) => f & C],
    [
      "JNC JNB JAE",
      "CF = 0",
      "if no carry / above or equal",
      "عند عدم وجود حمل (أكبر أو يساوي)",
      (f) => !(f & C),
    ],
    ["JS", "SF = 1", "if the sign flag is set", "إذا كانت الإشارة سالبة", (f) => f & S],
    ["JNS", "SF = 0", "if the sign flag is clear", "إذا لم تكن الإشارة سالبة", (f) => !(f & S)],
    ["JO", "OF = 1", "on overflow", "عند حدوث تجاوز (Overflow)", (f) => f & O],
    ["JNO", "OF = 0", "if no overflow", "عند عدم حدوث تجاوز (Overflow)", (f) => !(f & O)],
    ["JP JPE", "PF = 1", "if parity is even", "إذا كان التكافؤ زوجياً", (f) => f & P],
    ["JNP JPO", "PF = 0", "if parity is odd", "إذا كان التكافؤ فردياً", (f) => !(f & P)],
    [
      "JG JNLE",
      "ZF = 0 and SF = OF",
      "if greater (signed)",
      "إذا كان أكبر (بإشارة)",
      (f) => !(f & Z) && sf(f) == of(f),
    ],
    ["JL JNGE", "SF ≠ OF", "if less (signed)", "إذا كان أصغر (بإشارة)", (f) => sf(f) != of(f)],
    [
      "JGE JNL",
      "SF = OF",
      "if greater or equal (signed)",
      "إذا كان أكبر أو يساوي (بإشارة)",
      (f) => sf(f) == of(f),
    ],
    [
      "JLE JNG",
      "ZF = 1 or SF ≠ OF",
      "if less or equal (signed)",
      "إذا كان أصغر أو يساوي (بإشارة)",
      (f) => !!(f & Z) || sf(f) != of(f),
    ],
    [
      "JA JNBE",
      "CF = 0 and ZF = 0",
      "if above (unsigned)",
      "إذا كان أكبر (بلا إشارة)",
      (f) => !(f & C) && !(f & Z),
    ],
    [
      "JBE JNA",
      "CF = 1 or ZF = 1",
      "if below or equal (unsigned)",
      "إذا كان أصغر أو يساوي (بلا إشارة)",
      (f) => !!(f & C) || !!(f & Z),
    ],
  ];
  const JM = {};
  J.forEach((j) => j[0].split(" ").forEach((n) => (JM[n] = j)));
  const norm = (s) => window.m86asm.code(s).trim().replace(/\s+/g, " ");
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  /* ---- state ---- */ let x186c = 0,
    wr = 0,
    prog = null,
    asmSrc = "",
    bps = new Set(),
    bpAddr = new Set(),
    bpN = 0,
    bpSkip = -1,
    undo = [],
    prevM = null,
    mode = "caret",
    lastIp = -1,
    lastO = "",
    lastC = -1;
  /* ---- DOM ---- */ const xb = document.createElement("div");
  xb.id = "xb";
  t.parentNode.appendChild(xb);
  const xh = document.createElement("div");
  xh.id = "xh";
  xh.hidden = true;
  t.closest(".ed").before(xh);
  const row = document.createElement("div");
  row.className = "ab as";
  row.innerHTML =
    "<button class=t id=asp type=button></button> <button class=t id=asq type=button></button> <button class=t id=asg type=button></button>";
  asr.closest(".ab").after(row);
  const bs = g("asp"),
    bq = g("asq"),
    bg = g("asg");
  const labels = () => {
    xh.dataset.idle = T("Tap a line to see what its instruction does", "المس سطراً لترى وظيفة الأمر");
    bs.textContent = T("Step", "خطوة");
    bq.textContent = T("Back", "للخلف");
    bg.textContent = T("Continue", "متابعة");
    bs.title = T("Run one instruction (F10)", "نفّذ أمراً واحداً (F10)");
    bq.title = T("Undo the last step", "تراجع عن آخر خطوة");
    bg.title = T("Run until a breakpoint or the end", "شغّل حتى نقطة توقف أو النهاية");
  };
  new MutationObserver(() => {
    labels();
    upd();
    if (mode == "caret") caretHelp();
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  labels();
  /* ---- Instructions list: button shown while no line / instruction is selected ---- */ const xw =
    document.createElement("div");
  xw.id = "xw";
  xh.before(xw);
  xw.append(xh);
  const xib = document.createElement("button");
  xib.type = "button";
  xib.id = "xib";
  xw.append(xib);
  const xl = document.createElement("div");
  xl.id = "xil";
  xl.hidden = true;
  xl.setAttribute("role", "dialog");
  xl.setAttribute("aria-modal", "true");
  xl.innerHTML =
    "<div class=xic><div class=xih><button type=button class=xibk></button><span class=xit></span><button type=button class=xix>\u00D7</button></div><div class=xig></div><div class=xid hidden></div></div>";
  document.body.appendChild(xl);
  const xic = xl.querySelector(".xic"),
    xig = xl.querySelector(".xig"),
    xid = xl.querySelector(".xid"),
    xit = xl.querySelector(".xit"),
    xibk = xl.querySelector(".xibk"),
    xix = xl.querySelector(".xix");
  let xcur = "";
  const XC = [
    [
      ["Data transfer", "\u0646\u0642\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A"],
      "MOV XCHG PUSH POP PUSHF POPF LEA LDS LES IN OUT XLAT XLATB LAHF SAHF",
    ],
    [
      [
        "Arithmetic",
        "\u0627\u0644\u0639\u0645\u0644\u064A\u0627\u062A \u0627\u0644\u062D\u0633\u0627\u0628\u064A\u0629",
      ],
      "ADD ADC SUB SBB INC DEC NEG MUL IMUL DIV IDIV CMP CBW CWD DAA DAS AAA AAS AAM AAD",
    ],
    [
      [
        "Logic & shifts",
        "\u0627\u0644\u0645\u0646\u0637\u0642 \u0648\u0627\u0644\u0625\u0632\u0627\u062D\u0629",
      ],
      "AND OR XOR NOT TEST SHL SAL SHR SAR ROL ROR RCL RCR",
    ],
    [
      ["Jumps & loops", "\u0627\u0644\u0642\u0641\u0632 \u0648\u0627\u0644\u062D\u0644\u0642\u0627\u062A"],
      "JMP CALL RET RETF LOOP LOOPE LOOPZ LOOPNE LOOPNZ JCXZ @J",
    ],
    [
      ["String instructions", "\u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0633\u0644\u0627\u0633\u0644"],
      "MOVS MOVSB MOVSW STOS STOSB STOSW LODS LODSB LODSW CMPS CMPSB CMPSW SCAS SCASB SCASW REP REPE REPZ REPNE REPNZ",
    ],
    [
      [
        "Interrupts & control",
        "\u0627\u0644\u0645\u0642\u0627\u0637\u0639\u0627\u062A \u0648\u0627\u0644\u062A\u062D\u0643\u0645",
      ],
      "INT INTO IRET NOP HLT CLC STC CMC CLI STI CLD STD LOCK",
    ],
    [
      [
        "Assembler directives",
        "\u0645\u0648\u062C\u0651\u0647\u0627\u062A \u0627\u0644\u0645\u062C\u0645\u0651\u0639",
      ],
      "ORG DB DW END",
    ],
    [
      ["Intel 80186 (not 8086)", "Intel 80186 (\u0644\u064A\u0633\u062A \u0645\u0646 8086)"],
      "INS INSB INSW OUTS OUTSB OUTSW",
      "p",
    ],
  ];
  const xcats = () => {
    const all = Object.keys(D);
    Object.keys(JM).forEach((n) => {
      if (all.indexOf(n) < 0) all.push(n);
    });
    const used = {},
      out = [];
    XC.forEach((c) => {
      let l = [];
      c[1].split(" ").forEach((n) => {
        if (n == "@J") Object.keys(JM).forEach((m) => l.push(m));
        else l.push(n);
      });
      l = l.filter((n) => all.indexOf(n) >= 0 && !used[n]);
      l.forEach((n) => (used[n] = 1));
      if (l.length) out.push({ t: c[0], l, p: c[2] });
    });
    const rest = all.filter((n) => !used[n]);
    if (rest.length) out.push({ t: ["More", "\u0623\u062E\u0631\u0649"], l: rest });
    return out;
  };
  const xdraw = () => {
    xib.textContent = T("Instructions", "\u0627\u0644\u0623\u0648\u0627\u0645\u0631");
    xit.textContent = xib.textContent;
    xl.dir = H.lang == "ar" ? "rtl" : "ltr";
    xix.setAttribute("aria-label", T("Close", "\u0625\u063A\u0644\u0627\u0642"));
    xibk.textContent = T("Back", "\u0631\u062C\u0648\u0639");
    if (xcur) {
      xig.hidden = true;
      xid.hidden = false;
      xibk.hidden = false;
      xid.innerHTML = helpFor(xcur, 0);
    } else {
      xig.hidden = false;
      xid.hidden = true;
      xibk.hidden = true;
      xig.innerHTML = xcats()
        .map(
          (c) =>
            '<div class="xgt' +
            (c.p ? " p6" : "") +
            '">' +
            c.t[H.lang == "ar" ? 1 : 0] +
            "</div><div class=xgl>" +
            c.l
              .map(
                (n) =>
                  '<button type=button class="xin' +
                  (c.p ? " p6" : "") +
                  '" data-n=' +
                  n +
                  ">" +
                  n +
                  "</button>",
              )
              .join("") +
            "</div>",
        )
        .join("");
    }
  };
  const xo = (v) => {
    xl.hidden = !v;
    if (v) {
      xcur = "";
      xdraw();
      xic.scrollTop = 0;
    } else xib.focus();
  };
  xib.addEventListener("click", () => xo(true));
  xix.addEventListener("click", () => xo(false));
  xl.addEventListener("click", (e) => {
    if (e.target === xl) xo(false);
  });
  xibk.addEventListener("click", () => {
    xcur = "";
    xdraw();
    xic.scrollTop = 0;
  });
  xig.addEventListener("click", (e) => {
    const b = e.target.closest(".xin");
    if (b) {
      xcur = b.dataset.n;
      xdraw();
      xic.scrollTop = 0;
    }
  });
  xid.addEventListener("click", (e) => {
    x186t(e);
  });
  xid.addEventListener("keydown", (e) => {
    if ((e.key == "Enter" || e.key == " ") && x186t(e)) e.preventDefault();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key == "Escape" && !xl.hidden) {
        e.stopPropagation();
        if (xcur) {
          xcur = "";
          xdraw();
        } else xo(false);
      }
    },
    true,
  );
  new MutationObserver(xdraw).observe(H, { attributes: true, attributeFilter: ["lang"] });
  xdraw();
  /* ---- listing -> source lines ---- */ function parse() {
    prog = null;
    undo = [];
    prevM = null;
    bpSkip = -1;
    mode = "caret";
    if (!alst.querySelector(".e")) {
      const L = t.value.split("\n"),
        ents = [];
      let ptr = 0;
      for (const row of alst.textContent.split("\n")) {
        const m = row.match(/^([0-9A-F]{4})  ((?:[0-9A-F]{2} )*[0-9A-F]{2}) +(.+)$/);
        if (!m) continue;
        const x = norm(m[3]).toUpperCase();
        let n = -1;
        for (let i = ptr; i < L.length; i++)
          if (norm(L[i]).toUpperCase() === x) {
            n = i;
            break;
          }
        if (n < 0) continue;
        ptr = n + 1;
        ents.push({ a: parseInt(m[1], 16), n, t: norm(L[n]) });
      }
      if (ents.length) {
        prog = { byA: new Map(ents.map((e) => [e.a, e])), byN: new Map(ents.map((e) => [e.n, e])) };
        asmSrc = t.value;
      }
    }
    remap();
    upd();
  }
  function remap() {
    bpAddr = new Set();
    bps.forEach((n) => {
      const e = prog && prog.byN.get(n);
      if (e) bpAddr.add(e.a);
    });
    bpN = bpAddr.size;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#asr,#asb"))
      try {
        parse();
        if (e.target.closest("#asr")) wr = 1;
      } catch (x) {}
  });
  const cur = () => {
    if (!prog || run) return -1;
    const e = prog.byA.get(ip & 65535);
    return e ? e.n : -1;
  };
  /* ---- overlay: current line + breakpoints ---- */ function draw() {
    const h = lh(),
      p = pd();
    let o = "";
    const c = cur();
    if (c < 0 && !bps.size) {
      if (lastO) xb.innerHTML = lastO = "";
      lastC = -1;
      return;
    }
    if (c >= 0) o += '<i class=xc style="top:' + (p + c * h - t.scrollTop) + "px;height:" + h + 'px"></i>';
    bps.forEach((n) => {
      o += '<i class=xp style="top:' + (p + n * h - t.scrollTop + (h - 10) / 2) + 'px"></i>';
    });
    if (o !== lastO) {
      xb.innerHTML = o;
      lastO = o;
    }
    /* the marker of the current line slides from the line before */
    if (c != lastC && c >= 0 && lastC >= 0)
      tkeMv.one(
        xb.querySelector(".xc"),
        { transform: "translateY(" + (lastC - c) * h + "px)" },
        { duration: 160 },
      );
    lastC = c;
  }
  ln.addEventListener("click", (e) => {
    const R = ln.getBoundingClientRect(),
      n = Math.floor((e.clientY - R.top + t.scrollTop - pd()) / lh());
    if (n < 0 || n >= t.value.split("\n").length) return;
    const add = !bps.has(n);
    if (add) bps.add(n);
    else bps.delete(n);
    remap();
    draw();
    if (add) tkeMv.one(xb.querySelectorAll(".xp")[[...bps].indexOf(n)], tkeMv.POP);
    e.preventDefault();
  });
  t.addEventListener("scroll", draw);
  addEventListener("resize", draw);
  t.addEventListener("input", () => {
    lastO = "";
    draw();
  });
  /* ---- instruction help ---- */ function helpFor(line, ctx) {
    const s = norm(line).replace(/^[A-Za-z_]\w*\s*:\s*/, "");
    const m = s.match(/^([A-Za-z]+)\b\s*(.*)$/);
    if (!m) return "";
    let mn = m[1].toUpperCase();
    const rest = m[2];
    const ttl = "<b>" + esc(s) + "</b>";
    let body = "",
      fl = "",
      tail = "";
    if (JM[mn]) {
      const j = JM[mn];
      body = T("Jumps " + j[2] + ".", "يقفز " + j[3] + ".");
      fl = T("Condition: ", "الشرط: ") + T(j[1], "\u2066" + j[1] + "\u2069");
      if (ctx)
        tail =
          " <em>" +
          (j[4](F)
            ? T("→ the jump WILL be taken now", "← سيقفز الآن")
            : T("→ the jump will NOT be taken now", "← لن يقفز الآن")) +
          "</em>";
    } else if (D[mn]) {
      const d = D[mn];
      body = T(d[0], d[1]);
      fl = d[2]
        ? d[2] == "all"
          ? T("Flags: all", "الـFlags: كلها")
          : d[2] == "undefined"
            ? T("Flags: undefined", "الـFlags: غير محددة")
            : T("Flags: ", "الـFlags: ") + T(d[2], "\u2066" + d[2] + "\u2069")
        : T("Flags: not affected", "الـFlags: لا تتأثر");
      if (ctx && mn == "LOOP")
        tail =
          " <em>" +
          ((r[1] - 1) & 65535
            ? T("→ CX ≠ 0 after decrement: it WILL loop", "← CX ≠ 0 بعد الإنقاص: سيكرر")
            : T("→ CX = 0 after decrement: it falls through", "← CX = 0 بعد الإنقاص: لن يكرر")) +
          "</em>";
    } else return "";
    const bd = /^(INS|INSB|INSW|OUTS|OUTSB|OUTSW)$/.test(mn)
      ? '<span class="x186' +
        (x186c ? " c" : "") +
        '" role=button tabindex=0 aria-expanded=' +
        (x186c ? "false" : "true") +
        "><span class=x186t>80186</span><strong>" +
        T(
          "Intel 80186 instruction \u2014 not an 8086 instruction",
          "أمر من \u2066Intel 80186\u2069 \u2014 وليس من أوامر \u20668086\u2069",
        ) +
        "</strong><span class=x186a aria-hidden=true>\u25BE</span><span class=x186d>" +
        T(
          "The real 8086 does not have it. This simulator accepts it only as an extension.",
          "معالج 8086 الحقيقي لا يحتوي عليه. هذا المحاكي يقبله كإضافة فقط.",
        ) +
        "</span></span>"
      : "";
    return bd + ttl + body + tail + "<small>" + fl + "</small>";
  }
  const x186t = (e) => {
    const b = e.target.closest && e.target.closest(".x186");
    if (!b) return false;
    x186c = !x186c;
    b.classList.toggle("c", x186c);
    b.setAttribute("aria-expanded", x186c ? "false" : "true");
    return true;
  };
  xh.addEventListener("click", x186t);
  xh.addEventListener("keydown", (e) => {
    if ((e.key == "Enter" || e.key == " ") && x186t(e)) e.preventDefault();
  });
  function showHelp(line, ctx) {
    const h = line ? helpFor(line, ctx) : "";
    xh.hidden = !h;
    xh.innerHTML = h;
  }
  function helpIp() {
    const e = prog && prog.byA.get(ip & 65535);
    if (e) showHelp(e.t, 1);
    else showHelp("", 0);
  }
  const caretLine = () => t.value.slice(0, t.selectionStart).split("\n").length - 1;
  function caretHelp() {
    mode = "caret";
    showHelp(t.value.split("\n")[caretLine()] || "", 0);
    draw();
  }
  ["click", "keyup", "focus"].forEach((ev) => t.addEventListener(ev, caretHelp));
  /* show the built-in two-press Clear state on the desktop toolbar */ {
    const src = document.getElementById("asx");
    const m = () => {
      const b = document.querySelector("#ide [data-p=asx]");
      if (!b) return;
      const on = src.classList.contains("arm");
      b.classList.toggle("arm", on);
      if (on) b.dataset.confirm = T("Press again", "اضغط ثانية");
      else delete b.dataset.confirm;
    };
    src && new MutationObserver(m).observe(src, { attributes: true, attributeFilter: ["class"] });
  }
  /* toolbar: progress line + lit button while tracing */ {
    let lit = "",
      halt = 0;
    document.addEventListener(
      "click",
      (e) => {
        if (e.target.closest) {
          if (e.target.closest("#ast")) halt = 1;
          else if (e.target.closest("#asp,#asq,#asg,#asr,#asb")) halt = 0;
        }
        const b = e.target.closest && e.target.closest("#ide [data-p]");
        if (b) lit = /^as[qpg]$/.test(b.dataset.p) ? b.dataset.p : "";
      },
      true,
    );
    const paint = () => {
      const s3 = document.querySelector("#ide .s3");
      if (!s3 || H.dataset.view !== "asm") return;
      const h = s3.querySelector("h4"),
        on = !halt && !!prog && asmSrc === t.value && (undo.length > 0 || !!run);
      s3.classList.toggle("on", on);
      s3.querySelectorAll("[data-p]").forEach((b) => b.classList.toggle("lit", on && b.dataset.p === lit));
      if (!on) {
        delete h.dataset.at;
        s3.style.removeProperty("--p");
        return;
      }
      const K = [...prog.byA.keys()].sort((x, y) => x - y),
        k = K.indexOf(ip & 65535),
        e = prog.byA.get(ip & 65535),
        n = t.value.split("\n").length;
      s3.style.setProperty("--p", (k < 0 ? 100 : Math.round(((k + 1) / K.length) * 100)) + "%");
      h.dataset.at =
        " · " +
        (e ? T("line " + (e.n + 1) + " of " + n, "سطر " + (e.n + 1) + " من " + n) : T("done", "انتهى"));
    };
    /* redrawn only when something happens (step, run, click, typing), at most every 120 ms */
    let wait = 0;
    const later = () => {
      if (!wait)
        wait = setTimeout(() => {
          wait = 0;
          paint();
        }, 120);
    };
    uiPost.push(later);
    document.addEventListener("click", later);
    ["input", "histchange"].forEach((ev) => t.addEventListener(ev, later));
    new MutationObserver(later).observe(H, { attributes: true, attributeFilter: ["lang", "data-view"] });
  }
  /* ---- state of buttons ---- */ function upd() {
    const done = !!prog && !prog.byA.get(ip & 65535);
    bq.disabled = !undo.length;
    bs.disabled = bg.disabled = false;
    draw();
    if (mode == "ip") {
      if (done) {
        xh.hidden = false;
        xh.innerHTML =
          "<b>" +
          T("Finished", "انتهى") +
          "</b>" +
          T(
            "There are no more instructions to run. Press Back or assemble again.",
            "لا توجد أوامر أخرى للتنفيذ. اضغط للخلف أو أعد التجميع.",
          );
      } else helpIp();
    }
  }
  function reveal() {
    const n = cur();
    if (n < 0) return;
    const y = pd() + n * lh();
    if (y < t.scrollTop || y > t.scrollTop + t.clientHeight - lh() * 2)
      t.scrollTop = Math.max(0, y - t.clientHeight / 3);
  }
  /* ---- Step / Back / Continue ---- */ function ready() {
    if (!prog || asmSrc !== t.value) {
      bs.blur();
      asr.parentNode.querySelector("#asb").click();
    }
    return !!prog;
  }
  function doStep() {
    if (!ready()) return;
    run = 0;
    const e = prog.byA.get(ip & 65535);
    mode = "ip";
    if (!e || /^(?:[A-Za-z_]\w*\s*:\s*)?HLT\b/i.test(e.t)) {
      upd();
      return;
    }
    if (!prevM) prevM = M.slice();
    const rec = { r: Array.from(r), s: Array.from(s), ip, F, led, io: io.slice(), m: [] };
    step();
    /* RAM is 256 KB (00000-3FFFF): compare it 4 bytes at a time and look inside only the words that changed */
    const now = new Uint32Array(M.buffer, 0, 65536),
      old = new Uint32Array(prevM.buffer, 0, 65536);
    for (let w = 0; w < 65536; w++)
      if (now[w] !== old[w])
        for (let a = w * 4; a < w * 4 + 4; a++)
          if (M[a] !== prevM[a]) {
            rec.m.push(a, prevM[a]);
            prevM[a] = M[a];
          }
    undo.push(rec);
    if (undo.length > 300) undo.shift();
    ui();
    upd();
    reveal();
    lastIp = ip & 65535;
  }
  function doBack() {
    const x = undo.pop();
    if (!x) return;
    run = 0;
    for (let i = 0; i < 8; i++) r[i] = x.r[i];
    for (let i = 0; i < 4; i++) s[i] = x.s[i];
    ip = x.ip;
    F = x.F;
    led = x.led;
    io.set(x.io);
    _fs = 1;
    for (let i = x.m.length - 2; i >= 0; i -= 2) {
      M[x.m[i]] = x.m[i + 1];
      prevM[x.m[i]] = x.m[i + 1];
    }
    mode = "ip";
    ui();
    upd();
    reveal();
    lastIp = ip & 65535;
  }
  function doCont() {
    if (!ready()) return;
    if (!prog.byA.get(ip & 65535)) return;
    bpSkip = ip & 65535;
    mode = "caret";
    xh.hidden = true;
    wr = 1;
    go();
  }
  bs.onclick = () => {
    try {
      doStep();
    } catch (x) {
      console.warn("asm-step", x);
    }
  };
  bq.onclick = () => {
    try {
      doBack();
    } catch (x) {
      console.warn("asm-step", x);
    }
  };
  bg.onclick = () => {
    try {
      doCont();
    } catch (x) {
      console.warn("asm-step", x);
    }
  };
  document.addEventListener("keydown", (e) => {
    const inEditor = !H.classList.contains("hm") && (H.dataset.view == "asm" || H.dataset.ed8);
    if (e.key == "F10" && !e.ctrlKey && inEditor && !openDialog()) {
      e.preventDefault();
      e.shiftKey ? bq.click() : bs.click();
    }
  });
  /* ---- breakpoints: stop BEFORE executing the instruction at a marked line ---- */ {
    stepBefore.unshift(() => {
      if (!bpN || !run) return;
      const a = ip & 65535;
      if (bpAddr.has(a) && bpSkip !== a) {
        run = 0;
        endBy = "pause";
        mode = "ip";
        bpSkip = -1;
        return true;
      }
      bpSkip = -1;
    });
  }
  uiPost.push(() => {
    const a = ip & 65535,
      was = wr;
    wr = run;
    if (was && !run) {
      mode = "ip";
      lastIp = a;
      upd();
      return;
    }
    if (a !== lastIp || run || was !== run) {
      lastIp = a;
      draw();
      if (!run && mode == "ip") upd();
    }
  });
  upd();
})();
/* asm-menu.js - Assembly editor: (...) menu with Step / Back / Copy / Save / Clear, and an editor that grows with its content */ (() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    T = (e, a) => (H.lang == "ar" ? a : e);
  const t = g("asm"),
    at = g("exs") && g("exs").closest(".ab"),
    asp = g("asp"),
    asq = g("asq"),
    asg = g("asg");
  if (!t || !at || !asp || !asq || !asg) return;
  const asc = g("asc"),
    ass = g("ass"),
    asx = g("asx"),
    oldRow = asp.closest(".ab");
  const more = document.createElement("button");
  more.type = "button";
  more.className = "t";
  more.id = "asmo";
  more.innerHTML = "<i class=dts></i>";
  more.setAttribute("aria-haspopup", "true");
  more.setAttribute("aria-expanded", "false");
  const menu = document.createElement("div");
  menu.id = "asmm";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  asp.classList.add("t");
  menu.append(asp, asq, asc, ass, asx);
  asc.classList.add("wd");
  ass.classList.add("wd");
  asx.classList.add("wd");
  asc.before(document.createElement("hr"));
  at.append(asg, more, menu);
  if (oldRow && oldRow !== at && !oldRow.children.length) oldRow.remove();
  const lbl = () => {
    const s = T("More: step, back, save, clear", "المزيد: خطوة، للخلف، حفظ، مسح");
    more.title = s;
    more.setAttribute("aria-label", s);
  };
  lbl();
  new MutationObserver(lbl).observe(H, { attributes: true, attributeFilter: ["lang"] });
  const open = (v) => {
    menu.hidden = !v;
    more.setAttribute("aria-expanded", v ? "true" : "false");
  };
  more.addEventListener("click", (e) => {
    e.stopPropagation();
    open(menu.hidden);
  });
  /* Step and Back keep the menu open so they can be tapped repeatedly; the other items close it */ [
    asc,
    ass,
    asx,
  ].forEach((b) => b.addEventListener("click", () => open(false)));
  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== more) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key == "Escape" && !menu.hidden) {
      open(false);
      more.focus();
    }
  });
  /* editor height follows the number of lines (min 7 lines, max 60% of the screen) */ const ed =
      t.closest(".ed"),
    fit = () => {
      const lh = parseFloat(getComputedStyle(t).lineHeight) || 20.8,
        n = t.value.split("\n").length,
        want = (n + 1) * lh + 38,
        min = 7 * lh + 38,
        max = Math.max(min, Math.min(innerHeight * 0.6, 540));
      const h = Math.round(Math.max(min, Math.min(max, want))),
        c = ed.style.height;
      if (c !== h + "px") {
        ed.style.height = h + "px";
        t.dispatchEvent(new Event("scroll"));
      }
    };
  const d = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
  Object.defineProperty(t, "value", {
    get() {
      return d.get.call(this);
    },
    set(v) {
      d.set.call(this, v);
      fit();
    },
    configurable: true,
  });
  t.addEventListener("input", fit);
  addEventListener("resize", fit);
  fit();
})();
/* asm-examples.js - Assembly editor: themed Examples dropdown, 2 levels: pick a type, then an example */ (() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    T = (e, a) => (H.lang == "ar" ? a : e);
  const sel = g("exs"),
    at = sel && sel.closest(".ab");
  if (!sel || !at || !window.asmEX) return;
  const CATS = (window.tkeCats = [
    [["Loops & math", "حلقات وحساب"], [0, 5, 4], "⟳"],
    [["Arrays & data", "مصفوفات وبيانات"], [6, 7, 8], "▦"],
    [["LED output (port 80h)", "مخارج LED (المنفذ 80h)"], [1, 2, 3], "◉"],
    [["8×8 LED matrix", "مصفوفة LED 8×8"], [9, 10, 11, 12], "▓"],
    [["Intel 80186 instructions", "أوامر Intel 80186"], [13, 14, 15, 16], "◈"],
  ]);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "t";
  btn.id = "exb";
  btn.setAttribute("aria-haspopup", "true");
  btn.setAttribute("aria-expanded", "false");
  const menu = document.createElement("div");
  menu.id = "exm";
  menu.hidden = true;
  menu.setAttribute("role", "menu");
  sel.before(btn);
  at.append(menu);
  let lvl = -1;
  const lab = () => {
    btn.innerHTML = "<span>" + T("Examples", "أمثلة") + "</span><span class=ch aria-hidden=true></span>";
  };
  lab();
  new MutationObserver(() => {
    lab();
    if (!menu.hidden) build();
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  const esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  function cats() {
    const { EX } = window.asmEX,
      c = CATS.map((x) => ({ n: x[0], ix: x[1].filter((i) => EX[i]), ic: x[2] }));
    const rest = EX.map((_, i) => i).filter((i) => !CATS.some((x) => x[1].includes(i)));
    if (rest.length) c.push({ n: ["More", "أخرى"], ix: rest, ic: "•" });
    return c.filter((x) => x.ix.length);
  }
  function build() {
    const { EX, EXA } = window.asmEX,
      a = H.lang == "ar",
      C = cats(),
      nm = (i) => (a && EXA[i] ? EXA[i][0] : EX[i][0]);
    if (lvl < 0 || !C[lvl]) {
      lvl = -1;
      menu.innerHTML =
        "<div class=cg>" +
        T("Choose a type", "اختر النوع") +
        "</div>" +
        C.map(
          (c, k) =>
            '<button type=button class="it ct" role=menuitem data-c=' +
            k +
            '><span class="ic' +
            (c.ic == "◈" ? " p6" : "") +
            '" aria-hidden=true>' +
            c.ic +
            "</span><span class=tx><b>" +
            esc(c.n[a ? 1 : 0]) +
            "</b><small>" +
            c.ix.length +
            " " +
            T("examples", "أمثلة") +
            " · " +
            esc(c.ix.map(nm).join("، ").replace(/، /g, ", ")) +
            "</small></span><span class=go aria-hidden=true>›</span></button>",
        ).join("");
      return;
    }
    const c = C[lvl];
    menu.innerHTML =
      '<button type=button class="it bk" role=menuitem><span class=go aria-hidden=true>‹</span><span class=tx><b>' +
      esc(c.n[a ? 1 : 0]) +
      "</b><small>" +
      T("Back to types", "العودة للأنواع") +
      "</small></span></button>" +
      c.ix
        .map((i) => {
          const d = ((a && EXA[i] ? EXA[i][1] : EX[i][1].split("\n")[0]) || "").replace(/^;\s*/, "");
          return (
            "<button type=button class=it role=menuitem data-i=" +
            i +
            "><b>" +
            esc(nm(i)) +
            "</b>" +
            (d ? "<small>" + esc(d) + "</small>" : "") +
            "</button>"
          );
        })
        .join("");
  }
  const open = (v) => {
    if (v) {
      lvl = -1;
      build();
      menu.scrollTop = 0;
    }
    menu.hidden = !v;
    btn.setAttribute("aria-expanded", v ? "true" : "false");
  };
  const focus1 = () => {
    const f = menu.querySelector(".it");
    f && f.focus({ preventScroll: true });
  };
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    open(menu.hidden);
    if (!menu.hidden) focus1();
  });
  menu.addEventListener("click", (e) => {
    const b = e.target.closest(".it");
    if (!b) return;
    if (b.classList.contains("ct")) {
      lvl = +b.dataset.c;
      build();
      menu.scrollTop = 0;
      focus1();
      return;
    }
    if (b.classList.contains("bk")) {
      lvl = -1;
      build();
      menu.scrollTop = 0;
      focus1();
      return;
    }
    open(false);
    sel.value = b.dataset.i;
    sel.dispatchEvent(new Event("change"));
    g("asm").focus();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (menu.hidden) return;
    if (e.key == "Escape") {
      if (lvl >= 0) {
        lvl = -1;
        build();
        focus1();
      } else {
        open(false);
        btn.focus();
      }
      return;
    }
    if (e.key == "ArrowDown" || e.key == "ArrowUp") {
      const L = [...menu.querySelectorAll(".it")],
        k = L.indexOf(document.activeElement),
        n = e.key == "ArrowDown" ? Math.min(L.length - 1, k + 1) : Math.max(0, k - 1);
      L[n < 0 ? 0 : n].focus();
      e.preventDefault();
    }
  });
})();
/* asm-tabs.js - Assembly editor: Code | Listing | Output tabs + live status pill */ (() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    T = (e, a) => (H.lang == "ar" ? a : e);
  const card = document.querySelector(".card.asm"),
    sum = card && card.querySelector(":scope>summary"),
    dc = card && card.querySelector(".dc"),
    t = g("asm"),
    al = g("alst"),
    lh = g("lh"),
    asr = g("asr"),
    asb = g("asb"),
    ast = g("ast");
  if (!card || !sum || !dc || !t || !al) return;
  [...dc.children].forEach((el) => {
    el.dataset.p =
      el.id == "alst" || el.id == "asi"
        ? "l"
        : el.classList.contains("lw") || el.classList.contains("mx")
          ? "o"
          : "c";
  });
  const tabs = document.createElement("div");
  tabs.id = "astabs";
  tabs.setAttribute("role", "tablist");
  tabs.innerHTML =
    "<button type=button role=tab data-k=c></button><button type=button role=tab data-k=l></button><button type=button role=tab data-k=o></button>";
  sum.after(tabs);
  const st = document.createElement("span");
  st.id = "asst";
  st.setAttribute("role", "status");
  st.dataset.st = "ready";
  sum.append(st);
  const NM = { c: ["Code", "الكود"], l: ["Hex", "Hex"], o: ["Output", "المخرجات"] },
    bd = { c: "", l: "", o: "" };
  /* wide screens: small column headers under the buttons (inside the grid) */ const hd = ["c", "l", "o"].map(
    (k) => {
      const e = document.createElement("div");
      e.className = "ach";
      e.dataset.k = k;
      e.setAttribute("aria-hidden", "true");
      dc.append(e);
      return e;
    },
  );
  const drawTabs = () => {
    hd.forEach((e) => {
      const k = e.dataset.k;
      e.innerHTML =
        "<span>" +
        NM[k][H.lang == "ar" ? 1 : 0] +
        "</span>" +
        (bd[k] ? "<i data-k=" + bd[k][0] + ">" + bd[k].slice(1) + "</i>" : "");
    });
    tabs.querySelectorAll("button").forEach((b) => {
      const k = b.dataset.k,
        on = card.dataset.tab == k;
      b.setAttribute("aria-selected", on);
      b.innerHTML =
        "<span>" +
        NM[k][H.lang == "ar" ? 1 : 0] +
        "</span>" +
        (bd[k] ? "<i data-k=" + bd[k][0] + ">" + bd[k].slice(1) + "</i>" : "");
    });
  };
  /* wide screens (landscape tablets, laptops): Code, Hex and Output side by side, data-tab="all" */ const WQ =
    matchMedia("(min-width:1000px) and (orientation:landscape)");
  let want = "c";
  function setTab(k) {
    const o = "clo",
      d = (o.indexOf(k) > o.indexOf(want) ? 1 : -1) * (H.lang == "ar" ? -1 : 1);
    want = k;
    if (WQ.matches) return;
    if (card.dataset.tab == k) return;
    card.dataset.tab = k;
    drawTabs();
    /* the new panel comes from the side of its tab */
    dc.querySelectorAll(':scope > [data-p="' + k + '"]').forEach(
      (e) =>
        e.offsetParent &&
        tkeMv.one(e, { opacity: 0, transform: "translateX(" + d * 18 + "px)" }, { duration: 200 }),
    );
    if (k == "c") requestAnimationFrame(() => t.dispatchEvent(new Event("scroll")));
  }
  const applyW = () => {
    const k = WQ.matches ? "all" : want;
    if (card.dataset.tab == k) return;
    card.dataset.tab = k;
    drawTabs();
    requestAnimationFrame(() => {
      dispatchEvent(new Event("resize"));
      t.dispatchEvent(new Event("scroll"));
    });
  };
  card.dataset.tab = WQ.matches ? "all" : "c";
  WQ.addEventListener ? WQ.addEventListener("change", applyW) : WQ.addListener(applyW);
  /* wide screens: drag the edge of the Code column to make it wider or narrower (double-click resets; arrow keys also work) */ (() => {
    const KS = "tke-acw",
      MIN = 260,
      REST = 540,
      sp = document.createElement("div");
    sp.className = "acs";
    sp.tabIndex = 0;
    sp.setAttribute("role", "separator");
    sp.setAttribute("aria-orientation", "vertical");
    dc.append(sp);
    const atb = dc.querySelector(".ab.at");
    if (atb && window.ResizeObserver)
      new ResizeObserver(() => {
        const v = atb.offsetWidth;
        if (v) dc.style.setProperty("--atw", v + "px");
      }).observe(atb);
    const lab = () => {
      const s = T(
        "Drag to resize the Code column (double-click to reset)",
        "اسحب لتغيير عرض عمود الكود (نقرتان للإرجاع)",
      );
      sp.title = s;
      sp.setAttribute("aria-label", s);
    };
    lab();
    new MutationObserver(lab).observe(H, { attributes: true, attributeFilter: ["lang"] });
    let w = 0;
    try {
      w = +localStorage.getItem(KS) || 0;
    } catch (e) {}
    const box = () => {
      const r = dc.getBoundingClientRect(),
        cs = getComputedStyle(dc),
        pl = parseFloat(cs.paddingLeft) || 0,
        pr = parseFloat(cs.paddingRight) || 0;
      return { l: r.left + pl, r: r.right - pr, w: r.width - pl - pr, rtl: cs.direction == "rtl" };
    };
    const set = (v, save) => {
      w = v;
      if (v > 0)
        card.style.setProperty(
          "--acw",
          "clamp(" + MIN + "px," + Math.round(v) + "px,calc(100% - " + REST + "px))",
        );
      else card.style.removeProperty("--acw");
      if (save)
        try {
          v > 0 ? localStorage.setItem(KS, String(Math.round(v))) : localStorage.removeItem(KS);
        } catch (e) {}
      t.dispatchEvent(new Event("scroll"));
    };
    if (w > 0) set(w);
    const cur = () => {
      const c = dc.querySelector(".ed");
      return c ? c.getBoundingClientRect().width : 0;
    };
    const fitW = (v) => Math.max(MIN, Math.min(v, box().w - REST));
    let drag = null;
    sp.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      drag = { id: e.pointerId };
      try {
        sp.setPointerCapture(e.pointerId);
      } catch (x) {}
      sp.classList.add("on");
      document.documentElement.classList.add("acs-drag");
    });
    sp.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const b = box();
      set(fitW(b.rtl ? b.r - e.clientX : e.clientX - b.l));
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      sp.classList.remove("on");
      document.documentElement.classList.remove("acs-drag");
      set(w, 1);
    };
    sp.addEventListener("pointerup", end);
    sp.addEventListener("pointercancel", end);
    sp.addEventListener("lostpointercapture", end);
    sp.addEventListener("dblclick", () => set(0, 1));
    sp.addEventListener("keydown", (e) => {
      if (e.key != "ArrowLeft" && e.key != "ArrowRight" && e.key != "Home") return;
      e.preventDefault();
      if (e.key == "Home") {
        set(0, 1);
        return;
      }
      const s = (e.key == "ArrowRight") != box().rtl ? 1 : -1;
      set(fitW(cur() + s * (e.shiftKey ? 60 : 20)), 1);
    });
  })();
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) setTab(b.dataset.k);
  });
  tabs.addEventListener("keydown", (e) => {
    if ((e.key != "ArrowRight" && e.key != "ArrowLeft") || WQ.matches) return;
    const L = ["c", "l", "o"],
      r = H.dir == "rtl" ? -1 : 1,
      n = (L.indexOf(card.dataset.tab) + (e.key == "ArrowRight" ? r : -r) + 3) % 3;
    setTab(L[n]);
    tabs.querySelector("[data-k=" + L[n] + "]").focus();
  });
  /* clicking an error line in the listing jumps back to the code */ al.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".e,.hn")) setTab("c");
    },
    true,
  );
  let asmVal = null;
  [asb, asr].forEach(
    (b) =>
      b &&
      b.addEventListener("click", () =>
        setTimeout(() => {
          asmVal = t.value;
          if (
            b === asr &&
            !al.querySelector(".e") &&
            /\d+\s*(?:bytes loaded|بايت محمّلة)/.test(al.textContent)
          )
            setTab("o");
          poll();
        }, 0),
      ),
  );
  ast && ast.addEventListener("click", () => setTimeout(poll, 0));
  const inc0 = (e) => !!(window.m86inc && window.m86inc(e.textContent));
  function calc() {
    const E0 = [...al.querySelectorAll(".e")],
      E = E0.filter((e) => !inc0(e)),
      W = E0.filter(inc0),
      m = al.textContent.match(/(\d+)\s*(?:bytes loaded|بايت محمّلة)/);
    if (window.m86run && window.m86run()) return ["run", T("Running", "يعمل")];
    if (asmVal !== null && t.value !== asmVal) return ["mod", T("Modified", "معدّل")];
    if (E.length) {
      const n = (E[0].textContent.match(/\d+/) || [""])[0];
      return [
        "err",
        T("Error", "خطأ") +
          (n ? " · " + T("line ", "سطر ") + n : "") +
          (E.length > 1 ? " +" + (E.length - 1) : ""),
      ];
    }
    if (W.length) {
      const n = (W[0].textContent.match(/\d+/) || [""])[0];
      return ["warn", T("Incomplete", "غير مكتمل") + (n ? " · " + T("line ", "سطر ") + n : "")];
    }
    if (m) return ["ok", T("Assembled", "تم التجميع") + T(" · " + m[1] + " B", " · " + m[1] + " بايت")];
    return ["ready", T("Ready", "جاهز")];
  }
  function poll() {
    if (H.dataset.view != "asm") return;
    const [k, x] = calc();
    if (st.dataset.st != k) st.dataset.st = k;
    if (st.textContent != x) st.textContent = x;
    const E0 = [...al.querySelectorAll(".e")],
      E = E0.filter((e) => !inc0(e)).length,
      W = E0.length - E,
      m = al.textContent.match(/(\d+)\s*(?:bytes loaded|بايت محمّلة)/),
      o = ((lh && lh.textContent) || "").replace(/^OUT\s*/i, "").trim();
    const nl = E ? "e" + E : W ? "w" + W : m && !(asmVal !== null && t.value !== asmVal) ? "k" + m[1] : "",
      no = o ? "o" + o : "";
    if (nl !== bd.l || no !== bd.o) {
      bd.l = nl;
      bd.o = no;
      drawTabs();
    }
  }
  new MutationObserver(() => {
    if (st.parentNode !== sum) sum.append(st);
  }).observe(sum, { childList: true });
  st.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const k = st.dataset.st;
    setTab(k == "run" ? "o" : "l");
  });
  new MutationObserver(() => {
    drawTabs();
    poll();
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  drawTabs();
  poll();
  (() => {
    let pt = 0;
    const run = () => !!(window.m86run && window.m86run()),
      sched = () => {
        clearTimeout(pt);
        if (H.dataset.view != "asm") return; /* no timer outside the editor */
        pt = setTimeout(
          () => {
            if (!document.hidden) poll();
            sched();
          },
          run() ? 300 : 1200,
        );
      };
    sched();
    new MutationObserver(() => {
      poll();
      sched();
    }).observe(H, { attributes: true, attributeFilter: ["data-view"] });
    let was = run();
    uiPost.push(() => {
      if (run() !== was) {
        was = run();
        setTimeout(poll, 0); /* started or stopped: show it at once */
      }
    });
    t.addEventListener("input", poll);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) poll();
    });
  })();
})();
/* v8: Listing tab = one editable table (ADDR | HEX | ASM) linked to the Assembly editor code.
   Uses the page's own assembler (window.m86asm); adds an 8086 disassembler. */
(() => {
  const A = window.m86asm;
  if (!A) return;
  const g = (i) => document.getElementById(i),
    D = document.documentElement,
    T = (e, a) => (D.lang == "ar" ? a : e),
    card = document.querySelector(".card.asm"),
    t = g("asm"),
    al = g("alst");
  if (!card || !t || !al) return;
  const R16 = "AX CX DX BX SP BP SI DI".split(" "),
    R8 = "AL CL DL BL AH CH DH BH".split(" "),
    SR = ["ES", "CS", "SS", "DS"],
    JC = "JO JNO JB JAE JE JNE JBE JA JS JNS JP JNP JL JGE JLE JG".split(" "),
    ALU = "ADD OR ADC SBB AND SUB XOR CMP".split(" "),
    SH = "ROL ROR RCL RCR SHL SHR - SAR".split(" "),
    MB = ["BX+SI", "BX+DI", "BP+SI", "BP+DI", "SI", "DI", "BP", "BX"],
    SMP = {
      39: "DAA",
      47: "DAS",
      55: "AAA",
      63: "AAS",
      144: "NOP",
      152: "CBW",
      153: "CWD",
      156: "PUSHF",
      157: "POPF",
      158: "SAHF",
      159: "LAHF",
      195: "RET",
      203: "RETF",
      204: "INT 3",
      206: "INTO",
      207: "IRET",
      215: "XLATB",
      244: "HLT",
      245: "CMC",
      248: "CLC",
      249: "STC",
      250: "CLI",
      251: "STI",
      252: "CLD",
      253: "STD",
    },
    STR = {
      108: "INSB",
      109: "INSW",
      110: "OUTSB",
      111: "OUTSW",
      164: "MOVSB",
      165: "MOVSW",
      166: "CMPSB",
      167: "CMPSW",
      170: "STOSB",
      171: "STOSW",
      172: "LODSB",
      173: "LODSW",
      174: "SCASB",
      175: "SCASW",
    },
    H2 = (v) => (v & 255).toString(16).toUpperCase().padStart(2, "0"),
    H4 = (v) => (v & 65535).toString(16).toUpperCase().padStart(4, "0"),
    hx = (v, w) => {
      const s = (v >>> 0).toString(16).toUpperCase().padStart(w, "0");
      return (/^[A-F]/.test(s) ? "0" : "") + s + "h";
    },
    esc = (s) => String(s).replace(/[&<>]/g, (c) => "&#" + c.charCodeAt(0) + ";"),
    dbt = (b) => "DB " + b.map((x) => "0x" + H2(x)).join(", ");

  /* ---------- 8086 disassembler ---------- */
  /* decode one instruction at b[i0]; returns null (not an instruction), or {len,t,sh} (sh>0: bytes missing) */
  function dec(b, i0, ad) {
    let p = i0,
      sh = 0,
      seg = -1,
      used = 0,
      rep = "";
    const f = () => (p < b.length ? b[p++] : (sh++, p++, 0)),
      w16 = () => {
        const l = f();
        return l | (f() << 8);
      };
    for (;;) {
      const c = b[p];
      if (c == 38 || c == 46 || c == 54 || c == 62) {
        seg = (c - 38) >> 3;
        p++;
      } else if (c == 240 || c == 242 || c == 243) {
        rep = c == 243 ? "REP " : c == 242 ? "REPNE " : "LOCK ";
        p++;
      } else break;
    }
    const sp = () => (seg >= 0 ? SR[seg] + ":" : ""),
      mr = (w) => {
        const m = f(),
          md = m >> 6,
          rg = (m >> 3) & 7,
          r = m & 7;
        if (md == 3) return { rg, t: (w ? R16 : R8)[r] };
        let a;
        if (md == 0 && r == 6) a = hx(w16(), 4);
        else {
          a = MB[r];
          if (md == 1) {
            const d = (f() << 24) >> 24;
            a += d < 0 ? "-" + hx(-d, 2) : "+" + hx(d, 2);
          } else if (md == 2) {
            const d = (w16() << 16) >> 16;
            a += d < 0 ? "-" + hx(-d, 4) : "+" + hx(d, 4);
          }
        }
        used = 1;
        return { rg, mem: 1, t: sp() + "[" + a + "]" };
      },
      sz = (m, w) => (m.mem ? (w ? "WORD" : "BYTE") + " PTR " + m.t : m.t),
      rel = (n) => hx((ad + (p - i0) + n) & 65535, 4),
      op = f();
    let t = null,
      w,
      m,
      d,
      v;
    if (op < 64 && (op & 7) < 6) {
      const n = ALU[op >> 3],
        k = op & 7;
      w = op & 1;
      if (k < 4) {
        m = mr(w);
        const r = (w ? R16 : R8)[m.rg];
        t = n + " " + (k < 2 ? m.t + "," + r : r + "," + m.t);
      } else t = n + (w ? " AX," + hx(w16(), 4) : " AL," + hx(f(), 2));
    } else if ((op & 231) == 6) t = "PUSH " + SR[(op >> 3) & 3];
    else if ((op & 231) == 7 && op != 15) t = "POP " + SR[(op >> 3) & 3];
    else if (SMP[op]) t = SMP[op];
    else if (op >= 64 && op < 96)
      t = (op < 72 ? "INC " : op < 80 ? "DEC " : op < 88 ? "PUSH " : "POP ") + R16[op & 7];
    else if (op >= 112 && op < 128) {
      d = (f() << 24) >> 24;
      t = JC[op & 15] + " " + rel(d);
    } else if (op == 128 || op == 129 || op == 131) {
      w = op & 1;
      m = mr(w);
      if (op == 128) v = hx(f(), 2);
      else if (op == 129) v = hx(w16(), 4);
      else {
        d = (f() << 24) >> 24;
        v = d < 0 ? String(d) : hx(d, 2);
      }
      t = ALU[m.rg] + " " + sz(m, w) + "," + v;
    } else if (op == 132 || op == 133) {
      w = op & 1;
      m = mr(w);
      t = "TEST " + m.t + "," + (w ? R16 : R8)[m.rg];
    } else if (op == 134 || op == 135) {
      w = op & 1;
      m = mr(w);
      t = "XCHG " + (w ? R16 : R8)[m.rg] + "," + m.t;
    } else if (op >= 136 && op <= 139) {
      w = op & 1;
      m = mr(w);
      const r = (w ? R16 : R8)[m.rg];
      t = "MOV " + (op < 138 ? m.t + "," + r : r + "," + m.t);
    } else if (op == 140 || op == 142) {
      m = mr(1);
      if (m.rg < 4) t = op == 140 ? "MOV " + m.t + "," + SR[m.rg] : "MOV " + SR[m.rg] + "," + m.t;
    } else if (op == 141 || op == 196 || op == 197) {
      m = mr(1);
      if (m.mem) t = (op == 141 ? "LEA " : op == 196 ? "LES " : "LDS ") + R16[m.rg] + "," + m.t;
    } else if (op == 143) {
      m = mr(1);
      if (!m.rg) t = "POP " + m.t;
    } else if (op >= 145 && op <= 151) t = "XCHG AX," + R16[op & 7];
    else if (op >= 160 && op <= 163) {
      const a = w16();
      used = 1;
      w = op & 1;
      const x = sp() + "[" + hx(a, 4) + "]",
        r = w ? "AX" : "AL";
      t = "MOV " + (op < 162 ? r + "," + x : x + "," + r);
    } else if (STR[op]) t = STR[op];
    else if (op == 168 || op == 169) t = "TEST " + (op & 1 ? "AX," + hx(w16(), 4) : "AL," + hx(f(), 2));
    else if (op >= 176 && op <= 183) t = "MOV " + R8[op & 7] + "," + hx(f(), 2);
    else if (op >= 184 && op <= 191) t = "MOV " + R16[op & 7] + "," + hx(w16(), 4);
    else if (op == 194 || op == 202) t = (op == 194 ? "RET " : "RETF ") + hx(w16(), 4);
    else if (op == 198 || op == 199) {
      w = op & 1;
      m = mr(w);
      if (!m.rg) t = "MOV " + sz(m, w) + "," + (w ? hx(w16(), 4) : hx(f(), 2));
    } else if (op == 205) t = "INT " + hx(f(), 2);
    else if (op >= 208 && op <= 211) {
      w = op & 1;
      m = mr(w);
      if (m.rg != 6) t = SH[m.rg] + " " + sz(m, w) + "," + (op < 210 ? "1" : "CL");
    } else if (op == 212 || op == 213) {
      if (f() == 10) t = op == 212 ? "AAM" : "AAD";
    } else if (op >= 224 && op <= 227) {
      d = (f() << 24) >> 24;
      t = ["LOOPNE", "LOOPE", "LOOP", "JCXZ"][op - 224] + " " + rel(d);
    } else if (op == 228 || op == 229) t = "IN " + (op & 1 ? "AX" : "AL") + "," + hx(f(), 2);
    else if (op == 230 || op == 231) t = "OUT " + hx(f(), 2) + "," + (op & 1 ? "AX" : "AL");
    else if (op == 232) {
      d = (w16() << 16) >> 16;
      t = "CALL " + rel(d);
    } else if (op == 233) {
      d = (w16() << 16) >> 16;
      t = "JMP NEAR " + rel(d);
    } else if (op == 235) {
      d = (f() << 24) >> 24;
      t = "JMP " + rel(d);
    } else if (op == 234 || op == 154) {
      const o = w16(),
        g = w16();
      t = (op == 234 ? "JMP " : "CALL ") + hx(g, 4) + ":" + hx(o, 4);
    } else if (op == 236 || op == 237) t = "IN " + (op & 1 ? "AX" : "AL") + ",DX";
    else if (op == 238 || op == 239) t = "OUT DX," + (op & 1 ? "AX" : "AL");
    else if (op == 246 || op == 247) {
      w = op & 1;
      m = mr(w);
      const n = [0, 0, "NOT", "NEG", "MUL", "IMUL", "DIV", "IDIV"][m.rg];
      if (!m.rg) t = "TEST " + sz(m, w) + "," + (w ? hx(w16(), 4) : hx(f(), 2));
      else if (n) t = n + " " + sz(m, w);
    } else if (op == 254 || op == 255) {
      w = op & 1;
      m = mr(w);
      if (m.rg < 2) t = (m.rg ? "DEC " : "INC ") + sz(m, w);
      else if (op == 255) {
        if (m.rg == 2) t = "CALL " + m.t;
        else if (m.rg == 4) t = "JMP " + m.t;
        else if (m.rg == 6) t = "PUSH " + m.t;
        else if (m.mem && m.rg == 3) t = "CALL FAR " + m.t;
        else if (m.mem && m.rg == 5) t = "JMP FAR " + m.t;
      }
    }
    if (sh) return { len: p - i0, sh, t: t || "?" };
    if (t == null || (seg >= 0 && !used) || (rep && rep != "LOCK " && !STR[op])) return null;
    return { len: p - i0, t: rep + t, sh: 0 };
  }
  /* an instruction is shown as text only if the page assembler turns that text back into the very same bytes */
  const rt = (s, a, by) => {
    const r = A.asm("ORG " + hx(a, 4) + "\n" + s);
    return !r.err.length && r.img.length == by.length && r.img.every((x, k) => x == by[k]);
  };
  function dis(b, ad) {
    const o = [];
    let i = 0;
    while (i < b.length) {
      const a = (ad + i) & 65535,
        d = dec(b, i, a);
      if (d && d.sh) {
        const by = b.slice(i);
        o.push({ b: by, t: dbt(by), miss: d.sh, mn: d.t.split(" ")[0] });
        break;
      }
      if (d) {
        const by = b.slice(i, i + d.len);
        o.push(rt(d.t, a, by) ? { b: by, t: d.t } : { b: by, t: dbt(by), alt: d.t });
        i += d.len;
        continue;
      }
      o.push({ b: [b[i]], t: "DB 0x" + H2(b[i]), unk: 1 });
      i++;
    }
    return o;
  }
  window.m86dis = dis;

  /* ---------- Listing table ---------- */
  const IND = "",
    wrap = document.createElement("div");
  wrap.id = "ltw";
  wrap.dataset.p = "l";
  wrap.dir = "ltr";
  wrap.innerHTML =
    '<div class=lh><label><span id=ltl></span><input id=lto maxlength=4 spellcheck=false autocomplete=off autocapitalize=characters placeholder=2000></label><span id=ltm></span><button type=button id=ltx>&times;</button></div><table class=lt><thead><tr><th>ADDR</th><th>HEX</th><th>ASM</th></tr></thead><tbody></tbody></table><div class=lf><button type=button class=t id=lta></button><span id=lts></span><button type=button class="t p" id=ltr></button></div>';
  al.before(wrap);
  const body = wrap.querySelector("tbody"),
    inO = g("lto"),
    bClr = g("ltx"),
    bAdd = g("lta"),
    sum = g("lts");
  let rows = [],
    rb = 0;
  /* fits textareas to their text. Reads and writes are kept apart, so the browser lays the table out once, not once per cell */
  const sizeAll = (els) => {
      els = [...els].filter((el) => el.offsetParent);
      els.forEach((el) => (el.style.height = "auto"));
      const h = els.map((el) => el.scrollHeight);
      els.forEach((el, i) => (el.style.height = h[i] + "px"));
    },
    size = (el) => sizeAll([el]),
    wcode = (L) => {
      t.value = L.join("\n");
      t.dispatchEvent(new Event("input"));
    };

  /* code <-> rows */
  let built = null;
  function build() {
    const src = t.value;
    built = src;
    const r = A.asm(src),
      ob = {},
      eb = {};
    r.out.forEach((o) => (ob[o.n] = o));
    r.err.forEach((e) => (eb[e.n] = e));
    rows = [];
    src.split("\n").forEach((raw, n) => {
      if (!ob[n] && !eb[n]) return;
      const code = A.code(raw),
        c = code.length < raw.length ? code.length : -1,
        m = code.match(/^(\s*(?:[A-Za-z_.?@][\w.?@]*\s*:)?\s*)([\s\S]*)$/);
      rows.push({ n, cnt: 1, pre: m[1], sa: m[2].trim(), post: c < 0 ? "" : raw.slice(c).trim() });
    });
    render();
    sync();
  }
  function render() {
    body.innerHTML = rows
      .map(
        (_, i) =>
          "<tr class=lr data-i=" +
          i +
          "><td class=ad><b></b><span class=bt><button type=button class=ib data-a=add>+</button><button type=button class=ib data-a=del>&times;</button></span></td><td><textarea class=hx rows=1 spellcheck=false autocomplete=off autocapitalize=characters></textarea></td><td><textarea class=as rows=1 spellcheck=false autocomplete=off autocapitalize=off></textarea></td></tr><tr class=le hidden><td colspan=3></td></tr>",
      )
      .join("");
    const trs = body.querySelectorAll("tr.lr");
    rows.forEach((q, i) => {
      q.tr = trs[i];
      q.le = trs[i].nextSibling;
      q.ad = q.tr.querySelector("b");
      q.hx = q.tr.querySelector(".hx");
      q.as = q.tr.querySelector(".as");
      q.as.value = q.sa;
      q.tr.querySelector("[data-a=add]").title = q.tr.querySelector("[data-a=add]").ariaLabel = T(
        "Insert a line below",
        "إدراج سطر تحته",
      );
      q.tr.querySelector("[data-a=del]").title = q.tr.querySelector("[data-a=del]").ariaLabel = T(
        "Delete this line",
        "حذف هذا السطر",
      );
      q.hx.ariaLabel = "HEX";
      q.as.ariaLabel = "ASM";
    });
    bAdd.textContent = T("+ Add line", "+ إضافة سطر");
    txt();
  }
  function txt() {
    g("ltr").textContent = "▶ " + T("Run", "تشغيل");
    g("ltr").title = T("Assemble & Run", "تجميع وتشغيل");
    g("ltl").textContent = T("START ADDR", "عنوان البداية");
    inO.title = T(
      "Start address (hex). Written as ORG in the code",
      "عنوان البداية (hex). يُكتب كسطر ORG في الكود",
    );
    bClr.title = bClr.ariaLabel = T("Delete all lines", "حذف جميع الأسطر");
  }
  /* recompute ADDR / HEX of every row from the code, show the reasons */
  function sync() {
    const r = A.asm(t.value),
      ob = {},
      eb = {};
    r.out.forEach((o) => (ob[o.n] = o));
    r.err.forEach((e) => (eb[e.n] = e));
    let exp = r.base !== null ? r.base : 8192,
      tot = 0;
    rows.forEach((q) => {
      let by = [],
        a = null;
      q.er = [];
      for (let k = 0; k < q.cnt; k++) {
        const o = ob[q.n + k],
          e = eb[q.n + k];
        if (o) {
          if (a === null) a = o.a;
          by = by.concat(o.b);
        }
        if (e) q.er.push(e);
      }
      if (a === null) a = exp;
      q.a = a;
      if (!q.er.length) exp = (a + by.length) & 65535;
      tot += by.length;
      q.ad.textContent = H4(a);
      if (!q.er.length && document.activeElement !== q.hx) q.hx.value = by.map(H2).join(" ");
      paint(q);
    });
    sum.textContent = rows.length
      ? rows.length + T(" lines · ", " سطر · ") + tot + T(" bytes", " بايت")
      : T("No instructions yet. Write code or add a line.", "لا توجد أوامر بعد. اكتب كوداً أو أضف سطراً.");
    if (document.activeElement !== inO) {
      inO.value = H4(r.base !== null ? r.base : 8192);
      inO.classList.remove("bad");
    }
    sizeAll(rows.flatMap((q) => [q.hx, q.as]));
  }
  const MNS =
      "MOV PUSH POP XCHG XLAT XLATB IN INS INSB INSW OUT OUTS OUTSB OUTSW LEA LDS LES LAHF SAHF PUSHF POPF ADD ADC INC AAA DAA SUB SBB DEC NEG CMP AAS DAS MUL IMUL AAM DIV IDIV AAD CBW CWD NOT SHL SAL SHR SAR ROL ROR RCL RCR AND TEST OR XOR REP REPE REPZ REPNE REPNZ MOVS MOVSB MOVSW CMPS CMPSB CMPSW SCAS SCASB SCASW LODS LODSB LODSW STOS STOSB STOSW CALL JMP RET RETF JE JZ JL JNGE JLE JNG JB JNAE JC JBE JNA JP JPE JO JS JNE JNZ JNL JGE JNLE JG JNB JAE JNC JNBE JA JNP JPO JNO JNS LOOP LOOPE LOOPZ LOOPNE LOOPNZ JCXZ INT INTO IRET CLC CMC STC CLD STD CLI STI HLT WAIT ESC LOCK NOP ORG DB DW EQU END".split(
        " ",
      ),
    SUF = ["0", "AX", "AL", ",0", ",AX", ",AL", ",CL", ",1", "],0", "],AX", "]"];
  /* true when the line is only unfinished (could still become valid), false when it is really wrong */
  function incL(raw, m) {
    const ln = A.code(raw)
      .replace(/^\s*[A-Za-z_.?@][\w.?@]*\s*:/, "")
      .trim()
      .toUpperCase();
    if (!ln) return false;
    let x;
    if ((x = m.match(/^Unknown symbol (\S+)/))) {
      const w = x[1].toUpperCase();
      return (t.value.match(/^[ \t]*[A-Za-z_.?@][\w.?@]*[ \t]*:/gm) || [])
        .map((s) => s.replace(/[ \t:]/g, "").toUpperCase())
        .some((l) => l.length > w.length && l.startsWith(w));
    }
    const w = ln.split(/\s+/)[0],
      rest = ln.slice(w.length).trim();
    if (!rest) return MNS.some((n) => n.startsWith(w));
    if (!MNS.includes(w)) return false;
    if (/[,+\-*(\[]$/.test(rest) || (rest.match(/\[/g) || []).length > (rest.match(/\]/g) || []).length)
      return true;
    return SUF.some((f) => {
      const r = A.asm("ORG 2000h\n" + ln + f);
      return !r.err.length;
    });
  }
  const inc = (q, e) => incL(q.as.value.split("\n")[e.n - q.n] || "", e.m || "");
  /* used by the status pill and the Hex tab badge: text is one error line, e.g. "Line 5: MOV needs 2 operands" */
  window.m86inc = (txt) => {
    const x = String(txt).match(/^\s*Line\s+(\d+):\s*([\s\S]*)$/);
    return !!x && incL(t.value.split("\n")[+x[1] - 1] || "", x[2]);
  };
  function paint(q) {
    let h = "",
      bad = false,
      wn = 0;
    q.er.forEach((e) => {
      const eh =
        "<div" +
        (inc(q, e) ? " class=inc" : "") +
        ">" +
        A.errHtml(e).replace("Line ", T("Line ", "سطر ")) +
        "</div>";
      if (inc(q, e)) wn = 1;
      else bad = true;
      h += eh;
    });
    (q.hm || []).forEach((m) => {
      if (m[0] == "e") bad = true;
      else if (m[0] == "w") wn = 1;
      h += "<div class=" + m[0] + ">" + esc(m[1]) + "</div>";
    });
    q.le.firstChild.innerHTML = h;
    q.le.hidden = !h;
    [q.tr, q.le].forEach((e) => {
      e.classList.toggle("bad", bad);
      e.classList.toggle("wn", !bad && !!wn);
    });
  }
  /* write one row's lines (1..n) into the code, keep its label and comment */
  function put(r, lines) {
    const L = t.value.split("\n"),
      pr = r.pre.trim() ? r.pre.replace(/^\s+/, "") : "",
      p0 = pr.replace(/\s+$/, ""),
      cm = r.post ? "  " + r.post : "";
    const o = lines.map((x, k) => {
      x = x.trim();
      return k ? (x ? IND + x : "") : x ? pr + x + cm : p0 ? p0 + cm : r.post ? IND + r.post : "";
    });
    L.splice(r.n, r.cnt, ...o);
    const d = o.length - r.cnt;
    if (d)
      rows.forEach((q) => {
        if (q !== r && q.n > r.n) q.n += d;
      });
    r.cnt = o.length;
    wcode(L);
  }
  function onAsm(r) {
    r.hm = null;
    r.sa = r.as.value;
    put(r, r.sa.split("\n"));
    sync();
  }
  function onHex(r) {
    const tk = r.hx.value.split(/[\s,]+/).filter(Boolean),
      by = [],
      hm = [];
    let bad = null,
      pend = 0;
    tk.forEach((x, k) => {
      if (bad) return;
      const s = x.replace(/^0x/i, "");
      if (!/^[0-9a-f]+$/i.test(s) || (s.length > 2 && s.length % 2) || (s.length == 1 && k < tk.length - 1)) {
        bad = x;
        return;
      }
      if (s.length == 1) {
        pend = 1;
        return;
      }
      for (let j = 0; j < s.length; j += 2) by.push(parseInt(s.substr(j, 2), 16));
    });
    if (bad) {
      r.hm = [["e", T("Invalid HEX value: ", "قيمة HEX غير صالحة: ") + bad]];
      return paint(r);
    }
    if (pend) hm.push(["w", T("Half a byte: type one more hex digit", "نصف بايت: اكتب رقم hex آخر")]);
    const it = dis(by, r.a == null ? 8192 : r.a),
      lines = it.map((i) => i.t + (i.alt ? " ; " + i.alt : ""));
    it.forEach((i) => {
      if (i.miss)
        hm.push([
          "w",
          T(
            i.miss + " byte" + (i.miss > 1 ? "s" : "") + " missing to complete " + i.mn,
            (i.miss == 1 ? "ينقص بايت" : "ينقص " + i.miss + " بايتات") + " لإكمال " + i.mn,
          ),
        ]);
      if (i.alt)
        hm.push([
          "i",
          T("Alternate encoding of " + i.alt + ", kept as DB", "ترميز بديل للأمر " + i.alt + "، محفوظ كـ DB"),
        ]);
      if (i.unk)
        hm.push([
          "i",
          T("Unknown byte " + H2(i.b[0]) + "h kept as DB", "بايت غير مفهوم " + H2(i.b[0]) + "h محفوظ كـ DB"),
        ]);
    });
    r.hm = hm;
    r.as.value = r.sa = lines.join("\n");
    put(r, lines.length ? lines : [""]);
    sync();
  }
  function del(r) {
    const L = t.value.split("\n"),
      p0 = r.pre.replace(/\s+$/, ""),
      keep = /:/.test(p0) ? [p0] : [];
    L.splice(r.n, r.cnt, ...keep);
    const d = keep.length - r.cnt;
    rows.splice(rows.indexOf(r), 1);
    rows.forEach((q) => {
      if (q.n > r.n) q.n += d;
    });
    snap();
    wcode(L);
    render();
    sync();
  }
  function add(r) {
    const L = t.value.split("\n"),
      pos = r ? r.n + r.cnt : L[L.length - 1] === "" ? L.length - 1 : L.length,
      q = { n: pos, cnt: 1, pre: IND, sa: "", post: "" };
    L.splice(pos, 0, "");
    rows.forEach((x) => {
      if (x.n >= pos) x.n++;
    });
    rows.splice(r ? rows.indexOf(r) + 1 : rows.length, 0, q);
    snap();
    wcode(L);
    render();
    sync();
    q.hx.focus();
  }
  const snap = () =>
    rows.forEach((q) => {
      if (q.as) q.sa = q.as.value;
    });
  /* when focus leaves the table: drop empty new lines, split multi-instruction rows, show the canonical HEX */
  function tidy() {
    const L = t.value.split("\n");
    let ch = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      const q = rows[i];
      if (!q.as.value.trim() && !q.hx.value.trim() && !q.pre.trim() && !q.post) {
        L.splice(q.n, q.cnt);
        ch = 1;
      }
    }
    if (ch) wcode(L);
    build();
  }

  wrap.addEventListener("input", (e) => {
    const el = e.target,
      tr = el.closest && el.closest("tr.lr");
    if (!tr) return;
    const r = rows[+tr.dataset.i];
    el.classList.contains("hx") ? onHex(r) : onAsm(r);
    size(el);
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key == "Enter" && e.target.matches("textarea")) {
      e.preventDefault();
      e.target.blur();
    }
  });
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const r = rows[+b.closest("tr").dataset.i];
    b.dataset.a == "del" ? del(r) : add(r);
  });
  wrap.addEventListener("click", (e) => {
    const h = e.target.closest(".hn[data-r]");
    if (!h) return;
    const r = rows.find((q) => q.le === h.closest("tr")),
      w = h.dataset.w,
      x = h.dataset.r;
    if (!r) return;
    r.as.value = r.as.value.replace(
      new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"),
      w == w.toLowerCase() ? x.toLowerCase() : x,
    );
    onAsm(r);
    size(r.as);
  });
  bAdd.onclick = () => add(null);
  g("ltr").onclick = () => {
    const b = g("asr");
    b && b.click();
  };
  /* start address: typed here, written as the ORG line of the code */
  inO.addEventListener("input", () => {
    const v = inO.value.trim(),
      ok = /^[0-9a-f]{1,4}$/i.test(v);
    inO.classList.toggle("bad", !ok && !!v);
    if (!ok) return;
    const L = t.value.split("\n"),
      lim = rows.length ? rows[0].n : L.length;
    let k = -1;
    for (let i = 0; i < lim; i++)
      if (/^\s*ORG\b/i.test(L[i].replace(/;.*$/, ""))) {
        k = i;
        break;
      }
    if (k >= 0) L[k] = L[k].replace(/^(\s*ORG\s+)[^;\s]+/i, "$1" + hx(parseInt(v, 16), 4));
    else {
      k = rows.length ? rows[0].n : L[L.length - 1] === "" ? L.length - 1 : L.length;
      L.splice(k, 0, IND + "ORG  " + hx(parseInt(v, 16), 4));
      rows.forEach((q) => {
        if (q.n >= k) q.n++;
      });
    }
    snap();
    wcode(L);
    sync();
  });
  inO.addEventListener("blur", () => {
    inO.classList.remove("bad");
    sync();
  });
  inO.addEventListener("keydown", (e) => {
    if (e.key == "Enter") inO.blur();
  });
  /* red X: delete every line of the table from the code */
  let arm = 0,
    armT;
  const msg = g("ltm"),
    disarm = () => {
      arm = 0;
      clearTimeout(armT);
      bClr.classList.remove("arm");
      msg.textContent = "";
    };
  bClr.onclick = () => {
    if (!rows.length) return;
    if (!arm) {
      arm = 1;
      bClr.classList.add("arm");
      msg.textContent = T(
        "Press again to confirm deleting all lines",
        "اضغط مرة أخرى لتأكيد حذف جميع الأسطر",
      );
      armT = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    const L = t.value.split("\n");
    for (let i = rows.length - 1; i >= 0; i--) L.splice(rows[i].n, rows[i].cnt);
    rows = [];
    wcode(L);
    render();
    sync();
  };
  wrap.addEventListener("focusout", () => {
    clearTimeout(rb);
    rb = setTimeout(() => {
      if (!wrap.contains(document.activeElement) && card.dataset.tab == "l") tidy();
    }, 300);
  });
  wrap.addEventListener("focusin", () => clearTimeout(rb));
  wrap.addEventListener("pointerdown", () => clearTimeout(rb));
  /* opening Listing rebuilds the table from the code */
  new MutationObserver(() => {
    if (card.dataset.tab == "l" || card.dataset.tab == "all") build();
  }).observe(card, { attributes: true, attributeFilter: ["data-tab"] });
  new MutationObserver(() => {
    if (card.dataset.tab == "l" || card.dataset.tab == "all") build();
  }).observe(D, { attributes: true, attributeFilter: ["lang"] });
  bAdd.textContent = T("+ Add line", "+ إضافة سطر");
  txt();
  if (card.dataset.tab == "l" || card.dataset.tab == "all") build();
  /* wide screens: Hex column always visible -> follow the code (skip while typing in the table) */ {
    let st = 0;
    const lw = () => g("ltw"),
      sync = () => {
        if (card.dataset.tab != "all" || D.dataset.view != "asm" || document.hidden) return;
        const w = lw();
        if (w && w.contains(document.activeElement)) return;
        if (t.value !== built) build();
      };
    t.addEventListener("input", () => {
      clearTimeout(st);
      st = setTimeout(sync, 350);
    });
    document.addEventListener("focusout", (e) => {
      const w = lw();
      if (w && w.contains(e.target)) setTimeout(sync, 0);
    });
    /* the code can also change without typing (examples, Clear, undo), or while this column is hidden */
    const later = () => {
      clearTimeout(st);
      st = setTimeout(sync, 350);
    };
    t.addEventListener("histchange", later);
    document.addEventListener("visibilitychange", later);
    new MutationObserver(later).observe(D, { attributes: true, attributeFilter: ["data-view"] });
    if (card.dataset.tab == "all") setTimeout(build, 0);
    /* column width changed (drag / rotate / resize): refit the cell heights so wrapped text is not cut */ const lt =
      g("ltw");
    if (lt && window.ResizeObserver) {
      let w0 = 0;
      new ResizeObserver((en) => {
        const w = Math.round(en[0].contentRect.width);
        if (!w || w === w0) return;
        w0 = w;
        requestAnimationFrame(() => sizeAll(lt.querySelectorAll("textarea")));
      }).observe(lt);
    }
  }
})();
/* Code tab: Continue and Stop share one button (Stop while the program runs, Continue otherwise); Copy takes Continue's old place */
(() => {
  const g = (i) => document.getElementById(i),
    ast = g("ast"),
    asg = g("asg"),
    asc = g("asc"),
    more = g("asmo");
  if (!ast || !asg || !asc || !more) return;
  ast.after(asg);
  asc.classList.remove("wd");
  more.before(asc);
  const sync = () => {
    const r = !!(window.m86run && window.m86run()),
      c = asg.closest(".card");
    if (c && c.classList.contains("lay9")) {
      if (ast.hidden) ast.hidden = false;
      if (asg.hidden) asg.hidden = false;
      if (asg.disabled !== r) asg.disabled = r;
      return;
    }
    if (ast.hidden === r) ast.hidden = !r;
    if (asg.hidden !== r) asg.hidden = r;
  };
  [ast, asg, g("asr"), g("asb")].forEach(
    (b) =>
      b &&
      b.addEventListener("click", () => {
        setTimeout(sync, 0);
        setTimeout(sync, 150);
      }),
  );
  sync();
  uiPost.push(sync);
  new MutationObserver(sync).observe(asg.closest(".card"), { attributes: true, attributeFilter: ["class"] });
})();
/* Assembly editor: Clear takes Copy's place in the file row; Copy moves into the (...) menu next to Save */
(() => {
  const g = (i) => document.getElementById(i),
    asc = g("asc"),
    ass = g("ass"),
    asx = g("asx"),
    more = g("asmo"),
    menu = g("asmm");
  if (!asc || !ass || !asx || !more || !menu) return;
  asx.classList.remove("wd");
  asc.classList.remove("wd");
  ass.classList.remove("wd");
  more.before(asx);
  const hr = menu.querySelector("hr");
  hr ? hr.after(asc, ass) : menu.append(asc, ass);
  asc.addEventListener("click", () => {
    menu.hidden = true;
    more.setAttribute("aria-expanded", "false");
  });
})();
/* Assembly editor: Clear works like the red X in the Hex tab: first press arms it, second press (within 4 s) clears everything */
(() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    asx = g("asx"),
    t = g("asm");
  if (!asx || !t) return;
  const ar = () => H.lang == "ar";
  asx.dataset.en = asx.dataset.en || "Clear";
  let arm = 0,
    tm = 0;
  const label = () => {
    asx.textContent = arm ? (ar() ? "تأكيد؟" : "Sure?") : ar() ? asx.dataset.ar || "مسح" : asx.dataset.en;
  };
  const tip = () => {
    asx.title = arm
      ? ar()
        ? "اضغط مرة أخرى لتأكيد مسح الكود كله"
        : "Press again to confirm clearing all code"
      : "";
  };
  const disarm = () => {
    arm = 0;
    clearTimeout(tm);
    asx.classList.remove("arm");
    label();
    tip();
  };
  asx.onclick = (e) => {
    e.stopPropagation();
    if (!t.value) return;
    if (!arm) {
      arm = 1;
      asx.classList.add("arm");
      label();
      tip();
      tm = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    t.value = "";
    t.dispatchEvent(new Event("input"));
    t.focus();
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (arm && !asx.contains(e.target) && !(e.target.closest && e.target.closest("#ide [data-p=asx]")))
        disarm();
    },
    true,
  );
  new MutationObserver(disarm).observe(H, { attributes: true, attributeFilter: ["lang"] });
})();
(function () {
  /* Distinctive "marimba/bell" sounds for Assembly editor buttons, menus and register cells */
  const snd = (k) => {
    if (!window.m86S) return;
    try {
      const ac = window.m86S();
      if (!ac) return;
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime,
        P = {
          asm: [
            [587, 0],
            [880, 0.08],
          ],
          util: [
            [784, 0],
            [988, 0.06],
          ],
          ex: [
            [698, 0],
            [932, 0.05],
          ],
          dots: [
            [880, 0],
            [1175, 0.05],
          ],
          clr2: [
            [392, 0],
            [262, 0.1],
            [196, 0.2],
          ],
          reg: [[1319, 0]],
        }[k],
        G = k === "reg" ? 0.35 : 1,
        D = k === "reg" ? 0.1 : k === "clr2" ? 0.34 : 0.28;
      P.forEach(([f, s]) => {
        [
          [f, "sine", 0.09 * G],
          [f * 2, "triangle", 0.025 * G],
        ].forEach(([q, ty, vl]) => {
          const o = ac.createOscillator(),
            v = ac.createGain();
          o.type = ty;
          o.frequency.value = q;
          v.gain.setValueAtTime(1e-4, t + s);
          v.gain.linearRampToValueAtTime(vl, t + s + 0.008);
          v.gain.exponentialRampToValueAtTime(1e-4, t + s + D);
          o.connect(v);
          v.connect(ac.destination);
          o.start(t + s);
          o.stop(t + s + D + 0.02);
        });
      });
    } catch (e) {}
  };
  /* Stop has no sound of its own: the end of the program is heard */
  const M = { asc: "util", ass: "util" };
  window.m86asmZ = () => snd("asm");
  document.addEventListener(
    "click",
    (e) => {
      const x = e.target.closest;
      if (!x) return;
      const b = e.target.closest("#asc,#ass,#asx,#exb,#asmo");
      if (b) {
        if (b.id === "asx") {
          if (b.classList.contains("arm")) snd("clr2");
          else if (document.getElementById("asm").value) snd("util");
          return;
        }
        snd(b.id === "exb" ? "ex" : b.id === "asmo" ? "dots" : M[b.id]);
        return;
      }
      const r = e.target.closest("#regs");
      if (r && e.target !== r) snd("reg");
    },
    true,
  );
})();
/* Live error check: the editor is assembled quietly 0.7 s after typing stops. The first error is shown under the editor with its hint (tap the hint to fix, tap the line to select it) and the bad lines get the red mark. The line being typed is skipped. */
(() => {
  const t = document.getElementById("asm"),
    ed = t && t.closest(".ed"),
    A = window.m86asm;
  if (!t || !ed || !A || !window.hlErr) return;
  const bx = document.createElement("div");
  bx.id = "alv";
  bx.hidden = true;
  ed.after(bx);
  const H = document.documentElement,
    ar = () => H.lang == "ar";
  let tm = 0,
    key = "";
  const show = (er) => {
    const st = t.scrollTop;
    hlErr(er.map((x) => x.n));
    t.scrollTop = st;
    if (!er.length) {
      bx.hidden = true;
      bx.innerHTML = "";
      return;
    }
    const n = er.length - 1;
    bx.innerHTML =
      A.errHtml(er[0]) +
      (n
        ? "\n<span class=mr>" +
          (ar()
            ? "+ " + n + " \u0623\u062E\u0637\u0627\u0621 \u0623\u062E\u0631\u0649"
            : "+ " + n + " more error" + (n > 1 ? "s" : "")) +
          "</span>"
        : "");
    bx.hidden = false;
  };
  const chk = (f) => {
    if (!t.offsetParent) return;
    const v = t.value,
      foc = document.activeElement === t && t.selectionStart === t.selectionEnd,
      ln = foc ? v.slice(0, t.selectionStart).split("\n").length - 1 : -1,
      k = v + "\u0001" + ln + ar();
    if (!f && k === key) return;
    key = k;
    if (!v.trim() || v.length > 20000) {
      show([]);
      return;
    }
    let r;
    try {
      r = A.asm(v);
    } catch (e) {
      return;
    }
    show(r.err.filter((x) => x.n !== ln));
  };
  const sch = () => {
    clearTimeout(tm);
    tm = setTimeout(chk, 700);
  };
  t.addEventListener("input", sch);
  document.addEventListener("selectionchange", () => {
    if (document.activeElement === t) sch();
  });
  t.addEventListener("blur", () => {
    clearTimeout(tm);
    tm = setTimeout(chk, 150);
  });
  new MutationObserver(() => chk(1)).observe(H, { attributes: true, attributeFilter: ["lang"] });
  bx.addEventListener("click", (e) => {
    const f = e.target.closest(".hn[data-r]"),
      s = e.target.closest(".e");
    if (f) {
      const n = +f.dataset.n,
        L = t.value.split("\n"),
        w = f.dataset.w,
        r = f.dataset.r;
      if (L[n] === undefined) return;
      L[n] = L[n].replace(
        new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"),
        w == w.toLowerCase() ? r.toLowerCase() : r,
      );
      t.value = L.join("\n");
      t.dispatchEvent(new Event("input"));
      chk(1);
      return;
    }
    if (s) {
      const m = s.textContent.match(/\d+/);
      if (!m) return;
      const n = m[0] - 1,
        L = t.value.split("\n");
      let a = 0;
      for (let i = 0; i < n; i++) a += L[i].length + 1;
      t.focus();
      t.setSelectionRange(a, a + (L[n] || "").length);
      t.scrollTop = Math.max(
        0,
        n * (parseFloat(getComputedStyle(t).lineHeight) || 20.8) - t.clientHeight / 3,
      );
    }
  });
  setTimeout(() => chk(1), 400);
})();
/* Inline operand hint ("ghost text"): after MOV the faint text "destination, source" appears right after the caret; typing the first operand leaves only ", source", and so on. Purely visual, never part of the code. */
(() => {
  const t = document.getElementById("asm"),
    ed = t && t.parentNode;
  if (!t || !ed) return;
  const TP = {};
  `MOV ADD ADC SUB SBB AND OR XOR:destination, source
CMP TEST XCHG:operand1, operand2
INC DEC NEG NOT POP:destination
MUL IMUL DIV IDIV PUSH:source
SHL SHR SAL SAR ROL ROR RCL RCR:destination, count
LEA LDS LES:register, memory
IN:AL, port
OUT:port, AL
INT:number
CALL:label
END:start label
ORG:address`
    .split("\n")
    .forEach((l) => {
      const p = l.split(":");
      p[0].split(" ").forEach((m) => (TP[m] = p[1]));
    });
  const tpl = (m) => TP[m] || (/^(J[A-Z]+|LOOP[A-Z]*)$/.test(m) ? "label" : "");
  const gh = document.createElement("div"),
    ln = document.createElement("div"),
    s1 = document.createElement("span"),
    s2 = document.createElement("span");
  gh.id = "gh";
  gh.setAttribute("aria-hidden", "true");
  s1.style.visibility = "hidden";
  ln.append(s1, s2);
  gh.append(ln);
  ed.appendChild(gh);
  const ghost = () => {
    const p = t.selectionStart;
    if (document.activeElement !== t || p !== t.selectionEnd) return null;
    const v = t.value,
      ls = v.lastIndexOf("\n", p - 1) + 1;
    let le = v.indexOf("\n", p);
    if (le < 0) le = v.length;
    if (v.slice(p, le).trim()) return null;
    const line = v.slice(ls, p);
    if (line.indexOf(";") >= 0) return null;
    const m = line.match(/^\s*(?:[A-Za-z_.?@][\w.?@]*\s*:)?\s*([A-Za-z]+)(\s*)(.*)$/);
    if (!m) return null;
    const T = tpl(m[1].toUpperCase());
    if (!T) return null;
    const P = T.split(", "),
      ops = m[3];
    let k = 0,
      d = 0,
      q = "",
      last = "";
    for (const c of ops) {
      if (q) {
        if (c == q) q = "";
        last += c;
      } else if (c == '"' || c == "'") {
        q = c;
        last += c;
      } else if (c == "[") (d++, (last += c));
      else if (c == "]") (d--, (last += c));
      else if (c == "," && !d) {
        k++;
        last = "";
      } else last += c;
    }
    if (k >= P.length) return null;
    let g;
    if (!ops) g = (m[2] ? "" : " ") + P.join(", ");
    else if (!last.trim()) g = (/\s$/.test(ops) ? "" : " ") + P.slice(k).join(", ");
    else g = k + 1 < P.length ? ", " + P.slice(k + 1).join(", ") : "";
    return g ? { line, g, n: v.slice(0, ls).split("\n").length - 1 } : null;
  };
  const upd = () => {
    const r = ghost();
    if (!r) {
      gh.hidden = true;
      return;
    }
    const c = getComputedStyle(t),
      pl = parseFloat(c.paddingLeft) || 0,
      pt = parseFloat(c.paddingTop) || 0,
      lh = parseFloat(c.lineHeight) || 20.8;
    gh.hidden = false;
    gh.style.cssText =
      "left:" +
      t.offsetLeft +
      "px;top:" +
      t.offsetTop +
      "px;width:" +
      t.clientWidth +
      "px;height:" +
      t.clientHeight +
      "px;font:" +
      c.font +
      ";letter-spacing:" +
      c.letterSpacing +
      ";tab-size:" +
      c.tabSize +
      ";color:" +
      c.color;
    ln.style.cssText =
      "position:absolute;left:" +
      (pl - t.scrollLeft) +
      "px;top:" +
      (pt + r.n * lh - t.scrollTop) +
      "px;line-height:" +
      lh +
      "px";
    s1.textContent = r.line;
    s2.textContent = r.g;
  };
  ["input", "keyup", "click", "focus", "blur", "scroll"].forEach((e) => t.addEventListener(e, upd));
  document.addEventListener("selectionchange", () => {
    if (document.activeElement === t) upd();
  });
  gh.hidden = true;
})();
/* Share a program as a link: the code is packed into the address (#asm=...). The link is made from the (...) menu of the editor; opening a link loads the code into the editor. */
(() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    T = (e, a) => (H.lang == "ar" ? a : e);
  const t = g("asm"),
    menu = g("asmm"),
    ass = g("ass");
  if (!t || !menu || !ass) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "t wd";
  b.id = "ash";
  b.dataset.en = "Share link";
  b.dataset.ar = "مشاركة برابط";
  b.textContent = T(b.dataset.en, b.dataset.ar);
  ass.after(b);
  const u8 = (s) => new TextEncoder().encode(s),
    b64 = (u) => {
      let s = "";
      for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    },
    unb = (h) => {
      const s = atob(h.replace(/-/g, "+").replace(/_/g, "/"));
      return Uint8Array.from(s, (c) => c.charCodeAt(0));
    };
  const pipe = async (u, S) => {
    const x = new S("deflate-raw"),
      w = x.writable.getWriter();
    w.write(u);
    w.close();
    return new Uint8Array(await new Response(x.readable).arrayBuffer());
  };
  const enc = async (s) => {
    const u = u8(s);
    if (window.CompressionStream) {
      try {
        const z = await pipe(u, CompressionStream);
        if (z.length < u.length) return "z" + b64(z);
      } catch (e) {}
    }
    return "p" + b64(u);
  };
  const dec = async (h) => {
    const u = unb(h.slice(1));
    return new TextDecoder().decode(h[0] == "z" ? await pipe(u, DecompressionStream) : u);
  };
  const base = () => location.href.split("#")[0];
  const msg = (s) => {
    const o = b.textContent;
    b.textContent = s;
    b.disabled = true;
    setTimeout(() => {
      b.disabled = false;
      b.textContent = T(b.dataset.en, b.dataset.ar);
      menu.hidden = true;
      const m = g("asmo");
      if (m) m.setAttribute("aria-expanded", "false");
    }, 1400);
  };
  const copy = async (s) => {
    try {
      await navigator.clipboard.writeText(s);
      return true;
    } catch (e) {}
    try {
      const x = document.createElement("textarea");
      x.value = s;
      x.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(x);
      x.select();
      const ok = document.execCommand("copy");
      x.remove();
      return ok;
    } catch (e) {
      return false;
    }
  };
  b.addEventListener("click", async () => {
    const v = t.value;
    if (!v.trim()) {
      msg(T("Write some code first", "اكتب كوداً أولاً"));
      return;
    }
    if (v.length > 20000) {
      msg(T("Code is too long to share", "الكود طويل جداً للمشاركة"));
      return;
    }
    let url;
    try {
      url = base() + "#asm=" + (await enc(v));
    } catch (e) {
      msg(T("Could not make the link", "تعذّر إنشاء الرابط"));
      return;
    }
    if (navigator.share && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
      try {
        await navigator.share({ title: "TKE 8086", url });
        menu.hidden = true;
        return;
      } catch (e) {
        if (e && e.name == "AbortError") {
          menu.hidden = true;
          return;
        }
      }
    }
    msg((await copy(url)) ? T("Link copied ✓", "تم نسخ الرابط ✓") : T("Copy failed", "تعذّر النسخ"));
  });
  /* opening a shared link */
  const load = async () => {
    const m = /^#asm=([pz][\w-]+)$/.exec(location.hash);
    if (!m) return;
    let code;
    try {
      code = await dec(m[1]);
    } catch (e) {
      return;
    }
    history.replaceState(null, "", base());
    if (!code) return;
    const cur = t.value;
    if (
      cur.trim() &&
      cur !== code &&
      !confirm(
        T(
          "Open the shared program? The code now in the editor will be replaced.",
          "فتح البرنامج المشترك؟ سيُستبدل الكود الموجود حالياً في المحرر.",
        ),
      )
    )
      return;
    const hm = g("home");
    if (hm && !hm.hidden && !H.dataset.view) {
      const c = hm.querySelectorAll(".chip")[2];
      if (c) c.click();
    }
    t.value = code;
    t.dispatchEvent(new Event("input"));
  };
  addEventListener("hashchange", load);
  setTimeout(load, 350);
})();
/* Wide screens (Code | Hex | Output side by side): a Hide button on each column header. One column can be hidden at a time;
   Registers + Memory move into the freed column (same height as the others). Press the button again to bring the column back. */
(() => {
  const H = document.documentElement,
    card = document.querySelector(".card.asm"),
    dc = card && card.querySelector(":scope>.dc"),
    aside = document.querySelector("main>aside");
  if (!card || !dc || !aside) return;
  const T = (e, a) => (H.lang == "ar" ? a : e),
    KEY = "tke-hide",
    NM = { c: ["Code", "الكود"], l: ["Hex", "Hex"], o: ["Output", "المخرجات"] },
    WQ = matchMedia("(min-width:1000px) and (orientation:landscape)"),
    mark = document.createComment("aside");
  aside.before(mark);
  let hid = "";
  try {
    const v = localStorage.getItem(KEY);
    if (NM[v]) hid = v;
  } catch (e) {}
  const EYE =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    OFF =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.4C3.6 8.2 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>';
  const ensure = () => {
    dc.querySelectorAll(":scope>.ach").forEach((h) => {
      const k = h.dataset.k;
      if (!NM[k]) return;
      const off = hid == k;
      let b = h.querySelector(".achb");
      if (!b) {
        b = document.createElement("button");
        b.type = "button";
        b.className = "achb";
        h.append(b);
      }
      const sig = (off ? 1 : 0) + H.lang;
      if (b.dataset.s !== sig) {
        b.dataset.s = sig;
        const n = NM[k][H.lang == "ar" ? 1 : 0],
          lab = off ? T("Show " + n, "إظهار " + n) : T("Hide " + n, "إخفاء " + n);
        b.innerHTML =
          (off ? EYE : OFF) + "<span>" + T(off ? "Show" : "Hide", off ? "إظهار" : "إخفاء") + "</span>";
        b.title = lab;
        b.setAttribute("aria-label", lab);
        b.setAttribute("aria-pressed", off);
      }
      h.toggleAttribute("data-off", off);
    });
  };
  const fit = () => {
    if (aside.parentNode !== dc) return;
    const r = aside.querySelector("#regs"),
      rc = r && r.closest(".card"),
      mem = aside.querySelector("#mem"),
      mc = mem && mem.closest(".card");
    if (!rc || !mem || !mc) return;
    const used =
        rc.offsetHeight + 12 + (mem.getBoundingClientRect().top - mc.getBoundingClientRect().top) + 10,
      v = Math.max(120, aside.clientHeight - used);
    aside.style.setProperty("--memh", Math.round(v) + "px");
  };
  let ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(() => fit());
    ro.observe(aside);
    aside.querySelectorAll(":scope>.card").forEach((c) => ro.observe(c));
  }
  aside.addEventListener("toggle", () => requestAnimationFrame(fit), true);
  {
    const mm = aside.querySelector("#mem"),
      mh = aside.querySelector("#mh");
    mm &&
      mh &&
      mm.addEventListener(
        "scroll",
        () => {
          mh.scrollLeft = mm.scrollLeft;
        },
        { passive: true },
      );
  }
  const refit = () =>
    requestAnimationFrame(() => {
      dispatchEvent(new Event("resize"));
      const t = g("asm");
      t && t.dispatchEvent(new Event("scroll"));
      fit();
    });
  function g(i) {
    return document.getElementById(i);
  }
  function apply() {
    const on = !!hid && WQ.matches && H.dataset.view == "asm";
    if (on) {
      if (aside.parentNode !== dc) dc.append(aside);
      card.dataset.hide = hid;
      H.dataset.aside = "in";
    } else {
      if (aside.parentNode === dc) mark.after(aside);
      card.removeAttribute("data-hide");
      H.removeAttribute("data-aside");
      aside.style.removeProperty("--memh");
    }
    ensure();
    refit();
  }
  dc.addEventListener("click", (e) => {
    const b = e.target.closest(".achb");
    if (!b) return;
    const k = b.closest(".ach").dataset.k;
    hid = hid == k ? "" : k;
    requestAnimationFrame(() =>
      dc
        .querySelectorAll(":scope > [data-p], :scope > .ach, :scope > aside")
        .forEach((e) => e.offsetParent && tkeMv.one(e, { opacity: 0 }, { duration: 260 })),
    );
    try {
      hid ? localStorage.setItem(KEY, hid) : localStorage.removeItem(KEY);
    } catch (x) {}
    apply();
    const nb = dc.querySelector(".ach[data-k=" + k + "] .achb");
    nb && nb.focus({ preventScroll: true });
  });
  new MutationObserver(ensure).observe(dc, { childList: true, subtree: true });
  new MutationObserver(() => {
    ensure();
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  new MutationObserver(apply).observe(H, { attributes: true, attributeFilter: ["data-view"] });
  WQ.addEventListener ? WQ.addEventListener("change", apply) : WQ.addListener(apply);
  apply();
})();
/* Phone / portrait layout: editor, hint, "Run & debug" card, "Tools & files" card. Buttons are only MOVED (same elements, same handlers).
   The wide 3-column view and the Level 8 editor keep their old arrangement. */
(() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    card = document.querySelector(".card.asm"),
    dc = card && card.querySelector(":scope>.dc");
  if (!dc) return;
  const ed = dc.querySelector(".ed"),
    E = {};
  "asr asb asc asx asg ast asp asq ass ash exb exm xib xw".split(" ").forEach((i) => (E[i] = g(i)));
  if (!ed || Object.values(E).some((x) => !x)) return;
  const mk = (tag, cls) => {
      const e = document.createElement(tag);
      e.className = cls;
      return e;
    },
    title = (en, ar) => {
      const s = mk("span", "lt9");
      s.dataset.en = en;
      s.dataset.ar = ar;
      s.textContent = H.lang == "ar" ? ar : en;
      return s;
    };
  const run = mk("div", "pn9 run9"),
    tools = mk("div", "pn9 tl9"),
    hd = mk("button", "hd9"),
    r1 = mk("div", "r1"),
    r2 = mk("div", "r2"),
    grid = mk("div", "gr9"),
    exc = mk("div", "exc9");
  run.dataset.p = tools.dataset.p = "c";
  const h = mk("div", "hd9");
  h.append(title("Run & debug", "التشغيل والتصحيح"));
  run.append(h, r1, r2);
  hd.type = "button";
  hd.append(title("Tools & files", "الأدوات والملفات"), mk("i", "cv9"));
  tools.append(hd, grid);
  const openT = (v) => {
    grid.hidden = !v;
    hd.setAttribute("aria-expanded", v);
  };
  openT(true);
  hd.onclick = () => openT(grid.hidden);
  let back = null;
  const put = (box, ...els) =>
    els.forEach((el) => {
      const m = document.createComment("p9");
      el.before(m);
      back.push([el, m]);
      box.append(el);
    });
  const apply = () => {
    const on = card.dataset.tab != "all" && !H.hasAttribute("data-ed8");
    if (on === !!back) return;
    if (on) {
      back = [];
      const m = document.createComment("p9");
      E.xw.before(m);
      back.push([E.xw, m]);
      ed.after(E.xw);
      let last = E.xw;
      [g("alv"), g("qb")].forEach((x) => {
        if (x && x.parentNode === dc && last.compareDocumentPosition(x) & 4) last = x;
      });
      last.after(run, tools);
      put(r1, E.asr, E.asb);
      put(r2, E.asc, E.asx, E.asg, E.ast);
      grid.append(exc);
      put(exc, E.exb, E.exm);
      put(grid, E.xib, E.asq, E.ass, E.ash, E.asp);
      E.xib.classList.add("t");
      card.classList.add("lay9");
      E.ast.hidden = E.asg.hidden = false;
    } else {
      back.reverse().forEach(([el, m]) => m.replaceWith(el));
      back = null;
      run.remove();
      tools.remove();
      exc.remove();
      E.xib.classList.remove("t");
      card.classList.remove("lay9");
      E.asg.disabled = false;
    }
  };
  new MutationObserver(() =>
    card
      .querySelectorAll(".lt9")
      .forEach((e) => (e.textContent = H.lang == "ar" ? e.dataset.ar : e.dataset.en)),
  ).observe(H, { attributes: true, attributeFilter: ["lang"] });
  new MutationObserver(apply).observe(card, { attributes: true, attributeFilter: ["data-tab"] });
  new MutationObserver(apply).observe(H, { attributes: true, attributeFilter: ["data-ed8"] });
  apply();
})();
window.__lz && window.__lz("asm");

/* syntax colors: a colored copy of the code drawn over the (transparent) textarea text */
(() => {
  const t = document.getElementById("asm");
  if (!t) return;
  const p = document.createElement("pre");
  p.id = "hl";
  p.dir = "ltr";
  p.setAttribute("aria-hidden", "true");
  t.after(p);
  const REG = /^(AX|BX|CX|DX|SI|DI|SP|BP|AL|AH|BL|BH|CL|CH|DL|DH|CS|DS|ES|SS)$/i,
    KW = /^(BYTE|WORD|PTR|OFFSET|DUP|ORG|DB|DW|END|EQU)$/i,
    esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    sp = (c, s) => "<span class=" + c + ">" + esc(s) + "</span>";
  const line = (s) => {
    let op = 0;
    return s.replace(
      /(;.*)|('[^']*'?|"[^"]*"?)|([A-Za-z_.?@][\w.?@]*)(\s*:)?|(\d\w*)|([\s\S])/g,
      (m, c, q, w, col, n, o) => {
        if (c) return sp("hc", c);
        if (q) return sp("hn", q);
        if (n) return sp("hn", n);
        if (o) return esc(o);
        if (col) {
          return sp("hb", w) + col;
        }
        if (REG.test(w)) return sp("hr", w);
        if (KW.test(w)) return sp("hm", w);
        if (/^[A-F][0-9A-F]*H$/i.test(w) && /\d/.test(w)) return sp("hn", w);
        if (!op) {
          op = 1;
          return sp("hm", w);
        }
        return sp("hb", w);
      },
    );
  };
  const pos = () => {
    p.style.left = t.offsetLeft + "px";
    p.style.top = t.offsetTop + "px";
    p.style.width = t.clientWidth + "px";
    p.style.height = t.clientHeight + "px";
    p.scrollTop = t.scrollTop;
    p.scrollLeft = t.scrollLeft;
  };
  /* one <div> per line; only the lines that changed are rebuilt */
  const end = document.createElement("div");
  end.textContent = " ";
  p.append(end);
  let had = [];
  const draw = () => {
    const L = t.value.split("\n"),
      min = Math.min(L.length, had.length);
    let a = 0,
      z = 0;
    while (a < min && L[a] === had[a]) a++;
    while (z < min - a && L[L.length - 1 - z] === had[had.length - 1 - z]) z++;
    const gone = had.length - z - a,
      add = L.slice(a, L.length - z).map((x) => {
        const d = document.createElement("div");
        d.innerHTML = line(x) || "<br>";
        return d;
      });
    for (let i = 0; i < gone; i++) p.children[a].remove();
    p.children[a].before(...add);
    had = L;
    pos();
  };
  const d = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
  Object.defineProperty(t, "value", {
    configurable: true,
    get() {
      return d.get.call(this);
    },
    set(v) {
      d.set.call(this, v);
      draw();
    },
  });
  t.addEventListener("input", draw);
  t.addEventListener("scroll", pos);
  if (window.ResizeObserver) new ResizeObserver(pos).observe(t);
  t.classList.add("hled");
  draw();
})();

/* undo / redo (Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z), also covers Clear and Examples */
(() => {
  const t = document.getElementById("asm"),
    ed = t && t.closest(".ed");
  if (!ed) return;
  const box = document.createElement("div");
  box.id = "ur";
  box.dir = "ltr";
  box.innerHTML =
    "<button type=button id=aun aria-label=Undo title='Undo (Ctrl+Z)'>↶</button><button type=button id=are aria-label=Redo title='Redo (Ctrl+Y)'>↷</button>";
  ed.append(box);
  const U = box.children[0],
    R = box.children[1];
  const d = Object.getOwnPropertyDescriptor(t, "value");
  let h = [{ v: d.get.call(t), s: 0 }],
    i = 0,
    busy = 0,
    last = 0;
  const upd = () => {
    U.disabled = i < 1;
    R.disabled = i >= h.length - 1;
    t.dispatchEvent(new Event("histchange"));
  };
  const rec = (typing) => {
    if (busy) return;
    const v = d.get.call(t);
    if (v === h[i].v) return;
    const now = Date.now(),
      join =
        typing &&
        i > 0 &&
        i == h.length - 1 &&
        now - last < 600 &&
        v.split("\n").length == h[i].v.split("\n").length;
    last = typing ? now : 0;
    if (!join) {
      h.length = i + 1;
      h.push({});
      i++;
      if (h.length > 200) {
        h.shift();
        i--;
      }
    }
    h[i] = { v, s: typing ? t.selectionStart : v.length };
    upd();
  };
  Object.defineProperty(t, "value", {
    configurable: true,
    get() {
      return d.get.call(this);
    },
    set(v) {
      d.set.call(this, v);
      rec(false);
    },
  });
  t.addEventListener("input", (e) => rec(e.isTrusted));
  const go = (n) => {
    if (n < 0 || n >= h.length) return;
    i = n;
    last = 0;
    busy = 1;
    t.value = h[i].v;
    t.dispatchEvent(new Event("input"));
    busy = 0;
    const s = Math.min(h[i].s, h[i].v.length);
    t.setSelectionRange(s, s);
    upd();
  };
  U.onclick = () => go(i - 1);
  R.onclick = () => go(i + 1);
  [U, R].forEach((b) => (b.onpointerdown = (e) => e.preventDefault()));
  t.addEventListener("beforeinput", (e) => {
    if (e.inputType == "historyUndo") {
      e.preventDefault();
      go(i - 1);
    } else if (e.inputType == "historyRedo") {
      e.preventDefault();
      go(i + 1);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || document.documentElement.dataset.view != "asm") return;
    const a = document.activeElement;
    if (a !== t && a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return;
    const u = e.code == "KeyZ" && !e.shiftKey,
      r = e.code == "KeyY" || (e.code == "KeyZ" && e.shiftKey);
    if (u || r) {
      e.preventDefault();
      go(u ? i - 1 : i + 1);
    }
  });
  upd();
})();

/* wide screens: numbered command stages and status bar (buttons forward to the existing ones) */
(() => {
  const g = (i) => document.getElementById(i),
    t = g("asm"),
    card = t && t.closest(".card.asm");
  if (!card) return;
  const dc = card.querySelector(".dc"),
    H = document.documentElement,
    A = () => H.lang == "ar";
  const C = {
      aun: ["M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6", "Undo", "رجوع"],
      are: ["M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6", "Redo", "إعادة"],
      asx: ["M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5", "Clear", "مسح"],
      xib: ["M4 5h7v15H4zM13 5h7v15h-7z", "Instructions", "الأوامر"],
      asr: ["M13 3 5 13h6l-1 8 8-11h-6z", "Assemble & Run", "تجميع وتشغيل"],
      asb: ["M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", "Assemble", "تجميع"],
      ast: ["M6 6h12v12H6z", "Stop", "إيقاف"],
      asq: ["M19 5 9 12l10 7zM5 5v14", "Back", "للخلف"],
      asp: ["M5 5l10 7-10 7zM19 5v14", "Step", "خطوة"],
      asg: ["M4 6l8 6-8 6zM12 6l8 6-8 6z", "Continue", "متابعة"],
      ass: ["M12 4v11M7 11l5 5 5-5M5 20h14", "Save", "حفظ"],
      asc: ["M9 9h11v11H9zM5 15V5h10", "Copy", "نسخ"],
      ash: ["M10 14 20 4M14 4h6v6M18 14v6H4V6h6", "Share", "مشاركة"],
    },
    STAGES = [
      ["Run", "شغّل", ["asr", "asb", "ast"]],
      ["Write", "اكتب", ["asx", "aun", "are", "ex", "xib"]],
      ["Trace", "تتبّع", ["asq", "asp", "asg"]],
      ["Keep", "احفظ", ["ass", "asc", "ash"]],
    ];
  const top = document.createElement("div");
  top.id = "ide";
  const sb = document.createElement("div");
  sb.id = "ides";
  dc.prepend(top);
  dc.append(sb);
  const btn = (k) =>
    "<button type=button data-p=" +
    k +
    " title='" +
    C[k][A() ? 2 : 1] +
    "' aria-label='" +
    C[k][A() ? 2 : 1] +
    "'><svg viewBox='0 0 24 24' aria-hidden=true><path d='" +
    C[k][0] +
    "'/></svg><span>" +
    C[k][A() ? 2 : 1] +
    "</span></button>";
  const sync = () =>
    top.querySelectorAll("[data-p]").forEach((b) => {
      const o = g(b.dataset.p);
      b.disabled = !o || o.disabled;
    });
  const status = () => {
    const a = t.value.slice(0, t.selectionStart).split("\n"),
      p = g("asst");
    sb.innerHTML =
      "<span>Ln " +
      a.length +
      "</span><span>Col " +
      (a[a.length - 1].length + 1) +
      "</span><span>" +
      t.value.split("\n").length +
      (A() ? " سطر" : " lines") +
      "</span><span>" +
      (p ? p.textContent : "") +
      "</span>";
  };
  const render = () => {
    const ex = g("exs");
    top.innerHTML = STAGES.map(
      (s, i) =>
        "<section class=s" +
        (i + 1) +
        "><h4><b>0" +
        (i + 1) +
        "</b>" +
        s[A() ? 1 : 0] +
        "</h4><div>" +
        s[2]
          .map((k) =>
            k == "ex"
              ? ex
                ? "<button type=button data-exm=1><span>" +
                  (A() ? "أمثلة" : "Examples") +
                  " ▾</span></button>"
                : ""
              : btn(k),
          )
          .join("") +
        "</div></section>",
    ).join("");
    sync();
    status();
  };
  top.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    e.stopPropagation();
    const o = g(b.dataset.p);
    o && o.click();
    setTimeout(() => {
      sync();
      status();
    }, 60);
  });
  top.addEventListener("change", (e) => {
    const ex = g("exs");
    if (e.target.tagName == "SELECT" && ex) {
      ex.value = e.target.value;
      ex.dispatchEvent(new Event("change", { bubbles: true }));
      e.target.selectedIndex = 0;
    }
  });
  ["input", "keyup", "click"].forEach((n) => t.addEventListener(n, status));
  const p = g("asst");
  if (p)
    new MutationObserver(() => {
      sync();
      status();
    }).observe(p, { childList: true, subtree: true, characterData: true });
  new MutationObserver(render).observe(H, { attributes: true, attributeFilter: ["lang"] });
  setTimeout(render, 0);
  t.addEventListener("histchange", sync);
})();

/* phones and tablets: one dock of round keycaps, the rest in a bottom sheet (forwards to the existing buttons) */
(() => {
  const g = (i) => document.getElementById(i),
    t = g("asm"),
    card = t && t.closest(".card.asm"),
    xw = g("xw");
  if (!card || !xw) return;
  const H = document.documentElement,
    A = () => H.lang == "ar";
  const P = {
    asr: ["M13 3 5 13h6l-1 8 8-11h-6z", "Assemble & Run", "تجميع وتشغيل"],
    asp: ["M5 5l10 7-10 7zM19 5v14", "Step", "خطوة"],
    ast: ["M7 7h10v10H7z", "Stop", "إيقاف"],
    asq: ["M19 5 9 12l10 7zM5 5v14", "Back", "للخلف"],
    asg: ["M4 6l8 6-8 6zM12 6l8 6-8 6z", "Continue", "متابعة"],
    more: ["M5 12h.01M12 12h.01M19 12h.01", "More", "المزيد"],
  };
  const S = {
    asb: ["Assemble", "تجميع"],
    xib: ["Instructions", "الأوامر"],
    ass: ["Save .asm", "حفظ .asm"],
    asc: ["Copy", "نسخ"],
    ash: ["Share link", "مشاركة"],
    asx: ["Clear", "مسح"],
  };
  const dock = document.createElement("div");
  dock.id = "dock";
  t.closest(".ed").before(dock);
  const dim = document.createElement("div");
  dim.id = "dim";
  dim.hidden = true;
  const sh = document.createElement("div");
  sh.id = "sheet";
  sh.hidden = true;
  sh.setAttribute("role", "dialog");
  document.body.append(dim, sh);
  let trace = 0,
    armed = 0,
    stopped = 0;
  const L = (a) => a[A() ? 1 : 0];
  const paused = () => /Paused|Step|متوقف|خطوة/i.test((g("asst") || {}).textContent || "");
  const draw = () => {
    const tr = trace || paused(),
      keys = tr ? ["asq", "asp", "asg", "ast", "more"] : ["asr", "asp", "ast", "more"];
    const html = keys
      .map((k) => {
        const o = g(k);
        return (
          "<button type=button data-d=" +
          k +
          (o && o.disabled ? " disabled" : "") +
          "><i><svg viewBox='0 0 24 24' aria-hidden=true><path d='" +
          P[k][0] +
          "'/></svg></i><span>" +
          P[k][A() ? 2 : 1] +
          "</span></button>"
        );
      })
      .join("");
    if (dock.dataset.h !== html) {
      dock.dataset.h = html;
      dock.innerHTML = html;
    }
  };
  const close = () => {
    sh.hidden = dim.hidden = true;
    armed = 0;
  };
  const open = () => {
    const ex = g("exs"),
      b = (k) => "<button type=button data-s=" + k + ">" + L(S[k]) + "</button>";
    sh.dir = A() ? "rtl" : "ltr";
    sh.innerHTML =
      b("asb") +
      (ex ? "<button type=button data-exm=1>" + (A() ? "أمثلة" : "Examples") + " ▾</button>" : "") +
      b("xib") +
      b("ass") +
      b("asc") +
      b("ash") +
      b("asx");
    sh.hidden = dim.hidden = false;
  };
  dock.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    const k = b.dataset.d;
    if (k == "more") return open();
    if (k == "asp") trace = 1;
    if (k == "asr" || k == "ast") trace = 0;
    stopped = k == "ast" ? 1 : 0;
    const o = g(k);
    o && o.click();
    setTimeout(draw, 80);
  });
  sh.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-s]");
    if (!b) return;
    const k = b.dataset.s,
      o = g(k);
    if (!o) return;
    if (k == "asx") {
      if (!armed && t.value) {
        armed = 1;
        b.classList.add("arm");
        b.textContent = A() ? "اضغط مرة أخرى للتأكيد" : "Tap again to confirm";
        return;
      }
      t.value = "";
      t.dispatchEvent(new Event("input"));
      close();
      return;
    }
    o.click();
    close();
  });
  sh.addEventListener("change", (e) => {
    const ex = g("exs");
    if (ex && e.target.tagName == "SELECT") {
      ex.value = e.target.value;
      ex.dispatchEvent(new Event("change", { bubbles: true }));
      trace = 0;
      close();
      draw();
    }
  });
  dim.onclick = close;
  document.addEventListener("keydown", (e) => {
    if (e.key == "Escape") close();
  });
  t.addEventListener("input", () => {
    trace = 0;
    draw();
  });
  const xb = g("xb");
  if (xb)
    new MutationObserver(() => {
      if (!stopped && xb.querySelector(".xc") && xb.querySelector(".xp")) {
        trace = 1;
        draw();
      }
    }).observe(xb, { childList: true });
  t.addEventListener("histchange", draw);
  const st = g("asst");
  if (st) new MutationObserver(draw).observe(st, { childList: true, subtree: true, characterData: true });
  new MutationObserver(draw).observe(H, { attributes: true, attributeFilter: ["lang"] });
  setTimeout(draw, 0);
})();

/* animated examples menu: same 2 levels as the desktop list (type, then example) */
(() => {
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    m = document.createElement("div");
  m.id = "exl9";
  m.hidden = true;
  m.setAttribute("role", "menu");
  document.body.append(m);
  let lvl = -1;
  const close = () => {
    m.hidden = true;
  };
  const build = () => {
    const { EX, EXA } = window.asmEX,
      a = H.lang == "ar",
      T = (e, r) => (a ? r : e),
      nm = (i) => (a && EXA[i] ? EXA[i][0] : EX[i][0]);
    const C = (window.tkeCats || []).map((x) => ({ n: x[0], ix: x[1].filter((i) => EX[i]), ic: x[2] }));
    const rest = EX.map((_, i) => i).filter((i) => !C.some((c) => c.ix.includes(i)));
    if (rest.length) C.push({ n: ["More", "أخرى"], ix: rest, ic: "•" });
    const c = C[lvl];
    if (!c) {
      lvl = -1;
      m.innerHTML =
        "<div class=cg>" +
        T("Choose a type", "اختر النوع") +
        "</div>" +
        C.map(
          (c, k) =>
            "<button type=button class='it ct' role=menuitem data-c=" +
            k +
            "><span class='ic" +
            (c.ic == "◈" ? " p6" : "") +
            "' aria-hidden=true>" +
            c.ic +
            "</span><span class=tx><b>" +
            c.n[a ? 1 : 0] +
            "</b><small>" +
            c.ix.length +
            " " +
            T("examples", "أمثلة") +
            "</small></span><span class=go aria-hidden=true>›</span></button>",
        ).join("");
    } else
      m.innerHTML =
        "<button type=button class='it bk' role=menuitem><span class=go aria-hidden=true>‹</span><span class=tx><b>" +
        c.n[a ? 1 : 0] +
        "</b></span></button>" +
        c.ix
          .map((i) => "<button type=button class=it role=menuitem data-i=" + i + ">" + nm(i) + "</button>")
          .join("");
    m.scrollTop = 0;
  };
  document.addEventListener(
    "click",
    (e) => {
      const x = e.target.closest && e.target.closest("[data-exm]");
      if (x) {
        e.stopPropagation();
        if (!m.hidden) return close();
        if (!window.asmEX || !g("exs")) return;
        const r = x.getBoundingClientRect(),
          wide = matchMedia("(min-width:1000px) and (orientation:landscape)").matches;
        const dim = g("dim");
        if (dim && !dim.hidden) dim.click();
        m.style.cssText = wide
          ? "top:" + (r.bottom + 6) + "px;left:" + Math.max(8, Math.min(r.left, innerWidth - 328)) + "px"
          : "";
        m.classList.toggle("wide", wide);
        lvl = -1;
        build();
        m.hidden = false;
        return;
      }
      if (m.hidden) return;
      if (!m.contains(e.target)) return close();
      const b = e.target.closest(".it");
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.c !== undefined) {
        lvl = +b.dataset.c;
        build();
      } else if (b.classList.contains("bk")) {
        lvl = -1;
        build();
      } else {
        const ex = g("exs");
        ex.value = b.dataset.i;
        ex.dispatchEvent(new Event("change", { bubbles: true }));
        close();
      }
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (e.key == "Escape") close();
  });
  addEventListener("resize", close);
  addEventListener("scroll", () => {
    if (m.classList.contains("wide")) close();
  });
})(); /* Wide layout: machine code column + machine state column (output, registers, matrix) */
(() => {
  function start() {
    const card = document.querySelector(".card.asm"),
      dc = card && card.querySelector(":scope>.dc"),
      ltw = document.getElementById("ltw"),
      regs = document.getElementById("regs");
    if (!dc || !ltw || !regs) return false;
    const lab = ltw.querySelector(".lh label"),
      th = ltw.querySelector("thead th"),
      G = [
        ["pHex", [ltw]],
        ["pOut", [dc.querySelector(":scope>.lw"), regs.closest(".card")]],
      ],
      lw = G[1][1][0],
      mx = dc.querySelector(":scope>.mx"),
      mark = document.createComment("");
    const P = G.map(([id]) => Object.assign(document.createElement("div"), { id, className: "pnl" })),
      home = new Map();
    let was = false;
    /* hiding Output must not hide the registers: give them back to the side column */
    function place() {
      if (!was) return;
      const rc = regs.closest(".card"),
        away = card.dataset.hide === "o" || document.documentElement.dataset.view !== "asm";
      if (away && rc.parentNode === P[1]) home.get(rc).after(rc);
      else if (!away && rc.parentNode !== P[1]) {
        P[1].append(rc);
        rc.open = true;
      }
    }
    function sync() {
      const on = card.dataset.tab === "all";
      if (on === was) return place();
      was = on;
      G.forEach(([, nodes], i) => {
        if (on) {
          dc.append(P[i]);
          nodes.forEach((n) => {
            const c = document.createComment("");
            n.before(c);
            home.set(n, c);
            P[i].append(n);
          });
        } else {
          nodes.forEach((n) => home.get(n).replaceWith(n));
          P[i].remove();
        }
      });
      if (on) {
        mx.before(mark);
        lw.append(mx);
      } else mark.replaceWith(mx);
      if (on) {
        regs.closest(".card").open = true;
        th.replaceChildren(lab);
      } else {
        ltw.querySelector(".lh").prepend(lab);
        th.textContent = "ADDR";
      }
      place();
    }
    new MutationObserver(sync).observe(card, {
      attributes: true,
      attributeFilter: ["data-tab", "data-hide"],
    });
    new MutationObserver(place).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-view"],
    });
    sync();
    return true;
  }
  start();
})();
/* Wide screens: the Assembly title joins the top bar */
(() => {
  function init() {
    const H = document.documentElement,
      tb = document.getElementById("tb"),
      sum = document.querySelector(".card.asm>summary"),
      st = document.getElementById("asst"),
      W = matchMedia("(min-width:1000px)");
    if (!tb || !sum || !st) return false;
    const head = document.createElement("div");
    head.id = "ahd";
    head.innerHTML =
      '<i aria-hidden="true">&lt;/&gt;</i><span><b role="heading" aria-level="1"></b><small dir="ltr">Intel 8086</small></span><em aria-hidden="true"></em>';
    const copy = () => {
      const e = head.querySelector("em");
      e.textContent = st.textContent;
      e.dataset.st = st.dataset.st || "";
    };
    new MutationObserver(copy).observe(st, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
    });
    copy();
    function sync() {
      const on = H.dataset.view === "asm" && W.matches;
      head.querySelector("b").textContent = sum.getAttribute(H.lang === "ar" ? "data-ar" : "data-en");
      if (on === tb.classList.contains("merged")) return;
      tb.classList.toggle("merged", on);
      H.toggleAttribute("data-merged", on);
      if (on) {
        tb.prepend(head);
      } else head.remove();
      requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    }
    new MutationObserver(sync).observe(H, { attributes: true, attributeFilter: ["data-view", "lang"] });
    W.addEventListener("change", sync);
    sync();
    return true;
  }
  if (!init()) {
    const o = new MutationObserver(() => {
      if (init()) o.disconnect();
    });
    o.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
