/* TKE 8086 - lab: Interactive Lab Guide (lazy) */
/* ===== Interactive Lab Guide ===== */
(() => {
  const H = document.documentElement,
    card = document.querySelector(".card.lg");
  if (!card) return;
  card.querySelectorAll(":scope>details").forEach((d) => d.remove());
  const ST = (k, v) => {
    try {
      return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v);
    } catch (e) {}
  };
  let prog = {};
  try {
    prog = JSON.parse(ST("m86lg") || "{}") || {};
  } catch (e) {}
  const ar = () => H.lang == "ar",
    T = (a) => a[ar() ? 1 : 0];
  const E = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const CMD = {
    EB: "0",
    ER: "1",
    GO: "2",
    ST: "3",
    IB: "4",
    OB: "5",
    MV: "6",
    EW: "7",
    IW: "8",
    OW: "9",
    BC: "C",
    VR: "E",
  };
  const LBL = { BS: "B.S" };
  const kc = (t, cls, tag) => {
    const c = CMD[t],
      k = c ? "cmd" : /^[0-9A-F]$/.test(t) ? "hx" : "fn";
    tag = tag || "button";
    return (
      "<" +
      tag +
      (tag == "button" ? " type=button" : "") +
      ' class="kc ' +
      k +
      (cls ? " " + cls : "") +
      '" data-t="' +
      t +
      '">' +
      E(LBL[t] || t) +
      (c ? "<small>" + c + "</small>" : "") +
      "</" +
      tag +
      ">"
    );
  };
  const IDLE = ["", "8086", " uP "];
  /* step: [keys, address display, data display, English, Arabic] */ const LS_ = [
    {
      id: "start",
      tag: "basics",
      t: ["Start here", "ابدأ هنا"],
      g: [
        "Learn to read the kit: the status screen, the displays and the keys.",
        "تعلّم قراءة الكيت: شاشة الحالة والشاشات والمفاتيح.",
      ],
      s: [
        [
          "",
          "8086",
          " uP ",
          "Idle screen. The displays show 8086 uP and the status screen says what to do next. Always read it.",
          "شاشة الخمول: تعرض الشاشتان 8086 uP وتخبرك شاشة الحالة بالخطوة التالية. اقرأها دائماً.",
        ],
        [
          "EB",
          "----",
          "    ",
          "At idle the black keys are commands. Key 0 = EB (examine byte): the kit now waits for an address.",
          "في وضع الخمول المفاتيح السوداء أوامر. المفتاح 0 = EB (فحص بايت): ينتظر الكيت الآن عنواناً.",
        ],
        [
          "5 0 0",
          " 500",
          "    ",
          "Inside a command the same keys are plain hex digits (0-9, A-F). 500 means address 0500h. B.S erases the last digit.",
          "داخل الأمر تصبح نفس المفاتيح أرقاماً سداسية (0-9 وA-F). الرقم 500 يعني العنوان 0500h. المفتاح B.S يمسح آخر رقم.",
        ],
        [
          "NEXT",
          "0500",
          "  00",
          "NEXT confirms and moves on: the left display shows the address, the right display shows the data stored there.",
          "NEXT يؤكد وينتقل: تعرض الشاشة اليسرى العنوان واليمنى البيانات المخزّنة فيه.",
        ],
        [
          "TTY",
          "-   ",
          "    ",
          "TTY finishes and returns to idle (only a dash shows). RESET restarts the monitor at any time (memory is kept) and brings back 8086 uP.",
          "TTY ينهي ويعود إلى الخمول (تظهر شرطة فقط). وRESET يعيد تشغيل المراقب في أي وقت (الذاكرة تبقى) ويُظهر 8086 uP من جديد.",
        ],
      ],
    },
    {
      id: "first",
      tag: "basics",
      t: ["Your first program", "أول برنامج"],
      g: [
        "Store B4 AA CC (MOV AH,0AAh then INT 3) at 0500 and run it.",
        "خزّن B4 AA CC (MOV AH,0AAh ثم INT 3) عند 0500 وشغّله.",
      ],
      s: [
        ["EB", "----", "    ", "Press 0 (EB) to edit memory bytes.", "اضغط 0 (EB) لتعديل بايتات الذاكرة."],
        [
          "5 0 0 NEXT",
          "0500",
          "  00",
          "Type the address 500, then NEXT. Address 0500 is open.",
          "اكتب العنوان 500 ثم NEXT. صار العنوان 0500 مفتوحاً.",
        ],
        [
          "B 4 NEXT",
          "0501",
          "  00",
          "B4 (MOV AH, value) is stored at 0500. The kit moves to 0501.",
          "تم تخزين B4 (MOV AH, قيمة) عند 0500 وانتقل الكيت إلى 0501.",
        ],
        [
          "A A NEXT",
          "0502",
          "  00",
          "AA, the value for AH, goes to 0501.",
          "القيمة AA الخاصة بـ AH خُزّنت عند 0501.",
        ],
        [
          "C C NEXT",
          "0503",
          "  00",
          "CC (INT 3) goes to 0502. It stops the program.",
          "CC (INT 3) خُزّن عند 0502، وهو يوقف البرنامج.",
        ],
        [
          "TTY",
          "-   ",
          "    ",
          "TTY ends editing. The program B4 AA CC is now in RAM.",
          "TTY ينهي التعديل. أصبح البرنامج B4 AA CC في الذاكرة.",
        ],
        ["GO", "----", "    ", "Press 2 (GO) to run a program.", "اضغط 2 (GO) لتشغيل برنامج."],
        [
          "5 0 0 TTY",
          "0503",
          " CC ",
          "Type 500, then TTY runs it and it stops at CC. The Registers card now shows AX = AA00.",
          "اكتب 500 ثم TTY فيعمل البرنامج ويتوقف عند CC. تعرض بطاقة المسجلات الآن AX = AA00.",
        ],
      ],
    },
    {
      id: "keys",
      tag: "basics",
      type: "keys",
      t: ["Keys map", "خريطة المفاتيح"],
      g: [
        "Tap any key to see what it does at idle, while typing and in REG.",
        "المس أي مفتاح لتعرف وظيفته في الخمول وأثناء الكتابة وفي REG.",
      ],
    },
    {
      id: "edit",
      tag: "memory",
      t: ["Edit memory (EB / EW)", "تعديل الذاكرة (EB / EW)"],
      g: ["Read, change and browse memory bytes and words.", "اقرأ وعدّل وتصفّح بايتات الذاكرة وكلماتها."],
      s: [
        [
          "EB 2 0 0 NEXT",
          "0200",
          "  00",
          "EB, address 200, NEXT. The data field opens (current value 00).",
          "EB ثم العنوان 200 ثم NEXT. يفتح حقل البيانات (القيمة الحالية 00).",
        ],
        [
          "1 2 NEXT",
          "0201",
          "  00",
          "Type 12 and NEXT: 12 is stored at 0200 and the kit moves to 0201.",
          "اكتب 12 ثم NEXT: يُخزَّن 12 عند 0200 وينتقل إلى 0201.",
        ],
        [
          "PRV",
          "0200",
          "  12",
          "PRV stores and goes back one address. You see your 12 again.",
          "PRV يخزّن ويرجع عنواناً واحداً. ترى القيمة 12 مجدداً.",
        ],
        [
          "NEXT",
          "0201",
          "  00",
          "NEXT with nothing typed just moves on, so you can browse memory.",
          "NEXT بدون كتابة ينتقل فقط، فتستطيع تصفّح الذاكرة.",
        ],
        ["TTY", "-   ", "    ", "TTY stores what you typed and exits.", "TTY يخزّن ما كتبته ويخرج."],
        [
          "EW 3 0 0 NEXT",
          "0300",
          "0000",
          "EW (key 7) works on 16-bit words: type the address, NEXT. Words use 4 digits.",
          "EW (المفتاح 7) يعمل على كلمات 16 بت: اكتب العنوان ثم NEXT. تحتاج الكلمة 4 أرقام.",
        ],
        [
          "1 2 3 4 NEXT",
          "0302",
          "0000",
          "1234 is saved low byte first (34 at 0300, 12 at 0301) and the address jumps by 2. RAM is 00000-3FFFF.",
          "تُحفظ 1234 بالبايت الأدنى أولاً (34 عند 0300 و12 عند 0301) ويقفز العنوان 2. الذاكرة 00000-3FFFF.",
        ],
      ],
    },
    {
      id: "insdel",
      tag: "memory",
      t: ["Insert and delete bytes", "إدراج وحذف بايتات"],
      g: [
        "Open a gap in memory or close one without retyping the program.",
        "افتح فراغاً في الذاكرة أو أغلقه دون إعادة كتابة البرنامج.",
      ],
      s: [
        [
          "EB 5 0 0 NEXT",
          "0500",
          "  B4",
          "INS and DEL only work in data mode, so first open a byte with EB (or EW) and NEXT. Here 0500 holds B4 from Your first program.",
          "INS وDEL يعملان في وضع البيانات فقط، لذلك افتح بايتاً أولاً بـ EB (أو EW) ثم NEXT. هنا يحوي 0500 القيمة B4 من درس أول برنامج.",
        ],
        [
          "INS",
          "0500",
          "  00",
          "INS opens a 00h gap at this address and shifts the following bytes up.",
          "INS يفتح فراغاً 00h عند هذا العنوان ويزيح البايتات التالية للأعلى.",
        ],
        [
          "DEL",
          "0500",
          "  B4",
          "DEL removes the current byte and shifts the following bytes down.",
          "DEL يحذف البايت الحالي ويزيح البايتات التالية للأسفل.",
        ],
        [
          "TTY",
          "-   ",
          "    ",
          "Careful: jump and call offsets are not fixed automatically. Check them after editing.",
          "انتبه: إزاحات القفز والنداء لا تُصحَّح تلقائياً. تحقق منها بعد التعديل.",
        ],
      ],
    },
    {
      id: "blocks",
      tag: "memory",
      t: ["Fill, move and compare blocks", "ملء ونسخ ومقارنة الكتل"],
      g: ["Work on a whole range of memory with one command.", "تعامل مع نطاق كامل من الذاكرة بأمر واحد."],
      s: [
        [
          "PRV",
          "SA  ",
          "----",
          "At idle, PRV is FILL. First prompt: SA, the start address.",
          "في وضع الخمول يعمل PRV كأمر FILL. أول سؤال: SA عنوان البداية.",
        ],
        [
          "2 0 0 0 NEXT",
          "EA  ",
          "----",
          "Type 2000, NEXT. Next prompt: EA, the end address.",
          "اكتب 2000 ثم NEXT. السؤال التالي: EA عنوان النهاية.",
        ],
        [
          "2 0 0 F NEXT",
          "DAtA",
          "----",
          "Type 200F, NEXT. Next prompt: DAtA, the fill byte.",
          "اكتب 200F ثم NEXT. السؤال التالي: DAtA بايت التعبئة.",
        ],
        [
          "F F NEXT",
          "200F",
          "DonE",
          "Type FF, NEXT: 2000-200F are filled with FF and the display shows DonE. (While a prompt is open, PRV goes back one prompt and TTY cancels without changing memory.)",
          "اكتب FF ثم NEXT: تُملأ 2000-200F بالقيمة FF وتعرض الشاشة DonE. (أثناء أي سؤال مفتوح يرجع PRV سؤالاً واحداً و TTY يلغي دون تغيير الذاكرة.)",
        ],
        [
          "MV",
          "SA  ",
          "----",
          "MV (key 6) copies a block: SA source start, EA source end, dESt destination start. Overlapping blocks are copied correctly.",
          "MV (المفتاح 6) ينسخ كتلة: SA بداية المصدر وEA نهايته وdESt بداية الوجهة. التداخل يُعالَج صحيحاً.",
        ],
        [
          "TTY BC",
          "SA  ",
          "----",
          "TTY first leaves MV. BC (key C) and VR (key E) compare two blocks: SA, EA, then SA2 (the second block). On a difference the kit pauses and shows both bytes; NEXT finds the next one; PASS means identical.",
          "TTY أولاً يخرج من MV. BC (المفتاح C) وVR (المفتاح E) يقارنان كتلتين: SA ثم EA ثم SA2 (الكتلة الثانية). عند اختلاف يتوقف الكيت ويعرض البايتين؛ NEXT يجد التالي؛ وPASS تعني التطابق.",
        ],
      ],
    },
    {
      id: "run",
      tag: "run",
      t: ["Run a program (GO)", "تشغيل برنامج (GO)"],
      g: ["Start a stored program and stop it.", "شغّل برنامجاً مخزّناً وأوقفه."],
      s: [
        [
          "TTY",
          "----",
          "    ",
          "Press TTY first: the display shows a dash. After RESET it shows 8086 uP and GO does nothing.",
          "اضغط TTY أولاً فتظهر شرطة على الشاشة. بعد RESET تظهر 8086 uP ولا يعمل GO.",
        ],
        ["GO", "----", "    ", "Press 2 (GO).", "اضغط 2 (GO)."],
        [
          "5 0 0",
          " 500",
          "    ",
          "Type the start address. CS is 0000, so this is the physical address.",
          "اكتب عنوان البداية. قيمة CS هي 0000 فهذا هو العنوان الفعلي.",
        ],
        [
          "TTY",
          "0503",
          " CC ",
          "TTY runs it (nothing runs if no address was typed). CC appears when the program stops at INT 3. HLT stops it too.",
          "TTY يشغّله (لا يعمل شيء إذا لم تكتب عنواناً). تظهر CC عند التوقف على INT 3. وHLT يوقفه أيضاً.",
        ],
        [
          "RESET",
          "8086",
          " uP ",
          "A program that never stops? Press RESET. It stops it at any time.",
          "برنامج لا يتوقف؟ اضغط RESET فيوقفه في أي وقت.",
        ],
      ],
    },
    {
      id: "step",
      tag: "run",
      t: ["Single step (ST)", "تنفيذ خطوة بخطوة (ST)"],
      g: [
        "Run one instruction at a time and watch the registers change.",
        "نفّذ أمراً واحداً في كل مرة وراقب تغيّر المسجلات.",
      ],
      s: [
        ["REG", "----", "    ", "Choose where to start: press REG.", "اختر نقطة البداية: اضغط REG."],
        [
          "C",
          "  IP",
          "2000",
          "Key C is IP, the instruction pointer. Its value shows on the right (2000 after Power).",
          "المفتاح C هو IP مؤشر الأوامر. تظهر قيمته على اليمين (2000 بعد Power).",
        ],
        [
          "5 0 0 TTY",
          "-   ",
          "    ",
          "Type 500, then TTY: IP = 0500, where B4 AA CC is stored.",
          "اكتب 500 ثم TTY: يصبح IP = 0500 حيث البرنامج B4 AA CC.",
        ],
        [
          "ST",
          "0502",
          "  CC",
          "Press 3 (ST): MOV AH,AA ran. The displays show the next IP (0502) and its opcode (CC).",
          "اضغط 3 (ST): نُفّذ الأمر MOV AH,AA. تعرض الشاشتان IP التالي (0502) وأوبكوده (CC).",
        ],
        [
          "ST",
          "0503",
          " CC ",
          "Press ST again: CC stops the program. AH = AA is in the Registers card.",
          "اضغط ST مجدداً: يوقف CC البرنامج. AH = AA ظاهر في بطاقة المسجلات.",
        ],
      ],
    },
    {
      id: "regs",
      tag: "run",
      t: ["Registers (REG / ER)", "المسجلات (REG / ER)"],
      g: ["Look at a register and change its value directly.", "اعرض مسجلاً وغيّر قيمته مباشرة."],
      s: [
        [
          "REG",
          "----",
          "    ",
          "Press REG (or key 1 = ER at idle).",
          "اضغط REG (أو المفتاح 1 = ER في الخمول).",
        ],
        [
          "0",
          "   A",
          "0000",
          "Press a register key: 0 AX, 1 BX, 2 CX, 3 DX, 4 SP, 5 BP, 6 SI, 7 DI, 8 CS, 9 DS, A SS, B ES, C IP, D FL. The left display shows the name (A = AX).",
          "اضغط مفتاح المسجل: 0 AX و1 BX و2 CX و3 DX و4 SP و5 BP و6 SI و7 DI و8 CS و9 DS وA SS وB ES وC IP وD FL. تعرض الشاشة اليسرى الاسم (A = AX).",
        ],
        [
          "1 2 3 4",
          "   A",
          "1234",
          "Type up to 4 hex digits to change the value.",
          "اكتب حتى 4 أرقام سداسية لتغيير القيمة.",
        ],
        [
          "NEXT",
          "   B",
          "0000",
          "NEXT stores it and shows the next register (B = BX). PRV goes back.",
          "NEXT يخزّن ويعرض المسجل التالي (B = BX). وPRV يرجع.",
        ],
        [
          "TTY",
          "-   ",
          "    ",
          "TTY stores and exits. AX = 1234 and no program was needed.",
          "TTY يخزّن ويخرج. صار AX = 1234 دون حاجة لبرنامج.",
        ],
      ],
    },
    {
      id: "io",
      tag: "io",
      t: ["Port I/O (IB, IW, OB, OW)", "منافذ الإدخال والإخراج"],
      g: [
        "Write to a port, light the LEDs, and read a port back.",
        "اكتب إلى منفذ وأضئ الـ LEDs ثم اقرأ المنفذ.",
      ],
      s: [
        [
          "OB",
          "Port",
          "----",
          "OB (key 5) writes a byte to a port. First type the port address.",
          "OB (المفتاح 5) يكتب بايتاً إلى منفذ. اكتب أولاً عنوان المنفذ.",
        ],
        [
          "8 0 NEXT",
          "DAtA",
          "  00",
          "Ports 00h and 80h are the 8 LEDs D7-D0. Now type the byte to write.",
          "المنفذان 00h و80h هما الـ LEDs D7-D0. اكتب الآن البايت المطلوب.",
        ],
        [
          "5 5 NEXT",
          "DAtA",
          "  55",
          "55h = 01010101: every other LED lights (see the Assembly editor screen). You can write more values; TTY exits.",
          "55h = 01010101: تضيء LED بالتناوب (تراها في شاشة Assembly editor). يمكنك كتابة قيم أخرى؛ TTY للخروج.",
        ],
        [
          "TTY",
          "-   ",
          "    ",
          "Every other port keeps the last value written, and IN instructions read it back.",
          "كل منفذ آخر يحتفظ بآخر قيمة كُتبت وتقرؤها أوامر IN.",
        ],
        [
          "IB",
          "Port",
          "----",
          "IB (key 4) reads a port. Type 80, then NEXT.",
          "IB (المفتاح 4) يقرأ منفذاً. اكتب 80 ثم NEXT.",
        ],
        [
          "8 0 NEXT",
          "0080",
          "  55",
          "The left display shows the port, the right display its value. NEXT / PRV move to the next or previous port. IW (key 8) reads a word.",
          "تعرض الشاشة اليسرى المنفذ واليمنى قيمته. NEXT وPRV ينتقلان للمنفذ التالي أو السابق. وIW (المفتاح 8) يقرأ كلمة.",
        ],
      ],
    },
    {
      id: "intr",
      tag: "io",
      t: ["Interrupts and F keys", "المقاطعات ومفاتيح الوظائف"],
      g: [
        "Trigger an interrupt, set a breakpoint, dump memory and hook a handler.",
        "استدعِ مقاطعة وضع نقطة توقف واعرض الذاكرة واربط معالجاً.",
      ],
      s: [
        [
          "VCT",
          "Intr",
          "----",
          "VCT / INTR: type the vector (00-FF), NEXT. The kit pushes FLAGS, CS and IP, clears IF and TF, and loads CS:IP from the vector table. An empty entry shows Err.",
          "VCT / INTR: اكتب المتجه (00-FF) ثم NEXT. يدفع الكيت FLAGS وCS وIP ويمسح IF وTF ويحمّل CS:IP من جدول المتجهات. المدخل الفارغ يعرض Err.",
        ],
        [
          "TTY F3",
          "Intr",
          "----",
          "TTY cancels the previous prompt. F3 hooks a handler: type an INT number, NEXT, then the handler address, NEXT. NEXT with no address removes the hook.",
          "TTY يلغي السؤال السابق. F3 يربط معالجاً: اكتب رقم INT ثم NEXT ثم عنوان المعالج ثم NEXT. NEXT بدون عنوان يفك الربط.",
        ],
        [
          "TTY F1",
          "BrEA",
          "----",
          "TTY cancels the previous prompt. F1 sets a breakpoint: type an address, NEXT. GO then stops just before it (brEA). NEXT with nothing clears it. The Registers card shows BRK.",
          "TTY يلغي السؤال السابق. F1 يضع نقطة توقف: اكتب عنواناً ثم NEXT. يتوقف GO قبله مباشرة (brEA). NEXT فارغ يمسحها. وتعرض بطاقة المسجلات BRK.",
        ],
        [
          "TTY F2",
          "ADDr",
          "----",
          "TTY cancels the previous prompt. F2 dumps memory: type an address (or only NEXT for the current IP). The status line shows 16 bytes; NEXT / PRV move by 16.",
          "TTY يلغي السؤال السابق. F2 يعرض الذاكرة: اكتب عنواناً (أو NEXT فقط لعنوان IP الحالي). يعرض سطر الحالة 16 بايتاً؛ وNEXT وPRV يتحركان 16 بايتاً.",
        ],
      ],
    },
    {
      id: "asm",
      tag: "tools",
      type: "asm",
      t: ["Assembly editor", "محرر Assembly"],
      g: [
        "Write 8086 assembly, assemble it, run it, and watch the LEDs and the 8×8 matrix.",
        "اكتب Assembly لـ 8086 وجمّعه وشغّله وراقب الـ LEDs ومصفوفة 8×8.",
      ],
      s: [
        [
          "",
          "",
          "",
          "Write 8086 code in the Code tab. Line numbers are on the left, and your code is saved automatically on this device, so it is still there when you come back. Use ORG to choose the load address (the sample uses ORG 2000h). The Examples menu groups 13 ready programs by type, 4 of them for the LED matrix.",
          "اكتب كود 8086 في تبويب الكود. أرقام الأسطر على اليسار، ويُحفظ كودك تلقائياً على هذا الجهاز فيبقى موجوداً عند عودتك. استخدم ORG لتحديد عنوان التحميل (المثال يستخدم ORG 2000h). قائمة Examples تجمع 13 برنامجاً جاهزاً حسب النوع، منها 4 لمصفوفة الـ LED.",
        ],
        [
          "",
          "",
          "",
          "While you type, suggestions appear under the editor (here after typing AD). Tap one, or press Tab to complete the first. Below them, quick keys (⇥ [ ] , : ; + - h) type the characters that are awkward on a phone keyboard; on a phone they sit above the keyboard.",
          "أثناء الكتابة تظهر اقتراحات تحت المحرر (هنا بعد كتابة AD). المس أحدها أو اضغط Tab لإكمال الأول. وتحتها مفاتيح سريعة (⇥ [ ] , : ; + - h) تكتب الرموز الصعبة على لوحة مفاتيح الهاتف؛ وعلى الهاتف تظهر فوق لوحة المفاتيح.",
        ],
        [
          "",
          "",
          "",
          "Assemble translates the code and loads the machine code into RAM. The status pill at the top shows Assembled · 16 B, and the Hex tab lists every line with its address, its bytes and its instruction (starting at 2000h here). To run it, press Assemble & Run, or open the Trainer Kit and press TTY, GO, 2000, TTY.",
          "زر Assemble يترجم الكود ويحمّل كود الآلة في الذاكرة. تعرض الشارة في الأعلى Assembled · 16 B، ويسرد تبويب Hex كل سطر مع عنوانه وبايتاته وأمره (ابتداءً من 2000h هنا). للتشغيل اضغط Assemble & Run، أو افتح Trainer Kit واضغط TTY ثم GO ثم 2000 ثم TTY.",
        ],
        [
          "",
          "",
          "",
          "Assemble & Run does both at once (Ctrl+Enter works too) and opens the Output tab. OUT 80h writes to the OUTPUT panel: this sample leaves 37h = 00110111, so the two Nixie tubes show 3 and 7, and LEDs D5, D4, D2, D1 and D0 light up. End your code with INT 3 so it stops; Stop halts a running program and Run again starts it over.",
          "زر Assemble & Run يفعل الاثنين معاً (ويعمل Ctrl+Enter أيضاً) ويفتح تبويب المخرجات. الأمر OUT 80h يكتب إلى لوحة OUTPUT: يترك هذا المثال القيمة 37h = 00110111 فيعرض أنبوبا Nixie الرقمين 3 و7 وتضيء D5 وD4 وD2 وD1 وD0. أنهِ كودك بـ INT 3 ليتوقف؛ وزر Stop يوقف برنامجاً يعمل وزر Run again يعيد تشغيله.",
        ],
        [
          "",
          "",
          "",
          "The 8×8 LED matrix panel (in the Output tab; tap its title to open it) is driven by ports A0h to A7h: OUT A0h writes the top row (row 0) and OUT A7h the bottom row. Bit 7 is the left column. Try the examples Matrix: Checkerboard, Heart, Beating heart and Sweeping pixel (here: a heart).",
          "لوحة مصفوفة LED ‏8×8 (في تبويب المخرجات؛ المس عنوانها لفتحها) تتحكم بها المنافذ من A0h إلى A7h: تكتب OUT A0h الصف العلوي (الصف 0) وتكتب OUT A7h الصف السفلي. البت 7 هو العمود الأيسر. جرّب الأمثلة Matrix: Checkerboard وHeart وBeating heart وSweeping pixel (هنا: قلب).",
        ],
        [
          "",
          "",
          "",
          "Mistakes show in the Hex tab: the pill turns red (Error · line 5), the tab gets a red badge, and the failed line is listed with its message (here Line 5: Unknown instruction ADDD). A hint line below explains the fix (here: Did you mean ADD? Tap to fix.). Tap the hint to correct the word automatically, then press Assemble again.",
          "تظهر الأخطاء في تبويب Hex: تتلوّن الشارة بالأحمر (Error · line 5) وتظهر على التبويب علامة حمراء، ويُسرد السطر الفاشل مع رسالته (هنا Line 5: Unknown instruction ADDD). ويشرح سطر تلميح تحته طريقة الإصلاح (هنا: Did you mean ADD? Tap to fix.). المس التلميح ليُصحَّح الحرف تلقائياً، ثم اضغط Assemble من جديد.",
        ],
      ],
    },
    {
      id: "help",
      tag: "tools",
      type: "faq",
      t: ["Troubleshooting", "حل المشكلات"],
      g: ["Tap a symptom to see the fix.", "المس العَرَض لتعرف الحل."],
      f: [
        [
          "A black key types a digit instead of a command",
          "المفتاح الأسود يكتب رقماً بدل تنفيذ الأمر",
          "The kit is not idle. Press RESET to return to idle, then try again.",
          "الكيت ليس في وضع الخمول. اضغط RESET للعودة إليه ثم أعد المحاولة.",
        ],
        [
          "TTY does not run my program",
          "TTY لا يشغّل برنامجي",
          "After GO you must type the start address first, then press TTY.",
          "بعد GO اكتب عنوان البداية أولاً ثم اضغط TTY.",
        ],
        [
          "The program never stops",
          "البرنامج لا يتوقف",
          "End your code with CC (INT 3) or HLT, or press RESET.",
          "أنهِ كودك بـ CC (INT 3) أو HLT، أو اضغط RESET.",
        ],
        [
          "A key is not working",
          "مفتاح لا يعمل",
          "Read the status screen: it names the mode you are in and what to press next.",
          "اقرأ شاشة الحالة: فهي توضح الوضع الحالي وما يجب ضغطه بعد ذلك.",
        ],
        [
          "Err appears on the display",
          "تظهر Err على الشاشة",
          "The status screen tells you why: a wrong range, an empty vector, or an address outside RAM (00000-3FFFF).",
          "تخبرك شاشة الحالة بالسبب: نطاق خاطئ أو متجه فارغ أو عنوان خارج الذاكرة (00000-3FFFF).",
        ],
        [
          "RESET or Power?",
          "RESET أم Power؟",
          "RESET restarts the monitor only (memory, registers and flags are kept). The red Power button clears all memory and registers.",
          "RESET يعيد تشغيل المراقب فقط (تبقى الذاكرة والمسجلات وflags). أما زر Power الأحمر فيمسح كل الذاكرة والمسجلات.",
        ],
      ],
    },
  ];
  const TAGS = [
    ["all", "All", "الكل"],
    ["basics", "Basics", "الأساسيات"],
    ["memory", "Memory", "الذاكرة"],
    ["run", "Run & registers", "التشغيل والمسجلات"],
    ["io", "Ports & interrupts", "المنافذ والمقاطعات"],
    ["tools", "Tools & help", "أدوات ومساعدة"],
  ];
  /* keys map data */ const CM = [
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
    ],
    RNm = ["AX", "BX", "CX", "DX", "SP", "BP", "SI", "DI", "CS", "DS", "SS", "ES", "IP", "FL"];
  const CMX = {
    EB: ["Examine / edit a memory byte", "فحص / تعديل بايت من الذاكرة"],
    ER: ["Examine / edit a register", "فحص / تعديل مسجل"],
    GO: ["Run a program from an address (then TTY)", "تشغيل برنامج من عنوان (ثم TTY)"],
    ST: ["Run one instruction (single step)", "تنفيذ أمر واحد (خطوة)"],
    IB: ["Input (read) a byte from a port", "قراءة بايت من منفذ"],
    OB: ["Output (write) a byte to a port", "كتابة بايت إلى منفذ"],
    MV: ["Move (copy) a block of memory", "نسخ كتلة من الذاكرة"],
    EW: ["Examine / edit a 16-bit word", "فحص / تعديل كلمة 16 بت"],
    IW: ["Input (read) a word from a port", "قراءة كلمة من منفذ"],
    OW: ["Output (write) a word to a port", "كتابة كلمة إلى منفذ"],
    BC: ["Block compare: two blocks, shows differences", "مقارنة كتلتين وعرض الاختلافات"],
    VR: ["Verify: compare two blocks, PASS if identical", "تحقق: مقارنة كتلتين وPASS عند التطابق"],
    LS: ["Needs external hardware: disabled here", "يحتاج عتاداً خارجياً: معطّل هنا"],
    PRG: ["Needs external hardware: disabled here", "يحتاج عتاداً خارجياً: معطّل هنا"],
  };
  const FK = {
    RESET: [
      "Restarts the monitor and stops any running program. Memory, registers and flags are kept.",
      "يعيد تشغيل المراقب ويوقف أي برنامج يعمل. تبقى الذاكرة والمسجلات وflags.",
    ],
    VCT: [
      "VCT / INTR: trigger an interrupt vector (type 00-FF, NEXT).",
      "VCT / INTR: استدعاء متجه مقاطعة (اكتب 00-FF ثم NEXT).",
    ],
    F1: ["F1: breakpoint. GO stops just before the address.", "F1: نقطة توقف. يتوقف GO قبل العنوان مباشرة."],
    F2: ["F2: dump 16 bytes of memory at an address.", "F2: عرض 16 بايتاً من الذاكرة عند عنوان."],
    F3: ["F3: hook a handler address to an INT number.", "F3: ربط عنوان معالج برقم INT."],
    INS: [
      "INS: open a 00h gap at the current address (data mode only).",
      "INS: فتح فراغ 00h عند العنوان الحالي (وضع البيانات فقط).",
    ],
    DEL: [
      "DEL: delete the current byte and shift the rest down (data mode only).",
      "DEL: حذف البايت الحالي وإزاحة الباقي للأسفل (وضع البيانات فقط).",
    ],
    REG: ["REG: examine or change the CPU registers.", "REG: فحص مسجلات المعالج أو تغييرها."],
    BS: ["B.S: erase the last typed digit.", "B.S: مسح آخر رقم مكتوب."],
    PRV: [
      "PRV: store and go back one address or prompt. At idle it starts FILL.",
      "PRV: يخزّن ويرجع عنواناً أو سؤالاً. وفي الخمول يبدأ FILL.",
    ],
    NEXT: [
      "NEXT: confirm and move on to the next field or address.",
      "NEXT: تأكيد والانتقال إلى الحقل أو العنوان التالي.",
    ],
    TTY: [
      "TTY: finish and exit. After GO + address it runs the program.",
      "TTY: إنهاء وخروج. وبعد GO مع العنوان يشغّل البرنامج.",
    ],
  };
  const FL = ["RESET", "VCT", "F3", "INS", "DEL", "F2", "REG", "BS", "F1", "PRV", "NEXT", "TTY"],
    BK = [12, 13, 14, 15, 8, 9, 10, 11, 4, 5, 6, 7, 0, 1, 2, 3];
  const hxk = (k) => k.toString(16).toUpperCase();
  /* state */ const S = {};
  const st = (id) =>
    S[id] || (S[id] = { i: 0, pr: [], play: 0, tk: 0, prac: 0, hl: -1, w: 0, ki: null, fo: -1 });
  let open = "start",
    filt = "all",
    q = "";
  const root = document.createElement("div");
  root.className = "lgx";
  card.appendChild(root);
  const count = () => LS_.filter((l) => prog[l.id]).length;
  const stepsOf = (l) => l.s || [];
  function save() {
    ST("m86lg", JSON.stringify(prog));
  }
  function hay(l) {
    let x = l.t.join(" ") + " " + l.g.join(" ");
    (l.s || []).forEach((s) => {
      x += " " + s[0] + " " + s[3] + " " + s[4];
    });
    (l.f || []).forEach((f) => {
      x += " " + f.join(" ");
    });
    return x.toLowerCase();
  }
  function render() {
    const a = ar(),
      n = count(),
      vis = LS_.filter((l) => (filt == "all" || l.tag == filt) && (!q || hay(l).indexOf(q) >= 0));
    root.dir = a ? "rtl" : "ltr";
    root.innerHTML =
      '<div class=lgx-top><input class=lgx-q type=search value="' +
      E(q) +
      '" placeholder="' +
      (a ? "ابحث في الدليل: EB, GO, REG..." : "Search the guide: EB, GO, REG...") +
      '" aria-label="search"><div class=lgx-pg><b>' +
      n +
      "/" +
      LS_.length +
      '</b><i><span style="width:' +
      Math.round((n / LS_.length) * 100) +
      '%"></span></i></div></div>' +
      "<div class=lgx-tags>" +
      TAGS.map(
        (t) =>
          '<button type=button data-tag="' +
          t[0] +
          '" class="' +
          (filt == t[0] ? "on" : "") +
          '">' +
          (a ? t[2] : t[1]) +
          "</button>",
      ).join("") +
      "</div>" +
      "<div class=lgx-list>" +
      (vis.length
        ? vis
            .map((l) => {
              const i = LS_.indexOf(l),
                o = open == l.id;
              return (
                '<section class="lgx-ls' +
                (o ? " open" : "") +
                (prog[l.id] ? " done" : "") +
                '" data-id="' +
                l.id +
                '"><button type=button class=lgx-hd aria-expanded="' +
                o +
                '"><span class=lgx-n>' +
                (i + 1) +
                "</span><span class=lgx-tt><b>" +
                T(l.t) +
                "</b><i>" +
                T(l.g) +
                '</i></span><span class=lgx-ck>&#10003;</span><span class=lgx-ch></span></button><div class=lgx-bd id="lgb-' +
                l.id +
                '"></div></section>'
              );
            })
            .join("")
        : "<p class=lgx-em>" + (a ? "لا توجد نتائج مطابقة." : "No matching lessons.") + "</p>") +
      "</div>" +
      (n ? "<button type=button class=lgx-rs>" + (a ? "تصفير التقدّم" : "Reset progress") + "</button>" : "");
    if (open && root.querySelector("#lgb-" + open)) paint(open);
  }
  function sdisp(A, D) {
    const c = [...(A + D)];
    return (
      "<div class=lgx-d>" +
      c
        .map(
          (x, i) =>
            (i == 4 ? "<u></u>" : "") +
            "<b" +
            (x == " " ? " class=bl" : "") +
            ">" +
            (x == " " ? "" : E(x)) +
            "</b>",
        )
        .join("") +
      "</div>"
    );
  }
  /* mock of the real Assembly editor card (buttons, code, LEDs panel and listing), one picture per lesson step */ const ASRC =
    [
      "; Sum of 1..10",
      "    ORG 2000h",
      "    MOV AX, 0",
      "    MOV CX, 10",
      "AGAIN: ADD AX, CX",
      "    LOOP AGAIN",
      "    MOV [2100h], AX",
      "    OUT 80h, AL",
      "    INT 3",
    ];
  const AHX = [
      ["2000", "B8 00 00", "MOV AX, 0"],
      ["2003", "B9 0A 00", "MOV CX, 10"],
      ["2006", "03 C1", "ADD AX, CX"],
      ["2008", "E2 FC", "LOOP AGAIN"],
      ["200A", "A3 00 21", "MOV [2100h], AX"],
      ["200D", "E6 80", "OUT 80h, AL"],
      ["200F", "CC", "INT 3"],
    ],
    AHEART = [0, 102, 255, 255, 255, 126, 60, 24];
  function asmMock(i, a) {
    const h = (on, c) => (c || "") + (on ? " hl" : ""),
      bt = (t, c) => '<span class="' + c + '">' + E(t) + "</span>",
      bad = i == 5,
      tb = [0, 0, 1, 2, 2, 1][i],
      led = 55,
      mxo = i == 4;
    const code = ASRC.map(E).join("\n"),
      lines = ASRC.map((_, n) => n + 1).join("\n");
    const row = (x, c) =>
      '<div class="lgx-tr' +
      (c || "") +
      '"><b>' +
      x[0] +
      "</b><span>" +
      x[1] +
      "</span><span>" +
      E(x[2]) +
      "</span></div>";
    const pill = bad
      ? (a ? "خطأ" : "Error") + " \xb7 " + (a ? "السطر" : "line") + " 5"
      : i > 1
        ? (a ? "تم التجميع" : "Assembled") + " \xb7 16 B"
        : a
          ? "جاهز"
          : "Ready";
    const tabs = [a ? "الكود" : "Code", "Hex", a ? "المخرجات" : "Output"],
      bd = [
        "",
        bad ? "<i class=er>1</i>" : i > 1 ? "<i>16</i>" : "",
        "<i>" + (i > 2 ? "37h" : "00h") + "</i>",
      ];
    let lh = "";
    for (let b = 7; b >= 0; b--) lh += "<i data-b=D" + b + ((led >> b) & 1 ? " class=on" : "") + "></i>";
    let mg = "";
    if (mxo)
      for (let r = 0; r < 8; r++)
        for (let b = 7; b >= 0; b--) mg += "<i" + ((AHEART[r] >> b) & 1 ? " class=on" : "") + "></i>";
    const sg = i == 1 ? "<span>ADD</span><span>ADC</span>" : "";
    return (
      "<div class=lgx-as dir=ltr><div class=lgx-hh><b>Assembly editor</b><span class='lgx-pill" +
      (bad ? " er" : "") +
      "'>" +
      pill +
      "</span></div><div class=lgx-tb>" +
      tabs.map((x, n) => "<span" + (n == tb ? " class=on" : "") + ">" + x + bd[n] + "</span>").join("") +
      "</div>" +
      (i == 0
        ? '<div class="lgx-ab">' +
          bt(a ? "أمثلة… ▾" : "Examples… ▾", h(1, "")) +
          bt(a ? "مسح" : "Clear", "") +
          bt("\u2026", "") +
          "</div>"
        : "") +
      (i < 2
        ? '<div class="' +
          h(i == 0, "lgx-ed") +
          '"><pre class=lgx-ln>' +
          lines +
          "</pre><pre class=lgx-code>" +
          code +
          "</pre></div>"
        : "") +
      (i == 1
        ? '<div class="' +
          h(1, "lgx-qb") +
          '"><div class=lgx-qs>' +
          sg +
          "</div><div class=lgx-qk><span>\u21e5</span><span>[</span><span>]</span><span>,</span><span>:</span><span>;</span><span>+</span><span>-</span><span>h</span></div></div>"
        : "") +
      (i == 2
        ? '<div class="' +
          h(1, "lgx-hx") +
          '">' +
          row(["ADDR", "HEX", "ASM"], " h") +
          AHX.map((x) => row(x)).join("") +
          "</div>"
        : "") +
      (bad
        ? '<div class="' +
          h(1, "lgx-hx") +
          '">' +
          row(["ADDR", "HEX", "ASM"], " h") +
          row(["2006", "", "ADDD AX, CX"], " er") +
          "<div class=lgx-tm><span class=e>Line 5: Unknown instruction ADDD</span><br><span class=hn>\u21b3 Did you mean ADD? Tap to fix.</span></div></div>"
        : "") +
      (i == 3
        ? "<div class=lgx-ab>" +
          bt("\u25a0 " + (a ? "إيقاف" : "Stop"), "") +
          bt("\u21bb " + (a ? "تشغيل" : "Run again"), "") +
          '</div><div class="' +
          h(1, "lgx-led") +
          '"><span class=lgx-ll>OUTPUT \xb7 D7-D0</span><span class=lgx-lh>OUT 37h</span><div class=lgx-nx><b>3</b><b>7</b></div><div class=lgx-leds>' +
          lh +
          "</div></div>"
        : "") +
      (mxo
        ? '<div class="' +
          h(1, "lgx-mx") +
          '"><b><span>8\xd78 LED matrix \xb7 ports A0h-A7h</span><span class=lgx-pl>\u2212</span></b><div class=lgx-mg>' +
          mg +
          "</div><p>" +
          (a
            ? "الصف 0 (الأعلى) = المنفذ A0h ... الصف 7 = المنفذ A7h. البت 7 هو العمود الأيسر."
            : "Row 0 (top) = port A0h ... row 7 = port A7h. Bit 7 is the left column.") +
          "</p></div>"
        : "") +
      "</div>"
    );
  }
  function paint(id) {
    const l = LS_.find((x) => x.id == id),
      el = document.getElementById("lgb-" + id);
    if (!el) return;
    if (l.type == "keys") return paintKeys(l, el);
    if (l.type == "faq") return paintFaq(l, el);
    const s = st(id),
      a = ar(),
      z = l.s,
      stp = z[s.i],
      keys = stp[0] ? stp[0].split(" ") : [],
      wait = s.play ? s.w : s.prac && keys.length && s.pr.length < keys.length,
      sh = wait ? (s.i ? z[s.i - 1] : IDLE) : stp,
      cnt = s.play ? s.hl + 1 : s.prac ? s.pr.length : 0;
    const kr = keys.length
      ? keys
          .map((t, i) =>
            kc(
              t,
              (i < cnt ? "dn " : "") + (s.play && i == s.hl ? "hit " : "") + (s.prac && i == cnt ? "nx" : ""),
            ),
          )
          .join("<em>&#8250;</em>")
      : "<span class=lgx-nk>" +
        (a ? "لا ضغط مفاتيح هنا: اقرأ ثم تابع." : "No key press here: read, then continue.") +
        "</span>";
    const last = s.i == z.length - 1,
      mk = l.type == "asm",
      txt = E(a ? stp[4] : stp[3]);
    const top = mk
      ? asmMock(s.i, a) + "<div class=lgx-sm>" + txt + "</div>"
      : "<div class=lgx-scr>" +
        sdisp(sh[1], sh[2]) +
        "<div class=lgx-lbl><span>" +
        (a ? "العنوان" : "ADDRESS") +
        "</span><span>" +
        (a ? "البيانات" : "DATA") +
        "</span></div><div class=lgx-sm>" +
        txt +
        "</div></div>" +
        "<div class=lgx-kl>" +
        (a ? "اضغط بالترتيب" : "Press in order") +
        (s.prac ? " <em class=lgx-pm>" + (a ? "وضع التدريب" : "Practice") + "</em>" : "") +
        '</div><div class="lgx-row' +
        (s.sh ? " sh" : "") +
        '">' +
        kr +
        "</div>";
    const seq = mk
      ? ""
      : "<div class=lgx-seq><b>" +
        (a ? "التسلسل كاملاً" : "Full sequence") +
        "</b><div>" +
        z
          .filter((x) => x[0])
          .map(
            (x, j) =>
              '<span class="g' +
              (z.indexOf(x) == s.i ? " on" : "") +
              '">' +
              x[0]
                .split(" ")
                .map((t) => kc(t, "", "span"))
                .join("") +
              "</span>",
          )
          .join("<em>&#8250;</em>") +
        "</div></div>";
    el.innerHTML =
      "<div class=lgx-lab>" +
      top +
      "<div class=lgx-ctl><button type=button data-a=prev" +
      (s.i ? "" : " disabled") +
      ' aria-label="prev">&#8249;</button><span>' +
      (s.i + 1) +
      "/" +
      z.length +
      '</span><button type=button data-a=next aria-label="next">' +
      (last ? "&#10003;" : "&#8250;") +
      '</button><button type=button data-a=play class="' +
      (s.play ? "on" : "") +
      '">' +
      (s.play ? "&#10073;&#10073; " : "&#9654; ") +
      (a ? (s.play ? "إيقاف" : "تشغيل") : s.play ? "Pause" : "Play") +
      "</button>" +
      (mk
        ? ""
        : '<button type=button data-a=prac class="' +
          (s.prac ? "on" : "") +
          '">&#9995; ' +
          (a ? "جرّب بنفسك" : "Try it") +
          "</button>") +
      "</div>" +
      "<div class=lgx-dots>" +
      z
        .map(
          (_, i) =>
            "<button type=button data-dot=" +
            i +
            ' class="' +
            (i == s.i ? "on" : i < s.i ? "dn" : "") +
            '" aria-label="step ' +
            (i + 1) +
            '"></button>',
        )
        .join("") +
      "</div>" +
      seq +
      "</div>";
  }
  function paintKeys(l, el) {
    const s = st(l.id),
      a = ar();
    let info;
    if (s.ki === null)
      info =
        "<p class=lgx-ih>" +
        (a ? "المس أي مفتاح لتعرف ما يفعله." : "Tap any key to see what it does.") +
        "</p>";
    else if (typeof s.ki == "string") {
      const d = FK[s.ki];
      info = "<b>" + E(LBL[s.ki] || s.ki) + "</b><p>" + T(d) + "</p>";
    } else {
      const k = s.ki,
        c = CM[k],
        rg = RNm[k];
      info =
        "<b>" +
        (a ? "المفتاح " : "Key ") +
        hxk(k) +
        (c ? " · " + c : "") +
        "</b><p><i>" +
        (a ? "في الخمول: " : "At idle: ") +
        "</i>" +
        (c ? T(CMX[c]) : a ? "لا يفعل شيئاً" : "does nothing") +
        "</p><p><i>" +
        (a ? "أثناء الكتابة: " : "While typing: ") +
        "</i>" +
        (a ? "الرقم " : "the hex digit ") +
        hxk(k) +
        "</p>" +
        (rg
          ? "<p><i>" +
            (a ? "بعد REG: " : "After REG: ") +
            "</i>" +
            (a ? "المسجل " : "register ") +
            rg +
            "</p>"
          : "");
    }
    let g = "";
    for (let r = 0; r < 4; r++) {
      for (let j = 0; j < 3; j++) {
        const t = FL[r * 3 + j];
        g +=
          '<button type=button class="kc fn' +
          (s.ki === t ? " sel" : "") +
          '" data-f="' +
          t +
          '">' +
          E(LBL[t] || t) +
          "</button>";
      }
      for (let j = 0; j < 4; j++) {
        const k = BK[r * 4 + j],
          c = CM[k];
        g +=
          '<button type=button class="kc ' +
          (c ? "cmd" : "hx") +
          (s.ki === k ? " sel" : "") +
          '" data-k="' +
          k +
          '">' +
          hxk(k) +
          (c ? "<small>" + c + "</small>" : "") +
          "</button>";
      }
    }
    el.innerHTML =
      "<div class=lgx-lab><div class=lgx-pad>" +
      g +
      "</div><div class=lgx-info>" +
      info +
      "</div><p class=lgx-note>" +
      (a ? "لوحة مفاتيح الحاسوب:" : "PC keyboard:") +
      "</p><p class=lgx-note dir=ltr>0-9, A-F &middot; Enter = NEXT &middot; Backspace = B.S &middot; - = PRV &middot; . = TTY &middot; G = GO &middot; Esc = RESET</p></div>";
  }
  function paintFaq(l, el) {
    const s = st(l.id),
      a = ar();
    el.innerHTML =
      "<div class=lgx-lab>" +
      l.f
        .map(
          (f, i) =>
            '<div class="lgx-fq' +
            (s.fo == i ? " open" : "") +
            '"><button type=button data-fq=' +
            i +
            "><span>" +
            E(T([f[0], f[1]])) +
            "</span><i></i></button>" +
            (s.fo == i ? "<p>" + E(a ? f[3] : f[2]) + "</p>" : "") +
            "</div>",
        )
        .join("") +
      "</div>";
  }
  function stopP(s) {
    s.tk++;
    s.play = 0;
    s.hl = -1;
    s.w = 0;
  }
  function mark(id) {
    if (!prog[id]) {
      prog[id] = 1;
      save();
      const sec = root.querySelector('.lgx-ls[data-id="' + id + '"]');
      if (sec) {
        sec.classList.add("done");
        tkeMv.one(sec.querySelector(".lgx-ck"), tkeMv.POP, { duration: 420 });
      }
      const n = count(),
        pg = root.querySelector(".lgx-pg");
      if (pg) {
        pg.firstChild.textContent = n + "/" + LS_.length;
        pg.querySelector("span").style.width = Math.round((n / LS_.length) * 100) + "%";
      }
      if (!root.querySelector(".lgx-rs")) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "lgx-rs";
        b.textContent = ar() ? "تصفير التقدّم" : "Reset progress";
        root.appendChild(b);
      }
    }
  }
  function runPlay(id) {
    const l = LS_.find((x) => x.id == id),
      s = st(id);
    if (s.play) {
      stopP(s);
      return paint(id);
    }
    s.prac = 0;
    s.pr = [];
    if (s.i >= l.s.length - 1) s.i = 0;
    s.play = 1;
    const tk = ++s.tk;
    const step = () => {
      if (s.tk != tk) return;
      const stp = l.s[s.i],
        keys = stp[0] ? stp[0].split(" ") : [];
      s.hl = -1;
      s.w = keys.length > 0;
      paint(id);
      let k = 0;
      const nk = () => {
        if (s.tk != tk) return;
        if (k < keys.length) {
          s.hl = k++;
          paint(id);
          setTimeout(nk, H.classList.contains("lite") ? 650 : 420);
        } else {
          s.w = 0;
          s.hl = keys.length - 1;
          paint(id);
          setTimeout(
            () => {
              if (s.tk != tk) return;
              if (s.i < l.s.length - 1) {
                s.i++;
                step();
              } else {
                s.play = 0;
                s.hl = -1;
                mark(id);
                paint(id);
              }
            },
            Math.min(4200, 1500 + stp[3].length * 18),
          );
        }
      };
      setTimeout(nk, keys.length ? 350 : 0);
    };
    step();
  }
  function go(id, to) {
    const s = st(id);
    stopP(s);
    s.pr = [];
    const d = (to > s.i ? 1 : -1) * (ar() ? -1 : 1);
    s.i = to;
    paint(id);
    root
      .querySelectorAll("#lgb-" + id + " .lgx-scr > *, #lgb-" + id + " .lgx-row")
      .forEach((e) => tkeMv.one(e, { opacity: 0, transform: "translateX(" + d * 16 + "px)" }));
  }
  root.addEventListener("input", (e) => {
    if (e.target.classList.contains("lgx-q")) {
      q = e.target.value.trim().toLowerCase();
      const p = e.target.selectionStart;
      render();
      const i = root.querySelector(".lgx-q");
      i.focus();
      try {
        i.setSelectionRange(p, p);
      } catch (x) {}
    }
  });
  root.addEventListener("click", (e) => {
    const t = e.target,
      B = (x) => t.closest(x);
    let b;
    if ((b = B("[data-tag]"))) {
      filt = b.dataset.tag;
      return render();
    }
    if (B(".lgx-rs")) {
      prog = {};
      save();
      return render();
    }
    if ((b = B(".lgx-hd"))) {
      const id = b.parentNode.dataset.id;
      open = open == id ? "" : id;
      return render();
    }
    const sec = B(".lgx-ls");
    if (!sec) return;
    const id = sec.dataset.id,
      l = LS_.find((x) => x.id == id),
      s = st(id);
    if ((b = B("[data-f]"))) {
      s.ki = b.dataset.f;
      return paint(id);
    }
    if ((b = B("[data-k]"))) {
      s.ki = +b.dataset.k;
      return paint(id);
    }
    if ((b = B("[data-fq]"))) {
      const i = +b.dataset.fq;
      s.fo = s.fo == i ? -1 : i;
      if (s.fo >= 0 && l.f.every((_, j) => j == s.fo || 1)) s.seen = (s.seen || 0) + 1;
      if (s.seen >= 3) mark(id);
      return paint(id);
    }
    if ((b = B("[data-dot]"))) return go(id, +b.dataset.dot);
    if ((b = B("[data-a]"))) {
      const a = b.dataset.a;
      if (a == "prev" && s.i > 0) return go(id, s.i - 1);
      if (a == "next") {
        if (s.i < l.s.length - 1) return go(id, s.i + 1);
        stopP(s);
        mark(id);
        return paint(id);
      }
      if (a == "play") return runPlay(id);
      if (a == "prac") {
        stopP(s);
        s.prac = !s.prac;
        s.pr = [];
        return paint(id);
      }
    }
    if ((b = B(".lgx-row .kc")) && s.prac && !s.play) {
      const keys = l.s[s.i][0].split(" "),
        n = s.pr.length;
      if (n >= keys.length) return;
      if (b.dataset.t == keys[n]) {
        s.pr.push(keys[n]);
        paint(id);
        if (s.pr.length == keys.length) {
          const i0 = s.i,
            tk = ++s.tk;
          setTimeout(() => {
            if (s.tk != tk || !s.prac || s.i != i0) return;
            if (s.i < l.s.length - 1) {
              s.i++;
              s.pr = [];
              paint(id);
            } else {
              mark(id);
            }
          }, 900);
        }
      } else {
        const r = root.querySelector("#lgb-" + id + " .lgx-row");
        if (r) {
          r.classList.remove("sh");
          void r.offsetWidth;
          r.classList.add("sh");
        }
      }
    }
  });
  new MutationObserver(render).observe(H, { attributes: true, attributeFilter: ["lang"] });
  render();
})();
window.__lz && window.__lz("lab");
