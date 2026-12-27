/* TKE 8086 - core: monitor, keypad, memory, home, shared UI */
/* edu stubs: real versions come with edu.js */ function tmLb() {}
function tmX() {}
function tmEnd() {}
/* weak-device detector: adds class "lite" to <html> when frames are consistently slow */
(function () {
  var H = document.documentElement,
    K = "tke-lite6",
    Q = location.search;
  function put(v) {
    try {
      localStorage.setItem(K, v ? String(Date.now()) : "0");
    } catch (e) {}
  }
  function on(s) {
    H.classList.add("lite");
    if (s) put(1);
  }
  if (/[?&]lite=1(&|$)/.test(Q)) {
    on(1);
    return;
  }
  if (/[?&]lite=0(&|$)/.test(Q)) {
    put(0);
    return;
  }
  try {
    var v = localStorage.getItem(K);
    if (v === "0") return;
    if (v && Date.now() - +v < 6048e5) {
      on(0);
      return;
    }
  } catch (e) {}
  if ((navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) {
    on(1);
    return;
  }
  var d = [],
    last = 0,
    w0 = 0,
    bad = 0,
    t00 = 0;
  function f(t) {
    if (H.classList.contains("lite")) return;
    if (!t00) t00 = t;
    if (last) {
      var x = t - last;
      if (x < 250) d.push(x);
      else {
        d = [];
        w0 = 0;
      }
    }
    last = t;
    if (!w0) w0 = t;
    if (t - w0 >= 1200) {
      if (d.length >= 4) {
        d.sort(function (a, b) {
          return a - b;
        });
        if (d[d.length >> 1] > 34) {
          if (++bad >= 2) {
            on(1);
            return;
          }
        } else bad = 0;
      }
      d = [];
      w0 = t;
    }
    if (t - t00 < 6e4) requestAnimationFrame(f);
  }
  addEventListener("load", function () {
    setTimeout(function () {
      requestAnimationFrame(f);
    }, 2500);
  });
})();
document.getElementById("tke-splash").onclick = function () {
  this.style.display = "none";
};
const $ = (i) => document.getElementById(i),
  hx = (n, l) => (n >>> 0).toString(16).toUpperCase().padStart(l, "0");
const M = new Uint8Array(1 << 20),
  r = new Uint16Array(8),
  s = new Uint16Array(4);
let ip = 8192,
  F = 2,
  ov,
  rp,
  md,
  rg,
  rm,
  ea,
  sg,
  op,
  q,
  led = 0,
  run = 0,
  ex = "",
  vw = 0,
  st = "i",
  cmd = "",
  buf = "",
  adr = 8192,
  ri = 0,
  lm = -1,
  lf = 0,
  wc = 0,
  wk = [],
  note = "";
const wr = (a) => {
  a = (a & 1048575) >> 4;
  const j = wk.indexOf(a);
  if (j >= 0) wk.splice(j, 1);
  wk.push(a);
  wk.length > 256 && wk.shift();
};
const io = new Uint8Array(65536);
let bp = -1,
  bpk = 0,
  wi = 0,
  wv = [],
  tm = "",
  pt = 0,
  ci = 0,
  mm = 0,
  pq = 0;
const rdp = (p) => {
    p &= 65535;
    return p == 0 || p == 128 ? led : io[p];
  },
  wrp = (p, v) => {
    p &= 65535;
    v &= 255;
    io[p] = v;
    if (p == 0 || p == 128) led = v;
  };
const pin = (p, w) => (w ? rdp(p) | (rdp(p + 1) << 8) : rdp(p)),
  pout = (p, w) => {
    wrp(p, r[0]);
    if (w) wrp(p + 1, r[0] >> 8);
  };
const A = (g, o) => (g * 16 + (o & 65535)) & 1048575;
const rb = (a) => M[a],
  rw = (a) => M[a] | (M[(a + 1) & 1048575] << 8);
const _wF = new Uint8Array(262144),
  _wQ = new Uint32Array(262144);
let _wn = 0,
  _fs = 1;
const wb = (a, x) => {
    if (a < 262144) {
      M[a] = x;
      const k = a >>> 0;
      if (k < 262144 && !_wF[k]) {
        _wF[k] = 1;
        _wQ[_wn++] = k;
      }
    }
  },
  ww = (a, x) => {
    wb(a, x);
    wb((a + 1) & 1048575, x >> 8);
  };
const f8 = () => {
    const x = M[A(s[1], ip)];
    ip = (ip + 1) & 65535;
    return x;
  },
  f16 = () => f8() | (f8() << 8);
const gb = (i) => (i < 4 ? r[i] & 255 : r[i - 4] >> 8);
const sb = (i, x) => {
  i < 4 ? (r[i] = (r[i] & 65280) | (x & 255)) : (r[i - 4] = (r[i - 4] & 255) | ((x & 255) << 8));
};
const sx = (x, w) => (w ? (x << 16) >> 16 : (x << 24) >> 24);
const pf = (x) => {
  x &= 255;
  x ^= x >> 4;
  x ^= x >> 2;
  x ^= x >> 1;
  return x & 1 ? 0 : 4;
};
const push = (x) => {
    r[4] -= 2;
    ww(A(s[2], r[4]), x);
  },
  pop = () => {
    const x = rw(A(s[2], r[4]));
    r[4] += 2;
    return x;
  };
const gE = (w) => (ea < 0 ? (w ? r[rm] : gb(rm)) : (w ? rw : rb)(A(sg, ea)));
const pE = (w, x) => (ea < 0 ? (w ? (r[rm] = x) : sb(rm, x)) : (w ? ww : wb)(A(sg, ea), x));
const gR = (w) => (w ? r[rg] : gb(rg)),
  pR = (w, x) => (w ? (r[rg] = x) : sb(rg, x));
/* why the program stopped, for the sound: "ok" finished, "err" error, "pause" breakpoint, "" stopped by the user */
let endBy = "";
const stop = (m, e) => {
  run = 0;
  endBy = /^Program finished/.test(m) ? "ok" : "err";
  ex = e || "HALt";
  note = m;
  pq = 1;
};
const bad = () =>
  stop("Unsupported opcode " + hx(op, 2) + "\nat CS:IP = " + hx(s[1], 4) + ":" + hx(q, 4), "Err ");
const cc = (c) => {
  const C = F & 1,
    P = F & 4,
    Z = F & 64,
    S = F & 128,
    O = F & 2048;
  return [
    O,
    !O,
    C,
    !C,
    Z,
    !Z,
    C || Z,
    !(C || Z),
    S,
    !S,
    P,
    !P,
    !S != !O,
    !S == !O,
    Z || !S != !O,
    !Z && !S == !O,
  ][c];
};
function mr() {
  const m = f8();
  md = m >> 6;
  rg = (m >> 3) & 7;
  rm = m & 7;
  ea = -1;
  if (md == 3) return;
  let b = [r[3] + r[6], r[3] + r[7], r[5] + r[6], r[5] + r[7], r[6], r[7], r[5], r[3]][rm],
    g = rm == 2 || rm == 3 || rm == 6 ? 2 : 3;
  if (md == 0 && rm == 6) {
    b = f16();
    g = 3;
  } else if (md == 1) b += sx(f8(), 0);
  else if (md == 2) b += f16();
  ea = b & 65535;
  sg = ov < 0 ? s[g] : s[ov];
}
function alu(o, a, b, w) {
  const m = w ? 65535 : 255,
    h = w ? 32768 : 128,
    c = o == 2 || o == 3 ? F & 1 : 0;
  let x,
    f = 0;
  if (o == 0 || o == 2) {
    x = a + b + c;
    f = (x > m) | ((a ^ b ^ x) & 16) | (~(a ^ b) & (a ^ x) & h ? 2048 : 0);
  } else if (o == 3 || o == 5 || o == 7) {
    x = a - b - c;
    f = (x < 0) | ((a ^ b ^ x) & 16) | ((a ^ b) & (a ^ x) & h ? 2048 : 0);
  } else x = o == 1 ? a | b : o == 4 ? a & b : a ^ b;
  x &= m;
  F = (F & ~2261) | f | (x ? 0 : 64) | (x & h ? 128 : 0) | pf(x);
  return x;
}
function sh(o, x, n, w) {
  const m = w ? 65535 : 255,
    h = w ? 32768 : 128;
  let c;
  if (!n) return x; /* a count of 0 changes nothing, flags included */
  for (; n > 0; n--) {
    c = F & 1;
    switch (o) {
      case 0:
        x = ((x << 1) | (x & h ? 1 : 0)) & m;
        F = (F & ~1) | (x & 1);
        break;
      case 1:
        F = (F & ~1) | (x & 1);
        x = (x >> 1) | (x & 1 ? h : 0);
        break;
      case 2:
        F = (F & ~1) | (x & h ? 1 : 0);
        x = ((x << 1) | c) & m;
        break;
      case 3:
        F = (F & ~1) | (x & 1);
        x = (x >> 1) | (c ? h : 0);
        break;
      case 5:
        F = (F & ~1) | (x & 1);
        x >>= 1;
        break;
      case 7:
        F = (F & ~1) | (x & 1);
        x = (x >> 1) | (x & h);
        break;
      default:
        F = (F & ~1) | (x & h ? 1 : 0);
        x = (x << 1) & m;
    }
  }
  /* OF = the sign changed. To the left: top bit of the result differs from CF; to the right: its two top bits differ */
  c = o == 1 || o == 3 || o == 5 || o == 7 ? x ^ (x << 1) : F & 1 ? x ^ h : x;
  F = (F & ~2048) | (c & h ? 2048 : 0);
  if (o > 3) F = (F & ~196) | (x ? 0 : 64) | (x & h ? 128 : 0) | pf(x);
  return x;
}
function g3(w) {
  mr();
  const o = rg,
    m = w ? 65535 : 255,
    v = gE(w);
  if (o < 2) alu(4, v, w ? f16() : f8(), w);
  else if (o == 2) pE(w, ~v & m);
  else if (o == 3) pE(w, alu(5, 0, v, w));
  else if (o < 6) {
    const S = o == 5,
      a = w ? r[0] : r[0] & 255,
      x = S ? sx(a, w) * sx(v, w) : a * v,
      c = S ? x != sx(x & m, w) : x > m;
    w ? ((r[0] = x), (r[2] = x >> 16)) : (r[0] = x);
    F = (F & ~2049) | (c ? 2049 : 0);
  } else {
    const d = w ? ((r[2] << 16) | r[0]) >>> 0 : r[0];
    let y, e;
    if (o == 6) {
      if (!v) return int(0);
      y = Math.floor(d / v);
      e = d % v;
      if (y > m) return int(0);
    } else {
      const sd = w ? (r[2] << 16) | r[0] | 0 : (r[0] << 16) >> 16,
        sv = sx(v, w);
      if (!sv) return int(0);
      y = Math.trunc(sd / sv);
      e = sd % sv;
      if (y > m >> 1 || y < -(m >> 1) - 1) return int(0);
    }
    w ? ((r[0] = y), (r[2] = e)) : (r[0] = (y & 255) | ((e & 255) << 8));
  }
}
function str(o) {
  const w = o & 1,
    k = o & 254,
    d = (F & 1024 ? -1 : 1) * (w ? 2 : 1),
    R = w ? rw : rb,
    W = w ? ww : wb;
  const one = () => {
    const sa = A(ov < 0 ? s[3] : s[ov], r[6]),
      da = A(s[0], r[7]);
    if (k == 164) {
      W(da, R(sa));
      r[6] += d;
      r[7] += d;
    } else if (k == 166) {
      alu(7, R(sa), R(da), w);
      r[6] += d;
      r[7] += d;
    } else if (k == 170) {
      W(da, w ? r[0] : r[0] & 255);
      r[7] += d;
    } else if (k == 172) {
      w ? (r[0] = R(sa)) : sb(0, R(sa));
      r[6] += d;
    } else {
      alu(7, w ? r[0] : r[0] & 255, R(da), w);
      r[7] += d;
    }
  };
  if (!rp) return one();
  while (r[1]) {
    one();
    r[1]--;
    if ((k == 166 || k == 174) && (rp == 243) != !!(F & 64)) break;
  }
}
function ins(o) {
  const w = o & 1,
    d = (F & 1024 ? -1 : 1) * (w ? 2 : 1),
    R = w ? rw : rb,
    W = w ? ww : wb;
  const one = () => {
    if (o > 109) {
      const v = R(A(ov < 0 ? s[3] : s[ov], r[6]));
      wrp(r[2], v);
      if (w) wrp(r[2] + 1, v >> 8);
      r[6] += d;
    } else {
      W(A(s[0], r[7]), pin(r[2], w));
      r[7] += d;
    }
  };
  if (!rp) return one();
  while (r[1]) {
    one();
    r[1]--;
  }
}
function int(n) {
  const vi = rw(n * 4),
    vc = rw(n * 4 + 2);
  if (!vi && !vc) {
    if (n == 3) {
      run = 0;
      endBy = "ok";
      st = "i";
      cmd = "";
      buf = "";
      ex = " CC ";
      pq = 1;
      note = "Program finished (CC)\nREG: view the registers\nGO: run it again";
      return;
    }
    return stop("INT " + hx(n, 2) + "h has no handler\nProgram stopped. Hook one: F3");
  }
  push(F);
  push(s[1]);
  push(ip);
  F &= ~768;
  ip = vi;
  s[1] = vc;
}
/* Running one instruction goes through step(). Other parts never replace step(), they add hooks:
     stepBefore: called first; returning true cancels the instruction (editor breakpoints)
     stepAfter:  called after the instruction, last added first
   In the same way resetBefore is called at the start of reset(). */
const stepBefore = [],
  stepAfter = [],
  resetBefore = [];
function step() {
  for (let i = 0; i < stepBefore.length; i++) if (stepBefore[i]()) return;
  cpuStep();
  for (let i = stepAfter.length - 1; i >= 0; i--) stepAfter[i]();
}
function cpuStep() {
  if (run) {
    if (bpk) bpk = 0;
    else if (bp >= 0 && A(s[1], ip) == bp) {
      run = 0;
      endBy = "pause";
      ex = hx(ip, 4) + "BrEA";
      pq = 1;
      note = "Stopped at breakpoint " + hx(bp, 4) + "\nST: step | GO: continue\nF1: change the breakpoint";
      return;
    }
  }
  ov = -1;
  rp = 0;
  let w, a, b, t, o, x;
  q = ip;
  for (let n = 0; ; n++) {
    /* a segment full of prefix bytes (F3 F3 F3 ...) would never end */
    if (n > 15) return stop("Too many prefix bytes\nat CS:IP = " + hx(s[1], 4) + ":" + hx(q, 4), "Err ");
    op = f8();
    if (op == 38) ov = 0;
    else if (op == 46) ov = 1;
    else if (op == 54) ov = 2;
    else if (op == 62) ov = 3;
    else if (op >> 1 == 121) rp = op;
    else if (op != 240) break;
  }
  w = op & 1;
  if (op < 64 && (op & 7) < 6) {
    o = op >> 3;
    t = op & 7;
    if (t < 4) {
      mr();
      if (t < 2) {
        a = gE(w);
        b = gR(w);
      } else {
        a = gR(w);
        b = gE(w);
      }
      x = alu(o, a, b, w);
      if (o < 7) t < 2 ? pE(w, x) : pR(w, x);
    } else {
      x = alu(o, w ? r[0] : r[0] & 255, w ? f16() : f8(), w);
      if (o < 7) w ? (r[0] = x) : sb(0, x);
    }
  } else if (op < 64 && (op & 7) > 5 && !(op & 32))
    op & 1 ? (s[(op >> 3) & 3] = pop()) : push(s[(op >> 3) & 3]);
  else if (op == 39 || op == 47) {
    const d = op == 47 ? -1 : 1,
      ol = r[0] & 255,
      oc = F & 1;
    let l = ol,
      c = 0;
    if ((l & 15) > 9 || F & 16) {
      l += 6 * d;
      c = oc || l > 255 || l < 0;
      F |= 16;
    } else F &= ~16;
    if (ol > 153 || oc) {
      l += 96 * d;
      c = 1;
    }
    l &= 255;
    sb(0, l);
    F = (F & ~197) | (c ? 1 : 0) | (l ? 0 : 64) | (l & 128) | pf(l);
  } else if (op == 55 || op == 63) {
    const d = op == 63 ? -1 : 1;
    let l = r[0] & 255,
      h = r[0] >> 8,
      c = 0;
    if ((l & 15) > 9 || F & 16) {
      l += 6 * d;
      h += d;
      c = 1;
    }
    r[0] = ((h & 255) << 8) | (l & 15);
    F = (F & ~17) | (c ? 17 : 0);
  } else if (op > 63 && op < 80) {
    t = F & 1;
    r[op & 7] = alu(op < 72 ? 0 : 5, r[op & 7], 1, 1);
    F = (F & ~1) | t;
  } else if (op > 79 && op < 96) op < 88 ? push(r[op & 7]) : (r[op & 7] = pop());
  else if (op > 107 && op < 112) ins(op);
  else if (op > 111 && op < 128) {
    b = f8();
    if (cc(op & 15)) ip = (ip + sx(b, 0)) & 65535;
  } else if (op > 127 && op < 132) {
    mr();
    a = gE(w);
    b = op == 129 ? f16() : op == 131 ? sx(f8(), 0) & 65535 : f8();
    x = alu(rg, a, b, w);
    if (rg < 7) pE(w, x);
  } else if (op == 132 || op == 133) {
    mr();
    alu(4, gE(w), gR(w), w);
  } else if (op == 134 || op == 135) {
    mr();
    a = gE(w);
    pE(w, gR(w));
    pR(w, a);
  } else if (op == 136 || op == 137) {
    mr();
    pE(w, gR(w));
  } else if (op == 138 || op == 139) {
    mr();
    pR(w, gE(w));
  } else if (op == 140) {
    mr();
    pE(1, s[rg & 3]);
  } else if (op == 141) {
    mr();
    r[rg] = ea;
  } else if (op == 142) {
    mr();
    s[rg & 3] = gE(1);
  } else if (op == 143) {
    mr();
    pE(1, pop());
  } else if (op == 144);
  else if (op > 144 && op < 152) {
    a = r[0];
    r[0] = r[op & 7];
    r[op & 7] = a;
  } else if (op == 152) r[0] = (r[0] << 24) >> 24;
  else if (op == 153) r[2] = r[0] & 32768 ? 65535 : 0;
  else if (op == 156) push(F | 2);
  else if (op == 157) F = (pop() & 4095) | 2;
  else if (op == 158) F = (F & ~213) | ((r[0] >> 8) & 213);
  else if (op == 159) r[0] = (r[0] & 255) | (((F & 213) | 2) << 8);
  else if (op > 159 && op < 164) {
    a = A(ov < 0 ? s[3] : s[ov], f16());
    op < 162 ? (w ? (r[0] = rw(a)) : sb(0, rb(a))) : w ? ww(a, r[0]) : wb(a, r[0]);
  } else if (op == 168 || op == 169) alu(4, w ? r[0] : r[0] & 255, w ? f16() : f8(), w);
  else if (op > 163 && op < 176) str(op);
  else if (op > 175 && op < 184) sb(op & 7, f8());
  else if (op > 183 && op < 192) r[op & 7] = f16();
  else if (op == 194 || op == 195) {
    b = op == 194 ? f16() : 0;
    ip = pop();
    r[4] += b;
  } else if (op == 202 || op == 203) {
    b = op == 202 ? f16() : 0;
    ip = pop();
    s[1] = pop();
    r[4] += b;
  } else if (op == 198 || op == 199) {
    mr();
    pE(w, w ? f16() : f8());
  } else if (op == 196 || op == 197) {
    mr();
    r[rg] = rw(A(sg, ea));
    s[op & 1 ? 3 : 0] = rw(A(sg, ea + 2));
  } else if (op == 206) {
    if (F & 2048) int(4);
  } else if (op == 212 || op == 213) {
    b = f8();
    if (op == 212) {
      if (!b) return int(0);
      x = r[0] & 255;
      r[0] = (((x / b) | 0) << 8) | (x % b);
    } else r[0] = ((r[0] >> 8) * b + r[0]) & 255;
    x = r[0] & 255;
    F = (F & ~196) | (x ? 0 : 64) | (x & 128) | pf(x);
  } else if (op == 154) {
    b = f16();
    x = f16();
    push(s[1]);
    push(ip);
    ip = b;
    s[1] = x;
  } else if (op == 204) int(3);
  else if (op == 205) int(f8());
  else if (op == 207) {
    ip = pop();
    s[1] = pop();
    F = (pop() & 4095) | 2;
  } else if (op > 207 && op < 212) {
    mr();
    b = op & 2 ? r[1] & 255 : 1;
    const f0 = F,
      v0 = gE(w),
      y = sh(rg, v0, b, w);
    pE(w, y);
    if (self.bitFlow && bitFlow.on)
      try {
        bitFlow.rec(rg, b, w, v0, f0, y, F, rm, ea < 0 ? -1 : A(sg, ea));
      } catch (e) {}
  } else if (op == 215) sb(0, rb(A(ov < 0 ? s[3] : s[ov], r[3] + (r[0] & 255))));
  else if (op > 223 && op < 228) {
    b = sx(f8(), 0);
    if (op == 227 ? !r[1] : (r[1]--, op == 226 ? r[1] : op == 225 ? r[1] && F & 64 : r[1] && !(F & 64)))
      ip = (ip + b) & 65535;
  } else if (op >> 1 == 114) {
    x = pin(f8(), w);
    w ? (r[0] = x) : sb(0, x);
  } else if (op >> 1 == 115) pout(f8(), w);
  else if (op >> 1 == 118) {
    x = pin(r[2], w);
    w ? (r[0] = x) : sb(0, x);
  } else if (op >> 1 == 119) pout(r[2], w);
  else if (op == 232) {
    b = f16();
    push(ip);
    ip = (ip + b) & 65535;
  } else if (op == 233) {
    b = f16();
    ip = (ip + b) & 65535;
  } else if (op == 234) {
    b = f16();
    x = f16();
    ip = b;
    s[1] = x;
  } else if (op == 235) {
    b = sx(f8(), 0);
    ip = (ip + b) & 65535;
  } else if (op == 244) stop("Program finished (HLT)\nREG: view the registers\nGO: run it again");
  else if (op == 245) F ^= 1;
  else if (op == 248) F &= ~1;
  else if (op == 249) F |= 1;
  else if (op == 250) F &= ~512;
  else if (op == 251) F |= 512;
  else if (op == 252) F &= ~1024;
  else if (op == 253) F |= 1024;
  else if (op == 246 || op == 247) g3(w);
  else if (op == 254 || op == 255) {
    mr();
    if (rg < 2) {
      t = F & 1;
      pE(w, alu(rg ? 5 : 0, gE(w), 1, w));
      F = (F & ~1) | t;
    } else if (w && rg == 2) {
      a = gE(1);
      push(ip);
      ip = a;
    } else if (w && rg == 4) ip = gE(1);
    else if (w && (rg == 3 || rg == 5) && ea >= 0) {
      a = rw(A(sg, ea));
      x = rw(A(sg, ea + 2));
      if (rg == 3) {
        push(s[1]);
        push(ip);
      }
      ip = a;
      s[1] = x;
    } else if (w && rg == 6) push(gE(1));
    else bad();
  } else bad();
}
/* ---- monitor / keypad ---- */ const CM = [
  "EB",
  "ER",
  "GO",
  "ST",
  "IB",
  "OB",
  "MV",
  "EW",
  "IW",
  "OW",
  "",
  "",
  "BC",
  "LS",
  "VR",
  "PRG",
];
const RN = ["AX", "BX", "CX", "DX", "SP", "BP", "SI", "DI", "CS", "DS", "SS", "ES", "IP", "FL"],
  MAP = [0, 3, 1, 2, 4, 5, 6, 7],
  SM = [1, 3, 2, 0];
const G = {
  0: 63,
  1: 6,
  2: 91,
  3: 79,
  4: 102,
  5: 109,
  6: 125,
  7: 7,
  8: 127,
  9: 111,
  A: 119,
  B: 124,
  C: 57,
  D: 94,
  E: 121,
  F: 113,
  "-": 64,
  S: 109,
  I: 6,
  r: 80,
  o: 92,
  H: 118,
  P: 115,
  n: 84,
  t: 120,
  L: 56,
  U: 62,
  u: 28,
};
const RD = ["A", "B", "C", "D", "SP", "BP", "SI", "DI", "CS", "DS", "SS", "ES", "IP", "FL"];
const rget = (i) => (i < 8 ? r[MAP[i]] : i < 12 ? s[SM[i - 8]] : i == 12 ? ip : F);
const rset = (i, x) => {
  x &= 65535;
  if (i < 8) r[MAP[i]] = x;
  else if (i < 12) s[SM[i - 8]] = x;
  else if (i == 12) ip = x;
  else F = x;
};
const dsp = $("dsp");
dsp.innerHTML = (
  '<svg viewBox="-1 -1 16 22">' +
  [
    [2, 0, 8, 2],
    [10, 2, 2, 7],
    [10, 11, 2, 7],
    [2, 18, 8, 2],
    [0, 11, 2, 7],
    [0, 2, 2, 7],
    [2, 9, 8, 2],
  ]
    .map((e) => `<rect x=${e[0]} y=${e[1]} width=${e[2]} height=${e[3]} rx=1 />`)
    .join("") +
  "<circle cx=13.7 cy=19 r=1.3 /></svg>"
).repeat(8);
$("led").innerHTML = "<i></i>".repeat(8);
function show(a, d, dp) {
  const t = a + d;
  dsp.querySelectorAll("svg").forEach((e, i) => {
    e.querySelectorAll("rect").forEach((p, j) => p.classList.toggle("on", (((G[t[i]] || 0) >> j) & 1) == 1));
    e.querySelector("circle").classList.toggle("on", !!dp && i == 3);
  });
}
const MK = "EB/EW edit | GO run | ST step",
  MON = "Monitor Ready\nEB/EW: edit memory | GO: run\nST: step | REG: registers";
const MON0 = "Monitor Ready\nEB/EW: edit memory | ST: step\nTo run: TTY, then GO";
const uiPre = [],
  uiPost = [];
function ui() {
  for (let i = 0; i < uiPre.length; i++) uiPre[i]();
  uiBase();
  for (let i = 0; i < uiPost.length; i++) uiPost[i]();
}
const FLS = [
  ["OF", 2048],
  ["DF", 1024],
  ["IF", 512],
  ["TF", 256],
  ["SF", 128],
  ["ZF", 64],
  ["AF", 16],
  ["PF", 4],
  ["CF", 1],
];
let rgE = null,
  rgV = [],
  flE = null,
  flV = [],
  brkP = null,
  brkE = null,
  brkV = "";
function uiRegs() {
  const R = $("regs"),
    L = $("fl");
  if (!rgE) {
    R.innerHTML = RN.map((e) => "<div>" + e + " <b></b></div>").join("");
    rgE = [...R.children].map((d) => d.lastChild);
    rgV = [];
  }
  if (!flE) {
    L.innerHTML = FLS.map((e) => "<span>" + e[0] + "</span>").join("");
    flE = [...L.children];
    flV = [];
  }
  for (let i = 0; i < RN.length; i++) {
    const v = hx(rget(i), 4);
    if (rgV[i] !== v) {
      rgE[i].textContent = v;
      rgV[i] = v;
    }
  }
  if (bp >= 0) {
    if (!brkP) {
      brkP = document.createElement("div");
      brkP.innerHTML = "BRK <b></b>";
      brkE = brkP.lastChild;
      brkV = "";
      R.appendChild(brkP);
    }
    const v = hx(bp, 4);
    if (brkV !== v) {
      brkE.textContent = v;
      brkV = v;
    }
  } else if (brkP) {
    brkP.remove();
    brkP = brkE = null;
    brkV = "";
  }
  for (let i = 0; i < FLS.length; i++) {
    const on = !!(F & FLS[i][1]);
    if (flV[i] !== on) {
      flE[i].className = on ? "on" : "";
      flV[i] = on;
    }
  }
}
function uiBase() {
  let a,
    d,
    n = note;
  if (run) {
    a = "----";
    d = "rUn ";
    n = "Running...\nPress RESET to stop";
  } else if (ex) {
    a = ex.length > 4 ? ex.slice(0, 4) : ex == " CC " ? hx(ip, 4) : "----";
    d = ex.length > 4 ? ex.slice(4) : ex;
  } else if (st == "i") {
    a = vw ? hx(ip, 4) : pq ? "-   " : "8086";
    d = vw ? "  " + hx(M[A(s[1], ip)], 2) : pq ? "    " : " uP ";
  } else if (st == "addr") {
    a = buf ? buf.padStart(4) : "----";
    d = "    ";
    n =
      cmd == "GO"
        ? "GO: enter the address\nType it (hex), then TTY to run"
        : cmd + ": enter the address\nType it (hex), then press NEXT";
  } else if (st == "gor") {
    a = hx(adr, 4);
    d = "    ";
    n = "GO: start at " + hx(adr, 4) + "\nPress TTY to run\nor type a new address";
  } else if (st == "data") {
    a = hx(adr, 4);
    d = (buf || (cmd == "EW" ? hx(rw(adr), 4) : hx(rb(adr), 2))).padStart(4);
    n =
      cmd +
      " @ " +
      hx(adr, 5) +
      ": type " +
      (cmd == "EW" ? "a word" : "a byte") +
      "\nNEXT: save, next address\nPRV: save+back | TTY: save+exit";
  } else if (st == "rdy") {
    a = buf ? buf.padStart(4) : "----";
    d = "    ";
    n = buf
      ? "Address: " +
        buf +
        (buf.length > 3 ? " | Press GO (key 2) then TTY to execute" : " | Type 4 hex digits, then GO (key 2)")
      : "Type the 4-digit start address, then GO (key 2 or G) and TTY";
  } else if (st == "wz") {
    const W = WZ[cmd],
      P = W.p[wi],
      v = dv(wi);
    a = P.l;
    d = (buf || (v === undefined || v < 0 ? "----" : hx(v, P.n))).padStart(4);
    n = wzNote();
  } else if (st == "io") {
    const w = cmd == "IW",
      v = pin(pt, w);
    a = hx(pt, 4);
    d = w ? hx(v, 4) : "  " + hx(v, 2);
    n =
      cmd +
      " port " +
      hx(pt, 4) +
      "h = " +
      hx(v, w ? 4 : 2) +
      "h" +
      (w ? "" : " (" + v.toString(2).padStart(8, "0") + "b)") +
      "\nNEXT/PRV: next / previous port\nOr type another port | TTY exit";
  } else if (st == "dmp") {
    const row = (p) =>
      hx(p & 65535, 4) + ": " + Array.from({ length: 8 }, (_, i) => hx(M[p + i], 2)).join(" ");
    a = hx(adr, 4);
    d = hx(M[adr], 2) + hx(M[adr + 1], 2);
    n = "DUMP | NEXT/PRV page | TTY exit\n" + row(adr) + "\n" + row(adr + 8);
  } else if (st == "cmp") {
    const x = wv[0] + ci,
      y = wv[2] + ci;
    a = hx(x & 65535, 4);
    d = hx(M[x], 2) + hx(M[y], 2);
    n =
      cmd +
      " difference #" +
      mm +
      "\n" +
      hx(x & 65535, 4) +
      ": " +
      hx(M[x], 2) +
      " | " +
      hx(y & 65535, 4) +
      ": " +
      hx(M[y], 2) +
      "\nNEXT: next one | TTY: stop";
  } else {
    a = st == "regv" ? RD[ri].padStart(4) : "----";
    d = st == "regv" ? (buf || hx(rget(ri), 4)).padStart(4) : "    ";
    n =
      st == "reg"
        ? "REG: pick a register\nPress the key with its name\n(after the / on the key)"
        : RN[ri] + ": type a hex value\nNEXT: save, next register\nPRV: save+back | TTY: save+exit";
  }
  if (tm && !run && !ex) n = tm + "\n" + n;
  show(a, d, !run && !ex && (st != "i" || vw));
  $("stat").textContent = n;
  uiRegs();
  [...$("led").children].forEach((e, i) => e.classList.toggle("on", ((led >> (7 - i)) & 1) == 1));
  if (!wc) {
    if (st == "data" || st == "dmp") {
      lm = adr & 1048575;
      wk = [];
      wr(lm);
      wr(lm + (st == "dmp" ? 15 : cmd == "EW" ? 1 : 0));
    } else if (st == "cmp") {
      lm = (wv[0] + ci) & 1048575;
      wk = [];
      wr(lm);
    }
  }
}
/* RESET restarts the monitor only: memory, registers and flags are kept. POWER clears everything. */ function reset() {
  resetBefore.forEach((f) => f());
  run = 0;
  led = 0;
  io.fill(0);
  wv = [];
  wi = 0;
  tm = "";
  st = "i";
  cmd = "";
  buf = "";
  ex = "";
  vw = 0;
  pq = 0;
  note = MON0;
  ui();
}
function power(q) {
  run = 0;
  endBy = "power";
  _fs = 1;
  M.fill(0);
  r.fill(0);
  s.fill(0);
  r[4] = 16382;
  ip = 8192;
  F = 2;
  adr = 8192;
  lm = -1;
  lf = 1;
  wk = [];
  bp = -1;
  bpk = 0;
  pt = 0;
  ci = 0;
  mm = 0;
  reset();
  if (!q) {
    const d = $("dsp");
    d.classList.add("pof");
    clearTimeout(power.t);
    power.t = setTimeout(() => {
      d.classList.remove("pof");
      /* the digits light up one after the other */
      mvList(d.querySelectorAll("svg"), { opacity: 0 }, 55);
    }, 450);
  }
}
window.m86run = () => run;
/* Runs the program from IP, about 300 instructions per ms, one slice every 20 ms.
   ledDuty: share of the slice each LED was on (0..1), so fast blinking looks dimmed. */
let goId = 0,
  ledDuty = null;
const ledCnt = new Uint32Array(256);
function go() {
  const id = ++goId;
  let t0 = performance.now();
  run = 1;
  bpk = 1;
  ledDuty = null;
  ledCnt.fill(0);
  (function t() {
    if (!run || id != goId) return;
    const n = performance.now(),
      k = Math.min(((n - t0) * 300) | 0, 3e4);
    t0 = n;
    for (let i = 0; i < k && run; i++) {
      step();
      ledCnt[led]++;
    }
    let tot = 0;
    for (let v = 0; v < 256; v++) tot += ledCnt[v];
    if (tot) {
      ledDuty = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let v = 0; v < 256; v++)
        if (ledCnt[v]) for (let b = 0; b < 8; b++) if ((v >> b) & 1) ledDuty[b] += ledCnt[v] / tot;
      ledCnt.fill(0);
    }
    ui();
    if (run) setTimeout(t, 20);
  })();
}
/* stops the program and cancels the slice that is already scheduled */
function halt() {
  run = 0;
  goId++;
  ui();
}
function cm() {
  if (!buf) return;
  const x = parseInt(buf, 16);
  if (st == "data") cmd == "EW" ? ww(adr, x) : wb(adr, x);
  else if (st == "regv") rset(ri, x);
  buf = "";
}
function key(k) {
  if (k == "RESET") return reset();
  if (run) return;
  vw = 0;
  ex = "";
  tm = "";
  const isHex = typeof k == "number";
  if (k == ".") pq = 1;
  if (ext(k, isHex)) return;
  if (k == "BS") {
    buf = buf.slice(0, -1);
    return ui();
  }
  // 1. TTY / . Key Handling
  if (k == ".") {
    if (st == "data") {
      cm();
      st = "i";
      buf = "";
      cmd = "";
      note = "Saved. " + MON;
    } else if (st == "gor") {
      ip = adr & 65535;
      buf = "";
      cmd = "";
      st = "i";
      go();
      return;
    } else if (st == "addr" && cmd == "GO" && buf) {
      /* GO + address + TTY runs the program directly (NEXT is optional) */
      adr = parseInt(buf, 16);
      ip = adr & 65535;
      buf = "";
      cmd = "";
      st = "i";
      go();
      return;
    } else if (st == "addr" && cmd == "GO") {
      /* no address typed yet: stay in GO */
    } else if (st == "addr" || st == "rdy" || st == "i") {
      st = "i";
      buf = "";
      cmd = "";
      note = MON;
    } else if (st == "reg" || st == "regv") {
      cm();
      st = "i";
      buf = "";
      cmd = "";
      note = MON;
    }
    return ui();
  }
  // 2. NEXT & PRV Keys
  if (k == "NEXT" || k == "PRV") {
    const d = k == "NEXT" ? 1 : -1;
    if (st == "addr") {
      if (cmd == "GO") {
        if (k == "NEXT" && buf) {
          adr = parseInt(buf, 16);
          buf = "";
          st = "gor";
        }
        return ui();
      }
      if (buf) adr = parseInt(buf, 16);
      buf = "";
      st = "data";
    } else if (st == "data") {
      cm();
      adr = (adr + d * (cmd == "EW" ? 2 : 1)) & 1048575;
    } else if (st == "regv") {
      cm();
      ri = (ri + d + 14) % 14;
    }
    return ui();
  }
  // 3. Command Keys Handling
  if (k == "REG") {
    st = "reg";
    buf = "";
    return ui();
  }
  if (k == "GO" || (!isHex && k == "GO")) {
    if (st == "i" && !pq) {
      note = "GO is not ready\nPress TTY first, then GO";
      return ui();
    }
    if (st != "i" && st != "rdy" && st != "addr") buf = "";
    cmd = "GO";
    st = "addr";
    note = "GO: type the address\nthen TTY to run";
    return ui();
  }
  // Check for Key 2 pressed when Buffer is already full (4 hex digits) -> Treat as GO
  if (isHex && k == 2 && (st == "rdy" || st == "i") && buf.length >= 4) {
    cmd = "GO";
    st = "addr";
    note = "GO: type the address\nthen TTY to run";
    return ui();
  }
  // Hardware Functions / Opcodes on Keypad
  if (!isHex && k in CM) k = CM.indexOf(k);
  if (st == "i" && isHex && buf === "") {
    const c = CM[k];
    if (c == "ST") {
      note = "Step done\nDisplay: next IP + its opcode\nST: step again | REG: registers";
      step();
      vw = 1;
      return ui();
    }
    if (c == "ER") {
      st = "reg";
      return ui();
    }
    if (c == "EB" || c == "EW") {
      st = "addr";
      cmd = c;
      buf = "";
      return ui();
    }
    if (c == "GO") {
      if (!pq) {
        note = "GO is not ready\nPress TTY first, then GO";
        return ui();
      }
      st = "addr";
      cmd = "GO";
      buf = "";
      return ui();
    }
  }
  // 4. Hex Input (0-9, A-F)
  if (isHex) {
    if (st == "reg") {
      if (k < 14) {
        ri = k;
        st = "regv";
        buf = "";
      }
    } else if (st == "i") {
      note =
        "Key " +
        hx(k, 1) +
        (CM[k] ? " (" + CM[k] + ")" : "") +
        " has no function here.\nStart with EB/EW, GO, ST or REG.";
    } else if (st == "gor") {
      st = "addr";
      buf = hx(k, 1);
    } else if (st == "rdy" || st == "addr") {
      buf = (buf + hx(k, 1)).slice(-4);
    } else if (st == "data") {
      buf = (buf + hx(k, 1)).slice(cmd == "EW" ? -4 : -2);
    } else if (st == "regv") {
      buf = (buf + hx(k, 1)).slice(-4);
    }
  }
  ui();
}
/* ---- extended monitor commands: INS/DEL, FILL, MV, BC, VR, IB/IW, OB/OW, VCT/INTR, F1-F3 ---- */ const WC =
    { 4: "IB", 5: "OB", 6: "MV", 8: "IW", 9: "OW", 12: "BC", 14: "VR" },
  FK = { PRV: "FILL", VCT: "INTR", F1: "BRK", F2: "DUMP", F3: "HOOK" };
