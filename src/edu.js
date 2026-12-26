/* TKE 8086 - edu: Educational / Training mode (lazy) */
/* Levels add behaviour through these lists instead of replacing the functions:
     tmStAfter: a step was shown | tmUlAfter: tmUl() ran | tmEndBefore: training is closing
     boStBefore: may draw the board panel itself; returning true skips the byte view */
const tmStAfter = [],
  tmUlAfter = [],
  tmEndBefore = [],
  boStBefore = [];
function tmLb() {
  if (!PL) return;
  const a = LG == "ar",
    kb = g("tkb");
  kb.textContent = a ? "›" : "‹";
  kb.title = a ? "خطوة للخلف" : "Back one step";
  kb.setAttribute("aria-label", kb.title);
  tkQz(PL, a);
  if (PL.nx) tkNq(PL);
  tmGo(PL);
  tmCv(PL);
}
/*I59*/ let TO = +LS("m86p") || 1,
  tmY = 0,
  TV = 0,
  PL = 0,
  HLT = [],
  tmTy = 0,
  DN = {},
  uaAsk = 0,
  UL = +LS("m86ua") || 0;
try {
  DN = JSON.parse(LS("m86d") || "{}") || {};
} catch (e) {}
ttm.onclick = () => {
  if (tmb) return;
  tmb = 1;
  const a = LG == "ar",
    k = TM ? "out" : "in",
    w = innerWidth,
    h = innerHeight,
    x = w / 2,
    y = h / 2,
    sp = (p, q) => tmo.style.setProperty(p, q);
  sp("--x", x + "px");
  sp("--y", y + "px");
  sp("--d", 2 * Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y))) + "px");
  tmo.dataset.k = k;
  tmo.dir = a ? "rtl" : "ltr";
  tmZ(k == "in");
  tmo.querySelector(".tmo-t").textContent =
    k == "in" ? (a ? "الوضع التعليمي" : "Educational Mode") : a ? "جهاز التدريب" : "Trainer Kit";
  tmo.querySelector(".tmo-s").textContent =
    k == "in"
      ? a
        ? "دروس وتمارين خطوة بخطوة"
        : "Lessons and exercises, step by step"
      : a
        ? "أدخل برنامجك من لوحة المفاتيح"
        : "Enter your program from the keypad";
  let f = 0,
    t2;
  const flip = () => {
      if (f) return;
      f = 1;
      TM = !TM;
      LS("m86m", TM ? "t" : "n");
      tmS();
      {
        const sq = sn;
        sn = false;
        g("pwr").click();
        sn = sq;
      }
      document.dispatchEvent(new CustomEvent("m86:mode", { detail: { training: TM } }));
    },
    t1 = setTimeout(flip, 470),
    end = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      tmd.removeEventListener("animationend", end);
      flip();
      tmoGo(false);
      tmb = 0;
      if (TM) {
        tmLg = LG;
        tmG();
      }
    };
  tmoGo(false);
  void tmo.offsetWidth;
  tmoGo(true);
  tmd.addEventListener("animationend", end);
  t2 = setTimeout(end, 2100);
};
function tmX() {
  const a = LG == "ar",
    s = (e, t) => {
      e.title = t;
      e.setAttribute("aria-label", t);
    };
  s(g("tq1"), a ? "English" : "العربية");
  s(g("tq2"), (a ? "حجم الخط " : "Text size ") + g("tfr").value + "%");
  s(g("tq3"), sn ? (a ? "الصوت يعمل" : "Sound on") : a ? "الصوت صامت" : "Sound muted");
  g("tq3").innerHTML = sn ? IV : IX;
  g("tq1").innerHTML = IT;
  g("tq2").innerHTML = FZ(g("tfr").value);
  g("tklv").lastElementChild.textContent = a ? "المستويات" : "Levels";
  g("tklv").setAttribute("aria-label", a ? "المستويات" : "Levels");
  g("tmv").innerHTML = TV
    ? tmI(a)
    : tmPr(a) +
      Array.from({ length: 9 }, (_, i) => {
        const n = i + 1,
          o = n <= TO || n <= UL;
        if (n == 9) return celBtn(a);
        return (
          '<button type=button class="lv' +
          (o ? (n < TO ? " dn" : " cur") : "") +
          '" data-n=' +
          n +
          (o ? "" : " disabled") +
          "><span class=n>" +
          n +
          "</span><span class=tx><b>" +
          (a ? "المستوى " : "Level ") +
          n +
          "</b><i>" +
          (o
            ? n < TO
              ? a
                ? "مكتمل"
                : "Done"
              : n == 1
                ? a
                  ? "هيا نبدأ"
                  : "Let's begin"
                : a
                  ? "أكمل"
                  : "Continue"
            : a
              ? "مقفل"
              : "Locked") +
          "</i>" +
          (tmLv(n, a) ? "<small>" + tmLv(n, a) + "</small>" : "") +
          "</span><span class=st>" +
          (o
            ? n < TO
              ? tkCk()
              : "▶"
            : '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle class="lf" cx="12" cy="15.5" r="1.3"/></svg>') +
          "</span></button>"
        );
      }).join("");
  if (TM && !tmb && tmLg != LG) {
    tmLg = LG;
    PL ? tmSt() : tmG();
  }
}
function tmLv(n, a, b) {
  const L = LV[n] || [];
  if (!L.length) return "";
  const st = tmSs();
  let xt = 0,
    xd = 0,
    qt = 0,
    ds = 0;
  L.forEach((m, i) => {
    if (DN[n + "." + i]) ds++;
    if (m.k == "x") {
      xt++;
      if (DN[n + "." + i]) xd++;
    }
    if (m.k == "q") qt += m.q.length;
  });
  const q = L.find((m) => m.k == "q"),
    qb = tmQb(n, st),
    cp = xt + qt ? Math.round((100 * (xd + qb)) / (xt + qt)) : 0;
  return (
    ds +
    "/" +
    L.length +
    " " +
    (a ? "درساً" : "lessons") +
    " · " +
    cp +
    "% " +
    (a ? "إنجاز التمارين والاختبارات" : "exercises & tests") +
    (b ? '<span class=lvb><i style="width:' + Math.round((100 * ds) / L.length) + '%"></i></span>' : "")
  );
}
function tmCnt() {
  return Math.max.apply(
    null,
    [5].concat(
      Object.keys(LV)
        .filter((k) => (LV[k] || []).length)
        .map(Number),
    ),
  );
}
function tmUa(a) {
  const c = tmCnt();
  if (Math.max(TO, UL) >= c) return "";
  return uaAsk
    ? "<div class=ua><p>" +
        (a
          ? "هل تريد فتح كل المراحل المتاحة (" + c + ") دون إكمالها؟"
          : "Unlock all available stages (" + c + ") without completing them?") +
        "</p><div><button type=button class=uay>" +
        (a ? "نعم" : "Yes") +
        "</button><button type=button class=uan>" +
        (a ? "لا" : "No") +
        "</button></div></div>"
    : '<button type=button class="lv ua0"><span class=n><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.7-1.4"/><circle class="lf" cx="12" cy="15.5" r="1.3"/></svg></span><span class=tx><b>' +
        (a ? "فتح كل المراحل" : "Unlock all stages") +
        "</b><i>" +
        (a ? "يفتح " + c + " مراحل" : "Opens " + c + " stages") +
        "</i></span></button>";
}
const TG = {
  en: "Hi! I'm TKE Bot. Open the levels menu (☰) and pick the level that suits you. I'll help you step by step.",
  ar: "أهلاً! أنا TKE Bot. افتح قائمة المستويات (☰) واختر المستوى المناسب لك، وسأساعدك خطوة بخطوة.",
};
function tmG() {
  g("tmw").classList.remove("fin");
  tmW = TV ? 0 : 1;
  tmWg();
  tmSay(TG[LG == "ar" ? "ar" : "en"]);
}
/* TKE Bot text renderer: one sentence per line, step badges, label chips, code chips, separate hint block */ const BR =
    /^(?:Step\s+(\d+)\s*:|⁦?(\d+)⁩?\s*\))\s*/,
  LB$h =
    /^(Question|Goal|Result|Task|Objective|Note|Next|Last one|Hint|تلميح|السؤال|الهدف|النتيجة|المهمة|ملاحظة|التالي|الأخيرة)\s*:\s*/,
  PC = /^[A-Z]{2,5}(?: [A-Z0-9\[\]+\-]+(?:,[A-Z0-9\[\]+\-]+)*)?$/,
  HX = /(^|[^\w])((?:[0-9A-F]{2} )+[0-9A-F]{2})(?![\w])/g,
  KY = /(^|[^\w\-\/<>])(RESET|NEXT|TTY|GO|EB|EW|ER|REG)(?![\w=\-\/])/g,
  esc = (x) => x.replace(/[&<>]/g, (c) => "&#" + c.charCodeAt(0) + ";"),
  spl = (x) =>
    x.replace(/([.!?؟])[ \t]+(?=\S)/g, (m, c, o) => (x.slice(Math.max(0, o - 3), o) == "Fig" ? m : c + "\n")),
  fmt = (x) =>
    esc(x)
      .split(/(\u0002[^\u0003]*\u0003?)/)
      .map((p, i) =>
        i % 2
          ? ((c) =>
              '<code class="cd' +
              (/[a-z]{3,}|[\u0600-\u06FF]/.test(c) || c.length > 24 ? " w" : "") +
              '">' +
              c +
              "</code>")(p.replace(/[\u0002\u0003]/g, ""))
          : p
              .replace(HX, (m, a, c) => a + (c.length > 24 ? "<code class=w>" : "<code>") + c + "</code>")
              .replace(KY, "$1<b class=kk>$2</b>"),
      )
      .join("");
function tmBk(x, lead) {
  let o = "",
    k = 0;
  x.split("\n").forEach((L) => {
    if (!L.trim() && !(lead && !k)) return;
    let b = "",
      m,
      lb = "";
    if ((m = BR.exec(L))) {
      b = m[1] || m[2];
      L = L.slice(m[0].length);
    } else if ((m = /^\s*•\s*/.exec(L))) {
      b = "•";
      L = L.slice(m[0].length);
    }
    if ((m = LB$h.exec(L))) {
      lb = '<b class="tlb' + (/^(Hint|تلميح)$/.test(m[1]) ? " h" : "") + '">' + esc(m[1]) + "</b>";
      L = L.slice(m[0].length);
    }
    const bl = b == "•";
    spl(L)
      .split("\n")
      .forEach((q, j) => {
        const z = q.replace(/[⁦⁩]/g, ""),
          pc = PC.test(z);
        o +=
          '<div class="tl' +
          (j ? (b && !bl ? " c" : "") : k && !bl ? " n" : "") +
          (pc ? " pc" : "") +
          '">' +
          (!j && b ? '<i class="sb' + (bl ? " bd" : "") + '">' + b + "</i>" : "") +
          "<span class=tx>" +
          (!j ? (lead && !k ? lead : "") + lb : "") +
          (pc ? "<code class=cd>" + esc(z) + "</code>" : fmt(q)) +
          "</span></div>";
      });
    k++;
  });
  return o;
}
function tmRn(el, s) {
  const ar = LG == "ar",
    p = (
      ar
        ? s.replace(
            /(?:\b[A-Z]{2,5} [A-Z]{2},\[[0-9A-F]+H?\]|\b[0-9A-F]{3,4}H?-[0-9A-F]{3,4}H?\b)/g,
            (m) => "\u2066" + m.replace("-", "\u2011") + "\u2069",
          )
        : s
    ).split("");
  let h = tmBk(p[0]);
  if (p.length > 1)
    h +=
      "<div class=thn>" +
      tmBk(p[1].replace(/^\s*(Hint|تلميح)\s*:\s*/, ""), "<b class=tlb>" + (ar ? "تلميح" : "Hint") + "</b>") +
      "</div>";
  el.innerHTML = h || "<div class=tl><span class=tx></span></div>";
  if (tmRn.mk) {
    const f0 = el.querySelector(".tx");
    if (f0) f0.insertAdjacentHTML("afterbegin", "<i class=mkx aria-hidden=true>\u2715</i>");
  }
  const x = el.querySelectorAll(".tx");
  if (x.length) x[x.length - 1].classList.add("lst");
}
/* a step's leading label (Goal, Task, Next...) is shown in the fixed badge above TKE Bot instead of inside the text */ function tmLm(
  x,
) {
  return /^\s*\u2066?(Goal|Result|Task|Objective|Note|Next|Last one|Common mistake|الهدف|النتيجة|المهمة|ملاحظة|التالي|الأخيرة|خطأ شائع)\u2069?\s*:\s*/.exec(
    x,
  );
}
function tmUc(x) {
  return LG == "ar" ? x : x.replace(/^[a-z]/, (c) => c.toUpperCase());
}
function tmLs(x) {
  const m = tmLm(x);
  tmRn.mk = !!m && /^(Common mistake|خطأ شائع)$/.test(m[1]);
  return m ? tmUc(x.slice(m[0].length)) : x;
}
function tmSay(s, cb, f) {
  clearInterval(tmY);
  tmTy = 1;
  const t = g("tmt"),
    r = document.querySelector(".tmr"),
    kk = g("tkk"),
    m = tmLm(s);
  let n = 0;
  if (m) {
    n = m[0].length;
    s = tmUc(s.slice(n));
  }
  if (kk) kk.textContent = m ? m[1] : kk.dataset.l || "";
  tmRn.mk = !!m && /^(Common mistake|خطأ شائع)$/.test(m[1]);
  kk.classList.toggle("wn", tmRn.mk);
  const c = Array.from(s);
  let i = Math.max(0, (f || 0) - n);
  t._h = 0;
  tmRn(t, c.slice(0, i).join(""));
  t.classList.add("ty");
  r.classList.add("say");
  const ST = document.documentElement.classList.contains("lite") ? 3 : 2;
  tmY = setInterval(() => {
    i = Math.min(c.length, i + ST);
    tmRn(t, c.slice(0, i).join(""));
    if (!t._h) t.scrollTop = t.scrollHeight;
    if (i >= c.length) {
      clearInterval(tmY);
      tmTy = 0;
      t.classList.remove("ty");
      r.classList.remove("say");
      cb && cb();
    }
  }, 12 * ST);
}
(function () {
  const t = g("tmt");
  if (!t) return;
  let y0 = 0;
  const u = () => {
    const d = t.scrollHeight - t.scrollTop - t.clientHeight;
    t.classList.toggle("mu", t.scrollTop > 3);
    t.classList.toggle("md", d > 3);
    t.classList.toggle("sc", t.scrollHeight > t.clientHeight + 1);
    if (d < 4) t._h = 0;
  };
  t.addEventListener(
    "wheel",
    (e) => {
      u();
      if (e.deltaY < 0) t._h = 1;
    },
    { passive: true },
  );
  t.addEventListener(
    "touchstart",
    (e) => {
      u();
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  t.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0].clientY > y0 + 4) t._h = 1;
    },
    { passive: true },
  );
  t.addEventListener("scroll", u, { passive: true });
  new MutationObserver(u).observe(t, { childList: true, subtree: true, characterData: true });
  addEventListener("resize", u);
  u();
})();
window.tkeSay = tmSay;
const LV = {
  1: [
    {
      k: "c",
      t: ["The 8086 chip", "شريحة 8086"],
      s: [
        [
          "The 8086 is a 40-pin processor that runs assembly programs.",
          "معالج 8086 شريحة بـ40 رجلاً تنفذ برامج لغة التجميع.",
          "",
        ],
        [
          "It works with the 8279, 8255 and 8087 chips for keyboard, display and I/O.",
          "يعمل مع الشرائح 8279 و8255 و8087 للوحة المفاتيح والعرض والإدخال والإخراج.",
          "",
        ],
      ],
    },
    {
      k: "c",
      t: ["Keyboard", "لوحة المفاتيح"],
      s: [
        [
          "16 hex keys (0-F) enter addresses and data.",
          "16 مفتاحاً سداسياً (0-F) لإدخال العناوين والبيانات.",
          "0 1 2 3 4 5 6 7 8 9 A B C D E F",
        ],
        [
          "12 function keys edit, control and run, like RESET, INS, DEL, REG, NEXT and TTY.",
          "12 مفتاحاً وظيفياً للتحرير والتحكم والتشغيل مثل RESET وINS وDEL وREG وNEXT وTTY.",
          "FKEYS",
        ],
      ],
    },
    {
      k: "c",
      t: ["Main commands", "أهم الأوامر"],
      s: [
        [
          "RESET restarts the kit and shows the sign-on message.",
          "RESET يعيد تشغيل الكيت ويعرض رسالة البداية.",
          "RESET",
        ],
        [
          "EB / EW examine a byte / word of memory. ER examines a register.",
          "EB وEW لفحص بايت أو كلمة من الذاكرة، وER لفحص مسجل.",
          "EB EW ER",
        ],
        [
          "NEXT moves to the data field, then to the next address.",
          "NEXT ينقلك إلى حقل البيانات ثم إلى العنوان التالي.",
          "NEXT",
        ],
        [
          "GO runs a program: TTY, GO, address, then TTY.",
          "GO لتشغيل برنامج: TTY ثم GO ثم العنوان ثم TTY.",
          "TTY GO TTY",
        ],
      ],
    },
    {
      k: "c",
      t: ["Display and memory", "الشاشة والذاكرة"],
      s: [
        [
          "8 seven-segment digits: 4 show the address, 4 show the data, all in hex.",
          "8 خانات سباعية: 4 للعنوان و4 للبيانات، كلها بالنظام السداسي.",
          "DSP",
        ],
        [
          "RAM starts at 00000. At RESET the 8086 jumps to FFFF0, the monitor ROM.",
          "الذاكرة RAM تبدأ من 00000، وعند RESET ينتقل المعالج إلى FFFF0 وهو برنامج المراقب.",
          "",
        ],
      ],
    },
    {
      k: "c",
      t: ["Registers", "المسجلات"],
      s: [
        [
          "Registers are small memory cells inside the 8086 that hold data while a program runs.",
          "المسجلات خلايا ذاكرة صغيرة داخل المعالج 8086 تحتفظ بالبيانات أثناء تنفيذ البرنامج.",
          "",
        ],
        [
          "Reach a register: press RESET, then ER, then the key labelled AX (key 0).",
          "للوصول إلى مسجل: اضغط RESET ثم ER ثم المفتاح المكتوب عليه AX وهو 0.",
          "r:AX",
        ],
        [
          "You are inside AX. The data digits show its 4 hex digits. The left two are AH, the high byte.",
          "أنت الآن داخل AX. خانات البيانات تعرض أرقامه الأربعة. الخانات على اليسار هي AH وهو البايت العلوي.",
          "r:AX dh",
        ],
        [
          "The right two digits are AL, the low byte. BX, CX and DX split the same way.",
          "الخانات على اليمين هي AL وهو البايت السفلي. وBX وCX وDX تنقسم بالمثل.",
          "r:AX r:BX r:CX r:DX dl",
        ],
        [
          "Set it directly: type 1234, then NEXT to save it in AX.",
          "لوضع قيمة مباشرة: اكتب 1234 ثم NEXT لحفظها في AX.",
          "r:AX",
        ],
        [
          "Press TTY to leave. AX = 1234, with no program or memory needed.",
          "اضغط TTY للخروج. صار AX = 1234 دون برنامج ولا ذاكرة.",
          "r:AX",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 1: AABB into AX", "مثال 1: وضع AABB في AX"],
      s: [
        [
          "Goal: store AABB in register AX. Write the program in memory at 400.",
          "الهدف: خزّن القيمة AABB في المسجل AX، بكتابة برنامج في الذاكرة عند العنوان 400.",
          "r:AX",
        ],
        ["Step 1: switch the kit on, then press RESET.", "1) شغّل الكيت ثم اضغط RESET.", "RESET"],
        ["Step 2: press EB, then type the address 400.", "2) اضغط EB ثم اكتب العنوان 400.", "EB 0 4"],
        ["Step 3: press NEXT to open the data field.", "3) اضغط NEXT لفتح حقل البيانات.", "NEXT"],
        [
          "Step 4: type ⟦B8|MOV AX,AABB⟧, then NEXT. The address moves to 00401.",
          "4) اكتب ⟦B8|MOV AX,AABB⟧ ثم NEXT فينتقل العنوان إلى 00401.",
          "B 8 NEXT",
        ],
        [
          "Step 5: type ⟦BB, NEXT, then AA|the value AABB, low byte first⟧, NEXT.",
          "5) اكتب ⟦BB ثم NEXT ثم AA|القيمة AABB بالبايت الأدنى أولاً⟧ ثم NEXT.",
          "B A NEXT",
        ],
        [
          "Step 6: type ⟦CC|INT 3⟧, then NEXT. This byte ends the program. The usual end is the HLT instruction (F4), but on the kit we can write CC (INT 3) in its place.",
          "6) اكتب ⟦CC|INT 3⟧ ثم NEXT. هذا البايت ينهي البرنامج. الأمر المعتاد للإنهاء هو HLT وكوده F4، لكن يمكننا على الكيت أن نكتب CC (الأمر INT 3) بدلاً منه.",
          "C C NEXT",
        ],
        ["Step 7: press TTY, then GO, and type 400.", "7) اضغط TTY ثم GO ثم اكتب 400.", "TTY GO 0 4"],
        ["Step 8: press TTY to run. AX now holds AABB.", "8) اضغط TTY للتنفيذ فيصبح AX = AABB.", "TTY r:AX"],
      ],
    },
    {
      k: "e",
      t: ["Example 2: 45h into AL", "مثال 2: 45h في AL"],
      s: [
        [
          "Goal: store 45h in register AL. Write the program in memory at 600.",
          "الهدف: خزّن القيمة 45h في المسجل AL، بكتابة برنامج في الذاكرة عند العنوان 600.",
          "r:AX",
        ],
        ["Step 1: press EB, type 600, then NEXT.", "1) اضغط EB واكتب 600 ثم NEXT.", "EB 6 0 0 NEXT"],
        [
          "Step 2: type ⟦B0, NEXT, 45, NEXT|MOV AL,45⟧, then ⟦CC, NEXT|INT 3⟧. The program is stored.",
          "2) اكتب ⟦B0 ثم NEXT ثم 45 ثم NEXT|MOV AL,45⟧ ثم ⟦CC ثم NEXT|INT 3⟧ فيُحفظ البرنامج.",
          "B 0 NEXT 4 5 NEXT C C NEXT",
        ],
        ["Step 3: press TTY, GO, then type 600.", "3) اضغط TTY ثم GO ثم اكتب 600.", "TTY GO 6 0 0"],
        [
          "Step 4: press TTY to run. AL = 45, the low half of AX.",
          "4) اضغط TTY للتنفيذ فيصبح AL = 45.",
          "TTY r:AX",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 3: 6Ch into AH", "مثال 3: 6Ch في AH"],
      s: [
        [
          "Goal: store 6Ch in register AH. Write the program in memory at 500.",
          "الهدف: خزّن القيمة 6Ch في المسجل AH، بكتابة برنامج في الذاكرة عند العنوان 500.",
          "r:AX",
        ],
        [
          "Step 1: press EB, type 500, NEXT, then ⟦B4|MOV AH,6C⟧, NEXT.",
          "1) اضغط EB واكتب 500 ثم NEXT ثم ⟦B4|MOV AH,6C⟧ ثم NEXT.",
          "EB 5 0 0 NEXT B 4 NEXT",
        ],
        [
          "Step 2: type ⟦6C, NEXT, then CC, NEXT|the value 6C, then INT 3⟧. The program is stored.",
          "2) اكتب ⟦6C ثم NEXT ثم CC ثم NEXT|القيمة 6C ثم INT 3⟧ فيُحفظ البرنامج.",
          "6 C NEXT C C NEXT",
        ],
        [
          "Step 3: press TTY, GO, type 500, then TTY. AH = 6C.",
          "3) اضغط TTY ثم GO ثم اكتب 500 ثم TTY فيصبح AH = 6C.",
          "TTY GO 5 0 0 TTY r:AX",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 1: AX values", "تمرين 1: قيم AX"],
      s: [
        [
          "Load DFA1 into AX, then run the program.",
          "ضع DFA1 في AX ثم نفّذ البرنامج.",
          "r:AX",
          "Hint: B8 A1 DF CC.",
          "تلميح: B8 A1 DF CC.",
          "AX=DFA1",
        ],
        [
          "Now load 869B into AX the same way.",
          "الآن ضع 869B في AX بنفس الطريقة.",
          "r:AX",
          "Hint: B8 9B 86 CC.",
          "تلميح: B8 9B 86 CC.",
          "AX=869B",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 2: AL and AH", "تمرين 2: AL وAH"],
      s: [
        [
          "Load 7B into AL and 8F into AH, then run it.",
          "ضع 7B في AL و8F في AH ثم نفّذه.",
          "r:AX",
          "Hint: B0 7B, B4 8F, then CC.",
          "تلميح: B0 7B وB4 8F ثم CC.",
          "AX=8F7B",
        ],
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        [
          "The kit has 16 hex keys and 12 function keys.",
          "يحتوي الكيت على 16 مفتاحاً سداسياً و12 مفتاحاً وظيفياً.",
          true,
        ],
        [
          "Registers are small, fast storage cells inside the CPU that temporarily hold data and addresses.",
          "المسجلات (Registers) خلايا تخزين صغيرة وسريعة داخل المعالج تحتفظ مؤقتاً بالبيانات والعناوين.",
          true,
        ],
        [
          "B8 BB AA loads AABB into BX.",
          "الأمر B8 BB AA يضع AABB في BX.",
          false,
          "B8 is MOV AX, so AABB goes into AX, not BX.",
          "الأمر B8 هو MOV AX، فتُخزَّن AABB في AX وليس BX.",
        ],
      ],
    },
  ],
  2: [
    {
      k: "c",
      t: ["16-bit and 8-bit", "16 بت و8 بت"],
      s: [
        [
          "Each 16-bit register splits into two 8-bit halves: AX = AH + AL.",
          "كل مسجل 16 بت ينقسم إلى نصفين 8 بت: AX = AH + AL.",
          "r:AX",
        ],
        [
          "The same for BX, CX and DX: the general-purpose registers.",
          "وكذلك BX وCX وDX وهي المسجلات العامة.",
          "r:BX r:CX r:DX",
        ],
      ],
    },
    {
      k: "c",
      t: ["Register roles", "وظائف المسجلات"],
      s: [
        [
          "AX accumulator, BX base index, CX count, DX data. Their keys are 0, 1, 2 and 3.",
          "AX المجمّع وBX القاعدة وCX العدّاد وDX البيانات، ومفاتيحها 0 و1 و2 و3.",
          "r:AX r:BX r:CX r:DX 0 1 2 3",
        ],
        [
          "SP stack pointer, BP base pointer, SI source index, DI destination index (keys 4, 5, 6, 7). IP is the instruction pointer (key C) and FL the flags (key D).",
          "SP مؤشر المكدس وBP مؤشر القاعدة وSI فهرس المصدر وDI فهرس الوجهة (المفاتيح 4 و5 و6 و7). وIP مؤشر الأوامر (المفتاح C) وFL flags (المفتاح D).",
          "r:SP r:BP r:SI r:DI r:IP r:FL 4 5 6 7 C D",
        ],
        [
          "Segment registers hold segment addresses: CS code, DS data, SS stack, ES extra (keys 8, 9, A, B).",
          "مسجلات المقاطع تحمل عناوين المقاطع: CS للشيفرة وDS للبيانات وSS للمكدس وES للإضافي (المفاتيح 8 و9 وA وB).",
          "r:CS r:DS r:SS r:ES 8 9 A B",
        ],
      ],
    },
    {
      k: "c",
      t: ["Memory order", "ترتيب الذاكرة"],
      s: [
        [
          "A 16-bit value is stored low byte first: AB at 500 and 7D at 501 make 7DAB.",
          "القيمة 16 بت تُخزّن بالبايت الأدنى أولاً: AB عند 500 و7D عند 501 تعطي 7DAB.",
          "",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 1: memory to CX to AX", "مثال 1: من الذاكرة إلى CX ثم AX"],
      s: [
        [
          "Goal: copy memory 500-501 into CX, then into AX. Data: AB at 500, 7D at 501.",
          "الهدف: نسخ الذاكرة 500-501 إلى CX ثم AX. البيانات: AB عند 500 و7D عند 501.",
          "r:CX r:AX",
        ],
        ["Step 1: press EB, type 500, press NEXT.", "1) اضغط EB واكتب 500 ثم NEXT.", "EB 0 5 NEXT"],
        [
          "Step 2: type AB, NEXT, then 7D, NEXT. The data is stored.",
          "2) اكتب AB ثم NEXT ثم 7D ثم NEXT فتُحفظ البيانات.",
          "A B 7 D NEXT",
        ],
        [
          "Step 3: press RESET, then EB and type 700 to write the program.",
          "3) اضغط RESET ثم EB واكتب 700 لكتابة البرنامج.",
          "RESET EB 7 0",
        ],
        [
          "Step 4: NEXT, then ⟦8B 0E 00 05|MOV CX,[0500]⟧, ⟦8B C1|MOV AX,CX⟧, ⟦CC|INT 3⟧, each followed by NEXT.",
          "4) NEXT ثم ⟦8B 0E 00 05|MOV CX,[0500]⟧ ثم ⟦8B C1|MOV AX,CX⟧ ثم ⟦CC|INT 3⟧ مع NEXT بعد كل بايت.",
          "NEXT 8 B 0 E 5 C 1 C",
        ],
        [
          "Step 5: press TTY, GO, type 700, then TTY.",
          "5) اضغط TTY ثم GO ثم اكتب 700 ثم TTY.",
          "TTY GO 7 0 TTY",
        ],
        ["Result: CX and AX both hold 7DAB.", "النتيجة: CX وAX يحملان 7DAB.", "r:CX r:AX"],
      ],
    },
    {
      k: "e",
      t: ["Example 2: DL and DH", "مثال 2: DL وDH"],
      s: [
        [
          "Goal: DL = 8C and DH = [600] = AF, so DX = AF8C.",
          "الهدف: DL = 8C وDH = [600] = AF فيصبح DX = AF8C.",
          "r:DX",
        ],
        [
          "Step 1: first store AF at 600: EB, 600, NEXT, AF, NEXT.",
          "1) خزّن AF أولاً عند 600: EB ثم 600 ثم NEXT ثم AF ثم NEXT.",
          "r:DX",
        ],
        [
          "Step 2: press RESET, EB, 800, NEXT, then enter ⟦B2 8C|MOV DL,8C⟧, each byte then NEXT.",
          "2) اضغط RESET ثم EB و800 وNEXT، ثم أدخل ⟦B2 8C|MOV DL,8C⟧ مع NEXT بعد كل بايت.",
          "",
        ],
        [
          "Step 3: enter ⟦8A 36 00 06|MOV DH,[0600]⟧, each byte then NEXT.",
          "3) أدخل ⟦8A 36 00 06|MOV DH,[0600]⟧ مع NEXT بعد كل بايت.",
          "",
        ],
        [
          "Step 4: enter ⟦8B C2|MOV AX,DX⟧ then ⟦CC|INT 3⟧, each byte then NEXT.",
          "4) أدخل ⟦8B C2|MOV AX,DX⟧ ثم ⟦CC|INT 3⟧ مع NEXT بعد كل بايت.",
          "",
        ],
        [
          "Step 5: run with TTY, GO, 800, TTY. AX shows AF8C.",
          "5) نفّذ بـ TTY ثم GO ثم 800 ثم TTY فيظهر AX = AF8C.",
          "r:AX",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 3: BX to memory", "مثال 3: من BX إلى الذاكرة"],
      s: [
        ["Goal: BX = 943E, then store BX at 650.", "الهدف: BX = 943E ثم تخزينه عند 650.", "r:BX"],
        [
          "Step 1: press EB, 400, NEXT, then enter ⟦BB 3E 94|MOV BX,943E⟧, each byte then NEXT.",
          "1) اضغط EB و400 وNEXT، ثم أدخل ⟦BB 3E 94|MOV BX,943E⟧ مع NEXT بعد كل بايت.",
          "r:BX",
        ],
        [
          "Step 2: enter ⟦89 1E 50 06|MOV [0650],BX⟧ then ⟦CC|INT 3⟧, each byte then NEXT.",
          "2) أدخل ⟦89 1E 50 06|MOV [0650],BX⟧ ثم ⟦CC|INT 3⟧ مع NEXT بعد كل بايت.",
          "r:BX",
        ],
        ["Step 3: run with TTY, GO, 400, TTY.", "3) نفّذ بـ TTY ثم GO ثم 400 ثم TTY.", "r:BX"],
        [
          "Step 4: check memory: EB, 650, NEXT. 3E is at 650 and 94 at 651.",
          "4) افحص الذاكرة: EB ثم 650 ثم NEXT: ستجد 3E عند 650 و94 عند 651.",
          "r:BX",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise: DX to AX", "تمرين: DX إلى AX"],
      s: [
        [
          "Make AX show 3C5A: put 5A in DL, 3C in DH, then copy DX to AX.",
          "اجعل AX يعرض 3C5A: ضع 5A في DL و3C في DH ثم انسخ DX إلى AX.",
          "r:DX r:AX",
          "Hint: B2 5A, B6 3C, 8B C2, then CC.",
          "تلميح: B2 5A وB6 3C و8B C2 ثم CC.",
          "AX=3C5A",
        ],
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        ["AX is made of AH (high) and AL (low).", "AX يتكوّن من AH (العلوي) وAL (السفلي).", true],
        [
          "MOV AX,CX copies AX into CX.",
          "الأمر MOV AX,CX ينسخ AX إلى CX.",
          false,
          "The destination is written first: MOV AX,CX copies CX into AX.",
          "الوجهة تُكتب أولاً: الأمر MOV AX,CX ينسخ CX إلى AX.",
        ],
        [
          "A 16-bit value is stored with its low byte at the lower address.",
          "القيمة 16 بت تُخزّن بالبايت الأدنى في العنوان الأقل.",
          true,
        ],
      ],
    },
  ],
  /* Level 3: MOV instruction machine code (Experiment 3). Exercise checks: AX=.., AL=.. or M<addr>=<bytes>, joined with & */
  3: [
    {
      k: "c",
      t: ["MOV instruction", "أمر MOV"],
      s: [
        [
          "The 8086 has three groups of instructions: data movement, arithmetic and logic, and program control.",
          "لدى 8086 ثلاث مجموعات من الأوامر: نقل البيانات، والعمليات الحسابية والمنطقية، والتحكم في البرنامج.",
          "",
        ],
        [
          "Each instruction has its own binary code. The chip decodes it and does the job.",
          "لكل أمر كود ثنائي خاص به، يفك المعالج شيفرته وينفّذ العمل المطلوب.",
          "",
        ],
        [
          "MOV is the main data movement instruction. It transfers data from a source to a destination.",
          "الأمر MOV هو أهم أوامر نقل البيانات. وهو ينقل البيانات من المصدر (source) إلى الوجهة (destination).",
          "",
        ],
        [
          "The destination is written first: MOV AX,BX copies BX into AX, and BX keeps its value.",
          "نكتب الوجهة أولاً ثم المصدر. مثال: الأمر MOV AX,BX ينسخ محتوى BX إلى AX، ويبقى BX محتفظاً بقيمته.",
          "r:AX r:BX",
        ],
        [
          "Goal of this level: understand how each MOV instruction becomes machine code bytes.",
          "هدف هذا المستوى: فهم كيف يتحول كل أمر MOV إلى بايتات من الكود الآلي.",
          "",
        ],
      ],
    },
    {
      k: "c",
      t: ["MOV code format", "صيغة كود MOV"],
      s: [
        [
          "A MOV instruction has four parts: opcode, MOD-REG-R/M, displacement and immediate.",
          "يتكوّن أمر MOV من أربعة أجزاء:\n1) الأوبكود (opcode)\n2) بايت MOD-REG-R/M\n3) الإزاحة (displacement)\n4) القيمة الفورية (immediate)",
          "",
        ],
        [
          "Sizes: opcode 1-2 bytes, MOD-REG-R/M 0-1 byte, displacement 0-2 bytes, immediate 0-2 bytes.",
          "الأحجام: الأوبكود 1-2 بايت، وMOD-REG-R/M من 0 إلى 1 بايت، والإزاحة من 0 إلى 2 بايت، والقيمة الفورية من 0 إلى 2 بايت.",
          "",
        ],
        [
          "Not every part is always present. MOV AX,BX is only two bytes: opcode and MOD-REG-R/M (8B C3).",
          "لا تظهر الأجزاء الأربعة دائماً. مثال: الأمر MOV AX,BX من بايتين فقط: الأوبكود ثم بايت MOD-REG-R/M. كوده: 8B C3.",
          "b:8B-C3",
        ],
        [
          "MOV CX,[0500] adds a 16-bit address: 8B 0E 00 05. A 16-bit value is stored low byte first.",
          "الأمر MOV CX,[0500] يضيف عنواناً من 16 بت. كوده: 8B 0E 00 05.\nلاحظ أن العنوان 0500 كُتب 00 05، لأن القيمة 16 بت تُخزّن بالبايت الأدنى أولاً.",
          "b:8B-0E-00-05",
        ],
        [
          "MOV with an immediate value into a register has no MOD-REG-R/M byte. Its opcode is 1011 W REG: W picks 8 or 16 bits and REG is the register code.",
          "عندما ننقل قيمة فورية (رقماً نكتبه مباشرة) إلى مسجل، لا نحتاج إلى بايت MOD-REG-R/M.\nيتكوّن الأوبكود من 8 بتات: 1011 ثم W ثم REG.\nالبت W يحدد حجم القيمة: 8 بت أو 16 بت.\nوالحقل REG هو رمز المسجل.",
          "b:B8-34-12",
        ],
        [
          "So B0-B7 load an 8-bit value and B8-BF a 16-bit value. MOV AX,1234 = B8 34 12. MOV BL,5A = B3 5A.",
          "إذن الأوبكودات من B0 إلى B7 تُستعمل لقيمة 8 بت، ومن B8 إلى BF لقيمة 16 بت.\nمثال: الأمر MOV AX,1234 كوده B8 34 12.\nومثال: الأمر MOV BL,5A كوده B3 5A.",
          "b:B8-34-12",
        ],
      ],
    },
    {
      k: "c",
      t: ["Opcode: D and W", "الأوبكود: D وW"],
      s: [
        [
          "The opcode byte has 8 bits: six bits for the operation, then the bits D and W.",
          "بايت الأوبكود من 8 بتات: ست بتات للعملية ثم البتان D وW.",
          "t:DW g:dw:D:0 g:dw:W:0 b:8B-C2",
        ],
        [
          "The six bits choose the operation: ADD, SUB, MOV... For MOV they are 100010.",
          "البتات الست الأولى تحدد نوع العملية (ADD أو SUB أو MOV ...). وفي أمر MOV تكون قيمتها 100010.",
          "t:DW b:8B-C2",
        ],
        [
          "D is the direction. D=1: data goes to the register REG, so REG is the destination.",
          "البت D هو اتجاه النقل. عندما D=1 تذهب البيانات إلى المسجل REG، أي أن REG هو الوجهة.",
          "t:DW g:dw:D:0 g:dw:D:2 b:8B-C2",
        ],
        [
          "D=0: data goes from REG to R/M, so R/M is the destination (usually memory).",
          "عندما D=0 تذهب البيانات من REG إلى R/M، أي أن R/M هي الوجهة (غالباً الذاكرة).",
          "t:DW g:dw:D:0 g:dw:D:1 b:89-D0",
        ],
        [
          "W is the width. W=1: a word (16-bit). W=0: a byte (8-bit).",
          "البت W هو عرض البيانات. عندما W=1 تكون كلمة (16 بت)، وعندما W=0 تكون بايت (8 بت).",
          "t:DW g:dw:W:* b:8B-C2",
        ],
        [
          "So MOV has four opcodes: 88 (D=0, W=0), 89 (D=0, W=1), 8A (D=1, W=0) and 8B (D=1, W=1).",
          "إذن لـ MOV أربعة أوبكودات: 88 (D=0, W=0) و89 (D=0, W=1) و8A (D=1, W=0) و8B (D=1, W=1).",
          "t:DW g:dw:D:* g:dw:W:* b:8B-C2",
        ],
        [
          "Common mistake: thinking D=1 means the data comes from REG. It is the opposite: D=1 means the data goes to REG.",
          "خطأ شائع: الظن أن D=1 تعني أن البيانات تأتي من REG. العكس صحيح: D=1 تعني أن البيانات تذهب إلى REG.",
          "t:DW g:dw:D:0 g:dw:D:2 b:8B-C2",
        ],
      ],
    },
    {
      k: "c",
      t: ["MOD-REG-R/M byte", "بايت MOD-REG-R/M"],
      s: [
        [
          "The second byte of a data movement instruction is MOD-REG-R/M: 2 bits MOD, 3 bits REG, 3 bits R/M.",
          "البايت الثاني في أوامر نقل البيانات هو MOD-REG-R/M: بتان للحقل MOD وثلاث بتات للحقل REG وثلاث بتات للحقل R/M.",
          "t:MOD b:8B-C2",
        ],
        [
          "MOD sets the addressing mode. 00: no displacement. 01: 8-bit sign-extended displacement.",
          "الحقل MOD يحدد نمط العنونة، أي طريقة الوصول إلى المعامل.\nإذا كان MOD=00 فلا توجد إزاحة.\nوإذا كان MOD=01 فهناك إزاحة من 8 بت.",
          "t:MOD g:mod:00:* g:mod:01:* b:8B-C2",
        ],
        [
          "10: 16-bit displacement. 11: R/M is a register.",
          "وإذا كان MOD=10 فهناك إزاحة من 16 بت.\nوإذا كان MOD=11 فالمعامل R/M هو مسجل وليس عنواناً في الذاكرة.",
          "t:MOD g:mod:10:* g:mod:11:* b:8B-C2",
        ],
        [
          "With MOD=11 both operands are registers. With MOD=00, 01 or 10 the R/M operand is in memory.",
          "عند MOD=11 يكون المعاملان مسجلين. وعند MOD=00 أو 01 أو 10 يكون المعامل R/M في الذاكرة.",
          "t:MOD g:mod:00:* g:mod:01:* g:mod:10:* g:mod:11:* b:8B-C2",
        ],
        [
          "REG always names a register. R/M names a register (MOD=11) or a memory address.",
          "الحقل REG يحدد مسجلاً دائماً. أما الحقل R/M فيحدد مسجلاً (MOD=11) أو عنواناً في الذاكرة.",
          "t:REG b:8B-C2",
        ],
        [
          "Common mistake: thinking MOD=01 means a 16-bit displacement. MOD=01 is 8-bit, and MOD=10 is 16-bit.",
          "خطأ شائع: الظن أن MOD=01 تعني إزاحة 16 بت. القيمة 01 هي إزاحة 8 بت، أما 10 فهي إزاحة 16 بت.",
          "t:MOD g:mod:01:* g:mod:10:* b:8B-C2",
        ],
        [
          "To write the byte in hex, split its 8 bits into two groups of 4. 1100 0010 = C2, and the other way round.",
          "لكتابة البايت بنظام Hex قسّم بتاته الثمانية إلى مجموعتين من أربعة. 1100 0010 = C2 والعكس صحيح.",
          "t:HEX g:hex:C g:hex:2 b:8B-C2",
        ],
        [
          "Remember: MOD decides what R/M means. Next we read the REG and R/M tables.",
          "تذكّر: الحقل MOD هو الذي يحدد معنى R/M. بعد ذلك نقرأ جداول REG وR/M.",
          "t:MOD b:8B-C2",
        ],
      ],
    },
    {
      k: "c",
      t: ["REG and R/M registers", "المسجلات في REG وR/M"],
      s: [
        [
          "When MOD=11, the 3-bit code names a register and W picks the size: byte or word.",
          "عند MOD=11 يحدد الرمز ذو الثلاث بتات مسجلاً، ويحدد W الحجم: بايت أو كلمة.",
          "t:REG g:reg:H:1 g:reg:H:2 b:8B-C2",
        ],
        [
          "W=0 (8-bit): 000 AL, 001 CL, 010 DL, 011 BL, 100 AH, 101 CH, 110 DH, 111 BH.",
          "عند W=0 (8 بت): 000 AL و001 CL و010 DL و011 BL و100 AH و101 CH و110 DH و111 BH.",
          "r:AX r:CX r:DX r:BX t:REG g:reg:*:1 b:8A-C2",
        ],
        [
          "W=1 (16-bit): 000 AX, 001 CX, 010 DX, 011 BX, 100 SP, 101 BP, 110 SI, 111 DI.",
          "عند W=1 (16 بت): 000 AX و001 CX و010 DX و011 BX و100 SP و101 BP و110 SI و111 DI.",
          "r:AX r:CX r:DX r:BX r:SP r:BP r:SI r:DI t:REG g:reg:*:2 b:8B-C2",
        ],
        [
          "Learn the 16-bit order: AX CX DX BX SP BP SI DI. Note that CX comes before BX.",
          "احفظ ترتيب 16 بت: AX CX DX BX SP BP SI DI. لاحظ أن CX قبل BX.",
          "t:REG g:reg:*:2 b:8B-C2",
        ],
        [
          "REG is the destination when D=1 and the source when D=0. R/M is the other operand.",
          "المسجل REG هو الوجهة عندما D=1 وهو المصدر عندما D=0، وR/M هو المعامل الآخر.",
          "t:REG b:8B-C2",
        ],
        [
          "Example: MOV AX,DX has D=1, W=1, MOD=11, REG=000 (AX), R/M=010 (DX).",
          "مثال: في الأمر MOV AX,DX تكون القيم هكذا:\nD=1 و W=1 و MOD=11\nREG=000 وهو AX\nR/M=010 وهو DX",
          "r:AX r:DX t:REG g:reg:000:0 g:reg:000:2 g:reg:010:0 g:reg:010:2 g:reg:H:2 b:8B-C2",
        ],
        [
          "The second byte is 11 000 010 = C2, so the code is 8B C2.",
          "البايت الثاني هو 11 000 010 = C2، فيكون الكود 8B C2.",
          "t:REG b:8B-C2 g:reg:000:0 g:reg:000:2 g:reg:010:0 g:reg:010:2 g:reg:H:2",
        ],
        [
          "Common mistake: mixing CX and BX. In the code order, 001 is CX and 011 is BX.",
          "خطأ شائع: الخلط بين CX وBX. في ترتيب الكود الرمز 001 هو CX والرمز 011 هو BX.",
          "t:REG g:reg:001:0 g:reg:001:2 g:reg:011:0 g:reg:011:2 b:8B-C2",
        ],
      ],
    },
    {
      k: "c",
      t: ["Memory addressing", "عنونة الذاكرة"],
      s: [
        [
          "When MOD is 00, 01 or 10, R/M selects a memory address built from BX, BP, SI, DI and a displacement.",
          "عندما يكون MOD هو 00 أو 01 أو 10 يحدد الحقل R/M عنواناً في الذاكرة يُبنى من BX وBP وSI وDI مع إزاحة.",
          "t:RM g:rm:*:1 b:8B-0E-00-05",
        ],
        [
          "R/M codes: 000 BX+SI, 001 BX+DI, 010 BP+SI, 011 BP+DI.",
          "رموز R/M: 000 BX+SI و001 BX+DI و010 BP+SI و011 BP+DI.",
          "t:RM g:rm:000:0 g:rm:000:1 g:rm:001:0 g:rm:001:1 g:rm:010:0 g:rm:010:1 g:rm:011:0 g:rm:011:1 b:8B-00",
        ],
        [
          "100 SI, 101 DI, 110 direct address (it is BP when MOD is 01 or 10), 111 BX.",
          "100 SI و101 DI و110 عنوان مباشر (وهي BP عندما يكون MOD هو 01 أو 10) و111 BX.",
          "t:RM g:rm:100:0 g:rm:100:1 g:rm:101:0 g:rm:101:1 g:rm:110:0 g:rm:110:1 g:rm:111:0 g:rm:111:1 b:8B-0E-00-05",
        ],
        [
          "MOD=00: no displacement. MOD=01: add D8, an 8-bit displacement. MOD=10: add D16, a 16-bit displacement.",
          "MOD=00: بدون إزاحة. MOD=01: نضيف D8 أي إزاحة 8 بت. MOD=10: نضيف D16 أي إزاحة 16 بت.",
          "t:MOD g:mod:00:* g:mod:01:* g:mod:10:* b:8A-45-02",
        ],
        [
          "Special case: MOD=00 with R/M=110 is not [BP]. It means a direct address: a 16-bit address follows the byte.",
          "حالة خاصة: عندما MOD=00 و R/M=110 فهذا لا يعني [BP]،\nبل يعني عنواناً مباشراً، ويأتي بعده عنوان من 16 بت.",
          "t:RM g:rm:110:0 g:rm:110:1 b:8B-0E-00-05",
        ],
        [
          "The displacement or address comes after MOD-REG-R/M, low byte first: 1234 is stored as 34 12.",
          "تأتي الإزاحة أو العنوان بعد بايت MOD-REG-R/M بالبايت الأدنى أولاً: القيمة 1234 تُخزّن 34 12.",
          "t:RM g:rm:*:1 b:8B-0E-34-12",
        ],
        [
          "Examples: R/M=111 with MOD=01 is [BX+D8]. R/M=010 with MOD=10 is [BP+SI+D16].",
          "أمثلة: R/M=111 مع MOD=01 تعني [BX+D8]. وR/M=010 مع MOD=10 تعني [BP+SI+D16].",
          "t:RM g:rm:111:0 g:rm:111:1 g:rm:010:0 g:rm:010:1 b:8B-47-10",
        ],
        [
          "Common mistake: reading MOD=00 with R/M=110 as [BP]. It is a direct address, and 2 address bytes follow.",
          "خطأ شائع: قراءة MOD=00 مع R/M=110 على أنها BP. الصحيح أنها عنوان مباشر، ويليها بايتا العنوان.",
          "t:RM g:rm:110:0 g:rm:110:1 b:8B-0E-00-05",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 1: decode 8B EC", "مثال 1: فك الكود 8B EC"],
      s: [
        ["Goal: interpret the machine code 8B EC.", "الهدف: فك الكود الآلي 8B EC.", ""],
        [
          "Step 1: write it in binary. 8B = 1000 1011 and EC = 1110 1100.",
          "1) نكتبه ثنائياً: 8B = 1000 1011 وEC = 1110 1100.",
          "t:HEX g:hex:8 g:hex:B g:hex:E g:hex:C b:8B-EC",
        ],
        [
          "Step 2: the opcode byte 1000 1011 is 100010 + D=1 + W=1. So it is MOV, to the register REG, 16-bit.",
          "2) بايت الأوبكود 1000 1011 يتكوّن من 100010 ثم D=1 ثم W=1.\nإذن الأمر هو MOV، والبيانات تذهب إلى المسجل REG، والحجم 16 بت.",
          "t:DW b:8B-EC g:dw:D:0 g:dw:D:2 g:dw:W:0 g:dw:W:2",
        ],
        [
          "Step 3: split the second byte EC = 11 101 100. MOD=11 means R/M is a register.",
          "3) نقسم البايت الثاني EC = 11 101 100 إلى ثلاثة حقول.\nالحقل MOD=11 يعني أن R/M مسجل.",
          "t:MOD b:8B-EC g:mod:11:*",
        ],
        [
          "Step 4: with W=1, REG=101 is BP and R/M=100 is SP.",
          "4) مع W=1 يكون REG=101 هو BP وR/M=100 هو SP.",
          "r:BP r:SP t:REG b:8B-EC g:reg:101:0 g:reg:101:2 g:reg:100:0 g:reg:100:2 g:reg:H:2",
        ],
        [
          "Step 5: D=1, so REG (BP) is the destination. The instruction is MOV BP,SP.",
          "5) بما أن D=1 فالوجهة هي REG (BP). إذن الأمر هو MOV BP,SP.",
          "r:BP r:SP t:DW b:8B-EC g:dw:D:0 g:dw:D:2",
        ],
        [
          "Step 6: test it on the kit. Press RESET, EB, type 600, then NEXT.",
          "6) جرّبه على الكيت: اضغط RESET ثم EB واكتب 600 ثم NEXT.",
          "RESET EB 6 0 0 NEXT",
        ],
        [
          "Step 7: type ⟦8B, NEXT, EC, NEXT|MOV BP,SP⟧, then ⟦CC, NEXT|INT 3⟧.",
          "7) اكتب ⟦8B ثم NEXT ثم EC ثم NEXT|MOV BP,SP⟧ ثم ⟦CC ثم NEXT|INT 3⟧.",
          "8 B NEXT E C NEXT C C NEXT",
        ],
        [
          "Step 8: press TTY, GO, type 600, then TTY. BP now holds the same value as SP.",
          "8) اضغط TTY ثم GO واكتب 600 ثم TTY. يحمل BP الآن نفس قيمة SP.",
          "TTY GO 6 0 0 TTY r:BP r:SP",
        ],
        [
          "Common mistake: reading the two registers in the wrong order. With D=1, REG is the destination, so 8B EC is MOV BP,SP and not MOV SP,BP.",
          "خطأ شائع: قراءة المسجلين بترتيب خاطئ. عندما D=1 يكون REG هو الوجهة، فالكود 8B EC هو MOV BP,SP وليس MOV SP,BP.",
          "t:REG g:reg:101:0 g:reg:101:2 b:8B-EC",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 2: choosing MOD", "مثال 2: اختيار MOD"],
      s: [
        [
          "Goal: choose MOD for three instructions that all use [DI]. In all of them R/M=101 means DI.",
          "الهدف: اختيار MOD لثلاثة أوامر تستخدم كلها [DI]. وفيها كلها تعني R/M=101 المسجل DI.",
          "t:RM g:rm:101:0 g:rm:101:1",
        ],
        [
          "MOV AL,[DI] has no displacement, so MOD=00.",
          "الأمر MOV AL,[DI] ليس فيه إزاحة، إذن MOD=00.",
          "t:MOD g:mod:00:*",
        ],
        [
          "MOV AL,[DI+02H]: 02H fits in 8 bits, so MOD=01 and one displacement byte follows.",
          "الأمر MOV AL,[DI+02H]: القيمة 02H تتسع في 8 بت، إذن MOD=01 ويتبعها بايت إزاحة واحد.",
          "t:MOD g:mod:01:*",
        ],
        [
          "MOV AL,[DI+1000H]: 1000H needs 16 bits, so MOD=10 and two displacement bytes follow.",
          "الأمر MOV AL,[DI+1000H]: القيمة 1000H تحتاج 16 بت، إذن MOD=10 ويتبعها بايتا إزاحة.",
          "t:MOD g:mod:10:*",
        ],
        [
          "Now the bytes. The opcode is 8A (D=1, W=0), AL is REG=000. With MOD=00 the second byte is 00 000 101 = 05: ⟦8A 05|MOV AL,[DI]⟧.",
          "والآن البايتات. الأوبكود 8A (D=1 وW=0) وAL هو REG=000. مع MOD=00 يكون البايت الثاني 00 000 101 = 05: ⟦8A 05|MOV AL,[DI]⟧.",
          "t:REG b:8A-05 g:reg:000:0 g:reg:000:1 g:reg:H:1",
        ],
        [
          "With MOD=01 the byte is 01 000 101 = 45, then the displacement: ⟦8A 45 02|MOV AL,[DI+02H]⟧.",
          "مع MOD=01 يكون البايت 01 000 101 = 45 ثم الإزاحة: ⟦8A 45 02|MOV AL,[DI+02H]⟧.",
          "t:MOD b:8A-45-02 g:mod:01:*",
        ],
        [
          "With MOD=10 the byte is 10 000 101 = 85, then 1000H low byte first: ⟦8A 85 00 10|MOV AL,[DI+1000H]⟧.",
          "مع MOD=10 يكون البايت 10 000 101 = 85 ثم 1000H بالبايت الأدنى أولاً: ⟦8A 85 00 10|MOV AL,[DI+1000H]⟧.",
          "t:MOD b:8A-85-00-10 g:mod:10:*",
        ],
        [
          "Common mistake: using MOD=01 for [DI+80H]. An 8-bit displacement is sign-extended, so 80H would mean -128. Values from 80H up need MOD=10.",
          "خطأ شائع: استعمال MOD=01 في الأمر MOV AL,[DI+80H]. الإزاحة ذات 8 بت تُوسَّع بالإشارة، فالقيمة 80H تعني -128. القيم من 80H فما فوق تحتاج MOD=10.",
          "t:MOD g:mod:01:* g:mod:10:* b:8A-85-80-00",
        ],
      ],
    },
    {
      k: "e",
      t: ["Example 3: encode a MOV", "مثال 3: كتابة كود MOV"],
      s: [
        [
          "Goal: write the machine code of MOV CX,[BX+DI+20H].",
          "الهدف: كتابة الكود الآلي للأمر MOV CX,[BX+DI+20H].",
          "r:CX r:BX r:DI",
        ],
        [
          "Step 1: CX is a register and the destination, so D=1. It is 16-bit, so W=1. The opcode is 8B.",
          "1) المسجل CX هو الوجهة إذن D=1، وهو 16 بت إذن W=1. الأوبكود هو 8B.",
          "t:DW g:dw:D:0 g:dw:D:2 g:dw:W:0 g:dw:W:2",
        ],
        [
          "Step 2: the address has a one-byte displacement (20H), so MOD=01.",
          "2) العنوان فيه إزاحة من بايت واحد (20H)، إذن MOD=01.",
          "t:MOD g:mod:01:*",
        ],
        [
          "Step 3: REG=001 (CX) and R/M=001 (BX+DI). The byte is 01 001 001 = 49.",
          "3) REG=001 (CX) وR/M=001 (BX+DI). فيكون البايت 01 001 001 = 49.",
          "t:REG b:8B-49-20 g:reg:001:0 g:reg:001:2 g:reg:H:2",
        ],
        [
          "Step 4: add the displacement byte 20. The code is ⟦8B 49 20|MOV CX,[BX+DI+20H]⟧.",
          "4) نضيف بايت الإزاحة 20. فيكون الكود ⟦8B 49 20|MOV CX,[BX+DI+20H]⟧.",
          "b:8B-49-20",
        ],
        [
          "Common mistake: stopping at 8B 49. With MOD=01 one displacement byte must follow, so the code is 8B 49 20.",
          "خطأ شائع: التوقف عند 8B 49. مع MOD=01 يجب أن يليهما بايت إزاحة، فيكون الكود 8B 49 20.",
          "t:MOD g:mod:01:* b:8B-49-20",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 1: decode", "تمرين 1: فك الكود"],
      s: [
        [
          "Choose the instruction for 8B D1. Use Hint if needed.",
          "اختر الأمر الذي يمثله الكود 8B D1. استعمل التلميح عند الحاجة.",
          "t:REG h:DX h:CX",
          "8B means D=1, W=1. D1 = 11 010 001: REG=DX, R/M=CX. Answer: MOV DX,CX.",
          "الأوبكود 8B يعني D=1 وW=1. و D1 = 11 010 001: REG=DX وR/M=CX. الجواب: MOV DX,CX.",
          "",
          ["MOV DX,CX", "MOV CX,DX", "MOV DX,BX"],
        ],
        [
          "Choose the instruction for 8B EC.",
          "اختر الأمر الذي يمثله الكود 8B EC.",
          "t:REG h:BP h:SP",
          "EC = 11 101 100: REG=BP, R/M=SP. Answer: MOV BP,SP.",
          "EC = 11 101 100: REG=BP وR/M=SP. الجواب: MOV BP,SP.",
          "",
          ["MOV BP,SP", "MOV SP,BP", "MOV BP,SI"],
        ],
        [
          "Choose the instruction for 8B F0.",
          "اختر الأمر الذي يمثله الكود 8B F0.",
          "t:REG h:SI h:AX",
          "F0 = 11 110 000: REG=SI, R/M=AX. Answer: MOV SI,AX.",
          "F0 = 11 110 000: REG=SI وR/M=AX. الجواب: MOV SI,AX.",
          "",
          ["MOV SI,AX", "MOV AX,SI", "MOV DI,AX"],
        ],
        [
          "Choose the instruction for 8B FE.",
          "اختر الأمر الذي يمثله الكود 8B FE.",
          "t:REG h:DI h:SI",
          "FE = 11 111 110: REG=DI, R/M=SI. Answer: MOV DI,SI.",
          "FE = 11 111 110: REG=DI وR/M=SI. الجواب: MOV DI,SI.",
          "",
          ["MOV DI,SI", "MOV SI,DI", "MOV DI,BP"],
        ],
        [
          "Choose the instruction for 8A C7.",
          "اختر الأمر الذي يمثله الكود 8A C7.",
          "t:REG h:AL h:BH",
          "8A means D=1, W=0 (8-bit). C7 = 11 000 111: REG=AL, R/M=BH. Answer: MOV AL,BH.",
          "الأوبكود 8A يعني D=1 وW=0 (8 بت). و C7 = 11 000 111: REG=AL وR/M=BH. الجواب: MOV AL,BH.",
          "",
          ["MOV AL,BH", "MOV BH,AL", "MOV AX,BX"],
        ],
        [
          "Choose the instruction for 8A EA.",
          "اختر الأمر الذي يمثله الكود 8A EA.",
          "t:REG h:CH h:DL",
          "EA = 11 101 010: REG=CH, R/M=DL. Answer: MOV CH,DL.",
          "EA = 11 101 010: REG=CH وR/M=DL. الجواب: MOV CH,DL.",
          "",
          ["MOV CH,DL", "MOV DL,CH", "MOV BP,DX"],
        ],
        [
          "Choose the instruction for 8A D8.",
          "اختر الأمر الذي يمثله الكود 8A D8.",
          "t:REG h:BL h:AL",
          "D8 = 11 011 000: REG=BL, R/M=AL. Answer: MOV BL,AL.",
          "D8 = 11 011 000: REG=BL وR/M=AL. الجواب: MOV BL,AL.",
          "",
          ["MOV BL,AL", "MOV AL,BL", "MOV BX,AX"],
        ],
        [
          "Choose the instruction for 88 71 02.",
          "اختر الأمر الذي يمثله الكود 88 71 02.",
          "t:REG h:DH g:mod:01:* g:rm:001:0 g:rm:001:1",
          "88 means D=0, W=0: REG to R/M, 8-bit. 71 = 01 110 001: MOD=01, REG=DH, R/M=BX+DI, displacement 02. Answer: MOV [BX+DI+02H],DH.",
          "الأوبكود 88 يعني D=0 وW=0: من REG إلى R/M بحجم 8 بت. و 71 = 01 110 001: MOD=01 وREG=DH وR/M=BX+DI والإزاحة 02. الجواب: MOV [BX+DI+02H],DH.",
          "",
          ["MOV [BX+DI+02H],DH", "MOV DH,[BX+DI+02H]", "MOV [BX+SI+02H],DH"],
        ],
        [
          "Choose the instruction for 8B 87 23 01.",
          "اختر الأمر الذي يمثله الكود 8B 87 23 01.",
          "t:REG h:AX g:mod:10:* g:rm:111:0 g:rm:111:1",
          "8B means D=1, W=1. 87 = 10 000 111: MOD=10, REG=AX, R/M=BX. Displacement 23 01 = 0123H. Answer: MOV AX,[BX+0123H].",
          "الأوبكود 8B يعني D=1 وW=1. و 87 = 10 000 111: MOD=10 وREG=AX وR/M=BX. الإزاحة 23 01 = 0123H. الجواب: MOV AX,[BX+0123H].",
          "",
          ["MOV AX,[BX+0123H]", "MOV [BX+0123H],AX", "MOV AX,[BP+0123H]"],
        ],
        [
          "Choose the instruction for 89 1E 00 06.",
          "اختر الأمر الذي يمثله الكود 89 1E 00 06.",
          "t:REG h:BX g:mod:00:* g:rm:110:0 g:rm:110:1",
          "89 means D=0, W=1. 1E = 00 011 110: MOD=00, REG=BX, R/M=110 direct address. Address 00 06 = 0600H. Answer: MOV [0600H],BX.",
          "الأوبكود 89 يعني D=0 وW=1. و 1E = 00 011 110: MOD=00 وREG=BX وR/M=110 عنوان مباشر. العنوان 00 06 = 0600H. الجواب: MOV [0600H],BX.",
          "",
          ["MOV [0600H],BX", "MOV BX,[0600H]", "MOV [0006H],BX"],
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 2: encode", "تمرين 2: كتابة الكود"],
      s: [
        [
          "Write the machine code of MOV AX,BX. Store it at 0600: RESET, EB, 600, NEXT, then each byte followed by NEXT.",
          "اكتب الكود الآلي للأمر MOV AX,BX وخزّنه عند 0600: RESET ثم EB ثم 600 ثم NEXT ثم كل بايت متبوعاً بـ NEXT.",
          "EB t:REG h:AX h:BX",
          "D=1, W=1 gives 8B. MOD=11, REG=AX (000), R/M=BX (011): 11 000 011 = C3. Code: 8B C3.",
          "D=1 وW=1 تعطي 8B. وMOD=11 وREG=AX (000) وR/M=BX (011): 11 000 011 = C3. الكود: 8B C3.",
          "P0600=8BC3",
        ],
        [
          "Next: MOV BL,CH. Store its code at 0600.",
          "التالي: MOV BL,CH. خزّن كوده عند 0600.",
          "EB t:REG h:BL h:CH",
          "D=1, W=0 gives 8A. MOD=11, REG=BL (011), R/M=CH (101): 11 011 101 = DD. Code: 8A DD.",
          "D=1 وW=0 تعطي 8A. وMOD=11 وREG=BL (011) وR/M=CH (101): 11 011 101 = DD. الكود: 8A DD.",
          "P0600=8ADD",
        ],
        [
          "Next: MOV AH,[0500H]. Store its code at 0600.",
          "التالي: MOV AH,[0500H]. خزّن كوده عند 0600.",
          "EB t:REG h:AH g:mod:00:* g:rm:110:0 g:rm:110:1",
          "D=1, W=0 gives 8A. MOD=00, REG=AH (100), R/M=110 (direct address): 00 100 110 = 26. Address 0500, low byte first: 00 05. Code: 8A 26 00 05.",
          "D=1 وW=0 تعطي 8A. وMOD=00 وREG=AH (100) وR/M=110 (عنوان مباشر): 00 100 110 = 26. العنوان 0500 بالبايت الأدنى أولاً: 00 05. الكود: 8A 26 00 05.",
          "P0600=8A260005",
        ],
        [
          "Next: MOV [0450H],BL. Store its code at 0600.",
          "التالي: MOV [0450H],BL. خزّن كوده عند 0600.",
          "EB t:REG h:BL g:mod:00:* g:rm:110:0 g:rm:110:1",
          "D=0, W=0 gives 88. MOD=00, REG=BL (011), R/M=110 (direct address): 00 011 110 = 1E. Address 0450: 50 04. Code: 88 1E 50 04.",
          "D=0 وW=0 تعطي 88. وMOD=00 وREG=BL (011) وR/M=110 (عنوان مباشر): 00 011 110 = 1E. العنوان 0450: 50 04. الكود: 88 1E 50 04.",
          "P0600=881E5004",
        ],
        [
          "Next: MOV [BX+SI],CX. Store its code at 0600.",
          "التالي: MOV [BX+SI],CX. خزّن كوده عند 0600.",
          "EB t:REG h:CX g:mod:00:* g:rm:000:0 g:rm:000:1",
          "D=0, W=1 gives 89. MOD=00, REG=CX (001), R/M=BX+SI (000): 00 001 000 = 08. Code: 89 08.",
          "D=0 وW=1 تعطي 89. وMOD=00 وREG=CX (001) وR/M=BX+SI (000): 00 001 000 = 08. الكود: 89 08.",
          "P0600=8908",
        ],
        [
          "Next: MOV DL,[BP+SI+1234H]. Store its code at 0600.",
          "التالي: MOV DL,[BP+SI+1234H]. خزّن كوده عند 0600.",
          "EB t:REG h:DL g:mod:10:* g:rm:010:0 g:rm:010:1",
          "D=1, W=0 gives 8A. MOD=10 (16-bit displacement), REG=DL (010), R/M=BP+SI (010): 10 010 010 = 92. Displacement 1234: 34 12. Code: 8A 92 34 12.",
          "D=1 وW=0 تعطي 8A. وMOD=10 (إزاحة 16 بت) وREG=DL (010) وR/M=BP+SI (010): 10 010 010 = 92. الإزاحة 1234: 34 12. الكود: 8A 92 34 12.",
          "P0600=8A923412",
        ],
        [
          "Next: MOV [DI+56H],AL. Store its code at 0600.",
          "التالي: MOV [DI+56H],AL. خزّن كوده عند 0600.",
          "EB t:REG h:AL g:mod:01:* g:rm:101:0 g:rm:101:1",
          "D=0, W=0 gives 88. MOD=01 (56H fits in 8 bits), REG=AL (000), R/M=DI (101): 01 000 101 = 45. Code: 88 45 56.",
          "D=0 وW=0 تعطي 88. وMOD=01 (القيمة 56H تتسع في 8 بت) وREG=AL (000) وR/M=DI (101): 01 000 101 = 45. الكود: 88 45 56.",
          "P0600=884556",
        ],
        [
          "Next: MOV SI,FC67H. Store its code at 0600.",
          "التالي: MOV SI,FC67H. خزّن كوده عند 0600.",
          "EB t:REG h:SI",
          "This is an immediate MOV into a register: B8 + register code. SI is 110, so B8+6 = BE. The value FC67 goes low byte first. Code: BE 67 FC.",
          "هذا أمر MOV بقيمة فورية إلى مسجل: B8 + رمز المسجل. رمز SI هو 110 فيكون B8+6 = BE. والقيمة FC67 بالبايت الأدنى أولاً. الكود: BE 67 FC.",
          "P0600=BE67FC",
        ],
        [
          "Next: MOV SP,[0800H]. Store its code at 0600.",
          "التالي: MOV SP,[0800H]. خزّن كوده عند 0600.",
          "EB t:REG h:SP g:mod:00:* g:rm:110:0 g:rm:110:1",
          "D=1, W=1 gives 8B. MOD=00, REG=SP (100), R/M=110 (direct address): 00 100 110 = 26. Address 0800: 00 08. Code: 8B 26 00 08.",
          "D=1 وW=1 تعطي 8B. وMOD=00 وREG=SP (100) وR/M=110 (عنوان مباشر): 00 100 110 = 26. العنوان 0800: 00 08. الكود: 8B 26 00 08.",
          "P0600=8B260008",
        ],
        [
          "Last one: MOV [BX],CL. Store its code at 0600.",
          "الأخير: MOV [BX],CL. خزّن كوده عند 0600.",
          "EB t:REG h:CL g:mod:00:* g:rm:111:0 g:rm:111:1",
          "D=0, W=0 gives 88. MOD=00, REG=CL (001), R/M=BX (111): 00 001 111 = 0F. Code: 88 0F.",
          "D=0 وW=0 تعطي 88. وMOD=00 وREG=CL (001) وR/M=BX (111): 00 001 111 = 0F. الكود: 88 0F.",
          "P0600=880F",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 3: memory to BL", "تمرين 3: من الذاكرة إلى BL"],
      s: [
        [
          "Task: move the byte at 0700 into BL, copy BL into AL, then stop. First store the test value 6E at 0700.",
          "المهمة: انقل البايت الموجود عند 0700 إلى BL ثم انسخ BL إلى AL ثم توقف. خزّن أولاً القيمة التجريبية 6E عند 0700.",
          "EB t:REG h:BL h:AL",
          "RESET, EB, 700, NEXT, 6E (keys 6 then E), NEXT.",
          "RESET ثم EB ثم 700 ثم NEXT ثم 6E (المفتاح 6 ثم E) ثم NEXT.",
          "M0700=6E",
        ],
        [
          "Now write the program at 0800:\nMOV BL,[0700]\nMOV AL,BL\nHLT\nEnter its machine code.",
          "اكتب الآن البرنامج عند 0800:\nMOV BL,[0700]\nMOV AL,BL\nHLT\nأدخل الكود الآلي له.",
          "EB t:REG h:BL g:mod:00:* g:rm:110:0 g:rm:110:1",
          "MOV BL,[0700] = 8A 1E 00 07. MOV AL,BL = 8A C3. HLT = F4, or CC in its place. So type 8A 1E 00 07 8A C3 CC.",
          "MOV BL,[0700] = 8A 1E 00 07. وMOV AL,BL = 8A C3. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب 8A 1E 00 07 8A C3 CC.",
          "P0800=8A1E00078AC3CC",
        ],
        [
          "Run it: TTY, GO, 800, then TTY. Both AL and BL should become 6E.",
          "شغّله: TTY ثم GO ثم 800 ثم TTY. يجب أن يصبح AL وBL كلاهما 6E.",
          "r:AX r:BX t:REG",
          "TTY, GO, 8, 0, 0, TTY.",
          "TTY ثم GO ثم 8 ثم 0 ثم 0 ثم TTY.",
          "AL=6E&BL=6E",
        ],
        [
          "To see the result on the 7-segment display: press REG, then 0 (AX). The two right digits are AL = 6E.",
          "لرؤية النتيجة على الشاشة السباعية: اضغط REG ثم 0 (AX). الخانتان اليمنيان هما AL = 6E.",
          "REG 0 dl t:REG h:AL h:BL",
        ],
      ],
    },
    {
      k: "x",
      t: ["Exercise 4: what does it do?", "تمرين 4: ماذا يفعل البرنامج؟"],
      s: [
        [
          "What does this program do?\nMOV CH,[0600H]\nMOV BL,[0700H]\nMOV AL,CH\nMOV AH,BL\nMOV [0800],AX\nHLT",
          "ماذا يفعل هذا البرنامج؟\nMOV CH,[0600H]\nMOV BL,[0700H]\nMOV AL,CH\nMOV AH,BL\nMOV [0800],AX\nHLT",
          "t:REG",
          "It reads the bytes at 0600 and 0700, packs them into AX (AL = [0600], AH = [0700]) and stores AX at 0800-0801.",
          "يقرأ البايتين عند 0600 و0700 ويجمعهما في AX (AL = [0600] وAH = [0700]) ثم يخزّن AX عند 0800-0801.",
        ],
        [
          "Store test bytes: 25 at 0600 and 9C at 0700 (EB, address, NEXT, value, NEXT; press RESET between them).",
          "خزّن بايتات تجريبية: 25 عند 0600 و9C عند 0700 (EB ثم العنوان ثم NEXT ثم القيمة ثم NEXT، مع RESET بينهما).",
          "EB t:REG",
          "RESET, EB, 600, NEXT, 25, NEXT. Then RESET, EB, 700, NEXT, 9C, NEXT.",
          "RESET ثم EB ثم 600 ثم NEXT ثم 25 ثم NEXT. بعدها RESET ثم EB ثم 700 ثم NEXT ثم 9C ثم NEXT.",
          "M0600=25&M0700=9C",
        ],
        [
          "Enter the program at 0500 as machine code (RESET, EB, 500, NEXT, then every byte with NEXT). It writes its result at 0800, over the Exercise 3 program.",
          "أدخل البرنامج عند 0500 ككود آلي (RESET ثم EB ثم 500 ثم NEXT ثم كل بايت مع NEXT). ويكتب نتيجته عند 0800 فوق برنامج التمرين 3.",
          "EB t:REG",
          "8A 2E 00 06 = MOV CH,[0600]. 8A 1E 00 07 = MOV BL,[0700]. 8A C5 = MOV AL,CH. 8A E3 = MOV AH,BL. 89 06 00 08 = MOV [0800],AX. CC = INT 3, which ends the program in place of HLT (F4).",
          "8A 2E 00 06 = MOV CH,[0600]. و8A 1E 00 07 = MOV BL,[0700]. و8A C5 = MOV AL,CH. و8A E3 = MOV AH,BL. و89 06 00 08 = MOV [0800],AX. وCC = INT 3 وهو ينهي البرنامج بدلاً من HLT (F4).",
          "P0500=8A2E00068A1E00078AC58AE389060008CC",
        ],
        [
          "Run it: TTY, GO, 500, TTY. AX becomes 9C25 and 0800-0801 hold 25 9C.",
          "شغّله: TTY ثم GO ثم 500 ثم TTY. يصبح AX = 9C25 وتحمل الخانتان 0800-0801 القيمتين 25 9C.",
          "r:AX t:REG h:AX",
          "TTY, GO, 5, 0, 0, TTY.",
          "TTY ثم GO ثم 5 ثم 0 ثم 0 ثم TTY.",
          "AX=9C25&M0800=259C",
        ],
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        ["With W=0, the REG code 100 means AH.", "عندما W=0 يعني الرمز 100 في REG المسجل AH.", true],
        ["MOV CX,DX is written in machine code as 8B CA.", "الأمر MOV CX,DX كوده الآلي 8B CA.", true],
        ["The code 89 D8 is MOV AX,BX.", "الكود 89 D8 هو MOV AX,BX.", true],
        [
          "MOV SI,FC67H is written as BE FC 67.",
          "الأمر MOV SI,FC67H كوده BE FC 67.",
          false,
          "The value is stored low byte first: BE 67 FC.",
          "القيمة تُخزَّن بالبايت الأدنى أولاً: BE 67 FC.",
        ],
        [
          "MOV AL,[DI+80H] can use MOD=01.",
          "الأمر MOV AL,[DI+80H] يمكن أن يستعمل MOD=01.",
          false,
          "80H does not fit in a signed 8-bit displacement (it would mean -128), so MOD=10 is needed.",
          "القيمة 80H لا تناسب إزاحة 8 بت بإشارة (ستعني -128)، لذلك نحتاج MOD=10.",
        ],
        [
          "The code 8B 0E 00 05 is MOV CX,[0005H].",
          "الكود 8B 0E 00 05 هو MOV CX,[0005H].",
          false,
          "The address is stored low byte first: 00 05 means 0500H.",
          "العنوان يُخزَّن بالبايت الأدنى أولاً: 00 05 تعني 0500H.",
        ],
        [
          "MOD=00 with R/M=110 means [BP].",
          "القيمة MOD=00 مع R/M=110 تعني [BP].",
          false,
          "It means a direct address: a 16-bit address follows.",
          "هي تعني عنواناً مباشراً: يليها عنوان من 16 بت.",
        ],
        ["The byte 01 011 110 is 5E in hex.", "البايت 01 011 110 هو 5E بنظام Hex.", true],
      ],
    },
  ],
};
/* Level 3 Arabic: every Latin/number run is wrapped in directional isolates so mixed Arabic/English text reads in the right order */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x == "string" ? x.replace(R, "⁦$&⁩") : x);
  LV[3].forEach((m) => {
    m.t[1] = w(m.t[1]);
    (m.s || []).forEach((t) => {
      t[1] = w(t[1]);
      if (m.k == "x" && t[4]) t[4] = w(t[4]);
    });
    (m.q || []).forEach((q) => {
      q[1] = w(q[1]);
      if (q[4]) q[4] = w(q[4]);
    });
  });
})();
/* Final tests of levels 1 and 2: 6 questions each, mostly practical / programming (machine code, memory order, running a program) */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x == "string" ? x.replace(R, "⁦$&⁩") : x),
    add = (n, A, keep) => {
      const q = LV[n].find((m) => m.k == "q").q;
      A.forEach((r) => {
        r[1] = w(r[1]);
        if (r[4]) r[4] = w(r[4]);
        q.push(r);
      });
      const k = keep.map((i) => q[i]);
      q.splice(0, q.length, ...k);
    };
  add(
    1,
    [
      [
        "To store a program at 400: press EB, type 400, NEXT, then type each byte followed by NEXT.",
        "لتخزين برنامج عند 400: اضغط EB واكتب 400 ثم NEXT، ثم اكتب كل بايت متبوعاً بـ NEXT.",
        true,
      ],
      [
        "The program B4 6C CC ends with AL = 6C.",
        "البرنامج B4 6C CC ينتهي وقيمة AL تساوي 6C.",
        false,
        "B4 is MOV AH, so 6C goes into AH, not AL.",
        "الأمر B4 هو MOV AH، فتذهب القيمة 6C إلى AH وليس AL.",
      ],
      [
        "To run the program stored at 400: press TTY, then GO, type 400, then TTY.",
        "لتشغيل البرنامج المخزّن عند 400: اضغط TTY ثم GO واكتب 400 ثم TTY.",
        true,
      ],
      [
        "If AX = DFA1, then AL = DF and AH = A1.",
        "إذا كان AX = DFA1 فإن AL = DF وAH = A1.",
        false,
        "AH is the high byte: AH = DF and AL = A1.",
        "AH هو البايت العلوي: AH = DF وAL = A1.",
      ],
    ],
    [1, 2, 3, 4, 5, 6],
  );
  add(
    2,
    [
      ["MOV DL,8C is written in machine code as B2 8C.", "الأمر MOV DL,8C كوده الآلي B2 8C.", true],
      ["The code BB 3E 94 loads BX with 943E.", "الكود BB 3E 94 يحمّل BX بالقيمة 943E.", true],
      [
        "After DL = 8C and DH = AF, the register DX = 8CAF.",
        "بعد أن يصبح DL = 8C وDH = AF يكون المسجل DX = 8CAF.",
        false,
        "DH is the high byte, so DX = AF8C.",
        "DH هو البايت العلوي، فيكون DX = AF8C.",
      ],
      ["To reach BX press ER, then key 1.", "للوصول إلى BX اضغط ER ثم المفتاح 1.", true],
      [
        "In the code 89 1E 50 06 the address is 5006.",
        "في الكود 89 1E 50 06 يكون العنوان هو 5006.",
        false,
        "The address is stored low byte first: 50 06 means 0650.",
        "العنوان يُخزَّن بالبايت الأدنى أولاً: 50 06 تعني 0650.",
      ],
    ],
    [3, 1, 4, 5, 6, 7],
  );
})();
/* Final tests v3: 9 questions per level = 3 true/false + 3 multiple choice (3 options) + 3 typed on the kit, in scattered order.
   true/false: [en, ar, bool, expEn, expAr]   multiple choice: [en, ar, null, expEn, expAr, [correct, wrong, wrong]]   typed: [en, ar, null, hintEn, hintAr, check] */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x == "string" ? x.replace(R, "⁦$&⁩") : x);
  const T = (e, a, v, xe, xa) => [e, a, v, xe, xa],
    M = (e, a, o, xe, xa) => [e, a, null, xe, xa, o],
    X = (e, a, he, ha, ck) => [e, a, null, he, ha, ck];
  const S = {
    1: [
      T(
        "B8 BB AA loads AABB into BX.",
        "الأمر B8 BB AA يضع AABB في BX.",
        false,
        "B8 is MOV AX, so AABB goes into AX, not BX.",
        "الأمر B8 هو MOV AX، فتُخزَّن AABB في AX وليس BX.",
      ),
      M(
        "Which register is the low half of AX?",
        "أي مسجل هو النصف الأدنى من AX؟",
        ["AL", "AH", "BX"],
        "AL is the low byte of AX, and AH is the high byte.",
        "AL هو البايت الأدنى من AX، وAH هو البايت الأعلى.",
      ),
      X(
        "Store the byte 5A at address 400.",
        "خزّن البايت 5A عند العنوان 400.",
        "RESET, EB, 400, NEXT, 5A, NEXT.",
        "RESET ثم EB ثم 400 ثم NEXT ثم 5A ثم NEXT.",
        "M0400=5A",
      ),
      M(
        "Which key lets you read and write a memory byte?",
        "أي مفتاح يتيح قراءة بايت من الذاكرة وكتابته؟",
        ["EB", "ER", "GO"],
        "EB examines a memory byte. ER examines a register and GO runs a program.",
        "المفتاح EB يفحص بايتاً من الذاكرة. أما ER فيفحص مسجلاً وGO يشغّل برنامجاً.",
      ),
      T(
        "To store a program at 400: press EB, type 400, NEXT, then type each byte followed by NEXT.",
        "لتخزين برنامج عند 400: اضغط EB واكتب 400 ثم NEXT، ثم اكتب كل بايت متبوعاً بـ NEXT.",
        true,
      ),
      X(
        "Show register BX on the display.",
        "اعرض المسجل BX على الشاشة.",
        "Press ER, then key 1 (BX).",
        "اضغط ER ثم المفتاح 1 (BX).",
        "V=1",
      ),
      M(
        "What does the byte CC do at the end of the programs?",
        "ماذا يفعل البايت CC في نهاية البرامج؟",
        ["It ends the program", "It loads AH", "It starts the program"],
        "CC is the instruction INT 3: it ends the program and returns to the monitor. HLT (F4) also stops it.",
        "البايت CC هو الأمر INT 3: ينهي البرنامج ويعيدك إلى برنامج المراقب. والأمر HLT (كوده F4) يوقفه أيضاً.",
      ),
      T(
        "If AX = DFA1, then AL = DF and AH = A1.",
        "إذا كان AX = DFA1 فإن AL = DF وAH = A1.",
        false,
        "AH is the high byte: AH = DF and AL = A1.",
        "AH هو البايت العلوي: AH = DF وAL = A1.",
      ),
      X(
        "Put E3 in AL and 1D in AH, then run it, so that AX = 1DE3.",
        "ضع E3 في AL و1D في AH ثم شغّله، فيصبح AX = 1DE3.",
        "B0 E3, B4 1D, then CC. Then TTY, GO, the address, TTY.",
        "B0 E3 ثم B4 1D ثم CC. بعدها TTY ثم GO ثم العنوان ثم TTY.",
        "AX=1DE3",
      ),
    ],
    2: [
      M(
        "AB is at 500 and 7D is at 501. Which 16-bit value is read from 500?",
        "AB عند 500 و7D عند 501. ما القيمة 16 بت المقروءة من 500؟",
        ["7DAB", "AB7D", "7DBA"],
        "Low byte first: AB is the low half, so the value is 7DAB.",
        "البايت الأدنى أولاً: AB هو النصف الأدنى، فتكون القيمة 7DAB.",
      ),
      T(
        "MOV AX,CX copies AX into CX.",
        "الأمر MOV AX,CX ينسخ AX إلى CX.",
        false,
        "The destination is written first: MOV AX,CX copies CX into AX.",
        "الوجهة تُكتب أولاً: الأمر MOV AX,CX ينسخ CX إلى AX.",
      ),
      X(
        "Store the byte 6B at address 0700.",
        "خزّن البايت 6B عند العنوان 0700.",
        "RESET, EB, 700, NEXT, 6B, NEXT.",
        "RESET ثم EB ثم 700 ثم NEXT ثم 6B ثم NEXT.",
        "M0700=6B",
      ),
      T(
        "To store the value 60AB at address 500: write AB at 500 and 60 at 501 (the low byte is written first).",
        "لتخزين القيمة 60AB في العنوان 500: نكتب AB في 500 و60 في 501 (البايت الأدنى يُكتب أولاً).",
        true,
      ),
      M(
        "Which code is MOV AX,CX?",
        "أي كود هو MOV AX,CX؟",
        ["8B C1", "8B C8", "8B C2"],
        "8B C1 copies CX into AX. 8B C8 is MOV CX,AX and 8B C2 is MOV AX,DX.",
        "الكود 8B C1 ينسخ CX إلى AX. أما 8B C8 فهو MOV CX,AX و8B C2 هو MOV AX,DX.",
      ),
      M(
        "To check BX with ER, which key do you press after ER?",
        "لفحص BX بـ ER، أي مفتاح تضغط بعد ER؟",
        ["1", "0", "3"],
        "BX is key 1 (AX 0, BX 1, CX 2, DX 3).",
        "BX هو المفتاح 1 (AX هو 0 وBX هو 1 وCX هو 2 وDX هو 3).",
      ),
      X(
        "Show register DX on the display.",
        "اعرض المسجل DX على الشاشة.",
        "Press ER, then key 3 (DX).",
        "اضغط ER ثم المفتاح 3 (DX).",
        "V=3",
      ),
      T(
        "In the code 89 1E 50 06 the address is 5006.",
        "في الكود 89 1E 50 06 يكون العنوان هو 5006.",
        false,
        "The address is stored low byte first: 50 06 means 0650.",
        "العنوان يُخزَّن بالبايت الأدنى أولاً: 50 06 تعني 0650.",
      ),
      X(
        "Make BX = 7A2D, store BX at 0680, then run it.",
        "اجعل BX = 7A2D وخزّنه عند 0680 ثم شغّل البرنامج.",
        "BB 2D 7A, 89 1E 80 06, then CC. Then TTY, GO, the address, TTY.",
        "BB 2D 7A ثم 89 1E 80 06 ثم CC. بعدها TTY ثم GO ثم العنوان ثم TTY.",
        "BX=7A2D&M0680=2D7A",
      ),
    ],
    3: [
      X(
        "Write MOV BX,CX as machine code at address 0A00.",
        "اكتب الأمر MOV BX,CX ككود آلي عند العنوان 0A00.",
        "8B D9: after 8B comes MOD=11, REG=011 (BX), R/M=001 (CX), which is D9.",
        "8B D9: بعد 8B يأتي MOD=11 وREG=011 (BX) وR/M=001 (CX) أي D9.",
        "P0A00=8BD9",
      ),
      T("The code 89 D8 is MOV AX,BX.", "الكود 89 D8 هو MOV AX,BX.", true),
      M(
        "With W=0, which register does the REG code 100 mean?",
        "عندما W=0، أي مسجل يعني الرمز 100 في REG؟",
        ["AH", "AX", "SP"],
        "With W=0 the 8-bit registers are used: 100 is AH. With W=1 it would be SP.",
        "مع W=0 تُستعمل مسجلات 8 بت: الرمز 100 هو AH. أما مع W=1 فيكون SP.",
      ),
      T(
        "MOV SI,FC67H is written as BE FC 67.",
        "الأمر MOV SI,FC67H كوده BE FC 67.",
        false,
        "The value is stored low byte first: BE 67 FC.",
        "القيمة تُخزَّن بالبايت الأدنى أولاً: BE 67 FC.",
      ),
      X(
        "Write MOV AX,DX as machine code at address 0B00.",
        "اكتب الأمر MOV AX,DX ككود آلي عند العنوان 0B00.",
        "8B C2: MOD=11, REG=000 (AX), R/M=010 (DX), which is C2.",
        "8B C2: MOD=11 وREG=000 (AX) وR/M=010 (DX) أي C2.",
        "P0B00=8BC2",
      ),
      M(
        "The byte 01 011 110 is which hex value?",
        "البايت 01 011 110 هو أي قيمة Hex؟",
        ["5E", "6E", "5B"],
        "0101 is 5 and 1110 is E, so the byte is 5E.",
        "0101 هو 5 و1110 هو E، فالبايت هو 5E.",
      ),
      T(
        "The code 8B 0E 00 05 is MOV CX,[0005H].",
        "الكود 8B 0E 00 05 هو MOV CX,[0005H].",
        false,
        "The address is stored low byte first: 00 05 means 0500H.",
        "العنوان يُخزَّن بالبايت الأدنى أولاً: 00 05 تعني 0500H.",
      ),
      M(
        "Which code is MOV CX,DX?",
        "أي كود هو MOV CX,DX؟",
        ["8B CA", "8B D1", "8B C2"],
        "8B CA: MOD=11, REG=001 (CX), R/M=010 (DX). 8B D1 is the reverse, MOV DX,CX.",
        "8B CA: MOD=11 وREG=001 (CX) وR/M=010 (DX). أما 8B D1 فهو العكس MOV DX,CX.",
      ),
      X(
        "Store 6D at 0900. Then at 0A00 write and run: MOV DL,[0900H], MOV AL,DL, HLT. AL must become 6D.",
        "خزّن 6D عند 0900. ثم اكتب عند 0A00 وشغّل: MOV DL,[0900H] ثم MOV AL,DL ثم HLT. يجب أن يصبح AL = 6D.",
        "EB 900: 6D. Then EB A00: 8A 16 00 09, 8A C2, CC. Then TTY, GO, A00, TTY.",
        "EB ثم 900: القيمة 6D. ثم EB ثم A00: 8A 16 00 09 ثم 8A C2 ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
        "AL=6D&M0900=6D",
      ),
    ],
  };
  Object.keys(S).forEach((n) => {
    const q = LV[n].find((m) => m.k == "q").q;
    q.splice(
      0,
      q.length,
      ...S[n].map((r) => {
        r[1] = w(r[1]);
        if (r[4]) r[4] = w(r[4]);
        return r;
      }),
    );
  });
})();
/* Final tests: assembly instructions (MOV AX,CX / MOV DL,8C / MOV AH ...) are shown as code chips, like in the examples and exercises */ (function () {
  const I = /MOV(?: [A-Z]{2}| \[[0-9A-F]{2,4}\])(?:,(?:[A-Z]{2}|\[[0-9A-F]{2,4}\]|[0-9A-F]{2,4}))?/g,
    c = (x) => (typeof x == "string" ? x.replace(I, "$&") : x);
  Object.keys(LV).forEach((n) =>
    LV[n].forEach((m) =>
      (m.q || []).forEach((q) => {
        [0, 1, 3, 4].forEach((i) => {
          q[i] = c(q[i]);
        });
      }),
    ),
  );
})();
function tkQi(ok) {
  return (
    '<svg class="ic qk" viewBox="0 0 24 24" aria-hidden="true">' +
    (ok ? '<path d="M5.5 12.8l4.3 4.3L18.5 7.6"/>' : '<path d="M7 7l10 10M17 7L7 17"/>') +
    "</svg>"
  );
}
function tkQz(p, a) {
  const sk = g("tks");
  if (sk) {
    sk.textContent = a ? "تخطي" : "Skip";
    sk.title = sk.textContent;
    sk.setAttribute("aria-label", sk.title);
    sk.disabled = !tkSkOk(p);
  }
  const q = p.it.k == "q",
    n = g("tkn"),
    f = g("tkp");
  f.innerHTML = tkQi(0);
  f.title = a ? "خطأ" : "False";
  f.setAttribute("aria-label", f.title);
  if (q) {
    n.innerHTML = tkQi(1);
    n.title = a ? "صح" : "True";
  } else {
    n.textContent = a ? "‹" : "›";
    n.title = a ? "التالي" : "Next";
  }
  n.setAttribute("aria-label", n.title);
}
function tkCk() {
  return '<svg class="ic ck" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg>';
}
function tmI(a) {
  const L = LV[TV],
    kn = {
      c: a ? "مفهوم" : "Concept",
      e: a ? "مثال" : "Example",
      x: a ? "تمرين" : "Exercise",
      q: a ? "اختبار" : "Test",
    };
  return (
    "<button type=button class=lb>" +
    (a ? "› " : "‹ ") +
    (a ? "المستوى " : "Level ") +
    TV +
    "</button>" +
    (tmLv(TV, a) ? "<div class=lvi>" + tmLv(TV, a, 1) + "</div>" : "") +
    (L
      ? L.map(
          (m, i) =>
            '<button type=button class="lv li kd-' +
            m.k +
            (DN[TV + "." + i] ? " dn" : "") +
            '" data-i=' +
            i +
            "><span class=n>" +
            (i + 1) +
            "</span><span class=tx><b>" +
            m.t[+a] +
            "</b><i>" +
            kn[m.k] +
            "</i></span><span class=st>" +
            (DN[TV + "." + i] ? tkCk() : "▶") +
            "</span></button>",
        ).join("")
      : "<p class=tmz>" + (a ? "المحتوى قريباً" : "Coming soon") + "</p>")
  );
}
function tmAp() {
  document.querySelectorAll(".tkhl").forEach((e) => e.classList.remove("tkhl"));
  void document.body.offsetWidth;
  const m = { EB: 0, ER: 1, GO: 2, ST: 3, EW: 7, TTY: "." };
  HLT.forEach((t) => {
    const e =
      t == "dh"
        ? [...g("dsp").children].slice(4, 6)
        : t == "dl"
          ? [...g("dsp").children].slice(6, 8)
          : t == "DSP"
            ? [g("dsp")]
            : t == "FKEYS"
              ? [...document.querySelectorAll("#keys .b")]
              : t.startsWith("f:")
                ? [[...g("fl").children].find((x) => x.textContent.trim() == t.slice(2))]
                : t.startsWith("r:")
                  ? [[...g("regs").children].find((x) => x.textContent.trim().split(" ")[0] == t.slice(2))]
                  : [
                      document.querySelector(
                        '#keys [data-k="' +
                          (t in m ? m[t] : /^[0-9A-F]$/.test(t) ? parseInt(t, 16) : t) +
                          '"]',
                      ),
                    ];
    e.forEach((x) => x && x.classList.add("tkhl"));
  });
  window.tbHL && tbHL(HLT, PL && PL.lv);
}
function tmHL(a) {
  HLT = a;
  tmAp();
}
new MutationObserver(tmAp).observe(g("regs"), { childList: true, subtree: true });
function tmEnd() {
  tmEndBefore.forEach((f) => f());
  PL = 0;
  delete g("tmw").dataset.lv;
  window.boHide && boHide();
  tmW = 0;
  HLT = [];
  tmAp();
  tmWg();
  g("tmw").classList.remove("ls", "hx", "cv", "fin", "xd", "qz", "qn", "qm", "big", "bs", "xo");
  g("tkn").classList.remove("tkg");
}
const SQ = {
  "1.4.1": "RESET ER 0",
  "1.4.4": "1 2 3 4 NEXT",
  "1.4.5": "TTY",
  "1.5.1": "RESET",
  "1.5.2": "EB 4 0 0",
  "1.5.3": "NEXT",
  "1.5.4": "B 8 NEXT",
  "1.5.5": "B B NEXT A A NEXT",
  "1.5.6": "C C NEXT",
  "1.5.7": "TTY GO 4 0 0",
  "1.5.8": "TTY",
  "1.6.1": "EB 6 0 0 NEXT",
  "1.6.2": "B 0 NEXT 4 5 NEXT C C NEXT",
  "1.6.3": "TTY GO 6 0 0",
  "1.6.4": "TTY",
  "1.7.1": "EB 5 0 0 NEXT B 4 NEXT",
  "1.7.2": "6 C NEXT C C NEXT",
  "1.7.3": "TTY GO 5 0 0 TTY",
  "2.3.1": "EB 5 0 0 NEXT",
  "2.3.2": "A B NEXT 7 D NEXT",
  "2.3.3": "RESET EB 7 0 0",
  "2.3.4": "NEXT 8 B NEXT 0 E NEXT 0 0 NEXT 0 5 NEXT 8 B NEXT C 1 NEXT C C NEXT",
  "2.3.5": "TTY GO 7 0 0 TTY",
  "2.4.1": "EB 6 0 0 NEXT A F NEXT",
  "2.4.2": "RESET EB 8 0 0 NEXT B 2 NEXT 8 C NEXT",
  "2.4.3": "8 A NEXT 3 6 NEXT 0 0 NEXT 0 6 NEXT",
  "2.4.4": "8 B NEXT C 2 NEXT C C NEXT",
  "2.4.5": "TTY GO 8 0 0 TTY",
  "2.5.1": "EB 4 0 0 NEXT B B NEXT 3 E NEXT 9 4 NEXT",
  "2.5.2": "8 9 NEXT 1 E NEXT 5 0 NEXT 0 6 NEXT C C NEXT",
  "2.5.3": "TTY GO 4 0 0 TTY",
  "2.5.4": "EB 6 5 0 NEXT",
  "3.6.6": "RESET EB 6 0 0 NEXT",
  "3.6.7": "8 B NEXT E C NEXT C C NEXT",
  "3.6.8": "TTY GO 6 0 0 TTY",
};
/* Levels 1-2: extra step after storing a value in a register: check it with ER + the register key (0 AX, 1 BX, 2 CX, 3 DX), then TTY to leave */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "⁦$&⁩"),
    X = (h) => [
      "Check AX: press ER, then 0 (AX). The display shows " + h + ". Then press TTY to leave.",
      w("تحقق من AX: اضغط ER ثم 0 (AX) فتظهر القيمة " + h + ". ثم اضغط TTY للخروج."),
      "r:AX",
      "Press ER, then key 0 (AX), then TTY.",
      w("اضغط ER ثم المفتاح 0 (AX) ثم TTY."),
      "AX=" + h + "&V=0",
    ];
  const e1 = LV[1][5].s,
    e2 = LV[1][6].s,
    e3 = LV[1][7].s;
  e1.push([
    "Step 9: check AX: press ER, then 0 (AX). The data display shows AABB. Then press TTY to leave.",
    w("9) تحقق من AX: اضغط ER ثم 0 (AX) فتظهر القيمة AABB. ثم اضغط TTY للخروج."),
    "r:AX",
  ]);
  SQ["1.5.9"] = "ER 0 TTY";
  e2.push([
    "Step 5: check AX: press ER, then 0 (AX). The two right digits are AL = 45. Then press TTY.",
    w("5) تحقق من AX: اضغط ER ثم 0 (AX) فتكون الخانتان على اليمين AL = 45. ثم اضغط TTY للخروج."),
    "r:AX",
  ]);
  SQ["1.6.5"] = "ER 0 TTY";
  e3.push([
    "Step 4: check AX: press ER, then 0 (AX). The two left digits are AH = 6C. Then press TTY.",
    w("4) تحقق من AX: اضغط ER ثم 0 (AX) فتكون الخانتان على اليسار AH = 6C. ثم اضغط TTY للخروج."),
    "r:AX",
  ]);
  SQ["1.7.4"] = "ER 0 TTY";
  LV[1][8].s.splice(1, 0, X("DFA1"));
  LV[1][8].s.push(X("869B"));
  LV[1][9].s.push(X("8F7B"));
  LV[2][3].s.splice(6, 0, [
    "Step 6: check CX: press ER, then 2 (CX). Then press TTY, ER, and 0 (AX). Both show 7DAB.",
    w("6) تحقق من CX: اضغط ER ثم 2 (CX). ثم اضغط TTY ثم ER ثم 0 (AX). كلاهما يعرض 7DAB."),
    "r:CX r:AX",
  ]);
  SQ["2.3.6"] = "ER 2 TTY ER 0 TTY";
  LV[2][4].s.push([
    "Step 6: check DX: press ER, then 3 (DX). Then press TTY, ER, and 0 (AX). Both show AF8C.",
    w("6) تحقق من DX: اضغط ER ثم 3 (DX). ثم اضغط TTY ثم ER ثم 0 (AX). كلاهما يعرض AF8C."),
    "r:DX r:AX",
  ]);
  SQ["2.4.6"] = "ER 3 TTY ER 0 TTY";
  const e5 = LV[2][5].s;
  e5.splice(4, 0, [
    "Step 4: check BX: press ER, then 1 (BX). The display shows 943E. Then press TTY to leave.",
    w("4) تحقق من BX: اضغط ER ثم 1 (BX) فتظهر القيمة 943E. ثم اضغط TTY للخروج."),
    "r:BX",
  ]);
  e5[5][0] = e5[5][0].replace("Step 4:", "Step 5:");
  e5[5][1] = e5[5][1].replace("4)", "5)");
  SQ["2.5.5"] = SQ["2.5.4"];
  SQ["2.5.4"] = "ER 1 TTY";
  LV[2][6].s.push(X("3C5A"));
})();
/* Lab-sheet material added to Levels 1-2 (Experiment 1 and 2 manuals) */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,:\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "⁦$&⁩"),
    S = (e, a, t) => [e, w(a), t || ""];
  LV[1][0].s.unshift(
    S(
      "Objective: get to know the 8086-01 trainer kit, its parts, its memory and basic assembly programming on it.",
      "الهدف: التعرّف على كيت التدريب 8086-01 ومكوناته وذاكرته وأساسيات البرمجة بلغة التجميع عليه.",
    ),
  );
  LV[1][1].s.push(
    S(
      "VCT/INTR gives a non-maskable interrupt (NMI) for testing and debugging. INS/+ inserts bytes into memory without overwriting. DEL deletes bytes and shifts the rest up.",
      "VCT/INTR يولّد مقاطعة غير قابلة للحجب (NMI) لاختبار البرامج وتصحيحها. وINS/+ يدرج بايتات في الذاكرة دون الكتابة فوق البيانات. وDEL يحذف بايتات ويزيح الباقي للأعلى.",
      "FKEYS",
    ),
    S(
      "REG examines or modifies the CPU registers. TTY switches to the TTY interface for serial communication with a PC terminal. FILL fills a memory block with data, and PRV goes back to the previous address.",
      "REG لفحص مسجلات المعالج أو تعديلها. وTTY يحوّل الكيت إلى واجهة TTY للاتصال التسلسلي مع حاسوب. وFILL يملأ كتلة من الذاكرة ببيانات، وPRV يرجع إلى العنوان السابق.",
      "FKEYS",
    ),
  );
  LV[1][2].s.push(
    S(
      "The important monitor commands are EB, EW, ER, IB/IW, OB/OW, MV, GO and ST: examine byte, examine word, examine register, input byte/word, output byte/word, move, go and step.",
      "أوامر المراقب المهمة هي EB وEW وER وIB/IW وOB/OW وMV وGO وST، ومعناها: فحص بايت، فحص كلمة، فحص مسجل، إدخال بايت أو كلمة، إخراج بايت أو كلمة، نقل، تشغيل، خطوة.",
      "EB EW ER GO ST 4 5 6 8 9",
    ),
    S(
      "The command keys are the number keys: 0 EB, 1 ER, 2 GO, 3 ST, 4 IB, 5 OB, 6 MV, 7 EW, 8 IW, 9 OW.",
      "مفاتيح الأوامر هي مفاتيح الأرقام: 0 هو EB و1 هو ER و2 هو GO و3 هو ST و4 هو IB و5 هو OB و6 هو MV و7 هو EW و8 هو IW و9 هو OW.",
      "0 1 2 3 4 5 6 7 8 9",
    ),
  );
  LV[1][3].s.push(
    S(
      "The kit RAM is 32K made of 62256 chips: EVEN-RAM covers 00000 to 0FFFE and ODD-RAM covers 00001 to 0FFFF.",
      "ذاكرة RAM في الكيت 32K من شرائح 62256: الذاكرة الزوجية EVEN-RAM من 00000 إلى 0FFFE، والفردية ODD-RAM من 00001 إلى 0FFFF.",
    ),
    S(
      "Memory map (Fig. 4): the vector interrupt area starts at 00000 and the user RAM area at 00400. System RAM is 00F00 to 00FFF (FE00:2F00 to 2FFF), and user RAM continues at FE00:3000 to 5FFF.",
      "خريطة الذاكرة (الشكل 4): منطقة متجهات المقاطعة تبدأ من 00000 ومنطقة ذاكرة المستخدم من 00400. وذاكرة النظام من 00F00 إلى 00FFF (أي FE00:2F00 إلى 2FFF)، وتستمر ذاكرة المستخدم من FE00:3000 إلى 5FFF.",
    ),
  );
  LV[2][1].s.push(
    S(
      "In the manual, the display letters of the registers are: AX is A, BX is B, CX is C, DX is D, then SP, bp, SI, dl, CS, dS, SS, ES, IP and FL.",
      "حسب الدليل، حروف عرض المسجلات هي: AX يظهر A وBX يظهر B وCX يظهر C وDX يظهر D، ثم SP وbp وSI وdl وCS وdS وSS وES وIP وFL.",
      "DSP",
    ),
  );
  LV[2][0].s.unshift(
    S(
      "Objective: investigate the general-purpose registers of the 8086.",
      "الهدف: دراسة المسجلات العامة في المعالج 8086.",
      "r:AX r:BX r:CX r:DX",
    ),
    S(
      "The 8086 works with 8-bit and 16-bit data, so it has 16-bit registers: general-purpose and special-purpose ones.",
      "يتعامل المعالج 8086 مع بيانات 8 بت و16 بت، لذلك زُوّد بمسجلات 16 بت، منها مسجلات للأغراض العامة ومسجلات للأغراض الخاصة.",
    ),
  );
})();
/* Full lab-sheet questions: every example opens with its complete question (not only the goal), every exercise starts with its complete question */ (function () {
  const R = /[A-Za-z0-9\[](?:[A-Za-z0-9\-\/+=,:\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "⁦$&⁩"),
    Q = (a, b) => [a.replace(/^\n/, ""), w(b.replace(/^\n/, ""))],
    E = (l, i, a, b) => {
      const s = LV[l][i].s[0],
        q = Q(a, b);
      s[0] = q[0];
      s[1] = q[1];
    },
    X = (l, i, a, b) => {
      const q = Q(a, b);
      LV[l][i].s.unshift([q[0], q[1], ""]);
    };
  /* Level 1 (Experiment 1) */ E(
    1,
    5,
    "Use the 86-01 kit to enter the number (AABBH) in the Accumulator (Register AX) and display the result in seven segment display. Please start your program from address 00400H.",
    "استخدم الكيت 86-01 لإدخال الرقم (AABBH) في المجمّع (المسجل AX) وعرض النتيجة على الشاشة السباعية. ابدأ برنامجك من العنوان 00400H.",
  );
  E(
    1,
    6,
    "Write a program from address 600H to move the 8-bit data 45H to the Accumulator (AL).",
    "اكتب برنامجاً ابتداءً من العنوان 600H لنقل البيانات 45H (8 بت) إلى المجمّع (المسجل AL).",
  );
  E(
    1,
    7,
    "Repeat the above program with the following 8-bit number 6CH by moving this data to the Accumulator (AH). Please start your program from 500H.",
    "كرّر البرنامج السابق مع العدد 6CH (8 بت) بنقل هذه البيانات إلى المجمّع (المسجل AH). ابدأ برنامجك من العنوان 500H.",
  );
  X(
    1,
    8,
    "Repeat the above procedure with the following numbers data:\n• Enter DFA1H in AX\n• Enter 869BH in AX",
    "كرّر الإجراء السابق مع البيانات التالية:\n• أدخل DFA1H في AX\n• أدخل 869BH في AX",
  );
  X(
    1,
    9,
    "\n• Load the value 7BH into AL and observe the result on the seven-segment display.\n• Load the value 8FH into AH and observe the result on the seven-segment display.\n• Record your observations in the result table.",
    "\n• ضع القيمة 7BH في AL ولاحظ النتيجة على الشاشة السباعية.\n• ضع القيمة 8FH في AH ولاحظ النتيجة على الشاشة السباعية.\n• سجّل ملاحظاتك في جدول النتائج.",
  );
  /* Level 2 (Experiment 2) */ E(
    2,
    3,
    "Write a program to move the content of memory location (00500H-00501H) to Register CX. Then, display the result on seven segment display. Please start your program from address 00700H.\nData: AB at 500, 7D at 501.",
    "اكتب برنامجاً لنقل محتوى موقع الذاكرة (00500H-00501H) إلى المسجل CX، ثم اعرض النتيجة على الشاشة السباعية. ابدأ برنامجك من العنوان 00700H.\nالبيانات: AB عند 500 و7D عند 501.",
  );
  E(
    2,
    4,
    "Load the data 8CH in register DL, and the content of memory location [00600H] to DH. Then check the content of DX register. Please let the content of memory address 00600H = AFH and start your program from 00800H.",
    "حمّل البيانات 8CH في المسجل DL، وحمّل محتوى موقع الذاكرة [00600H] في المسجل DH. ثم افحص محتوى المسجل DX. اجعل محتوى العنوان 00600H يساوي AFH وابدأ برنامجك من العنوان 00800H.",
  );
  E(
    2,
    5,
    "Write a program starting at memory address 00400H to load the data 943EH into register BX. Then, move the content of register BX to memory location 0650H.",
    "اكتب برنامجاً يبدأ من عنوان الذاكرة 00400H لتحميل البيانات 943EH في المسجل BX، ثم انقل محتوى المسجل BX إلى موقع الذاكرة 0650H.",
  );
  E(
    2,
    6,
    "Write a program that puts 5AH in DL and 3CH in DH, then copies the content of DX to AX. AX should show 3C5A.",
    "اكتب برنامجاً يضع القيمة 5AH في DL والقيمة 3CH في DH، ثم ينسخ محتوى DX إلى AX. يجب أن يعرض AX القيمة 3C5A.",
  );
  /* Level 3 (Experiment 3). Exercises show only the question line: their values, instructions and program lines appear one step at a time */ E(
    3,
    6,
    "Interpret the machine code 8B EC.",
    "فسّر الكود الآلي 8B EC.",
  );
  E(
    3,
    7,
    "Choose the MOD bits for each of the following instructions, then write its machine code:\n• MOV AL,[DI]\n• MOV AL,[DI+02H]\n• MOV AL,[DI+1000H]\nNote: in all of them R/M=101 means DI.",
    "اختر قيمة MOD لكل أمر من الأوامر التالية، ثم اكتب كوده الآلي:\n• MOV AL,[DI]\n• MOV AL,[DI+02H]\n• MOV AL,[DI+1000H]\nملاحظة: في الأوامر الثلاثة تعني R/M=101 المسجل DI.",
  );
  E(
    3,
    8,
    "Write the machine code of the instruction MOV CX,[BX+DI+20H].",
    "اكتب الكود الآلي للأمر MOV CX,[BX+DI+20H].",
  );
  X(
    3,
    9,
    "Given the following hexadecimal values, write the instruction of each value:",
    "اكتب الأمر الذي تمثله كل قيمة من القيم السداسية التالية:",
  );
  X(3, 10, "Write the code of the following instructions:", "اكتب الكود الآلي للأوامر التالية:");
  X(
    3,
    11,
    "The following program is used to move the content of memory location 700H to register BL and display the result in seven segments display.\nMOV BL,[0700]\nMOV AL,BL\nHLT\nPlease write the full code of this program.\nHint: your program should be started from memory location 00800H.",
    "يُستخدم البرنامج التالي لنقل محتوى موقع الذاكرة 700H إلى المسجل BL وعرض النتيجة على الشاشة السباعية.\nMOV BL,[0700]\nMOV AL,BL\nHLT\nاكتب الكود الكامل لهذا البرنامج.\nتلميح: ابدأ برنامجك من موقع الذاكرة 00800H.",
  );
  X(
    3,
    12,
    "Explain what the function of the following program is, and write the code and execute it on the Lab Kit. Please write your code from 500H.",
    "اشرح وظيفة البرنامج التالي، ثم اكتب كوده ونفّذه على الكيت. اكتب برنامجك ابتداءً من العنوان 500H.",
  );
})();
/* Level 3: encoding-algorithm card + External Examples 1-2. Inserted after all index-based patches; SQ keys and saved progress are re-numbered. */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,:\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "⁦$&⁩"),
    I = (x) => "" + x + "",
    S = (e, a, t) => [e, w(a), t || ""];
  const L = LV[3];
  if (!L || L.some((m) => m._x)) return;
  const alg = {
    k: "c",
    _x: 1,
    t: ["Encoding algorithm", w("خوارزمية الترميز")],
    s: [
      S(
        "Goal: every MOV is encoded with the same six steps. Learn them once and use them in every exercise. You can open them any time from the Tables button, in the STEPS tab.",
        "الهدف: كل أمر MOV يُرمَّز بنفس الخطوات الست. احفظها مرة واحدة واستعملها في كل تمرين. وتجدها دائماً في زر الجداول تحت تبويب «الخطوات».",
        "t:ALG",
      ),
      S(
        "Step 1: choose the opcode from D and W. D=1 when the destination is a register, W=1 when the data is 16-bit. The result is 88, 89, 8A or 8B.",
        "1) اختر الأوبكود من D وW. نجعل D=1 عندما تكون الوجهة مسجلاً، وW=1 عندما تكون البيانات 16 بت. والنتيجة 88 أو 89 أو 8A أو 8B.",
        "t:DW g:dw:D:* g:dw:W:* b:8B-C2",
      ),
      S(
        "Step 2: choose MOD. 11 means two registers, 00 means memory with no displacement, 01 adds an 8-bit displacement, 10 adds a 16-bit one.",
        "2) اختر MOD. القيمة 11 تعني مسجلين، و00 ذاكرة بلا إزاحة، و01 تضيف إزاحة 8 بت، و10 تضيف إزاحة 16 بت.",
        "t:MOD g:mod:00:* g:mod:01:* g:mod:10:* g:mod:11:* b:8B-C2",
      ),
      S(
        "Step 3: write the REG code of the register field. The W bit decides if you read the 8-bit or the 16-bit column of the table.",
        "3) اكتب رمز REG للمسجل في هذا الحقل. والبت W يحدد هل نقرأ عمود 8 بت أم 16 بت في الجدول.",
        "t:REG g:reg:H:1 g:reg:H:2 b:8B-C2",
      ),
      S(
        "Step 4: write the R/M code: a register when MOD=11, or a memory form such as [BX+SI]. MOD=00 with R/M=110 is a direct address, not [BP].",
        "4) اكتب رمز R/M: مسجل عندما MOD=11، أو صيغة ذاكرة مثل [BX+SI]. والحالة MOD=00 مع R/M=110 تعني عنواناً مباشراً وليس [BP].",
        "t:RM g:rm:110:0 g:rm:110:1 b:8B-0E-00-05",
      ),
      S(
        "Step 5: join MOD, REG and R/M into one byte (2+3+3 bits). Then turn each group of 4 bits into one hex digit.",
        "5) اجمع MOD وREG وR/M في بايت واحد (2+3+3 بتات). ثم حوّل كل 4 بتات إلى رقم Hex واحد.",
        "t:HEX g:hex:C g:hex:2 b:8B-C2",
      ),
      S(
        "Step 6: add the displacement or the address after that byte, low byte first. For example 1234 is written 34 12.",
        "6) أضف الإزاحة أو العنوان بعد ذلك البايت، بالبايت الأدنى أولاً. مثلاً 1234 تُكتب 34 12.",
        "b:8B-0E-34-12",
      ),
      S(
        "Note: a register loaded with an immediate value skips steps 2 to 5. Use B0+REG for 8-bit or B8+REG for 16-bit, then the value, low byte first.",
        "ملاحظة: عند نقل قيمة فورية إلى مسجل نتخطى الخطوات من 2 إلى 5. نستعمل B0+REG لـ 8 بت أو B8+REG لـ 16 بت، ثم القيمة بالبايت الأدنى أولاً.",
        "t:REG b:B8-34-12",
      ),
      S(
        "Result: for " + I("MOV AX,DX") + " the steps give 8B, then 11 000 010 = C2. So the code is 8B C2.",
        "النتيجة: في الأمر " + I("MOV AX,DX") + " تعطي الخطوات 8B ثم 11 000 010 = C2. فيكون الكود 8B C2.",
        "t:ALG r:AX r:DX b:8B-C2",
      ),
    ],
  };
  const ex1 = {
    k: "e",
    _x: 1,
    t: ["External Example 1", w("مثال خارجي 1")],
    s: [
      S(
        "Goal: write the code of " +
          I("MOV CH,[0900H]") +
          ". Then flip its direction and widen it to 16 bits.",
        "الهدف: اكتب كود الأمر " + I("MOV CH,[0900H]") + ". ثم اقلب اتجاهه وبعد ذلك وسّعه إلى 16 بت.",
        "r:CX r:DX b:8A-2E-00-09",
      ),
      S(
        "Step 1: CH is a register and the destination, so D=1. It is 8-bit, so W=0. The opcode is 8A.",
        "1) المسجل CH هو الوجهة إذن D=1، وهو 8 بت إذن W=0. فيكون الأوبكود 8A.",
        "t:DW g:dw:D:0 g:dw:D:2 g:dw:W:0 g:dw:W:1 b:8A-2E-00-09",
      ),
      S(
        "Step 2: the address is written directly, with no register inside the brackets. So MOD=00 and R/M=110.",
        "2) العنوان مكتوب مباشرة دون مسجل داخل الأقواس. إذن MOD=00 وR/M=110.",
        "t:MOD g:mod:00:* g:rm:110:0 g:rm:110:1 b:8A-2E-00-09",
      ),
      S(
        "Step 3: in the 8-bit column REG=101 is CH. The byte is 00 101 110 = 2E.",
        "3) في عمود 8 بت يكون REG=101 هو CH. فيكون البايت 00 101 110 = 2E.",
        "t:REG g:reg:101:0 g:reg:101:1 g:reg:H:1 b:8A-2E-00-09",
      ),
      S(
        "Step 4: add the address 0900H after it, low byte first: 00 09. The code is 8A 2E 00 09.",
        "4) نضيف العنوان 0900H بعده بالبايت الأدنى أولاً: 00 09. فيكون الكود 8A 2E 00 09.",
        "b:8A-2E-00-09",
      ),
      S(
        "Step 5: flip the direction. D=0 gives opcode 88, and now REG is the source. The code is 88 2E 00 09, which is " +
          I("MOV [0900H],CH") +
          ".",
        "5) نقلب الاتجاه. القيمة D=0 تعطي الأوبكود 88 ويصبح REG هو المصدر. فيكون الكود 88 2E 00 09 وهو " +
          I("MOV [0900H],CH") +
          ".",
        "t:DW g:dw:D:0 g:dw:D:1 b:88-2E-00-09",
      ),
      S(
        "Step 6: widen to 16 bits to load DX. W=1 and D=1 give 8B, and REG=010 is DX. The byte is 00 010 110 = 16, so the code is 8B 16 00 09, which is " +
          I("MOV DX,[0900H]") +
          ".",
        "6) نوسّع إلى 16 بت لتحميل DX. القيمتان W=1 وD=1 تعطيان 8B، وREG=010 هو DX. فيكون البايت 00 010 110 = 16، والكود 8B 16 00 09 وهو " +
          I("MOV DX,[0900H]") +
          ".",
        "t:REG g:reg:010:0 g:reg:010:2 g:reg:H:2 b:8B-16-00-09",
      ),
      S(
        "Common mistake: writing the address as 09 00. The address is 0900H, so the low byte comes first: 00 09.",
        "خطأ شائع: كتابة العنوان 09 00. العنوان هو 0900H لذلك يأتي البايت الأدنى أولاً: 00 09.",
        "b:8A-2E-00-09",
      ),
    ],
  };
  const ex2 = {
    k: "e",
    _x: 1,
    t: ["External Example 2", w("مثال خارجي 2")],
    s: [
      S(
        "Goal: write the codes of " + I("MOV DI,2F4CH") + " and " + I("MOV CL,[SI+10H]") + ".",
        "الهدف: اكتب كود الأمرين " + I("MOV DI,2F4CH") + " و" + I("MOV CL,[SI+10H]") + ".",
        "r:DI r:CX b:BF-4C-2F",
      ),
      S(
        "Step 1: a register loaded with an immediate value has no MOD-REG-R/M byte. The opcode is B8+REG for 16-bit (B0+REG for 8-bit).",
        "1) المسجل الذي نحمّله بقيمة فورية لا يحتاج بايت MOD-REG-R/M. الأوبكود هو B8+REG لـ 16 بت (وB0+REG لـ 8 بت).",
        "t:REG b:BF-4C-2F",
      ),
      S(
        "Step 2: DI is REG=111 in the 16-bit column, so the opcode is B8+7 = BF.",
        "2) المسجل DI هو REG=111 في عمود 16 بت، فيكون الأوبكود B8+7 = BF.",
        "t:REG g:reg:111:0 g:reg:111:2 g:reg:H:2 b:BF-4C-2F",
      ),
      S(
        "Step 3: the value 2F4C follows the opcode, low byte first. The code is BF 4C 2F.",
        "3) تأتي القيمة 2F4C بعد الأوبكود بالبايت الأدنى أولاً. فيكون الكود BF 4C 2F.",
        "b:BF-4C-2F",
      ),
      S(
        "Step 4: now " +
          I("MOV CL,[SI+10H]") +
          ". CL is the destination, so D=1, and it is 8-bit, so W=0. The opcode is 8A.",
        "4) والآن " +
          I("MOV CL,[SI+10H]") +
          ". المسجل CL هو الوجهة إذن D=1، وهو 8 بت إذن W=0. فيكون الأوبكود 8A.",
        "t:DW g:dw:D:0 g:dw:D:2 g:dw:W:0 g:dw:W:1 b:8A-4C-10",
      ),
      S(
        "Step 5: 10H fits in one byte, so MOD=01. The register in the brackets is SI, so R/M=100.",
        "5) القيمة 10H تتسع في بايت واحد، إذن MOD=01. والمسجل داخل الأقواس هو SI، إذن R/M=100.",
        "t:MOD g:mod:01:* g:rm:100:0 g:rm:100:1 b:8A-4C-10",
      ),
      S(
        "Step 6: CL is REG=001 in the 8-bit column. The byte is 01 001 100 = 4C.",
        "6) المسجل CL هو REG=001 في عمود 8 بت. فيكون البايت 01 001 100 = 4C.",
        "t:REG g:reg:001:0 g:reg:001:1 g:reg:H:1 b:8A-4C-10",
      ),
      S(
        "Step 7: add the displacement 10 after it. The code is 8A 4C 10.",
        "7) نضيف الإزاحة 10 بعده. فيكون الكود 8A 4C 10.",
        "t:HEX g:hex:4 g:hex:C b:8A-4C-10",
      ),
      S(
        "Common mistake: using B8 for every register. B8 is only AX, so the register code is added to it. DI gives BF.",
        "خطأ شائع: استعمال B8 لكل المسجلات. الرمز B8 هو AX فقط، ونضيف إليه رمز المسجل. فالمسجل DI يعطي BF.",
        "b:BF-4C-2F",
      ),
    ],
  };
  const mp = (j) => (j < 6 ? j : j < 9 ? j + 1 : j + 2);
  L.splice(9, 0, ex1, ex2);
  L.splice(6, 0, alg);
  const E = Object.keys(SQ)
    .filter((k) => /^3\.\d+\.\d+$/.test(k))
    .map((k) => {
      const a = k.split(".");
      return [k, "3." + mp(+a[1]) + "." + a[2], SQ[k]];
    });
  E.forEach((e) => {
    delete SQ[e[0]];
  });
  E.forEach((e) => {
    SQ[e[1]] = e[2];
  });
  if (!LS("m86m3")) {
    const N = {};
    Object.keys(DN).forEach((k) => {
      const a = k.split(".");
      N[a[0] == "3" ? "3." + mp(+a[1]) : k] = DN[k];
    });
    Object.keys(DN).forEach((k) => {
      delete DN[k];
    });
    Object.assign(DN, N);
    LS("m86d", JSON.stringify(DN));
    LS("m86m3", "1");
  }
})();
/* Level 3: new concept "From hex to binary" placed right after "MOV code format"; SQ keys and saved progress are re-numbered */ (function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,:\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "⁦$&⁩"),
    S = (e, a, t) => [e, w(a), t || ""];
  const L = LV[3];
  if (!L || L.some((m) => m._h)) return;
  const hb = {
    k: "c",
    _x: 1,
    _h: 1,
    t: ["From hex to binary", w("من Hex إلى ثنائي")],
    s: [
      S(
        "Goal: the machine code is written in hex, but the 8086 reads bits. First learn to turn every hex byte into 8 bits.",
        "الهدف: الكود الآلي مكتوب بنظام Hex لكن المعالج يقرأ البتات. نبدأ بتحويل كل بايت Hex إلى 8 بتات.",
        "t:HEX b:8B-C2",
      ),
      S(
        "Every hex digit is exactly 4 bits. So one byte, which is two hex digits, is 8 bits.",
        "كل رقم Hex يساوي 4 بتات بالضبط. إذن البايت (رقمان Hex) يساوي 8 بتات.",
        "t:HEX g:hex:8 g:hex:B b:8B-C2",
      ),
      S(
        "Example: 8B is the digits 8 and B. 8 is 1000 and B is 1011, so 8B = 1000 1011.",
        "مثال: 8B هو الرقم 8 والرقم B. الرقم 8 هو 1000 والرقم B هو 1011، إذن 8B = 1000 1011.",
        "t:HEX g:hex:8 g:hex:B b:8B-C2",
      ),
      S(
        "The second byte C2 is C (1100) and 2 (0010), so C2 = 1100 0010.",
        "والبايت الثاني C2 هو الرقم C (1100) والرقم 2 (0010)، إذن C2 = 1100 0010.",
        "t:HEX g:hex:C g:hex:2 b:8B-C2",
      ),
      S(
        "Then we cut the bits into fields. The first byte 1000 1011 is 100010, then D, then W. Here D=1 and W=1.",
        "ثم نقطّع البتات إلى حقول. البايت الأول 1000 1011 هو 100010 ثم D ثم W، وهنا D=1 وW=1.",
        "t:DW g:dw:D:0 g:dw:D:2 g:dw:W:0 g:dw:W:2 b:8B-C2",
      ),
      S(
        "The second byte 1100 0010 is cut as 2-3-3 bits: MOD=11, REG=000 and R/M=010.",
        "والبايت الثاني 1100 0010 نقطّعه 2-3-3 بتات: فيكون MOD=11 وREG=000 وR/M=010.",
        "t:MOD g:mod:11:* b:8B-C2",
      ),
      S(
        "The way back is the same: group the bits in fours and write each group as one hex digit. 1100 0010 = C2.",
        "والعكس صحيح: نجمع البتات كل 4 معاً ونكتب كل مجموعة برقم Hex واحد. 1100 0010 = C2.",
        "t:HEX g:hex:C g:hex:2 b:8B-C2",
      ),
      S(
        "Note: so we always read the code in this order: hex, then binary, then fields, then meaning. The next concepts explain each field.",
        "ملاحظة: إذن نقرأ الكود دائماً بهذا الترتيب: Hex ثم ثنائي ثم حقول ثم المعنى. وتشرح المفاهيم التالية كل حقل.",
        "t:HEX b:8B-C2",
      ),
    ],
  };
  const mp = (j) => (j < 2 ? j : j + 1);
  L.splice(2, 0, hb);
  const E = Object.keys(SQ)
    .filter((k) => /^3\.\d+\.\d+$/.test(k))
    .map((k) => {
      const a = k.split(".");
      return [k, "3." + mp(+a[1]) + "." + a[2], SQ[k]];
    });
  E.forEach((e) => {
    delete SQ[e[0]];
  });
  E.forEach((e) => {
    SQ[e[1]] = e[2];
  });
  if (!LS("m86m4")) {
    const N = {};
    Object.keys(DN).forEach((k) => {
      const a = k.split(".");
      N[a[0] == "3" ? "3." + mp(+a[1]) : k] = DN[k];
    });
    Object.keys(DN).forEach((k) => {
      delete DN[k];
    });
    Object.assign(DN, N);
    LS("m86d", JSON.stringify(DN));
    LS("m86m4", "1");
  }
})();
function tmKv(t) {
  const m = { EB: 0, ER: 1, GO: 2, ST: 3, EW: 7, TTY: "." };
  return String(t in m ? m[t] : /^[0-9A-F]$/.test(t) ? parseInt(t, 16) : t);
}
function tmKp(v) {
  const p = PL;
  if (!p || v == null) return;
  p.kp = 1;
  if (p.ck) setTimeout(() => tmGc(p), 150);
  if (!p.sq || tmKv(p.sq[p.n]) !== String(v)) return;
  p.n++;
  const i0 = p.i;
  if (p.n < p.sq.length) tmHL(p.rs.concat(p.sq[p.n]));
  else {
    tmHL(p.rs);
    p.sd = 1;
    p.dd[p.i] = 1;
    tmUl(p);
    if (p.i < p.it.s.length - 1)
      setTimeout(() => {
        if (PL === p && p.i === i0 && p.i < p.it.s.length - 1) {
          p.i++;
          tmSt();
        }
      }, 450);
    else tmChk(p);
  }
}
g("keys").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) tmKp(b.dataset.k);
});
document.addEventListener("keydown", (e) => {
  if (keyElsewhere(e)) return;
  const c = e.key;
  tmKp(
    /^[0-9a-f]$/i.test(c)
      ? String(parseInt(c, 16))
      : {
          Enter: "NEXT",
          Backspace: "BS",
          "-": "PRV",
          ".": ".",
          Escape: "RESET",
          g: "2",
          G: "2",
          Insert: "INS",
          "+": "INS",
          Delete: "DEL",
          v: "VCT",
          V: "VCT",
          F1: "F1",
          F2: "F2",
          F3: "F3",
        }[c],
  );
});
let XP = {};
try {
  XP = JSON.parse(LS("m86x") || "{}") || {};
} catch (e) {}
if (!LS("m86m4x")) {
  const N = {};
  Object.keys(XP).forEach((k) => {
    const a = k.split(".");
    N[a[0] == "3" && +a[1] >= 2 ? "3." + (+a[1] + 1) : k] = XP[k];
  });
  XP = N;
  LS("m86x", JSON.stringify(XP));
  LS("m86m4x", "1");
}
function tmXs() {
  LS("m86x", JSON.stringify(XP));
}
function tmXr(it, lv) {
  if (it.k != "x") return 0;
  const v = XP[lv + "." + LV[lv].indexOf(it)];
  return v > 0 && v < it.s.length ? v : 0;
}
/* brings the lesson into view: the board near the middle, and when there is room also the display above it and the last key row */
function tmVw() {
  const w = g("tmw").getBoundingClientRect(),
    k = g("keys").getBoundingClientRect(),
    d = g("dsp").getBoundingClientRect(),
    H = innerHeight;
  let y = w.top + w.height / 2 - H / 2;
  if (k.height && k.bottom - d.top + 16 <= H) y = Math.min(Math.max(y, k.bottom + 10 - H), d.top - 6);
  scrollTo({ top: Math.max(0, scrollY + y), behavior: "smooth" });
}
function tmP(it, lv) {
  tmW = 0;
  tmWg();
  const lv2 = lv == null ? TV : lv;
  PL = { it, i: tmXr(it, lv2), ok: 0, lk: 0, dd: {}, lv: lv2 };
  g("tmw").classList.add("ls");
  tmSt();
  tmVw();
}
function tkLn(on) {
  const d = g("tkln");
  if (d) d.classList.toggle("on", !!on);
  g("tmw").classList.toggle("ln", !!on);
}
function tmSt() {
  tmStShow();
  tmStAfter.forEach((f) => f());
}
function tmStShow() {
  tkLn(0);
  PL.ln = 0;
  g("tmw").dataset.lv = PL.lv;
  if (PL.it.k == "x") {
    const j = LV[PL.lv].indexOf(PL.it);
    if (j >= 0 && !DN[PL.lv + "." + j]) {
      XP[PL.lv + "." + j] = PL.i;
      tmXs();
    }
  }
  g("tmw").classList.toggle("qn", !!PL.nx);
  tkNq(PL);
  const a = LG == "ar" ? 1 : 0,
    p = PL,
    q = p.it.k == "q",
    z = q ? p.it.q : p.it.s,
    s = z[p.i],
    L = LV[p.lv],
    j = L.indexOf(p.src || p.it),
    nx = !q && !!L[j + 1],
    ls = p.i == z.length - 1;
  if (p.ls !== p.i) {
    p.ls = p.i;
    p.n = 0;
    p.dn = 0;
    p.h = 0;
    p.as = p.lv >= 3 ? 1 : 0;
    p.kp = 0;
    p.sd = !!p.dd[p.i];
    p.wr = 0;
    p.hu = 0;
  }
  g("tmw").classList.remove("fin");
  const kk = g("tkk"),
    kl =
      {
        c: a ? "مفهوم" : "Concept",
        e: a ? "مثال" : "Example",
        x: a ? "تمرين" : "Exercise",
        q: a ? "اختبار" : "Test",
      }[p.it.k] || "";
  kk.dataset.k = p.it.k;
  kk.dataset.l = kl;
  kk.textContent = kl;
  const qt = q && typeof s[5] == "string",
    qm = q && Array.isArray(s[5]),
    hn = p.it.k == "x" || qt ? s[3 + a] || "" : "",
    hb = g("tkhint");
  p.qt = qt;
  p.ck = p.it.k == "x" || qt ? tmPk(s[5]) : 0;
  p.mq = p.it.k == "x" && Array.isArray(s[6]) ? s[6] : qm ? s[5] : 0;
  tmMc(p);
  hb.classList.remove("tkg");
  g("tmw").classList.toggle("hx", p.it.k == "x" || qt);
  g("tmw").classList.toggle("qm", qt || qm);
  hb.innerHTML =
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18.5h5M10.3 21.5h3.4"/><path class="bf" d="M12 2.8a6.2 6.2 0 0 0-3.7 11.2c.7.6 1.2 1.3 1.2 2.2v.3h5v-.3c0-.9.5-1.6 1.2-2.2A6.2 6.2 0 0 0 12 2.8z"/></svg>' +
    (a ? "تلميح" : "Hint");
  hb.disabled = true;
  const cvx = p.it.k == "e" && s[a].indexOf("⟦") >= 0;
  g("tmw").classList.toggle("cv", cvx);
  g("tmt").classList.toggle("as", !!p.as);
  g("tkcv").disabled = true;
  tmCv(p);
  tmSay(mc(p.h && hn ? s[a] + "" + (p.mq && p.h == 1 ? tmH1(s, a) : hn) : s[a], p.as), () => {
    tmMs(p, 1);
    tmChk(p);
    if (PL === p) {
      hb.disabled = !hn || p.h >= (p.mq ? 2 : 1) || !!p.sd;
      g("tkcv").disabled = false;
    }
  });
  const tk = q
      ? typeof s[7] == "string"
        ? s[7].split(" ").filter(Boolean)
        : []
      : (s[2] || "").split(" ").filter(Boolean),
    sq = p.it.k == "e" || p.it.k == "c" ? SQ[p.lv + "." + j + "." + p.i] : 0;
  p.sq = sq ? sq.split(" ") : 0;
  p.rs = tk.filter((t) => t.startsWith("r:"));
  tmHL(
    sq
      ? p.rs.concat(p.n < p.sq.length ? [p.sq[p.n]] : [])
      : p.it.k == "x"
        ? p.lv == 3
          ? p.rs
          : tk.filter(
              (t) =>
                !/^(EB|ER|GO|ST|EW|TTY|RESET|NEXT|PRV|REG|BS|VCT|INS|DEL|F[123]|FKEYS|\.|[0-9A-F])$/.test(t),
            )
        : tk,
  );
  window.tbSt && tbSt(tk, p.it.k, p.lv, s[0]);
  window.boSt && boSt(tk, p.it.k);
  g("tkc").textContent = p.i + 1 + "/" + z.length;
  g("tmw").classList.toggle("qz", q);
  tkQz(p, a);
  g("tkp").disabled = false;
  const kb = g("tkb");
  kb.textContent = a ? "›" : "‹";
  kb.disabled = p.i == 0;
  kb.title = a ? "خطوة للخلف" : "Back one step";
  kb.setAttribute("aria-label", kb.title);
  tmUl(p);
  if (p.it.k != "x") g("tkn").classList.toggle("tkg", !!(p.dn && ls && nx));
}
/* next stays locked while the step's required action (key sequence / exercise result) is not done */
function tmUl(p) {
  tmUlSet(p);
  tmUlAfter.forEach((f) => f());
}
function tmUlSet(p) {
  if (PL !== p) return;
  tmGo(p);
  const q = p.it.k == "q",
    L = LV[p.lv],
    ls = p.i == (q ? p.it.q : p.it.s).length - 1,
    nx = !!L[L.indexOf(p.src || p.it) + 1];
  g("tkn").disabled = !q && (((p.sq || p.ck || p.mq) && !p.sd) || (ls && !nx));
}
/* exercise check: after a key press, look at the kit for the requested result.
   Spec = conditions joined by "&": "AX=DFA1" (16-bit register), "AL=6E" (8-bit register),
   "M0600=8BC3" (RAM bytes starting at that address, in memory order),
   "P0600=8BC3" (program: a correct solution. Any other code that does the same work is accepted too) */ const R8 =
  ["AL", "CL", "DL", "BL", "AH", "CH", "DH", "BH"];
function tmPk(x) {
  if (!x) return 0;
  const o = [];
  for (const c of x.split("&")) {
    const m = /^(\w+)=([0-9A-F]+)$/i.exec(c);
    if (!m) return 0;
    const n = m[1].toUpperCase(),
      h = m[2].toUpperCase();
    if (/^[MP][0-9A-F]+$/.test(n)) {
      if (h.length % 2) return 0;
      o.push({
        n,
        p: n[0] == "P",
        a: parseInt(n.slice(1), 16),
        v: h.match(/../g).map((b) => parseInt(b, 16)),
        h,
      });
    } else if (n == "V") o.push({ n: "V", r: parseInt(h, 16), h });
    else if (RN.indexOf(n) >= 0 || R8.indexOf(n) >= 0) o.push({ n, v: parseInt(h, 16), h });
    else if (FLM[n] && /^[01]$/.test(h)) o.push({ n, fm: FLM[n], v: +h, h });
    else return 0;
  }
  return o.length ? o : 0;
}
function tmOk(c) {
  if (c.fm) return (rget(13) & c.fm ? 1 : 0) === c.v;
  if (c.n == "V") return st == "regv" && ri === c.r;
  if (c.p) return tmProg(c);
  if (Array.isArray(c.v)) return c.v.every((b, i) => M[c.a + i] === b);
  const k = RN.indexOf(c.n);
  return k >= 0 ? rget(k) === c.v : gb(R8.indexOf(c.n)) === c.v;
}
/* ---- program check: the student's code and the model solution both run on the same made-up data, and must leave the same registers
   and memory. So MOV AL,[0600] is right as 8A 06 00 06 and as A0 00 06, and HLT is right as F4 and as CC.
   The real registers and memory are put back afterwards. */
/* the instruction that was just executed, without its operands: every form of MOV gives the same name */
function tmOpName() {
  const o = op;
  if (o < 64 && (o & 7) < 6) return "alu" + (o >> 3);
  if (o >= 128 && o < 132) return "alu" + rg;
  if ((o >= 136 && o < 140) || (o >= 160 && o < 164) || (o >= 176 && o < 192) || o == 198 || o == 199)
    return "mov";
  if (o >= 64 && o < 72) return "inc";
  if (o >= 72 && o < 80) return "dec";
  if (o >= 80 && o < 88) return "push";
  if ((o >= 88 && o < 96) || o == 143) return "pop";
  if (o == 254 || o == 255) return ["inc", "dec", "call", "call", "jmp", "jmp", "push"][rg];
  if (o == 132 || o == 133 || o == 168 || o == 169) return "test";
  if (o == 134 || o == 135 || (o > 144 && o < 152)) return "xchg";
  if (o == 246 || o == 247) return rg ? "f6" + rg : "test";
  if (o >= 208 && o < 212) return "shift" + rg;
  return o;
}
/* the constant written in the instruction that was just executed ("" if none), so that a mistyped constant or jump is noticed even when
   the result happens to be the same */
function tmConst() {
  const o = op,
    k = o & 7;
  if (o >= 112 && o < 128) return "#" + M[(q + 1) & 65535];
  if (o == 131) return "#" + (((M[(ip - 1) & 65535] << 24) >> 24) & 65535);
  if (!(
    (o < 64 && (k == 4 || k == 5)) ||
    (o >= 128 && o < 131) ||
    (o >= 176 && o < 192) ||
    o == 198 ||
    o == 199 ||
    o == 168 ||
    o == 169 ||
    ((o == 246 || o == 247) && rg < 2)
  ))
    return "";
  return "#" + ((o >= 176 && o < 192 ? o & 8 : o & 1) ? rw((ip - 2) & 65535) : M[(ip - 1) & 65535]);
}
/* runs the code at address a on data made from the number seed. n = instructions to run; 0 = until the program ends (CC or HLT) */
function tmRun(a, code, seed, n) {
  let z = seed;
  const rnd = () => {
      z = (z + 0x6d2b79f5) | 0;
      let t = Math.imul(z ^ (z >>> 15), 1 | z);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return (t ^ (t >>> 14)) >>> 0;
    },
    /* every second try has many zeros, so that divisions fit */
    byte = () => (seed & 1 || rnd() & 256 ? rnd() & 255 : 0);
  for (let i = 1024; i < 65536; i++) M[i] = byte();
  M.fill(0, 0, 1024);
  for (let i = 0; i < 8; i++) r[i] = byte() | (byte() << 8);
  /* pointers stay far from the program */
  [3, 5, 6, 7].forEach((i) => (r[i] = 0x2000 + (r[i] & 0xfff)));
  r[4] = 0x3f00;
  s.fill(0);
  F = 2 | (rnd() & 0x8d5);
  ip = a;
  run = 0;
  code.forEach((x, i) => (M[a + i] = x));
  const names = new Set();
  let end = a,
    last = "",
    done = false;
  for (let i = 0; i < (n || 300) && !done; i++) {
    ex = "";
    cpuStep();
    done = op == 204 || op == 244;
    if (ex && !done) return null; /* stopped by an error */
    if (!done) names.add((last = tmOpName())).add(tmConst());
    if (ip > end && ip <= a + code.length) end = ip;
  }
  if (!n && !done) return null;
  return { r: r.slice(), F, last, m: M.slice(0, 65536), names, end };
}
function tmProg(c) {
  if (c.v.every((b, i) => M[c.a + i] === b)) {
    c.len = c.v.length;
    return true;
  }
  /* a few bytes more than the model, for a longer solution */
  const code = M.slice(c.a, c.a + c.v.length + 16),
    model = code.slice(),
    key = code.join();
  if (c.key === key) return c.same;
  c.key = key;
  c.same = false;
  model.set(c.v);
  const keep = {
      m: M.slice(0, 262144),
      r: r.slice(),
      s: s.slice(),
      io: io.slice(),
      v: [ip, F, led, run, ex, st, cmd, buf, note, pq, vw, endBy],
    },
    bf = self.bitFlow,
    on = bf && bf.on;
  if (bf) bf.on = 0;
  try {
    /* a piece of a program (no CC at the end) is compared after the same number of instructions */
    let n = 0;
    if (c.v[c.v.length - 1] != 204) {
      M.set(c.v, c.a);
      s.fill(0);
      ip = c.a;
      while (ip < c.a + c.v.length && n < 50) {
        cpuStep();
        n++;
      }
    }
    let ok = 0;
    for (let seed = 1; seed <= 60 && ok < 4; seed++) {
      const A0 = tmRun(c.a, model, seed, n);
      if (!A0) continue; /* this data does not suit the program (for example a division overflow) */
      const B0 = tmRun(c.a, code, seed, n);
      if (!B0 || B0.r.some((x, i) => x !== A0.r[i])) return false;
      /* flags: only when they are the result, as after TEST or CMP, or for a single instruction */
      if ((n || A0.last == "test" || A0.last == "alu7") && B0.F !== A0.F) return false;
      if ([...A0.names].some((x) => !B0.names.has(x)))
        return false; /* same kinds of instructions and same constants */
      const end = Math.max(A0.end, B0.end);
      for (let i = 0; i < 65536; i++) if (A0.m[i] !== B0.m[i] && (i < c.a || i >= end)) return false;
      c.len = B0.end - c.a;
      ok++;
    }
    return (c.same = ok > 0);
  } finally {
    M.set(keep.m);
    r.set(keep.r);
    s.set(keep.s);
    io.set(keep.io);
    [ip, F, led, run, ex, st, cmd, buf, note, pq, vw, endBy] = keep.v;
    if (bf) bf.on = on;
  }
}
function tmGc(p) {
  if (!p || PL !== p || !p.ck || p.sd || !p.kp || !p.ck.every(tmOk)) return;
  p.sd = 1;
  p.dd[p.i] = 1;
  g("tkhint").disabled = true;
  if (p.it.k == "q") {
    if (!p.hu) p.ok++;
    p.lk = 1;
    p.nx = 1;
    g("tmw").classList.add("qn");
    tkNq(p);
  }
  tmUl(p);
  const a = LG == "ar" ? 1 : 0;
  tmSay(
    (a ? "صحيح! " : "Correct! ") +
      p.ck
        .filter((c) => c.n != "V")
        .map((c) =>
          Array.isArray(c.v)
            ? (a ? "الذاكرة " : "RAM ") +
              hx(c.a, 4) +
              ": " +
              Array.from(M.subarray(c.a, c.a + (c.p ? c.len : c.v.length)), (x) => hx(x, 2)).join(" ")
            : c.n + " = " + c.h,
        )
        .join(", ") +
      "." +
      (p.ck.some((c) => c.p && c.v.some((b, i) => M[c.a + i] !== b))
        ? a
          ? " كودك مختلف عن الحل النموذجي، لكنه يؤدي العمل نفسه."
          : " Your code differs from the model solution but does the same work."
        : ""),
    () => tmChk(p),
  );
}
new MutationObserver(() => tmGc(PL)).observe(g("regs"), { childList: true, subtree: true });
/* exercise hint: appears only when the button is pressed */
/* multiple-choice steps have two hints: 1) the bytes split into their bit fields, 2) the full answer */ g(
  "tkhint",
).onclick = () => {
  const p = PL;
  if (!p || (p.it.k != "x" && !p.qt) || tmTy) return;
  const mq = !!p.mq,
    a = LG == "ar" ? 1 : 0,
    s = (p.it.s || p.it.q)[p.i];
  if (p.h >= (mq ? 2 : 1) || (mq && p.sd)) return;
  const h = mq && !p.h ? tmH1(s, a) : s[3 + a];
  if (!h) return;
  p.h = (p.h || 0) + 1;
  if (p.it.k == "q" && !p.hu) {
    p.hu = 1;
    (p.wl = p.wl || []).push(s);
  }
  tmSn("h");
  window.tbHint && tbHint(mq && p.h == 1 ? 1 : 2);
  g("tkhint").disabled = true;
  g("tkhint").classList.remove("tkg");
  tmSay(
    s[a] + "" + h,
    () => {
      tmMs(p, 1);
      if (PL === p && mq && p.h == 1 && !p.sd) g("tkhint").disabled = false;
    },
    Array.from(s[a]).length,
  );
};
function tmIso(x) {
  return "⁦" + x + "⁩";
}
function tmH1(s, a) {
  const m = /\b[0-9A-F]{2}(?: [0-9A-F]{2})+\b/.exec(s[0]);
  if (!m) return s[a ? 4 : 3] || "";
  const B = m[0].split(" ").map((h) => parseInt(h, 16)),
    b8 = (n) => n.toString(2).padStart(8, "0"),
    b1 = b8(B[0]),
    b2 = b8(B[1]),
    x1 = B[0].toString(16).toUpperCase(),
    x2 = B[1].toString(16).toUpperCase().padStart(2, "0"),
    f1 = b1.slice(0, 4) + " " + b1.slice(4) + " (" + b1.slice(0, 6) + " D=" + b1[6] + " W=" + b1[7] + ")",
    f2 =
      b2.slice(0, 2) +
      " " +
      b2.slice(2, 5) +
      " " +
      b2.slice(5) +
      " (MOD=" +
      b2.slice(0, 2) +
      " REG=" +
      b2.slice(2, 5) +
      " R/M=" +
      b2.slice(5) +
      ")",
    r = B.length > 2;
  return a
    ? "قسّم البايتات: " +
        tmIso(x1 + " = " + f1) +
        " ثم " +
        tmIso(x2 + " = " + f2) +
        "." +
        (r ? " والبايتات الباقية إزاحة أو عنوان، بالبايت الأدنى أولاً." : "") +
        " ارجع إلى الجداول لقراءة REG وR/M."
    : "Split the bytes: " +
        x1 +
        " = " +
        f1 +
        ", then " +
        x2 +
        " = " +
        f2 +
        "." +
        (r ? " The remaining bytes are a displacement or address, low byte first." : "") +
        " Use the tables to read REG and R/M.";
}
function tmMc(p) {
  p.mcEl = null;
  if (!p.mq) return;
  const o = p.mq.map((x, k) => ({ x, k })),
    r = (p.i * 2 + 1) % o.length,
    v = o.slice(r).concat(o.slice(0, r)),
    d = document.createElement("div");
  d.className = "tkch";
  d.dir = "ltr";
  v.forEach((e) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = e.x;
    b.dataset.k = e.k;
    if (p.sd) {
      b.disabled = true;
      if (!e.k) b.classList.add("ok");
    }
    d.appendChild(b);
  });
  p.mcEl = d;
}
function tmMs(p, on) {
  if (on && p && p.mcEl && PL === p && window.boMc) boMc(p.mcEl);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest(".tkch button"),
    p = PL;
  if (!b || !p || !p.mq || p.sd || tmTy || b.disabled) return;
  const a = LG == "ar" ? 1 : 0,
    s = (p.it.s || p.it.q)[p.i];
  if (b.dataset.k !== "0") {
    b.classList.add("no");
    b.disabled = true;
    tmAz(false);
    p.wr = (p.wr || 0) + 1;
    if (p.it.k == "q" && p.wr == 1) (p.wl = p.wl || []).push(s);
    if (p.wr >= 2 && p.h < 2 && !g("tkhint").disabled) g("tkhint").classList.add("tkg");
    return;
  }
  if (p.it.k == "q") {
    if (!p.wr) p.ok++;
    p.lk = 1;
    p.nx = 1;
    g("tmw").classList.add("qn");
    tkNq(p);
  }
  p.sd = 1;
  p.dd[p.i] = 1;
  [...p.mcEl.children].forEach((x) => {
    x.disabled = true;
    if (x.dataset.k === "0") x.classList.add("ok");
  });
  g("tkhint").disabled = true;
  g("tkhint").classList.remove("tkg");
  tmAz(true);
  tmUl(p);
  tmSay((a ? "صحيح! " : "Correct! ") + s[3 + a], () => {
    tmMs(p, 1);
    tmChk(p);
  });
});
/* end of a concept / example: tiny check animation, orange in the list, next button glows */ function tmChk(
  p,
) {
  if (
    PL !== p ||
    p.dn ||
    tmTy ||
    p.it.k == "q" ||
    p.i != p.it.s.length - 1 ||
    (p.sq && p.n < p.sq.length) ||
    ((p.ck || p.mq) && !p.sd)
  )
    return;
  tmDone(p);
}
function tmDone(p) {
  p.dn = 1;
  const k = p.it.k,
    L = LV[p.lv],
    j = L.indexOf(p.it);
  if (k == "x") {
    delete XP[p.lv + "." + j];
    tmXs();
  }
  if (L[j + 1] && k != "x") g("tkn").classList.add("tkg");
  if (k == "c" || k == "e") {
    const d = g("tkd");
    d.classList.remove("go");
    void d.offsetWidth;
    d.classList.add("go");
  }
  const y = p.lv + "." + j;
  if (!DN[y]) {
    DN[y] = 1;
    LS("m86d", JSON.stringify(DN));
    tmX();
  }
}
/* test answers: bright rising chime when correct, soft gentle two-note "oops" when wrong (never harsh) */ function tmAz(
  ok,
) {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      n = (f, s, d, ty, vl) => {
        const o = ac.createOscillator(),
          v = ac.createGain();
        o.type = ty;
        o.frequency.setValueAtTime(f, t + s);
        v.gain.setValueAtTime(1e-4, t + s);
        v.gain.linearRampToValueAtTime(vl, t + s + 0.015);
        v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
        o.connect(v);
        v.connect(ac.destination);
        o.start(t + s);
        o.stop(t + s + d + 0.02);
      };
    if (ok) {
      [
        [523, 0],
        [659, 0.09],
        [784, 0.18],
        [1047, 0.27],
      ].forEach(([f, s]) => {
        n(f, s, 0.3, "sine", 0.07);
        n(f * 2, s, 0.16, "sine", 0.018);
      });
    } else {
      n(392, 0, 0.22, "triangle", 0.09);
      n(330, 0.16, 0.3, "triangle", 0.08);
      n(330 * 2, 0.16, 0.2, "sine", 0.02);
    }
  } catch (e) {}
}
function tmA(v) {
  const p = PL,
    a = LG == "ar" ? 1 : 0,
    q = p.it.q[p.i],
    r = q[2],
    ok = r === v,
    x = q[3 + a] || "",
    m =
      (ok
        ? a
          ? "صحيح!"
          : "Correct!"
        : a
          ? "ليس تماماً. الإجابة: " + (r ? "صح" : "خطأ")
          : "Not quite. The answer is " + (r ? "True" : "False") + ".") +
      (x ? (a && !ok ? ". " : " ") + x : "");
  p.lk = 1;
  if (ok) p.ok++;
  else (p.wl = p.wl || []).push(q);
  tmAz(ok);
  tmSay(m);
  p.nx = 1;
  g("tmw").classList.add("qn");
  tkNq(p);
}
function tkNq(p) {
  const b = g("tkq"),
    a = LG == "ar",
    l = p.it.k == "q" && p.i == p.it.q.length - 1;
  b.textContent = l ? (a ? "إنهاء" : "Finish") : a ? "التالي ‹" : "Next ›";
  b.title = b.textContent;
  b.setAttribute("aria-label", b.textContent);
}
g("tkq").onclick = () => {
  const p = PL;
  if (!p || !p.nx) return;
  p.nx = 0;
  p.lk = 0;
  g("tmw").classList.remove("qn");
  tmSn("n");
  if (++p.i < p.it.q.length) tmSt();
  else tmQe(p);
};
/* end of a test round: pass at 5/9; otherwise only the missed and given-up questions come back */ /* ---- progress summary + review of mistakes (Training mode) ---- */ let tmRV =
  null;
/* best test score of a level; a test finished before scores were saved counts as fully done */ function tmQb(
  n,
  st,
) {
  const L = LV[n] || [],
    i = L.findIndex((m) => m.k == "q"),
    q = L[i];
  if (!q) return 0;
  const o = st[n];
  if (o && o.b > 0) return Math.min(o.b, q.q.length);
  return DN[n + "." + i] ? q.q.length : 0;
}
function tmSs() {
  let o = {};
  try {
    o = JSON.parse(LS("m86st") || "{}") || {};
  } catch (e) {}
  return o;
}
function tmSw(lv, ok, tot) {
  const o = tmSs(),
    r = o[lv] || { b: 0, t: tot, k: 0, n: 0, y: 0 };
  r.b = Math.max(r.b, ok);
  r.t = tot;
  r.k += ok;
  r.n += tot;
  r.y++;
  o[lv] = r;
  LS("m86st", JSON.stringify(o));
}
/* Success rate = correct answers / answers over the first round of every test taken */
var tpO = 0;
function tmPr(a) {
  const C = tmCnt(),
    st = tmSs();
  let ds = 0,
    tl = 0,
    k = 0,
    nn = 0,
    lvd = 0,
    xt = 0,
    xd = 0,
    qt = 0,
    qb = 0;
  for (let n = 1; n <= C; n++)
    (LV[n] || []).forEach((m, i) => {
      tl++;
      if (m.k == "x") xt++;
      if (m.k == "q") qt += m.q.length;
      if (DN[n + "." + i]) {
        ds++;
        if (m.k == "q") lvd++;
        if (m.k == "x") xd++;
      }
    });
  Object.keys(st).forEach((n) => {
    if (+n <= C && st[n]) {
      k += st[n].k;
      nn += st[n].n;
    }
  });
  for (let n = 1; n <= C; n++) qb += tmQb(n, st);
  const cp = xt + qt ? Math.round((100 * (xd + qb)) / (xt + qt)) : 0;
  const lv = lvd,
    pc = tl ? Math.round((100 * ds) / tl) : 0,
    rt = (nn ? Math.round((100 * k) / nn) : 0) + "%";
  return (
    '<div class="tpr' +
    (tpO ? " open" : "") +
    '"><button type=button class=tpt aria-expanded=' +
    (tpO ? "true" : "false") +
    "><b>" +
    (a ? "تقدمك" : "Your progress") +
    "</b><span class=tpc aria-hidden=true><svg class=ic viewBox='0 0 24 24'><path d='m6 9 6 6 6-6'/></svg></span></button><div class=tps><span><b>" +
    ds +
    "/" +
    tl +
    "</b>" +
    (a ? "درساً" : "lessons") +
    '</span><span title="' +
    (a
      ? "التمارين المكتملة + أعلى نتيجة حققتها في كل اختبار، من كل تمارين واختبارات الموقع"
      : "Completed exercises + your best score in every test, out of all exercises and tests on the site") +
    '"><b>' +
    cp +
    "%</b>" +
    (a ? "إنجاز التمارين والاختبارات" : "exercises & tests") +
    '</span><span title="' +
    (a ? "يُحسب من أول محاولة لإكمال كل اختبار" : "Counted from your first attempt at completing each test") +
    '"><b>' +
    rt +
    "</b>" +
    (a ? "نجاح الاختبارات" : "test success") +
    "</span></div>" +
    "<div class=tpw><div class=tpx><div class=tph><span>" +
    (a ? "المستويات المكتملة " : "Levels done ") +
    lv +
    "/" +
    C +
    "</span><span>" +
    pc +
    "%</span></div><div class=tpb role=progressbar aria-valuemin=0 aria-valuemax=100 aria-valuenow=" +
    pc +
    '><i style="width:' +
    pc +
    '%"></i></div><small>' +
    (a
      ? "تنويه: نجاح الاختبارات يُحسب من أول محاولة لإكمال كل اختبار. الإنجاز: التمارين المكتملة وأعلى نتيجة لك في كل اختبار من كل ما في الموقع."
      : "Note: test success is counted from your first attempt at completing each test. Completion: finished exercises plus your best score in every test, out of everything on the site.") +
    "</small>" +
    tmUa(a) +
    "</div></div></div>"
  );
}
const tmCl = (s) => String(s == null ? "" : s).replace(/[\u0002\u0003]/g, "");
function tmRv(p, again) {
  const mis = (p.mis || []).slice();
  tmRV = { mis, item: p.src || p.it, lv: p.lv };
  if (mis.length) setTimeout(tmRo, again ? 300 : 1500);
}
function tmRo() {
  const R = tmRV;
  if (!R || !R.mis.length || PL) return;
  let m = g("tkrv");
  if (!m) {
    m = document.createElement("div");
    m.id = "tkrv";
    m.hidden = true;
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML =
      "<div class=rvc><h2><span></span><button type=button class=rvx>×</button></h2><p class=rvp></p><div class=rvl></div><div class=rvb><button type=button class=rvr></button><button type=button class=rvk></button></div></div>";
    document.body.appendChild(m);
    const cl = () => {
      m.hidden = true;
    };
    m.querySelector(".rvx").onclick = cl;
    m.querySelector(".rvk").onclick = cl;
    m.addEventListener("click", (e) => {
      if (e.target === m) cl();
    });
    m.querySelector(".rvr").onclick = () => {
      m.hidden = true;
      tmRt();
    };
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && !m.hidden) {
          e.stopPropagation();
          m.hidden = true;
        }
      },
      true,
    );
  }
  const a = LG == "ar" ? 1 : 0,
    L = m.querySelector(".rvl");
  m.dir = a ? "rtl" : "ltr";
  m.querySelector("h2 span").textContent =
    (a ? "راجع أخطاءك (" : "Review your mistakes (") + R.mis.length + ")";
  m.querySelector(".rvx").setAttribute("aria-label", a ? "إغلاق" : "Close");
  m.querySelector(".rvp").textContent = a
    ? "هذه الأسئلة التي أخطأت فيها أو تخطيتها أو احتجت إلى تلميح لها. اقرأها ثم أعد المحاولة."
    : "These are the questions you missed, skipped or needed a hint for. Read them, then try again.";
  m.querySelector(".rvr").textContent = a ? "حاول مجدداً" : "Try again";
  m.querySelector(".rvk").textContent = a ? "إغلاق" : "Close";
  L.textContent = "";
  R.mis.forEach((q, i) => {
    const d = document.createElement("div");
    d.className = "rvq";
    const h = document.createElement("b");
    h.textContent = i + 1 + ". " + tmCl(q[a]);
    d.appendChild(h);
    let an = "";
    if (q[2] === true || q[2] === false)
      an = (a ? "الإجابة: " : "Answer: ") + (q[2] ? (a ? "صح" : "True") : a ? "خطأ" : "False");
    else if (Array.isArray(q[5])) an = (a ? "الإجابة: " : "Answer: ") + tmCl(q[5][0]);
    if (q.a) {
      const l = document.createElement("span");
      l.className = "rva";
      l.style.display = "block";
      l.textContent = a ? "الحل:" : "Solution:";
      d.appendChild(l);
      const c = document.createElement("span");
      c.className = "rva";
      c.dir = "ltr";
      c.style.cssText = "display:block;white-space:pre-line;text-align:start;unicode-bidi:isolate";
      c.textContent = q.a;
      d.appendChild(c);
    }
    if (an) {
      const s = document.createElement("span");
      s.className = "rva";
      s.textContent = an;
      d.appendChild(s);
    }
    const x = tmCl(q[3 + a]);
    if (x) {
      const s = document.createElement("span");
      s.className = "rvx2";
      s.textContent = x;
      d.appendChild(s);
    }
    L.appendChild(d);
  });
  m.hidden = false;
  m.querySelector(".rvr").focus();
}
function tmRt() {
  const R = tmRV;
  if (!R || !R.mis.length) return;
  const it = R.item,
    lv = R.lv;
  mo(false);
  TV = lv;
  tmW = 0;
  tmWg();
  PL = {
    it: Object.assign({}, it, { q: R.mis.slice() }),
    src: it,
    rt: 1,
    i: 0,
    ok: 0,
    lk: 0,
    dd: {},
    lv,
    wl: [],
    sk: [],
  };
  g("tmw").classList.add("ls");
  tmSt();
  tmVw();
}
/* end of a practice round (retry of the missed questions): no pass/fail, nothing is unlocked */ function tmRe(
  p,
) {
  const a = LG == "ar" ? 1 : 0,
    n = p.it.q.length,
    w = [...new Set(p.wl || [])],
    ok = Math.max(0, n - w.length);
  tmEnd();
  TV = 0;
  tmRV = { mis: w.slice(), item: p.src, lv: p.lv };
  tmSay(
    w.length
      ? a
        ? "نتيجة التدريب " + ok + "/" + n + ". ما زالت بعض الأسئلة تحتاج مراجعة."
        : "Practice score " + ok + "/" + n + ". Some questions still need a look."
      : a
        ? "ممتاز! أجبت عن كل الأسئلة بشكل صحيح هذه المرة."
        : "Excellent! You answered every question correctly this time.",
  );
  g("tmw").classList.add("fin");
  tmX();
  if (w.length) setTimeout(tmRo, 1200);
}
function tmQe(p) {
  p.mis = p.mis || [];
  (p.wl || []).forEach((x) => {
    if (p.mis.indexOf(x) < 0) p.mis.push(x);
  });
  if (p.rt) return tmRe(p);
  if (!p.st) {
    p.st = 1;
    tmSw(p.lv, p.ok, (p.src || p.it).q.length);
  }
  const src = p.src || p.it,
    tot = src.q.length,
    need = Math.min(5, tot),
    a = LG == "ar" ? 1 : 0,
    w = p.wl || [];
  if (p.ok >= need || !w.length) return tmPass(p);
  p.src = src;
  p.it = Object.assign({}, src, { q: w });
  p.wl = [];
  p.dd = {};
  p.sk = [];
  p.i = 0;
  p.ls = -1;
  p.lk = 1;
  tmSay(
    a
      ? "نتيجتك " +
          p.ok +
          "/" +
          tot +
          "، والمطلوب " +
          need +
          "/" +
          tot +
          " للنجاح. سنعيد الأسئلة التي أخطأت فيها فقط."
      : "Score " +
          p.ok +
          "/" +
          tot +
          ". You need " +
          need +
          "/" +
          tot +
          " to pass. Let's redo only the questions you missed.",
    () =>
      setTimeout(() => {
        if (PL !== p) return;
        p.lk = 0;
        tmSt();
      }, 1500),
  );
}
function tmPass(p) {
  const a = LG == "ar" ? 1 : 0,
    n = TV;
  DN[p.lv + "." + LV[p.lv].indexOf(p.src || p.it)] = 1;
  LS("m86d", JSON.stringify(DN));
  TO = Math.max(TO, n + 1);
  LS("m86p", TO);
  thZ(true);
  tmEnd();
  TV = 0;
  tmSay(
    a
      ? "أحسنت! نتيجتك " +
          p.ok +
          "/" +
          (p.src || p.it).q.length +
          ". أنهيت المستوى " +
          n +
          " وفُتح المستوى التالي."
      : "Well done! Score " +
          p.ok +
          "/" +
          (p.src || p.it).q.length +
          ". Level " +
          n +
          " done, next level unlocked.",
  );
  g("tmw").classList.add("fin");
  tmX();
  tmRv(p);
}
/* Completion celebration: slot 9 of the level list. Unlocked only when all 8 final tests are passed (TO > 8) */
function celBtn(a) {
  const ok = TO > 8;
  return (
    '<button type=button class="lv cel' +
    (ok ? " cur" : "") +
    '"' +
    (ok ? "" : " disabled") +
    "><span class=n>&#9733;</span><span class=tx><b>???</b><i>" +
    (ok ? (a ? "افتح" : "Open") : a ? "يُفتح بعد اجتياز جميع المراحل" : "Opens after you pass all levels") +
    "</i></span><span class=st>" +
    (ok
      ? "▶"
      : '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle class="lf" cx="12" cy="15.5" r="1.3"/></svg>') +
    "</span></button>"
  );
}
function celebrate() {
  const a = LG == "ar";
  let o = document.getElementById("celo");
  if (!o) {
    o = document.createElement("div");
    o.id = "celo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "celt");
    let pins = "";
    for (let i = 0; i < 8; i++) {
      const l = i < 4,
        y = 20 + (l ? i : 7 - i) * 24;
      pins +=
        '<g class="pin" style="--d:' +
        (0.35 + i * 0.17) +
        's"><path d="M' +
        (l ? "58 " : "182 ") +
        y +
        "h" +
        (l ? "-24" : "24") +
        '"/><circle cx="' +
        (l ? 22 : 218) +
        '" cy="' +
        y +
        '" r="11"/><text x="' +
        (l ? 22 : 218) +
        '" y="' +
        (y + 4) +
        '">' +
        (i + 1) +
        "</text></g>";
    }
    o.innerHTML =
      '<div class="cels" aria-hidden="true"></div><div class="celc"><svg class="celi" viewBox="0 0 240 112" aria-hidden="true">' +
      pins +
      '<rect class="chip" x="58" y="4" width="124" height="104" rx="12"/><path class="notch" d="M108 5a12 12 0 0 0 24 0"/><path class="ok" d="M96 58l17 17 33-35"/><text class="nm" x="120" y="98">8086</text></svg><h2 class="celt" id="celt"></h2><p class="cel8"></p><p class="celm"></p><p class="celn"></p><button type="button" class="celb"></button></div>';
    document.body.appendChild(o);
    const shut = () => {
      o.classList.remove("go");
      o.pf && o.pf.focus && o.pf.focus();
    };
    o.querySelector(".celb").onclick = shut;
    o.onclick = (e) => {
      if (e.target === o || e.target.className == "cels") shut();
    };
    o.onkeydown = (e) => {
      if (e.key == "Escape") {
        e.stopPropagation();
        shut();
      } else if (e.key == "Tab") {
        e.preventDefault();
        o.querySelector(".celb").focus();
      }
    };
  }
  const sp = o.querySelector(".cels");
  sp.innerHTML = "";
  const cols = ["#fb923c", "#fdba74", "#f97316", "#ffb020", "#fde68a", "#fff"];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("i");
    p.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;background:" +
      cols[i % 6] +
      ";width:" +
      (5 + Math.random() * 6) +
      "px;--x:" +
      (Math.random() * 160 - 80) +
      "px;animation-delay:" +
      (1.6 + Math.random() * 1.4) +
      "s;animation-duration:" +
      (2.6 + Math.random() * 1.8) +
      "s";
    sp.appendChild(p);
  }
  const set = (c, t) => (o.querySelector(c).textContent = t);
  o.dir = a ? "rtl" : "ltr";
  o.lang = a ? "ar" : "en";
  set(".celt", a ? "مبروك! أكملت الوضع التعليمي" : "Congratulations! You completed Educational Mode");
  set(".cel8", a ? "اجتزت المراحل الثماني كلها" : "All 8 stages passed");
  set(
    ".celm",
    a
      ? "نتقدّم إليكم بجزيل الشكر على اختياركم هذا الموقع، ونأمل أن يكون قد أسهم في ترسيخ فهمكم لمعمارية المعالج Intel 8086 ولغة التجميع، وأن يشكّل أساساً متيناً لمزيد من الدراسة والاستكشاف في عالم المعالجات الدقيقة."
      : "We sincerely thank you for choosing this platform. We trust that it has contributed to a deeper understanding of the Intel 8086 architecture and assembly language, and that it provides a solid foundation for further study and exploration of microprocessor systems.",
  );
  set(".celn", a ? "مصطفى عقيل" : "Mustafa Aqeel");
  set(".celb", a ? "إغلاق" : "Close");
  o.pf = document.activeElement;
  o.classList.remove("go");
  void o.offsetWidth;
  o.classList.add("go");
  o.querySelector(".celb").focus({ preventScroll: true });
}
/* Levels button: opens the level list so a new level can be chosen */ g("tklv").onclick = (e) => {
  e.stopPropagation();
  g("tmw").classList.remove("fin");
  TV = 0;
  tmW = 1;
  tmX();
  mo(true);
};
/* skip: the question goes to the end of the round; skipping it a second time gives it up (counts as missed). The test only ends after the round, and passes at 5/9 */ function tkSkOk(
  p,
) {
  if (!p || p.it.k != "q") return true;
  const q = p.it.q,
    sk = p.sk || [];
  return sk.indexOf(q[p.i]) < 0 && q.slice(p.i + 1).some((x) => sk.indexOf(x) < 0);
}
function tkSkMsg(p) {
  const b = g("tks"),
    a = LG == "ar";
  if (!b) return;
  b.textContent = a ? "أُجِّل للنهاية" : "Moved to the end";
  setTimeout(() => {
    if (PL === p && /أُجِّل|Moved/.test(b.textContent)) b.textContent = a ? "تخطي" : "Skip";
  }, 1600);
}
g("tks").onclick = () => {
  const p = PL;
  if (!p || p.it.k != "q" || p.nx || !tkSkOk(p)) return;
  if (!p.src) {
    p.src = p.it;
    p.it = Object.assign({}, p.src, { q: p.src.q.slice() });
  }
  const q = p.it.q,
    it = q[p.i];
  p.sk = p.sk || [];
  p.lk = 0;
  tmSn("n");
  if (p.sk.indexOf(it) >= 0) {
    p.wl = p.wl || [];
    if (p.wl.indexOf(it) < 0) p.wl.push(it);
    if (++p.i < q.length) tmSt();
    else tmQe(p);
    return;
  }
  p.sk.push(it);
  q.splice(p.i, 1);
  q.push(it);
  p.ls = -1;
  tmSt();
  tkSkMsg(p);
};
g("tkp").onclick = () => {
  const p = PL;
  if (!p || p.lk) return;
  if (p.it.k == "q") return p.mq || p.qt ? 0 : tmA(false);
};
g("tkb").onclick = () => {
  const p = PL;
  if (!p || p.lk || p.it.k == "q") return;
  if (p.i > 0) {
    tmSn("b");
    p.i--;
    tmSt();
  }
};
g("tkn").onclick = () => {
  const p = PL;
  if (!p || p.lk) return;
  if (p.ln) return tmSt();
  if (p.it.k == "q") return p.mq || p.qt ? 0 : tmA(true);
  if (p.i < p.it.s.length - 1) {
    tmSn("n");
    p.i++;
    tmSt();
  } else {
    const L = LV[p.lv],
      n = L[L.indexOf(p.it) + 1];
    if (n) {
      tmSn("n");
      tmP(n, p.lv);
    }
  }
};
/* examples: machine code only; the button between back and next converts it to Assembly. Sounds: back / next / convert / hint */ function mc(
  s,
  as,
) {
  if (!as) {
    const G =
      /\u27E6([^\u27E7|]*)\|([^\u27E7]*)\u27E7(?:\s*[,\u060C]?\s*(?:(?:and|then|\u062B\u0645|\u0648)\s*)*)\u27E6([^\u27E7|]*)\|([^\u27E7]*)\u27E7/;
    let q;
    do {
      q = s;
      s = s.replace(G, (m, x1, y1, x2) => "\u27E6" + x1 + ", " + x2 + "|" + y1 + "\u27E7");
    } while (s !== q);
  }
  return s.replace(
    /\u27E6([^\u27E7|]*)\|([^\u27E7]*)\u27E7/g,
    (m, x, y) => "" + (as ? y : x.replace(/ \u062B\u0645 /g, ", ")) + "",
  );
}
function tmCv(p) {
  const b = g("tkcv"),
    a = LG == "ar";
  if (b)
    b.innerHTML =
      "⇄ " +
      (p && p.as
        ? (a ? "إلى " : "To ") + "<span class=cvl>Machine Code</span><span class=cvs>M Code</span>"
        : a
          ? "إلى Assembly"
          : "To Assembly");
}
function tmSn(k) {
  if (!sn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime,
      P = {
        n: [[520, 780, 0, 0.11, "triangle", 0.07]],
        b: [[780, 520, 0, 0.11, "triangle", 0.07]],
        c: [
          [440, 440, 0, 0.05, "square", 0.03],
          [660, 660, 0.06, 0.05, "square", 0.03],
          [880, 880, 0.12, 0.06, "square", 0.03],
          [1320, 1320, 0.19, 0.12, "sine", 0.06],
        ],
        h: [
          [988, 988, 0, 0.35, "sine", 0.08],
          [1319, 1319, 0.12, 0.5, "sine", 0.07],
        ],
      }[k];
    P.forEach(([a, b, s, d, ty, vl]) => {
      const o = ac.createOscillator(),
        v = ac.createGain();
      o.type = ty;
      o.frequency.setValueAtTime(a, t + s);
      if (a != b) o.frequency.exponentialRampToValueAtTime(b, t + s + d);
      v.gain.setValueAtTime(1e-4, t + s);
      v.gain.linearRampToValueAtTime(vl, t + s + 0.01);
      v.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
      o.connect(v);
      v.connect(ac.destination);
      o.start(t + s);
      o.stop(t + s + d + 0.02);
    });
  } catch (e) {}
}
g("tkcv").onclick = () => {
  const p = PL;
  if (!p || p.lk || tmTy || p.it.k != "e") return;
  const s = p.it.s[p.i][LG == "ar" ? 1 : 0];
  if (s.indexOf("⟦") < 0) return;
  p.as = p.as ? 0 : 1;
  tmSn("c");
  const t = g("tmt");
  tmRn(t, tmLs(mc(s, p.as)));
  t.classList.toggle("as", !!p.as);
  tmCv(p);
};
g("tmv").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.classList.contains("tpt")) {
    tpO = tpO ? 0 : 1;
    const r = b.closest(".tpr");
    if (r) {
      r.classList.toggle("open", !!tpO);
      b.setAttribute("aria-expanded", tpO ? "true" : "false");
    } else tmX();
    return;
  }
  if (b.classList.contains("ua0")) {
    uaAsk = 1;
    tmX();
    return;
  }
  if (b.classList.contains("uan")) {
    uaAsk = 0;
    tmX();
    return;
  }
  if (b.classList.contains("uay")) {
    uaAsk = 0;
    UL = tmCnt();
    LS("m86ua", UL);
    tmX();
    return;
  }
  tmW = 0;
  tmWg();
  if (b.classList.contains("cel")) {
    if (TO > 8) celebrate();
    return;
  }
  if (b.classList.contains("lb")) {
    TV = 0;
    setTimeout(tmX, 0);
  } else if (b.classList.contains("li")) {
    mo(false);
    tmP(LV[TV][+b.dataset.i]);
  } else {
    TV = +b.dataset.n;
    setTimeout(tmX, 0);
  }
};
/* after an exercise is solved: hint button is replaced by a button to the next item */ function tmGo(p) {
  let on = 0;
  if (p.it.k == "x") {
    const L = LV[p.lv],
      n = L[L.indexOf(p.it) + 1],
      ls = p.i == p.it.s.length - 1;
    on = !!p.sd && (!ls || !!n);
    g("tkn").classList.toggle("tkg", !!on);
  }
  g("tmw").classList.toggle("xd", !!on);
}
/* Training Mode: Power also leaves the current lesson and returns to the main screen, where TKE Bot asks to pick a level */ g(
  "pwr",
).addEventListener("click", () => {
  if (!TM) return;
  tmEnd();
  tkLn(0);
  TV = 0;
  const d = g("tkd");
  d.classList.remove("go");
  g("tmw").classList.remove("ls", "qz", "qn", "hx", "cv", "fin", "xd");
  mo(false);
  tmX();
  tmG();
  scrollTo({ top: 0, behavior: "smooth" });
});
g("tklv").addEventListener("click", tmK);
/* the items of a level appear one after the other */
g("tmv").addEventListener("click", (e) => {
  if (e.target.closest(".lv"))
    setTimeout(
      () => tkeMv.list(g("tmv").querySelectorAll(".lv"), { opacity: 0, transform: "translateY(8px)" }),
      1,
    );
});
g("tmv").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b && !b.disabled) tmK();
});
/* ===== Level 4 (Experiment 4): ADD, ADC, SUB, SBB and the FLAG register ===== */
(function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ]*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x === "string" ? x.replace(R, "\u2066$&\u2069") : x);
  const S = (e, a, t) => [e, a, t || ""];
  /* exercise step: [en, ar, tags, hint en, hint ar, spec, (multiple-choice options: first one is correct)] */
  const X = (e, a, t, he, ha, sp, mc) => (mc ? [e, a, t, he, ha, "", mc] : [e, a, t, he, ha, sp || ""]);
  const hex = (...p) => p.join("");
  /* machine code used by the exercises */
  const P1 = hex("8A060006", "02060106", "02060206", "88060005", "CC");
  const P1b = hex("8A060106", "02060206", "8AD8", "8A060006", "28D8", "88060005", "CC");
  const P2a = hex("8B060006", "03060406", "8B1E0206", "131E0606");
  const P2b = hex("2B060806", "1B1E0A06", "89060005", "891E0205", "CC");
  const sp = (s) => s.match(/../g).join(" ");
  const L = [
    {
      k: "c",
      t: ["FLAG register", "مسجل flags"],
      s: [
        S(
          "Objective: see how ADD, ADC, SUB and SBB change the FLAG register of the 8086.",
          "الهدف: معرفة كيف تغيّر الأوامر ADD وADC وSUB وSBB مسجل الـflags (FL) في المعالج 8086.",
        ),
        S(
          "FL is a 16-bit register. Each flag is one bit that records a property of the last result.",
          "FL مسجل من 16 بت. كل flag عبارة عن بت واحد يسجّل خاصية من نتيجة آخر عملية.",
          "r:FL",
        ),
        S(
          "Flags drive program control, multi-byte arithmetic, signed numbers and debugging.",
          "تتحكم الـflags في سير البرنامج والحساب متعدد البايتات والأعداد ذات الإشارة وتصحيح الأخطاء.",
        ),
        S(
          "Goal of this level: run arithmetic instructions and read which flags they change.",
          "هدف هذا المستوى: تنفيذ أوامر الحساب وقراءة الـflags التي تتغير بسببها.",
        ),
      ],
    },
    {
      k: "c",
      t: ["Status flags", "Status flags"],
      s: [
        S(
          "Six flags describe an arithmetic result: CF, PF, AF, ZF, SF and OF.",
          "ستة flags تصف نتيجة العملية الحسابية: CF وPF وAF وZF وSF وOF.",
          "f:CF f:PF f:AF f:ZF f:SF f:OF",
        ),
        S(
          "CF (Carry): 1 when an addition carries out of the register, or a subtraction needs a borrow.",
          "الـflag CF (Carry): يصبح 1 عندما يخرج حمل من المسجل في الجمع، أو يلزم استلاف في الطرح.",
          "f:CF",
        ),
        S(
          "ZF (Zero): 1 when the result is zero. SF (Sign): a copy of the top bit, so 1 means negative.",
          "الـflag ZF (Zero): يصبح 1 عندما تكون النتيجة صفراً. والـflag SF (Sign): نسخة من البت الأعلى، فالقيمة 1 تعني نتيجة سالبة.",
          "f:ZF f:SF",
        ),
        S(
          "PF (Parity): 1 when the low byte of the result has an even number of 1s.",
          "الـflag PF (Parity): يصبح 1 عندما يحتوي البايت الأدنى من النتيجة على عدد زوجي من الواحدات.",
          "f:PF",
        ),
        S(
          "AF (Auxiliary carry): 1 when a carry or borrow passes between bit 3 (the fourth bit) and bit 4 (the fifth bit), because bits are numbered from 0. BCD arithmetic uses it.",
          "الـflag AF (Auxiliary carry): يصبح 1 عند حدوث حمل أو استلاف بين البت 3 (الرابع) والبت 4 (الخامس)، لأن ترقيم البتات يبدأ من 0. ويُستعمل في حساب BCD.",
          "f:AF",
        ),
        S(
          "OF (Overflow): 1 when a signed result is too large or too small for the register.",
          "الـflag OF (Overflow): يصبح 1 عندما لا تتسع النتيجة ذات الإشارة داخل المسجل.",
          "f:OF",
        ),
        S(
          "Common mistake: treating CF and OF as the same flag. CF belongs to unsigned numbers, OF to signed numbers.",
          "خطأ شائع: اعتبار CF وOF flag واحداً. الـflag CF للأعداد بلا إشارة، والـflag OF للأعداد ذات الإشارة.",
          "f:CF f:OF",
        ),
      ],
    },
    {
      k: "c",
      t: ["Control flags", "Control flags"],
      s: [
        S(
          "Three more flags are not set by arithmetic: TF, DF and IF.",
          "هناك ثلاثة flags أخرى لا تتغير بالحساب: TF وDF وIF.",
          "f:TF f:DF f:IF",
        ),
        S(
          "TF (Trap): 1 turns on single-step debugging, so the program stops after each instruction.",
          "الـflag TF (Trap): القيمة 1 تفعّل التنفيذ خطوة بخطوة، فيتوقف البرنامج بعد كل أمر.",
          "f:TF",
        ),
        S(
          "DF (Direction): 0 makes SI and DI count up in string operations, 1 makes them count down. STD sets it and CLD clears it.",
          "الـflag DF (Direction): القيمة 0 تجعل SI وDI يزيدان في عمليات السلاسل، و1 تجعلهما ينقصان. الأمر STD يضبطه والأمر CLD يمسحه.",
          "f:DF",
        ),
        S(
          "IF (Interrupt): 1 allows maskable interrupts. This experiment watches only the six status flags.",
          "الـflag IF (Interrupt): القيمة 1 تسمح بالمقاطعات القابلة للحجب. وهذه التجربة تراقب Status flags الستة فقط.",
          "f:IF",
        ),
      ],
    },
    {
      k: "c",
      t: ["Reading FL on the kit", "قراءة FL على الكيت"],
      s: [
        S(
          "On the kit the FLAG register is called FL. Press RESET, then ER.",
          "يظهر مسجل الـflags على الكيت باسم FL. اضغط RESET ثم ER.",
          "RESET ER",
        ),
        S(
          "Press D, the key labelled FL. The data display shows the 16 flag bits as 4 hex digits.",
          "اضغط D وهو المفتاح المكتوب عليه FL. تعرض خانات البيانات بتات الـflags الـ16 بأربعة أرقام سداسية.",
          "D DSP",
        ),
        S(
          "The Registers panel shows the same flags: a lit name means that flag is 1.",
          "تعرض لوحة المسجلات الـflags نفسها: الاسم المضاء يعني أن الـflag يساوي 1.",
          "f:CF f:PF f:AF f:ZF f:SF f:OF",
        ),
        S(
          "Press TTY to leave. You can read FL after any program has run.",
          "اضغط TTY للخروج. يمكنك قراءة FL بعد تنفيذ أي برنامج.",
          "TTY",
        ),
      ],
    },
    {
      k: "c",
      t: ["ADD and ADC", "الأمران ADD وADC"],
      s: [
        S(
          "ADD adds the source to the destination and ignores CF. ADD AX,CX means AX = AX + CX.",
          "الأمر ADD يجمع المصدر إلى الوجهة ويتجاهل CF. فالأمر ADD AX,CX يعني AX = AX + CX.",
          "r:AX r:CX",
        ),
        S(
          "ADC also adds CF. ADC BX,DX means BX = BX + DX + CF.",
          "الأمر ADC يضيف CF أيضاً. فالأمر ADC BX,DX يعني BX = BX + DX + CF.",
          "r:BX r:DX f:CF",
        ),
        S(
          "If the sum is too big for the register, the extra bit goes into CF.",
          "إذا كان المجموع أكبر من سعة المسجل، يذهب البت الزائد إلى CF.",
          "f:CF",
        ),
        S(
          "For a 32-bit sum: ADD the low words, then ADC the high words. The carry travels through CF.",
          "للجمع بـ32 بت: نستعمل ADD للكلمتين السفليتين ثم ADC للكلمتين العلويتين، وينتقل الحمل عبر CF.",
          "r:AX r:CX r:BX r:DX f:CF",
        ),
        S(
          "Both operands must have the same size: 8 bits or 16 bits. If the result is zero, ZF = 1.",
          "يجب أن يكون المصدر والوجهة بالحجم نفسه: 8 بت أو 16 بت. وإذا كانت النتيجة صفراً فإن ZF = 1.",
          "f:ZF",
        ),
        S(
          "Common mistake: using ADD for the high words. It ignores the carry from the low words, so the sum is wrong.",
          "خطأ شائع: استعمال ADD للكلمتين العلويتين، فهو يتجاهل الحمل القادم من الكلمتين السفليتين فيصبح المجموع خاطئاً.",
          "f:CF",
        ),
      ],
    },
    {
      k: "c",
      t: ["SUB and SBB", "الأمران SUB وSBB"],
      s: [
        S(
          "SUB subtracts the source from the destination and ignores borrow. SUB AX,DI means AX = AX - DI.",
          "الأمر SUB يطرح المصدر من الوجهة ويتجاهل الاستلاف. فالأمر SUB AX,DI يعني AX = AX - DI.",
          "r:AX r:DI",
        ),
        S(
          "SBB also subtracts CF. SBB BX,SI means BX = BX - SI - CF.",
          "الأمر SBB يطرح CF أيضاً. فالأمر SBB BX,SI يعني BX = BX - SI - CF.",
          "r:BX r:SI f:CF",
        ),
        S(
          "After a subtraction, CF = 1 means a borrow happened: the first number was smaller.",
          "بعد الطرح، CF = 1 تعني حدوث استلاف: أي أن العدد الأول كان أصغر.",
          "f:CF",
        ),
        S(
          "If the result is negative, SF = 1. If it is zero, ZF = 1.",
          "إذا كانت النتيجة سالبة فإن SF = 1، وإذا كانت صفراً فإن ZF = 1.",
          "f:SF f:ZF",
        ),
        S(
          "For a 32-bit subtraction: SUB the low words, then SBB the high words.",
          "للطرح بـ32 بت: نستعمل SUB للكلمتين السفليتين ثم SBB للكلمتين العلويتين.",
          "r:AX r:DI r:BX r:SI f:CF",
        ),
        S(
          "Common mistake: using SUB for the high words. The borrow from the low words is lost, so the result is wrong.",
          "خطأ شائع: استعمال SUB للكلمتين العلويتين، فيضيع الاستلاف القادم من الكلمتين السفليتين وتصبح النتيجة خاطئة.",
          "f:CF",
        ),
      ],
    },
    {
      k: "c",
      t: ["Machine code of the four", "الكود الآلي للأوامر الأربعة"],
      s: [
        S(
          "ADD, ADC, SUB and SBB use the same byte format as MOV: an opcode byte, then MOD-REG-R/M.",
          "تستعمل الأوامر ADD وADC وSUB وSBB صيغة البايتات نفسها في MOV: بايت أوبكود ثم بايت MOD-REG-R/M.",
          "t:DW",
        ),
        S(
          "The opcode is a base plus the D and W bits. Bases: ADD 00, ADC 10, SBB 18, SUB 28.",
          "الأوبكود هو قاعدة مضافاً إليها البتان D وW. القواعد: ADD هي 00 وADC هي 10 وSBB هي 18 وSUB هي 28.",
          "t:DW g:dw:D:* g:dw:W:*",
        ),
        S(
          "With D=1 and W=1 add 3: ADD = 03, ADC = 13, SBB = 1B, SUB = 2B.",
          "عند D=1 وW=1 نضيف 3: فيكون ADD هو 03 وADC هو 13 وSBB هو 1B وSUB هو 2B.",
          "t:DW g:dw:D:2 g:dw:W:2",
        ),
        S(
          "Example: ADD AX,CX is 03 C1. MOD=11, REG=AX (000), R/M=CX (001): 11 000 001 = C1.",
          "مثال: الأمر ADD AX,CX كوده 03 C1. فيكون MOD=11 وREG=AX (000) وR/M=CX (001) أي 11 000 001 = C1.",
          "r:AX r:CX t:REG b:03-C1",
        ),
        S(
          "Example: SBB BX,SI is 1B DE. MOD=11, REG=BX (011), R/M=SI (110): 11 011 110 = DE.",
          "مثال: الأمر SBB BX,SI كوده 1B DE. فيكون MOD=11 وREG=BX (011) وR/M=SI (110) أي 11 011 110 = DE.",
          "r:BX r:SI t:REG b:1B-DE",
        ),
        S(
          "To add a constant to AL use the short form 04, then the value. ADD AL,E6 is 04 E6. For AX the opcode is 05 and the value is low byte first.",
          "لجمع ثابت إلى AL نستعمل الصيغة المختصرة 04 ثم القيمة. فالأمر ADD AL,E6 كوده 04 E6. وللمسجل AX يكون الأوبكود 05 والقيمة بالبايت الأدنى أولاً.",
          "b:04-E6",
        ),
        S(
          "The other short forms: ADC AL = 14, SBB AL = 1C, SUB AL = 2C. CLC (F8) clears CF before an ADC.",
          "الصيغ المختصرة الأخرى: ADC AL هي 14 وSBB AL هي 1C وSUB AL هي 2C. والأمر CLC (كوده F8) يمسح CF قبل ADC.",
          "f:CF",
        ),
      ],
    },
    {
      k: "c",
      t: ["Signed and unsigned", "الأعداد ذات الإشارة وبلا إشارة"],
      s: [
        S(
          "The same bits can be read two ways. 80 is 128 unsigned, or minus 128 signed.",
          "يمكن قراءة البتات نفسها بطريقتين. القيمة 80 تساوي 128 بلا إشارة، أو سالب 128 بإشارة.",
        ),
        S(
          "CF judges the unsigned result. OF judges the signed result.",
          "الـflag CF يحكم على النتيجة بلا إشارة، والـflag OF يحكم على النتيجة ذات الإشارة.",
          "f:CF f:OF",
        ),
        S(
          "7F + 01 = 80. Unsigned: 127 + 1 = 128 fits, so CF = 0. Signed: 127 + 1 = 128 does not fit in 8 signed bits, so OF = 1.",
          "7F + 01 = 80. بلا إشارة: 127 + 1 = 128 تتسع في 8 بت فيكون CF = 0. وبإشارة: 127 + 1 = 128 لا تتسع في 8 بت بإشارة فيكون OF = 1.",
          "f:CF f:OF",
        ),
        S(
          "FF + 01 = 00. Unsigned: 255 + 1 does not fit, so CF = 1. Signed: minus 1 plus 1 is 0 and fits, so OF = 0.",
          "FF + 01 = 00. بلا إشارة: 255 + 1 لا تتسع فيكون CF = 1. وبإشارة: سالب 1 زائد 1 يساوي 0 وتتسع فيكون OF = 0.",
          "f:CF f:OF f:ZF",
        ),
        S(
          "Rule of thumb: OF = 1 when two numbers with the same sign give a result with the opposite sign.",
          "قاعدة سريعة: يكون OF = 1 عندما يعطي عددان بالإشارة نفسها نتيجة بإشارة معاكسة.",
          "f:OF",
        ),
        S(
          "Common mistake: reading OF after unsigned arithmetic. For unsigned numbers watch CF and ignore OF.",
          "خطأ شائع: قراءة OF بعد حساب بلا إشارة. للأعداد بلا إشارة نراقب CF ونتجاهل OF.",
          "f:CF f:OF",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 1: 8-bit ADD", "مثال 1: جمع 8 بت بـ ADD"],
      s: [
        S(
          "Goal: run MOV AL,2A and ADD AL,E6, then read AL and the flags.",
          "الهدف: تنفيذ MOV AL,2A ثم ADD AL,E6 وقراءة AL والـflags.",
          "r:AX",
        ),
        S(
          "Step 1: press RESET, EB, type 600, then NEXT.",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT.",
          "RESET EB 6 0 0 NEXT",
        ),
        S(
          "Step 2: type ⟦B0, NEXT, 2A, NEXT|MOV AL,2A⟧ and ⟦04, NEXT, E6, NEXT|ADD AL,E6⟧.",
          "2) اكتب ⟦B0 ثم NEXT ثم 2A ثم NEXT|MOV AL,2A⟧ ثم ⟦04 ثم NEXT ثم E6 ثم NEXT|ADD AL,E6⟧.",
          "B 0 NEXT 2 A NEXT 0 4 NEXT E 6 NEXT",
        ),
        S(
          "Step 3: type ⟦CC, NEXT|INT 3⟧. The program is stored.",
          "3) اكتب ⟦CC ثم NEXT|INT 3⟧ فيُحفظ البرنامج.",
          "C C NEXT",
        ),
        S(
          "Step 4: press TTY, GO, type 600, then TTY to run it.",
          "4) اضغط TTY ثم GO واكتب 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 5: press ER, then 0 (AX). The right two digits show AL = 10.",
          "5) اضغط ER ثم 0 (AX). الخانتان على اليمين تعرضان AL = 10.",
          "ER 0 r:AX dl",
        ),
        S(
          "Step 6: 2A + E6 = 110 needs 9 bits. AL keeps 10 and the ninth bit goes to CF. Press TTY and read the panel: CF = 1 and AF = 1. ZF, SF, OF and PF are 0.",
          "6) المجموع 2A + E6 = 110 يحتاج إلى 9 بتات. يحتفظ AL بالقيمة 10 ويذهب البت التاسع إلى CF. اضغط TTY واقرأ اللوحة: CF = 1 وAF = 1، أما ZF وSF وOF وPF فتساوي 0.",
          "TTY f:CF f:AF f:ZF f:SF f:OF f:PF",
        ),
        S(
          "Step 7: now add 59. Press RESET, EB, 604, NEXT. Type ⟦04, NEXT, 59, NEXT|ADD AL,59⟧ over the old CC, then ⟦CC, NEXT|INT 3⟧.",
          "7) الآن نضيف 59. اضغط RESET ثم EB ثم 604 ثم NEXT. اكتب ⟦04 ثم NEXT ثم 59 ثم NEXT|ADD AL,59⟧ فوق CC القديم، ثم ⟦CC ثم NEXT|INT 3⟧.",
          "RESET EB 6 0 4 NEXT 0 4 NEXT 5 9 NEXT C C NEXT",
        ),
        S(
          "Step 8: run it again: TTY, GO, 600, TTY. Now AL = 69 and CF is back to 0.",
          "8) شغّله مرة أخرى: TTY ثم GO ثم 600 ثم TTY. صار AL = 69 وعاد CF إلى 0.",
          "TTY GO 6 0 0 TTY f:CF r:AX",
        ),
        S(
          "Common mistake: expecting CF = 1 at the end. FL describes only the last instruction, and 10 + 59 = 69 has no carry.",
          "خطأ شائع: توقّع CF = 1 في النهاية. يصف FL آخر أمر فقط، والمجموع 10 + 59 = 69 لا يحمل حملاً.",
          "f:CF",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 2: ADC and carry", "مثال 2: ADC وflag CF"],
      s: [
        S(
          "Goal: add FFFF and 0001 with ADC, then read CF and ZF.",
          "الهدف: جمع FFFF وَ0001 بالأمر ADC ثم قراءة CF وZF.",
          "r:AX r:BX",
        ),
        S(
          "Note: ADC adds CF too, so the program clears it first with CLC. The lab sheet assumes CF = 0 at the start.",
          "ملاحظة: الأمر ADC يضيف CF أيضاً، لذلك يمسحه البرنامج أولاً بالأمر CLC. وورقة المختبر تفترض أن CF = 0 في البداية.",
          "f:CF",
        ),
        S(
          "Step 1: press RESET, EB, 600, NEXT. Type ⟦B8, NEXT, FF, NEXT, FF, NEXT|MOV AX,FFFF⟧.",
          "1) اضغط RESET ثم EB ثم 600 ثم NEXT. اكتب ⟦B8 ثم NEXT ثم FF ثم NEXT ثم FF ثم NEXT|MOV AX,FFFF⟧.",
          "RESET EB 6 0 0 NEXT B 8 NEXT F F NEXT F F NEXT",
        ),
        S(
          "Step 2: type ⟦BB, NEXT, 01, NEXT, 00, NEXT|MOV BX,0001⟧.",
          "2) اكتب ⟦BB ثم NEXT ثم 01 ثم NEXT ثم 00 ثم NEXT|MOV BX,0001⟧.",
          "B B NEXT 0 1 NEXT 0 0 NEXT",
        ),
        S(
          "Step 3: type ⟦F8, NEXT|CLC⟧, then ⟦13, NEXT, C3, NEXT|ADC AX,BX⟧, then ⟦CC, NEXT|INT 3⟧.",
          "3) اكتب ⟦F8 ثم NEXT|CLC⟧ ثم ⟦13 ثم NEXT ثم C3 ثم NEXT|ADC AX,BX⟧ ثم ⟦CC ثم NEXT|INT 3⟧.",
          "F 8 NEXT 1 3 NEXT C 3 NEXT C C NEXT",
        ),
        S(
          "Step 4: press TTY, GO, 600, TTY to run it.",
          "4) اضغط TTY ثم GO ثم 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 5: FFFF + 0001 = 10000, which needs 17 bits. Press ER, then 0: AX = 0000.",
          "5) المجموع FFFF + 0001 = 10000 يحتاج إلى 17 بتاً. اضغط ER ثم 0 فيظهر AX = 0000.",
          "ER 0 r:AX",
        ),
        S(
          "Step 6: press TTY. CF = 1 (the 17th bit), ZF = 1 (AX is zero) and SF = 0.",
          "6) اضغط TTY. صار CF = 1 (البت السابع عشر) وZF = 1 (AX يساوي صفراً) وSF = 0.",
          "TTY f:CF f:ZF f:SF",
        ),
        S(
          "Common mistake: forgetting CLC. If CF is already 1, ADC gives 0001 and ZF stays 0.",
          "خطأ شائع: نسيان CLC. إذا كان CF يساوي 1 مسبقاً يعطي ADC النتيجة 0001 ويبقى ZF يساوي 0.",
          "f:CF f:ZF",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 3: 32-bit SUB and SBB", "مثال 3: طرح 32 بت بـ SUB وSBB"],
      s: [
        S(
          "Goal: compute 0001 0000 - 0000 0001. SUB handles the low words and SBB the high words.",
          "الهدف: حساب 0001 0000 - 0000 0001. يتولى SUB الكلمتين السفليتين ويتولى SBB الكلمتين العلويتين.",
          "r:AX r:CX r:BX r:DX",
        ),
        S(
          "Step 1: press RESET, EB, 600, NEXT. Type ⟦B8, NEXT, 00, NEXT, 00, NEXT|MOV AX,0000⟧ and ⟦BB, NEXT, 01, NEXT, 00, NEXT|MOV BX,0001⟧.",
          "1) اضغط RESET ثم EB ثم 600 ثم NEXT. اكتب ⟦B8 ثم NEXT ثم 00 ثم NEXT ثم 00 ثم NEXT|MOV AX,0000⟧ ثم ⟦BB ثم NEXT ثم 01 ثم NEXT ثم 00 ثم NEXT|MOV BX,0001⟧.",
          "RESET EB 6 0 0 NEXT B 8 NEXT 0 0 NEXT 0 0 NEXT B B NEXT 0 1 NEXT 0 0 NEXT",
        ),
        S(
          "Step 2: type ⟦B9, NEXT, 01, NEXT, 00, NEXT|MOV CX,0001⟧ and ⟦BA, NEXT, 00, NEXT, 00, NEXT|MOV DX,0000⟧.",
          "2) اكتب ⟦B9 ثم NEXT ثم 01 ثم NEXT ثم 00 ثم NEXT|MOV CX,0001⟧ ثم ⟦BA ثم NEXT ثم 00 ثم NEXT ثم 00 ثم NEXT|MOV DX,0000⟧.",
          "B 9 NEXT 0 1 NEXT 0 0 NEXT B A NEXT 0 0 NEXT 0 0 NEXT",
        ),
        S(
          "Step 3: type ⟦2B, NEXT, C1, NEXT|SUB AX,CX⟧, then ⟦1B, NEXT, DA, NEXT|SBB BX,DX⟧, then ⟦CC, NEXT|INT 3⟧.",
          "3) اكتب ⟦2B ثم NEXT ثم C1 ثم NEXT|SUB AX,CX⟧ ثم ⟦1B ثم NEXT ثم DA ثم NEXT|SBB BX,DX⟧ ثم ⟦CC ثم NEXT|INT 3⟧.",
          "2 B NEXT C 1 NEXT 1 B NEXT D A NEXT C C NEXT",
        ),
        S(
          "Step 4: press TTY, GO, 600, TTY to run it.",
          "4) اضغط TTY ثم GO ثم 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 5: 0000 - 0001 = FFFF with a borrow, so CF = 1. Press ER, 0, then TTY: AX = FFFF.",
          "5) الناتج 0000 - 0001 = FFFF مع استلاف فيكون CF = 1. اضغط ER ثم 0 ثم TTY فيظهر AX = FFFF.",
          "ER 0 TTY r:AX f:CF",
        ),
        S(
          "Step 6: SBB then computes 0001 - 0000 - CF = 0000. Press ER, 1, then TTY: BX = 0000.",
          "6) ثم يحسب SBB القيمة 0001 - 0000 - CF = 0000. اضغط ER ثم 1 ثم TTY فيظهر BX = 0000.",
          "ER 1 TTY r:BX",
        ),
        S(
          "Step 7: the 32-bit result is 0000FFFF. Yet FL now shows CF = 0 and ZF = 1.",
          "7) الناتج بـ32 بت هو 0000FFFF. ومع ذلك يعرض FL الآن CF = 0 وZF = 1.",
          "f:CF f:ZF",
        ),
        S(
          "Common mistake: reading ZF = 1 as a zero 32-bit result. FL describes only the last instruction, the SBB on the high words.",
          "خطأ شائع: فهم ZF = 1 على أن الناتج بـ32 بت صفر. يصف FL آخر أمر فقط وهو SBB على الكلمتين العلويتين.",
          "f:ZF",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 4: signed overflow", "مثال 4: Overflow في الأعداد ذات الإشارة"],
      s: [
        S("Goal: add 7F and 01 and watch OF.", "الهدف: جمع 7F وَ01 ومراقبة OF.", "r:AX"),
        S(
          "Step 1: press RESET, EB, 600, NEXT. Type ⟦B0, NEXT, 7F, NEXT|MOV AL,7F⟧, ⟦04, NEXT, 01, NEXT|ADD AL,01⟧ and ⟦CC, NEXT|INT 3⟧.",
          "1) اضغط RESET ثم EB ثم 600 ثم NEXT. اكتب ⟦B0 ثم NEXT ثم 7F ثم NEXT|MOV AL,7F⟧ ثم ⟦04 ثم NEXT ثم 01 ثم NEXT|ADD AL,01⟧ ثم ⟦CC ثم NEXT|INT 3⟧.",
          "RESET EB 6 0 0 NEXT B 0 NEXT 7 F NEXT 0 4 NEXT 0 1 NEXT C C NEXT",
        ),
        S(
          "Step 2: press TTY, GO, 600, TTY to run it.",
          "2) اضغط TTY ثم GO ثم 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 3: AL = 80. As signed numbers, 127 + 1 = 128 does not fit in 8 bits, so OF = 1. The top bit is 1, so SF = 1. As unsigned, 80 fits, so CF = 0.",
          "3) صار AL = 80. كأعداد ذات إشارة، 127 + 1 = 128 لا تتسع في 8 بتات فيكون OF = 1. والبت الأعلى يساوي 1 فيكون SF = 1. وكعدد بلا إشارة تتسع 80 فيكون CF = 0.",
          "f:OF f:SF f:CF r:AX",
        ),
        S(
          "Common mistake: trusting 80 as a signed answer. OF = 1 warns that the sign of the result is wrong.",
          "خطأ شائع: اعتبار 80 جواباً صحيحاً بإشارة. الـflag OF = 1 ينبّه إلى أن إشارة النتيجة خاطئة.",
          "f:OF",
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 1: 8-bit arithmetic", "تمرين 1: حساب 8 بت"],
      s: [
        X(
          "Task: store Num1 = 2A, Num2 = E6 and Num3 = 59 at 0600. RESET, EB, 600, NEXT, then each byte with NEXT.",
          "المهمة: خزّن Num1 = 2A وNum2 = E6 وNum3 = 59 عند 0600. اضغط RESET ثم EB ثم 600 ثم NEXT، ثم كل بايت متبوعاً بـ NEXT.",
          "EB",
          "Hint: 2A, NEXT, E6, NEXT, 59, NEXT.",
          "تلميح: 2A ثم NEXT ثم E6 ثم NEXT ثم 59 ثم NEXT.",
          "M0600=2AE659",
        ),
        X(
          "Now enter the program at 0700 to add the three numbers and save AL at 0500:\nMOV AL,[0600]\nADD AL,[0601]\nADD AL,[0602]\nMOV [0500],AL\nHLT",
          "أدخل الآن البرنامج عند 0700 لجمع الأعداد الثلاثة وحفظ AL عند 0500:\nMOV AL,[0600]\nADD AL,[0601]\nADD AL,[0602]\nMOV [0500],AL\nHLT",
          "EB t:REG",
          "MOV AL,[0600] = 8A 06 00 06. ADD AL,[0601] = 02 06 01 06. ADD AL,[0602] = 02 06 02 06. MOV [0500],AL = 88 06 00 05. HLT = F4, or CC in its place.",
          "MOV AL,[0600] = 8A 06 00 06. وADD AL,[0601] = 02 06 01 06. وADD AL,[0602] = 02 06 02 06. وMOV [0500],AL = 88 06 00 05. وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0700=" + P1,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. The sum is 169, but AL holds only 8 bits.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. المجموع هو 169 لكن AL يحمل 8 بتات فقط.",
          "r:AX f:CF",
          "TTY, GO, 7, 0, 0, TTY. AL = 69.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. فيصبح AL = 69.",
          "AL=69&M0500=69",
        ),
        X(
          "Which flag showed the carry of the first addition, 2A + E6?",
          "أي flag أظهر الحمل في الجمع الأول 2A + E6؟",
          "f:CF",
          "2A + E6 = 110 needs 9 bits. The ninth bit is the carry, and the carry flag is CF.",
          "المجموع 2A + E6 = 110 يحتاج إلى 9 بتات. البت التاسع هو الحمل، ويُسجَّل في الـflag CF.",
          "",
          ["CF", "ZF", "SF"],
        ),
        X(
          "Now compute Num1 - (Num2 + Num3). Enter at 0700:\nMOV AL,[0601]\nADD AL,[0602]\nMOV BL,AL\nMOV AL,[0600]\nSUB AL,BL\nMOV [0500],AL\nHLT",
          "احسب الآن Num1 - (Num2 + Num3). أدخل عند 0700:\nMOV AL,[0601]\nADD AL,[0602]\nMOV BL,AL\nMOV AL,[0600]\nSUB AL,BL\nMOV [0500],AL\nHLT",
          "EB t:REG",
          "MOV AL,[0601] = 8A 06 01 06. ADD AL,[0602] = 02 06 02 06. MOV BL,AL = 8A D8. MOV AL,[0600] = 8A 06 00 06. SUB AL,BL = 28 D8. MOV [0500],AL = 88 06 00 05. HLT = F4, or CC in its place.",
          "MOV AL,[0601] = 8A 06 01 06. وADD AL,[0602] = 02 06 02 06. وMOV BL,AL = 8A D8. وMOV AL,[0600] = 8A 06 00 06. وSUB AL,BL = 28 D8. وMOV [0500],AL = 88 06 00 05. وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0700=" + P1b,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. E6 + 59 = 3F in 8 bits, then 2A - 3F = EB.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. المجموع E6 + 59 = 3F بثمانية بتات ثم 2A - 3F = EB.",
          "r:AX r:BX f:CF f:SF",
          "TTY, GO, 7, 0, 0, TTY. AL = EB and BL = 3F.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. فيصبح AL = EB وBL = 3F.",
          "AL=EB&BL=3F&M0500=EB&CF=1&SF=1",
        ),
        X(
          "Open FL: press ER, then D. CF and SF are lit in the Registers panel.",
          "افتح FL: اضغط ER ثم D. يضيء CF وSF في لوحة المسجلات.",
          "ER D f:CF f:SF",
          "ER, then D (the key labelled FL).",
          "ER ثم D (المفتاح المكتوب عليه FL).",
          "V=D",
        ),
        X(
          "What does SF = 1 tell you about the result EB?",
          "ماذا يخبرك SF = 1 عن النتيجة EB؟",
          "f:SF",
          "EB = 1110 1011. The top bit is 1, so as a signed number the result is negative.",
          "EB = 1110 1011. البت الأعلى يساوي 1 فهي سالبة كعدد ذي إشارة.",
          "",
          ["The result is negative as a signed number", "The result is zero", "The addition overflowed"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 2: 32-bit arithmetic", "تمرين 2: حساب 32 بت"],
      s: [
        X(
          "Task: store three 32-bit numbers from 0600, low byte first. Num1 = 44552233, Num2 = 1122E366, Num3 = 33445566.",
          "المهمة: خزّن ثلاثة أعداد بـ32 بت ابتداءً من 0600 بالبايت الأدنى أولاً. Num1 = 44552233 وNum2 = 1122E366 وNum3 = 33445566.",
          "EB",
          "Num1 = 33 22 55 44, Num2 = 66 E3 22 11, Num3 = 66 55 44 33, all in one run after 0600.",
          "Num1 = 33 22 55 44 وNum2 = 66 E3 22 11 وNum3 = 66 55 44 33، كلها متتابعة بعد 0600.",
          "M0600=3322554466E3221166554433",
        ),
        X(
          "Enter the first half of the program at 0700:\nMOV AX,[0600]\nADD AX,[0604]\nMOV BX,[0602]\nADC BX,[0606]",
          "أدخل النصف الأول من البرنامج عند 0700:\nMOV AX,[0600]\nADD AX,[0604]\nMOV BX,[0602]\nADC BX,[0606]",
          "EB t:REG",
          "MOV AX,[0600] = 8B 06 00 06. ADD AX,[0604] = 03 06 04 06. MOV BX,[0602] = 8B 1E 02 06. ADC BX,[0606] = 13 1E 06 06.",
          "MOV AX,[0600] = 8B 06 00 06. وADD AX,[0604] = 03 06 04 06. وMOV BX,[0602] = 8B 1E 02 06. وADC BX,[0606] = 13 1E 06 06.",
          "P0700=" + P2a,
        ),
        X(
          "Keep typing the second half right after it (the address is already 0710):\nSUB AX,[0608]\nSBB BX,[060A]\nMOV [0500],AX\nMOV [0502],BX\nHLT",
          "تابع كتابة النصف الثاني مباشرة بعده (العنوان صار 0710 تلقائياً):\nSUB AX,[0608]\nSBB BX,[060A]\nMOV [0500],AX\nMOV [0502],BX\nHLT",
          "EB t:REG",
          "SUB AX,[0608] = 2B 06 08 06. SBB BX,[060A] = 1B 1E 0A 06. MOV [0500],AX = 89 06 00 05. MOV [0502],BX = 89 1E 02 05. HLT = F4, or CC in its place.",
          "SUB AX,[0608] = 2B 06 08 06. وSBB BX,[060A] = 1B 1E 0A 06. وMOV [0500],AX = 89 06 00 05. وMOV [0502],BX = 89 1E 02 05. وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0700=" + P2a + P2b,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. The result 2233B033 is stored at 0500-0503, low byte first.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. تُخزَّن النتيجة 2233B033 عند 0500-0503 بالبايت الأدنى أولاً.",
          "r:AX r:BX",
          "Add gives 55780599, then subtracting 33445566 gives 2233B033. AX = B033, BX = 2233.",
          "الجمع يعطي 55780599 ثم طرح 33445566 يعطي 2233B033. فيكون AX = B033 وBX = 2233.",
          "AX=B033&BX=2233&M0500=33B03322",
        ),
        X(
          "Which flag carried the borrow from SUB (low words) into SBB (high words)?",
          "أي flag نقل الاستلاف من SUB (الكلمتين السفليتين) إلى SBB (الكلمتين العلويتين)؟",
          "f:CF",
          "0599 - 5566 is negative, so the low words borrow. The borrow is kept in CF.",
          "الطرح 0599 - 5566 سالب، فتستلف الكلمتان السفليتان. ويُحفظ الاستلاف في CF.",
          "",
          ["CF", "AF", "PF"],
        ),
        X(
          "Open FL: press ER, then D. The MOV instructions do not change flags, so you see the SBB result.",
          "افتح FL: اضغط ER ثم D. أوامر MOV لا تغيّر الـflags، فترى نتيجة SBB.",
          "ER D",
          "ER, then D (the key labelled FL).",
          "ER ثم D (المفتاح المكتوب عليه FL).",
          "V=D",
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 3: memory plus register", "تمرين 3: الذاكرة مع مسجل"],
      s: [
        X(
          "Task: store the word 000F at 0700-0701, low byte first: RESET, EB, 700, NEXT, 0F, NEXT, 00, NEXT.",
          "المهمة: خزّن الكلمة 000F عند 0700-0701 بالبايت الأدنى أولاً: RESET ثم EB ثم 700 ثم NEXT ثم 0F ثم NEXT ثم 00 ثم NEXT.",
          "EB",
          "0F at 0700 and 00 at 0701.",
          "القيمة 0F عند 0700 والقيمة 00 عند 0701.",
          "M0700=0F00",
        ),
        X(
          "Put 00F1 in BX: press ER, then 1 (BX), type 00F1, then NEXT and TTY.",
          "ضع 00F1 في BX: اضغط ER ثم 1 (BX) واكتب 00F1 ثم NEXT ثم TTY.",
          "ER 1 r:BX",
          "ER, 1, 0, 0, F, 1, NEXT, TTY.",
          "ER ثم 1 ثم 0 ثم 0 ثم F ثم 1 ثم NEXT ثم TTY.",
          "BX=00F1",
        ),
        X(
          "Enter the program at 0800:\nADD BX,[0700]\nHLT",
          "أدخل البرنامج عند 0800:\nADD BX,[0700]\nHLT",
          "EB t:REG",
          "ADD BX,[0700] = 03 1E 00 07. D=1, W=1, MOD=00, REG=BX (011), R/M=110 (direct address). HLT = F4, or CC in its place.",
          "ADD BX,[0700] = 03 1E 00 07. فيكون D=1 وW=1 وMOD=00 وREG=BX (011) وR/M=110 (عنوان مباشر). وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0800=031E0007CC",
        ),
        X(
          "Run it: TTY, GO, 800, TTY. Then press ER, 1 to see the result in BX.",
          "شغّله: TTY ثم GO ثم 800 ثم TTY. ثم اضغط ER ثم 1 لترى النتيجة في BX.",
          "TTY GO 8 0 0 TTY ER 1 r:BX f:AF",
          "0F + F1 = 0100, so BX = 0100.",
          "المجموع 0F + F1 = 0100 فيصبح BX = 0100.",
          "BX=0100&AF=1&CF=0&V=1",
        ),
        X(
          "Which flag is set because the low four bits carried into bit 4?",
          "أي flag ارتفع لأن الأربعة بتات السفلى حملت إلى البت 4؟",
          "f:AF",
          "F + 1 = 10 in the low nibble, so a carry crosses from bit 3 (the fourth bit) to bit 4 (the fifth bit), since bits are numbered from 0. That is the auxiliary carry, AF.",
          "المجموع F + 1 = 10 في النصف السفلي، فيعبر حمل من البت 3 (الرابع) إلى البت 4 (الخامس)، لأن ترقيم البتات يبدأ من 0. وهذا هو الـflag AF (Auxiliary carry).",
          "",
          ["AF", "CF", "ZF"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 4: subtraction", "تمرين 4: الطرح"],
      s: [
        X(
          "Task: store 0F at 0600: RESET, EB, 600, NEXT, 0F, NEXT.",
          "المهمة: خزّن 0F عند 0600: RESET ثم EB ثم 600 ثم NEXT ثم 0F ثم NEXT.",
          "EB",
          "0F at address 0600.",
          "القيمة 0F عند العنوان 0600.",
          "M0600=0F",
        ),
        X(
          "Enter the program at 0700 to subtract 61 from it:\nMOV AL,[0600]\nSUB AL,61\nHLT",
          "أدخل البرنامج عند 0700 لطرح 61 منها:\nMOV AL,[0600]\nSUB AL,61\nHLT",
          "EB t:REG",
          "MOV AL,[0600] = 8A 06 00 06. SUB AL,61 = 2C 61. HLT = F4, or CC in its place.",
          "MOV AL,[0600] = 8A 06 00 06. وSUB AL,61 = 2C 61. وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0700=8A0600062C61CC",
        ),
        X(
          "Run it: TTY, GO, 700, TTY. 0F - 61 is negative, so AL = AE.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. الناتج 0F - 61 سالب فيصبح AL = AE.",
          "r:AX f:CF f:SF",
          "TTY, GO, 7, 0, 0, TTY.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY.",
          "AL=AE&CF=1&SF=1&ZF=0&OF=0",
        ),
        X(
          "Which flag shows that 0F was smaller than 61 (a borrow)?",
          "أي flag يدل على أن 0F أصغر من 61 (استلاف)؟",
          "f:CF",
          "A subtraction that needs a borrow sets the carry flag, CF.",
          "الطرح الذي يحتاج إلى استلاف يرفع الـflag CF.",
          "",
          ["CF", "ZF", "OF"],
        ),
        X(
          "Open FL: press ER, then D. Which flags are lit? CF and SF.",
          "افتح FL: اضغط ER ثم D. أي flags مضاءة؟ CF وSF.",
          "ER D f:CF f:SF",
          "ER, then D (the key labelled FL).",
          "ER ثم D (المفتاح المكتوب عليه FL).",
          "V=D",
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 5: signed arithmetic", "تمرين 5: حساب بإشارة"],
      s: [
        X(
          "Task: add the signed numbers E46F and 811A. Enter at 0600:\nMOV AX,E46F\nADD AX,811A\nHLT",
          "المهمة: اجمع العددين ذوي الإشارة E46F وَ811A. أدخل عند 0600:\nMOV AX,E46F\nADD AX,811A\nHLT",
          "EB",
          "MOV AX,E46F = B8 6F E4. ADD AX,811A = 05 1A 81. HLT = F4, or CC in its place.",
          "MOV AX,E46F = B8 6F E4. وADD AX,811A = 05 1A 81. وHLT = F4، ويمكن كتابة CC بدلاً منه.",
          "P0600=B86FE4051A81CC",
        ),
        X(
          "Run it: TTY, GO, 600, TTY. AX = 6589.",
          "شغّله: TTY ثم GO ثم 600 ثم TTY. فيصبح AX = 6589.",
          "r:AX f:OF f:CF",
          "TTY, GO, 6, 0, 0, TTY.",
          "TTY ثم GO ثم 6 ثم 0 ثم 0 ثم TTY.",
          "AX=6589&OF=1&CF=1&SF=0",
        ),
        X(
          "Open FL: press ER, then D. OF and CF are lit.",
          "افتح FL: اضغط ER ثم D. يضيء OF وCF.",
          "ER D f:OF f:CF",
          "ER, then D (the key labelled FL).",
          "ER ثم D (المفتاح المكتوب عليه FL).",
          "V=D",
        ),
        X(
          "E46F and 811A are both negative as signed numbers, yet the sum 6589 is positive. Which flag reports this?",
          "العددان E46F وَ811A سالبان كعددين ذوي إشارة لكن المجموع 6589 موجب. أي flag يبلّغ عن ذلك؟",
          "f:OF",
          "Two negative numbers gave a positive result, so the signed result is wrong. That is the overflow flag, OF.",
          "عددان سالبان أعطيا نتيجة موجبة، فالنتيجة ذات الإشارة خاطئة. وهذا هو الـflag OF (Overflow).",
          "",
          ["OF", "ZF", "PF"],
        ),
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        ["ADD ignores CF, but ADC adds it.", "الأمر ADD يتجاهل CF لكن الأمر ADC يضيفه.", true],
        [
          "In 8 bits, what does FF + 01 give?",
          "في 8 بتات، ماذا يعطي المجموع FF + 01؟",
          null,
          "FF + 01 = 100 needs 9 bits. AL keeps 00, the ninth bit goes to CF, and the zero result sets ZF.",
          "المجموع FF + 01 = 100 يحتاج 9 بتات. يبقى AL = 00 ويذهب البت التاسع إلى CF، والناتج صفر فيرتفع ZF.",
          ["AL = 00, CF = 1, ZF = 1", "AL = 00, CF = 0, ZF = 1", "AL = FF, CF = 1, ZF = 0"],
        ],
        [
          "Write ADD AX,CX as machine code at address 0B00.",
          "اكتب الأمر ADD AX,CX ككود آلي عند العنوان 0B00.",
          null,
          "ADD with D=1, W=1 is 03. MOD=11, REG=000 (AX), R/M=001 (CX): 11 000 001 = C1. Code: 03 C1.",
          "الأمر ADD مع D=1 وW=1 هو 03. وMOD=11 وREG=000 (AX) وR/M=001 (CX): 11 000 001 = C1. الكود: 03 C1.",
          "P0B00=03C1",
          null,
          "t:ALG",
        ],
        [
          "7F + 01 = 80 sets CF, because the result is 80.",
          "المجموع 7F + 01 = 80 يرفع CF لأن الناتج 80.",
          false,
          "80 fits in 8 bits unsigned, so CF = 0. As signed numbers it sets OF = 1 and SF = 1.",
          "القيمة 80 تتسع في 8 بتات بلا إشارة فيكون CF = 0. وكأعداد ذات إشارة يرتفع OF = 1 وSF = 1.",
        ],
        [
          "Which code is SUB AX,BX?",
          "أي كود هو SUB AX,BX؟",
          null,
          "SUB with D=1, W=1 is 2B. REG=AX (000), R/M=BX (011): 11 000 011 = C3. 2B D8 is the reverse, SUB BX,AX.",
          "الأمر SUB مع D=1 وW=1 هو 2B. وREG=AX (000) وR/M=BX (011): 11 000 011 = C3. أما 2B D8 فهو العكس SUB BX,AX.",
          ["2B C3", "2B D8", "2B C1"],
          null,
          "t:ALG",
        ],
        [
          "Write at 0A00 and run: MOV AL,7F, ADD AL,01, HLT. AL must become 80 with OF = 1.",
          "اكتب عند 0A00 وشغّل: MOV AL,7F ثم ADD AL,01 ثم HLT. يجب أن يصبح AL = 80 مع OF = 1.",
          null,
          "B0 7F, 04 01, CC. Then TTY, GO, A00, TTY.",
          "B0 7F ثم 04 01 ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
          "AL=80&P0A00=B07F0401CC&OF=1&SF=1&CF=0",
          null,
          "t:REG",
        ],
        [
          "Which instruction subtracts the high words of a 32-bit number?",
          "أي أمر يطرح الكلمتين العلويتين من عدد بـ32 بت؟",
          null,
          "SBB also subtracts the borrow (CF) left by the low words. SUB ignores it.",
          "الأمر SBB يطرح أيضاً الاستلاف (CF) القادم من الكلمتين السفليتين، أما SUB فيتجاهله.",
          ["SBB", "SUB", "ADC"],
        ],
        ["SBB BX,SI computes BX = BX - SI - CF.", "الأمر SBB BX,SI يحسب BX = BX - SI - CF.", true],
        [
          "Write at 0A00 and run: MOV AL,25, MOV BL,1C, ADD AL,BL, HLT. AL must become 41.",
          "اكتب عند 0A00 وشغّل: MOV AL,25 ثم MOV BL,1C ثم ADD AL,BL ثم HLT. يجب أن يصبح AL = 41.",
          null,
          "B0 25, B3 1C, 02 C3, CC. 02 is ADD with D=1, W=0, and C3 = 11 000 011 (AL, BL). Then TTY, GO, A00, TTY.",
          "B0 25 ثم B3 1C ثم 02 C3 ثم CC. الأوبكود 02 هو ADD مع D=1 وW=0، وC3 = 11 000 011 (AL وBL). بعدها TTY ثم GO ثم A00 ثم TTY.",
          "AL=41&BL=1C&P0A00=B025B31C02C3CC",
          null,
          "t:ALG",
        ],
      ],
    },
  ];
  /* Arabic: every Latin/number run gets directional isolates; assembly mnemonics in the final test become code chips */
  const I =
      /(?:MOV|ADD|ADC|SUB|SBB|CLC)(?: [A-Z]{2}| \[[0-9A-F]{2,4}\])(?:,(?:[A-Z]{2}|\[[0-9A-F]{2,4}\]|[0-9A-F]{2,4}))?/g,
    c = (x) => (typeof x === "string" ? x.replace(I, "\u0002$&\u0003") : x);
  L.forEach((m) => {
    m.t[1] = w(m.t[1]);
    (m.s || []).forEach((t) => {
      t[1] = w(t[1]);
      if (m.k === "x" && t[4]) t[4] = w(t[4]);
    });
    (m.q || []).forEach((q) => {
      q[1] = w(q[1]);
      if (q[4]) q[4] = w(q[4]);
      [0, 1, 3, 4].forEach((i) => {
        q[i] = c(q[i]);
      });
    });
  });
  LV[4] = L;
  /* keys the learner must press in the concept / example steps (item index . step index) */
  Object.assign(SQ, {
    "4.3.0": "RESET ER",
    "4.3.1": "D",
    "4.3.3": "TTY",
    "4.8.1": "RESET EB 6 0 0 NEXT",
    "4.8.2": "B 0 NEXT 2 A NEXT 0 4 NEXT E 6 NEXT",
    "4.8.3": "C C NEXT",
    "4.8.4": "TTY GO 6 0 0 TTY",
    "4.8.5": "ER 0",
    "4.8.6": "TTY",
    "4.8.7": "RESET EB 6 0 4 NEXT 0 4 NEXT 5 9 NEXT C C NEXT",
    "4.8.8": "TTY GO 6 0 0 TTY",
    "4.9.2": "RESET EB 6 0 0 NEXT B 8 NEXT F F NEXT F F NEXT",
    "4.9.3": "B B NEXT 0 1 NEXT 0 0 NEXT",
    "4.9.4": "F 8 NEXT 1 3 NEXT C 3 NEXT C C NEXT",
    "4.9.5": "TTY GO 6 0 0 TTY",
    "4.9.6": "ER 0",
    "4.9.7": "TTY",
    "4.10.1": "RESET EB 6 0 0 NEXT B 8 NEXT 0 0 NEXT 0 0 NEXT B B NEXT 0 1 NEXT 0 0 NEXT",
    "4.10.2": "B 9 NEXT 0 1 NEXT 0 0 NEXT B A NEXT 0 0 NEXT 0 0 NEXT",
    "4.10.3": "2 B NEXT C 1 NEXT 1 B NEXT D A NEXT C C NEXT",
    "4.10.4": "TTY GO 6 0 0 TTY",
    "4.10.5": "ER 0 TTY",
    "4.10.6": "ER 1 TTY",
    "4.11.1": "RESET EB 6 0 0 NEXT B 0 NEXT 7 F NEXT 0 4 NEXT 0 1 NEXT C C NEXT",
    "4.11.2": "TTY GO 6 0 0 TTY",
  });
  /* exercise hints: after the per-instruction bytes, add the whole machine code as ONE continuous run to type (same as level 3) */
  L.forEach((m) => {
    if (m.k !== "x") return;
    m.s.forEach((t) => {
      const h = t[3];
      if (!h || /So type/.test(h)) return;
      const b = [];
      h.replace(
        /(?:^|\. )(?:MOV|ADD|ADC|SUB|SBB|CMP|INC|DEC|NEG|NOT|AND|OR|XOR|CLC|STC|CMC|CLD|STD|CLI|STI|NOP|HLT|PUSH|POP)(?: [^=.]*?)? = ((?:[0-9A-F]{2})(?: [0-9A-F]{2})*)(?=\.)/g,
        (_, x) => {
          b.push(x);
        },
      );
      if (!b.length) return;
      if (/HLT = F4/.test(h)) b.push("CC");
      const r = b.join(" ");
      t[3] = h.replace(/\s*$/, "") + " So type " + r + ".";
      if (t[4])
        t[4] =
          t[4].replace(/\s*$/, "") + " \u0625\u0630\u0646 \u0627\u0643\u062A\u0628 \u2066" + r + "\u2069.";
    });
  });
  /* flags layer: explanation steps (concept/example, no keys to press) that talk about flags get the o:fl tag */
  L.forEach((m, i) => {
    if (m.k !== "c" && m.k !== "e") return;
    m.s.forEach((t, j) => {
      if (SQ["4." + i + "." + j]) return;
      if (/(^| )(f:[A-Z]{2}|r:FL)( |$)/.test(t[2])) t[2] = (t[2] + " o:fl").trim();
    });
  });
})();
/* ===== Level 5 (Experiment 5): MUL, IMUL, DIV, IDIV, INC and DEC ===== */
(function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ']*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x === "string" ? x.replace(R, "\u2066$&\u2069") : x);
  const S = (e, a, t) => [e, a, t || ""];
  const X = (e, a, t, he, ha, sp, mc) => (mc ? [e, a, t, he, ha, "", mc] : [e, a, t, he, ha, sp || ""]);
  const hex = (...p) => p.join("");
  const sp = (s) => s.match(/../g).join(" ");
  const kk = (b) => b.map((x) => x.split("").join(" ") + " NEXT").join(" ");
  const ge = (b, a) => "\u27E6" + b.join(", NEXT, ") + ", NEXT|" + a + "\u27E7";
  const ga = (b, a) =>
    "\u27E6" + b.join(" \u062B\u0645 NEXT \u062B\u0645 ") + " \u062B\u0645 NEXT|" + a + "\u27E7";
  /* machine code used by the exercises and examples */
  const E1 = hex("8B060005", "8B160205", "F73E0006", "89060406", "89160606", "CC");
  const E2 = hex("8B060008", "8B160208", "F7364006", "89060405", "89160605", "CC");
  const E3 = hex("8BC3", "F72E0004", "89060006", "89160206", "CC");
  const L = [
    {
      k: "c",
      t: ["MUL and IMUL", "الأمران MUL وIMUL"],
      s: [
        S(
          "Objective: continue the arithmetic operations with multiplication and division: MUL, IMUL, DIV, IDIV, INC and DEC.",
          "الهدف: متابعة العمليات الحسابية بالضرب والقسمة: MUL وIMUL وDIV وIDIV وINC وDEC.",
        ),
        S(
          "MUL and IMUL multiply the accumulator (AL or AX) by the operand. The operand can be a register or a memory location.",
          "الأمران MUL وIMUL يضربان المجمّع (AL أو AX) في المعامل، والمعامل قد يكون مسجلاً أو موقعاً في الذاكرة.",
          "r:AX",
        ),
        S(
          "8-bit multiplication: AL × r/m8. The result goes to AX.",
          "الضرب بـ8 بت: AL × r/m8، وتُخزَّن النتيجة في AX.",
          "r:AX t:MUL g:mul:MUL8:1 g:mul:MUL8:2",
        ),
        S(
          "16-bit multiplication: AX × r/m16. The 32-bit result goes to DX:AX, and DX holds the high half.",
          "الضرب بـ16 بت: AX × r/m16، وتُخزَّن النتيجة بـ32 بت في DX:AX، ويحمل DX النصف الأعلى.",
          "r:AX r:DX t:MUL g:mul:MUL16:1 g:mul:MUL16:2",
        ),
        S(
          "The accumulator is implied: you write only the other operand. MUL BL means AX = AL × BL.",
          "المجمّع مفهوم ضمناً: نكتب المعامل الآخر فقط. فالأمر MUL BL يعني AX = AL × BL.",
          "r:AX r:BX t:MUL",
        ),
        S(
          "MUL reads the numbers as unsigned. IMUL reads them as signed.",
          "الأمر MUL يقرأ الأعداد بلا إشارة، والأمر IMUL يقرأها بإشارة.",
          "t:MUL",
        ),
        S(
          "Common mistake: reading only AL after an 8-bit MUL. The product of two bytes can need 16 bits, so read all of AX.",
          "خطأ شائع: قراءة AL فقط بعد MUL بـ8 بت. حاصل ضرب بايتين قد يحتاج إلى 16 بتاً، فاقرأ AX كاملاً.",
          "r:AX",
        ),
      ],
    },
    {
      k: "c",
      t: ["DIV and IDIV", "الأمران DIV وIDIV"],
      s: [
        S(
          "DIV and IDIV divide the content of the accumulator by the operand. DIV is unsigned and IDIV is signed.",
          "الأمران DIV وIDIV يقسمان محتوى المجمّع على المعامل. DIV بلا إشارة وIDIV بإشارة.",
          "t:DIV",
        ),
        S(
          "8-bit division: AX ÷ r/m8. The quotient goes to AL and the remainder to AH.",
          "القسمة بـ8 بت: AX ÷ r/m8، ويذهب ناتج القسمة إلى AL والباقي إلى AH.",
          "r:AX t:DIV g:div:DIV8:3 g:div:DIV8:4",
        ),
        S(
          "16-bit division: DX:AX ÷ r/m16. The quotient goes to AX and the remainder to DX.",
          "القسمة بـ16 بت: DX:AX ÷ r/m16، ويذهب ناتج القسمة إلى AX والباقي إلى DX.",
          "r:AX r:DX t:DIV g:div:DIV16:3 g:div:DIV16:4",
        ),
        S(
          "The dividend is twice as wide as the divisor: 16 bits by 8 bits, or 32 bits by 16 bits.",
          "المقسوم أعرض من المقسوم عليه بمرتين: 16 بتاً على 8 بتات، أو 32 بتاً على 16 بتاً.",
          "t:DIV",
        ),
        S(
          "Load the dividend first. For a small 16-bit division put 0 in DX, because DX holds the high half of the number.",
          "حمّل المقسوم أولاً. وفي قسمة 16 بت لعدد صغير ضع 0 في DX لأنه يحمل النصف الأعلى من العدد.",
          "r:DX",
        ),
        S(
          "If the divisor is zero, or the quotient does not fit in AL (or AX), the 8086 raises a divide error and the program stops.",
          "إذا كان المقسوم عليه صفراً، أو لم يتسع ناتج القسمة في AL (أو AX)، يحدث خطأ قسمة ويتوقف البرنامج.",
        ),
        S(
          "Common mistake: swapping the results. The quotient is in AL (or AX) and the remainder is in AH (or DX).",
          "خطأ شائع: عكس النتيجتين. ناتج القسمة في AL (أو AX) والباقي في AH (أو DX).",
          "r:AX r:DX",
        ),
      ],
    },
    {
      k: "c",
      t: ["Signed and unsigned", "الأعداد ذات الإشارة وبلا إشارة"],
      s: [
        S(
          "MUL and DIV read their numbers as unsigned. IMUL and IDIV read them as signed, in two's complement.",
          "الأمران MUL وDIV يقرآن أعدادهما بلا إشارة، والأمران IMUL وIDIV يقرآنها بإشارة بنظام Two's complement.",
        ),
        S(
          "A negative number is stored in two's complement. In 16 bits, -37 is FFDB and -29 is FFE3.",
          "العدد السالب يُخزَّن بنظام Two's complement. بـ16 بت يكون -37 هو FFDB ويكون -29 هو FFE3.",
          "t:REG",
        ),
        S(
          "Multiplying FFDB by 0055 with MUL gives a huge positive number. With IMUL it gives -3145, which is FFFFF3B7 in DX:AX.",
          "ضرب FFDB في 0055 بالأمر MUL يعطي عدداً موجباً ضخماً. وبالأمر IMUL يعطي -3145 وهو FFFFF3B7 في DX:AX.",
          "r:AX r:DX",
        ),
        S(
          "IDIV: the remainder takes the sign of the dividend. 658 ÷ -29 gives quotient -22 and remainder 20.",
          "في IDIV يأخذ الباقي إشارة المقسوم. فالقسمة 658 ÷ -29 تعطي ناتج قسمة -22 وباقياً 20.",
          "r:AX r:DX",
        ),
        S(
          "The display shows negative results in two's complement: -22 appears as FFEA.",
          "تعرض الشاشة النتائج السالبة بنظام Two's complement: فالعدد -22 يظهر FFEA.",
          "r:AX",
        ),
        S(
          "Common mistake: using MUL or DIV with negative numbers. Use IMUL and IDIV.",
          "خطأ شائع: استعمال MUL أو DIV مع الأعداد السالبة. نستعمل IMUL وIDIV.",
        ),
      ],
    },
    {
      k: "c",
      t: ["Flags after MUL and DIV", "flags بعد MUL وDIV"],
      s: [
        S(
          "Multiplication and division change the flags, but not in the same way.",
          "الضرب والقسمة يغيّران الـflags لكن ليس بالطريقة نفسها.",
          "f:CF f:OF",
        ),
        S(
          "MUL and IMUL set CF and OF to 1 when the upper half of the result is needed: AH for 8-bit, DX for 16-bit. Otherwise both are 0.",
          "الأمران MUL وIMUL يجعلان CF وOF يساويان 1 عندما يلزم النصف الأعلى من النتيجة: AH في 8 بت وDX في 16 بت. وإلا فهما 0.",
          "f:CF f:OF",
        ),
        S(
          "For MUL the upper half is needed when it is not zero. For IMUL it is needed when it is more than the sign extension of the lower half.",
          "في MUL يلزم النصف الأعلى عندما لا يكون صفراً. وفي IMUL يلزم عندما يزيد على امتداد الإشارة للنصف الأدنى.",
          "f:CF f:OF",
        ),
        S(
          "SF, ZF, AF and PF are undefined after MUL and IMUL, and every flag is undefined after DIV and IDIV. Do not rely on them.",
          "الـflags وهي SF وZF وAF وPF غير معرّفة بعد MUL وIMUL، وكل الـflags غير معرّفة بعد DIV وIDIV. لا تعتمد عليها.",
          "f:SF f:ZF f:AF f:PF",
        ),
        S(
          "Example: 50 × 05 = 0190. AH = 01 is not zero, so CF = 1 and OF = 1.",
          "مثال: 50 × 05 = 0190. القيمة AH = 01 ليست صفراً، فيكون CF = 1 وOF = 1.",
          "f:CF f:OF r:AX",
        ),
        S(
          "Common mistake: testing ZF after a multiplication to find a zero product. Look at the result registers instead.",
          "خطأ شائع: فحص ZF بعد الضرب لمعرفة هل الناتج صفر. افحص مسجلات النتيجة بدلاً من ذلك.",
          "f:ZF",
        ),
      ],
    },
    {
      k: "c",
      t: ["INC and DEC", "الأمران INC وDEC"],
      s: [
        S(
          "INC adds 1 to its operand and DEC subtracts 1. INC BX means BX = BX + 1.",
          "الأمر INC يضيف 1 إلى معامله والأمر DEC يطرح 1. فالأمر INC BX يعني BX = BX + 1.",
          "r:BX",
        ),
        S(
          "The operand can be an 8-bit or 16-bit register, or a memory location.",
          "المعامل قد يكون مسجلاً بـ8 بت أو 16 بت، أو موقعاً في الذاكرة.",
        ),
        S(
          "They change AF, OF, PF, SF and ZF, but they never change CF.",
          "يغيّران AF وOF وPF وSF وZF لكنهما لا يغيّران CF أبداً.",
          "f:AF f:OF f:PF f:SF f:ZF",
        ),
        S(
          "Short forms for 16-bit registers: INC = 40 plus the register code, DEC = 48 plus the register code. INC BX is 43.",
          "الصيغ المختصرة للمسجلات 16 بت: INC هو 40 مضافاً إليه رمز المسجل وDEC هو 48 مضافاً إليه رمز المسجل. فالأمر INC BX كوده 43.",
          "t:REG",
        ),
        S(
          "Use them as counters in loops and to move through memory addresses.",
          "نستعملهما كعدّادات في الحلقات وللتنقل بين عناوين الذاكرة.",
        ),
        S(
          "Common mistake: expecting INC to set CF when FFFF becomes 0000. CF stays as it was. ZF = 1 shows the wrap.",
          "خطأ شائع: توقّع أن يرفع INC قيمة CF عندما يصبح FFFF هو 0000. يبقى CF كما كان، ويدل ZF = 1 على الالتفاف.",
          "f:CF f:ZF",
        ),
      ],
    },
    {
      k: "c",
      t: ["Machine code of MUL and DIV", "الكود الآلي للأمرين MUL وDIV"],
      s: [
        S(
          "MUL, IMUL, DIV and IDIV share one opcode group: F6 for 8-bit operands and F7 for 16-bit operands.",
          "الأوامر MUL وIMUL وDIV وIDIV تشترك في مجموعة أوبكود واحدة: F6 للمعاملات 8 بت وF7 للمعاملات 16 بت.",
          "t:GRP",
        ),
        S(
          "The next byte is MOD-REG-R/M, but here REG is not a register. It selects the instruction.",
          "البايت التالي هو MOD-REG-R/M لكن REG هنا ليس مسجلاً بل يختار الأمر.",
          "t:GRP g:grp:*:1",
        ),
        S(
          "REG = 100 is MUL, 101 is IMUL, 110 is DIV and 111 is IDIV.",
          "القيمة REG = 100 هي MUL، و101 هي IMUL، و110 هي DIV، و111 هي IDIV.",
          "t:GRP g:grp:*:1",
        ),
        S(
          "Example: MUL BL is F6 E3. MOD=11, REG=100 (MUL), R/M=011 (BL): 11 100 011 = E3.",
          "مثال: الأمر MUL BL كوده F6 E3. فيكون MOD=11 وREG=100 (MUL) وR/M=011 (BL) أي 11 100 011 = E3.",
          "t:GRP g:grp:100:1",
        ),
        S(
          "Example: DIV CL is F6 F1. MOD=11, REG=110 (DIV), R/M=001 (CL): 11 110 001 = F1.",
          "مثال: الأمر DIV CL كوده F6 F1. فيكون MOD=11 وREG=110 (DIV) وR/M=001 (CL) أي 11 110 001 = F1.",
          "t:GRP g:grp:110:1",
        ),
        S(
          "A memory operand has no size, so write BYTE PTR or WORD PTR. MUL BYTE PTR [0700] is F6 26 00 07: MOD=00, REG=100, R/M=110 (direct address), then 0700 low byte first.",
          "المعامل في الذاكرة بلا حجم، لذلك نكتب BYTE PTR أو WORD PTR. الأمر MUL BYTE PTR [0700] كوده F6 26 00 07: فيكون MOD=00 وREG=100 وR/M=110 (عنوان مباشر) ثم 0700 بالبايت الأدنى أولاً.",
          "t:GRP g:grp:100:1",
        ),
        S(
          "IDIV WORD PTR [0600] is F7 3E 00 06: MOD=00, REG=111 (IDIV), R/M=110: 00 111 110 = 3E.",
          "الأمر IDIV WORD PTR [0600] كوده F7 3E 00 06: فيكون MOD=00 وREG=111 (IDIV) وR/M=110 أي 00 111 110 = 3E.",
          "t:GRP g:grp:111:1",
        ),
        S(
          "Common mistake: writing MUL AL,BL. These instructions have one operand only. The accumulator is implied.",
          "خطأ شائع: كتابة MUL AL,BL. هذه الأوامر لها معامل واحد فقط، والمجمّع مفهوم ضمناً.",
          "t:GRP",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 1: multiply two memory bytes", "مثال 1: ضرب بايتين من الذاكرة"],
      s: [
        S(
          "Question: Write a program to multiply the content of memory location 600h with the content of 700h. Data: 50 at 600 and 05 at 700.",
          "السؤال: اكتب برنامجاً لضرب محتوى موقع الذاكرة 600h في محتوى الموقع 700h. البيانات: القيمة 50 عند 600 والقيمة 05 عند 700.",
          "r:AX",
        ),
        S(
          "Goal: put the bytes in memory, run MOV AL,[0600] and MUL BYTE PTR [0700], then read AX and the flags.",
          "الهدف: وضع البايتين في الذاكرة ثم تنفيذ MOV AL,[0600] وMUL BYTE PTR [0700] ثم قراءة AX والـflags.",
          "t:MUL g:mul:MUL8:2",
        ),
        S(
          "Step 1: press RESET, EB, type 600, NEXT, then 50 and NEXT.",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT ثم 50 ثم NEXT.",
          "RESET EB 6 0 0 NEXT 5 0 NEXT",
        ),
        S(
          "Step 2: press RESET, EB, type 700, NEXT, then 05 and NEXT.",
          "2) اضغط RESET ثم EB واكتب 700 ثم NEXT ثم 05 ثم NEXT.",
          "RESET EB 7 0 0 NEXT 0 5 NEXT",
        ),
        S(
          "Step 3: press RESET, EB, type 800, NEXT. Type " +
            ge(["8A", "06", "00", "06"], "MOV AL,[0600]") +
            ".",
          "3) اضغط RESET ثم EB واكتب 800 ثم NEXT. اكتب " +
            ga(["8A", "06", "00", "06"], "MOV AL,[0600]") +
            ".",
          "RESET EB 8 0 0 NEXT 8 A NEXT 0 6 NEXT 0 0 NEXT 0 6 NEXT",
        ),
        S(
          "Step 4: type " +
            ge(["F6", "26", "00", "07"], "MUL BYTE PTR [0700]") +
            ". F6 is the 8-bit group and 26 selects MUL with a direct address.",
          "4) اكتب " +
            ga(["F6", "26", "00", "07"], "MUL BYTE PTR [0700]") +
            ". البايت F6 هو مجموعة 8 بت والبايت 26 يختار MUL مع عنوان مباشر.",
          "F 6 NEXT 2 6 NEXT 0 0 NEXT 0 7 NEXT t:GRP g:grp:100:1",
        ),
        S(
          "Step 5: type " + ge(["CC"], "INT 3") + ". The program is stored.",
          "5) اكتب " + ga(["CC"], "INT 3") + " فيُحفظ البرنامج.",
          "C C NEXT",
        ),
        S(
          "Step 6: press TTY, GO, type 800, then TTY to run it.",
          "6) اضغط TTY ثم GO واكتب 800 ثم TTY لتشغيله.",
          "TTY GO 8 0 0 TTY",
        ),
        S(
          "Step 7: press ER, then 0 (AX). The display shows 0190, because 50 × 05 = 190.",
          "7) اضغط ER ثم 0 (AX). تعرض الشاشة 0190 لأن 50 × 05 = 190.",
          "ER 0 r:AX dh dl t:MUL g:mul:MUL8:2",
        ),
        S(
          "Step 8: press TTY. The product needs 9 bits and AH = 01 is not zero, so CF = 1 and OF = 1.",
          "8) اضغط TTY. الناتج يحتاج إلى 9 بتات وقيمة AH = 01 ليست صفراً، فيكون CF = 1 وOF = 1.",
          "TTY f:CF f:OF",
        ),
        S(
          "Common mistake: expecting the result in AL only. AL holds 90, but the real product is 0190 in AX.",
          "خطأ شائع: توقّع النتيجة في AL فقط. يحمل AL القيمة 90 لكن الناتج الحقيقي 0190 في AX.",
          "r:AX",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 2: divide 17 by CL", "مثال 2: قسمة 17 على CL"],
      s: [
        S(
          "Question: Write a program to divide the number 17 by the content of CL, which includes 03.",
          "السؤال: اكتب برنامجاً لقسمة العدد 17 على محتوى CL الذي يحتوي على 03.",
          "r:AX r:CX",
        ),
        S(
          "Goal: run MOV AX,0011, MOV CL,03 and DIV CL, then read the quotient and the remainder. 17 is 11 in hex.",
          "الهدف: تنفيذ MOV AX,0011 وMOV CL,03 وDIV CL ثم قراءة ناتج القسمة والباقي. العدد 17 هو 11 بالنظام السداسي عشري.",
          "t:DIV g:div:DIV8:1 g:div:DIV8:2",
        ),
        S(
          "Step 1: press RESET, EB, type 600, NEXT. Type " + ge(["B8", "11", "00"], "MOV AX,0011") + ".",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT. اكتب " + ga(["B8", "11", "00"], "MOV AX,0011") + ".",
          "RESET EB 6 0 0 NEXT B 8 NEXT 1 1 NEXT 0 0 NEXT",
        ),
        S(
          "Step 2: type " + ge(["B1", "03"], "MOV CL,03") + ".",
          "2) اكتب " + ga(["B1", "03"], "MOV CL,03") + ".",
          "B 1 NEXT 0 3 NEXT",
        ),
        S(
          "Step 3: type " +
            ge(["F6", "F1"], "DIV CL") +
            ", then " +
            ge(["CC"], "INT 3") +
            ". F6 is the 8-bit group and F1 selects DIV with CL.",
          "3) اكتب " +
            ga(["F6", "F1"], "DIV CL") +
            " ثم " +
            ga(["CC"], "INT 3") +
            ". البايت F6 هو مجموعة 8 بت والبايت F1 يختار DIV مع CL.",
          "F 6 NEXT F 1 NEXT C C NEXT t:GRP g:grp:110:1",
        ),
        S(
          "Step 4: press TTY, GO, type 600, then TTY to run it.",
          "4) اضغط TTY ثم GO واكتب 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 5: press ER, then 0 (AX). The display shows 0205. The left two digits are AH = 02, the remainder. The right two digits are AL = 05, the quotient.",
          "5) اضغط ER ثم 0 (AX). تعرض الشاشة 0205. الخانتان اليسريان AH = 02 وهو الباقي، والخانتان اليمنيان AL = 05 وهو ناتج القسمة.",
          "ER 0 r:AX dh dl t:DIV g:div:DIV8:3 g:div:DIV8:4",
        ),
        S(
          "Check: 17 ÷ 3 = 5 remainder 2, because 3 × 5 + 2 = 17.",
          "تحقق: 17 ÷ 3 = 5 والباقي 2، لأن 3 × 5 + 2 = 17.",
          "r:AX",
        ),
        S(
          "Common mistake: reading AH as the quotient. After an 8-bit DIV the quotient is in AL and the remainder is in AH.",
          "خطأ شائع: قراءة AH على أنه ناتج القسمة. بعد DIV بـ8 بت يكون ناتج القسمة في AL والباقي في AH.",
          "t:DIV g:div:DIV8:3 g:div:DIV8:4",
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 1: signed 32-bit division", "تمرين 1: قسمة 32 بت بإشارة"],
      s: [
        X(
          "Question: Write a program to divide the number saved in 500-503, which contains (658), by the content of 600-601, which contains (-29). Save the quotient in 604h and the remainder in 606h.\nTask: store 658 at 500-503, low byte first.",
          "السؤال: اكتب برنامجاً لقسمة العدد المخزَّن في 500-503 وفيه (658) على محتوى 600-601 وفيه (-29). احفظ ناتج القسمة في 604h والباقي في 606h.\nالمهمة: خزّن 658 عند 500-503 بالبايت الأدنى أولاً.",
          "EB",
          "658 = 0292H, so the 32-bit number is 0000 0292. Low byte first: 92 02 00 00.",
          "658 = 0292H فيكون العدد بـ32 بت هو 0000 0292. بالبايت الأدنى أولاً: 92 02 00 00.",
          "M0500=92020000",
        ),
        X(
          "Now store -29 at 600-601. In two's complement -29 is FFE3.",
          "خزّن الآن -29 عند 600-601. بنظام Two's complement يكون -29 هو FFE3.",
          "EB t:REG",
          "29 = 001D. Invert the bits: FFE2. Add 1: FFE3. Low byte first: E3 FF.",
          "29 = 001D. اعكس البتات: FFE2. أضف 1: FFE3. بالبايت الأدنى أولاً: E3 FF.",
          "M0600=E3FF",
        ),
        X(
          "Enter the program at 0700:\nMOV AX,[0500]\nMOV DX,[0502]\nIDIV WORD PTR [0600]\nMOV [0604],AX\nMOV [0606],DX\nHLT",
          "أدخل البرنامج عند 0700:\nMOV AX,[0500]\nMOV DX,[0502]\nIDIV WORD PTR [0600]\nMOV [0604],AX\nMOV [0606],DX\nHLT",
          "EB t:GRP g:grp:111:1",
          "MOV AX,[0500] = 8B 06 00 05. MOV DX,[0502] = 8B 16 02 05. IDIV WORD PTR [0600] = F7 3E 00 06. MOV [0604],AX = 89 06 04 06. MOV [0606],DX = 89 16 06 06. HLT = F4, or CC in its place. So type " +
            sp(E1) +
            ".",
          "MOV AX,[0500] = 8B 06 00 05. وMOV DX,[0502] = 8B 16 02 05. وIDIV WORD PTR [0600] = F7 3E 00 06. وMOV [0604],AX = 89 06 04 06. وMOV [0606],DX = 89 16 06 06. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب \u2066" +
            sp(E1) +
            "\u2069.",
          "P0700=" + E1,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. The quotient is -22 (FFEA) and the remainder is 20 (0014).",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. ناتج القسمة -22 (FFEA) والباقي 20 (0014).",
          "r:AX r:DX t:DIV g:div:DIV16:3 g:div:DIV16:4",
          "TTY, GO, 7, 0, 0, TTY. AX = FFEA and DX = 0014.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. فيصبح AX = FFEA وDX = 0014.",
          "AX=FFEA&DX=0014&M0604=EAFF&M0606=1400",
        ),
        X(
          "Why does this program use IDIV and not DIV?",
          "لماذا يستعمل هذا البرنامج IDIV وليس DIV؟",
          "t:GRP g:grp:111:1",
          "The divisor -29 is a signed number. DIV would read FFE3 as 65507.",
          "المقسوم عليه -29 عدد ذو إشارة. أما DIV فكان سيقرأ FFE3 على أنه 65507.",
          "",
          ["The divisor -29 is a signed number", "IDIV is faster than DIV", "DIV cannot read memory"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 2: unsigned 32-bit division", "تمرين 2: قسمة 32 بت بلا إشارة"],
      s: [
        X(
          "Question: Write a program to divide the number saved in 800-803, which contains (86596), by the content of 640-641, which contains (439). Save the quotient in 504h and the remainder in 506h.\nTask: store 86596 at 800-803, low byte first.",
          "السؤال: اكتب برنامجاً لقسمة العدد المخزَّن في 800-803 وفيه (86596) على محتوى 640-641 وفيه (439). احفظ ناتج القسمة في 504h والباقي في 506h.\nالمهمة: خزّن 86596 عند 800-803 بالبايت الأدنى أولاً.",
          "EB",
          "86596 = 15244H = 0001 5244. Low byte first: 44 52 01 00.",
          "86596 = 15244H = 0001 5244. بالبايت الأدنى أولاً: 44 52 01 00.",
          "M0800=44520100",
        ),
        X(
          "Now store 439 at 640-641. 439 is 01B7 in hex.",
          "خزّن الآن 439 عند 640-641. العدد 439 هو 01B7 بالنظام السداسي عشري.",
          "EB",
          "439 = 01B7H. Low byte first: B7 01.",
          "439 = 01B7H. بالبايت الأدنى أولاً: B7 01.",
          "M0640=B701",
        ),
        X(
          "Enter the program at 0700:\nMOV AX,[0800]\nMOV DX,[0802]\nDIV WORD PTR [0640]\nMOV [0504],AX\nMOV [0506],DX\nHLT",
          "أدخل البرنامج عند 0700:\nMOV AX,[0800]\nMOV DX,[0802]\nDIV WORD PTR [0640]\nMOV [0504],AX\nMOV [0506],DX\nHLT",
          "EB t:GRP g:grp:110:1",
          "MOV AX,[0800] = 8B 06 00 08. MOV DX,[0802] = 8B 16 02 08. DIV WORD PTR [0640] = F7 36 40 06. MOV [0504],AX = 89 06 04 05. MOV [0506],DX = 89 16 06 05. HLT = F4, or CC in its place. So type " +
            sp(E2) +
            ".",
          "MOV AX,[0800] = 8B 06 00 08. وMOV DX,[0802] = 8B 16 02 08. وDIV WORD PTR [0640] = F7 36 40 06. وMOV [0504],AX = 89 06 04 05. وMOV [0506],DX = 89 16 06 05. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب \u2066" +
            sp(E2) +
            "\u2069.",
          "P0700=" + E2,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. The quotient is 197 (00C5) and the remainder is 113 (0071).",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. ناتج القسمة 197 (00C5) والباقي 113 (0071).",
          "r:AX r:DX t:DIV g:div:DIV16:3 g:div:DIV16:4",
          "TTY, GO, 7, 0, 0, TTY. AX = 00C5 and DX = 0071.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. فيصبح AX = 00C5 وDX = 0071.",
          "AX=00C5&DX=0071&M0504=C500&M0506=7100",
        ),
        X(
          "Which registers hold the dividend of a 16-bit DIV?",
          "أي مسجلين يحملان المقسوم في DIV بـ16 بت؟",
          "t:DIV g:div:DIV16:1",
          "A 16-bit DIV divides the 32-bit number DX:AX by the 16-bit operand.",
          "الأمر DIV بـ16 بت يقسم العدد 32 بت الموجود في DX:AX على المعامل 16 بت.",
          "",
          ["DX:AX", "AX only", "AL and AH"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 3: signed multiplication", "تمرين 3: الضرب بإشارة"],
      s: [
        X(
          "Question: Write the program to multiply the content of BX, which contains (85), by the content of memory location 400-401, which contains (-37). Save the result in 600h.\nTask: store -37 at 400-401. In two's complement -37 is FFDB.",
          "السؤال: اكتب البرنامج لضرب محتوى BX وفيه (85) في محتوى موقع الذاكرة 400-401 وفيه (-37). احفظ النتيجة في 600h.\nالمهمة: خزّن -37 عند 400-401. بنظام Two's complement يكون -37 هو FFDB.",
          "EB t:REG",
          "37 = 0025. Invert the bits: FFDA. Add 1: FFDB. Low byte first: DB FF.",
          "37 = 0025. اعكس البتات: FFDA. أضف 1: FFDB. بالبايت الأدنى أولاً: DB FF.",
          "M0400=DBFF",
        ),
        X(
          "Put 85 in BX. 85 is 0055 in hex: press ER, then 1 (BX), type 0055, then NEXT and TTY.",
          "ضع 85 في BX. العدد 85 هو 0055 بالنظام السداسي عشري: اضغط ER ثم 1 (BX) واكتب 0055 ثم NEXT ثم TTY.",
          "ER 1 r:BX",
          "ER, 1, 0, 0, 5, 5, NEXT, TTY.",
          "ER ثم 1 ثم 0 ثم 0 ثم 5 ثم 5 ثم NEXT ثم TTY.",
          "BX=0055",
        ),
        X(
          "Enter the program at 0700. IMUL multiplies AX, so BX is copied to AX first:\nMOV AX,BX\nIMUL WORD PTR [0400]\nMOV [0600],AX\nMOV [0602],DX\nHLT",
          "أدخل البرنامج عند 0700. الأمر IMUL يضرب AX لذلك ننسخ BX إلى AX أولاً:\nMOV AX,BX\nIMUL WORD PTR [0400]\nMOV [0600],AX\nMOV [0602],DX\nHLT",
          "EB t:GRP g:grp:101:1",
          "MOV AX,BX = 8B C3. IMUL WORD PTR [0400] = F7 2E 00 04. MOV [0600],AX = 89 06 00 06. MOV [0602],DX = 89 16 02 06. HLT = F4, or CC in its place. So type " +
            sp(E3) +
            ".",
          "MOV AX,BX = 8B C3. وIMUL WORD PTR [0400] = F7 2E 00 04. وMOV [0600],AX = 89 06 00 06. وMOV [0602],DX = 89 16 02 06. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب \u2066" +
            sp(E3) +
            "\u2069.",
          "P0700=" + E3,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. 85 × -37 = -3145, which is FFFF F3B7 in DX:AX. CF and OF stay 0.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. الناتج 85 × -37 = -3145 وهو FFFF F3B7 في DX:AX. ويبقى CF وOF صفراً.",
          "r:AX r:DX f:CF f:OF t:MUL g:mul:MUL16:2",
          "TTY, GO, 7, 0, 0, TTY. AX = F3B7 and DX = FFFF.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. فيصبح AX = F3B7 وDX = FFFF.",
          "AX=F3B7&DX=FFFF&M0600=B7F3FFFF&CF=0&OF=0",
        ),
        X(
          "Why are CF and OF equal to 0 after this IMUL?",
          "لماذا يساوي CF وOF صفراً بعد هذا IMUL؟",
          "f:CF f:OF",
          "DX = FFFF is only the sign extension of AX = F3B7, so the 16-bit part already holds the whole result.",
          "القيمة DX = FFFF هي امتداد الإشارة فقط للقيمة AX = F3B7، فالجزء 16 بت يحمل النتيجة كاملة.",
          "",
          ["DX is only the sign extension of AX", "The result is zero", "IMUL never changes flags"],
        ),
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        [
          "MUL BL multiplies AL by BL and puts the result in AX.",
          "الأمر MUL BL يضرب AL في BL ويضع الناتج في AX.",
          true,
        ],
        [
          "Which register pair holds the 32-bit result of a 16-bit MUL?",
          "أي زوج مسجلات يحمل الناتج بـ32 بت لأمر MUL بـ16 بت؟",
          null,
          "A 16-bit MUL puts the 32-bit result in DX:AX. DX holds the high half.",
          "الأمر MUL بـ16 بت يضع الناتج 32 بت في DX:AX، ويحمل DX النصف الأعلى.",
          ["DX:AX", "AX:BX", "CX:DX"],
        ],
        [
          "Write at 0A00 and run: MOV AX,0011, MOV CL,03, DIV CL, HLT. AL must become 05 and AH 02.",
          "اكتب عند 0A00 وشغّل: MOV AX,0011 ثم MOV CL,03 ثم DIV CL ثم HLT. يجب أن يصبح AL = 05 وAH = 02.",
          null,
          "B8 11 00, B1 03, F6 F1, CC. Then TTY, GO, A00, TTY.",
          "B8 11 00 ثم B1 03 ثم F6 F1 ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
          "AX=0205&P0A00=B81100B103F6F1CC",
        ],
        [
          "After an 8-bit DIV, the quotient is in AH and the remainder is in AL.",
          "بعد DIV بـ8 بت يكون ناتج القسمة في AH والباقي في AL.",
          false,
          "It is the opposite: the quotient is in AL and the remainder is in AH.",
          "العكس هو الصحيح: ناتج القسمة في AL والباقي في AH.",
        ],
        [
          "Which instruction divides signed numbers?",
          "أي أمر يقسم الأعداد ذات الإشارة؟",
          null,
          "IDIV divides signed numbers. DIV divides unsigned numbers and MUL multiplies.",
          "الأمر IDIV يقسم الأعداد ذات الإشارة، أما DIV فيقسم الأعداد بلا إشارة وMUL للضرب.",
          ["IDIV", "DIV", "MUL"],
        ],
        [
          "Put 0F in AL and 10 in BL, multiply them with MUL BL and run it from 0A00. AX must become 00F0.",
          "ضع 0F في AL و10 في BL واضربهما بالأمر MUL BL وشغّله من 0A00. يجب أن يصبح AX = 00F0.",
          null,
          "B0 0F, B3 10, F6 E3, CC. Then TTY, GO, A00, TTY.",
          "B0 0F ثم B3 10 ثم F6 E3 ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
          "AX=00F0&P0A00=B00FB310F6E3CC&CF=0&OF=0",
        ],
        [
          "Use MUL for the signed number -37.",
          "استعمل MUL للعدد ذي الإشارة -37.",
          false,
          "MUL reads numbers as unsigned. Use IMUL for signed numbers.",
          "الأمر MUL يقرأ الأعداد بلا إشارة. نستعمل IMUL للأعداد ذات الإشارة.",
        ],
        [
          "Which instruction is the machine code F6, E3?",
          "أي أمر هو الكود الآلي F6 وE3؟",
          null,
          "F6 is the 8-bit group and E3 = 11 100 011: REG = 100 is MUL and R/M = 011 is BL.",
          "البايت F6 هو مجموعة 8 بت وE3 = 11 100 011: فالقيمة REG = 100 هي MUL وR/M = 011 هو BL.",
          ["MUL BL", "DIV BL", "IMUL BL"],
        ],
        [
          "Show the FL register on the display.",
          "اعرض المسجل FL على الشاشة.",
          null,
          "Press ER, then D (the key labelled FL).",
          "اضغط ER ثم D (المفتاح المكتوب عليه FL).",
          "V=D",
        ],
      ],
    },
  ];
  /* Arabic: every Latin/number run gets directional isolates; assembly mnemonics in the final test become code chips */
  const I =
      /(?:MOV|MUL|IMUL|DIV|IDIV|INC|DEC)(?: [A-Z]{2}| \[[0-9A-F]{2,4}\])(?:,(?:[A-Z]{2}|\[[0-9A-F]{2,4}\]|[0-9A-F]{2,4}))?/g,
    c = (x) => (typeof x === "string" ? x.replace(I, "\u0002$&\u0003") : x);
  L.forEach((m) => {
    m.t[1] = w(m.t[1]);
    (m.s || []).forEach((t) => {
      t[1] = w(t[1]);
      if (m.k === "x" && t[4]) t[4] = w(t[4]);
    });
    (m.q || []).forEach((q) => {
      q[1] = w(q[1]);
      if (q[4]) q[4] = w(q[4]);
      [0, 1, 3, 4].forEach((i) => {
        q[i] = c(q[i]);
      });
    });
  });
  LV[5] = L;
  /* tables in final tests (levels 3/4/5): a question with a table tag in index 7 opens that table */ (function () {
    const N = (x) => String(x).replace(/[\u0002\u0003]/g, ""),
      T = (lv, k, t) => {
        const m = LV[lv].find((x) => x.k == "q");
        if (!m) return;
        m.q.forEach((r) => {
          if (N(r[0]).indexOf(k) >= 0) {
            while (r.length < 7) r.push(null);
            r[7] = t;
          }
        });
      };
    [
      ["MOV BX,CX as machine code", "t:REG"],
      ["89 D8 is", "t:REG"],
      ["REG code 100", "t:REG"],
      ["MOV AX,DX as machine code", "t:REG"],
      ["01 011 110", "t:HEX"],
      ["Which code is MOV CX,DX", "t:REG"],
      ["MOV DL,[0900H]", "t:REG"],
    ].forEach((a) => T(3, a[0], a[1]));
    [
      ["MUL BL multiplies", "t:MUL"],
      ["32-bit result of a 16-bit MUL", "t:MUL"],
      ["MOV AX,0011", "t:DIV"],
      ["After an 8-bit DIV", "t:DIV"],
      ["divides signed", "t:GRP"],
      ["multiply them with MUL BL", "t:MUL"],
      ["signed number -37", "t:GRP"],
      ["machine code F6, E3", "t:GRP"],
    ].forEach((a) => T(5, a[0], a[1]));
  })();
  /* keys the learner must press in the concept / example steps (item index . step index) */
  const E = (i, a) => {
    Object.keys(a).forEach((j) => {
      SQ["5." + i + "." + j] = a[j];
    });
  };
  E(6, {
    2: "RESET EB 6 0 0 NEXT 5 0 NEXT",
    3: "RESET EB 7 0 0 NEXT 0 5 NEXT",
    4: "RESET EB 8 0 0 NEXT 8 A NEXT 0 6 NEXT 0 0 NEXT 0 6 NEXT",
    5: "F 6 NEXT 2 6 NEXT 0 0 NEXT 0 7 NEXT",
    6: "C C NEXT",
    7: "TTY GO 8 0 0 TTY",
    8: "ER 0",
    9: "TTY",
  });
  E(7, {
    2: "RESET EB 6 0 0 NEXT B 8 NEXT 1 1 NEXT 0 0 NEXT",
    3: "B 1 NEXT 0 3 NEXT",
    4: "F 6 NEXT F 1 NEXT C C NEXT",
    5: "TTY GO 6 0 0 TTY",
    6: "ER 0",
  });
  /* flags layer: explanation steps (concept/example, no keys to press) that talk about flags get the o:fl tag */
  L.forEach((m, i) => {
    if (m.k !== "c" && m.k !== "e") return;
    m.s.forEach((t, j) => {
      if (SQ["5." + i + "." + j]) return;
      if (/(^| )(f:[A-Z]{2}|r:FL)( |$)/.test(t[2])) t[2] = (t[2] + " o:fl").trim();
    });
  });
})();
/* ===== Level 6 (Experiment 6): PUSH, POP, XCHG and LEA ===== */
(function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ']*[A-Za-z0-9\]])?/g,
    w = (x) => (typeof x === "string" ? x.replace(R, "⁦$&⁩") : x);
  const S = (e, a, t) => [e, a, t || ""];
  const X = (e, a, t, he, ha, sp, mc) => (mc ? [e, a, t, he, ha, "", mc] : [e, a, t, he, ha, sp || ""]);
  const hex = (...p) => p.join("");
  const sp = (s) => s.match(/../g).join(" ");
  const ge = (b, a) => "⟦" + b.join(", NEXT, ") + ", NEXT|" + a + "⟧";
  const ga = (b, a) => "⟦" + b.join(" ثم NEXT ثم ") + " ثم NEXT|" + a + "⟧";
  /* machine code used by the exercises */
  const E1 = hex("FF360005", "FF360007", "8F060005", "8F060007", "CC");
  const E2 = hex("8D260407", "B846AA", "50", "B83D4B", "50", "58", "5B", "03C3", "A30407", "CC");
  const E3 = hex(
    "8D260005",
    "58",
    "5B",
    "59",
    "882E0006",
    "880E0106",
    "883E0206",
    "881E0306",
    "88260406",
    "88060506",
    "CC",
  );
  const L = [
    {
      k: "c",
      t: ["The stack and PUSH", "المكدس والأمر PUSH"],
      s: [
        S(
          "Objective: learn the data movement instructions that work with the stack memory (PUSH and POP), and two more: LEA and XCHG.",
          "الهدف: التعرف على أوامر نقل البيانات التي تعمل مع ذاكرة المكدس (PUSH وPOP) وعلى أمرين آخرين هما LEA وXCHG.",
        ),
        S(
          "The stack is a part of memory that works as LIFO (Last In, First Out): the last value put in is the first value taken out.",
          "المكدس جزء من الذاكرة يعمل بنظام LIFO (آخر ما يدخل أول ما يخرج): آخر قيمة توضع فيه هي أول قيمة تخرج منه.",
        ),
        S(
          "The stack address is SS:SP. SS is the stack segment and SP is the stack pointer. On this kit SS is 0000 and SP starts at 3FFE.",
          "عنوان المكدس هو SS:SP، حيث SS هو مقطع المكدس وSP هو مؤشر المكدس. في هذا الكيت يبدأ SS من 0000 ويبدأ SP من 3FFE.",
          "r:SP r:SS",
        ),
        S(
          "PUSH stores a 16-bit value in the stack. It subtracts 2 from SP, then writes the low byte at SP and the high byte at SP+1.",
          "الأمر PUSH يخزّن قيمة 16 بتاً في المكدس. ينقص 2 من SP ثم يكتب البايت الأدنى عند SP والبايت الأعلى عند SP+1.",
          "r:SP r:AX",
        ),
        S(
          "Example: AX = 6AB3, SS = 0300 and SP = 0800. PUSH AX makes SP = 07FE, stores B3 at 037FE and 6A at 037FF.",
          "مثال: AX = 6AB3 وSS = 0300 وSP = 0800. الأمر PUSH AX يجعل SP = 07FE ويخزّن B3 عند 037FE والقيمة 6A عند 037FF.",
          "r:AX r:SP",
        ),
        S(
          "PUSH works with 16-bit registers, segment registers and memory words. It cannot push a byte register such as AL.",
          "الأمر PUSH يعمل مع المسجلات 16 بت ومسجلات المقاطع وكلمات الذاكرة. ولا يستطيع دفع مسجل بايت مثل AL.",
          "r:AX",
        ),
        S("PUSH does not affect the flags.", "الأمر PUSH لا يؤثر في الـflags.", "r:FL"),
        S(
          "Common mistake: thinking that SP goes up on PUSH. The stack grows downward: SP decreases by 2 on every PUSH.",
          "خطأ شائع: توقّع أن يزيد SP عند PUSH. المكدس ينمو نحو الأسفل: ينقص SP بمقدار 2 مع كل PUSH.",
          "r:SP",
        ),
      ],
    },
    {
      k: "c",
      t: ["POP", "الأمر POP"],
      s: [
        S(
          "POP is the inverse of PUSH: it takes the 16-bit value at the top of the stack and puts it in a register or in memory.",
          "الأمر POP هو عكس PUSH: يأخذ القيمة 16 بتاً من أعلى المكدس ويضعها في مسجل أو في الذاكرة.",
        ),
        S(
          "POP reads the low byte from SS:SP and the high byte from SS:SP+1, then adds 2 to SP.",
          "الأمر POP يقرأ البايت الأدنى من SS:SP والبايت الأعلى من SS:SP+1 ثم يزيد SP بمقدار 2.",
          "r:SP",
        ),
        S(
          "Example: the stack holds 2F at 1006 and 39 at 1007, and SP = 1006. POP BX gives BX = 392F and SP = 1008.",
          "مثال: يحتوي المكدس على 2F عند 1006 والقيمة 39 عند 1007 وSP = 1006. الأمر POP BX يعطي BX = 392F وSP = 1008.",
          "r:BX r:SP",
        ),
        S(
          "POP does not erase the bytes. They stay in memory until a new PUSH writes over them.",
          "الأمر POP لا يمسح البايتات. تبقى في الذاكرة إلى أن يكتب فوقها أمر PUSH جديد.",
        ),
        S(
          "Because of LIFO, values come back in the reverse order. After PUSH AX and PUSH BX, the first POP returns the value of BX.",
          "بسبب نظام LIFO تعود القيم بالترتيب المعكوس. بعد PUSH AX ثم PUSH BX يعيد أول POP قيمة BX.",
          "r:AX r:BX",
        ),
        S(
          "POP CS is not allowed, and the destination of POP must be 16 bits.",
          "الأمر POP CS غير مسموح، ويجب أن تكون وجهة POP بحجم 16 بتاً.",
        ),
        S(
          "POP does not affect the flags (except POPF, which loads them).",
          "الأمر POP لا يؤثر في الـflags (باستثناء POPF الذي يحمّلها).",
          "r:FL",
        ),
        S(
          "Common mistake: popping in the same order as pushing. After PUSH AX and PUSH BX, restore with POP BX and then POP AX.",
          "خطأ شائع: السحب بنفس ترتيب الدفع. بعد PUSH AX ثم PUSH BX نستعيد القيم بالأمر POP BX ثم POP AX.",
          "r:AX r:BX",
        ),
      ],
    },
    {
      k: "c",
      t: ["XCHG", "الأمر XCHG"],
      s: [
        S(
          "XCHG exchanges the content of two operands. XCHG AX,BX swaps AX and BX in one instruction.",
          "الأمر XCHG يبدّل محتوى معاملين. فالأمر XCHG AX,BX يبدّل AX وBX بأمر واحد.",
          "r:AX r:BX",
        ),
        S(
          "The operands are a register and a register, or a register and a memory location. Both must have the same size, 8 bits or 16 bits.",
          "المعاملان هما مسجل ومسجل، أو مسجل وموقع في الذاكرة. ويجب أن يكون لهما الحجم نفسه، 8 بتات أو 16 بتاً.",
        ),
        S(
          "Memory to memory exchange is not allowed. One side must be a register.",
          "التبديل بين موقعين في الذاكرة غير مسموح. يجب أن يكون أحد الطرفين مسجلاً.",
        ),
        S(
          "Without XCHG you need a third register: MOV CX,AX then MOV AX,BX then MOV BX,CX. XCHG does it in one step.",
          "بدون XCHG نحتاج مسجلاً ثالثاً: MOV CX,AX ثم MOV AX,BX ثم MOV BX,CX. أما XCHG فينفّذ التبديل بخطوة واحدة.",
          "r:AX r:BX r:CX",
        ),
        S("XCHG does not affect the flags.", "الأمر XCHG لا يؤثر في الـflags.", "r:FL"),
        S(
          "Common mistake: mixing sizes, like XCHG AL,BX. A byte register must be exchanged with a byte register.",
          "خطأ شائع: خلط الأحجام مثل XCHG AL,BX. يجب تبديل مسجل بايت مع مسجل بايت.",
          "r:AX r:BX",
        ),
      ],
    },
    {
      k: "c",
      t: ["LEA", "الأمر LEA"],
      s: [
        S(
          "LEA loads the effective address of the source into a 16-bit register. The effective address is the offset itself, not the data stored there.",
          "الأمر LEA يحمّل العنوان الفعّال للمصدر في مسجل 16 بتاً. والعنوان الفعّال هو الإزاحة نفسها وليس البيانات المخزّنة فيها.",
        ),
        S(
          "Example: LEA DX,[2600] loads 2600 into DX. DL = 00 and DH = 26.",
          "مثال: الأمر LEA DX,[2600] يحمّل 2600 في DX. فيكون DL = 00 وDH = 26.",
          "r:DX",
        ),
        S(
          "MOV DX,[2600] is different: it reads the word stored at address 2600 and puts that data in DX.",
          "الأمر MOV DX,[2600] مختلف: يقرأ الكلمة المخزّنة في العنوان 2600 ويضع تلك البيانات في DX.",
          "r:DX",
        ),
        S(
          "LEA never reads memory. It only calculates the address, so it is a clean way to load a pointer such as LEA SI,[0700].",
          "الأمر LEA لا يقرأ الذاكرة أبداً، بل يحسب العنوان فقط. لذلك هو طريقة نظيفة لتحميل مؤشر مثل LEA SI,[0700].",
          "r:SI",
        ),
        S(
          "The destination must be a 16-bit register and the source must be a memory operand written in brackets.",
          "يجب أن تكون الوجهة مسجلاً 16 بتاً وأن يكون المصدر معاملاً من الذاكرة مكتوباً بين أقواس.",
        ),
        S("LEA does not affect the flags.", "الأمر LEA لا يؤثر في الـflags.", "r:FL"),
        S(
          "Common mistake: expecting LEA to load the content of memory. For the content use MOV.",
          "خطأ شائع: توقّع أن يحمّل LEA محتوى الذاكرة. لتحميل المحتوى نستعمل MOV.",
          "r:DX",
        ),
      ],
    },
    {
      k: "c",
      t: ["Machine code of PUSH, POP, XCHG and LEA", "الكود الآلي للأوامر PUSH وPOP وXCHG وLEA"],
      s: [
        S(
          "PUSH with a 16-bit register is one byte: 50 plus the register code. PUSH AX is 50 and PUSH BX is 53.",
          "الأمر PUSH مع مسجل 16 بتاً هو بايت واحد: 50 مضافاً إليه رمز المسجل. فالأمر PUSH AX كوده 50 والأمر PUSH BX كوده 53.",
          "t:REG",
        ),
        S(
          "POP with a 16-bit register is also one byte: 58 plus the register code. POP BX is 5B.",
          "الأمر POP مع مسجل 16 بتاً هو أيضاً بايت واحد: 58 مضافاً إليه رمز المسجل. فالأمر POP BX كوده 5B.",
          "t:REG",
        ),
        S(
          "Register codes: AX 0, CX 1, DX 2, BX 3, SP 4, BP 5, SI 6, DI 7.",
          "رموز المسجلات: AX هو 0 وCX هو 1 وDX هو 2 وBX هو 3 وSP هو 4 وBP هو 5 وSI هو 6 وDI هو 7.",
          "t:REG",
        ),
        S(
          "XCHG AX with another 16-bit register has a short form: 90 plus the register code. XCHG AX,BX is 93.",
          "الأمر XCHG بين AX ومسجل 16 بتاً آخر له صيغة مختصرة: 90 مضافاً إليه رمز المسجل. فالأمر XCHG AX,BX كوده 93.",
          "t:REG",
        ),
        S(
          "PUSH and POP with memory use a group code. PUSH [0500] is FF 36 00 05 and POP [0500] is 8F 06 00 05. The address 0500 is written low byte first: 00 05.",
          "الأمران PUSH وPOP مع الذاكرة يستعملان رمز مجموعة. فالأمر PUSH [0500] كوده FF 36 00 05 والأمر POP [0500] كوده 8F 06 00 05. والعنوان 0500 يُكتب بالبايت الأدنى أولاً: 00 05.",
          "t:RM",
        ),
        S(
          "LEA is 8D followed by MOD-REG-R/M and the address. LEA DX,[2600] is 8D 16 00 26: MOD=00, REG=010 (DX), R/M=110 (direct address).",
          "الأمر LEA كوده 8D يتبعه MOD-REG-R/M ثم العنوان. فالأمر LEA DX,[2600] كوده 8D 16 00 26: فيكون MOD=00 وREG=010 (DX) وR/M=110 (عنوان مباشر).",
          "t:REG",
        ),
        S(
          "Common mistake: writing the address high byte first. [0500] is 00 05, not 05 00.",
          "خطأ شائع: كتابة العنوان بالبايت الأعلى أولاً. العنوان [0500] يُكتب 00 05 وليس 05 00.",
          "t:RM",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 1: PUSH AX and POP BX", "مثال 1: PUSH AX ثم POP BX"],
      s: [
        S(
          "Question: Write a program to push AX = 6AB3 into the stack, then pop it into BX.",
          "السؤال: اكتب برنامجاً لدفع AX = 6AB3 في المكدس ثم سحبه إلى BX.",
          "r:AX r:BX",
        ),
        S(
          "Goal: run MOV AX,6AB3, PUSH AX and POP BX, then read BX and SP and look at the stack bytes.",
          "الهدف: تنفيذ MOV AX,6AB3 ثم PUSH AX ثم POP BX ثم قراءة BX وSP والنظر إلى بايتات المكدس.",
          "r:SP",
        ),
        S(
          "Step 1: press RESET, EB, type 600, NEXT. Type " + ge(["B8", "B3", "6A"], "MOV AX,6AB3") + ".",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT. اكتب " + ga(["B8", "B3", "6A"], "MOV AX,6AB3") + ".",
          "RESET EB 6 0 0 NEXT B 8 NEXT B 3 NEXT 6 A NEXT",
        ),
        S(
          "Step 2: type " + ge(["50"], "PUSH AX") + ". 50 is 50 plus the code of AX (0).",
          "2) اكتب " + ga(["50"], "PUSH AX") + ". الكود 50 هو 50 مضافاً إليه رمز AX (0).",
          "5 0 NEXT t:REG",
        ),
        S(
          "Step 3: type " + ge(["5B"], "POP BX") + ". 5B is 58 plus the code of BX (3).",
          "3) اكتب " + ga(["5B"], "POP BX") + ". الكود 5B هو 58 مضافاً إليه رمز BX (3).",
          "5 B NEXT t:REG",
        ),
        S(
          "Step 4: type " + ge(["CC"], "INT 3") + ". The program is stored.",
          "4) اكتب " + ga(["CC"], "INT 3") + " فيُحفظ البرنامج.",
          "C C NEXT",
        ),
        S(
          "Step 5: press TTY, GO, type 600, then TTY to run it.",
          "5) اضغط TTY ثم GO واكتب 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 6: press ER, then 1 (BX). The display shows 6AB3: the value travelled through the stack.",
          "6) اضغط ER ثم 1 (BX). تعرض الشاشة 6AB3: فقد انتقلت القيمة عبر المكدس.",
          "ER 1 r:BX dh dl",
        ),
        S(
          "Step 7: press TTY, ER, then 4 (SP). SP is 3FFE again, because POP gave back the 2 bytes that PUSH took.",
          "7) اضغط TTY ثم ER ثم 4 (SP). يعود SP إلى 3FFE لأن POP أعاد البايتين اللذين أخذهما PUSH.",
          "TTY ER 4 r:SP",
        ),
        S(
          "Step 8: press TTY, EB, type 3FFC, NEXT. The display shows B3, the low byte of AX that PUSH stored. The next address, 3FFD, holds 6A. POP did not erase them.",
          "8) اضغط TTY ثم EB واكتب 3FFC ثم NEXT. تعرض الشاشة B3 وهو البايت الأدنى من AX الذي خزّنه PUSH. والعنوان التالي 3FFD يحتوي 6A. فلم يمسحهما POP.",
          "TTY EB 3 F F C NEXT",
        ),
        S(
          "Common mistake: expecting SP to stay lower after POP. POP gives the bytes back and SP returns to its old value.",
          "خطأ شائع: توقّع بقاء SP منخفضاً بعد POP. الأمر POP يعيد البايتات ويرجع SP إلى قيمته السابقة.",
          "r:SP",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 2: exchange AX and BX", "مثال 2: تبديل AX وBX"],
      s: [
        S(
          "Question: Write a program to exchange the content of AX (1111) and BX (2222).",
          "السؤال: اكتب برنامجاً لتبديل محتوى AX (1111) مع محتوى BX (2222).",
          "r:AX r:BX",
        ),
        S(
          "Goal: run MOV AX,1111, MOV BX,2222 and XCHG AX,BX, then read both registers.",
          "الهدف: تنفيذ MOV AX,1111 وMOV BX,2222 وXCHG AX,BX ثم قراءة المسجلين.",
          "r:AX r:BX",
        ),
        S(
          "Step 1: press RESET, EB, type 600, NEXT. Type " + ge(["B8", "11", "11"], "MOV AX,1111") + ".",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT. اكتب " + ga(["B8", "11", "11"], "MOV AX,1111") + ".",
          "RESET EB 6 0 0 NEXT B 8 NEXT 1 1 NEXT 1 1 NEXT",
        ),
        S(
          "Step 2: type " + ge(["BB", "22", "22"], "MOV BX,2222") + ".",
          "2) اكتب " + ga(["BB", "22", "22"], "MOV BX,2222") + ".",
          "B B NEXT 2 2 NEXT 2 2 NEXT",
        ),
        S(
          "Step 3: type " + ge(["93"], "XCHG AX,BX") + ". 93 is 90 plus the code of BX (3).",
          "3) اكتب " + ga(["93"], "XCHG AX,BX") + ". الكود 93 هو 90 مضافاً إليه رمز BX (3).",
          "9 3 NEXT t:REG",
        ),
        S("Step 4: type " + ge(["CC"], "INT 3") + ".", "4) اكتب " + ga(["CC"], "INT 3") + ".", "C C NEXT"),
        S(
          "Step 5: press TTY, GO, type 600, then TTY to run it.",
          "5) اضغط TTY ثم GO واكتب 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 6: press ER, then 0 (AX), then TTY. AX is 2222 now.",
          "6) اضغط ER ثم 0 (AX) ثم TTY. أصبح AX يساوي 2222.",
          "ER 0 TTY r:AX dh dl",
        ),
        S(
          "Step 7: press ER, then 1 (BX), then TTY. BX is 1111 now.",
          "7) اضغط ER ثم 1 (BX) ثم TTY. أصبح BX يساوي 1111.",
          "ER 1 TTY r:BX dh dl",
        ),
        S(
          "Common mistake: using three MOV instructions and a temporary register when one XCHG is enough.",
          "خطأ شائع: استعمال ثلاثة أوامر MOV ومسجل مؤقت بينما يكفي أمر XCHG واحد.",
          "r:AX r:BX",
        ),
      ],
    },
    {
      k: "e",
      t: ["Example 3: LEA", "مثال 3: الأمر LEA"],
      s: [
        S(
          "Question: Load the effective address 2600 into DX.",
          "السؤال: حمّل العنوان الفعّال 2600 في DX.",
          "r:DX",
        ),
        S(
          "Goal: run LEA DX,[2600] and read DX. DL must be 00 and DH must be 26.",
          "الهدف: تنفيذ LEA DX,[2600] ثم قراءة DX. يجب أن يكون DL = 00 وDH = 26.",
          "r:DX",
        ),
        S(
          "Step 1: press RESET, EB, type 600, NEXT. Type " +
            ge(["8D", "16", "00", "26"], "LEA DX,[2600]") +
            ".",
          "1) اضغط RESET ثم EB واكتب 600 ثم NEXT. اكتب " +
            ga(["8D", "16", "00", "26"], "LEA DX,[2600]") +
            ".",
          "RESET EB 6 0 0 NEXT 8 D NEXT 1 6 NEXT 0 0 NEXT 2 6 NEXT t:REG",
        ),
        S("Step 2: type " + ge(["CC"], "INT 3") + ".", "2) اكتب " + ga(["CC"], "INT 3") + ".", "C C NEXT"),
        S(
          "Step 3: press TTY, GO, type 600, then TTY to run it.",
          "3) اضغط TTY ثم GO واكتب 600 ثم TTY لتشغيله.",
          "TTY GO 6 0 0 TTY",
        ),
        S(
          "Step 4: press ER, then 3 (DX). The display shows 2600: the address itself, not the content of memory.",
          "4) اضغط ER ثم 3 (DX). تعرض الشاشة 2600: العنوان نفسه وليس محتوى الذاكرة.",
          "ER 3 r:DX dh dl",
        ),
        S(
          "Step 5: press TTY. With MOV DX,[2600] (8B 16 00 26) DX would hold the data stored at 2600 instead.",
          "5) اضغط TTY. أما مع MOV DX,[2600] (الكود 8B 16 00 26) فكان DX سيحمل البيانات المخزّنة في 2600.",
          "TTY",
        ),
        S(
          "Common mistake: using LEA when you need the data. LEA gives the address, MOV gives the data.",
          "خطأ شائع: استعمال LEA عندما نحتاج البيانات. الأمر LEA يعطي العنوان والأمر MOV يعطي البيانات.",
          "r:DX",
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 1: exchange two memory words", "تمرين 1: تبديل كلمتين في الذاكرة"],
      s: [
        X(
          "Question: Write a program to exchange the content of memory location 500-501H with the content of memory location 700-701H by using PUSH and POP instructions.\nTask: store 1234 at 500-501, low byte first.",
          "السؤال: اكتب برنامجاً لتبديل محتوى موقع الذاكرة 500-501H مع محتوى موقع الذاكرة 700-701H باستعمال الأمرين PUSH وPOP.\nالمهمة: خزّن 1234 عند 500-501 بالبايت الأدنى أولاً.",
          "EB",
          "1234 low byte first: 34 12.",
          "1234 بالبايت الأدنى أولاً: 34 12.",
          "M0500=3412",
        ),
        X(
          "Now store ABCD at 700-701, low byte first.",
          "خزّن الآن ABCD عند 700-701 بالبايت الأدنى أولاً.",
          "EB",
          "ABCD low byte first: CD AB.",
          "ABCD بالبايت الأدنى أولاً: CD AB.",
          "M0700=CDAB",
        ),
        X(
          "Enter the program at 0800:\nPUSH [0500]\nPUSH [0700]\nPOP [0500]\nPOP [0700]\nHLT",
          "أدخل البرنامج عند 0800:\nPUSH [0500]\nPUSH [0700]\nPOP [0500]\nPOP [0700]\nHLT",
          "EB t:RM",
          "PUSH [0500] = FF 36 00 05. PUSH [0700] = FF 36 00 07. POP [0500] = 8F 06 00 05. POP [0700] = 8F 06 00 07. HLT = F4, or CC in its place. So type " +
            sp(E1) +
            ".",
          "PUSH [0500] = FF 36 00 05. وPUSH [0700] = FF 36 00 07. وPOP [0500] = 8F 06 00 05. وPOP [0700] = 8F 06 00 07. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب ⁦" +
            sp(E1) +
            "⁩.",
          "P0800=" + E1,
        ),
        X(
          "Run it: TTY, GO, 800, TTY. The words are exchanged: 500-501 holds ABCD and 700-701 holds 1234.",
          "شغّله: TTY ثم GO ثم 800 ثم TTY. تم تبديل الكلمتين: الموقع 500-501 يحمل ABCD والموقع 700-701 يحمل 1234.",
          "r:SP",
          "TTY, GO, 8, 0, 0, TTY. Then check the bytes with EB.",
          "TTY ثم GO ثم 8 ثم 0 ثم 0 ثم TTY. ثم افحص البايتات بالأمر EB.",
          "M0500=CDAB&M0700=3412&SP=3FFE",
        ),
        X(
          "After PUSH [0500] and PUSH [0700], which value is at the top of the stack?",
          "بعد PUSH [0500] ثم PUSH [0700]، أي قيمة تكون في أعلى المكدس؟",
          "r:SP",
          "LIFO: the last value pushed is the first one popped.",
          "نظام LIFO: آخر قيمة تُدفع هي أول قيمة تُسحب.",
          "",
          ["The value from 700-701", "The value from 500-501", "Both at the same time"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 2: data in the stack and addition", "تمرين 2: بيانات في المكدس وجمعها"],
      s: [
        X(
          "Question: Write a small program that stores the data AA46H and 4B3DH into the stack memory of address 700H-703H, then add the first number and the second number. Store the result in the stack memory of address 704H-705H.\nHint: use LEA to load the effective address instead of MOV.\nTask: enter the program at 0600:\nLEA SP,[0704]\nMOV AX,AA46\nPUSH AX\nMOV AX,4B3D\nPUSH AX\nPOP AX\nPOP BX\nADD AX,BX\nMOV [0704],AX\nHLT",
          "السؤال: اكتب برنامجاً صغيراً يخزّن البيانات AA46H و4B3DH في ذاكرة المكدس عند العناوين 700H-703H، ثم اجمع العدد الأول مع العدد الثاني. خزّن النتيجة في ذاكرة المكدس عند العنوان 704H-705H.\nتلميح: استعمل LEA لتحميل العنوان الفعّال بدلاً من MOV.\nالمهمة: أدخل البرنامج عند 0600:\nLEA SP,[0704]\nMOV AX,AA46\nPUSH AX\nMOV AX,4B3D\nPUSH AX\nPOP AX\nPOP BX\nADD AX,BX\nMOV [0704],AX\nHLT",
          "EB t:RM",
          "LEA SP,[0704] = 8D 26 04 07. MOV AX,AA46 = B8 46 AA. PUSH AX = 50. MOV AX,4B3D = B8 3D 4B. PUSH AX = 50. POP AX = 58. POP BX = 5B. ADD AX,BX = 03 C3. MOV [0704],AX = A3 04 07. HLT = F4, or CC in its place. So type " +
            sp(E2) +
            ".",
          "LEA SP,[0704] = 8D 26 04 07. وMOV AX,AA46 = B8 46 AA. وPUSH AX = 50. وMOV AX,4B3D = B8 3D 4B. وPUSH AX = 50. وPOP AX = 58. وPOP BX = 5B. وADD AX,BX = 03 C3. وMOV [0704],AX = A3 04 07. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب ⁦" +
            sp(E2) +
            "⁩.",
          "P0600=" + E2,
        ),
        X(
          "Run it: TTY, GO, 600, TTY. AX = F583 (the sum), BX = AA46, SP = 0704. The stack bytes at 700-703 are 3D 4B 46 AA and the result 83 F5 is at 704-705.",
          "شغّله: TTY ثم GO ثم 600 ثم TTY. فيصبح AX = F583 (المجموع) وBX = AA46 وSP = 0704. وبايتات المكدس عند 700-703 هي 3D 4B 46 AA والنتيجة 83 F5 عند 704-705.",
          "r:AX r:BX r:SP",
          "TTY, GO, 6, 0, 0, TTY. 4B3D + AA46 = F583.",
          "TTY ثم GO ثم 6 ثم 0 ثم 0 ثم TTY. المجموع 4B3D + AA46 = F583.",
          "AX=F583&BX=AA46&SP=0704&M0700=3D4B46AA&M0704=83F5",
        ),
        X(
          "Why does the program start with LEA SP,[0704]?",
          "لماذا يبدأ البرنامج بالأمر LEA SP,[0704]؟",
          "r:SP",
          "LEA loads the address itself. PUSH then stores below SP.",
          "الأمر LEA يحمّل العنوان نفسه، ثم يخزّن PUSH تحت SP.",
          "",
          [
            "The stack starts just above 0704, so the pushes fill 0700-0703",
            "It adds the content of 0704 to SP",
            "It copies the data of 0704 into SP",
          ],
        ),
        X(
          "Which byte of AA46 does the first PUSH AX store at 0702?",
          "أي بايت من AA46 يخزّنه أول PUSH AX عند 0702؟",
          "r:AX",
          "PUSH stores the low byte at the lower address.",
          "الأمر PUSH يخزّن البايت الأدنى في العنوان الأدنى.",
          "",
          ["46, the low byte", "AA, the high byte", "00"],
        ),
      ],
    },
    {
      k: "x",
      t: ["Exercise 3: reverse six bytes of the stack", "تمرين 3: عكس ستة بايتات من المكدس"],
      s: [
        X(
          "Question: Write a sequence of instructions to reverse the order of the lower six bytes in the stack and store the result starting at memory location 600H. Before: 11 22 33 44 55 66. After: 66 55 44 33 22 11.\nTask: store the six bytes at 0500, which will be the top of the stack: 11 22 33 44 55 66.",
          "السؤال: اكتب سلسلة من الأوامر لعكس ترتيب البايتات الستة السفلية في المكدس وخزّن النتيجة ابتداءً من موقع الذاكرة 600H. قبل: 11 22 33 44 55 66. بعد: 66 55 44 33 22 11.\nالمهمة: خزّن البايتات الستة عند 0500 وستكون أعلى المكدس: 11 22 33 44 55 66.",
          "EB",
          "EB, 500, NEXT, then 11 NEXT 22 NEXT 33 NEXT 44 NEXT 55 NEXT 66 NEXT.",
          "EB ثم 500 ثم NEXT ثم 11 ثم NEXT ثم 22 ثم NEXT ثم 33 ثم NEXT ثم 44 ثم NEXT ثم 55 ثم NEXT ثم 66 ثم NEXT.",
          "M0500=112233445566",
        ),
        X(
          "Enter the program at 0700. Three POP instructions bring the six bytes into AX, BX and CX, then the bytes are written back in reverse order:\nLEA SP,[0500]\nPOP AX\nPOP BX\nPOP CX\nMOV [0600],CH\nMOV [0601],CL\nMOV [0602],BH\nMOV [0603],BL\nMOV [0604],AH\nMOV [0605],AL\nHLT",
          "أدخل البرنامج عند 0700. ثلاثة أوامر POP تجلب البايتات الستة إلى AX وBX وCX ثم تُكتب البايتات من جديد بترتيب معكوس:\nLEA SP,[0500]\nPOP AX\nPOP BX\nPOP CX\nMOV [0600],CH\nMOV [0601],CL\nMOV [0602],BH\nMOV [0603],BL\nMOV [0604],AH\nMOV [0605],AL\nHLT",
          "EB",
          "LEA SP,[0500] = 8D 26 00 05. POP AX = 58. POP BX = 5B. POP CX = 59. MOV [0600],CH = 88 2E 00 06. MOV [0601],CL = 88 0E 01 06. MOV [0602],BH = 88 3E 02 06. MOV [0603],BL = 88 1E 03 06. MOV [0604],AH = 88 26 04 06. MOV [0605],AL = 88 06 05 06. HLT = F4, or CC in its place. So type " +
            sp(E3) +
            ".",
          "LEA SP,[0500] = 8D 26 00 05. وPOP AX = 58. وPOP BX = 5B. وPOP CX = 59. وMOV [0600],CH = 88 2E 00 06. وMOV [0601],CL = 88 0E 01 06. وMOV [0602],BH = 88 3E 02 06. وMOV [0603],BL = 88 1E 03 06. وMOV [0604],AH = 88 26 04 06. وMOV [0605],AL = 88 06 05 06. وHLT = F4، ويمكن كتابة CC بدلاً منه. إذن اكتب ⁦" +
            sp(E3) +
            "⁩.",
          "P0700=" + E3,
        ),
        X(
          "Run it: TTY, GO, 700, TTY. The bytes at 600-605 are now 66 55 44 33 22 11.",
          "شغّله: TTY ثم GO ثم 700 ثم TTY. أصبحت البايتات عند 600-605 هي 66 55 44 33 22 11.",
          "r:AX r:BX r:CX r:SP",
          "TTY, GO, 7, 0, 0, TTY. After the three POPs: AX = 2211, BX = 4433, CX = 6655 and SP = 0506.",
          "TTY ثم GO ثم 7 ثم 0 ثم 0 ثم TTY. بعد أوامر POP الثلاثة: AX = 2211 وBX = 4433 وCX = 6655 وSP = 0506.",
          "AX=2211&BX=4433&CX=6655&SP=0506&M0600=665544332211",
        ),
        X(
          "After POP AX, which byte is in AL?",
          "بعد POP AX، أي بايت يكون في AL؟",
          "r:AX",
          "POP reads the low byte from the lowest address first.",
          "الأمر POP يقرأ البايت الأدنى من العنوان الأدنى أولاً.",
          "",
          ["11, the byte at the lowest address", "22, the byte after it", "66, the last byte"],
        ),
      ],
    },
    {
      k: "q",
      t: ["Final test", "الاختبار النهائي"],
      q: [
        ["PUSH AX decreases SP by 2.", "الأمر PUSH AX ينقص SP بمقدار 2.", true],
        [
          "Which byte of AX does PUSH AX store at the lower address?",
          "أي بايت من AX يخزّنه PUSH AX في العنوان الأدنى؟",
          null,
          "PUSH stores the low byte at SP and the high byte at SP+1, so AL goes to the lower address.",
          "الأمر PUSH يخزّن البايت الأدنى عند SP والبايت الأعلى عند SP+1، فيذهب AL إلى العنوان الأدنى.",
          ["AL, the low byte", "AH, the high byte", "Both at the same address"],
        ],
        [
          "Write at 0A00 and run: MOV AX,6AB3, PUSH AX, POP BX, HLT. BX must become 6AB3.",
          "اكتب عند 0A00 وشغّل: MOV AX,6AB3 ثم PUSH AX ثم POP BX ثم HLT. يجب أن يصبح BX = 6AB3.",
          null,
          "B8 B3 6A, 50, 5B, CC. Then TTY, GO, A00, TTY.",
          "B8 B3 6A ثم 50 ثم 5B ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
          "BX=6AB3&P0A00=B8B36A505BCC",
        ],
        [
          "PUSH and POP change the flags.",
          "الأمران PUSH وPOP يغيّران الـflags.",
          false,
          "They never affect the flags.",
          "لا يؤثران في الـflags أبداً.",
        ],
        [
          "After PUSH AX and then PUSH BX, the first POP returns the value of which register?",
          "بعد PUSH AX ثم PUSH BX، قيمة أي مسجل يعيدها أول POP؟",
          null,
          "LIFO: the last value pushed (BX) is the first one popped.",
          "نظام LIFO: آخر قيمة تُدفع (BX) هي أول قيمة تُسحب.",
          ["BX", "AX", "Both together"],
        ],
        [
          "Which instruction exchanges AX and BX in one step?",
          "أي أمر يبدّل AX وBX بخطوة واحدة؟",
          null,
          "XCHG AX,BX swaps both registers. LEA loads an address and PUSH stores one value.",
          "الأمر XCHG AX,BX يبدّل المسجلين. أما LEA فيحمّل عنواناً وPUSH يخزّن قيمة واحدة.",
          ["XCHG AX,BX", "LEA AX,BX", "PUSH AX,BX"],
        ],
        [
          "Put 1111 in AX and 2222 in BX, then swap them with XCHG AX,BX. Run it from 0A00. AX must become 2222.",
          "ضع 1111 في AX و2222 في BX ثم بدّلهما بالأمر XCHG AX,BX. شغّله من 0A00. يجب أن يصبح AX = 2222.",
          null,
          "B8 11 11, BB 22 22, 93, CC. Then TTY, GO, A00, TTY.",
          "B8 11 11 ثم BB 22 22 ثم 93 ثم CC. بعدها TTY ثم GO ثم A00 ثم TTY.",
          "AX=2222&BX=1111&P0A00=B81111BB222293CC",
        ],
        [
          "LEA DX,[2600] loads the content of memory location 2600 into DX.",
          "الأمر LEA DX,[2600] يحمّل محتوى موقع الذاكرة 2600 في DX.",
          false,
          "LEA loads the address 2600 itself. MOV DX,[2600] loads the content.",
          "الأمر LEA يحمّل العنوان 2600 نفسه. أما MOV DX,[2600] فيحمّل المحتوى.",
        ],
        [
          "Write at 0A00 and run: LEA SI,[0700], HLT. SI must become 0700.",
          "اكتب عند 0A00 وشغّل: LEA SI,[0700] ثم HLT. يجب أن يصبح SI = 0700.",
          null,
          "8D 36 00 07, CC. 8D is LEA and 36 = 00 110 110 (SI, direct address). Then TTY, GO, A00, TTY.",
          "8D 36 00 07 ثم CC. الكود 8D هو LEA والبايت 36 = 00 110 110 (SI وعنوان مباشر). بعدها TTY ثم GO ثم A00 ثم TTY.",
          "SI=0700&P0A00=8D360007CC",
        ],
        [
          "Which instruction is the machine code 5B?",
          "أي أمر هو الكود الآلي 5B؟",
          null,
          "58 is POP and 3 is the code of BX, so 5B is POP BX. PUSH BX would be 53.",
          "الكود 58 هو POP ورمز BX هو 3، إذن 5B هو POP BX. أما PUSH BX فكوده 53.",
          ["POP BX", "PUSH BX", "XCHG AX,BX"],
        ],
        ["The last value pushed is the first value popped.", "آخر قيمة تُدفع هي أول قيمة تُسحب.", true],
        [
          "Show the SP register on the display.",
          "اعرض المسجل SP على الشاشة.",
          null,
          "Press ER, then 4 (the key labelled SP).",
          "اضغط ER ثم 4 (المفتاح المكتوب عليه SP).",
          "V=4",
        ],
      ],
    },
  ];
  /* Arabic: every Latin/number run gets directional isolates; assembly mnemonics in the final test become code chips */
  const I =
      /(?:MOV|PUSH|POP|XCHG|LEA|ADD)(?: [A-Z]{2}| \[[0-9A-F]{2,4}\])(?:,(?:[A-Z]{2}|\[[0-9A-F]{2,4}\]|[0-9A-F]{2,4}))?/g,
    c = (x) => (typeof x === "string" ? x.replace(I, "\u0002$&\u0003") : x);
  L.forEach((m) => {
    m.t[1] = w(m.t[1]);
    (m.s || []).forEach((t) => {
      t[1] = w(t[1]);
      if (m.k === "x" && t[4]) t[4] = w(t[4]);
    });
    (m.q || []).forEach((q) => {
      q[1] = w(q[1]);
      if (q[4]) q[4] = w(q[4]);
      [0, 1, 3, 4].forEach((i) => {
        q[i] = c(q[i]);
      });
    });
  });
  LV[6] = L;
  /* table tag for the machine-code question of the final test */ (function () {
    const N = (x) => String(x).replace(/[\u0002\u0003]/g, ""),
      m = LV[6].find((x) => x.k == "q");
    if (!m) return;
    m.q.forEach((r) => {
      if (N(r[0]).indexOf("machine code 5B") >= 0) {
        while (r.length < 7) r.push(null);
        r[7] = "t:REG";
      }
    });
  })();
  /* keys the learner must press in the example steps (lesson index . step index): taken from the key words of each step */
  const KT = /^(RESET|EB|EW|ER|GO|TTY|NEXT|[0-9A-F])$/;
  L.forEach((m, i) => {
    if (m.k !== "e") return;
    m.s.forEach((t, j) => {
      const k = (t[2] || "").split(" ").filter((x) => KT.test(x));
      if (k.length) SQ["6." + i + "." + j] = k.join(" ");
    });
  });
  /* flags layer: explanation steps (concept/example, no keys to press) that talk about flags get the o:fl tag */
  L.forEach((m, i) => {
    if (m.k !== "c" && m.k !== "e") return;
    m.s.forEach((t, j) => {
      if (SQ["6." + i + "." + j]) return;
      if (/(^| )(f:[A-Z]{2}|r:FL)( |$)/.test(t[2])) t[2] = (t[2] + " o:fl").trim();
    });
  });
})();
/* levels 4-6 are defined after the first render: redraw the progress summary so it counts every level and lesson */ try {
  tmX();
} catch (e) {}
(() => {
  const B = document.getElementById("tbl"),
    bt = document.getElementById("tbtn"),
    W = document.getElementById("tmw");
  if (!B || !bt || !W) return;
  /* tablesInTests: keep false to hide the table button in final tests */ const TB_CFG = {
    tablesInTests: true,
  };
  const TP = {
    REG: "reg",
    MOD: "mod",
    RM: "rm",
    DW: "dw",
    HEX: "hex",
    ALG: "alg",
    MUL: "mul",
    DIV: "div",
    GRP: "grp",
  };
  let cur = null;
  const tabs = () => B.querySelectorAll(".tbt button");
  const tokens = (tags, pre) =>
    (tags || [])
      .filter((t) => typeof t === "string" && t.startsWith(pre))
      .map((t) => t.slice(pre.length).toUpperCase());
  const showTab = (t) => {
    const k = TP[t];
    if (!k) return;
    tabs().forEach((x) => x.setAttribute("aria-selected", String(x.dataset.t === k)));
    B.querySelectorAll(".tbp").forEach((p) => p.classList.toggle("on", p.dataset.p === k));
    drawFrames();
    mark();
  };
  const openPanel = (t) => {
    B.hidden = false;
    bt.setAttribute("aria-expanded", "true");
    if (t) showTab(t);
    drawFrames();
  };
  let FR = [];
  /* one orange frame around a whole row / column (measured from the cells, zoom-safe offsets); redrawn whenever the panel is shown or resized */ const drawFrames =
    () => {
      B.querySelectorAll(".tbfr").forEach((e) => e.remove());
      if (B.hidden) return;
      FR.forEach((e) => {
        let pn, cs, row;
        if (Array.isArray(e)) {
          const [tb, rw, col] = e;
          row = rw;
          pn = B.querySelector('.tbp[data-p="' + tb + '"]');
          if (!pn || !pn.classList.contains("on")) return;
          const t = pn.querySelector("table");
          const rows =
            row === "H"
              ? [t.tHead.rows[0]]
              : row === "*"
                ? [...t.rows]
                : [...t.tBodies[0].rows].filter(
                    (r) => r.cells[0].textContent.trim() === row || r.dataset.k === row,
                  );
          cs =
            col === "*"
              ? rows.flatMap((r) => [...r.cells])
              : rows.map((r) => r && r.cells[+col]).filter(Boolean);
        } else {
          pn = e.pn;
          if (!pn.classList.contains("on")) return;
          cs = e.cs;
        }
        if (!cs.length) return;
        const t = pn.querySelector("table");
        let l = 1e9,
          tp = 1e9,
          rg = 0,
          bt = 0;
        cs.forEach((c) => {
          l = Math.min(l, c.offsetLeft);
          tp = Math.min(tp, c.offsetTop);
          rg = Math.max(rg, c.offsetLeft + c.offsetWidth);
          bt = Math.max(bt, c.offsetTop + c.offsetHeight);
        });
        const d = document.createElement("i");
        d.className = "tbfr";
        d.style.cssText =
          "left:" +
          (t.offsetLeft + l) +
          "px;top:" +
          (t.offsetTop + tp) +
          "px;width:" +
          (rg - l) +
          "px;height:" +
          (bt - tp) +
          "px";
        if (pn.dataset.p === "dw" && row === "W") d.style.borderColor = "#3ddc97";
        pn.appendChild(d);
      });
    };
  const light = (regs, only) => {
    FR = [];
    B.querySelectorAll(".tbfr").forEach((e) => e.remove());
    B.querySelectorAll(".tbhl").forEach((e) => e.classList.remove("tbhl"));
    regs.forEach((r) =>
      B.querySelectorAll((only ? '.tbp[data-p="' + only + '"] ' : "") + '[data-r="' + r + '"]').forEach((e) =>
        e.classList.add("tbhl"),
      ),
    );
  };
  const shut = () => {
    hideTip();
    W.classList.remove("tb3");
    B.hidden = true;
    bt.setAttribute("aria-expanded", "false");
    light([]);
    cur = null;
  };
  /* auto-show: on by default. Holding the Tables button for 0.8 s hides the table and turns auto-show off (saved);
   a normal press on the button opens the table and turns auto-show back on */ let auto = true,
    lp = 0,
    lt = 0;
  try {
    auto = localStorage.getItem("m86tb") !== "0";
  } catch (e) {}
  const setAuto = (v) => {
    auto = v;
    bt.classList.toggle("off", !v);
    bt.title = v ? "" : LGx() ? "الجداول معطلة - اضغط لتفعيلها" : "Tables off - tap to turn on";
    try {
      localStorage.setItem("m86tb", v ? "1" : "0");
    } catch (e) {}
  };
  bt.style.userSelect = bt.style.webkitUserSelect = bt.style.webkitTouchCallout = "none";
  const LGx = () => document.documentElement.lang == "ar";
  const lpStop = () => {
    clearTimeout(lt);
    bt.classList.remove("lpd");
  };
  setAuto(auto);
  bt.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    lp = 0;
    lpStop();
    if (!auto) {
      lp = 1;
      openPanel(cur && cur.tab);
      setAuto(true);
      return;
    }
    bt.classList.add("lpd");
    lt = setTimeout(() => {
      lp = 1;
      bt.classList.remove("lpd");
      B.hidden = true;
      bt.setAttribute("aria-expanded", "false");
      setAuto(false);
    }, 800);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((n) => bt.addEventListener(n, lpStop));
  ["pointerup", "pointercancel"].forEach((n) =>
    bt.addEventListener(n, () =>
      setTimeout(() => {
        lp = 0;
      }, 0),
    ),
  );
  bt.addEventListener("contextmenu", (e) => e.preventDefault());
  /* one-time tip (shown once per device): how to hide the tables */ let tipT = 0;
  const hideTip = () => {
    clearTimeout(tipT);
    const d = document.getElementById("tbtip");
    if (d) d.classList.remove("on");
  };
  const tip = () => {
    let s = null;
    try {
      s = localStorage.getItem("m86tbh");
    } catch (e) {}
    if (s || !auto || B.hidden) return;
    let d = document.getElementById("tbtip");
    if (!d) {
      d = document.createElement("div");
      d.id = "tbtip";
      d.setAttribute("role", "status");
      B.insertBefore(d, B.firstChild);
    }
    d.textContent = LGx()
      ? "تلميح: اضغط مطولاً على زر «الجداول» لإخفاء هذا الجدول."
      : "Tip: press and hold the Tables button to hide this table.";
    d.dir = LGx() ? "rtl" : "ltr";
    d.classList.add("on");
    try {
      localStorage.setItem("m86tbh", "1");
    } catch (e) {}
    clearTimeout(tipT);
    tipT = setTimeout(hideTip, 7e3);
  };
  bt.addEventListener("pointerdown", hideTip);
  bt.onclick = () => {
    if (lp) {
      lp = 0;
      return;
    }
    const o = B.hidden;
    B.hidden = !o;
    bt.setAttribute("aria-expanded", String(o));
    if (o) {
      setAuto(true);
      drawFrames();
    }
  };
  tabs().forEach((b) => (b.onclick = () => showTab(Object.keys(TP).find((k) => TP[k] === b.dataset.t))));
  /* a small dot on a tab that has a highlight while another tab is on screen */ const mark = () => {
    B.querySelectorAll(".tbp").forEach((pn) => {
      const k = pn.dataset.p,
        has = !!pn.querySelector(".tbhl") || FR.some((e) => (Array.isArray(e) ? e[0] === k : e.pn === pn)),
        b = [...tabs()].find((x) => x.dataset.t === k);
      if (b) b.classList.toggle("hv", has && !pn.classList.contains("on"));
    });
  };
  const parseGs = (tags) =>
    (tags || [])
      .filter((t) => typeof t === "string" && t.slice(0, 2) === "g:")
      .map((t) => t.slice(2).split(":"));
  /* explicit g:<table>:<row>:<col> tags (row = code | H header | *, col = index | *): a whole row/column gets one frame, a single cell is framed on its own */ const applyGs =
    (gs) => {
      gs.forEach(([tb, row, col]) => {
        const pn = B.querySelector('.tbp[data-p="' + tb + '"]');
        if (!pn) return;
        if (tb === "hex") {
          FR.push({ pn, cs: [...pn.querySelectorAll('[data-x="' + row + '"]')] });
          return;
        }
        const rows =
          row === "H"
            ? [pn.querySelector("thead tr")]
            : row === "*"
              ? [...pn.querySelectorAll("tr")]
              : [...pn.querySelectorAll("tbody tr")].filter(
                  (r) => r.cells[0].textContent.trim() === row || r.dataset.k === row,
                );
        if (col === "*" || row === "*") FR.push([tb, row, col]);
        else
          rows.forEach((r) => {
            if (r && r.cells[+col]) r.cells[+col].classList.add("tbhl");
          });
      });
    };
  /* called at every step: level 3 only; exercises keep the panel closed and dark until Hint; concepts/examples open the tab and light the named registers */ window.tbSt =
    (tags, kind, lv, txt) => {
      document.documentElement.classList.toggle("tb5", lv == 5);
      if (lv != 3 && lv != 4 && lv != 5 && lv != 6) {
        shut();
        return;
      }
      if (kind == "q" && (!TB_CFG.tablesInTests || !tokens(tags, "t:")[0])) {
        shut();
        return;
      }
      if (lv >= 4 && lv <= 6 && !tokens(tags, "t:")[0]) {
        shut();
        return;
      }
      W.classList.add("tb3");
      const tab = tokens(tags, "t:")[0] || null;
      if (kind == "x") {
        cur = { tab, h: tokens(tags, "h:"), gs: parseGs(tags) };
        light([]);
        mark();
        return;
      }
      cur = { tab, h: [] };
      /* the REG table lights exactly the registers the step names (AL, AH, BX...), never their 16-bit parent: names are read from the step text */ const shownP =
          (B.querySelector(".tbp.on") || {}).dataset,
        eff = tab ? TP[tab] : shownP && shownP.p,
        gs = parseGs(tags),
        own = gs.some((x) => x[0] === eff);
      /* explicit g:<table>:<row>:<col> tags (row = code | H header | *, col = index | *) light the exact row / column / cell the step talks about; without them the names found in the text are lit */ light(
        !own && eff === "reg"
          ? [...new Set((txt || "").match(/\b(?:AX|BX|CX|DX|SP|BP|SI|DI|AL|BL|CL|DL|AH|BH|CH|DH)\b/g) || [])]
          : [],
      );
      applyGs(gs);
      drawFrames();
      if (tab) {
        if (auto) openPanel(tab);
        else showTab(tab);
      }
      tip();
      mark();
    };
  /* exercise hint: opens the first named table, lights the registers, and for memory operands also frames the MOD and R/M rows (the tabs that hold them get a dot) */ window.tbHint =
    (st) => {
      if (!cur) return;
      if (auto) openPanel(cur.tab);
      else if (cur.tab) showTab(cur.tab);
      if (st === 1) {
        light([]);
        drawFrames();
        mark();
        return;
      }
      const gs = cur.gs || [];
      light(cur.h, gs.some((x) => x[0] === "rm") ? "reg" : "");
      applyGs(gs);
      drawFrames();
      mark();
    };
  /* leaving a lesson (level = 0) closes everything */ window.tbHL = (_, lv) => {
    if (!lv) {
      shut();
      window.boHide && boHide();
    }
  };
  addEventListener("resize", drawFrames);
  if (window.ResizeObserver) new ResizeObserver(drawFrames).observe(B);
})();
(() => {
  const D = document.getElementById("dsp");
  if (!D) return;
  const box = document.createElement("div");
  box.id = "bo";
  box.setAttribute("aria-label", "Instruction bits");
  D.insertAdjacentElement("afterend", box);
  const RN = {
    0: ["AL", "CL", "DL", "BL", "AH", "CH", "DH", "BH"],
    1: ["AX", "CX", "DX", "BX", "SP", "BP", "SI", "DI"],
  };
  const EA = ["BX+SI", "BX+DI", "BP+SI", "BP+DI", "SI", "DI", "BP", "BX"];
  const hx = (v) => v.toString(16).toUpperCase().padStart(2, "0");
  const f = (n, bits, w, c, m) => ({ n, bits, w, c, m });
  /* decodes the MOV family from its bytes; every bit gets a name and a meaning */ function decode(bs) {
    if (!bs.length) return null;
    const b = bs[0],
      rows = [];
    let res = "",
      dl = "";
    if ((b & 252) === 136 || (b & 196) === 0) {
      const MN =
          (b & 252) === 136 ? "MOV" : ["ADD", "OR", "ADC", "SBB", "AND", "SUB", "XOR", "CMP"][(b >> 3) & 7],
        Dd = (b >> 1) & 1,
        W = b & 1;
      rows.push({
        v: b,
        f: [
          f("opcode", b >> 2, 6, "op", MN),
          f("D", Dd, 1, "d", Dd ? "to REG" : "from REG"),
          f("W", W, 1, "w", W ? "word" : "byte"),
        ],
      });
      if (bs.length < 2) return null;
      const m = bs[1],
        MOD = m >> 6,
        R = (m >> 3) & 7,
        RM = m & 7;
      rows.push({
        v: m,
        f: [
          f("MOD", MOD, 2, "mod", ["no disp", "+ 8-bit disp", "+ 16-bit disp", "register"][MOD]),
          f("REG", R, 3, "reg", RN[W][R]),
          f(
            "R/M",
            RM,
            3,
            "rm",
            MOD == 3
              ? RN[W][RM]
              : MOD == 0 && RM == 6
                ? "direct"
                : "[" + EA[RM] + (MOD == 1 ? "+D8" : MOD == 2 ? "+D16" : "") + "]",
          ),
        ],
      });
      const nd = MOD == 1 ? 1 : MOD == 2 || (MOD == 0 && RM == 6) ? 2 : 0;
      let k = 2;
      for (let i = 0; i < nd; i++, k++) {
        if (bs[k] === undefined) return null;
        rows.push({
          v: bs[k],
          f: [
            f(
              nd == 2 ? (i ? "disp hi" : "disp lo") : "disp",
              bs[k],
              8,
              "dsp",
              MOD == 0 ? "address" : MOD == 1 ? "added, 8-bit" : "added, 16-bit",
            ),
          ],
        });
      }
      const dv = nd == 1 ? bs[2] : nd == 2 ? bs[2] | (bs[3] << 8) : null,
        hv = (v, w) => v.toString(16).toUpperCase().padStart(w, "0");
      const reg = RN[W][R],
        addr =
          MOD == 0 && RM == 6
            ? "[" + hv(dv, 4) + "H]"
            : "[" + EA[RM] + (dv !== null ? "+" + hv(dv, nd == 1 ? 2 : 4) + "H" : "") + "]",
        rm = MOD == 3 ? RN[W][RM] : addr;
      res = Dd ? MN + " " + reg + "," + rm : MN + " " + rm + "," + reg;
      dl =
        dv === null ? "" : MOD == 0 && RM == 6 ? "[" + hv(dv, 4) + "H]" : "+" + hv(dv, nd == 1 ? 2 : 4) + "H";
    } else if ((b & 240) === 176) {
      const W = (b >> 3) & 1,
        R = b & 7;
      rows.push({
        v: b,
        f: [
          f("opcode", 11, 4, "op", "MOV imm"),
          f("W", W, 1, "w", W ? "word" : "byte"),
          f("REG", R, 3, "reg", RN[W][R]),
        ],
      });
      const n = W ? 2 : 1;
      for (let i = 0; i < n; i++) {
        if (bs[1 + i] === undefined) return null;
        rows.push({
          v: bs[1 + i],
          f: [f(n == 2 ? (i ? "imm hi" : "imm lo") : "imm", bs[1 + i], 8, "dsp", "value")],
        });
      }
      const iv = W ? bs[1] | (bs[2] << 8) : bs[1];
      dl =
        iv
          .toString(16)
          .toUpperCase()
          .padStart(W ? 4 : 2, "0") + "H";
      res = "MOV " + RN[W][R] + "," + dl;
    } else if ((b & 198) === 4) {
      const W = b & 1,
        MN = ["ADD", "OR", "ADC", "SBB", "AND", "SUB", "XOR", "CMP"][(b >> 3) & 7];
      rows.push({
        v: b,
        f: [f("opcode", b >> 1, 7, "op", MN + " acc"), f("W", W, 1, "w", W ? "word" : "byte")],
      });
      const n = W ? 2 : 1;
      for (let i = 0; i < n; i++) {
        if (bs[1 + i] === undefined) return null;
        rows.push({
          v: bs[1 + i],
          f: [f(n == 2 ? (i ? "imm hi" : "imm lo") : "imm", bs[1 + i], 8, "dsp", "value")],
        });
      }
      const iv = W ? bs[1] | (bs[2] << 8) : bs[1];
      dl =
        iv
          .toString(16)
          .toUpperCase()
          .padStart(W ? 4 : 2, "0") + "H";
      res = MN + " " + (W ? "AX" : "AL") + "," + dl;
    } else return null;
    return { rows, res, dl };
  }
  /* one bit as a small 7-segment digit: 1 lights segments b,c; 0 lights all but g */ const SEG = {
    a: "x=2 y=0 w=6 h=2",
    b: "x=8 y=2 w=2 h=5",
    c: "x=8 y=9 w=2 h=5",
    d: "x=2 y=14 w=6 h=2",
    e: "x=0 y=9 w=2 h=5",
    f: "x=0 y=2 w=2 h=5",
    g: "x=2 y=7 w=6 h=2",
  };
  const sev = (bit) => {
    const on = bit ? "bc" : "abcdef";
    return (
      '<svg class=sd viewBox="0 0 10 16" aria-hidden=true>' +
      Object.keys(SEG)
        .map((k) => {
          const p = SEG[k].split(" ").reduce((o, t) => {
            const [q, v] = t.split("=");
            o[q] = v;
            return o;
          }, {});
          return (
            '<rect class="' +
            (on.includes(k) ? "l" : "o") +
            '" x="' +
            p.x +
            '" y="' +
            p.y +
            '" width="' +
            p.w +
            '" height="' +
            p.h +
            '"/>'
          );
        })
        .join("") +
      "</svg>"
    );
  };
  const fieldHTML = (x) => {
    let d = "";
    for (let i = x.w - 1; i >= 0; i--) d += sev((x.bits >> i) & 1);
    return (
      '<div class="fg ' +
      x.c +
      '"><div class=fd>' +
      d +
      "</div><div class=fl>" +
      x.n +
      "</div><div class=fm>" +
      x.m +
      "</div></div>"
    );
  };
  const chip = (r) => {
    const x = r.f[0];
    return '<span class="ch ' + x.c + '"><i>' + x.n + "</i><b>" + hx(x.bits) + "</b></span>";
  };
  const byteRow = (r) => {
    const x = r.f[0];
    let d = "";
    for (let i = x.w - 1; i >= 0; i--) d += sev((x.bits >> i) & 1);
    return (
      '<div class="br ' +
      x.c +
      '"><i>' +
      x.n +
      "</i><div class=fd>" +
      d +
      "</div><b>" +
      hx(x.bits) +
      "</b></div>"
    );
  };
  /* displacement / immediate bytes: no labels, no bits, just the stored bytes as hex, low first: 00 + 05 */ const isD =
    (r) => /^(disp|imm)/.test(r.f[0].n);
  const dispLine = (rs, dl) =>
    "<div class=bd>" +
    rs.map((r) => "<b>" + hx(r.v) + "</b>").join("<span>+</span>") +
    (dl ? "<span>=</span><b class=bdv>" + dl + "</b>" : "") +
    "</div>";
  const colHTML = (t, r) =>
    "<div class=bc><div class=bt><span>" +
    t +
    "</span><b>" +
    hx(r.v) +
    "</b></div><div class=bg>" +
    r.f.map(fieldHTML).join("") +
    "</div></div>";
  /* opcode byte on the left, operand byte (MOD-REG-R/M, or the immediate value) on the right, side by side; extra disp bytes + the decoded instruction in a thin strip below */ function layout(
    d,
  ) {
    const rows = d.rows,
      L = rows[0];
    let right, ex;
    if (rows[1] && rows[1].f[0].n === "MOD") {
      right = colHTML("OPERAND", rows[1]);
      ex = rows.slice(2);
    } else {
      right =
        '<div class=bc><div class=bt><span>OPERAND</span></div><div class="bg bv">' +
        (rows.length > 1 ? dispLine(rows.slice(1), d.dl) : "<i>-</i>") +
        "</div></div>";
      ex = [];
    }
    const dr = ex.filter(isD);
    return (
      "<div class=bw>" +
      colHTML("OPCODE", L) +
      right +
      "</div><div class=bf>" +
      (dr.length ? dispLine(dr, d.dl) : "") +
      "<span class=bres>" +
      d.res +
      "</span></div>"
    );
  }
  /* box sits exactly over the display; the display grows just enough so nothing needs scrolling */
  /* the panel covers the 7-segment display AND the ADDRESS/DATA DISPLAY labels under it, without moving anything else; if the content is taller it is scaled down to fit */ function place() {
    if (!box.classList.contains("on")) return;
    const lb = document.querySelector(".kit .lb"),
      top = D.offsetTop,
      w = D.offsetWidth,
      avail = (lb ? lb.offsetTop + lb.offsetHeight : top + D.offsetHeight) - top,
      inn = box.firstElementChild;
    if (!inn) return;
    box.style.top = top + "px";
    box.style.left = D.offsetLeft + "px";
    box.style.width = w + "px";
    box.style.height = avail + "px";
    inn.style.transform = "";
    inn.style.width = w - 14 + "px";
    const need = inn.offsetHeight,
      room = avail - 12,
      k = need > room ? Math.max(0.5, room / need) : 1;
    if (k < 1) {
      inn.style.width = (w - 14) / k + "px";
      inn.style.transform = "scale(" + k + ")";
      inn.style.transformOrigin = "0 0";
    }
  }
  window.boSt = (tags, kind) => {
    if (boStBefore.some((f) => f(tags, kind))) return;
    const t = (tags || []).find((x) => typeof x === "string" && x.startsWith("b:"));
    if (!t || (kind !== "c" && kind !== "e")) {
      boHide();
      return;
    }
    const bs = t
      .slice(2)
      .split("-")
      .map((h) => parseInt(h, 16));
    const d = decode(bs);
    if (!d) {
      boHide();
      return;
    }
    box.innerHTML = "<div id=boi>" + layout(d) + "</div>";
    D.classList.add("bx");
    box.classList.add("on");
    place();
  };
  window.boMc = (el) => {
    box.innerHTML = "";
    const w = document.createElement("div");
    w.id = "boi";
    w.appendChild(el);
    box.appendChild(w);
    D.classList.add("bx");
    box.classList.add("on");
    place();
  };
  window.boHide = () => {
    box.classList.remove("on");
    box.innerHTML = "";
    D.classList.remove("bx");
  };
  if (window.ResizeObserver) new ResizeObserver(place).observe(D);
  addEventListener("resize", place);
})();
/* TABLES-BESIDE-KIT: on wide screens (>=820px, same breakpoint as the two-column layout) the tables panel moves to the top of the right column, next to the trainer kit; on narrow screens it returns between the board and the keys */
(function () {
  const B = document.getElementById("tbl"),
    K = document.getElementById("keys"),
    A = document.querySelector("main>aside");
  if (!B || !K || !A) return;
  const mq = matchMedia("(min-width:820px)"),
    put = () => {
      if (mq.matches) {
        if (B.parentNode !== A) A.insertBefore(B, A.firstChild);
      } else if (B.parentNode !== K.parentNode) K.parentNode.insertBefore(B, K);
      document.documentElement.classList.toggle("tbs", mq.matches);
      dispatchEvent(new Event("resize"));
    };
  mq.addEventListener ? mq.addEventListener("change", put) : mq.addListener(put);
  put();
})();
/* ===== Level 4: flags layer over the 7-segment display (like level 3's bits layer). It shows only on explanation steps about flags and disappears on every other step ===== */
(() => {
  const H = document.documentElement,
    bo = window.boSt,
    mc = window.boMc;
  if (!bo || !mc) return;
  if (!document.getElementById("tke-fx-css")) {
    const s = document.createElement("style");
    s.id = "tke-fx-css";
    s.textContent =
      "#bo .fxh{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:10px;letter-spacing:.02em;font-weight:800}" +
      "#bo .fxh b{font-size:12px;color:var(--ffl);letter-spacing:0}#bo .fxh span{opacity:.85}" +
      "#bo .fxl{display:flex;gap:8px;font-size:9px;letter-spacing:0;font-weight:700;opacity:.9}#bo .fxl i{font-style:normal}#bo .fxl .st{color:var(--fst)}#bo .fxl .ct{color:var(--fct)}" +
      "#bo .fxr{display:grid;grid-template-columns:repeat(16,1fr);gap:2px}" +
      "#bo .fxc{--c:var(--fno);display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;padding:2px 0;border-radius:3px;border:1px solid #ffffff1f;background:#ffffff0a}" +
      "[data-theme=light] #bo .fxc{border-color:#16233d26;background:#16233d0a}" +
      "#bo .fxc i{font-style:normal;font-weight:800;font-size:10px;line-height:1.15;color:var(--c)}#bo .fxc b{font-size:9px;font-weight:600;color:var(--fno);line-height:1.2}" +
      "#bo .fxc.st{--c:var(--fst)}#bo .fxc.ct{--c:var(--fct)}" +
      "#bo .fxc.on{opacity:1;border-color:#fb923c;background:#fb923c33;box-shadow:0 0 5px #fb923c99}#bo .fxc.on i{color:var(--fon)}#bo .fxc.on b{color:inherit}" +
      "#bo .fxd{display:flex;gap:4px;min-width:0}" +
      "#bo .fxf{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px;padding:2px 4px;border-radius:5px;background:#ffffff0a;border-inline-start:2px solid #fb923c}" +
      "[data-theme=light] #bo .fxf{background:#16233d0a}" +
      "#bo .fxf b{font-size:11px;color:var(--fon)}#bo .fxf span{font-size:10px;font-weight:800}#bo .fxf em{font-style:normal;font-size:10px;opacity:.85;line-height:1.2}" +
      "#bo .fxn{display:flex;flex-wrap:wrap;gap:3px 6px;font-size:10px}#bo .fxn span{padding:1px 5px;border-radius:4px;border:1px solid #fb923c;white-space:nowrap}#bo .fxn b{color:var(--fon);margin-inline-end:3px}";
    document.head.appendChild(s);
  }
  const N = { 11: "OF", 10: "DF", 9: "IF", 8: "TF", 7: "SF", 6: "ZF", 4: "AF", 2: "PF", 0: "CF" },
    CT = { DF: 1, IF: 1, TF: 1 };
  const I = {
    CF: [
      "Carry",
      "Carry",
      "Carry out of an addition, or a borrow in a subtraction (unsigned).",
      "حمل خارج من الجمع أو استلاف في الطرح (بلا إشارة).",
    ],
    PF: [
      "Parity",
      "Parity",
      "1 = the low byte has an even number of 1s.",
      "1 = عدد الواحدات في البايت الأدنى زوجي.",
    ],
    AF: [
      "Auxiliary carry",
      "Auxiliary carry",
      "Carry or borrow between bit 3 (4th bit) and bit 4 (5th bit). Bits start at 0.",
      "حمل أو استلاف بين البت 3 (الرابع) والبت 4 (الخامس). الترقيم يبدأ من 0.",
    ],
    ZF: ["Zero", "Zero", "1 = the result is zero.", "1 = الناتج يساوي صفراً."],
    SF: [
      "Sign",
      "Sign",
      "Copy of the top bit: 1 = negative (signed).",
      "نسخة من البت الأعلى: 1 = سالب (بإشارة).",
    ],
    OF: [
      "Overflow",
      "Overflow",
      "A signed result does not fit in the register.",
      "النتيجة ذات الإشارة لا تتسع في المسجل.",
    ],
    TF: ["Trap", "Trap", "1 = single-step mode.", "1 = التنفيذ خطوة بخطوة."],
    DF: ["Direction", "Direction", "0 = SI/DI count up, 1 = count down.", "0 = يزيد SI وDI، 1 = ينقصان."],
    IF: [
      "Interrupt",
      "Interrupt",
      "1 = maskable interrupts are allowed.",
      "1 = السماح بالمقاطعات القابلة للحجب.",
    ],
  };
  const build = (fl) => {
    const a = H.lang == "ar" ? 1 : 0,
      all = !fl.length,
      box = document.createElement("div"),
      /* a name of several words, such as "Auxiliary carry", stays in one piece */
      T = (x) =>
        a ? x.replace(/[A-Za-z0-9][A-Za-z0-9\-\/+]*(?: [A-Za-z0-9\-\/+]+)*/g, "\u2066$&\u2069") : x;
    box.className = "fx";
    let h =
      "<div class=fxh><b>FL</b><span" +
      (a ? " dir=rtl" : "") +
      ">" +
      (a ? T("مسجل flags · 16 بت") : "FLAG register · 16 bits") +
      "</span><div class=fxl><i class=st>● " +
      "Status flags" +
      "</i><i class=ct>● " +
      "Control flags" +
      "</i></div></div><div class=fxr>";
    for (let b = 15; b >= 0; b--) {
      const n = N[b];
      h +=
        '<div class="fxc' +
        (n ? (CT[n] ? " ct" : " st") + (all || fl.indexOf(n) >= 0 ? " on" : "") : "") +
        '"><i>' +
        (n || "·") +
        "</i><b>" +
        b +
        "</b></div>";
    }
    h += "</div>";
    const L = fl.filter((f) => I[f]);
    if (L.length && L.length <= 3)
      h +=
        '<div class=fxd dir="' +
        (a ? "rtl" : "ltr") +
        '">' +
        L.map(
          (f) =>
            "<div class=fxf><b>" +
            f +
            "</b><span>" +
            T(I[f][a]) +
            "</span><em>" +
            T(I[f][2 + a]) +
            "</em></div>",
        ).join("") +
        "</div>";
    else if (L.length)
      h +=
        '<div class=fxn dir="' +
        (a ? "rtl" : "ltr") +
        '">' +
        L.map((f) => "<span><b>" + f + "</b>" + T(I[f][a]) + "</span>").join("") +
        "</div>";
    box.innerHTML = h;
    return box;
  };
  boStBefore.push((tags, kind) => {
    const t = tags || [];
    if ((kind !== "c" && kind !== "e") || t.indexOf("o:fl") < 0) return;
    mc(build(t.filter((x) => /^f:/.test(x)).map((x) => x.slice(2))));
    return true;
  });
})();
tmS();
/*lz*/ window.__lz && window.__lz("edu");

/* ===== Level 7 (Experiment 7): logic instructions. NOT, AND, OR, XOR, shifts, rotates, TEST ===== */
(function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,\[\] ']*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "\u2066$&\u2069");
  const S = (e, a, t) => [e, w(a), t || ""];
  /* demo step: put v in register reg (0 AX, 1 BX), execute the bytes, then wait for a tap on that register */
  const D = (e, a, reg, v, b, cf) => {
    const s = S(e, a, "r:" + ["AX", "BX"][reg]);
    s.d = { reg, v, b, cf };
    return s;
  };
  const C = (en, ar, s) => ({ k: "c", t: [en, w(ar)], s });
  LV[7] = [
    C("NOT", "الأمر NOT", [
      S(
        "NOT inverts every bit: 0 becomes 1 and 1 becomes 0. It takes one operand and does not affect the flags.",
        "الأمر NOT يعكس كل بت: الصفر يصير واحداً والواحد يصير صفراً. له معامل واحد ولا يؤثر في الـflags.",
      ),
      D(
        "AX = 0035 and NOT AL was executed. Tap AX to see which bits flipped: 35 becomes CA.",
        "AX = 0035 وتم تنفيذ NOT AL. اضغط على AX لترى البتات التي انعكست: 35 تصير CA.",
        0,
        0x35,
        [0xf6, 0xd0],
      ),
      S(
        "No mask is needed: NOT always flips the whole operand. Shortcut: each hex digit becomes F minus the digit, so 3 gives C and 5 gives A. To flip only some digits use XOR.",
        "لا يحتاج NOT إلى Mask لأنه يعكس المعامل كله. طريقة سريعة: كل digit يصير F ناقص قيمته، فالـ3 تعطي C والـ5 تعطي A. ولعكس أجزاء محددة فقط نستعمل XOR.",
      ),
    ]),
    C("AND and its mask", "الأمر AND وطريقة إيجاد الـMask", [
      S(
        "AND gives 1 only when both bits are 1. The result goes to the destination. It clears CF and OF and updates ZF, SF and PF.",
        "الأمر AND يعطي 1 فقط عندما يكون البتان 1. تُخزن النتيجة في الوجهة، ويصفّر CF وOF ويحدّث ZF وSF وPF.",
      ),
      S(
        "Use AND to clear. In the mask, write F over every digit you want to keep and 0 over every digit you want to clear.",
        "نستعمل AND للتصفير. في الـMask اكتب F مقابل كل digit تريد إبقاءه، و0 مقابل كل digit تريد تصفيره.",
      ),
      S(
        "Digits are counted from the right. To clear the second digit of AX: keep, keep, clear, keep. So the mask is FF0F.",
        "نعدّ الـdigits من اليمين. لتصفير الـdigit الثاني من AX: إبقاء، إبقاء، تصفير، إبقاء. إذن الـMask هو FF0F.",
      ),
      D(
        "AX = 3AF5 and AND AX,FF0F was executed. Tap AX: only the second digit was cleared, giving 3A05.",
        "AX = 3AF5 وتم تنفيذ AND AX,FF0F. اضغط على AX: تصفّر الـdigit الثاني فقط فصارت النتيجة 3A05.",
        0,
        0x3af5,
        [0x25, 0x0f, 0xff],
      ),
      S(
        "For single bits: write 16 ones, put 0 at each bit to clear (bit 0 is on the right), then group by 4. Clearing bit 3 gives 1111 1111 1111 0111 = FFF7.",
        "للبتات المفردة: اكتب 16 واحداً، وضع 0 مكان كل بت تريد تصفيره (البت 0 في أقصى اليمين)، ثم قسّمها أربعات. تصفير البت 3 يعطي 1111 1111 1111 0111 = FFF7.",
      ),
    ]),
    C("OR and its mask", "الأمر OR وطريقة إيجاد الـMask", [
      S(
        "OR gives 1 when either bit is 1. It clears CF and OF and updates ZF, SF and PF.",
        "الأمر OR يعطي 1 إذا كان أحد البتين 1. يصفّر CF وOF ويحدّث ZF وSF وPF.",
      ),
      S(
        "Use OR to set bits to 1. In the mask, 0 keeps a digit and F turns all its four bits into 1.",
        "نستعمل OR لجعل البتات 1. في الـMask الصفر يُبقي الـdigit كما هو، وF يجعل بتاته الأربعة كلها 1.",
      ),
      S(
        "To make the second digit F: write 0 everywhere and F in the second place from the right: 00F0. For single bits put 1 at each wanted bit: bits 0 and 4 give 0011.",
        "لجعل الـdigit الثاني F: اكتب أصفاراً وضع F في الموضع الثاني من اليمين: 00F0. وللبتات المفردة ضع 1 مكان كل بت مطلوب: البتان 0 و4 يعطيان 0011.",
      ),
      D(
        "AX = 1234 and OR AX,00F0 was executed. Tap AX: the result is 12F4.",
        "AX = 1234 وتم تنفيذ OR AX,00F0. اضغط على AX: النتيجة 12F4.",
        0,
        0x1234,
        [0x0d, 0xf0, 0],
      ),
    ]),
    C("XOR and its mask", "الأمر XOR وطريقة إيجاد الـMask", [
      S(
        "XOR gives 1 when the two bits differ. It clears CF and OF and updates ZF, SF and PF.",
        "الأمر XOR يعطي 1 عندما يختلف البتان. يصفّر CF وOF ويحدّث ZF وSF وPF.",
      ),
      S(
        "Use XOR to flip. In the mask, 0 keeps a bit and 1 flips it. To flip the second digit the mask is 00F0.",
        "نستعمل XOR لعكس البتات. في الـMask الصفر يُبقي البت و1 يعكسه. لعكس الـdigit الثاني يكون الـMask هو 00F0.",
      ),
      D(
        "AX = 1234 and XOR AX,00F0 was executed. Tap AX: 3 became C, giving 12C4.",
        "AX = 1234 وتم تنفيذ XOR AX,00F0. اضغط على AX: صارت الـ3 تساوي C والنتيجة 12C4.",
        0,
        0x1234,
        [0x35, 0xf0, 0],
      ),
      D(
        "BX = ABCD and XOR BX,BX was executed. Tap BX: equal bits always give 0, so BX is cleared.",
        "BX = ABCD وتم تنفيذ XOR BX,BX. اضغط على BX: البتات المتساوية تعطي 0 دائماً فيتصفّر BX.",
        1,
        0xabcd,
        [0x31, 0xdb],
      ),
    ]),
    C("SHR", "الأمر SHR", [
      S(
        "SHR shifts all bits to the right. A 0 enters from the left and the bit that leaves on the right goes to CF. Each shift divides an unsigned number by 2.",
        "الأمر SHR يزيح كل البتات إلى اليمين. يدخل 0 من اليسار، والبت الخارج من اليمين يذهب إلى CF. كل إزاحة تقسم العدد بدون إشارة على 2.",
      ),
      D(
        "AL = 2D and SHR AL,1 was executed. Tap AX: AL becomes 16 and CF = 1.",
        "AL = 2D وتم تنفيذ SHR AL,1. اضغط على AX: صار AL = 16 وCF = 1.",
        0,
        0x2d,
        [0xd0, 0xe8],
      ),
      S(
        "To read one digit, clear the others with AND, then shift it to the right. For the second digit: AND AX,00F0 then MOV CL,4 then SHR AX,CL. One hex digit = 4 shifts.",
        "لقراءة digit واحد: صفّر الباقي بـAND ثم أزحه إلى اليمين. للـdigit الثاني: AND AX,00F0 ثم MOV CL,4 ثم SHR AX,CL. كل digit يساوي 4 إزاحات.",
      ),
    ]),
    C("SHL", "الأمر SHL", [
      S(
        "SHL shifts all bits to the left. A 0 enters from the right and the leftmost bit goes to CF. Each shift multiplies by 2. On the 8086 a count above 1 must be put in CL.",
        "الأمر SHL يزيح كل البتات إلى اليسار. يدخل 0 من اليمين، والبت الأيسر يذهب إلى CF. كل إزاحة تضرب في 2. في 8086 إذا كان العدد أكبر من 1 يجب وضعه في CL.",
      ),
      D(
        "BL = 0B, then MOV CL,2 and SHL BL,CL were executed. Tap BX: BL becomes 2C (0B times 4).",
        "BL = 0B ثم نُفذ MOV CL,2 وSHL BL,CL. اضغط على BX: صار BL = 2C أي 0B مضروباً في 4.",
        1,
        0x0b,
        [0xb1, 2, 0xd2, 0xe3],
      ),
      S(
        "A shift can build a mask: 1 shifted left n times has only bit n set. Shifting 000F left 4 times gives 00F0, the mask of the second digit.",
        "يمكن بناء الـMask بالإزاحة: الرقم 1 بعد إزاحته n مرة لليسار يكون فيه البت n فقط. وإزاحة 000F أربع مرات تعطي 00F0 وهو Mask الـdigit الثاني.",
      ),
    ]),
    C("ROR and ROL", "الأمران ROR وROL", [
      S(
        "Rotate loses no bits: the bit that leaves one side returns on the other. CF is not part of the loop, but it receives a copy of that bit.",
        "التدوير لا يضيّع أي بت: البت الخارج من جهة يعود من الجهة الأخرى. الـCF ليس جزءاً من الحلقة لكنه يستلم نسخة من ذلك البت.",
      ),
      D(
        "AL = 35 and ROR AL,1 was executed. Tap AX: AL becomes 9A and CF = 1.",
        "AL = 35 وتم تنفيذ ROR AL,1. اضغط على AX: صار AL = 9A وCF = 1.",
        0,
        0x35,
        [0xd0, 0xc8],
      ),
      D(
        "AL = C3 and ROL AL,1 was executed. Tap AX: the left bit returned on the right, AL = 87 and CF = 1.",
        "AL = C3 وتم تنفيذ ROL AL,1. اضغط على AX: البت الأيسر عاد من اليمين فصار AL = 87 وCF = 1.",
        0,
        0xc3,
        [0xd0, 0xc0],
      ),
      S(
        "No mask is needed here, only a count. Rotating a byte 4 times (CL = 4) swaps its two digits.",
        "لا نحتاج Mask هنا بل عدد المرات فقط. تدوير البايت 4 مرات (CL = 4) يبدّل الـdigits مع بعضهما.",
      ),
    ]),
    C("RCR and RCL", "الأمران RCR وRCL", [
      S(
        "RCR and RCL rotate through CF: CF is part of the loop. The old CF enters the register and the bit that leaves becomes the new CF.",
        "الأمران RCR وRCL يدوّران عبر CF فيكون جزءاً من الحلقة: قيمة CF القديمة تدخل المسجل، والبت الخارج يصير CF الجديد.",
      ),
      D(
        "CF = 1, AL = 34 and RCR AL,1 was executed. Tap AX: CF entered from the left, AL = 9A and CF = 0.",
        "CF = 1 وAL = 34 وتم تنفيذ RCR AL,1. اضغط على AX: دخل CF من اليسار فصار AL = 9A وCF = 0.",
        0,
        0x34,
        [0xd0, 0xd8],
        1,
      ),
      D(
        "CF = 0, AL = 9A and RCL AL,1 was executed. Tap AX: AL = 34 and CF = 1.",
        "CF = 0 وAL = 9A وتم تنفيذ RCL AL,1. اضغط على AX: صار AL = 34 وCF = 1.",
        0,
        0x9a,
        [0xd0, 0xd0],
        0,
      ),
    ]),
    C("TEST and its mask", "الأمر TEST وطريقة إيجاد الـMask", [
      S(
        "TEST does an AND but does not store the result. Only the flags change.",
        "الأمر TEST يعمل AND لكن لا يخزن النتيجة، فتتغير الـflags فقط.",
      ),
      S(
        "In the mask put 1 at each bit you want to check and 0 elsewhere. Bit 2 gives 0000 0100 = 04. The second digit of AX gives 00F0. ZF = 1 means all checked bits are 0.",
        "في الـMask ضع 1 مكان كل بت تريد فحصه و0 في الباقي. البت 2 يعطي 0000 0100 = 04، والـdigit الثاني من AX يعطي 00F0. إذا كان ZF = 1 فكل البتات المفحوصة أصفار.",
      ),
      D(
        "AL = 35 and TEST AL,04 was executed. Tap AX: AL is still 35. Bit 2 is 1, so ZF = 0.",
        "AL = 35 وتم تنفيذ TEST AL,04. اضغط على AX: بقي AL = 35. البت 2 يساوي 1 لذلك ZF = 0.",
        0,
        0x35,
        [0xa8, 0x04],
      ),
    ]),
    /* exercises 1-4: enter at 0600, run, answer */
    ...(() => {
      const x = (e, a, tag, he, ha, ck, mc) =>
        mc ? [e, w(a), tag, he, w(ha), "", mc] : [e, w(a), tag, he, w(ha), ck];
      const ex = (n, en, ar, qe, qa, asm, hex, res, mcs) => {
        const b = hex.replace(/ /g, ""),
          list = asm.join("\n");
        return {
          k: "x",
          t: ["Exercise " + n + ": " + en, w("تمرين " + n + ": " + ar)],
          s: [
            x(
              "Question: " + qe + "\nEnter at 0600:\n" + list,
              "السؤال: " + qa + "\nأدخل عند 0600:\n" + list,
              "EB",
              "Bytes: " + hex,
              "البايتات: " + hex,
              "P0600=" + b,
            ),
            x(
              "Run it: TTY, GO, 600, TTY. Expected: " + res.replace(/&/g, ", "),
              "شغّله: TTY ثم GO ثم 600 ثم TTY. المتوقع: " + res.replace(/&/g, "، "),
              "r:AX r:BX",
              "TTY, GO, 6, 0, 0, TTY",
              "TTY ثم GO ثم 6 ثم 0 ثم 0 ثم TTY",
              res,
            ),
            ...mcs.map((m) => x(m[0], m[1], "r:FL", m[2], m[3], "", m[4])),
          ],
        };
      };
      return [
        ex(
          1,
          "NOT",
          "الأمر NOT",
          "load 55 into AL, apply NOT and copy the result to BL.",
          "حمّل 55 في AL ثم طبّق NOT وانسخ النتيجة إلى BL.",
          ["MOV AL,55", "NOT AL", "MOV BL,AL", "HLT"],
          "B0 55 F6 D0 8A D8 CC",
          "BL=AA",
          [
            [
              "What is the result of NOT on 55?",
              "ما نتيجة NOT على 55؟",
              "F minus each digit.",
              "اطرح كل digit من F.",
              ["AA", "55", "AB"],
            ],
          ],
        ),
        ex(
          2,
          "AND",
          "الأمر AND",
          "load 3AF5 into AX and apply AND AX,0F0F.",
          "حمّل 3AF5 في AX ثم طبّق AND AX,0F0F.",
          ["MOV AX,3AF5", "AND AX,0F0F", "HLT"],
          "B8 F5 3A 25 0F 0F CC",
          "AX=0A05",
          [
            [
              "Which bits remain set?",
              "أي البتات بقيت 1؟",
              "Write 0A05 in binary.",
              "اكتب 0A05 بالثنائي.",
              ["Bits 0, 2, 9, 11", "Bits 0, 2, 8, 10", "Bits 1, 3, 9, 11"],
            ],
          ],
        ),
        ex(
          3,
          "XOR",
          "الأمر XOR",
          "load 1234 into BX, keep a copy in CX, then clear BX using XOR only.",
          "حمّل 1234 في BX واحفظ نسخة في CX ثم صفّر BX باستعمال XOR فقط.",
          ["MOV BX,1234", "MOV CX,BX", "XOR BX,BX", "HLT"],
          "BB 34 12 8B CB 31 DB CC",
          "BX=0000&CX=1234",
          [
            [
              "Why is XOR BX,BX preferred over MOV BX,0?",
              "لماذا نفضل XOR BX,BX على MOV BX,0؟",
              "Compare the number of bytes.",
              "قارن عدد البايتات.",
              ["It is shorter (2 bytes, not 3)", "It keeps the flags unchanged", "It also clears CX"],
            ],
          ],
        ),
        ex(
          4,
          "SHR",
          "الأمر SHR",
          "load 40 into AL and apply SHR AL,1.",
          "حمّل 40 في AL ثم طبّق SHR AL,1.",
          ["MOV AL,40", "SHR AL,1", "HLT"],
          "B0 40 D0 E8 CC",
          "AL=20&CF=0",
          [
            [
              "What is the new value of AL?",
              "ما القيمة الجديدة لـAL؟",
              "One right shift divides by 2.",
              "إزاحة واحدة لليمين تقسم على 2.",
              ["20", "80", "04"],
            ],
            [
              "What is the value of CF?",
              "ما قيمة CF؟",
              "CF takes the old bit 0.",
              "يأخذ CF قيمة البت 0 القديم.",
              ["0", "1", "It does not change"],
            ],
          ],
        ),
        ex(
          5,
          "SHL",
          "الأمر SHL",
          "load 12 into BL and shift it left twice using CL.",
          "حمّل 12 في BL وأزحه إلى اليسار مرتين باستعمال CL.",
          ["MOV BL,12", "MOV CL,2", "SHL BL,CL", "HLT"],
          "B3 12 B1 02 D2 E3 CC",
          "BL=48&CF=0",
          [
            [
              "What is the final value of BL?",
              "ما القيمة النهائية لـBL؟",
              "Multiply 12H by 4.",
              "اضرب 12H في 4.",
              ["48", "24", "90"],
            ],
          ],
        ),
        ex(
          6,
          "ROR",
          "الأمر ROR",
          "load 81 into AL and apply ROR AL,1.",
          "حمّل 81 في AL ثم طبّق ROR AL,1.",
          ["MOV AL,81", "ROR AL,1", "HLT"],
          "B0 81 D0 C8 CC",
          "AL=C0&CF=1",
          [
            [
              "How does the most significant bit change?",
              "كيف يتغير البت الأعلى (MSB)؟",
              "81 = 1000 0001. Bit 0 returns on the left.",
              "81 = 1000 0001، والبت 0 يعود من اليسار.",
              ["It receives the old bit 0, which is 1", "It becomes 0", "It receives the old CF"],
            ],
          ],
        ),
        ex(
          7,
          "ROL",
          "الأمر ROL",
          "load 12 into AL and apply ROL AL,1.",
          "حمّل 12 في AL ثم طبّق ROL AL,1.",
          ["MOV AL,12", "ROL AL,1", "HLT"],
          "B0 12 D0 C0 CC",
          "AL=24&CF=0",
          [
            [
              "What happens to CF?",
              "ماذا يحدث لـCF؟",
              "CF gets a copy of the old bit 7.",
              "يستلم CF نسخة من البت 7 القديم.",
              ["It becomes 0, the old bit 7", "It becomes 1", "ROL never changes CF"],
            ],
          ],
        ),
        ex(
          8,
          "RCR",
          "الأمر RCR",
          "set CF with STC, load 40 into AL and apply RCR AL,1.",
          "اجعل CF = 1 بالأمر STC ثم حمّل 40 في AL وطبّق RCR AL,1.",
          ["STC", "MOV AL,40", "RCR AL,1", "HLT"],
          "F9 B0 40 D0 D8 CC",
          "AL=A0&CF=0",
          [
            [
              "How does CF participate in the rotation?",
              "كيف يشارك CF في التدوير؟",
              "40 became A0.",
              "القيمة 40 صارت A0.",
              [
                "Old CF enters bit 7 and old bit 0 goes to CF",
                "Old CF enters bit 0",
                "CF stays outside the rotation",
              ],
            ],
          ],
        ),
        ex(
          9,
          "RCL",
          "الأمر RCL",
          "clear CF with CLC, load 20 into AL and apply RCL AL,1.",
          "صفّر CF بالأمر CLC ثم حمّل 20 في AL وطبّق RCL AL,1.",
          ["CLC", "MOV AL,20", "RCL AL,1", "HLT"],
          "F8 B0 20 D0 D0 CC",
          "AL=40&CF=0",
          [
            [
              "How is CF affected?",
              "كيف يتأثر CF؟",
              "Look at the old bit 7 of 20.",
              "انظر إلى البت 7 القديم في 20.",
              ["It takes the old bit 7, so it stays 0", "It becomes 1", "It enters bit 7"],
            ],
          ],
        ),
        ex(
          10,
          "TEST",
          "الأمر TEST",
          "load 0A into AL and execute TEST AL,02.",
          "حمّل 0A في AL ثم نفّذ TEST AL,02.",
          ["MOV AL,0A", "TEST AL,02", "HLT"],
          "B0 0A A8 02 CC",
          "AL=0A&ZF=0",
          [
            [
              "Does the value of AL change?",
              "هل تتغير قيمة AL؟",
              "TEST does not store the result.",
              "الأمر TEST لا يخزن النتيجة.",
              ["No, it stays 0A", "Yes, it becomes 02", "Yes, it becomes 00"],
            ],
            [
              "Which flag shows the result?",
              "أي flag نفحصه لمعرفة النتيجة؟",
              "It tells whether the result is zero.",
              "يخبرنا هل النتيجة صفر.",
              ["ZF", "CF", "OF"],
            ],
          ],
        ),
        ex(
          11,
          "even or odd",
          "زوجي أم فردي",
          "test the number 07 in AL. BL = 00 means even and BL = 01 means odd.",
          "افحص العدد 07 في AL، حيث BL = 00 تعني زوجي وBL = 01 تعني فردي.",
          ["MOV AL,07", "MOV BL,00", "TEST AL,01", "JZ +2", "MOV BL,01", "HLT"],
          "B0 07 B3 00 A8 01 74 02 B3 01 CC",
          "BL=01",
          [
            [
              "Which mask checks even or odd?",
              "ما الـMask الذي يفحص زوجي أم فردي؟",
              "Only bit 0 decides.",
              "البت 0 هو الذي يحدد.",
              ["01", "10", "80"],
            ],
          ],
        ),
        ex(
          12,
          "bit masking",
          "التحكم بالبتات",
          "starting with AL = AA, set bits 0, 2, 4, clear bits 1, 3 and keep the others.",
          "ابدأ بـAL = AA ثم اجعل البتات 0 و2 و4 تساوي 1 وصفّر البتين 1 و3 وأبقِ الباقي.",
          ["MOV AL,AA", "OR AL,15", "AND AL,F5", "HLT"],
          "B0 AA 0C 15 24 F5 CC",
          "AL=B5",
          [
            [
              "Why is the AND mask F5?",
              "لماذا Mask الأمر AND هو F5؟",
              "Put 0 only at bits 1 and 3.",
              "ضع 0 في البتين 1 و3 فقط.",
              ["It has 0 only at bits 1 and 3", "It has 1 only at bits 1 and 3", "It sets bits 0, 2 and 4"],
            ],
          ],
        ),
      ];
    })(),
    {
      k: "q",
      t: ["Final test", w("الاختبار النهائي")],
      q: [
        [
          "NOT changes the flags.",
          "الأمر NOT يغيّر الـflags.",
          false,
          "NOT affects no flags.",
          "الأمر NOT لا يؤثر في الـflags.",
        ],
        [
          "Which mask clears the third digit of AX with AND?",
          "ما الـMask الذي يصفّر الـdigit الثالث من AX باستعمال AND؟",
          null,
          "Count from the right: 0 in the third place, F elsewhere.",
          "نعدّ من اليمين: 0 في الموضع الثالث وF في الباقي.",
          ["F0FF", "0F00", "FF0F"],
        ],
        [
          "Which instruction sets bit 7 of AL without changing the others?",
          "أي أمر يجعل البت 7 في AL يساوي 1 دون تغيير الباقي؟",
          null,
          "OR with 80 sets bit 7 only.",
          "الأمر OR مع 80 يضبط البت 7 فقط.",
          ["OR AL,80", "AND AL,80", "XOR AL,7F"],
        ],
        [
          "Which mask flips only the low digit of AL?",
          "ما الـMask الذي يعكس الـdigit الأدنى من AL فقط؟",
          null,
          "XOR flips where the mask has 1.",
          "الأمر XOR يعكس حيث يكون في الـMask واحد.",
          ["0F", "F0", "FF"],
        ],
        [
          "TEST stores the result in the destination.",
          "الأمر TEST يخزن النتيجة في الوجهة.",
          false,
          "Only the flags change.",
          "تتغير الـflags فقط.",
        ],
        ["RCL rotates through the Carry Flag.", "الأمر RCL يدوّر عبر الـCarry Flag.", true],
        [
          "AL = 08. What is AL after SHR AL,1?",
          "إذا كان AL = 08 فما قيمته بعد SHR AL,1؟",
          null,
          "A right shift divides by 2.",
          "الإزاحة لليمين تقسم على 2.",
          ["04", "10", "84"],
        ],
        [
          "Write at 0A00 and run: MOV AX,1234 then AND AX,FF0F then HLT. AX must become 1204.",
          "اكتب عند 0A00 وشغّل: MOV AX,1234 ثم AND AX,FF0F ثم HLT. يجب أن يصبح AX = 1204.",
          null,
          "B8 34 12, 25 0F FF, CC.",
          "B8 34 12 ثم 25 0F FF ثم CC.",
          "AX=1204&P0A00=B83412250FFFCC",
        ],
        [
          "Write at 0A00 and run: MOV AL,00 then one OR instruction that sets bits 0 and 7, then HLT.",
          "اكتب عند 0A00 وشغّل: MOV AL,00 ثم أمر OR واحداً يضبط البتين 0 و7 ثم HLT.",
          null,
          "B0 00, 0C 81, CC.",
          "B0 00 ثم 0C 81 ثم CC.",
          "AL=81&P0A00=B0000C81CC",
        ],
      ].map((r) => {
        r[1] = w(r[1]);
        if (r[4]) r[4] = w(r[4]);
        return r;
      }),
    },
  ];
  const cur = () => PL && PL.lv === 7 && PL.it.s && PL.it.s[PL.i];
  const lock = () => {
    const s = cur();
    if (s && s.d && !(PL.tp || {})[PL.i]) g("tkn").disabled = true;
  };
  const exec = (d) => {
    if (run) return;
    const cs = s[1],
      at = 0x3000;
    d.b.forEach((x, i) => wb(at + i, x));
    rset(d.reg, d.v);
    if (d.cf != null) F = (F & ~1) | d.cf;
    s[1] = 0;
    ip = at;
    for (let i = 0; i < 4 && ip < at + d.b.length; i++) step();
    s[1] = cs;
    ui();
  };
  const hideBits = (d) => {
    if (d.b[0] === 0xa8) {
      const x = document.querySelector(".bfx");
      if (x) x.click();
    }
  };
  tmStAfter.push(() => {
    const c = cur();
    if (c && c.d) {
      exec(c.d);
      hideBits(c.d);
      lock();
    }
  });
  tmUlAfter.push(lock);
  document.addEventListener(
    "click",
    (e) => {
      const el = e.target.closest && e.target.closest("#regs>div"),
        c = cur();
      if (!el || !c || !c.d) return;
      if ([...el.parentNode.children].indexOf(el) !== c.d.reg) return;
      (PL.tp = PL.tp || {})[PL.i] = 1;
      setTimeout(() => hideBits(c.d), 0);
      tmUl(PL);
    },
    true,
  );
  try {
    tmX();
  } catch (e) {}
})();

/* ===== Level 8 (Experiment 8): jump instructions. The Assembly editor is called in place of the keypad ===== */
(function () {
  const R = /[A-Za-z0-9](?:[A-Za-z0-9\-\/+=,:\[\] '\u00d7]*[A-Za-z0-9\]])?/g,
    w = (x) => x.replace(R, "\u2066$&\u2069");
  /* S: explanation step, c = code shown in the editor. st: exercise step. ty: typed test question */
  const S = (e, a, c) => {
    const s = [e, w(a), ""];
    if (c != null) s.c = c;
    return s;
  };
  const st = (e, a, he, ha, ck, c) => {
    const s = [e, w(a), "", he, w(ha), ck];
    if (c != null) s.c = c;
    return s;
  };
  const ty = (e, a, he, ha, ck, c, an) => {
    const r = [e, a, null, he, ha, ck];
    r.c = c;
    if (an) r.a = an;
    return r;
  };
  const C = (en, ar, s) => ({ k: "c", t: [en, w(ar)], s });
  const X = (n, en, ar, s) => ({ k: "x", t: ["Exercise " + n + ": " + en, w("تمرين " + n + ": " + ar)], s });
  const Ln = (n, e, a, c) => {
    const s = S(e, a, c);
    s.l = n;
    return s;
  };
  const CODE1 = "MOV AL,1\nJMP END\nMOV AL,2\nEND:\nHLT",
    CODE2 = "MOV AL,1\nMOV BL,0\nDEC AL\nJZ END\nMOV BL,9\nEND:\nHLT";
  const CODE4 = "MOV AL,4\nMOV BL,0\nL1:\nADD BL,5\nDEC AL\nJZ DONE\nJMP L1\nDONE:\nMOV AL,BL\nHLT";
  const LOOP = "MOV AL,4\nMOV BL,0\nL1:\nADD BL,5\nDEC AL\nJNZ L1\nMOV AL,BL\nHLT";
  LV[8] = [
    C("Numbers in the editor", "الأرقام في المحرر", [
      S(
        "On the kit every number is hex, so the lab sheet writes 1234 or F6 without any mark. In this editor a plain number is decimal: 10 means ten.",
        "على الكيت كل الأرقام بنظام Hex، لذلك تكتب ورقة المختبر 1234 أو F6 دون أي علامة. أما في هذا المحرر فالرقم العادي عشري: 10 تعني عشرة.",
        "MOV AL,10\nMOV BL,10h\nHLT",
      ),
      Ln(
        1,
        "Line 1: MOV AL,10 is decimal ten. The byte is 0A.",
        "السطر 1: الأمر MOV AL,10 يعني عشرة بالعشري. البايت هو 0A.",
      ),
      Ln(
        2,
        "Line 2: MOV BL,10h is hex 10, which is sixteen. For a hex number add h at the end.",
        "السطر 2: الأمر MOV BL,10h يعني 10 بنظام Hex أي ستة عشر. لكتابة رقم Hex أضف h في نهايته.",
      ),
      S(
        "If the hex number starts with a letter, put 0 before it, or the editor takes it for a name. So F6 is written 0F6h and 1234 is written 1234h.",
        "إذا بدأ رقم Hex بحرف فضع 0 قبله، وإلا ظنه المحرر اسماً. فتُكتب F6 هكذا: 0F6h، وتُكتب 1234 هكذا: 1234h.",
        "MOV AL,0F6h\nMOV BX,1234h\nHLT",
      ),
    ]),
    C("JMP and labels", "الأمر JMP والـLabels", [
      S(
        "Goal: make the program skip one instruction every time, without testing anything. For this we use JMP, an unconditional jump: it always jumps, whatever the flags are. We will follow this program line by line.",
        "الهدف: أن يتخطى البرنامج أمراً معيناً في كل مرة دون فحص أي شرط. لذلك نستعمل JMP وهي قفزة غير مشروطة: تقفز دائماً مهما كانت قيم الـflags. سنتابع هذا البرنامج سطراً سطراً.",
        CODE1,
      ),
      Ln(
        1,
        "Line 1: MOV AL,1 (bytes B0 01) loads 1 into AL. This is the value we want to keep.",
        "السطر 1: الأمر MOV AL,1 (البايتات B0 01) يحمّل 1 في AL. هذه هي القيمة التي نريد الاحتفاظ بها.",
      ),
      Ln(
        2,
        "Line 2: JMP END (EB 02). The CPU asks no question: it jumps to END. The assembler turned the label END into the distance 02, which means: skip the next 2 bytes.",
        "السطر 2: الأمر JMP END (البايتات EB 02). لا يسأل المعالج أي سؤال بل يقفز إلى END. حوّل الـAssembler الـLabel إلى المسافة 02 ومعناها: تخطَّ البايتين التاليين.",
      ),
      Ln(
        3,
        "Line 3: MOV AL,2 (B0 02) is exactly 2 bytes long, so it is the instruction that gets skipped. It never runs, so AL is not overwritten and stays 1.",
        "السطر 3: الأمر MOV AL,2 (البايتات B0 02) طوله بايتان بالضبط، فهو الأمر الذي يتم تخطيه. لا يُنفَّذ أبداً فلا تُكتب القيمة 2 في AL ويبقى AL = 1.",
      ),
      Ln(
        4,
        "Line 4: END: is a label, not an instruction. It has no bytes; it only names the place where the program continues.",
        "السطر 4: END: هو Label وليس أمراً. لا بايتات له، بل يسمّي المكان الذي يتابع منه البرنامج.",
      ),
      Ln(
        5,
        "Line 5: HLT (F4) stops the program with AL = 1. In real programs JMP is used to go back to the start of a loop or to jump over a block of code. Tap Hex to see all the bytes.",
        "السطر 5: الأمر HLT (البايت F4) يوقف البرنامج وAL = 1. في البرامج الحقيقية يُستعمل JMP للعودة إلى بداية حلقة أو لتخطي مقطع كامل. اضغط على Hex لترى كل البايتات.",
      ),
    ]),
    C("Conditional jumps", "القفزات المشروطة", [
      S(
        "A conditional jump does not decide by itself. It reads a flag that the previous instruction has just set. If the condition is true it jumps; otherwise the next instruction runs.",
        "القفزة المشروطة لا تقرر بنفسها، بل تقرأ flag ضبطه الأمر السابق للتو. إذا تحقق الشرط تقفز، وإلا يُنفَّذ الأمر التالي.",
      ),
      S(
        "JZ jumps if ZF = 1 (the last result was zero) and JNZ if ZF = 0. JC jumps if CF = 1 (carry or borrow) and JNC if CF = 0.",
        "الأمر JZ يقفز إذا كان ZF = 1 (أي أن آخر نتيجة كانت صفراً) والأمر JNZ إذا كان ZF = 0. والأمر JC يقفز إذا كان CF = 1 (حمل أو استلاف) والأمر JNC إذا كان CF = 0.",
      ),
      S(
        "JS jumps if SF = 1 (negative result) and JNS if SF = 0. JP jumps if PF = 1 (even number of 1 bits) and JNP if PF = 0.",
        "الأمر JS يقفز إذا كان SF = 1 (نتيجة سالبة) والأمر JNS إذا كان SF = 0. والأمر JP يقفز إذا كان PF = 1 (عدد البتات 1 زوجي) والأمر JNP إذا كان PF = 0.",
      ),
      S(
        "Conditional jumps summary (each jumps when):\n• JZ: ZF = 1 (result is zero)\n• JNZ: ZF = 0\n• JC: CF = 1 (carry or borrow)\n• JNC: CF = 0\n• JS: SF = 1 (negative result)\n• JNS: SF = 0",
        "ملخص القفزات المشروطة (تقفز عندما):\n• JZ: ZF = 1 (النتيجة صفر)\n• JNZ: ZF = 0\n• JC: CF = 1 (حمل أو استلاف)\n• JNC: CF = 0\n• JS: SF = 1 (نتيجة سالبة)\n• JNS: SF = 0",
      ),
      S(
        "Goal: add 9 to BL only if the counter is not zero. The decision depends on the result of DEC AL, so the jump must come right after it.",
        "الهدف: أن نضيف 9 إلى BL فقط إذا لم يكن العداد صفراً. القرار يعتمد على نتيجة DEC AL، لذلك يجب أن تأتي القفزة بعدها مباشرة.",
        CODE2,
      ),
      Ln(
        1,
        "Line 1: MOV AL,1 (B0 01) loads the counter with 1.",
        "السطر 1: الأمر MOV AL,1 (البايتات B0 01) يحمّل العداد بالقيمة 1.",
      ),
      Ln(
        2,
        "Line 2: MOV BL,0 (B3 00) clears BL. At the end, BL = 0 means line 5 was skipped and BL = 9 means it ran.",
        "السطر 2: الأمر MOV BL,0 (البايتات B3 00) يصفّر BL. في النهاية BL = 0 يعني أن السطر 5 تم تخطيه، وBL = 9 يعني أنه نُفِّذ.",
      ),
      Ln(
        3,
        "Line 3: DEC AL (FE C8) subtracts 1, so AL = 0. A zero result sets ZF = 1. This flag will be tested by the next line, so no arithmetic instruction should come in between.",
        "السطر 3: الأمر DEC AL (البايتات FE C8) يطرح 1 فيصير AL = 0. النتيجة الصفرية تضبط ZF = 1. سيفحص السطر التالي هذا الـflag، لذلك لا يجوز أن يفصل بينهما أمر حسابي.",
      ),
      Ln(
        4,
        "Line 4: JZ END (74 02) asks: is ZF = 1? Yes, the counter reached zero, so the condition is satisfied and the CPU jumps to END, skipping the 2 bytes of line 5.",
        "السطر 4: الأمر JZ END (البايتات 74 02) يسأل: هل ZF = 1؟ نعم، لأن العداد وصل إلى الصفر، فيتحقق الشرط ويقفز المعالج إلى END متخطياً بايتَي السطر 5.",
      ),
      Ln(
        5,
        "Line 5: MOV BL,9 (B3 09) is skipped, so BL stays 0. Had the counter been 2, DEC AL would give 1, ZF = 0, the condition would be false, and this line would run.",
        "السطر 5: الأمر MOV BL,9 (البايتات B3 09) يُتخطى فيبقى BL = 0. لو كان العداد 2 لأعطى DEC AL القيمة 1 فيصير ZF = 0 ولا يتحقق الشرط، ويُنفَّذ هذا السطر.",
      ),
      Ln(6, "Line 6: END: is a label (no bytes).", "السطر 6: END: هو Label ولا بايتات له."),
      Ln(
        7,
        "Line 7: HLT (F4) stops the program. Result: AL = 0 and BL = 0.",
        "السطر 7: الأمر HLT (البايت F4) يوقف البرنامج. النتيجة: AL = 0 وBL = 0.",
      ),
    ]),
    C("Loop with JNZ: 4 x 5", "حلقة بـ JNZ: 4×5", [
      S(
        "Goal: compute 4×5 using only addition. Since 4×5 = 5+5+5+5, we must repeat 'add 5' four times. A loop does this: AL is the counter (rounds left), BL collects the sum, and the loop repeats while the counter is not zero.",
        "الهدف: حساب 4×5 باستعمال الجمع فقط. بما أن 4×5 = 5+5+5+5 فعلينا تكرار عملية «أضف 5» أربع مرات. تؤدي الحلقة ذلك: AL هو العداد (عدد الدورات المتبقية)، وBL يجمع الناتج، وتتكرر الحلقة ما دام العداد لا يساوي صفراً.",
        LOOP,
      ),
      Ln(
        1,
        "Line 1: MOV AL,4 (B0 04) sets the counter: four rounds are needed (the 4 in 4×5).",
        "السطر 1: الأمر MOV AL,4 (البايتات B0 04) يضبط العداد: نحتاج أربع دورات (الرقم 4 في 4×5).",
      ),
      Ln(
        2,
        "Line 2: MOV BL,0 (B3 00) sets the sum to zero before anything is added.",
        "السطر 2: الأمر MOV BL,0 (البايتات B3 00) يجعل المجموع صفراً قبل أن نضيف أي شيء.",
      ),
      Ln(
        3,
        "Line 3: L1: marks the start of the loop (no bytes). Every round comes back to this point.",
        "السطر 3: L1: يحدد بداية الحلقة (لا بايتات له). وتعود كل دورة إلى هذه النقطة.",
      ),
      Ln(
        4,
        "Line 4: ADD BL,5 (80 C3 05) adds 5 to the sum: BL = BL + 5. This is the work done in each round.",
        "السطر 4: الأمر ADD BL,5 (البايتات 80 C3 05) يضيف 5 إلى المجموع: BL = BL + 5. هذا هو العمل الذي تؤديه كل دورة.",
      ),
      Ln(
        5,
        "Line 5: DEC AL (FE C8) uses up one round: AL = AL - 1. It also sets the flags: ZF = 1 only when AL has become 0.",
        "السطر 5: الأمر DEC AL (البايتات FE C8) يستهلك دورة واحدة: AL = AL - 1. ويضبط أيضاً الـflags: لا يصير ZF = 1 إلا عندما يصبح AL صفراً.",
      ),
      Ln(
        6,
        "Line 6: JNZ L1 (75 F9) asks: is ZF = 0, meaning rounds are left? If yes, jump back to L1. If not, go on to line 7. It uses the flag set by DEC AL on line 5.",
        "السطر 6: الأمر JNZ L1 (البايتات 75 F9) يسأل: هل ZF = 0 أي أنه بقيت دورات؟ إذا نعم يقفز للخلف إلى L1، وإذا لا يتابع إلى السطر 7. وهو يستعمل الـflag الذي ضبطه DEC AL في السطر 5.",
      ),
      Ln(
        6,
        "Round by round (AL, BL, ZF): 1) 3, 5, 0 jump back. 2) 2, A, 0 jump back. 3) 1, F, 0 jump back. 4) 0, 14, 1 no jump: the loop ends. (BL is in hex.)",
        "دورة بعد دورة (AL ثم BL ثم ZF): 1) ‏3 و5 و0 يقفز للخلف. 2) ‏2 وA و0 يقفز للخلف. 3) ‏1 وF و0 يقفز للخلف. 4) ‏0 و14 و1 لا يقفز: تنتهي الحلقة. (قيم BL بالـhex.)",
      ),
      Ln(
        7,
        "Line 7: MOV AL,BL (8A C3) runs only after the fourth round, when ZF = 1 made JNZ fall through. It copies the result: AL = 14 hex = 20 decimal = 4×5.",
        "السطر 7: الأمر MOV AL,BL (البايتات 8A C3) لا يُنفَّذ إلا بعد الدورة الرابعة، عندما يصير ZF = 1 فلا يقفز الأمر JNZ. ينسخ النتيجة: AL = 14 hex = 20 بالعشري = 4×5.",
      ),
      Ln(8, "Line 8: HLT (F4) stops the program.", "السطر 8: الأمر HLT (البايت F4) يوقف البرنامج."),
      S(
        "How does JNZ know where L1 is? In the bytes it is 75 F9. F9 is -7: from the end of the jump, go back 7 bytes (ADD 3 + DEC 2 + JNZ 2) and you reach L1. Check it in the Hex tab.",
        "كيف يعرف JNZ مكان L1؟ في البايتات هو 75 F9. والقيمة F9 تساوي -7: من نهاية أمر القفز ارجع 7 بايتات (ADD ثلاثة + DEC اثنان + JNZ اثنان) فتصل إلى L1. تحقق من ذلك في تبويب Hex.",
      ),
    ]),
    C("Loop with JZ: exit", "حلقة بـ JZ: الخروج", [
      S(
        "Same goal, different style: now we leave the loop with JZ. While the counter is not zero the loop continues; when it reaches zero, ZF = 1 and JZ jumps out to the end. This needs two jumps: JZ to exit and JMP to repeat.",
        "الهدف نفسه بأسلوب مختلف: نخرج الآن من الحلقة بالأمر JZ. ما دام العداد لا يساوي صفراً تستمر الحلقة، وعندما يصل إلى الصفر يصير ZF = 1 فيقفز JZ إلى النهاية. يلزمنا قفزتان: JZ للخروج وJMP للتكرار.",
        CODE4,
      ),
      Ln(
        1,
        "Line 1: MOV AL,4 (B0 04): the counter = 4 rounds.",
        "السطر 1: الأمر MOV AL,4 (البايتات B0 04): العداد = 4 دورات.",
      ),
      Ln(
        2,
        "Line 2: MOV BL,0 (B3 00): the sum starts at zero.",
        "السطر 2: الأمر MOV BL,0 (البايتات B3 00): المجموع يبدأ من الصفر.",
      ),
      Ln(
        3,
        "Line 3: L1: the start of the loop. JMP will return here.",
        "السطر 3: L1: بداية الحلقة، وإليها سيعود JMP.",
      ),
      Ln(
        4,
        "Line 4: ADD BL,5 (80 C3 05): add 5 to the sum.",
        "السطر 4: الأمر ADD BL,5 (البايتات 80 C3 05): أضف 5 إلى المجموع.",
      ),
      Ln(
        5,
        "Line 5: DEC AL (FE C8): one round less. When AL reaches 0 the result is zero, so ZF = 1.",
        "السطر 5: الأمر DEC AL (البايتات FE C8): دورة أقل. وعندما يصل AL إلى 0 تكون النتيجة صفراً فيصير ZF = 1.",
      ),
      Ln(
        6,
        "Line 6: JZ DONE (74 02) asks: is ZF = 1? While AL is 3, 2, 1 the answer is no, so it does not jump and line 7 runs. When AL = 0 the answer is yes and it jumps forward to DONE, skipping line 7 (2 bytes).",
        "السطر 6: الأمر JZ DONE (البايتات 74 02) يسأل: هل ZF = 1؟ ما دام AL يساوي 3 ثم 2 ثم 1 فالجواب لا، فلا يقفز وينفَّذ السطر 7. وعندما يصير AL = 0 يكون الجواب نعم فيقفز للأمام إلى DONE متخطياً السطر 7 (بايتان).",
      ),
      Ln(
        7,
        "Line 7: JMP L1 (EB F7) is the unconditional jump that repeats the loop: it goes back 9 bytes to L1. It runs after rounds 1 to 3 and is skipped in round 4.",
        "السطر 7: الأمر JMP L1 (البايتات EB F7) هو القفزة غير المشروطة التي تكرر الحلقة: يرجع 9 بايتات إلى L1. يُنفَّذ بعد الدورات 1 إلى 3 ويُتخطى في الدورة 4.",
      ),
      Ln(
        8,
        "Line 8: DONE: is the exit of the loop (a label, no bytes).",
        "السطر 8: DONE: هو مخرج الحلقة (Label بلا بايتات).",
      ),
      Ln(
        9,
        "Line 9: MOV AL,BL (8A C3) copies the result: AL = 14 hex = 20 decimal.",
        "السطر 9: الأمر MOV AL,BL (البايتات 8A C3) ينسخ النتيجة: AL = 14 hex = 20 بالعشري.",
      ),
      Ln(
        10,
        "Line 10: HLT (F4) stops. The JNZ version needs one jump; this one needs two, but it shows JZ and JMP working together.",
        "السطر 10: الأمر HLT (البايت F4) يوقف البرنامج. نسخة JNZ تحتاج قفزة واحدة وهذه تحتاج قفزتين، لكنها تُظهر عمل JZ وJMP معاً.",
      ),
    ]),
    X(1, "even number", "عدد زوجي", [
      st(
        "Write a program: if AL is even, increase it by one; otherwise end. Use AL = 4, then press Assemble & Run. Expected AL = 05.",
        "اكتب برنامجاً: إذا كان AL زوجياً زِده واحداً، وإلا انتهِ. استعمل AL = 4 ثم اضغط Assemble & Run. المتوقع AL = 05.",
        "TEST AL,1 sets ZF = 1 for an even number. Then JNZ END, INC AL, END:, HLT.",
        "الأمر TEST AL,1 يعطي ZF = 1 للعدد الزوجي. ثم JNZ END ثم INC AL ثم END: ثم HLT.",
        "AL=05",
        "MOV AL,4\n",
      ),
      st(
        "Now change the first line to MOV AL,7 and run again. An odd number must stay as it is: AL = 07.",
        "غيّر الآن السطر الأول إلى MOV AL,7 وشغّل من جديد. يجب أن يبقى العدد الفردي كما هو: AL = 07.",
        "Same program, only the first line changes.",
        "البرنامج نفسه، يتغير السطر الأول فقط.",
        "AL=07",
      ),
    ]),
    X(2, "positive or negative", "موجب أو سالب", [
      st(
        "Write a program: if AL is positive, multiply it by 3; otherwise add 5. Use AL = 4. Expected AL = 0C.",
        "اكتب برنامجاً: إذا كان AL موجباً اضربه في 3، وإلا أضف 5. استعمل AL = 4. المتوقع AL = 0C.",
        "TEST AL,AL then JS NEG. Positive: MOV BL,AL, ADD AL,BL twice, JMP END. NEG: ADD AL,5. END: HLT.",
        "الأمر TEST AL,AL ثم JS NEG. للموجب: MOV BL,AL ثم ADD AL,BL مرتين ثم JMP END. وفي NEG: ADD AL,5. ثم END: HLT.",
        "AL=0C",
        "MOV AL,4\n",
      ),
      st(
        "Change the first line to MOV AL,0F6h (F6 in hex, a negative number) and run again. Expected AL = FB.",
        "غيّر السطر الأول إلى MOV AL,0F6h (أي F6 بنظام Hex، وهو عدد سالب) وشغّل من جديد. المتوقع AL = FB.",
        "0F6h is F6 in hex: h marks a hex number, and the 0 is needed because it starts with a letter. F6 + 5 = FB.",
        "0F6h هو F6 بنظام Hex: الحرف h علامة Hex، والصفر لازم لأن الرقم يبدأ بحرف. F6 + 5 = FB.",
        "AL=FB",
      ),
    ]),
    {
      k: "q",
      t: ["Final test", w("الاختبار النهائي")],
      q: [
        [
          "JMP depends on a flag.",
          "الأمر JMP يعتمد على flag.",
          false,
          "JMP is unconditional.",
          "الأمر JMP غير مشروط.",
        ],
        [
          "Run MOV AL,2 then DEC AL then JZ END then ADD AL,5 then END: then HLT. What is AL at the end?",
          "نفّذ MOV AL,2 ثم DEC AL ثم JZ END ثم ADD AL,5 ثم END: ثم HLT. كم تساوي قيمة AL في النهاية؟",
          null,
          "DEC AL gives 1, so ZF = 0. Does JZ jump?",
          "الأمر DEC AL يعطي 1 فيكون ZF = 0. هل يقفز JZ؟",
          ["06", "01", "07"],
        ],
        [
          "In a conditional jump, if the condition is not met, the CPU does not jump and runs the next instruction.",
          "في القفزة المشروطة، إذا لم يتحقق الشرط فلا يقفز المعالج وينفّذ الأمر الذي يليها مباشرة.",
          true,
          "The jump is ignored and the program continues in order.",
          "تُهمَل القفزة ويتابع البرنامج بالترتيب.",
        ],
        [
          "Which instruction jumps when CF = 1?",
          "أي أمر يقفز عندما يكون CF = 1؟",
          null,
          "C stands for Carry.",
          "الحرف C يعني Carry.",
          ["JC", "JNC", "JZ"],
        ],
        [
          "DEC AL gives 0. Which jump is taken?",
          "نتج 0 من DEC AL. أي قفزة تُنفَّذ؟",
          null,
          "The result is zero, so ZF = 1.",
          "النتيجة صفر إذن ZF = 1.",
          ["JZ", "JNZ", "JS"],
        ],
        [
          "Which flag does JS test?",
          "أي flag يفحصه JS؟",
          null,
          "S stands for Sign.",
          "الحرف S يعني Sign.",
          ["SF", "ZF", "PF"],
        ],
        [
          "Run MOV AL,1 then JMP END then MOV AL,2 then END: then HLT. What is AL at the end?",
          "نفّذ MOV AL,1 ثم JMP END ثم MOV AL,2 ثم END: ثم HLT. كم تساوي قيمة AL في النهاية؟",
          null,
          "JMP always jumps, so the line between it and END never runs.",
          "الأمر JMP يقفز دائماً، فلا يُنفَّذ السطر الواقع بينه وبين END.",
          ["01", "02", "03"],
        ],
        ty(
          "Complete the loop so that BL = 06: add the jump back to L1, then HLT.",
          "أكمل الحلقة ليصير BL = 06: أضف القفز إلى L1 ثم HLT.",
          "JNZ L1, then HLT.",
          "JNZ L1 ثم HLT.",
          "BL=06",
          "MOV AL,3\nMOV BL,0\nL1:\nADD BL,2\nDEC AL\n",
          "JNZ L1\nHLT",
        ),
        ty(
          "Add JZ END so MOV BL,9 is skipped, then END: and HLT. BL must stay 07.",
          "أضف JZ END ليُتخطى MOV BL,9 ثم END: وHLT. يجب أن يبقى BL = 07.",
          "DEC AL gives 0, so JZ jumps.",
          "الأمر DEC AL يعطي 0 فيقفز JZ.",
          "BL=07",
          "MOV AL,1\nMOV BL,7\nDEC AL\n",
          "JZ END\nMOV BL,9\nEND:\nHLT",
        ),
      ].map((r) => {
        r[1] = w(r[1]);
        if (r[4]) r[4] = w(r[4]);
        return r;
      }),
    },
  ];
  /* "Numbers in the editor" was added at the start of the level: move the saved progress one place down */
  if (!LS("m86m8")) {
    [
      [DN, "m86d"],
      [XP, "m86x"],
    ].forEach(([o, name]) => {
      for (let i = LV[8].length - 2; i >= 0; i--) {
        if (!("8." + i in o)) continue;
        o["8." + (i + 1)] = o["8." + i];
        delete o["8." + i];
      }
      LS(name, JSON.stringify(o));
    });
    LS("m86m8", "1");
  }
  /* ---- the Assembly editor replaces the keypad while a Level 8 item is open ---- */
  const g = (i) => document.getElementById(i),
    H = document.documentElement,
    card = document.querySelector(".card.asm"),
    t = g("asm"),
    keys = g("keys");
  if (!card || !t || !keys) return;
  const slot = document.createElement("div");
  slot.id = "ed8";
  keys.before(slot);
  const hl = document.createElement("div");
  hl.id = "ed8hl";
  t.closest(".ed").appendChild(hl);
  const mark = (n) => {
    if (!n) {
      hl.style.display = "none";
      return;
    }
    const cs = getComputedStyle(t),
      h = parseFloat(cs.lineHeight) || 20.8,
      pd = parseFloat(cs.paddingTop) || 12;
    hl.style.cssText = "display:block;top:" + (pd + (n - 1) * h - t.scrollTop) + "px;height:" + h + "px";
  };
  /* level 8 has its own dock of four round keycaps, outside the editor card, so no screen layout can move or add buttons */
  const K = {
    asr: ["M13 3 5 13h6l-1 8 8-11h-6z", "Assemble & Run", "تجميع وتشغيل"],
    asp: ["M5 5l10 7-10 7zM19 5v14", "Step", "خطوة"],
    ast: ["M7 7h10v10H7z", "Stop", "إيقاف"],
    asx: ["M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5", "Clear", "مسح"],
  };
  const bar = document.createElement("div");
  bar.id = "ed8bar";
  bar.innerHTML = Object.keys(K)
    .map(
      (k) =>
        "<button type=button data-d=" +
        k +
        "><i><svg viewBox='0 0 24 24' aria-hidden=true><path d='" +
        K[k][0] +
        "'/></svg></i><span dir=auto></span></button>",
    )
    .join("");
  const btn = (k) => bar.querySelector("[data-d=" + k + "]");
  /* Clear asks once: the first press arms it, the second clears through the editor's own button (so Undo history stays) */
  let armed = 0;
  const copy = () => {
    const a = H.lang == "ar";
    for (const k in K) {
      const b = btn(k),
        o = g(k);
      b.lastChild.textContent = k == "asx" && armed ? (a ? "تأكيد المسح" : "Confirm") : K[k][a ? 2 : 1];
      b.disabled = k == "asx" ? t.readOnly || !t.value : !o || o.disabled;
    }
    btn("asx").classList.toggle("arm", !!armed);
  };
  const disarm = () => {
    clearTimeout(armed);
    armed = 0;
    copy();
  };
  bar.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const k = b.dataset.d,
      x = g(k);
    if (!x) return;
    if (k != "asx") {
      disarm();
      x.click();
      setTimeout(copy, 80);
      return;
    }
    if (!armed) {
      armed = setTimeout(disarm, 3000);
      copy();
      return;
    }
    disarm();
    g("ast") && g("ast").click();
    x.click();
    x.click();
    copy();
  };
  t.addEventListener("input", () => {
    if (bar.isConnected) disarm();
  });
  let xo = null;
  let on = 0,
    rd = 0,
    li = null,
    home = null,
    stash = "",
    open0 = false;
  const tb = (k) => {
    card.dataset.tab = k;
    document
      .querySelectorAll("#astabs button")
      .forEach((b) => b.setAttribute("aria-selected", b.dataset.k == k));
  };
  const enter = () => {
    if (on) return;
    on = 1;
    home = { p: card.parentNode, n: card.nextSibling };
    open0 = card.open;
    stash = t.value;
    slot.appendChild(card);
    slot.prepend(bar);
    copy();
    (xo = new MutationObserver(copy)).observe(H, { attributes: true, attributeFilter: ["lang"] });
    ["asr", "asp", "ast"].forEach(
      (k) => g(k) && xo.observe(g(k), { attributes: true, attributeFilter: ["disabled"] }),
    );
    card.open = true;
    H.dataset.ed8 = 1;
    t.value = "";
    tb("c");
  };
  const exit = () => {
    if (!on) return;
    on = 0;
    li = null;
    mark(0);
    delete H.dataset.ed8;
    bar.remove();
    disarm();
    if (xo) {
      xo.disconnect();
      xo = null;
    }
    t.readOnly = false;
    home.p.insertBefore(card, home.n);
    card.open = open0;
    t.value = stash;
    t.dispatchEvent(new Event("input", { bubbles: true }));
    card.dataset.tab = matchMedia("(min-width:1000px) and (orientation:landscape)").matches ? "all" : "c";
  };
  const put = (c, ro) => {
    t.readOnly = ro;
    copy();
    if (c != null) {
      t.value = c;
      t.dispatchEvent(new Event("input", { bubbles: true }));
      setTimeout(() => {
        if (c) g("asb").click();
        copy();
      }, 60);
    }
  };
  tmStAfter.push(() => {
    const p = PL;
    if (!p) return;
    if (p.lv !== 8) {
      exit();
      return;
    }
    const s = (p.it.k == "q" ? p.it.q : p.it.s)[p.i],
      go = () => {
        if (PL !== p || p.lv !== 8) return;
        enter();
        const hid = p.it.k == "q" && !p.qt;
        H.dataset.ed8 = hid ? "q" : "1";
        if (hid) {
          mark(0);
          return;
        }
        const fresh = li !== p.it;
        li = p.it;
        put(s && s.c != null ? s.c : fresh ? "" : null, p.it.k == "c");
        requestAnimationFrame(() => mark(on && PL === p ? s && s.l : 0));
      };
    if (rd) go();
    else
      (window.tkeLoad ? tkeLoad("asm") : Promise.resolve())
        .then(() => {
          rd = 1;
          go();
        })
        .catch(() => {});
  });
  tmEndBefore.push(exit);
  document.addEventListener(
    "click",
    (e) => {
      const x = e.target.closest && e.target.closest("#tklv,#pwr,#ttm,#hmb");
      if (x && on) exit();
    },
    true,
  );
  new MutationObserver(() => {
    if (on && H.dataset.view) exit();
  }).observe(H, { attributes: true, attributeFilter: ["data-view"] });
  /* Code | Hex tabs only (the wide-screen 3-column layout and the Output tab are not used here) */
  document.addEventListener(
    "click",
    (e) => {
      const b = on && e.target.closest && e.target.closest("#astabs button");
      if (!b) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      tb(b.dataset.k == "o" ? "c" : b.dataset.k);
    },
    true,
  );
  new MutationObserver(() => {
    if (on && /^(all|o)$/.test(card.dataset.tab)) tb("c");
  }).observe(card, { attributes: true, attributeFilter: ["data-tab"] });
  /* the answer is checked after Assemble & Run has finished (and only if the code assembled without errors) */
  g("asr").addEventListener("click", () => {
    const p = PL;
    if (!on || !p || !p.ck) return;
    [700, 1800].forEach((d) =>
      setTimeout(() => {
        if (PL === p && on && !g("alst").querySelector(".e")) {
          p.kp = 1;
          tmGc(p);
        }
      }, d),
    );
  });
  try {
    tmX();
  } catch (e) {}
})();