const PA = (l, h, o) => ({ l, n: 4, h, o }),
  PB = (l, h) => ({ l, n: 2, h });
const blk = (v, i) =>
  i == 1 && v < wv[0] ? "End address must not be lower\nthan the start address (" + hx(wv[0], 4) + ")" : "";
const sgn = (v, n) => (v < 0 ? "--" : hx(v, n));
const done = (m, c) => {
  st = "i";
  cmd = "";
  buf = "";
  wv = [];
  wi = 0;
  ex = c || "";
  pq = 1;
  note = m + "\n" + MK;
};
const err = (m) => {
  ex = "Err ";
  note = m;
  buf = "";
};
const dv = (i) => {
  const W = WZ[cmd],
    d = W.def ? W.def(i) : undefined;
  return d !== undefined ? d : wv[i];
};
function cmpNext() {
  const [s0, e0, d0] = wv,
    n = e0 - s0 + 1;
  for (ci++; ci < n; ci++)
    if (M[s0 + ci] != M[d0 + ci]) {
      mm++;
      st = "cmp";
      return;
    }
  mm
    ? done(cmd + " finished: " + mm + " difference" + (mm > 1 ? "s" : "") + " found", hx(e0, 4) + "EnD ")
    : done(cmd + " OK: all " + n + " bytes match", hx(e0, 4) + "PASS");
}
function fire(n) {
  if (r[4] < 6) return err("Stack too low for INTR\n(SP=" + hx(r[4], 4) + ", needs 6 bytes)");
  const vi = rw(n * 4),
    vc = rw(n * 4 + 2);
  if (!vi && !vc)
    return err(
      "Vector " +
        hx(n, 2) +
        "h is empty (IVT " +
        hx(n * 4, 4) +
        ")\nHook one with F3, or EW at " +
        hx(n * 4, 4),
    );
  push(F | 2);
  push(s[1]);
  push(ip);
  F &= ~768;
  ip = vi;
  s[1] = vc;
  done(
    "INTR " +
      hx(n, 2) +
      "h: FL, CS, IP pushed\nCS:IP = " +
      hx(vc, 4) +
      ":" +
      hx(vi, 4) +
      " | SP = " +
      hx(r[4], 4),
  );
  vw = 1;
}
const WZ = {
  FILL: {
    p: [PA("SA  ", "start address"), PA("EA  ", "end address"), PB("DAtA", "fill byte")],
    chk: blk,
    run() {
      const [a, b, v] = wv;
      _fs = 1;
      M.fill(v, a, b + 1);
      done("FILL done: " + hx(a, 4) + "-" + hx(b, 4) + " = " + hx(v, 2) + "h", hx(b, 4) + "DonE");
    },
  },
  MV: {
    p: [PA("SA  ", "source start"), PA("EA  ", "source end"), PA("DESt", "destination start")],
    chk: (v, i) =>
      blk(v, i) ||
      (i == 2 && v + wv[1] - wv[0] > 262143 ? "Destination leaves RAM\n(RAM is 00000-3FFFF)" : ""),
    run() {
      const [a, b, d] = wv;
      _fs = 1;
      M.copyWithin(d, a, b + 1);
      done(
        "MV done: " + hx(a, 4) + "-" + hx(b, 4) + " -> " + hx(d, 4) + "\n" + (b - a + 1) + " bytes copied",
        hx((d + b - a) & 65535, 4) + "DonE",
      );
    },
  },
  BC: {
    p: [PA("SA  ", "1st block start"), PA("EA  ", "1st block end"), PA("SA2 ", "2nd block start")],
    chk: blk,
    run() {
      ci = -1;
      mm = 0;
      cmpNext();
    },
  },
  VR: {
    p: [PA("SA  ", "block start"), PA("EA  ", "block end"), PA("SA2 ", "block to verify against")],
    chk: blk,
    run() {
      ci = -1;
      mm = 0;
      cmpNext();
    },
  },
  IB: {
    p: [PA("Port", "port address")],
    run() {
      pt = wv[0];
      st = "io";
    },
  },
  IW: {
    p: [PA("Port", "port address")],
    run() {
      pt = wv[0];
      st = "io";
    },
  },
  OB: {
    p: [PA("Port", "port address"), PB("DAtA", "byte to write")],
    keep: 1,
    def: (i) => (i == 1 ? rdp(wv[0]) : undefined),
    run() {
      const p = wv[0],
        v = wv[1];
      wrp(p, v);
      tm = "OUT " + hx(p, 4) + "h <- " + hx(v, 2) + "h" + (p == 0 || p == 128 ? " (LEDs)" : "");
    },
  },
  OW: {
    p: [PA("Port", "port address"), PA("DAtA", "word to write")],
    keep: 1,
    def: (i) => (i == 1 ? pin(wv[0], 1) : undefined),
    run() {
      const p = wv[0],
        v = wv[1];
      wrp(p, v);
      wrp(p + 1, v >> 8);
      tm =
        "OUT " +
        hx(p, 4) +
        "h <- " +
        hx(v, 4) +
        "h" +
        ([p, (p + 1) & 65535].some((x) => x == 0 || x == 128) ? " (LEDs)" : "");
    },
  },
  INTR: {
    p: [PB("Intr", "vector type (00-FF)")],
    run() {
      fire(wv[0]);
    },
  },
  BRK: {
    p: [PA("BrEA", "address (empty = clear)", 1)],
    run() {
      const v = wv[0];
      if (v < 0) {
        bp = -1;
        done("Breakpoint cleared", "---- CLr");
      } else {
        bp = v;
        done("Breakpoint set at " + hx(v, 4) + "\nGO will stop right before it", hx(v, 4) + " SEt");
      }
    },
  },
  DUMP: {
    p: [PA("ADDr", "address (empty = IP)", 1)],
    run() {
      adr = wv[0] < 0 ? A(s[1], ip) & 65535 : wv[0];
      st = "dmp";
    },
  },
  HOOK: {
    p: [PB("Intr", "INT type to hook"), PA("ADDr", "handler (empty = unhook)", 1)],
    run() {
      const n = wv[0],
        h = wv[1],
        a = n * 4,
        z = h < 0;
      wb(a, z ? 0 : h);
      wb(a + 1, z ? 0 : h >> 8);
      wb(a + 2, z ? 0 : s[1]);
      wb(a + 3, z ? 0 : s[1] >> 8);
      done(
        z
          ? "INT " + hx(n, 2) + "h unhooked (IVT cleared)"
          : "INT " +
              hx(n, 2) +
              "h -> " +
              hx(s[1], 4) +
              ":" +
              hx(h, 4) +
              (n == 3 ? "\nCC now calls this handler" : ""),
        "  " + hx(n, 2) + (z ? "----" : hx(h, 4)),
      );
    },
  },
};
function wzNote() {
  const W = WZ[cmd],
    L = W.p.length,
    ks = W.keep && wi == L - 1,
    P = W.p[wi],
    pv = W.p
      .slice(0, wi)
      .map((z, i) => z.l.trim() + "=" + sgn(wv[i], z.n))
      .join("  ");
  return (
    cmd +
    " " +
    (wi + 1) +
    "/" +
    L +
    ": " +
    P.h +
    (pv ? "\n" + pv : "") +
    "\nNEXT " +
    (ks ? "write" : "ok") +
    (wi ? " | PRV back" : "") +
    " | TTY " +
    (ks ? "exit" : "cancel")
  );
}
function wzNext() {
  const W = WZ[cmd],
    P = W.p[wi];
  let v;
  if (buf !== "") v = parseInt(buf, 16);
  else {
    v = dv(wi);
    if (v === undefined) {
      if (!P.o) return err("Type the " + P.h + ",\nthen press NEXT");
      v = -1;
    }
  }
  const e = W.chk && W.chk(v, wi);
  if (e) return err(e);
  wv[wi] = v;
  buf = "";
  if (wi < W.p.length - 1) {
    wi++;
    return;
  }
  W.run();
}
/* returns 1 when the key was fully handled here, 0 to fall through to the original key logic */ function ext(
  k,
  isHex,
) {
  if (k == "INS" || k == "DEL") {
    if (st != "data") {
      tm = k + " works only in edit mode.\nSteps: EB/EW, address, NEXT, " + k;
      ui();
      return 1;
    }
    if (adr > 262143) {
      err("Address " + hx(adr, 5) + " is not RAM\nRAM is 00000-3FFFF");
      ui();
      return 1;
    }
    const e = Math.min(adr | 16383, 262143),
      p = hx(adr & 65535, 4),
      z = hx(e & 65535, 4);
    _fs = 1;
    if (k == "INS") {
      M.copyWithin(adr + 1, adr, e);
      M[adr] = 0;
      tm = "INS: inserted 00h at " + p;
    } else {
      M.copyWithin(adr, adr + 1, e + 1);
      M[e] = 0;
      tm = "DEL: deleted the byte at " + p;
    }
    buf = "";
    ui();
    return 1;
  }
  if (st == "i" && buf === "") {
    const c = isHex ? WC[k] : FK[k];
    if (c) {
      cmd = c;
      st = "wz";
      wi = 0;
      wv = [];
      buf = "";
      ui();
      return 1;
    }
    return 0;
  }
  if (k == "VCT" || k == "F1" || k == "F2" || k == "F3") {
    tm = "Finish this step first,\nor press TTY to cancel";
    ui();
    return 1;
  }
  if (st == "wz") {
    const W = WZ[cmd],
      P = W.p[wi];
    if (k == ".") {
      done(cmd + (W.keep && wi == W.p.length - 1 ? " finished" : " cancelled"));
      ui();
      return 1;
    }
    if (k == "NEXT") {
      wzNext();
      ui();
      return 1;
    }
    if (k == "PRV") {
      if (wi) {
        wi--;
        buf = "";
      } else tm = "This is the first step.\nTTY cancels " + cmd;
      ui();
      return 1;
    }
    if (isHex) {
      buf = (buf + hx(k, 1)).slice(-P.n);
      ui();
      return 1;
    }
    if (k == "BS") return 0;
    tm = cmd + " is in progress.\nFinish it, or press TTY to cancel";
    ui();
    return 1;
  }
  if (st == "io") {
    if (k == ".") {
      done(cmd + " finished");
      ui();
      return 1;
    }
    if (k == "NEXT" || k == "PRV") {
      const d = cmd == "IW" ? 2 : 1;
      pt = (pt + (k == "NEXT" ? d : -d)) & 65535;
      ui();
      return 1;
    }
    if (isHex) {
      st = "wz";
      wi = 0;
      wv = [];
      buf = hx(k, 1);
      ui();
      return 1;
    }
    if (k == "BS") return 0;
    tm = "NEXT/PRV: change port | TTY: exit";
    ui();
    return 1;
  }
  if (st == "dmp") {
    if (k == ".") {
      done("DUMP finished");
      ui();
      return 1;
    }
    if (k == "NEXT" || k == "PRV") {
      adr = (adr + (k == "NEXT" ? 16 : -16)) & 65535;
      ui();
      return 1;
    }
    if (isHex) {
      st = "wz";
      wi = 0;
      wv = [];
      buf = hx(k, 1);
      ui();
      return 1;
    }
    if (k == "BS") return 0;
    tm = "NEXT/PRV: change page | TTY: exit";
    ui();
    return 1;
  }
  if (st == "cmp") {
    if (k == ".") {
      const c = cmd,
        m = mm;
      done(c + " stopped: " + m + " difference" + (m > 1 ? "s" : "") + " so far");
      ui();
      return 1;
    }
    if (k == "NEXT") {
      cmpNext();
      ui();
      return 1;
    }
    if (k == "BS") return 0;
    tm = "NEXT: next one | TTY: stop";
    ui();
    return 1;
  }
  return 0;
}
function ld(t) {
  const b = ($("hx").value.match(/[0-9a-f]{2}/gi) || []).map((e) => parseInt(e, 16)),
    a = parseInt($("ha").value, 16);
  if (isNaN(a)) {
    note = "Type a load address first\n(hex, in the Load a program box)";
    $("ha").focus();
    return ui();
  }
  b.forEach((e, i) => wb(a + i, e));
  adr = a;
  wk = [];
  for (let q = 0; q < b.length; q += 16) wr(a + q);
  if (b.length) wr(a + b.length - 1);
  lm = a & 1048575;
  lf = 1;
  ip = a & 65535;
  s[1] = 0;
  st = "i";
  cmd = "";
  buf = "";
  ex = "";
  vw = 0;
  run = 0;
  note =
    (typeof t == "string" ? t + "\n" : "") +
    "Loaded " +
    b.length +
    " bytes at " +
    hx(a, 4) +
    "\nTo run: TTY, GO, " +
    hx(a, 4) +
    ", TTY";
  ui();
}
$("ld").onclick = ld;
(() => {
  $("lc").onclick = () => {
    $("ha").value = "";
    $("hx").value = "";
  };
})();
const LB = [
    "RESET",
    "VCT|INTR",
    "F3",
    "INS|+",
    "DEL|-",
    "F2",
    "REG",
    "B.S|:",
    "F1",
    "FILL|PRV",
    "CRT|NEXT",
    "TTY|.",
  ],
  BA = ["RESET", "VCT", "F3", "INS", "DEL", "F2", "REG", "BS", "F1", "PRV", "NEXT", "."],
  BK = [12, 13, 14, 15, 8, 9, 10, 11, 4, 5, 6, 7, 0, 1, 2, 3];
let kh = "";
for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 3; j++)
    kh += `<button class=b data-k="${BA[i * 3 + j]}">${LB[i * 3 + j].replace("|", "<br>")}</button>`;
  for (let j = 0; j < 4; j++) {
    const k = BK[i * 4 + j];
    kh += `<button class=k data-k="${k}"><b>${hx(k, 1)}</b><small>${CM[k]}/${RN[k] || ""}</small></button>`;
  }
}
$("keys").innerHTML = kh;
$("keys").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    const k = b.dataset.k;
    try {
      if (navigator.vibrate && localStorage.getItem("m86s") !== "0") navigator.vibrate(25);
    } catch (_) {}
    key(/^\d+$/.test(k) ? +k : k);
    b.blur();
  }
};
/* true when the button in focus was reached with the keyboard (Tab), not with a click or a tap */
let kbFocus = false;
document.addEventListener("pointerdown", () => (kbFocus = false), true);
document.addEventListener("keydown", (e) => e.key == "Tab" && (kbFocus = true), true);
/* The computer keyboard types on the kit only while its keypad is on the screen. Tells whether this key press belongs to something else. */
function keyElsewhere(e) {
  const t = e.target;
  if (/^(TEXTAREA|INPUT|SELECT)$/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return true;
  if (document.documentElement.classList.contains("hm") || !$("keys").offsetParent) return true;
  if (openDialog()) return true;
  /* Enter presses the focused button. After a mouse click the button also keeps the focus, but there Enter still means NEXT */
  return (
    (e.key == "Enter" || e.key == " ") &&
    (t.tagName == "SUMMARY" || (kbFocus && !!t.closest && !!t.closest("button,a,[role=button],[role=tab]")))
  );
}
/* the window that is open above the page (What's new, instruction list, ...), if any */
function openDialog() {
  return [...document.querySelectorAll("[role=dialog]")].find(
    (d) =>
      d.id != "home" && !d.hidden && d.getClientRects().length && getComputedStyle(d).visibility != "hidden",
  );
}
document.onkeydown = (e) => {
  if (keyElsewhere(e)) return;
  const c = e.key;
  if (/^[0-9a-f]$/i.test(c)) {
    key(parseInt(c, 16));
    e.preventDefault();
  } else {
    const m = {
      Enter: "NEXT",
      Backspace: "BS",
      "-": "PRV",
      ".": ".",
      Escape: "RESET",
      g: "GO",
      G: "GO",
      Insert: "INS",
      "+": "INS",
      Delete: "DEL",
      v: "VCT",
      V: "VCT",
      F1: "F1",
      F2: "F2",
      F3: "F3",
    }[c];
    if (m) {
      key(m);
      e.preventDefault();
    }
  }
};
power(1);
$("pwr").onclick = () => power();
(() => {
  const g = (i) => document.getElementById(i),
    t = g("asm"),
    l = g("ln"),
    i = g("asi");
  const S = [
    "; Sum of 1..10  ->  [2100h] and port 80h",
    "        ORG  2000h",
    "        MOV  AX, 0",
    "        MOV  CX, 10",
    "AGAIN:  ADD  AX, CX",
    "        LOOP AGAIN",
    "        MOV  [2100h], AX",
    "        OUT  80h, AL",
    "        INT  3",
    "",
  ].join("\n");
  const SK = "m86asm";
  let sv = 0,
    svT = 0;
  let nums = 0;
  const u = () => {
    const n = t.value.split("\n").length;
    if (n !== nums) l.textContent = Array.from({ length: (nums = n) }, (_, k) => k + 1).join("\n");
    i.textContent = n + " lines · " + t.value.length + " chars" + (sv ? " · ✓ saved" : "");
    l.scrollTop = t.scrollTop;
  };
  /* in Level 8 the editor holds the code of the lesson: never save it over the user's own program */
  const lesson = () => !!document.documentElement.dataset.ed8;
  const sd = () => {
    if (lesson()) return;
    try {
      localStorage.setItem(SK, t.value);
      sv = 1;
    } catch (e) {
      sv = 0;
    }
    u();
  };
  t.addEventListener("input", () => {
    sv = 0;
    u();
    clearTimeout(svT);
    svT = setTimeout(sd, 500);
  });
  t.addEventListener("scroll", () => {
    l.scrollTop = t.scrollTop;
  });
  t.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      if (window.acTab && window.acTab()) return;
      t.setRangeText("\t", t.selectionStart, t.selectionEnd, "end");
      t.dispatchEvent(new Event("input"));
    }
  });
  g("asx").onclick = () => {
    t.value = "";
    t.dispatchEvent(new Event("input"));
    t.focus();
  };
  g("asc").onclick = () => {
    t.select();
    (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).catch(() =>
      document.execCommand("copy"),
    );
    document.querySelectorAll('#asc, #dock [data-d="copy"]').forEach((b) => {
      b.classList.add("done");
      mv(b, [{ transform: "scale(.9)" }, { transform: "scale(1.06)" }, { transform: "none" }]);
      setTimeout(() => b.classList.remove("done"), 1200);
    });
  };
  g("ass").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t.value], { type: "text/plain" }));
    a.download = "program.asm";
    a.click();
  };
  const fl = () => {
    clearTimeout(svT);
    if (lesson()) return;
    try {
      localStorage.setItem(SK, t.value);
    } catch (e) {}
  };
  addEventListener("pagehide", fl);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) fl();
  });
  let q0 = null;
  try {
    q0 = localStorage.getItem(SK);
  } catch (e) {}
  t.value = q0 === null ? S : q0;
  u();
})();
(() => {
  const c = document.getElementById("led").children;
  [...c].forEach((e, i) => (e.dataset.b = "D" + (7 - i)));
  uiPost.push(function () {
    for (let i = 0; i < 8; i++)
      c[i].style.setProperty("--d", run && ledDuty ? ledDuty[7 - i] : (led >> (7 - i)) & 1);
  });
  ui();
})();
const g = (i) => document.getElementById(i),
  W = 1400,
  SH = new Uint8Array(262144),
  TT = {},
  PV = {},
  RC = [],
  FM = [2048, 1024, 512, 256, 128, 64, 16, 4, 1],
  D = document.documentElement,
  LS = (k, v) => {
    try {
      return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v);
    } catch (e) {}
  },
  an = (d) => "flash 1.4s ease-out " + -d + "ms";
const th = (v) => {
    D.dataset.theme = v;
  } /* text size: the slider's top end follows the screen width, so the zoom never squeezes the page below ~240px of content (360px phone: up to 135%, 412px+: 160%) */,
  fzA = (v) => {
    const m = Math.max(100, Math.min(160, Math.floor(((innerWidth - 28) / 240) * 20) * 5)),
      e = Math.min(v, m);
    g("tfr").max = m;
    D.style.setProperty("--fz", e / 100);
    g("tfr").value = e;
    return e;
  },
  fz = (v) => {
    v = Math.max(80, Math.min(160, +v || 100));
    fzR = v;
    fzA(v);
    LS("m86f", v);
    tl();
  };
let fzR = 100,
  fzT = 0;
let LG = "en";
/* the theme follows the device until the user chooses one with the button */
const dayQ = matchMedia("(prefers-color-scheme: light)"),
  thAuto = () => th(LS("m86t") || (dayQ.matches ? "light" : "dark"));
thAuto();
dayQ.addEventListener && dayQ.addEventListener("change", thAuto);
/* ---- movement: one helper for every short movement started from a script. Nothing moves on weak devices or with reduced motion ---- */
const calmQ = matchMedia("(prefers-reduced-motion: reduce)"),
  calm = () => calmQ.matches || D.classList.contains("lite") || document.hidden,
  mv = (el, from, o) => {
    if (!el || !el.animate || calm()) return;
    const kf = Array.isArray(from) ? from : [from, {}];
    return el.animate(kf, { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards", ...o });
  },
  /* a list appears one item after the other; long lists do not wait longer than short ones */
  mvList = (els, from, gap) =>
    [...els]
      .filter((x) => x.getClientRects().length)
      .forEach((x, i) => mv(x, from, { delay: Math.min(i, 14) * (gap || 24) })),
  SHAKE = [0, -5, 5, -3, 3, 0].map((x) => ({ transform: "translateX(" + x + "px)" })),
  POP = [{ transform: "scale(.4)" }, { transform: "scale(1.18)", offset: 0.6 }, { transform: "none" }];
window.tkeMv = { one: mv, list: mvList, SHAKE, POP, calm };
/* a card that the user opens grows to its height; cards that are open from the start do not move */
document.addEventListener("click", (e) => {
  const m = e.target.closest && e.target.closest("summary"),
    c = m && m.parentNode;
  if (!c || c.open || e.defaultPrevented || calm()) return;
  c.classList.add("dop");
  setTimeout(() => c.classList.remove("dop"), 320);
});
/* the end of a run is also visible: the display and the status take the colour of the result */
const endV = (k) => {
  const c = { ok: "#34d399", err: "#ef4444", pause: "#fb923c" }[k];
  if (!c) return;
  [g("dsp"), g("stat"), g("asst")].forEach((e) => {
    if (!e || !e.offsetParent) return;
    mv(
      e,
      [
        { boxShadow: "0 0 0 2px " + c + ", 0 0 18px " + c + "88" },
        { boxShadow: "0 0 0 2px " + c + "00, 0 0 18px " + c + "00" },
      ],
      {
        duration: 900,
        easing: "ease-out",
      },
    );
    if (k == "err") mv(e, SHAKE, { duration: 320 });
  });
};
var tmW = 0;
const tb = g("tb"),
  mp = g("tmp"),
  mn = g("tmn"),
  mo = (o) => {
    if (o && mp.hidden)
      requestAnimationFrame(() =>
        mvList(mp.querySelectorAll(".lv, .t"), { opacity: 0, transform: "translateY(8px)" }),
      );
    mp.hidden = !o;
    mn.setAttribute("aria-expanded", o);
    tmWg();
  };
mn.onclick = (e) => {
  e.stopPropagation();
  mo(mp.hidden);
};
document.addEventListener("click", (e) => {
  if (e.target.isConnected && !tb.contains(e.target)) mo(false);
});
g("tth").onclick = () => {
  const d = D.dataset.theme != "light",
    set = () => {
      th(d ? "light" : "dark");
      LS("m86t", D.dataset.theme);
    };
  thZ(d);
  if (calm() || !document.startViewTransition) return set();
  /* the new theme opens as a circle from the button that was pressed */
  const b = [document.activeElement, g("hth"), g("tth")].find(
      (e) => e && e != document.body && e.offsetParent,
    ),
    r = b ? b.getBoundingClientRect() : { left: innerWidth / 2, top: 0, width: 0, height: 0 },
    x = r.left + r.width / 2,
    y = r.top + r.height / 2,
    R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)),
    at = " at " + x + "px " + y + "px)";
  document
    .startViewTransition(set)
    .ready.then(() =>
      D.animate(
        { clipPath: ["circle(0px" + at, "circle(" + R + "px" + at] },
        { duration: 420, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
};
g("tfz").onclick = () => {
  g("tfw").hidden = !g("tfw").hidden;
};
g("tfr").oninput = (e) => fz(e.target.value);
addEventListener("resize", () => {
  cancelAnimationFrame(fzT);
  fzT = requestAnimationFrame(() => {
    const p = g("tfr").value + "/" + g("tfr").max;
    fzA(fzR);
    if (g("tfr").value + "/" + g("tfr").max != p) tl();
  });
});
g("tlg").onclick = () => lgFx();
let ac,
  sn = LS("m86s") !== "0";
window.m86S = () => (sn ? (ac = ac || new (window.AudioContext || window.webkitAudioContext)()) : null);
const sl2 = () => tl();
const SV = (p) => '<svg class=ic viewBox="0 0 24 24" aria-hidden=true>' + p + "</svg>",
  IT = SV(
    '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  ),
  IV = SV(
    '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  ),
  IX = SV('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>'),
  FZ = (v) =>
    '<span class=fzW><span class=fzS><i>A</i><b>A</b></span><span class=fzP style="--p:' +
    Math.max(0, Math.min(100, ((v - 80) / Math.max(1, (+g("tfr").max || 160) - 80)) * 100)) +
    '%">' +
    v +
    "%</span></span>";
/* plays short notes: [from Hz, to Hz, start, length, wave, loudness]; up = seconds until a note is at full loudness */
const tones = (list, up = 0.006) => {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime + 0.005;
    list.forEach(([a, b, s, d, ty, vl]) => {
      const o = ac.createOscillator(),
        v = ac.createGain();
      o.type = ty;
      o.frequency.setValueAtTime(a, t + s);
      if (a != b) o.frequency.exponentialRampToValueAtTime(b, t + s + d);
      v.gain.setValueAtTime(1e-4, t + s);
      v.gain.linearRampToValueAtTime(vl, t + s + up);
      v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
      o.connect(v);
      v.connect(ac.destination);
      o.start(t + s);
      o.stop(t + s + d + 0.02);
    });
  } catch (e) {}
};
const beep = (d) => tones([[1500, 1500, 0, d + 0.02, "triangle", 0.05]]);
/* end of a program: two rising notes = finished, two low falling notes = error, two equal short notes = breakpoint,
   one soft falling note = stopped by the user */
const endZ = (k) => {
  endV(k);
  return endT(k);
};
const endT = (k) =>
  tones(
    {
      ok: [
        [659, 659, 0, 0.26, "sine", 0.08],
        [988, 988, 0.09, 0.3, "sine", 0.08],
      ],
      err: [
        [349, 349, 0, 0.17, "triangle", 0.1],
        [698, 698, 0, 0.12, "sine", 0.03],
        [220, 220, 0.15, 0.32, "triangle", 0.11],
        [440, 440, 0.15, 0.22, "sine", 0.035],
      ],
      pause: [
        [880, 880, 0, 0.08, "triangle", 0.06],
        [880, 880, 0.13, 0.1, "triangle", 0.06],
      ],
    }[k] || [[587, 440, 0, 0.14, "sine", 0.06]],
  );
window.m86end = endZ;
g("tsn").onclick = () => {
  sn = !sn;
  LS("m86s", sn ? "1" : "0");
  sl2();
  beep(0.05);
};
g("keys").addEventListener("click", (e) => {
  if (e.target.closest("button")) beep(0.03);
});
/* changed registers / flags / memory */ let pr = 0;
const AT = [
  ["Monitor Ready", "الشاشة جاهزة"],
  ["EB/EW edit | GO run | ST step", "EB/EW تعديل | GO تشغيل | ST خطوة"],
  ["Running...", "قيد التشغيل..."],
  ["Address: ", "العنوان: "],
  [" | Press GO (key 2) then TTY to execute", " | اضغط GO (المفتاح 2) ثم TTY للتنفيذ"],
  [" | Type 4 hex digits, then GO (key 2)", " | اكتب 4 أرقام hex ثم GO (المفتاح 2)"],
  [
    "Type the 4-digit start address, then GO (key 2 or G) and TTY",
    "اكتب عنوان البداية (4 أرقام) ثم GO (المفتاح 2 أو G) ثم TTY",
  ],
  [" port ", " منفذ "],
  ["Saved. ", "تم الحفظ. "],
  ["Key ", "المفتاح "],
  ["Unsupported opcode ", "أوبكود غير مدعوم "],
  ["Too many prefix bytes", "بايتات بادئة (Prefix) أكثر من اللازم"],
  [" finished: ", " انتهى: "],
  [" stopped: ", " توقف: "],
  [" so far", " حتى الآن"],
  ["Stack too low for INTR\n(SP=", "المكدس منخفض لـ INTR\n(SP="],
  [", needs 6 bytes)", "، يلزم 6 بايت)"],
  ["Vector ", "المتجه "],
  ["h is empty (IVT ", "h فارغ (IVT "],
  [")\nHook one with F3, or EW at ", ")\nاربطه بـ F3 أو EW عند "],
  ["h: FL, CS, IP pushed\nCS:IP = ", "h: تم دفع FL وCS وIP\nCS:IP = "],
  [" bytes copied", " بايت منسوخة"],
  ["FILL done: ", "تمت التعبئة: "],
  ["MV done: ", "تم النسخ: "],
  ["Destination leaves RAM\n(RAM is 00000-3FFFF)", "الوجهة خارج الذاكرة\n(الذاكرة 00000-3FFFF)"],
  ["Breakpoint cleared", "تم مسح نقطة التوقف"],
  ["Breakpoint set at ", "تم ضبط نقطة التوقف عند "],
  ["h unhooked (IVT cleared)", "h فُكّ ربطه (تم مسح IVT)"],
  ["\nCC now calls this handler", "\nCC يستدعي هذا المعالج الآن"],
  ["Type the ", "اكتب "],
  [",\nthen press NEXT", "،\nثم اضغط NEXT"],
  ["Address ", "العنوان "],
  [" is not RAM\nRAM is 00000-3FFFF", " ليس في الذاكرة\nالذاكرة 00000-3FFFF"],
  [" finished", " انتهى"],
  [" cancelled", " أُلغي"],
  ["DUMP finished", "انتهى عرض الذاكرة"],
  [
    "Type a load address first\n(hex, in the Load a program box)",
    "اكتب عنوان التحميل أولاً\n(hex في خانة تحميل برنامج)",
  ],
  ["Loaded ", "تم تحميل "],
  [" bytes at ", " بايت عند "],
  ["\nStart (END): ", "\nالبداية (END): "],
  ["\nStart: ", "\nالبداية: "],
  [" bytes loaded at ", " بايت محمّلة عند "],
  ["State imported from ", "تم استيراد الحالة من "],
  [
    "Import failed: not a valid\nM86-01 state file. Nothing was changed.",
    "فشل الاستيراد: الملف تالف أو ليس\nملف حالة M86-01. لم يتغير شيء.",
  ],
  ["\nNEXT write", "\nNEXT كتابة"],
  ["\nNEXT ok", "\nNEXT تم"],
  [" | PRV back", " | PRV رجوع"],
  [" | TTY exit", " | TTY خروج"],
  [" | TTY cancel", " | TTY إلغاء"],
  ["start address", "عنوان البداية"],
  ["end address", "عنوان النهاية"],
  ["fill byte", "بايت التعبئة"],
  ["source start", "بداية المصدر"],
  ["source end", "نهاية المصدر"],
  ["destination start", "بداية الوجهة"],
  ["1st block start", "بداية الكتلة 1"],
  ["1st block end", "نهاية الكتلة 1"],
  ["2nd block start", "بداية الكتلة 2"],
  ["block start", "بداية الكتلة"],
  ["block end", "نهاية الكتلة"],
  ["block to verify against", "الكتلة المراد مقارنتها"],
  ["port address", "عنوان المنفذ"],
  ["byte to write", "بايت للكتابة"],
  ["word to write", "كلمة للكتابة"],
  ["vector type (00-FF)", "رقم المتجه (00-FF)"],
  ["address (empty = clear)", "العنوان (فارغ = مسح)"],
  ["address (empty = IP)", "العنوان (فارغ = IP)"],
  ["INT type to hook", "رقم INT للربط"],
  ["handler (empty = unhook)", "المعالج (فارغ = فك الربط)"],
  [" at ", " عند "],
  ["EB/EW: edit memory | GO: run", "EB/EW: تعديل الذاكرة | GO: تشغيل"],
  ["ST: step | REG: registers", "ST: خطوة | REG: المسجلات"],
  ["Press RESET to stop", "اضغط RESET للإيقاف"],
  [": enter the address", ": أدخل العنوان"],
  ["Type it (hex), then press NEXT", "اكتبه (hex) ثم اضغط NEXT"],
  ["Type it (hex), then TTY to run", "اكتبه (hex) ثم اضغط TTY للتشغيل"],
  ["GO: start at ", "GO: البدء من "],
  ["Press TTY to run", "اضغط TTY للتشغيل"],
  ["or type a new address", "أو اكتب عنواناً آخر"],
  [": type a word", ": اكتب كلمة (4 أرقام)"],
  [": type a byte", ": اكتب بايت (رقمان)"],
  ["\nNEXT: save, next address", "\nNEXT: حفظ والعنوان التالي"],
  ["\nNEXT: save, next register", "\nNEXT: حفظ والمسجل التالي"],
  ["\nPRV: save+back | TTY: save+exit", "\nPRV: حفظ+رجوع | TTY: حفظ+خروج"],
  [": type a hex value", ": اكتب قيمة hex"],
  [
    "REG: pick a register\nPress the key with its name\n(after the / on the key)",
    "REG: اختر مسجلاً\nاضغط المفتاح الذي يحمل اسمه\n(بعد علامة / على المفتاح)",
  ],
  [
    "\nNEXT/PRV: next / previous port\nOr type another port | TTY exit",
    "\nNEXT/PRV: المنفذ التالي / السابق\nأو اكتب منفذاً آخر | TTY خروج",
  ],
  ["DUMP | NEXT/PRV page | TTY exit", "عرض: NEXT/PRV صفحة | TTY خروج"],
  [" differences found", " اختلافات"],
  [" difference found", " اختلاف"],
  [" differences", " اختلافات"],
  [" difference #", " اختلاف رقم "],
  [" difference", " اختلاف"],
  ["NEXT: next one | TTY: stop", "NEXT: التالي | TTY: إيقاف"],
  [" OK: all ", " نجح: كل "],
  [" bytes match", " بايت متطابقة"],
  [
    "Step done\nDisplay: next IP + its opcode\nST: step again | REG: registers",
    "تمت الخطوة\nالشاشة: IP التالي + الأوبكود\nST: خطوة أخرى | REG: المسجلات",
  ],
  [
    " has no function here.\nStart with EB/EW, GO, ST or REG.",
    " لا وظيفة له هنا.\nابدأ بـ EB أو GO أو ST أو REG",
  ],
  ["Program finished (CC)", "انتهى البرنامج (CC)"],
  ["Program finished (HLT)", "انتهى البرنامج (HLT)"],
  ["\nREG: view the registers\nGO: run it again", "\nREG: عرض المسجلات\nGO: تشغيل من جديد"],
  [" has no handler\nProgram stopped. Hook one: F3", " بلا معالج\nتوقف البرنامج. اربط واحداً بـ F3"],
  ["Stopped at breakpoint ", "توقف عند نقطة التوقف "],
  ["\nST: step | GO: continue\nF1: change the breakpoint", "\nST: خطوة | GO: متابعة\nF1: تغيير نقطة التوقف"],
  ["\nat CS:IP = ", "\nعند CS:IP = "],
  [
    "End address must not be lower\nthan the start address (",
    "عنوان النهاية يجب ألا يكون\nأقل من عنوان البداية (",
  ],
  ["\nGO will stop right before it", "\nGO يتوقف قبل هذا العنوان"],
  [
    " works only in edit mode.\nSteps: EB/EW, address, NEXT, ",
    " يعمل فقط في وضع التعديل.\nEB/EW ثم العنوان ثم NEXT ثم ",
  ],
  ["INS: inserted 00h at ", "INS: أُدخل 00h عند "],
  ["DEL: deleted the byte at ", "DEL: حُذف البايت عند "],
  ["Finish this step first,\nor press TTY to cancel", "أنهِ هذه الخطوة أولاً،\nأو اضغط TTY للإلغاء"],
  ["This is the first step.\nTTY cancels ", "هذه أول خطوة.\nTTY يلغي "],
  [" is in progress.\nFinish it, or press TTY to cancel", " قيد التنفيذ.\nأنهِه أو اضغط TTY للإلغاء"],
  ["NEXT/PRV: change port | TTY: exit", "NEXT/PRV: تغيير المنفذ | TTY: خروج"],
  ["NEXT/PRV: change page | TTY: exit", "NEXT/PRV: تغيير الصفحة | TTY: خروج"],
  ["\nTo run: TTY, GO, ", "\nللتشغيل: TTY ثم GO ثم "],
  [", TTY", " ثم TTY"],
  ["EB/EW: edit memory | ST: step", "EB/EW: تعديل الذاكرة | ST: خطوة"],
  ["\nTo run: TTY, then GO", "\nللتشغيل: TTY ثم GO"],
  ["GO is not ready", "GO غير جاهز"],
  ["\nPress TTY first, then GO", "\nاضغط TTY أولاً ثم GO"],
].sort((a, b) => b[0].length - a[0].length);
const arS = () => {
  const e = g("stat");
  let x = e.textContent;
  for (const [a, b] of AT) x = x.split(a).join(b);
  e.textContent = x;
};
let lmS = -2;
const LW = new Set();
let tU = 0,
  memH = "";
/* restarts the flash of every element that changed now. The page layout is read once for all of them: reading it per element is slow */
const flashAll = (list) => {
  const now = list.filter(([el, d]) => {
    if (d < 0 && el.style.animation) el.style.animation = "";
    return d === 0;
  });
  if (!now.length) return;
  now.forEach(([el]) => (el.style.animation = "none"));
  void now[0][0].offsetWidth;
  now.forEach(([el]) => (el.style.animation = an(0)));
};
uiPre.push(function () {
  const t = (tU = performance.now()),
    sp = A(s[2], r[4]);
  let ch = -1;
  const nr = new Set(),
    ws = [];
  if (_fs || _wn > 16384) {
    for (let k = 0; k < _wn; k++) _wF[_wQ[k]] = 0;
    _wn = 0;
    _fs = 0;
    for (let i = 0; i < 262144; i++)
      if (M[i] !== SH[i]) {
        SH[i] = M[i];
        TT["m" + i] = t;
        if (!(i >= sp - 16 && i < sp + 64)) {
          if (ch < 0) ch = i;
          nr.add(i >> 4);
          ws.push(i);
        }
        const j = RC.indexOf(i);
        if (j >= 0) RC.splice(j, 1);
        RC.unshift(i);
        RC.length > 8 && RC.pop();
      }
  } else if (_wn) {
    const n = _wn,
      L = _wQ.subarray(0, n);
    if (n > 1) L.sort();
    for (let k = 0; k < n; k++) {
      const i = L[k];
      if (M[i] !== SH[i]) {
        SH[i] = M[i];
        TT["m" + i] = t;
        if (!(i >= sp - 16 && i < sp + 64)) {
          if (ch < 0) ch = i;
          nr.add(i >> 4);
          ws.push(i);
        }
        const j = RC.indexOf(i);
        if (j >= 0) RC.splice(j, 1);
        RC.unshift(i);
        RC.length > 8 && RC.pop();
      }
    }
    for (let k = 0; k < n; k++) _wF[L[k]] = 0;
    _wn = 0;
  }
  wc = 0;
  if (lf && lm < 0) LW.clear();
  if (!(lf && lm < 0) && nr.size) {
    wc = 1;
    if (!pr) LW.clear();
    ws.forEach((a) => LW.add(a));
    if (!pr && !lf) wk = [];
    [...nr].sort((a, b) => a - b).forEach((r) => wr(r << 4));
  }
  if (ch >= 0 && !lf) lm = ch;
  if (lm >= 0 && (ch >= 0 || lf)) wr(lm);
  lf = 0;
});
uiPost.push(function () {
  const t = tU;
  if (LG == "ar") arS();
  const hot = (k, v) => {
    if (PV[k] !== undefined && PV[k] != v) TT[k] = t;
    PV[k] = v;
    const d = t - (TT[k] || -1e9);
    return d < W ? d : -1;
  };
  flashAll([
    ...RN.map((_, i) => [rgE[i], hot("r" + i, rget(i))]),
    ...FM.map((m, i) => [flE[i], hot("f" + i, F & m ? 1 : 0)]),
  ]);
  const mk = !wc && (st == "data" || st == "dmp" || st == "cmp") ? null : LW,
    m = g("mem"),
    hl = lm,
    rows = wk.length ? [...wk].sort((a, b) => a - b) : [0, 1, 2, 3, 4, 5, 6, 7];
  let h = "",
    pv = -2;
  rows.forEach((r) => {
    if (pv >= 0 && r != pv + 1) h += "<s class=dots>⋮</s>\n";
    pv = r;
    const bs = r << 4;
    h += "<s>" + hx(bs, 5) + "</s>: ";
    for (let i = 0; i < 16; i++) {
      const p = bs + i,
        x = hx(M[p], 2),
        d = t - (TT["m" + p] || -1e9),
        z = p == hl ? "<b>" + x + "</b>" : mk && mk.has(p) ? "<u>" + x + "</u>" : x;
      h += d < W ? '<i style="animation:' + an(d) + '">' + z + "</i> " : z + " ";
    }
    h += "\n";
  });
  h = h.replace(/\n$/, "");
  if (h !== memH) {
    memH = h;
    m.innerHTML = h;
  }
  if (lm !== lmS) {
    lmS = lm;
    const bb = m.querySelector("b");
    if (bb) m.scrollTop = Math.max(0, bb.offsetTop - m.clientHeight / 2);
  }
  /* one sound for the end of a run (POWER has its own sound) */
  if (!run && (endBy || pr) && endBy != "power") endZ(endBy);
  if (!run) endBy = "";
  pr = run;
});
/*I30*/ const t = g("asm");
/* ---- the state of the kit as text: used by Export, Import and the automatic save ---- */
function stateGet() {
  const m = [];
  for (let i = 0; i < 262144;) {
    if (!M[i]) {
      i++;
      continue;
    }
    const a = i;
    let e = i;
    while (i < 262144 && i - e <= 16) {
      if (M[i]) e = i;
      i++;
    }
    m.push([a.toString(16), Array.from(M.subarray(a, e + 1), (x) => hx(x, 2)).join("")]);
  }
  const o = { app: "M86-01", v: 1, r: [...r], s: [...s], ip, F, led, io: {}, bp, m };
  io.forEach((x, i) => {
    if (x) o.io[i] = x;
  });
  return o;
}
/* Checks everything first and changes nothing. Returns a function that puts the state in the kit, or throws. */
function stateRead(o) {
  const num = (x, max, min = 0) => {
      if (!Number.isInteger(x) || x < min || x > max) throw new Error("bad number");
      return x;
    },
    regs = (x, n) => {
      if (!Array.isArray(x) || x.length != n) throw new Error("bad registers");
      return x.map((v) => num(v, 65535));
    };
  if (!o || o.app !== "M86-01" || !Array.isArray(o.m)) throw new Error("not a state file");
  const r2 = regs(o.r, 8),
    s2 = regs(o.s, 4),
    ip2 = num(o.ip, 65535),
    F2 = num(o.F, 65535),
    led2 = num(o.led ?? 0, 255),
    bp2 = num(o.bp ?? -1, 1048575, -1),
    mem = new Uint8Array(262144),
    ports = new Uint8Array(65536);
  o.m.forEach((b) => {
    if (!Array.isArray(b) || !/^[0-9a-f]{1,5}$/i.test(b[0]) || !/^([0-9a-f]{2})*$/i.test(b[1]))
      throw new Error("bad memory block");
    const a = parseInt(b[0], 16),
      n = b[1].length / 2;
    num(a + n, 262144);
    for (let i = 0; i < n; i++) mem[a + i] = parseInt(b[1].substr(i * 2, 2), 16);
  });
  for (const k in o.io || {}) ports[num(+k, 65535)] = num(o.io[k], 255);
  return () => {
    run = 0;
    goId++;
    _fs = 1;
    M.fill(0);
    M.set(mem);
    r.set(r2);
    s.set(s2);
    ip = ip2;
    F = F2;
    led = led2;
    io.set(ports);
    bp = bp2;
    st = "i";
    cmd = "";
    buf = "";
    ex = "";
    vw = 0;
  };
}
g("tex").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...stateGet(), asm: t.value })], { type: "application/json" }),
  );
  a.download = "m86-state.json";
  a.click();
};
g("tim").onclick = () => g("tfi").click();
g("tfi").onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  f.text().then((x) => {
    try {
      const o = JSON.parse(x);
      stateRead(o)();
      if (typeof o.asm == "string") {
        t.value = o.asm;
        t.dispatchEvent(new Event("input"));
      }
      note = "State imported from " + f.name;
    } catch (_) {
      halt();
      note = "Import failed: not a valid\nM86-01 state file. Nothing was changed.";
    }
    ui();
  });
};
/* Automatic save: the program, registers and ports survive a refresh, an update or closing the page. POWER clears them. */
const stateSave = () => LS("m86kit", JSON.stringify(stateGet()));
addEventListener("pagehide", stateSave);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stateSave();
});
try {
  const o = JSON.parse(LS("m86kit") || "null");
  if (o) {
    stateRead(o)();
    lf = 1;
  }
} catch (e) {}
function lgFx() {
  if (lgFx.b) return;
  const nl = LG == "ar" ? "en" : "ar",
    ar = nl == "ar",
    rm = matchMedia("(prefers-reduced-motion:reduce)").matches,
    o =
      document.getElementById("lgo") ||
      (() => {
        const x = document.createElement("div");
        x.id = "lgo";
        document.body.appendChild(x);
        return x;
      })();
  lgZ(nl);
  if (rm || !o.animate) {
    setLang(nl);
    return;
  }
  lgFx.b = 1;
  const T = 1200,
    S0 = 260,
    SD = 560,
    m = ar ? 1 : -1,
    L = ar ? "ابتثجحخدذرزسشصضطظعغفقكلمنهوي" : "ABCDEFGHJKLMNPRSTUVWXYZ",
    N = 10;
  let ps = "";
  for (let i = 0; i < N; i++)
    ps +=
      '<span class="pt' + (i % 2 ? " w" : "") + '">' + L[Math.floor(Math.random() * L.length)] + "</span>";
  o.innerHTML =
    '<div class="vl"></div><div class="cd"><div class="pl"><em>Aa</em><em>ع</em><u></u>' +
    ps +
    '<div class="kb"><span class="og">' +
    (ar ? "Aa" : "ع") +
    '</span><span class="ng">' +
    (ar ? "ع" : "Aa") +
    '</span></div></div><small dir="' +
    (ar ? "rtl" : "ltr") +
    '">' +
    (ar ? "العربية" : "English") +
    "</small></div>";
  o.style.display = "block";
  const pl = o.querySelector(".pl"),
    dist = pl.clientWidth - 72 - 16,
    s = ar ? 0 : dist,
    e = ar ? dist : 0,
    cx = 8 + e + 36,
    vl = o.querySelector(".vl"),
    cd = o.querySelector(".cd"),
    kb = o.querySelector(".kb"),
    og = o.querySelector(".og"),
    ng = o.querySelector(".ng"),
    rg = o.querySelector("u"),
    sm = o.querySelector("small");
  rg.style.left = 8 + e + "px";
  vl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], {
    duration: T,
    fill: "both",
  });
  cd.animate(
    [
      { opacity: 0, transform: "scale(.55) translateY(24px)", easing: "cubic-bezier(.2,.9,.3,1.3)" },
      { opacity: 1, transform: "none", offset: 0.25 },
      { opacity: 1, transform: "none", offset: 0.83, easing: "ease-in" },
      { opacity: 0, transform: "scale(.9)" },
    ],
    { duration: T, fill: "both" },
  );
  kb.animate(
    [
      { transform: "translateX(" + s + "px) scale(1,1)" },
      { transform: "translateX(" + (s + e) / 2 + "px) scale(1.3,.85)", offset: 0.45 },
      { transform: "translateX(" + (e + 10 * m) + "px) scale(.95,1.06)", offset: 0.8 },
      { transform: "translateX(" + e + "px) scale(1,1)" },
    ],
    { duration: SD, delay: S0, easing: "cubic-bezier(.55,0,.25,1)", fill: "both" },
  );
  og.animate(
    [
      { opacity: 1, transform: "scale(1)" },
      { opacity: 0, transform: "scale(.2) rotate(" + 90 * m + "deg)" },
    ],
    { duration: 150, delay: S0 + 170, fill: "both" },
  );
  ng.animate(
    [
      { opacity: 0, transform: "scale(.2) rotate(" + -90 * m + "deg)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 320, delay: S0 + 330, easing: "cubic-bezier(.2,.9,.3,1.5)", fill: "both" },
  );
  rg.animate(
    [
      { opacity: 0.9, transform: "scale(.9)" },
      { opacity: 0, transform: "scale(2.4)" },
    ],
    { duration: 520, delay: S0 + SD - 80, easing: "ease-out", fill: "both" },
  );
  sm.animate(
    [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 0.9, transform: "none" },
    ],
    { duration: 300, delay: S0 + SD - 40, easing: "ease-out", fill: "both" },
  );
  o.querySelectorAll(".pt").forEach((el, i) => {
    const an = (i / N + Math.random() * 0.08) * Math.PI * 2,
      dist2 = 70 + Math.random() * 90,
      sc = 0.8 + Math.random() * 0.9,
      rt = (Math.random() - 0.5) * 160;
    el.style.left = cx + "px";
    el.animate(
      [
        { opacity: 0, transform: "translate(0,0) scale(.3)" },
        { opacity: 1, offset: 0.2 },
        {
          opacity: 0,
          transform:
            "translate(" +
            Math.cos(an) * dist2 +
            "px," +
            Math.sin(an) * dist2 +
            "px) scale(" +
            sc +
            ") rotate(" +
            rt +
            "deg)",
        },
      ],
      {
        duration: 620,
        delay: S0 + SD - 60 + Math.random() * 60,
        easing: "cubic-bezier(.1,.7,.3,1)",
        fill: "both",
      },
    );
  });
  setTimeout(() => setLang(nl), 320);
  setTimeout(() => {
    o.style.display = "none";
    o.innerHTML = "";
    lgFx.b = 0;
  }, T + 60);
}
function setLang(l) {
  LG = l;
  LS("m86l", l);
  D.lang = l;
  D.classList.toggle("ar", l == "ar");
  const a = l == "ar",
    o0 = document.querySelector("#exs option");
  if (o0) o0.textContent = a ? "أمثلة…" : "Examples…";
  t.dataset.pe = t.dataset.pe || t.placeholder;
  t.placeholder = a ? "; اكتب كود 8086 هنا" : t.dataset.pe;
  tl();
  ui();
  tmLb();
}
function tl() {
  const a = LG == "ar";
  document.querySelectorAll("[data-ar]").forEach((e) => {
    e.dataset.en = e.dataset.en || e.textContent;
    e.textContent = a ? e.dataset.ar : e.dataset.en;
  });
  g("tsn").innerHTML = (sn ? IV : IX) + (sn ? (a ? "الصوت" : "Sound") : a ? "صامت" : "Muted");
  g("tlg").innerHTML = IT + (a ? "English" : "العربية");
  g("pwr").title = a ? "Power: مسح الذاكرة والمسجلات" : "Power: clears memory and registers";
  g("pwr").setAttribute("aria-label", g("pwr").title);
  g("tfz").innerHTML = FZ(g("tfr").value);
  g("tfz").title = (a ? "حجم الخط " : "Text size ") + g("tfr").value + "%";
  tmL();
}
[
  ["#asr", "تجميع وتشغيل"],
  ["#asb", "تجميع"],
  ["#asc", "نسخ"],
  ["#ass", "حفظ .asm"],
  ["#asx", "مسح"],
  ["#ld", "تحميل"],
  ["#lc", "مسح"],
].forEach(([q, a]) => (document.querySelector(q).dataset.ar = a));
["المسجلات", "الذاكرة (RAM 00000–3FFFF)", "تحميل برنامج", "محرر Assembly", "دليل المختبر"].forEach(
  (a, i) => (document.querySelectorAll(".card.gd>summary")[i].dataset.ar = a),
);
/* Training Mode: top-centre toggle with a switch animation (state is saved; no animation on page load) */ const FLM =
  { CF: 1, PF: 4, AF: 16, ZF: 64, SF: 128, OF: 2048 };
/*I59*/ let TM = LS("m86m") == "t",
  tmb = 0,
  tmLg = "";
const ttm = g("ttm"),
  tmo = g("tmo"),
  tmd = tmo.querySelector(".tmo-d");
function tmL() {
  const a = LG == "ar";
  ttm.querySelector(".tml").textContent = a ? "تدريب" : "Training";
  ttm.setAttribute("aria-label", a ? "وضع التدريب" : "Training Mode");
  ttm.title = TM
    ? a
      ? "العودة إلى الوضع العادي"
      : "Back to normal mode"
    : a
      ? "وضع التدريب"
      : "Training Mode";
  tmX();
}
function tmS() {
  if (!TM) tmEnd();
  D.dataset.mode = TM ? "training" : "normal";
  ttm.classList.toggle("on", TM);
  ttm.setAttribute("aria-pressed", TM);
  tmL();
}
/* shows / hides the full-screen mode overlay. <html> gets the class "tmo-on" at the same time, so the CSS can pause other
   animations without html:has(#tmo.go): that selector made the browser restyle the whole page after every small change */
function tmoGo(on) {
  tmo.classList.toggle("go", on);
  D.classList.toggle("tmo-on", on);
}
window.tmoMode = function () {
  if (!TM) return;
  TM = false;
  LS("m86m", "n");
  tmS();
  {
    const sq = sn;
    sn = false;
    g("pwr").click();
    sn = sq;
  }
  document.dispatchEvent(new CustomEvent("m86:mode", { detail: { training: TM } }));
};
window.tmoView = function (k, x, y, flip) {
  if (tmb) return false;
  tmb = 1;
  const a = LG == "ar",
    w = innerWidth,
    h = innerHeight,
    sp = (p, q) => tmo.style.setProperty(p, q),
    T = {
      in: [
        a ? "الوضع التعليمي" : "Educational Mode",
        a ? "دروس وتمارين خطوة بخطوة" : "Lessons and exercises, step by step",
      ],
      out: [
        a ? "جهاز التدريب" : "Trainer Kit",
        a ? "أدخل برنامجك من لوحة المفاتيح" : "Enter your program from the keypad",
      ],
      asm: [
        a ? "محرر Assembly" : "Assembly Editor",
        a ? "اكتب Assembly أو الصق بايتات Hex" : "Write 8086 assembly or paste hex bytes",
      ],
      lab: [
        a ? "دليل المختبر" : "Lab Guide",
        a ? "المفاتيح والشاشات والأوامر بين يديك" : "Keys, displays and instructions at hand",
      ],
    }[k];
  x = w / 2;
  y = h / 2;
  sp("--x", x + "px");
  sp("--y", y + "px");
  sp("--d", 2 * Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + "px");
  tmo.dataset.k = k;
  tmo.dir = a ? "rtl" : "ltr";
  tmZ(k != "out", k);
  tmo.querySelector(".tmo-t").textContent = T[0];
  tmo.querySelector(".tmo-s").textContent = T[1];
  let f = 0,
    t2;
  const run = () => {
      if (f) return;
      f = 1;
      flip();
    },
    t1 = setTimeout(run, 470),
    end = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      tmd.removeEventListener("animationend", end);
      run();
      tmoGo(false);
      tmb = 0;
    };
  tmoGo(false);
  void tmo.offsetWidth;
  tmoGo(true);
  tmd.addEventListener("animationend", end);
  t2 = setTimeout(end, 2100);
  return true;
};
g("tq1").onclick = () => g("tlg").click();
g("tq2").onclick = () => g("tfz").click();
g("tq3").onclick = () => {
  g("tsn").click();
  tmX();
};
/* welcome: the menu button (or the level list, once the menu is open) glows orange until a level is chosen */ function tmWg() {
  const w = !!tmW && TM && !document.documentElement.dataset.view;
  mn.classList.toggle("tkw", w && mp.hidden);
  g("tmv").classList.toggle("tkw", w && !mp.hidden);
}
function thZ(day) {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      n = (f, s, d, ty, vl) => {
        const o = ac.createOscillator(),
          v = ac.createGain();
        o.type = ty;
        o.frequency.value = f;
        v.gain.setValueAtTime(1e-4, t + s);
        v.gain.linearRampToValueAtTime(vl, t + s + 0.015);
        v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
        o.connect(v);
        v.connect(ac.destination);
        o.start(t + s);
        o.stop(t + s + d + 0.02);
      };
    (day ? [784, 988, 1319, 1568] : [587, 466, 349, 262]).forEach((f, i) => {
      n(f, i * 0.075, 0.35, day ? "sine" : "triangle", day ? 0.06 : 0.07);
      if (day) n(f * 2, i * 0.075, 0.18, "sine", 0.02);
    });
  } catch (e) {}
}
function lgZ(l) {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      ar = (l || LG) == "ar",
      n = (a, b, s, d, ty, vl) => {
        const o = ac.createOscillator(),
          v = ac.createGain();
        o.type = ty;
        o.frequency.setValueAtTime(a, t + s);
        o.frequency.exponentialRampToValueAtTime(b, t + s + d);
        v.gain.setValueAtTime(1e-4, t + s);
        v.gain.linearRampToValueAtTime(vl, t + s + 0.02);
        v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
        o.connect(v);
        v.connect(ac.destination);
        o.start(t + s);
        o.stop(t + s + d + 0.02);
      };
    if (ar) {
      n(1100, 300, 0, 0.32, "triangle", 0.05);
      [784, 587].forEach((f, i) => n(f, f, 0.16 + i * 0.1, 0.28, "sine", 0.07));
    } else {
      n(300, 1100, 0, 0.32, "triangle", 0.05);
      [587, 784].forEach((f, i) => n(f, f, 0.16 + i * 0.1, 0.28, "sine", 0.07));
    }
  } catch (e) {}
}
/* change of section: a quarter of a second, a different ending for each section */
function tmZ(up, k) {
  const run = (q, at, gap, len, ty, vl) => q.map((f, i) => [f, f, at + i * gap, len, ty, vl]);
  tones(
    k == "asm"
      ? [
          [90, 520, 0, 0.4, "sawtooth", 0.03],
          [240, 1500, 0, 0.4, "sine", 0.045],
          ...run([440, 660, 880], 0.4, 0.07, 0.16, "triangle", 0.07),
          [1320, 1320, 0.61, 0.45, "triangle", 0.07],
        ]
      : k == "lab"
        ? [
            [350, 780, 0, 0.45, "sine", 0.06],
            [1200, 400, 0.14, 0.1, "triangle", 0.03],
            [1200, 400, 0.3, 0.1, "triangle", 0.03],
            ...run([523, 784, 1047], 0.48, 0.14, 0.4, "sine", 0.065),
          ]
        : [
            up ? [200, 900, 0, 0.55, "triangle", 0.06] : [900, 200, 0, 0.55, "triangle", 0.06],
            ...run(up ? [659, 880, 1319] : [1319, 880, 523], 0.5, 0.12, 0.32, "sine", 0.07),
          ],
    0.03,
  );
}
/* soft click: menu button, levels button, and the levels list */ function tmK() {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      o = ac.createOscillator(),
      v = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 0.06);
    v.gain.setValueAtTime(1e-4, t);
    v.gain.linearRampToValueAtTime(0.07, t + 0.006);
    v.gain.exponentialRampToValueAtTime(1e-4, t + 0.11);
    o.connect(v);
    v.connect(ac.destination);
    o.start(t);
    o.stop(t + 0.13);
  } catch (e) {}
}
/* power button: short power-down / power-up sound */ function pwZ() {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      n = (a, b, s, d, ty, vl) => {
        const o = ac.createOscillator(),
          v = ac.createGain();
        o.type = ty;
        o.frequency.setValueAtTime(a, t + s);
        o.frequency.exponentialRampToValueAtTime(b, t + s + d);
        v.gain.setValueAtTime(1e-4, t + s);
        v.gain.linearRampToValueAtTime(vl, t + s + 0.01);
        v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
        o.connect(v);
        v.connect(ac.destination);
        o.start(t + s);
        o.stop(t + s + d + 0.02);
      };
    n(900, 120, 0, 0.28, "sawtooth", 0.04);
    n(300, 700, 0.3, 0.16, "triangle", 0.06);
    n(700, 1100, 0.4, 0.14, "sine", 0.05);
  } catch (e) {}
}
g("pwr").addEventListener("click", pwZ);
mn.addEventListener("click", tmK);
tmS();
fz(+LS("m86f") || 100);
setLang(LS("m86l") || "en");
ui();
let ip2;
const tin = g("tin"),
  std =
    ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"].some(
      (m) => matchMedia("(display-mode: " + m + ")").matches,
    ) || navigator.standalone,
  ios =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  if (std) return;
  ip2 = e;
  tin.hidden = false;
});
addEventListener("appinstalled", () => {
  tin.hidden = true;
  ip2 = null;
});
if (ios && !std) tin.hidden = false;
tin.onclick = async () => {
  const p = ip2;
  if (p) {
    ip2 = null;
    try {
      await p.prompt();
      await p.userChoice;
    } catch (e) {}
    tin.hidden = true;
  } else
    alert(
      LG == "ar"
        ? 'اضغط زر المشاركة ثم "إضافة إلى الشاشة الرئيسية"'
        : 'Tap the Share button, then "Add to Home Screen"',
    );
};
/* ===== Updates =====
   A new version is downloaded in the background and waits. The open page keeps using its own version (all files of one version
   stay together) until "Update now" is pressed: then the work is saved, the new version takes over and the page reloads once. */
let updGo = false;
const updNote = (w) => {
  if (!navigator.serviceWorker.controller || document.getElementById("tke-upd")) return;
  if (!document.getElementById("tke-upd-css")) {
    const c = document.createElement("style");
    c.id = "tke-upd-css";
    c.textContent =
      "#tke-upd{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);z-index:2147483646;max-width:min(92vw,420px);box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:11px 16px;border-radius:14px;background:var(--bg,#070b16);color:var(--fg,#e4ecfa);border:1px solid #38bdf8;box-shadow:0 8px 28px #0007,0 0 0 1px #38bdf833;font:600 14px/1.45 var(--ui);animation:tkeUpd .35s ease-out}#tke-upd .ar{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#38bdf826;color:#38bdf8;font-size:18px;animation:tkeUpdA 1.2s ease-in-out infinite}#tke-upd button{flex:none;min-height:40px;padding:0 14px;border-radius:10px;border:0;font:inherit;cursor:pointer;background:#38bdf8;color:#04121f}#tke-upd button.x{background:none;color:inherit;padding:0 8px;font-size:18px}#tke-upd small{display:block;font-weight:500;opacity:.85;font-size:12.5px}@keyframes tkeUpd{from{opacity:0;transform:translate(-50%,-14px)}}@keyframes tkeUpdA{50%{transform:translateY(4px)}}@media (prefers-reduced-motion:reduce){#tke-upd,#tke-upd .ar{animation:none}}";
    document.head.appendChild(c);
  }
  const a = LG == "ar",
    d = document.createElement("div");
  d.id = "tke-upd";
  d.setAttribute("role", "status");
  d.dir = a ? "rtl" : "ltr";
  d.innerHTML =
    "<span class=ar aria-hidden=true>\u21bb</span><span>" +
    (a ? "تحديث جديد متاح" : "New update available") +
    "<small>" +
    (a ? "عملك محفوظ ولن يضيع" : "Your work is saved") +
    "</small></span><button type=button>" +
    (a ? "حدّث الآن" : "Update now") +
    "</button><button type=button class=x aria-label=" +
    (a ? "لاحقاً" : "Later") +
    ">×</button>";
  const [go, later] = d.querySelectorAll("button");
  go.onclick = () => {
    go.disabled = true;
    updGo = true;
    w.postMessage("activate");
  };
  later.onclick = () => d.remove();
  document.body.appendChild(d);
};
if ("serviceWorker" in navigator && location.protocol.indexOf("http") == 0) {
  /* another version took over (here or in another tab): this page must not mix with its files */
  let had = !!navigator.serviceWorker.controller;
  let once = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!had && !updGo) {
      had = true; /* first visit: the same version starts to control the page */
      return;
    }
    if (once) return;
    once = true;
    stateSave();
    location.reload(); /* leaving the page also saves the editor text */
  });
  addEventListener("load", () =>
    navigator.serviceWorker
      .register("sw.js")
      .then((reg) => {
        if (reg.waiting) updNote(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          if (w)
            w.addEventListener("statechange", () => {
              if (w.state === "installed" && reg.waiting) updNote(w);
            });
        });
        const chk = () => {
          try {
            reg.update().catch(() => {});
          } catch (e) {}
        };
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) chk();
        });
        setInterval(chk, 36e5);
      })
      .catch(() => {}),
  );
}
(() => {
  const H = document.documentElement,
    $ = (i) => document.getElementById(i),
    hm = $("home"),
    tt = $("ttm"),
    T = hm.querySelector(".tr"),
    tr = () => H.dataset.mode == "training";
  tt.tabIndex = -1;
  tt.setAttribute("aria-hidden", "true");
  const P = [
    "M0 18H22L28 24H60L66 18H100",
    "M0 40H12L18 46H44L50 52H100",
    "M0 70H30L36 64H70L76 70H100",
    "M0 88H48L54 82H100",
    "M12 0V30L18 36V100",
    "M88 0V55L82 61V100",
  ];
  T.innerHTML = P.map(
    (d, i) =>
      '<path d="' +
      d +
      '"/><path class=c pathLength=100 style="animation-delay:-' +
      i * 1.3 +
      's" d="' +
      d +
      '"/>',
  ).join("");
  const tx = () => {
    const a = H.lang == "ar";
    hm.dir = a ? "rtl" : "ltr";
    hm.querySelectorAll("[data-e]").forEach((e) => (e.textContent = a ? e.dataset.a : e.dataset.e));
    $("hml").textContent = a ? "English" : "العربية";
    $("hmb").querySelector(".hml").textContent = a ? "الرئيسية" : "Home";
  };
  new MutationObserver(tx).observe(H, { attributes: true, attributeFilter: ["lang"] });
  tx();
  const lt = () => H.classList.contains("lite"),
    bt = () => {
      if (lt()) return;
      hm.classList.add("bt");
      setTimeout(() => hm.classList.remove("bt"), 2400);
    };
  hm.querySelectorAll(".chip").forEach((c, i) => c.style.setProperty("--i", i));
  let r1 = 0,
    r2 = 0,
    cwT = 0;
  let hT = 0;
  const stop = () => {
    cancelAnimationFrame(r1);
    cancelAnimationFrame(r2);
    clearTimeout(cwT);
  };
  const show = () => {
    stop();
    clearTimeout(hT);
    hm.querySelectorAll(".sel").forEach((e) => e.classList.remove("sel"));
    hm.classList.remove("off", "in", "bt", "ci", "cw");
    hm.hidden = false;
    H.classList.add("hm");
    hm.scrollTop = 0;
    void hm.offsetWidth;
    hm.classList.add("in");
    /* frame 1: background + title + text only. frame 2 (two real rAFs, not a timer): the 4 cards fade in, 40ms apart (30ms on lite) */ r1 =
      requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => {
          hm.classList.add("ci", "cw");
          cwT = setTimeout(() => hm.classList.remove("cw"), (lt() ? 30 : 40) * 4 + 300);
        });
      });
    clearTimeout(show.t);
    show.t = setTimeout(
      () => {
        hm.classList.remove("in");
        bt();
      },
      lt() ? 320 : 760,
    );
  };
  const hide = (ms) => {
    stop();
    H.classList.remove("hm");
    if (!inSec()) HB.pushState({ tke: secK }, "");
    hm.classList.add("off");
    hm.classList.remove("cw");
    clearTimeout(hT);
    hT = setTimeout(() => {
      hm.hidden = true;
    }, ms);
  };
  const vw = document.querySelectorAll(".card.asm,.card.lg");
  vw.forEach((c) =>
    c.addEventListener("toggle", () => {
      if (H.dataset.view && !c.open && c.offsetParent !== null) c.open = true;
    }),
  );
  /* The browser's Back button returns from a section to the home page. Each section is one history step above the home page. */
  const HB = history,
    inSec = () => !!(HB.state && HB.state.tke);
  let secK = "kit" /* the section being opened */,
    backN = 0; /* 1 = a step back made by the page itself: the home page is already shown */
  addEventListener("popstate", () => {
    if (backN) {
      backN = 0;
      return;
    }
    if (inSec()) {
      /* Forward: open the section again */
      const k = HB.state.tke,
        c = hm.querySelector('.chip[data-go="' + k + '"]');
      if (c && H.classList.contains("hm"))
        (k == "kit" ? Promise.resolve() : tkeLoad(k)).then(() => go(k, c)).catch(() => {});
      return;
    }
    if (H.classList.contains("hm")) return;
    /* a window is open above the page: Back closes only that window */
    const d = openDialog();
    if (d) {
      d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      if (openDialog() !== d) {
        HB.pushState({ tke: H.dataset.view || (tr() ? "edu" : "kit") }, "");
        return;
      }
    }
    $("hmb").click();
  });
  /* after a refresh the page opens at home: leave the section step */
  const leaveStep = () => {
    if (!inSec()) return;
    if (HB.length < 2) return HB.replaceState(null, "");
    backN = 1;
    HB.back();
    setTimeout(() => (backN = 0), 600); /* in case the browser did not move */
  };
  leaveStep();
  const goHome = () => {
    leaveStep();
    show();
  };
  const go = (k, c) => {
    secK = k;
    c.classList.add("sel");
    setTimeout(() => {
      const sw = k == "asm" ? false : (k == "edu") != tr();
      const ap = () => {
        const v = k == "asm" || k == "lab" ? k : "";
        if (v) H.dataset.view = v;
        else delete H.dataset.view;
        document.querySelectorAll(".card.asm,.card.lg").forEach((e) => {
          e.open = v ? e.classList.contains(v == "asm" ? "asm" : "lg") : false;
        });
        if (v == "asm") {
          const l = document.querySelectorAll(".card.gd")[2];
          if (l) l.open = true;
        }
      };
      /* perf: the heavy view switch runs once, early, while the home screen still covers the page (the overlay circle is a compositor animation and keeps running smoothly); the mid-animation callback then only hides the home */ const pre =
        () => {
          if (!pre.d) {
            pre.d = 1;
            ap();
          }
        };
      if (
        (k == "asm" || k == "lab") &&
        (H.dataset.view != k || sw) &&
        window.tmoView &&
        (!sw || window.tmoMode)
      ) {
        const r = c.getBoundingClientRect();
        if (
          window.tmoView(k, r.left + r.width / 2, r.top + r.height / 2, () => {
            if (sw) window.tmoMode();
            pre();
            hide(0);
            scrollTo(0, 0);
          })
        ) {
          if (!sw && !H.classList.contains("lite")) setTimeout(pre, 120);
          return;
        }
      }
      if ((k == "kit" || k == "edu") && !sw && window.tmoView) {
        const r = c.getBoundingClientRect();
        if (
          window.tmoView(k == "kit" ? "out" : "in", r.left + r.width / 2, r.top + r.height / 2, () => {
            pre();
            hide(0);
            scrollTo(0, 0);
          })
        ) {
          if (!H.classList.contains("lite")) setTimeout(pre, 120);
          return;
        }
      }
      /* the home page stays until the opening screen covers it */
      if (sw) tt.click();
      setTimeout(
        () => {
          ap();
          hide(sw ? 0 : 360);
          scrollTo(0, 0);
        },
        sw ? 460 : 0,
      );
    }, 240);
  };
  hm.querySelectorAll(".chip").forEach((c) => {
    c.onclick = () => go(c.dataset.go, c);
    const st = (p, v) => c.style.setProperty(p, v);
    c.onpointermove = (e) => {
      if (lt()) return;
      const r = c.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      st("--mx", x * 100 + "%");
      st("--my", y * 100 + "%");
      if (e.pointerType == "mouse") {
        st("--ry", (x - 0.5) * 8 + "deg");
        st("--rx", (0.5 - y) * 6 + "deg");
      }
    };
    c.onpointerleave = () => {
      st("--rx", "0deg");
      st("--ry", "0deg");
    };
  });
  $("hmb").onclick = goHome;
  $("hml").onclick = () => $("tlg").click();
  $("hth").onclick = () => $("tth").click();
  H.classList.add("hm");
  bt();
})();
/* MEM-HEADER-SYNC: ADDR row follows the memory's horizontal scroll */
(function () {
  var m = document.getElementById("mem"),
    h = document.getElementById("mh");
  if (!m || !h) return;
  function sync() {
    var sb = m.offsetWidth - m.clientWidth - m.clientLeft * 2;
    h.style.paddingRight = 6 + Math.max(0, sb) + "px";
    h.scrollLeft = m.scrollLeft;
  }
  m.addEventListener(
    "scroll",
    function () {
      h.scrollLeft = m.scrollLeft;
    },
    { passive: true },
  );
  if (window.ResizeObserver) new ResizeObserver(sync).observe(m);
  if (window.MutationObserver) new MutationObserver(sync).observe(m, { childList: true });
  sync();
})();
/* Home: "What's new?" - one entry per version, newest first */
(() => {
  const hg = document.querySelector("#home .hgp"),
    th = document.getElementById("hth");
  if (!hg || !th) return;
  const V = "2.7.5" /* a new value here lights the dot on the "!" button again */,
    K = "m86new";
  const svg = (d) => "<svg viewBox='0 0 24 24' aria-hidden=true><path d='" + d + "'/></svg>",
    pic = (c, h) => "<div class='na " + c + "' aria-hidden=true>" + h + "</div>",
    chips = (...x) => "<p class=nchips>" + x.map((y) => "<code>" + y + "</code>").join("") + "</p>",
    /* a level: its instructions, one example and its place among the 8 levels */
    level = (n, ex, ...x) =>
      pic(
        "nlevel",
        chips(...x) +
          (ex ? "<p class=nex>" + ex + "</p>" : "") +
          "<p class=nln>" +
          "<s></s>".repeat(n) +
          "<u></u>".repeat(8 - n) +
          "</p>",
      ),
    /* lines of code in the colours of the editor */
    code = (...l) =>
      "<pre>" +
      l
        .map((x) =>
          x.replace(
            /\b([A-Z]+:)|\b(ORG|MOV|ADD|LOOP|DEC|JNZ|PUSH|INT)\b|\b(AX|BX|CX|AL)\b|\b(\d[0-9A-F]*h?)\b/g,
            (w, a, o, r) => "<b class=" + (a ? "cl" : o ? "co" : r ? "cr" : "cn") + ">" + w + "</b>",
          ),
        )
        .join("\n") +
      "</pre>",
    bits = (v, c) =>
      "<p class='nbits " +
      (c || "") +
      "'>" +
      [...v].map((x) => "<i class=b" + x + ">" + x + "</i>").join("") +
      "</p>",
    bar = (t, w, v, c) =>
      "<p class='" + (c || "") + "'><span>" + t + "</span><i style='--w:" + w + "%'></i><b>" + v + "</b></p>",
    kit = "<i class=ms></i><i class=mk></i>";
  /* a version number on the kit's 7-segment display */
  const SEG = [
      "M3 1h10l-2 2H5z",
      "M14 2v11l-2-1.500V4z",
      "M14 15v11l-2-2v-7.500z",
      "M3 27h10l-2-2H5z",
    ].concat(["M2 15v11l2-2v-7.500z", "M2 2v11l2-1.500V4z", "M3 14l2-1.200h6l2 1.200-2 1.200H5z"]),
    ON = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"],
    seg = (v) => {
      let x = 0,
        h = "";
      for (const c of v) {
        if (c == ".") {
          h += "<rect class=on x=" + x + " y=24 width=3 height=3 />";
          x += 5;
          continue;
        }
        h +=
          "<g transform='translate(" +
          x +
          ")'>" +
          SEG.map(
            (d, i) => "<path d='" + d + "'" + (ON[c].includes("abcdefg"[i]) ? " class='on'" : "") + "/>",
          ).join("") +
          "</g>";
        x += 17;
      }
      return (
        "<svg class=nseg viewBox='0 0 " + (x - 1) + " 28' role=img aria-label='" + v + "'>" + h + "</svg>"
      );
    };
  const SECS = {
    k: ["Trainer Kit", "جهاز التدريب"],
    e: ["Educational Mode", "الوضع التعليمي"],
    a: ["Assembly Editor", "محرر Assembly"],
    s: ["The whole site", "الموقع كله"],
  };
  /* the four end-of-program sounds; a tap plays the sound */
  const sounds = (a) =>
    "<div class='na nsnd'>" +
    [
      ["ok", "Finished", "انتهى", "M5 13l4 4L19 7"],
      ["err", "Error", "خطأ", "M7 7l10 10M17 7L7 17"],
      ["pause", "Breakpoint", "Breakpoint", "M9 6v12M15 6v12"],
      ["", "Stopped", "إيقاف", "M7 7h10v10H7z"],
    ]
      .map(
        (x) =>
          "<button type=button data-z='" +
          x[0] +
          "'>" +
          svg(x[3]) +
          "<span>" +
          x[a ? 2 : 1] +
          "</span></button>",
      )
      .join("") +
    "</div>";
  /* buttons of the wide cards: open a section, or change the theme in place */
  const ACT = {
    theme: ["Switch day / night", "بدّل بين النهاري والليلي"],
    kit: ["Open the Trainer Kit", "افتح جهاز التدريب"],
    edu: ["Open Educational Mode", "افتح الوضع التعليمي"],
    asm: ["Open the Assembly Editor", "افتح محرر Assembly"],
  };
  /* cards: [section, mark behind the text (a text or an icon path), picture, [title en, ar], [text en, ar], button]; more: section -> lines */
  const REL = [
    {
      v: "2.7.5",
      line: ["Calmer to look at, faster, and more exact", "أهدأ للعين، وأسرع، وأدق"],
      cards: [
        [
          "s",
          "M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.500 4.500M19.500 19.500 18 18M18 6l1.500-1.500M4.500 19.500 6 18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10",
          pic("nday", "<div class=dk>" + kit + "</div><div class=lt>" + kit + "</div>"),
          ["A new day mode", "وضع نهاري جديد"],
          [
            "Calm grey instead of bright white, with clearer text. On your first visit the site follows your device: day or night.",
            "رمادي هادئ بدل الأبيض الساطع، ونصوص أوضح. وفي أول زيارة يتبع الموقع وضع جهازك: نهاري أو ليلي.",
          ],
          "theme",
        ],
        [
          "k",
          "M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12",
          sounds,
          ["A sound for each result", "صوت لكل نتيجة"],
          [
            "Hear how your program ended without looking at the screen. Tap a sound to try it.",
            "اعرف كيف انتهى برنامجك دون أن تنظر إلى الشاشة. اضغط على أي صوت لتسمعه.",
          ],
        ],
        [
          "e",
          "M4 13l5 5L20 6",
          pic(
            "ntwo",
            ["ADD AX,AX", "SHL AX,1"]
              .map((x) => "<p><code>" + x + "</code>" + svg("M5 13l4 4L19 7") + "</p>")
              .join(""),
          ),
          ["Your own solution counts", "حلّك أنت مقبول"],
          [
            "Program exercises accept any program that does the required work, even if it is written in another way.",
            "تمارين البرمجة تقبل أي برنامج يؤدي المطلوب، حتى لو كتبته بطريقة مختلفة.",
          ],
        ],
        [
          "k",
          "M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-6h8v6",
          pic("nsave", "<code>02000: B8 34 12 CC</code>" + svg("M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5")),
          ["Your work stays", "عملك لا يضيع"],
          [
            "The kit keeps your program, registers and ports after a page refresh. A site update waits for your tap and saves your work first.",
            "يحتفظ الكيت ببرنامجك ومسجلاتك ومنافذك بعد تحديث الصفحة. وتحديث الموقع ينتظر ضغطتك ويحفظ عملك أولاً.",
          ],
        ],
        [
          "s",
          "M13 2 4 14h7l-1 8 9-12h-7z",
          pic(
            "ntwo",
            ["MOV AX, 5", "F10"]
              .map((x) => "<p><code>" + x + "</code>" + svg("M13 2 4 14h7l-1 8 9-12h-7z") + "</p>")
              .join(""),
          ),
          ["A faster site", "موقع أسرع"],
          [
            "Typing in the editor and stepping through a program are lighter: the page no longer redraws everything after a small change.",
            "الكتابة في المحرر والتنفيذ خطوة بخطوة أخفّ من قبل: لم تعد الصفحة تعيد رسم كل شيء بعد كل تغيير صغير.",
          ],
        ],
      ],
      more: {
        k: [
          [
            "Shift and rotate instructions set OF like the real 8086, and a count of 0 leaves the flags alone",
            "أوامر الإزاحة والتدوير تضبط OF مثل 8086 الحقيقي، والعدد 0 لا يغيّر الـflags",
          ],
          [
            "Import checks the whole file before it changes the memory",
            "الاستيراد يفحص الملف كاملاً قبل أن يغيّر الذاكرة",
          ],
          [
            "Enter presses the selected button, and typing on the home page no longer reaches the kit",
            "زر Enter يضغط الزر المحدد، والكتابة في الصفحة الرئيسية لم تعد تصل إلى الكيت",
          ],
          [
            "Larger key captions on phones and clearer flag names",
            "كتابة أكبر على المفاتيح في الجوال وأسماء flags أوضح",
          ],
          [
            "A memory full of prefix bytes no longer freezes the page",
            "امتلاء الذاكرة ببايتات prefix لم يعد يجمّد الصفحة",
          ],
        ],
        e: [
          [
            "Corrected Arabic in the lessons, with one word for each term",
            "تصحيح لغة الدروس العربية وتوحيد المصطلحات",
          ],
          [
            "HLT is F4, and CC (INT 3) can be written in its place to end a program",
            "كود الأمر HLT هو F4، ويمكن كتابة CC (الأمر INT 3) مكانه لإنهاء البرنامج",
          ],
          ["A new step about hex numbers in the editor", "خطوة جديدة عن كتابة أرقام Hex في المحرر"],
          [
            "Larger flags board, and all key rows fit on small laptops",
            "لوحة flags أكبر، وكل صفوف المفاتيح تظهر على اللابتوب الصغير",
          ],
          [
            "Level 8 no longer replaces the code you saved in the editor",
            "المستوى 8 لم يعد يستبدل الكود الذي حفظته في المحرر",
          ],
        ],
        a: [
          [
            "The assembler now reports wrong values, ports, addresses and names that it used to accept",
            "المحرر ينبّهك إلى القيم والمنافذ والعناوين والأسماء الخاطئة التي كان يقبلها",
          ],
          ["F10 steps only inside the editor", "زر F10 ينفّذ خطوة داخل المحرر فقط"],
          [
            "A clearer Stack view: values pile up on each other and SP moves with them",
            "عرض أوضح للـStack: القيم تتراكم فوق بعضها ومؤشر SP يتحرك معها",
          ],
          [
            "Clearer bit movement: digits stay upright, changed bits turn over and stay marked",
            "حركة أوضح للبتات: الأرقام لا تنقلب رأساً على عقب، والبتات المتغيرة تبقى معلّمة",
          ],
        ],
        s: [
          [
            "New fonts: Cairo for the text and a code font with a clear zero, the same on every device",
            "خطوط جديدة: Cairo للنصوص، وخط للكود يميّز الصفر من حرف O، بالشكل نفسه على كل الأجهزة",
          ],
          [
            "Smoother movement everywhere: windows, cards, the day / night switch and the result of a run",
            "حركة أنعم في كل مكان: النوافذ والبطاقات والتبديل بين النهاري والليلي ونتيجة التشغيل",
          ],
          [
            "The phone's Back button returns to the home page",
            "زر الرجوع في الجوال يعيدك إلى الصفحة الرئيسية",
          ],
          [
            "The home page opens in Arabic at once if you chose Arabic",
            "تفتح الصفحة الرئيسية بالعربية مباشرة إذا اخترت العربية",
          ],
          [
            "A shared link to the site shows a picture and a description",
            "عند مشاركة رابط الموقع تظهر صورة ووصف",
          ],
        ],
      },
    },
    {
      v: "2.7",
      line: ["A new look for the Assembly Editor", "محرر Assembly بحلّة جديدة"],
      cards: [
        [
          "a",
          "</>",
          (a) =>
            pic(
              "ned",
              "<div class=ner>" +
                [
                  ["Run", "شغّل", "M13 2 4 14h7l-1 8 9-12h-7z"],
                  ["Write", "اكتب", "M4 6h16M4 12h16M4 18h10"],
                  ["Trace", "تتبّع", "M5 5l10 7-10 7zM19 5v14"],
                  ["Keep", "احفظ", "M12 4v12M7 11l5 5 5-5M5 20h14"],
                ]
                  .map((x) => "<b>" + svg(x[2]) + x[a ? 1 : 0] + "</b>")
                  .join("") +
                "</div><div class=neb>" +
                code("       MOV  AX, 0", "       MOV  CX, 10", "AGAIN: ADD  AX, CX", "       LOOP AGAIN") +
                "<pre class=nhx>B8 00 00\nB9 0A 00\n03 C1\nE2 FC</pre></div>",
            ),
          ["A new interface", "واجهة بتصميم جديد"],
          [
            "The editor is redesigned for tablets and computers: the buttons are in four clear groups, with the code and its hex side by side. Phones have improvements too.",
            "أُعيد تصميم المحرر للأجهزة اللوحية والحواسيب: الأزرار في أربع مجموعات واضحة، والكود بجانب الـHex. وللجوال تحسينات أيضاً.",
          ],
          "asm",
        ],
        [
          "a",
          "M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
          pic(
            "nstk",
            "<div class=nsc><code>PUSH</code><code>POP</code></div>" +
              "<div class=nss><p><s>3FF8</s><i>B800</i></p><p><s>3FFA</s><i>00FF</i></p><p><s>3FFC</s><i>1234</i></p><b>SP</b></div>",
          ),
          ["Stack view", "عرض الـStack"],
          ["See how data is pushed and where it is stored.", "شاهد كيف تُدفع البيانات وأين تُخزَّن."],
        ],
        [
          "e",
          "8",
          level(
            8,
            "JNZ AGAIN " + svg("M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6"),
            "JMP",
            "JZ",
            "JNZ",
            "JC",
            "JNC",
          ),
          ["Level 8", "المستوى 8"],
          ["Jump instructions and loops.", "أوامر القفز والحلقات."],
        ],
        [
          "a",
          "M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6",
          (a) =>
            pic(
              "nbtn",
              "<b>" +
                svg("M19 5 9 12l10 7zM5 5v14") +
                (a ? "للخلف" : "Back") +
                "</b><b>" +
                svg("M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6") +
                (a ? "رجوع" : "Undo") +
                "</b>",
            ),
          ["Back and Undo", "زرّا «للخلف» و«رجوع»"],
          [
            "Back undoes the last executed step, and Undo cancels your last change to the code.",
            "«للخلف» يتراجع عن آخر خطوة نُفّذت، و«رجوع» يلغي آخر تعديل كتبته في الكود.",
          ],
        ],
        [
          "s",
          "M12 4V2M12 22v-2M4 12H2M22 12h-2M6 6 4.500 4.500M19.500 19.500 18 18M18 6l1.500-1.500M4.500 19.500 6 18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10",
          (a) => pic("ntone", "<i></i><i></i><i></i><i></i><b>" + (a ? "أبجد" : "Aa") + "</b>"),
          ["Light mode redesigned", "تصميم جديد للوضع النهاري"],
          [
            "Softer colors and clearer text. Version 2.7.5 made it calmer still.",
            "ألوان ألطف ونصوص أوضح، ثم صار أهدأ في الإصدار 2.7.5.",
          ],
        ],
      ],
    },
    {
      v: "2.6",
      line: ["Work with single bits", "تعامل مع الـbits مباشرة"],
      cards: [
        [
          "e",
          "7",
          pic(
            "nlogic",
            "<div><span>AL</span>" +
              bits("10110110") +
              "<span>AND</span>" +
              bits("00001111") +
              "<span>=</span>" +
              bits("00000110", "res") +
              "</div>",
          ),
          ["Level 7: logic instructions", "المستوى 7: الأوامر المنطقية"],
          [
            "AND, OR, XOR and NOT change the bits you choose, and TEST checks them without changing the value.",
            "الأوامر AND وOR وXOR وNOT تغيّر الـbits التي تختارها، والأمر TEST يفحصها دون تغيير القيمة.",
          ],
          "edu",
        ],
        [
          "e",
          "M3 8h15l-4-4M21 16H6l4 4",
          pic("nshift", "<code>SHL AL,1</code>" + bits("00000110") + bits("00001100", "res")),
          ["Shifts and rotates", "الإزاحة والتدوير"],
          [
            "Also in Level 7: move the bits to the left or right, and see where the last bit goes.",
            "في المستوى 7 أيضاً: حرّك الـbits يميناً أو يساراً، وشاهد أين يذهب آخر bit.",
          ],
        ],
        [
          "a",
          "M2 6h20v12H2zM12 6v12",
          pic(
            "nland",
            "<div>" +
              code("MOV AX, 5", "MOV BX, 3", "ADD AX, BX") +
              "<pre class=nhx>B8 05 00\nBB 03 00\n03 C3</pre></div>",
          ),
          ["Landscape mode", "الوضع الأفقي"],
          [
            "Turn your tablet sideways, or use a computer, to work with the improved layout.",
            "أدر الجهاز اللوحي أفقياً، أو استخدم الحاسوب، لتعمل بالواجهة المحسّنة.",
          ],
        ],
      ],
      more: { s: [["Bug fixes", "إصلاح أخطاء"]] },
    },
    {
      v: "2.5",
      line: ["Faster and smarter", "أسرع وأذكى"],
      cards: [
        [
          "s",
          "M13 2 4 14h7l-1 8 9-12h-7z",
          (a) =>
            pic(
              "nbars",
              bar("2.4", 100, "") +
                bar("2.5", 67, "", "now") +
                "<em>" +
                svg("M5 13l4 4L19 7") +
                (a ? "يعمل دون إنترنت" : "Works offline") +
                "</em>",
            ),
          ["Faster opening", "فتح أسرع"],
          [
            "Each section loads only when you open it: about a third faster. After the first visit the site also works offline.",
            "كل قسم يُحمَّل عند فتحه فقط: أسرع بنحو الثلث. وبعد أول زيارة يعمل الموقع دون إنترنت أيضاً.",
          ],
        ],
        [
          "e",
          "6",
          level(6, "AX 1234 " + svg("M4 9h15l-4-4M20 15H5l4 4") + " BX 5678", "PUSH", "POP", "XCHG", "LEA"),
          ["Level 6", "المستوى 6"],
          [
            "Using the stack, exchanging values and loading addresses.",
            "التعامل مع الـStack وتبديل القيم وتحميل العناوين.",
          ],
        ],
        [
          "a",
          "?",
          pic("nline", "<pre><b class=co>MOV</b> <u></u><i>destination, source</i></pre>"),
          ["Operand hint", "تلميح المعاملات"],
          [
            "A faint hint shows which operand is still missing while you type.",
            "تلميح باهت يبيّن المعامل الناقص أثناء الكتابة.",
          ],
        ],
        [
          "a",
          "!",
          (a) =>
            pic(
              "nline",
              "<pre><b class=er>MVO</b>  <b class=cr>AX</b>, <b class=cn>5</b></pre><em>" +
                (a ? "هل تقصد \u2066MOV\u2069؟" : "Did you mean MOV?") +
                "</em>",
            ),
          ["Live error check", "فحص حي للأخطاء"],
          [
            "Mistakes are marked while you write, and one tap corrects the instruction.",
            "تظهر الأخطاء أثناء الكتابة، وبنقرة واحدة يُصحَّح الأمر.",
          ],
        ],
        [
          "a",
          "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
          (a) =>
            pic(
              "nshare",
              "<p>" +
                svg("M14 4h6v6M20 4l-9 9M18 14v6H4V6h6") +
                "<span dir=auto>" +
                (a ? "برنامجي في TKE 8086" : "My TKE 8086 program") +
                "</span>" +
                "</p>",
            ),
          ["Share your code", "شارك برنامجك"],
          [
            "Send a link that opens your program in a friend's editor.",
            "أرسل رابطاً يفتح برنامجك جاهزاً في محرر صديقك.",
          ],
        ],
      ],
      more: {
        k: [
          [
            "A Reset button in the Registers card; the memory is kept",
            "زر «تهيئة» في بطاقة المسجلات، والذاكرة تبقى كما هي",
          ],
        ],
        e: [
          ["A progress summary above the levels", "ملخص لتقدمك أعلى قائمة المستويات"],
          [
            "After a test you see the questions you missed, with the answer and a short explanation",
            "بعد الاختبار تظهر الأسئلة التي أخطأت فيها مع الإجابة وشرح مختصر",
          ],
        ],
        a: [
          [
            "The instruction list has equal buttons, four in each row",
            "أزرار قائمة الأوامر متساوية، أربعة في كل صف",
          ],
        ],
        s: [
          ["Programs run more smoothly", "تشغيل البرامج أكثر سلاسة"],
          ["Menus open and close with a short movement", "القوائم تُفتح وتُغلق بحركة قصيرة"],
        ],
      },
    },
    {
      v: "2.4",
      line: ["New instructions and levels", "أوامر ومستويات جديدة"],
      cards: [
        [
          "k",
          "M8 3v3M12 3v3M16 3v3M8 18v3M12 18v3M16 18v3M5 6h14v12H5zM9 10h6v4H9z",
          pic(
            "nstr",
            chips("LODS", "STOS", "MOVS") +
              "<div><p><span>SI</span><i>41</i><i>42</i><i>43</i></p>" +
              svg("M12 4v15M6 13l6 6 6-6") +
              "<p class=to><span>DI</span><i>41</i><i>42</i><i>43</i></p></div>",
          ),
          ["String instructions", "أوامر السلاسل"],
          [
            "LODS loads data from the memory, STOS stores it, and MOVS copies it from one place to another.",
            "الأمر LODS يحمّل البيانات من الذاكرة، وSTOS يخزّنها، وMOVS ينسخها من مكان إلى آخر.",
          ],
          "kit",
        ],
        [
          "e",
          "4",
          level(4, "05h + 03h = 08h", "ADD", "ADC", "SUB", "SBB"),
          ["Level 4", "المستوى 4"],
          ["Addition, subtraction and the flags register.", "الجمع والطرح ومسجل الـflags."],
        ],
        [
          "e",
          "5",
          level(5, "06h × 07h = 2Ah", "MUL", "DIV", "INC", "DEC"),
          ["Level 5", "المستوى 5"],
          ["Multiplication, division, increment and decrement.", "الضرب والقسمة والزيادة والنقصان."],
        ],
        [
          "a",
          "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
          (a) =>
            pic(
              "nlist",
              [
                ["MOV", "Copy a value", "ينسخ قيمة"],
                ["ADD", "Add two values", "يجمع قيمتين"],
                ["INC", "Add 1", "يزيد 1"],
              ]
                .map((x) => "<p><code>" + x[0] + "</code><span>" + x[a ? 2 : 1] + "</span></p>")
                .join(""),
            ),
          ["Instruction list", "قائمة الأوامر"],
          ["Read what an instruction does without leaving the editor.", "اقرأ عمل أي أمر دون مغادرة المحرر."],
        ],
        [
          "a",
          "186",
          pic("n186", "<code>INS</code><code>OUTS</code><b>80186</b>"),
          ["Intel 80186 badge", "شارة Intel 80186"],
          [
            "Instructions that the 8086 does not have carry a purple badge, with 4 new examples.",
            "الأوامر غير الموجودة في 8086 تحمل شارة بنفسجية، مع 4 أمثلة جديدة.",
          ],
        ],
      ],
      more: {
        a: [
          ["New sounds for the editor buttons", "أصوات جديدة لأزرار المحرر"],
          [
            "Corrected Arabic wording and order in the instruction help",
            "تصحيح لغة شرح الأوامر بالعربية وترتيبه",
          ],
          ["The language changes at once", "تتغير اللغة فوراً"],
        ],
      },
    },
  ];
  const b = document.createElement("button");
  b.className = "hl";
  b.id = "hnw";
  b.type = "button";
  b.textContent = "!";
  let seen = null;
  try {
    seen = localStorage.getItem(K);
  } catch (e) {}
  if (seen !== V) b.classList.add("nu");
  hg.insertBefore(b, th);
  const m = document.createElement("div");
  m.id = "nw";
  m.hidden = true;
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.innerHTML =
    "<div class=nwc><header><h2></h2><button type=button class=nx>×</button></header>" +
    "<nav role=tablist></nav><div class=nwl role=tabpanel tabindex=0></div></div>";
  document.body.appendChild(m);
  const q = (s) => m.querySelector(s),
    tabs = q("nav"),
    ul = q(".nwl"),
    cl = q(".nx");
  let cur = 0;
  const vn = (v) => "\u2066" + v + "\u2069";
  const card = ([s, mark, art, t, p, act], n, w) =>
    "<article class='nk s-" +
    s +
    (w ? " wide" : "") +
    "'>" +
    "<span class='nmk" +
    (/^\d$/.test(mark) ? " lv" : "") +
    "' aria-hidden=true>" +
    (/^M\d/.test(mark) ? svg(mark) : mark.replace("<", "&lt;")) +
    "</span>" +
    (typeof art == "function" ? art(n == 1) : art) +
    "<div class=nkt><small>" +
    SECS[s][n] +
    "</small><h4>" +
    t[n] +
    "</h4><p>" +
    p[n] +
    "</p>" +
    (act ? "<button type=button class=nact data-act=" + act + ">" + ACT[act][n] + "</button>" : "") +
    "</div></article>";
  const step = (i, t) =>
    REL[i]
      ? "<button type=button data-i=" + i + "><small>" + t + "</small><b>" + vn(REL[i].v) + "</b></button>"
      : "";
  const page = (i, n) => {
    const a = n == 1,
      r = REL[i],
      more = r.more || {},
      k = r.cards.length;
    return (
      "<div class=nhero><div class=nled>" +
      seg(r.v) +
      "</div><div><p class=nst>" +
      (i ? (a ? "إصدار سابق" : "Earlier version") : a ? "أحدث إصدار" : "Latest version") +
      "</p><h3>" +
      r.line[n] +
      "</h3></div></div><div class=ngrid>" +
      /* the first card is wide, and so is the last one when it would stay alone in its row */
      r.cards.map((c, j) => card(c, n, !j || (j == k - 1 && k % 2 == 0))).join("") +
      "</div>" +
      (r.more
        ? "<h3 class=nmh>" +
          (a ? "وأيضاً" : "Also in this version") +
          "</h3><div class=nmore>" +
          Object.keys(SECS)
            .filter((s) => more[s])
            .map(
              (s) =>
                "<section class='s-" +
                s +
                "'><h4>" +
                SECS[s][n] +
                "</h4><ul>" +
                more[s].map((x) => "<li>" + x[n] + "</li>").join("") +
                "</ul></section>",
            )
            .join("") +
          "</div>"
        : "") +
      "<div class=nstep>" +
      step(i + 1, a ? "الإصدار الأقدم" : "Older version") +
      step(i - 1, a ? "الإصدار الأحدث" : "Newer version") +
      "</div>"
    );
  };
  const render = () => {
    const a = document.documentElement.lang == "ar",
      n = a ? 1 : 0,
      t = a ? "ما الجديد؟" : "What's new?";
    m.dir = a ? "rtl" : "ltr";
    q("h2").textContent = t;
    b.title = t;
    b.setAttribute("aria-label", t);
    m.setAttribute("aria-label", t);
    cl.setAttribute("aria-label", a ? "إغلاق" : "Close");
    tabs.innerHTML = REL.map(
      (r, i) =>
        "<button type=button role=tab data-i=" +
        i +
        " aria-selected=" +
        (i == cur) +
        " tabindex=" +
        (i == cur ? 0 : -1) +
        "><b>" +
        vn(r.v) +
        "</b><span>" +
        r.line[n] +
        "</span></button>",
    ).join("");
    ul.setAttribute("aria-label", (a ? "الإصدار " : "Version ") + vn(REL[cur].v));
    ul.innerHTML = page(cur, n);
    ul.scrollTop = 0;
  };
  const pick = (i) => {
    cur = (i + REL.length) % REL.length;
    render();
    tabs.children[cur].focus({ preventScroll: true });
    tabs.scrollLeft = tabs.children[cur].offsetLeft - tabs.clientWidth / 2 + 30;
  };
  tabs.addEventListener("click", (e) => {
    const x = e.target.closest("[data-i]");
    if (x) pick(+x.dataset.i);
  });
  tabs.addEventListener("keydown", (e) => {
    const f = m.dir == "rtl" ? -1 : 1,
      d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: f, ArrowLeft: -f }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    pick(cur + d);
  });
  ul.addEventListener("click", (e) => {
    const x = e.target.closest("button");
    if (!x) return;
    if (x.dataset.z !== undefined) endZ(x.dataset.z);
    else if (x.dataset.i) pick(+x.dataset.i);
    else if (x.dataset.act == "theme") th.click();
    else if (x.dataset.act) {
      /* the files of a section load only when it is opened */
      const k = x.dataset.act,
        enter = () => {
          m.hidden = true;
          document.querySelector('#home .chip[data-go="' + k + '"]').click();
        };
      k == "kit" ? enter() : tkeLoad(k).then(enter, () => {});
    }
  });
  const open = () => {
    cur = 0;
    render();
    m.hidden = false;
    cl.focus();
    b.classList.remove("nu");
    try {
      localStorage.setItem(K, V);
    } catch (e) {}
  };
  const close = () => {
    m.hidden = true;
    b.focus();
  };
  b.addEventListener("click", open);
  cl.addEventListener("click", close);
  m.addEventListener("click", (e) => {
    if (e.target === m) close();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !m.hidden) {
        e.stopPropagation();
        close();
      }
    },
    true,
  );
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  render();
})();
/* bitflow.js - pure bit-transfer event builder for 8086 shift/rotate. No DOM, no globals touched.
   Bit index 0 = MSB on screen (D7/D15), last index = LSB. */
(function (root) {
  "use strict";
  var OPS = { SHL: 1, SAL: 1, SHR: 1, SAR: 1, ROL: 1, ROR: 1, RCL: 1, RCR: 1 };
  function toBits(v, w) {
    var a = [];
    for (var i = 0; i < w; i++) a.push((v >> (w - 1 - i)) & 1);
    return a;
  }
  function fromBits(a) {
    var v = 0;
    for (var i = 0; i < a.length; i++) v = v * 2 + a[i];
    return v;
  }
  /* One single-step shift on a bit array. Returns {bits, cf, events}. */ function stepOnce(op, bits, cf) {
    var n = bits.length,
      L = n - 1,
      ev = [],
      nb = bits.slice(),
      out,
      i;
    var left = op === "SHL" || op === "ROL" || op === "RCL";
    if (left) {
      out = bits[0];
      ev.push({ type: "carry-out", index: 0, bit: out });
      for (i = 1; i < n; i++) {
        ev.push({ type: "move", from: i, to: i - 1 });
        nb[i - 1] = bits[i];
      }
      if (op === "SHL") {
        ev.push({ type: "fill", index: L, value: 0, kind: "zero" });
        nb[L] = 0;
      } else if (op === "ROL") {
        ev.push({ type: "fill", index: L, value: out, kind: "rotated" });
        nb[L] = out;
      } else {
        ev.push({ type: "fill", index: L, value: cf, kind: "carry-in" });
        nb[L] = cf;
      }
    } else {
      out = bits[L];
      ev.push({ type: "carry-out", index: L, bit: out });
      for (i = n - 2; i >= 0; i--) {
        ev.push({ type: "move", from: i, to: i + 1 });
        nb[i + 1] = bits[i];
      }
      if (op === "SHR") {
        ev.push({ type: "fill", index: 0, value: 0, kind: "zero" });
        nb[0] = 0;
      } else if (op === "SAR") {
        ev.push({ type: "fill", index: 0, value: bits[0], kind: "sign-copy" });
        nb[0] = bits[0];
      } else if (op === "ROR") {
        ev.push({ type: "fill", index: 0, value: out, kind: "rotated" });
        nb[0] = out;
      } else {
        ev.push({ type: "fill", index: 0, value: cf, kind: "carry-in" });
        nb[0] = cf;
      }
    }
    return { bits: nb, cf: out, events: ev };
  }
  /* Logically applies the events. Returns {value, cf}. */ function replay(steps, before) {
    var w = before.width || 8,
      bits = toBits(before.value, w),
      cf = before.cf ? 1 : 0;
    steps.forEach(function (st) {
      var old = bits.slice();
      st.forEach(function (e) {
        if (e.type === "carry-out") cf = old[e.index];
        else if (e.type === "move") bits[e.to] = old[e.from];
        else if (e.type === "fill") bits[e.index] = e.value;
        else if (e.type === "jump") {
          bits = toBits(e.value, w);
          cf = e.cf;
        }
      });
    });
    return { value: fromBits(bits), cf };
  }
  function buildEvents(op, count, width, before, after) {
    op = String(op).toUpperCase();
    if (op === "SAL") op = "SHL";
    if (!OPS[op] || (width !== 8 && width !== 16)) return null;
    if (!(count > 0)) return [];
    var bits = toBits(before.value, width),
      cf = before.cf ? 1 : 0,
      steps = [],
      k = Math.min(count, width),
      i,
      r;
    for (i = 0; i < k; i++) {
      r = stepOnce(op, bits, cf);
      bits = r.bits;
      cf = r.cf;
      steps.push(r.events);
    }
    /* count above width: stop animating, jump straight to the real final state */ if (count > width)
      steps.push([{ type: "jump", value: after.value, cf: after.cf ? 1 : 0 }]);
    /* shifts only: show the flag changes the simulator really produced (rotates never touch ZF/SF/PF) */ if (
      op.charAt(0) === "S"
    ) {
      var last = steps[steps.length - 1];
      ["zf", "sf", "pf"].forEach(function (f) {
        if (!!before[f] !== !!after[f])
          last.push({
            type: "flag-change",
            name: f.toUpperCase(),
            from: before[f] ? 1 : 0,
            to: after[f] ? 1 : 0,
          });
      });
    }
    var res = replay(steps, { value: before.value, cf: before.cf, width });
    if (res.value !== after.value || res.cf !== (after.cf ? 1 : 0)) {
      if (typeof console !== "undefined")
        console.warn("bitflow: replay mismatch", op, count, width, res, after);
      return null;
    }
    return steps;
  }
  var api = { buildEvents, replay };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.bitFlowCore = api;
})(typeof window !== "undefined" ? window : this);
/* bitflow-view.js - read-only bit-transfer view. Tap a register in the Registers card to see/replay the last shift or rotate.
   Never touches CPU state. Disable everything by setting ENABLED=false. */
/* bitflow-view.js - read-only bit-transfer view. Tap a register in the Registers card to see/replay the last shift or rotate.
   Never touches CPU state. Disable everything by setting ENABLED=false. */
/* bitflow-view.js - read-only bit-transfer view. Tap a register in the Registers card to see/replay the last shift or rotate.
   Never touches CPU state. Disable everything by setting ENABLED=false. */
/* bitflow-view.js - read-only bit-transfer view. Tap a register in the Registers card to see/replay the last shift or rotate.
   Never touches CPU state. Disable everything by setting ENABLED=false. */
(() => {
  "use strict";
  const ENABLED = true;
  if (!ENABLED || !self.bitFlowCore) return;
  const H = document.documentElement,
    $ = (id) => document.getElementById(id),
    T = (e, a) => (H.lang == "ar" ? a : e);
  const NM = ["ROL", "ROR", "RCL", "RCR", "SHL", "SHR", "SHL", "SAR"],
    LEFT = { SHL: 1, ROL: 1, RCL: 1 };
  const EX = {
    SHL: [
      "Every bit moves left. The top bit goes to CF and 0 enters on the right.",
      "كل بت يتحرك لليسار. البت الأعلى يذهب إلى CF ويدخل 0 من اليمين.",
    ],
    SHR: [
      "Every bit moves right. The lowest bit goes to CF and 0 enters on the left.",
      "كل بت يتحرك لليمين. البت الأدنى يذهب إلى CF ويدخل 0 من اليسار.",
    ],
    SAR: [
      "Every bit moves right. The lowest bit goes to CF and the sign bit is copied on the left.",
      "كل بت يتحرك لليمين. البت الأدنى يذهب إلى CF ويُنسخ بت الإشارة من اليسار.",
    ],
    ROL: [
      "Rotate left. The top bit wraps around to the right and a copy goes to CF.",
      "تدوير لليسار. البت الأعلى يلف إلى اليمين ونسخة منه تذهب إلى CF.",
    ],
    ROR: [
      "Rotate right. The lowest bit wraps around to the left and a copy goes to CF.",
      "تدوير لليمين. البت الأدنى يلف إلى اليسار ونسخة منه تذهب إلى CF.",
    ],
    RCL: [
      "Rotate left through CF. The top bit goes to CF and the old CF enters on the right.",
      "تدوير لليسار عبر CF. البت الأعلى يذهب إلى CF ويدخل CF القديم من اليمين.",
    ],
    RCR: [
      "Rotate right through CF. The lowest bit goes to CF and the old CF enters on the left.",
      "تدوير لليمين عبر CF. البت الأدنى يذهب إلى CF ويدخل CF القديم من اليسار.",
    ],
  };
  const R = { has: 0, o: 0, n: 0, w: 0, v0: 0, f0: 0, v1: 0, f1: 0, rm: 0, addr: -1 };
  /* settings: manual Lite choice always beats auto-detection */ const LK = "tke.bitflow.",
    ls = (k, v) => {
      try {
        if (v === undefined) return localStorage.getItem(LK + k);
        v === null ? localStorage.removeItem(LK + k) : localStorage.setItem(LK + k, v);
      } catch (e) {}
      return null;
    };
  let bq = 0,
    lastCS = 0,
    dtm = 0,
    dfn = null,
    seq = 0,
    lastChg = 0,
    fastC = 0,
    hasAny = 0,
    vw2 = null,
    manual = ls("lite"),
    speed = +ls("speed") || 1,
    prof = "full",
    broken = 0,
    fast = 0,
    lastRec = 0,
    probed = 0,
    anims = [];
  const rmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    fx = () => !rmo();
  const autoLite = () =>
    H.classList.contains("lite") ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4 ||
    !!(navigator.connection && navigator.connection.saveData) ||
    ls("probe") == "lite";
  const pick = () => (broken ? "simple" : H.classList.contains("lite") ? "lite" : "full");
  const P = document.createElement("div");
  P.id = "bfv";
  P.hidden = true;
  P.innerHTML =
    "<div class=bfh><span class=bft></span><span class=bfct></span><button type=button class=bfx aria-label=Close>×</button></div><div class=bfrow></div><div class=bfn><span class=bff data-f=ZF><i></i>ZF</span><span class=bff data-f=SF><i></i>SF</span><span class=bff data-f=PF><i></i>PF</span></div><div class=bfrd><span class=rb></span><span class=rh></span><span class=rd></span></div><div class=bfe></div><div class=bfo><span class=bfbt><button type=button class=bfre></button> <button type=button class=bfsk></button></span><label class=bfsl><span></span><select class=bfsp><option value=.5>0.5x<option value=1>1x<option value=2>2x</select></label></div><div class=bfk></div><div class=bfa aria-live=polite></div>";
  $("fl").after(P);
  /* discoverability: one calm hint line (until the first tap on a register) + a small lit-square badge on the register the last instruction changed */ const HN =
    document.createElement("div");
  HN.id = "bfhint";
  HN.innerHTML =
    "<span class=bfg><i></i><i></i><i></i><i></i></span><span class=bfht></span><button type=button class=bfhx>×</button>";
  P.after(HN);
  HN.querySelector(".bfhx").onclick = () => {
    HN.hidden = true;
  };
  const q = (s) => P.querySelector(s),
    row = q(".bfrow"),
    ct = q(".bfct"),
    ex = q(".bfe"),
    an = q(".bfa"),
    bre = q(".bfre"),
    bsk = q(".bfsk"),
    blt = document.createElement("button"),
    bsp = q(".bfsp");
  const bitsOf = (v, w) => Array.from({ length: w }, (_, i) => (v >> (w - 1 - i)) & 1),
    num = (a) => a.reduce((v, b) => v * 2 + b, 0);
  let w = 0,
    left = 1,
    pitch = 0,
    cols = 8,
    dd = 0,
    pool = [],
    occ = [],
    spare = null,
    cfEl = null,
    gh = [],
    gl = null,
    rp = [],
    ri = 0,
    cur = [],
    cfv = 0,
    S = null,
    S0 = null,
    tm = [],
    curOp = "",
    lastLbl = "",
    labs = [] /* the name under each bit */,
    chg = -1; /* how many bits the last plain instruction changed, -1 = a shift or rotate */
  const doneT = () => {
    ct.textContent =
      chg < 0 ? T("DONE", "تم") : T(chg + (chg == 1 ? " bit changed" : " bits changed"), "تغيّر: " + chg);
  };
  /* bursts of instructions: render only the last one, once */ const defer = (f) => {
    dfn = f;
    if (!dtm)
      dtm = setTimeout(() => {
        dtm = 0;
        const g = dfn;
        dfn = null;
        try {
          g();
        } catch (e) {}
      }, 60);
  };
  const at = (f, ms) =>
      tm.push(
        setTimeout(() => {
          try {
            f();
          } catch (e) {
            fail(e);
          }
        }, ms),
      ),
    X = (el, x, y) => {
      el.style.transform = "translate3d(" + x + "px," + (y || 0) + "px,0)";
    };
  let cfs = 0,
    y0 = 0,
    rowStep = 0,
    rows = 1;
  /* two rows of 8 for 16-bit; CF sits above (left-moving ops) or below (right-moving ops) the register */ const bpt =
      (s) => [(rows > 1 ? s & 7 : s) * pitch + (pitch - dd) / 2, y0 + (rows > 1 ? s >> 3 : 0) * rowStep],
    cpt = () => [(left ? 0 : (cols - 1) * pitch) + (pitch - cfs) / 2, left ? 0 : y0 + rows * rowStep];
  const quiet = (f) => {
    P.classList.add("nt");
    f();
    void P.offsetWidth;
    P.classList.remove("nt");
  };
  const setBit = (el, v) => {
    el.textContent = v;
    el.classList.toggle("on", !!v);
  };
  const flags = (f) => {
    for (const n of ["ZF", "SF", "PF"]) q("[data-f=" + n + "]").classList.toggle("on", !!f[n.toLowerCase()]);
  };
  const flOf = (f) => ({ zf: !!(f & 64), sf: !!(f & 128), pf: !!(f & 4) });
  function readout(b) {
    const v = num(b),
      s = b.join("").replace(/(\d{4})(?=\d)/g, "$1 ");
    q(".rb").textContent = "BIN " + s;
    q(".rh").textContent =
      "HEX " +
      v
        .toString(16)
        .toUpperCase()
        .padStart(b.length / 4, "0");
    q(".rd").textContent = "DEC " + v;
  }
  function setProf() {
    prof = pick();
    P.classList.toggle("fullp", prof == "full");
    P.classList.toggle("litep", prof == "lite");
    P.classList.toggle("rm", rmo());
  }
  let FLB = 0;
  const FLN = { 0: "CF", 2: "PF", 4: "AF", 6: "ZF", 7: "SF", 8: "TF", 9: "IF", 10: "DF", 11: "OF" };
  function build(nw, nl, force) {
    if (!force && w == nw && left == nl && pool.length) return;
    w = nw;
    left = nl;
    P.hidden = false;
    const W = row.clientWidth || 300;
    rows = w > 8 && W < 440 ? 2 : 1;
    cols = rows > 1 ? 8 : w;
    pitch = W / cols;
    dd = Math.min(60, pitch - 5);
    cfs = dd * 1.2;
    rowStep = dd + 15;
    y0 = left ? cfs + 4 : 0;
    P.style.setProperty("--d", dd + "px");
    row.style.height = cfs + 4 + rows * rowStep + "px";
    row.style.marginBottom = (prof == "full" ? dd * 1.2 : 4) + "px";
    row.innerHTML = "";
    pool = [];
    gh = [];
    rp = [];
    gl = null;
    const mk = (c, p, s) => {
        const e = document.createElement("i");
        e.className = c;
        e.style.width = e.style.height = s + "px";
        e.style.top = "0";
        X(e, p[0], p[1]);
        row.appendChild(e);
        return e;
      },
      lab = (t, x, y, wd, al) => {
        const l = document.createElement("i");
        l.className = "bfl";
        l.style.width = wd + "px";
        l.style.top = "0";
        l.style.textAlign = al;
        X(l, x, y);
        l.textContent = t;
        row.appendChild(l);
        return l;
      };
    labs = [];
    for (let i = 0; i < w; i++) {
      const p = bpt(i);
      if (prof != "lite") mk("bfso", p, dd);
      labs[i] = lab(
        FLB && w == 16 ? FLN[w - 1 - i] || "\u00B7" : "D" + (w - 1 - i),
        p[0] - (pitch - dd) / 2,
        p[1] + dd + 1,
        pitch,
        "center",
      );
    }
    {
      const c = cpt();
      lab("CF", left ? c[0] + cfs + 4 : c[0] - 28, c[1] + cfs / 2 - 5, 24, left ? "left" : "right");
    }
    if (prof == "full")
      for (let i = 0; i < 3; i++) {
        const g = mk("bfgh", [0, 0], dd);
        g.style.opacity = 0;
        gh.push(g);
      }
    /* fixed pools: 3 ghosts, 2 ripples, 1 glow */ for (let i = 0; i <= w; i++)
      pool.push(mk("bfb", bpt(Math.min(i, w - 1)), dd));
    cfEl = mk("bfc", cpt(), cfs);
    occ = pool.slice(0, w);
    spare = pool[w];
    if (prof == "full") {
      gl = mk("bfgl", [0, 0], dd + 6);
      gl.style.opacity = 0;
      for (let i = 0; i < 2; i++) {
        const r = mk("bfrp", [0, 0], cfs);
        r.style.opacity = 0;
        rp.push(r);
      }
    }
  }
  function layout(b, c) {
    quiet(() => {
      for (let i = 0; i < w; i++) {
        const e = pool[i];
        occ[i] = e;
        setBit(e, b[i]);
        X(e, ...bpt(i));
        e.style.opacity = 1;
        e.style.zIndex = "";
      }
      spare = pool[w];
      spare.style.opacity = 0;
      spare.style.zIndex = "";
      setBit(cfEl, c);
      X(cfEl, ...cpt());
      cfEl.style.opacity = 1;
    });
    cur = b.slice();
    cfv = c;
    readout(b);
  }
  const tgt = () =>
    R.addr >= 0
      ? "[" + hx(R.addr, 5) + "]"
      : R.w
        ? RN[MAP.indexOf(R.rm)]
        : R.rm < 4
          ? "ALCLDLBL".substr(R.rm * 2, 2)
          : "AHCHDHBH".substr((R.rm - 4) * 2, 2);
  const tileOf = () => (R.addr >= 0 ? -1 : MAP.indexOf(R.w ? R.rm : R.rm & 3));
  const setTxt = () => {
    ex.dir = LG == "ar" ? "rtl" : "ltr";
    ex.textContent = curOp
      ? T(EX[curOp][0], EX[curOp][1])
      : ex.dataset.h
        ? T(...JSON.parse(ex.dataset.h))
        : "";
    bre.textContent = T("↻ Replay", "↻ إعادة");
    bsk.textContent = T("Skip ⏭", "تخطي ⏭");
    q(".bfx").setAttribute("aria-label", T("Close", "إغلاق"));
    const l = pick() == "lite";
    blt.textContent = T("Lite animations: ", "أنميشن خفيف: ") + (l ? T("ON", "تشغيل") : T("OFF", "إيقاف"));
    blt.setAttribute("aria-pressed", l);
    q(".bfsl span").textContent = T("Speed", "السرعة");
    HN.querySelector(".bfht").textContent = T(
      "Tap any register to see its bits and how they change",
      "اضغط على أي مسجل لترى بتاته وكيف تتغير",
    );
  };
  const hint = (e, a) => {
    curOp = "";
    ex.dataset.h = JSON.stringify([e, a]);
    setTxt();
  };
  function announce() {
    if (!S0) return;
    an.textContent =
      lastLbl +
      " → " +
      S0.hex +
      "h, CF=" +
      S0.cf +
      (S0.sh ? ", ZF=" + +S0.fl.zf + ", SF=" + +S0.fl.sf + ", PF=" + +S0.fl.pf : "");
  }
  const stopAnims = () => {
    anims.slice().forEach((a) => {
      try {
        a.cancel();
      } catch (e) {}
    });
    anims = [];
  };
  function finish() {
    if (!S) return;
    tm.forEach(clearTimeout);
    tm = [];
    stopAnims();
    const f = S.final;
    S = null;
    layout(f.bits, f.cf);
    flags(f.fl);
    doneT();
    announce();
  }
  /* any rendering error: show the final state statically, drop to the simple profile, never block the program */ function fail(
    e,
  ) {
    try {
      tm.forEach(clearTimeout);
      tm = [];
      stopAnims();
      broken = 1;
      const f = S && S.final;
      S = null;
      if (f) {
        layout(f.bits, f.cf);
        flags(f.fl);
      }
      ct.textContent = "";
      announce();
    } catch (x) {}
    try {
      console.warn("bitflow-view", e);
    } catch (x) {}
  }
  function probe(done) {
    return done();
    let n = 0,
      t0 = 0;
    const tick = (t) => {
      if (!t0) t0 = t;
      n++;
      if (t - t0 < 400 && !document.hidden) return requestAnimationFrame(tick);
      if (!document.hidden && n > 3) ls("probe", ((n - 1) * 1e3) / (t - t0) < 45 ? "lite" : "ok");
      done();
    };
    requestAnimationFrame(tick);
  }
  function play(op, count, width, before, after) {
    if (!probed) {
      probed = 1;
      P.hidden = false;
      return probe(() => play(op, count, width, before, after));
    }
    try {
      finish();
      setProf();
      vw2 = null;
      chg = -1;
      curOp = op;
      ex.dataset.h = "";
      const steps = bitFlowCore.buildEvents(op, count, width, before, after),
        inst = fast || document.hidden;
      fast = 0;
      FLB = 0;
      build(width, LEFT[op] ? 1 : 0, 1);
      lastLbl = op + " " + tgt() + ", " + count;
      q(".bft").textContent = lastLbl;
      setTxt();
      bre.disabled = false;
      bsk.disabled = false;
      const fb = bitsOf(after.value, width),
        fl = { zf: after.zf, sf: after.sf, pf: after.pf };
      S0 = {
        hex: after.value
          .toString(16)
          .toUpperCase()
          .padStart(width / 4, "0"),
        cf: after.cf ? 1 : 0,
        fl,
        sh: op[0] == "S",
      };
      layout(bitsOf(before.value, width), before.cf ? 1 : 0);
      flags(before);
      if (inst || !steps || !steps.length) {
        layout(fb, after.cf ? 1 : 0);
        flags(fl);
        ct.textContent = inst ? T("DONE", "تم") : steps ? T("NO MOVE", "لا حركة") : "";
        announce();
        return;
      }
      S = { steps, k: 0, final: { bits: fb, cf: after.cf ? 1 : 0, fl } };
      ct.textContent = "";
      at(next, (fx() ? 450 : 100) / speed);
    } catch (e) {
      fail(e);
    }
  }
  function next() {
    if (!S) return;
    const s = S.steps[S.k],
      n = S.steps.length;
    ct.textContent = n > 1 ? T("STEP ", "الخطوة ") + (S.k + 1) + "/" + n : "";
    doStep(s, () => {
      if (!S) return;
      S.k++;
      if (S.k >= n) {
        S = null;
        ct.textContent = T("DONE", "تم");
        announce();
      } else at(next, (fx() ? 250 : 100) / speed);
    });
  }
  function doStep(s, cb) {
    try {
      (rmo() ? stepRM : prof == "full" ? stepFull : stepSimple)(s, cb);
    } catch (e) {
      fail(e);
    }
  }
  function parse(s) {
    const r = { out: -1, mv: [], fill: null, jump: null, fc: [], nc: cur.slice(), cfn: cfv };
    for (const e of s) {
      if (e.type == "carry-out") {
        r.out = e.index;
        r.cfn = e.bit;
      } else if (e.type == "move") {
        r.mv.push(e);
        r.nc[e.to] = cur[e.from];
      } else if (e.type == "fill") {
        r.fill = e;
        r.nc[e.index] = e.value;
      } else if (e.type == "jump") r.jump = e;
      else if (e.type == "flag-change") r.fc.push(e);
    }
    return r;
  }
  const endStep = (p, no, sp, cb) => {
    occ = no;
    spare = sp;
    for (const e of pool) e.style.zIndex = "";
    cur = p.nc;
    cfv = p.cfn;
    readout(p.nc);
    for (const e of p.fc) q("[data-f=" + e.name + "]").classList.toggle("on", !!e.to);
    cb();
  };
  /* ---- reduced motion: no movement, 120ms crossfade on changed cells ---- */ function stepRM(s, cb) {
    const p = parse(s),
      o = cur.slice(),
      oc = cfv;
    if (p.jump) {
      p.nc = bitsOf(p.jump.value, w);
      p.cfn = p.jump.cf;
    }
    layout(p.nc, p.cfn);
    for (let i = 0; i < w; i++)
      if (p.nc[i] != o[i]) anim(pool[i], [{ opacity: 0.3 }, { opacity: 1 }], { duration: 120 }, 1);
    if (p.cfn != oc) anim(cfEl, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 120 }, 1);
    for (const e of p.fc) q("[data-f=" + e.name + "]").classList.toggle("on", !!e.to);
    at(cb, 220);
  }
  /* ---- 2A simple / lite profile: one CSS transition on transform per bit ---- */ function stepSimple(
    s,
    cb,
  ) {
    const p = parse(s);
    if (p.jump) {
      layout(bitsOf(p.jump.value, w), p.jump.cf);
      at(cb, 400 / speed);
      return;
    }
    const { out, mv, fill } = p,
      no = occ.slice(),
      d = 300 / speed;
    let sp = spare;
    for (const m of mv) {
      const el = occ[m.from];
      no[m.to] = el;
      X(el, ...bpt(m.to));
    }
    const oel = occ[out];
    X(oel, ...cpt());
    at(() => {
      if (!S) return;
      if (fill) {
        const f = spare;
        quiet(() => {
          X(f, ...bpt(fill.index));
          setBit(f, fill.value);
          f.style.opacity = 0;
        });
        f.style.opacity = 1;
        no[fill.index] = f;
      }
      setBit(cfEl, p.cfn);
      oel.style.opacity = 0;
      sp = oel;
      endStep(p, no, sp, () => at(cb, 220 / speed));
    }, d);
  }
  /* ---- full profile: Web Animations, transform + opacity only ---- */ const TN = 48,
    TPL = (() => {
      const sm = (t) => t * t * t * (t * (6 * t - 15) + 10),
        cl = (u) => Math.max(0, Math.min(1, u)),
        pf = (t) => sm(t) + 0.03 * Math.sin(Math.PI * cl((t - 0.55) / 0.45)) ** 2,
        v = [];
      let vm = 0;
      const a = [];
      for (let i = 0; i < TN; i++) {
        const t = i / (TN - 1);
        v.push(Math.abs(pf(Math.min(1, t + 0.001)) - pf(Math.max(0, t - 0.001))) / 0.002);
        vm = Math.max(vm, v[i]);
      }
      for (let i = 0; i < TN; i++) {
        const t = i / (TN - 1),
          k = v[i] / vm;
        a.push({ t, p: pf(t), sx: 1 + 0.07 * k, sy: 1 - 0.05 * k });
      }
      return a;
    })();
  /* eased progress, soft overshoot, mild speed-based stretch */ const ease = (u) =>
    u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  const kfWave = (a, b, g) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      /* low hop; almost flat under the CF box, higher when the bit goes to the other row */
      lift = dy ? dd * 0.9 : left && b[1] == y0 && b[0] < cfs ? 3 : dd * 0.3,
      sg = dx < 0 ? -1 : 1;
    /* smooth arc: sine lift, light tilt, soft landing squash */ return TPL.map((k) => {
      const s = Math.sin(Math.PI * k.t),
        u = k.t > 0.8 ? Math.sin((Math.PI * (k.t - 0.8)) / 0.2) ** 2 : 0,
        sc = 1 + 0.05 * s;
      return {
        offset: k.t,
        transform:
          "translate3d(" +
          (a[0] + dx * k.p) +
          "px," +
          (a[1] + dy * k.p - lift * s) +
          "px,0) rotate(" +
          sg * 3 * s +
          "deg) scale(" +
          sc * k.sx * (1 + 0.04 * u) +
          "," +
          sc * k.sy * (1 - 0.05 * u) +
          ")",
        ...(g ? { opacity: 0.4 * (1 - k.t) } : {}),
      };
    });
  };
  /* to CF: straight, the digit stays upright and grows to the size of the CF box */ const kfPath = (a, b) =>
    Array.from({ length: 28 }, (_, i) => {
      const t = i / 27,
        u = ease(t);
      return {
        offset: t,
        opacity: 1,
        transform:
          "translate3d(" +
          (a[0] + (b[0] - a[0]) * u) +
          "px," +
          (a[1] + (b[1] - a[1]) * u) +
          "px,0) scale(" +
          (1 + 0.2 * u) +
          ")",
      };
    });
  /* the old CF: along the free strip beside the register, then into its place */ const kfRail = (a, b) =>
    Array.from({ length: TN }, (_, i) => {
      const t = i / (TN - 1),
        u = ease(t);
      return {
        offset: t,
        opacity: i ? 1 : 0,
        transform:
          "translate3d(" + (a[0] + (b[0] - a[0]) * u) + "px," + (a[1] + (b[1] - a[1]) * u ** 4) + "px,0)",
      };
    });
  const kfUnder = (a, b) => {
    const cy = Math.max(a[1], b[1]) + dd * 2.4 + (rows - 1) * rowStep * 0.5,
      cm = (a[0] + b[0]) / 2;
    return Array.from({ length: TN }, (_, i) => {
      const t = i / (TN - 1),
        u = ease(t),
        m = 1 - u;
      return {
        offset: t,
        transform:
          "translate3d(" +
          (m * m * a[0] + 2 * u * m * cm + u * u * b[0]) +
          "px," +
          (m * m * a[1] + 2 * u * m * cy + u * u * b[1]) +
          "px,0) scale(" +
          (1 + 0.15 * Math.sin(Math.PI * u)) +
          ")",
      };
    });
  };
  /* curved path under the register */ const anim = (el, kf, o, nowc) => {
    const a = el.animate(kf, { fill: "backwards", easing: "linear", ...o });
    anims.push(a);
    if (!nowc) el.style.willChange = "transform";
    a.onfinish = a.oncancel = () => {
      el.style.willChange = "";
      const i = anims.indexOf(a);
      if (i >= 0) anims.splice(i, 1);
    };
    return a;
  };
  function stepFull(s, cb) {
    const p = parse(s);
    if (p.jump) {
      layout(bitsOf(p.jump.value, w), p.jump.cf);
      at(cb, 400 / speed);
      return;
    }
    const { out, mv, fill } = p,
      sp = speed,
      no = occ.slice(),
      oel = occ[out],
      x0 = bpt(out),
      cx = cpt(),
      ci = cx.map((v) => v + (cfs - dd) / 2) /* a bit in the middle of the CF box */,
      T1 = 260 / sp,
      T2 = T1 + 110 / sp /* the outgoing bit leaves first, then the others move */,
      Dm = 640 / sp,
      Da = 560 / sp,
      Du = 860 / sp,
      st = Math.min(55, 280 / Math.max(1, mv.length - 1)) / sp,
      rot = fill && fill.kind == "rotated",
      thr = fill && fill.kind == "carry-in",
      tr = (q, k) => "translate3d(" + q[0] + "px," + q[1] + "px,0) scale(" + k + ")";
    let end = T1 + Da,
      ns = oel,
      g = 0;
    X(gl, x0[0] - 3, x0[1] - 3);
    anim(gl, [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0.25 }], { duration: 300 / sp }, 1);
    /* highlight pulse on the outgoing bit */ mv.forEach((m, j) => {
      const el = occ[m.from],
        a = bpt(m.from),
        b = bpt(m.to),
        d = T2 + j * st;
      no[m.to] = el;
      X(el, ...b);
      anim(el, kfWave(a, b), { duration: Dm, delay: d });
      end = Math.max(end, d + Dm);
      if (g < 3 && cur[m.from]) {
        const e = gh[g++];
        X(e, ...b);
        anim(e, kfWave(a, b, 1), { duration: Dm, delay: d + 90 / sp });
      }
    });
    /* ghost trails: 3 reused nodes */ if (rot) {
      const xf = bpt(fill.index),
        c = spare;
      X(oel, ...xf);
      oel.style.zIndex = 3;
      anim(oel, kfUnder(x0, xf), { duration: Du, delay: T1 });
      no[fill.index] = oel;
      /* outgoing bit under the register to the far end */ setBit(c, fill.value);
      c.style.opacity = 0;
      c.style.zIndex = 4;
      X(c, ...ci);
      anim(c, kfPath(x0, ci), { duration: Da, delay: T1, fill: "none" });
      ns = c;
      end = Math.max(end, T1 + Du);
    } /* a copy goes to CF */ else {
      X(oel, ...ci);
      oel.style.opacity = 0;
      oel.style.zIndex = 4;
      anim(oel, kfPath(x0, ci), { duration: Da, delay: T1 });
      if (thr) {
        const c = spare,
          xf = bpt(fill.index);
        setBit(c, fill.value);
        c.style.opacity = 1;
        X(c, ...xf);
        c.style.zIndex = 3;
        anim(c, kfRail(ci, xf), { duration: Du, delay: T1 });
        anim(cfEl, [{ opacity: 1 }, { opacity: 0.3 }], { duration: 200 / sp, delay: T1, fill: "none" }, 1);
        no[fill.index] = c;
        end = Math.max(end, T1 + Du);
      } /* the old CF enters at the other end */ else if (fill) {
        const c = spare,
          xf = bpt(fill.index),
          sa = fill.kind == "sign-copy",
          ds = (sa ? 420 : 480) / sp,
          /* SAR: the sign bit stays and a copy of it moves on. Shift: a 0 comes in from the edge behind the last bit */
          d0 = sa ? T2 : T2 + mv.length * st + Dm * 0.2,
          xe = [xf[0] + (left ? 0.7 : -0.7) * pitch, xf[1]];
        setBit(c, fill.value);
        c.style.opacity = 1;
        X(c, ...xf);
        anim(
          c,
          sa
            ? [{ transform: tr(xf, 1) }, { offset: 0.45, transform: tr(xf, 1.12) }, { transform: tr(xf, 1) }]
            : [
                { opacity: 0, transform: tr(xe, 0.8), easing: "cubic-bezier(.2,.8,.2,1)" },
                { opacity: 1, transform: tr(xf, 1) },
              ],
          { duration: ds, delay: d0 },
        );
        no[fill.index] = c;
        end = Math.max(end, d0 + ds);
      }
    }
    at(
      () => {
        if (!S) return;
        setBit(cfEl, p.cfn);
        const r = rp[ri++ % 2];
        X(r, ...cx);
        anim(
          r,
          [
            { transform: tr(cx, 0.8), opacity: 0.5 },
            { transform: tr(cx, 1.9), opacity: 0 },
          ],
          { duration: 600 / sp, easing: "ease-out" },
          1,
        );
        /* ripple ring from a 2-node pool */ anim(
          cfEl,
          [{ transform: tr(cx, 1) }, { transform: tr(cx, 1.14) }, { transform: tr(cx, 1) }],
          { duration: 420 / sp, easing: "ease-in-out" },
          1,
        );
      },
      T1 + Da - 30 / sp,
    );
    at(
      () => {
        if (!S) return;
        endStep(p, no, ns, () => at(cb, 200 / sp));
      },
      end + 20 / sp,
    );
  }
  /* public hook target: stores numbers only. Plays only when the view is open and the program is not free-running. Rate guard: >2 instr/s shows the final state instantly. */ self.bitFlow =
    {
      on: true,
      play,
      rec(o, n, wd, v0, f0, v1, f1, rm, addr) {
        const t = performance.now();
        fast = t - lastRec < 500;
        lastRec = t;
        R.seq = seq;
        hasAny = 1;
        R.o = o;
        R.n = n;
        R.w = wd;
        R.v0 = v0;
        R.f0 = f0;
        R.v1 = v1;
        R.f1 = f1;
        R.rm = rm;
        R.addr = addr;
        R.has = 1;
        if (!P.hidden && !run)
          try {
            fast
              ? defer(() => {
                  fast = 0;
                  playR();
                })
              : playR();
          } catch (e) {}
      },
    };
  const fo = (f) => ({ cf: f & 1, ...flOf(f) });
  function playR() {
    if (!R.has) return;
    {
      const t = tileOf();
      if (t >= 0) {
        SEEN[t] = CSEQ[t];
        badges();
      }
    }
    const wd = R.w ? 16 : 8;
    play(NM[R.o], R.n, wd, { value: R.v0, ...fo(R.f0) }, { value: R.v1, ...fo(R.f1) });
  }
  function showReg(i) {
    finish();
    setProf();
    vw2 = null;
    chg = -1;
    P.hidden = false;
    FLB = i == 13;
    build(16, 1, 1);
    q(".bft").textContent = RN[i];
    layout(bitsOf(rget(i), 16), F & 1);
    flags(flOf(F));
    ct.textContent = "";
    bre.disabled = bsk.disabled = !hasAny;
    hint(
      hasAny
        ? "This register has not changed yet. Press Replay for the last change."
        : "Run an instruction that changes a register, then tap it.",
      hasAny ? "لم يتغير هذا المسجل بعد. اضغط إعادة لآخر تغيير." : "نفّذ أمراً يغيّر مسجلاً ثم اضغط عليه.",
    );
  }
  /* ---- any other instruction that changes a register: only the changed bits flip (0 fades into 1, 1 fades into 0) ---- */ const TRACK_RUN = true;
  /* false = do not record changes while the program free-runs */ const CV0 = new Uint16Array(14),
    CV1 = new Uint16Array(14),
    CF0 = new Uint16Array(14),
    CF1 = new Uint16Array(14),
    CSEQ = new Float64Array(14),
    SEEN = new Float64Array(14),
    B = new Uint16Array(12),
    TI = [],
    TS = [];
  MAP.forEach((m, i) => (TI[m] = i));
  SM.forEach((m, i) => (TS[m] = 8 + i));
  function showChange(i) {
    if (!CSEQ[i]) return showReg(i);
    if (!probed) {
      probed = 1;
      P.hidden = false;
      return probe(() => showChange(i));
    }
    try {
      finish();
      setProf();
      vw2 = { i };
      SEEN[i] = CSEQ[i];
      badges();
      const v0 = CV0[i],
        v1 = CV1[i],
        f0 = CF0[i],
        f1 = CF1[i],
        inst = fastC || document.hidden;
      fastC = 0;
      FLB = i == 13;
      build(16, 1, 1);
      lastLbl = RN[i];
      q(".bft").textContent = RN[i] + "   " + hx(v0, 4) + " → " + hx(v1, 4);
      bre.disabled = false;
      bsk.disabled = false;
      hint(
        "Only the changed bits flip: a 0 turns into 1, a 1 turns into 0.",
        "تنقلب البتات المتغيرة فقط: الصفر يصبح 1 والواحد يصبح 0.",
      );
      const fb = bitsOf(v1, 16),
        fl = flOf(f1);
      let n = 0;
      for (let k = 0; k < 16; k++) if (((v0 ^ v1) >> k) & 1) n++;
      chg = n;
      /* the names of the changed bits stay marked until the next instruction */
      labs.forEach((l, k) => l.classList.toggle("ch", !!(((v0 ^ v1) >> (15 - k)) & 1)));
      S0 = { hex: hx(v1, 4), cf: f1 & 1, fl, sh: true };
      layout(bitsOf(v0, 16), f0 & 1);
      flags(flOf(f0));
      if (inst || (!n && (f0 & 1) == (f1 & 1))) {
        layout(fb, f1 & 1);
        flags(fl);
        doneT();
        announce();
        return;
      }
      S = { steps: [0], k: 0, final: { bits: fb, cf: f1 & 1, fl } };
      doneT();
      at(() => doChange(v0, v1, f0, f1), (fx() ? 350 : 100) / speed);
    } catch (e) {
      fail(e);
    }
  }
  function doChange(v0, v1, f0, f1) {
    const a = bitsOf(v0, 16),
      b = bitsOf(v1, 16),
      sp = speed,
      idx = [];
    /* from D0 upwards, the way a carry travels */
    for (let i = 15; i >= 0; i--) if (a[i] != b[i]) idx.push(i);
    const c1 = f1 & 1,
      cfc = (f0 & 1) != c1,
      D = 560 / sp,
      st = Math.min(55, 420 / Math.max(1, idx.length - 1)) / sp,
      fl = flOf(f1);
    const done = () => {
      if (!S) return;
      cur = b;
      cfv = c1;
      readout(b);
      flags(fl);
      S = null;
      doneT();
      announce();
    };
    if (rmo()) {
      layout(b, c1);
      idx.forEach((i) => anim(pool[i], [{ opacity: 0.3 }, { opacity: 1 }], { duration: 120 }, 1));
      if (cfc) anim(cfEl, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 120 }, 1);
      return at(done, 220);
    }
    if (prof != "full") {
      idx.forEach((i) => setBit(pool[i], b[i]));
      if (cfc) setBit(cfEl, c1);
      return at(done, 350 / sp);
    }
    const tr = (p, k) => "translate3d(" + p[0] + "px," + p[1] + "px,0) scale(" + k + ")",
      flip = (el, p, nv, d) => {
        /* the tile turns over like a card; the new digit is on its other side */
        const at_ = "translate3d(" + p[0] + "px," + p[1] + "px,0) perspective(" + dd * 6 + "px) ",
          k = (o, deg, sc, e) => ({
            offset: o,
            transform: at_ + "rotateX(" + deg + "deg) scale(" + sc + ")",
            easing: e,
          });
        anim(
          el,
          [
            k(0, 0, 1, "ease-in"),
            k(0.4, 90, 1.08, "step-end"),
            k(0.401, -90, 1.08, "ease-out"),
            k(0.78, 0, 1.12, "ease-in-out"),
            k(1, 0, 1),
          ],
          { duration: D, delay: d },
        );
        at(
          () => {
            if (S) setBit(el, nv);
          },
          d + D * 0.4,
        );
      };
    idx.forEach((i, j) => flip(pool[i], bpt(i), b[i], j * st));
    let end = (idx.length ? (idx.length - 1) * st : 0) + D;
    if (cfc) {
      const d = idx.length ? (idx.length - 1) * st * 0.5 : 0;
      flip(cfEl, cpt(), c1, d);
      end = Math.max(end, d + D);
    }
    at(done, end + 40 / sp);
  }
  const put = (t, x, y, f) => {
    CV0[t] = x;
    CV1[t] = y;
    CF0[t] = f;
    CF1[t] = F;
    CSEQ[t] = seq;
    hasAny = 1;
  };
  function badges() {
    bq = 0;
    const rs = $("regs").children;
    for (let i = 0; i < 14 && i < rs.length; i++) {
      const on = CSEQ[i] > 0 && SEEN[i] < CSEQ[i] && rget(i) === CV1[i];
      rs[i].classList.toggle("bfnew", on);
      rs[i].classList.toggle("bfnow", on && CSEQ[i] === lastCS);
    }
  }
  function diff(f) {
    let pr = -1;
    if (!bq) {
      bq = 1;
      requestAnimationFrame(badges);
    }
    lastCS = seq;
    for (let k = 0; k < 8; k++)
      if (B[k] !== r[k]) {
        const t = TI[k];
        put(t, B[k], r[k], f);
        if (pr < 0 || t < pr) pr = t;
      }
    for (let k = 0; k < 4; k++)
      if (B[8 + k] !== s[k]) {
        const t = TS[k];
        put(t, B[8 + k], s[k], f);
        if (pr < 0 || t < pr) pr = t;
      }
    if (F !== f) {
      put(13, f, F, f);
      if (pr < 0) pr = 13;
    }
    if (pr < 0 || run || R.seq == seq || P.hidden) return;
    const t = performance.now();
    fastC = t - lastChg < 500;
    lastChg = t;
    {
      if (fastC)
        defer(() => {
          fastC = 0;
          showChange(pr);
        });
      else showChange(pr);
    }
  } /* shifts/rotates already animate themselves */
  /* a new program starts a new story: forget old change records so only registers this program touches get a badge */ function clearChanges() {
    CSEQ.fill(0);
    SEEN.fill(0);
    lastCS = 0;
    badges();
  }
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest && e.target.closest("#asr,#asb,#ld"))
        try {
          clearChanges();
        } catch (x) {}
    },
    true,
  );
  resetBefore.push(() => {
    try {
      clearChanges();
    } catch (x) {}
  });
  {
    let track = false,
      f = 0;
    const b = B;
    stepBefore.push(() => {
      seq++;
      track = !run || TRACK_RUN;
      if (!track) return;
      f = F;
      b[0] = r[0];
      b[1] = r[1];
      b[2] = r[2];
      b[3] = r[3];
      b[4] = r[4];
      b[5] = r[5];
      b[6] = r[6];
      b[7] = r[7];
      b[8] = s[0];
      b[9] = s[1];
      b[10] = s[2];
      b[11] = s[3];
    });
    stepAfter.push(() => {
      if (!track) return;
      if (
        F !== f ||
        b[0] !== r[0] ||
        b[1] !== r[1] ||
        b[2] !== r[2] ||
        b[3] !== r[3] ||
        b[4] !== r[4] ||
        b[5] !== r[5] ||
        b[6] !== r[6] ||
        b[7] !== r[7] ||
        b[8] !== s[0] ||
        b[9] !== s[1] ||
        b[10] !== s[2] ||
        b[11] !== s[3]
      )
        try {
          diff(f);
        } catch (e) {}
    });
  }
  $("regs").addEventListener("click", (e) => {
    const d = e.target.closest("#regs>div");
    if (!d) return;
    const i = [...$("regs").children].indexOf(d);
    if (i < 0 || i >= RN.length) return;
    try {
      if (R.has && i == tileOf() && R.seq >= CSEQ[i]) {
        fast = 0;
        playR();
      } else if (CSEQ[i]) {
        fastC = 0;
        showChange(i);
      } else showReg(i);
    } catch (x) {
      fail(x);
    }
  });
  bre.onclick = () => {
    try {
      fast = 0;
      fastC = 0;
      vw2 ? showChange(vw2.i) : playR();
    } catch (x) {
      fail(x);
    }
  };
  bsk.onclick = () => {
    try {
      finish();
    } catch (x) {
      fail(x);
    }
  };
  q(".bfx").onclick = () => {
    try {
      finish();
    } catch (x) {}
    P.hidden = true;
  };
  blt.onclick = () => {
    broken = 0;
    setTxt();
    try {
      fast = 0;
      fastC = 0;
      !P.hidden && (vw2 ? showChange(vw2.i) : R.has && playR());
    } catch (x) {
      fail(x);
    }
  };
  bsp.value = String(speed);
  bsp.onchange = () => {
    speed = +bsp.value || 1;
    ls("speed", String(speed));
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden)
      try {
        finish();
      } catch (e) {
        fail(e);
      }
  });
  new MutationObserver(setTxt).observe(H, { attributes: true, attributeFilter: ["lang"] });
  setTxt();
  addEventListener("resize", () => {
    if (!P.hidden && !S && cur.length) {
      const b = cur.slice(),
        c = cfv;
      build(b.length, left, 1);
      layout(b, c);
    }
  });
})();
(() => {
  const H = document.documentElement;
  new MutationObserver(() => {
    tmWg();
  }).observe(H, { attributes: true, attributeFilter: ["data-view"] });
})();
/* Reset registers: small button inside the Registers header (next to the +/- mark). Two presses (within 4 s) reset registers, flags, SP and IP to their power-on defaults; memory, ports and LEDs are kept */
(() => {
  const rg = document.getElementById("regs");
  if (!rg) return;
  const sm = rg.closest("details") && rg.closest("details").querySelector(":scope>summary");
  if (!sm) return;
  const H = document.documentElement,
    ar = () => H.lang == "ar";
  delete sm.dataset.ar;
  delete sm.dataset.en;
  sm.classList.add("rgs");
  const sp = document.createElement("span");
  sp.dataset.en = "Registers";
  sp.dataset.ar = "المسجلات";
  sp.textContent = ar() ? sp.dataset.ar : sp.dataset.en;
  const b = document.createElement("button");
  b.type = "button";
  b.id = "rgr";
  sm.textContent = "";
  sm.append(sp, b);
  let arm = 0,
    tm = 0;
  const label = () => {
    b.textContent = arm
      ? ar()
        ? "\u062A\u0623\u0643\u064A\u062F\u061F"
        : "Sure?"
      : "\u21BA " + (ar() ? "\u062A\u0647\u064A\u0626\u0629" : "Reset");
    b.title = arm
      ? ar()
        ? "\u0627\u0636\u063A\u0637 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0644\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u0633\u062C\u0644\u0627\u062A"
        : "Press again to reset the registers"
      : ar()
        ? "\u062A\u0647\u064A\u0626\u0629 \u0627\u0644\u0645\u0633\u062C\u0644\u0627\u062A \u0648\u0627\u0644\u0640 flags \u0644\u0644\u0642\u064A\u0645 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629 (\u0627\u0644\u0630\u0627\u0643\u0631\u0629 \u062A\u0628\u0642\u0649)"
        : "Reset registers and flags to defaults (memory is kept)";
    b.setAttribute("aria-label", b.title);
  };
  const disarm = () => {
    arm = 0;
    clearTimeout(tm);
    b.classList.remove("arm");
    label();
  };
  const beep = () => {
    try {
      const ac = window.m86S && window.m86S();
      if (!ac) return;
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime;
      [
        [784, 0],
        [523, 0.08],
      ].forEach(([f, d]) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(1e-4, t + d);
        g.gain.linearRampToValueAtTime(0.07, t + d + 0.008);
        g.gain.exponentialRampToValueAtTime(1e-4, t + d + 0.22);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t + d);
        o.stop(t + d + 0.25);
      });
    } catch (e) {}
  };
  b.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!arm) {
      arm = 1;
      b.classList.add("arm");
      label();
      tm = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    run = 0;
    r.fill(0);
    s.fill(0);
    r[4] = 16382;
    ip = 8192;
    F = 2;
    st = "i";
    cmd = "";
    buf = "";
    ex = "";
    vw = 0;
    pq = 0;
    note = MON0;
    ui();
    beep();
  };
  b.addEventListener("keydown", (e) => e.stopPropagation());
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (arm && !b.contains(e.target)) disarm();
    },
    true,
  );
  new MutationObserver(() => {
    sp.textContent = ar() ? sp.dataset.ar : sp.dataset.en;
    disarm();
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  label();
})();
/* ---- lazy parts: edu / asm / lab load only when the user enters them ---- */
(() => {
  const L = {},
    P = {};
  const done = (n) => {
    L[n] = 2;
    try {
      setLang(LG);
    } catch (e) {}
  };
  window.__lz = done;
  const load = (n) => {
    if (L[n] === 2) return Promise.resolve();
    if (P[n]) return P[n];
    return (P[n] = new Promise((ok, no) => {
      const s = document.createElement("script"),
        i = document.querySelector('script[data-part="' + n + '"]');
      if (i) s.text = i.textContent;
      else s.src = n + ".js";
      s.onload = () => {
        L[n] = 2;
        ok();
      };
      s.onerror = () => {
        delete P[n];
        no(new Error("part " + n));
      };
      document.head.appendChild(s);
      if (i) {
        L[n] = 2;
        ok();
      }
    }));
  };
  window.tkeLoad = load;
  const need = (e) => {
    const c = e.target && e.target.closest && e.target.closest("#ttm,.chip[data-go]");
    if (!c) return "";
    if (c.id == "ttm") return "edu";
    const k = c.dataset.go;
    return k == "edu" || k == "asm" || k == "lab" ? k : "";
  };
  document.addEventListener(
    "click",
    (e) => {
      if (!e.isTrusted) return;
      const n = need(e);
      if (!n || L[n] === 2) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const c = e.target.closest("#ttm,.chip[data-go]");
      load(n)
        .then(() => c.click())
        .catch(() => {});
    },
    true,
  );
  if (TM) load("edu").catch(() => {});
  if (/^#asm=/.test(location.hash)) load("asm").catch(() => {});
  addEventListener("hashchange", () => {
    if (/^#asm=/.test(location.hash)) load("asm").catch(() => {});
  });
})();

/* ===== Stack view inside the Memory card, with PUSH / POP animation ===== */
(() => {
  const m = $("mem"),
    mh = $("mh"),
    card = m && m.closest("details");
  if (!card) return;
  const H = document.documentElement,
    BASE = 16382,
    lab = new Map(),
    N = "AX CX DX BX SP BP SI DI".split(" "),
    SG = "ES CS SS DS".split(" ");
  const bar = document.createElement("div");
  bar.className = "stkbar";
  bar.dir = "ltr";
  bar.innerHTML =
    "<button type=button class=on data-v=m>Memory</button><button type=button data-v=s>Stack <b></b></button>";
  const box = document.createElement("div");
  box.id = "stk";
  box.dir = "ltr";
  box.hidden = true;
  box.innerHTML =
    "<div class=sx><span class=sh></span><span class=sc></span><button type=button class=sa disabled></button></div><div class=sl></div>";
  mh.before(bar);
  m.after(box);
  const head = box.querySelector(".sh"),
    cap = box.querySelector(".sc"),
    again = box.querySelector(".sa"),
    list = box.lastChild,
    badge = bar.querySelector("b");
  const lbl = () => (again.textContent = "↻ " + (H.lang == "ar" ? "إعادة" : "Replay"));
  lbl();
  new MutationObserver(() => {
    lbl();
    if (now && !playing) draw(now);
  }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  let view = "m",
    auto = true,
    old = null,
    wasRun = false;
  const show = (v) => {
    view = v;
    box.hidden = v != "s";
    card.classList.toggle("stk", v == "s");
    bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v == v));
  };
  bar.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    auto = b.dataset.v == "s";
    if (!auto && playing) {
      stop();
      stale = true;
      draw(now);
    }
    show(b.dataset.v);
    if (b.dataset.v == "s" && stale && last.length) play();
  };
  /* reading the stack at any SP (words stay in RAM after POP, so the "before" picture can be rebuilt) */
  const read = (sp = r[4], ss = s[2]) => {
    const d = BASE - sp,
      n = d >= 0 && d <= 128 ? d >> 1 : 8,
      it = [];
    for (let i = 0; i < n; i++) {
      const o = (sp + 2 * i) & 65535,
        a = A(ss, o);
      it.push({ a, o, v: hx(rw(a), 4), l: lab.get(a) || "" });
    }
    return { sp, ss, it, std: d >= 0 && d <= 128 };
  };
  let queue = [],
    last = [],
    stale = true,
    playing = false,
    back = false;
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest && e.target.closest("#asq")) back = true;
    },
    true,
  );
  /* record every PUSH / POP, also during Run and Continue */
  let sp = 0,
    ss = 0,
    o = 0,
    g = 0;
  stepBefore.push(() => {
    let a = A(s[1], ip);
    sp = r[4];
    ss = s[2];
    while ([38, 46, 54, 62, 240, 242, 243].includes(M[a])) a++;
    o = M[a];
    g = (M[a + 1] >> 3) & 7;
  });
  stepAfter.push(() => {
    const d = ((sp - r[4]) << 16) >> 16;
    const isPush =
        (o >= 80 && o < 88) ||
        (o < 32 && (o & 7) == 6) ||
        [96, 104, 106, 154, 156, 204, 205, 206, 232].includes(o) ||
        (o == 255 && (g == 2 || g == 3 || g == 6)),
      isPop =
        (o >= 88 && o < 96) ||
        (o < 32 && (o & 7) == 7) ||
        [97, 143, 157, 194, 195, 202, 203, 207].includes(o);
    if (d && (d > 0 ? isPush : isPop && !(d & 1 && o != 194 && o != 202)) && s[2] == ss) {
      const push = d > 0;
      let k = Math.abs(d) >> 1;
      if (o == 194 || o == 202) k = o == 194 ? 1 : 2;
      if (push) {
        const nm =
          o >= 80 && o < 88
            ? [N[o & 7]]
            : o < 32 && (o & 7) == 6
              ? [SG[o >> 3]]
              : o == 156
                ? ["FL"]
                : o == 232 || (o == 255 && g == 2)
                  ? ["RET IP"]
                  : o == 154 || (o == 255 && g == 3)
                    ? ["CS", "RET IP"]
                    : o >= 204 && o <= 206
                      ? ["FL", "CS", "RET IP"]
                      : o == 255 && g == 6
                        ? ["MEM"]
                        : o == 96
                          ? N
                          : o == 104 || o == 106
                            ? ["IMM"]
                            : [];
        for (let i = 0; i < k; i++) lab.set(A(ss, sp - 2 - 2 * i), nm[i] || "");
      }
      const nm = push
        ? []
        : o >= 88 && o < 96
          ? [N[o & 7]]
          : o < 32 && (o & 7) == 7
            ? [SG[o >> 3]]
            : o == 157
              ? ["FL"]
              : o == 195 || o == 194
                ? ["IP"]
                : o == 203 || o == 202
                  ? ["IP", "CS"]
                  : o == 207
                    ? ["IP", "CS", "FL"]
                    : o == 97
                      ? "DI SI BP SP BX DX CX AX".split(" ")
                      : [];
      const before = read(sp, ss),
        after = read(r[4], ss);
      queue.push({ push, k, before, after, dst: nm });
      if (queue.length > 16) queue.shift();
    }
  });
  const draw = (c) => {
    head.textContent = "SS:SP = " + hx(c.ss, 4) + ":" + hx(c.sp, 4);
    badge.textContent = c.std && c.it.length ? c.it.length : "";
    const a = LG == "ar",
      row = (k, i, o, v, n) =>
        "<div class='" +
        k +
        "'><i>" +
        (i ? "SP ▶" : "") +
        "</i><span>" +
        hx(o, 4) +
        "</span><b>" +
        v +
        "</b><em>" +
        n +
        "</em></div>",
      next = c.std && c.sp > BASE - 128;
    list.innerHTML =
      (c.std && !c.it.length
        ? "<p dir=auto>" + (a ? "المكدس فارغ، جرّب PUSH AX" : "The stack is empty, try PUSH AX") + "</p>"
        : "") +
      /* the free place where the next PUSH will write */
      (next ? row("sn", 0, c.sp - 2, "", a ? "التالي" : "next") : "") +
      c.it.map((x, i) => row("sr", !i, x.o, x.v, x.l)).join("") +
      (c.std ? row("sb", !c.it.length, BASE, "", a ? "القاع" : "bottom") : "");
  };
  /* ---- animation player ---- */
  const DUR = 2500,
    STAG = 850;
  let tok = 0,
    now = null;
  const regEl = (n) => {
    const i = RN.indexOf(n == "RET IP" ? "IP" : n);
    return i >= 0 && rgE ? rgE[i].parentNode : null;
  };
  const spot = () => {
    const q = card.getBoundingClientRect();
    return { left: q.left, top: q.top - 30, width: q.width, height: 20 };
  };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const lite = () => H.classList.contains("lite");
  /* arc flight: only transform and opacity, so the GPU does the work */
  const fly = (val, tag, from, to, delay) =>
    new Promise((ok) => {
      const L = lite(),
        dur =
          (L ? 1800 : DUR) / (last.length > 6 ? 2 : last.length > 3 ? 1.5 : 1) /* a long run plays faster */,
        all = [];
      for (let g = L ? 0 : 2; g >= 0; g--) {
        const t = document.createElement("div");
        t.className = "stkfly" + (g ? " gh" : "");
        t.dir = "ltr";
        t.innerHTML = "<small></small><b></b>";
        t.firstChild.textContent = tag;
        t.lastChild.textContent = val;
        document.body.appendChild(t);
        const w = t.offsetWidth,
          h = t.offsetHeight,
          vw = H.clientWidth,
          pt = (q) => [
            Math.max(4, Math.min(vw - w - 4, q.left + q.width / 2 - w / 2)) + scrollX,
            Math.max(4, Math.min(innerHeight - h - 4, q.top + q.height / 2 - h / 2)) + scrollY,
          ],
          [x0, y0] = pt(from),
          [x1, y1] = pt(to),
          cx = (x0 + x1) / 2,
          cy = Math.max(scrollY + 4, Math.min(y0, y1) - Math.min(90, 40 + Math.abs(x1 - x0) / 6)),
          K = [];
        for (let i = 0; i <= 16; i++) {
          const u = i / 16,
            v = 1 - u,
            x = v * v * x0 + 2 * v * u * cx + u * u * x1,
            y = v * v * y0 + 2 * v * u * cy + u * u * y1,
            k = 1 + 0.22 * Math.sin(Math.PI * u),
            o = (g ? 0.34 / g : 1) * (i == 0 ? 0 : g && i > 13 ? 0 : 1);
          K.push({ transform: "translate3d(" + x + "px," + y + "px,0) scale(" + k + ")", opacity: o });
        }
        const an = t.animate(K, {
          duration: dur,
          delay: delay + g * 90,
          easing: "cubic-bezier(.5,0,.25,1)",
          fill: "both",
        });
        all.push(t);
        an.onfinish = an.oncancel = () => {
          t.remove();
          if (!g) ok();
        };
      }
    });
  /* draws a new picture of the stack: the rows and the SP mark glide from their old place to the new one */
  const places = () => {
    const at = new Map();
    list.querySelectorAll(".sr, .sn, .sb").forEach((x) => at.set(x.children[1].textContent, x.offsetTop));
    const i = [...list.querySelectorAll("i")].find((x) => x.textContent);
    return { at, sp: i ? i.parentNode.offsetTop : null };
  };
  const slide = (x, dy) =>
    dy &&
    x.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], {
      duration: 850,
      easing: "cubic-bezier(.3,1.25,.5,1)",
    });
  const move = (c) => {
    const was = places();
    draw(c);
    const is = places();
    list.querySelectorAll(".sr, .sn, .sb").forEach((x) => {
      const k = x.children[1].textContent;
      if (was.at.has(k)) slide(x, was.at.get(k) - is.at.get(k));
    });
    const i = [...list.querySelectorAll("i")].find((x) => x.textContent);
    if (i && was.sp != null) {
      const k = i.parentNode.children[1].textContent;
      /* the row itself may move too: only the rest is left for the mark */
      slide(i, was.sp - (was.at.has(k) ? was.at.get(k) : is.sp));
    }
  };
  const stop = () => {
    tok++;
    playing = false;
    document.querySelectorAll(".stkfly").forEach((t) => t.getAnimations().forEach((a) => a.cancel()));
    cap.textContent = "";
    document.querySelectorAll("#regs .stkwait").forEach((x) => x.classList.remove("stkwait"));
  };
  const one = async (e, id) => {
    draw(e.before);
    box.scrollTop = 0;
    const rows = (c) => {
      move(c);
      return [...list.querySelectorAll(".sr")].slice(0, e.k);
    };
    if (e.push) {
      const R = rows(e.after);
      R.forEach((x) => x.classList.add("wait"));
      await Promise.all(
        R.slice()
          .reverse()
          .map((row, i) => {
            const x = e.after.it[R.length - 1 - i],
              src = regEl(x.l);
            return fly(
              x.v,
              x.l || "PUSH",
              src ? src.lastElementChild.getBoundingClientRect() : spot(),
              row.querySelector("b").getBoundingClientRect(),
              i * STAG,
            ).then(() => {
              if (id == tok) {
                row.classList.remove("wait");
                row.classList.add("land");
              }
            });
          }),
      );
    } else {
      const R = rows(e.before),
        to = R.map((x, i) => regEl(e.dst[i] || e.before.it[i].l));
      /* the register shows its new value when the value arrives */
      if (e == last[last.length - 1]) to.forEach((x) => x && x.classList.add("stkwait"));
      await wait(450);
      if (id != tok) return;
      await Promise.all(
        R.map((row, i) => {
          const x = e.before.it[i],
            dst = to[i],
            from = row.querySelector("b").getBoundingClientRect();
          setTimeout(() => row.classList.add("out"), i * STAG + 450);
          return fly(
            x.v,
            e.dst[i] || x.l || "POP",
            from,
            dst ? dst.lastElementChild.getBoundingClientRect() : spot(),
            i * STAG,
          ).then(() => {
            if (id == tok && dst) {
              dst.classList.remove("stkhit", "stkwait");
              void dst.offsetWidth;
              dst.classList.add("stkhit");
            }
          });
        }),
      );
      if (id == tok) move(e.after);
    }
  };
  const play = async () => {
    stop();
    if (!last.length) return;
    const id = tok,
      list_ = last;
    stale = false;
    playing = true;
    for (let i = 0; i < list_.length; i++) {
      const e = list_[i];
      const nm = e.push
        ? e.after.it
            .slice(0, e.k)
            .map((x) => x.l)
            .reverse()
        : e.dst;
      cap.textContent =
        (list_.length > 1 ? i + 1 + "/" + list_.length + " " : "") +
        (e.push ? "PUSH " : "POP ") +
        (nm.length < 4 ? nm.join(", ") : "") +
        " · SP" +
        (e.push ? "−" : "+") +
        ((e.push ? e.before.sp - e.after.sp : e.after.sp - e.before.sp) & 65535);
      await one(e, id);
      if (id != tok) return;
      await wait(last.length > 3 ? 250 : 650);
      if (id != tok) return;
    }
    playing = false;
    draw(now);
  };
  const seen = () => {
    if (view != "s" || !box.offsetParent) return false;
    const q = box.getBoundingClientRect();
    return q.top < innerHeight - 60 && q.bottom > 60;
  };
  /* if the card is off screen, the animation waits and starts when you scroll to it */
  new IntersectionObserver(
    (en) => {
      if (playing && !en[en.length - 1].isIntersecting) {
        stop();
        stale = true;
        draw(now);
      } else if (stale && last.length && !run && seen()) play();
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] },
  ).observe(box);
  again.onclick = () => {
    if (box.getBoundingClientRect().bottom > innerHeight) box.scrollIntoView({ block: "nearest" });
    play();
  };
  uiPost.push(() => {
    if (run) {
      if (!wasRun) {
        stop();
        wasRun = true;
        queue = [];
      }
      return;
    }
    const c = read(),
      p = old,
      ran = wasRun;
    old = c;
    now = c;
    wasRun = false;
    let ev = queue;
    queue = [];
    if (!ev.length && !ran && back && p && p.ss == c.ss) {
      const d = (p.sp - c.sp) / 2;
      if (d && Number.isInteger(d) && Math.abs(d) <= 8)
        ev = [{ push: d > 0, k: Math.abs(d), before: p, after: c, dst: [] }];
    }
    if (!ev.length) {
      back = false;
      if (p && p.sp == c.sp && p.ss == c.ss) {
        if (!playing) draw(c);
        return;
      }
      stop();
      last = [];
      again.disabled = true;
      draw(c);
      return;
    }
    back = false;
    stop();
    last = ev;
    again.disabled = false;
    stale = true;
    draw(c);
    if (!card.open || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    if (auto && view != "s") show("s");
    if (seen()) play();
  });
  show("m");
  ui();
})();
