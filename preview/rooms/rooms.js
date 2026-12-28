/* ELGAML ELITE — Rooms v2 (isolated preview build)
   Design approved 28 Dec 2026. No live data, no live backend. */
(function () {
  "use strict";

  // ---------- icons ----------
  function svg(p, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + (extra || '') + '</svg>';
  }
  var I = {
    back: svg('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
    dots: svg('<circle cx="12" cy="5.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.3" fill="currentColor" stroke="none"/>'),
    mic: svg('<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5 11.2a7 7 0 0 0 14 0M12 18.2v3"/>'),
    micOff: svg('<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5 11.2a7 7 0 0 0 14 0M12 18.2v3M4 3.6l16 16"/>'),
    chat: svg('<path d="M4 6.5h16v10H9.5L4 20.5z"/>'),
    x: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
    share: svg('<circle cx="17" cy="6" r="2.4"/><circle cx="7" cy="12" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="M9.2 10.8l5.6-3.2M9.2 13.2l5.6 3.2"/>'),
    trash: svg('<path d="M4 7h16M9 7V5h6v2M6.5 7l1 13h9l1-13"/>'),
    text: svg('<path d="M5 6.5h14M12 6.5v13"/>'),
    pen: svg('<path d="M4 20l4-1 9.5-9.5a2.12 2.12 0 0 0-3-3L5 16l-1 4z"/>'),
    hi: svg('<path d="M6 15.5l6.5-9 5 3.5-6.5 9z"/><path d="M4.5 20.5h9"/>'),
    play: svg('<path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/>'),
    undo: svg('<path d="M9 7.5L4.5 12 9 16.5"/><path d="M4.5 12h9.5a5 5 0 0 1 0 10H10"/>'),
    redo: svg('<path d="M15 7.5L19.5 12 15 16.5"/><path d="M19.5 12H10a5 5 0 0 0 0 10h4"/>'),
    full: svg('<path d="M4 9V4h5M20 15v5h-5M15 4h5v5M9 20H4v-5"/>'),
    next: svg('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
    prev: svg('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
    file: svg('<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/>'),
    doc: svg('<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/><path d="M9.5 12.5h6M9.5 16h6"/>'),
    board: svg('<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M12 16.5v3.5M8.5 20h7"/>'),
    users: svg('<circle cx="9.5" cy="8.5" r="3"/><path d="M3.5 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 6.2a3 3 0 0 1 0 5.8"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    lock: svg('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    unlock: svg('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.6-1.6"/>'),
    pause: svg('<rect x="8" y="5.5" width="3.2" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="12.8" y="5.5" width="3.2" height="13" rx="1.2" fill="currentColor" stroke="none"/>'),
    search: svg('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>'),
    send: svg('<path d="M20 4L3 11l7 3 3 7z"/>'),
    moon: svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),
    sun: svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>')
  };

  // ---------- account frames (exact geometry of the platform preview assets) ----------
  var FR = "assets/fr/";
  var FRAMES = {
    2: { file: "frame-silver.png", fw: 440, fh: 438, hw: 357, hh: 334, cx: 217.5, cy: 208.0 },
    3: { file: "frame-gold.webp", fw: 480, fh: 462, hw: 307, hh: 295, cx: 239.5, cy: 230.5 },
    4: { file: "frame-diamond.webp", fw: 480, fh: 467, hw: 307, hh: 298, cx: 239.5, cy: 233.0 },
    5: { file: "frame-legendary.webp", fw: 480, fh: 474, hw: 280, hh: 286, cx: 240.0, cy: 261.0 }
  };
  var LEVELS = { 1: "برونزي", 2: "فضي", 3: "ذهبي", 4: "ماسي", 5: "أسطوري" };
  var PLATE = {
    3: { f: "plate-gold.png", w: 730, h: 177, box: [0, 8, 730, 168], col: "#FFE9B4" },
    4: { f: "plate-diamond.png", w: 640, h: 494, box: [0, 96, 640, 248], col: "#FFF1CB" },
    5: { f: "plate-legendary.png", w: 624, h: 190, box: [0, 4, 624, 186], col: "#FFD978" }
  };

  function avatar(p, P) {
    var ph = p.img
      ? '<img src="assets/av/' + p.img + '.webp" alt="">'
      : '<span>' + p.letter + '</span>';
    var G = FRAMES[p.lv];
    if (!G) {
      return '<div class="fav" style="width:' + P + 'px;height:' + P + 'px">' +
        '<div class="ph" style="width:' + P + 'px;height:' + P + 'px">' + ph + '</div></div>';
    }
    var sx = P / G.hw, sy = P / G.hh;
    var W = 2 * sx * Math.max(G.cx, G.fw - G.cx);
    var H = 2 * sy * Math.max(G.cy, G.fh - G.cy);
    var left = W / 2 - G.cx * sx, top = H / 2 - G.cy * sy;
    return '<div class="fav" style="width:' + W.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px">' +
      '<div class="ph" style="width:' + P + 'px;height:' + P + 'px">' + ph + '</div>' +
      '<img class="fim" src="' + FR + G.file + '" style="width:' + (G.fw * sx).toFixed(1) + 'px;height:' +
      (G.fh * sy).toFixed(1) + 'px;left:' + left.toFixed(1) + 'px;top:' + top.toFixed(1) + 'px" alt="">' +
      '</div>';
  }

  function plate(p, h) {
    var P = PLATE[p.lv];
    if (!P) return '<span class="plnm">' + p.name + '</span>';
    var s = h / P.box[3];
    var W = Math.round(P.box[2] * s), IH = Math.round(P.h * s), TOP = Math.round(-P.box[1] * s);
    return '<span class="pl" style="width:' + W + 'px;height:' + h + 'px">' +
      '<img src="' + FR + P.f + '" style="width:' + Math.round(P.w * s) + 'px;height:' + IH + 'px;top:' + TOP + 'px" alt="">' +
      '<b style="color:' + P.col + '">' + p.name + '</b></span>';
  }

  // ---------- people & state ----------
  var ME = { name: "أ. أيمن الشريف", img: "av_11", lv: 5, role: "host" };
  var STUDENTS = [
    { name: "منة الله سامي", img: "av_05", lv: 5, tag: "طالبة" },
    { name: "أحمد سامي", img: "av_01", lv: 4, tag: "طالب" },
    { name: "كريم فتحي", letter: "ك", lv: 1, tag: "طالب" },
    { name: "ياسمين محمد", img: "av_07", lv: 2, tag: "طالبة" },
    { name: "عمر خالد", img: "av_03", lv: 3, tag: "طالب" },
    { name: "سلمى إبراهيم", letter: "س", lv: 2, tag: "طالبة" },
    { name: "مصطفى عادل", img: "av_09", lv: 1, tag: "طالب" },
    { name: "نور الهدى", img: "av_11", lv: 2, tag: "طالبة" }
  ];
  var ROOMS = [
    { code: "104382", name: "الإثبات — د. أيمن", meta: "محاضرة مباشرة · بدأت 9:02 م", n: 42, cap: 150 },
    { code: "771904", name: "مراجعة المدني", meta: "جلسة أسئلة · بدأت 9:10 م", n: 18, cap: 150 },
    { code: "330815", name: "اقتصاد — مجموعة ٣", meta: "روم طلبة · بدأت 8:55 م", n: 7, cap: 150 },
    { code: "520611", name: "عقود — مجموعة ٢", meta: "روم طلبة · بدأت 9:15 م", n: 12, cap: 150 }
  ];

  var S = {
    role: "host",
    dark: false,
    accent: "",
    room: null,
    mode: "board",      // board | file
    fileUrl: null,
    fileName: "",
    micOn: true,
    chatOpen: true,
    sheet: null,
    tool: "pen",
    rec: { state: "idle", secs: 0, timer: null },
    msgs: [],
    strokes: [], redo: []
  };

  var $ = function (id) { return document.getElementById(id); };
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }

  window.RoomsApp = { S: S, avatar: avatar, plate: plate, STUDENTS: STUDENTS, ROOMS: ROOMS, ME: ME, LEVELS: LEVELS, I: I, $: $, el: el, esc: esc, fmt: fmt };
})();

/* ---------- list view, theme, role, navigation ---------- */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$, I = A.I;

  function renderList() {
    var box = $("roomsList");
    box.innerHTML = A.ROOMS.map(function (r) {
      var avs = A.STUDENTS.slice(0, 3).map(function (p) { return A.avatar(p, 14); }).join("");
      return '<div class="rcard" data-code="' + r.code + '"><div class="top">' +
        '<div class="iconcol"><div class="ricon">' + I.users + '</div><div class="avs">' + avs + '</div></div>' +
        '<div class="nm"><b>' + A.esc(r.name) + '</b><span>' + A.esc(r.meta) + '</span>' +
        '<div style="display:flex;align-items:center;gap:5px;margin-top:6px;color:var(--acc);font-size:9.5px">' + I.users +
        '<b style="font-family:inherit;font-size:9.5px">' + r.n + ' جوه الروم</b></div></div>' +
        '<div class="chip on" dir="ltr">' + r.n + ' / ' + r.cap + '</div></div></div>';
    }).join("");
    $("listSub").textContent = A.ROOMS.length + " مفتوحة";
    Array.prototype.forEach.call(box.querySelectorAll(".rcard"), function (c) {
      c.addEventListener("click", function () { openRoom(c.getAttribute("data-code")); });
    });
  }

  function applyTheme() {
    document.body.classList.toggle("dark", S.dark);
    document.body.classList.toggle("dark-phone", S.dark);
    $("btnTheme").innerHTML = S.dark ? I.sun : I.moon;
  }

  function openRoom(code) {
    var r = A.ROOMS.filter(function (x) { return x.code === code; })[0];
    if (!r) return;
    S.room = r;
    $("v-list").classList.add("hidden");
    $("v-room").classList.remove("hidden");
    $("roomTitle").textContent = r.name;
    if (window.RoomsUI) window.RoomsUI.enter();
  }

  function leaveRoom() {
    S.room = null; S.mode = "board"; S.fileUrl = null; S.msgs = []; S.strokes = []; S.redo = [];
    if (S.rec.timer) { clearInterval(S.rec.timer); S.rec.timer = null; }
    S.rec.state = "idle"; S.rec.secs = 0; S.chatOpen = true; S.sheet = null;
    closeSheets();
    $("v-room").classList.add("hidden");
    $("v-list").classList.remove("hidden");
    renderList();
  }
  function closeSheets() {
    ["chatSheet", "membersSheet"].forEach(function (id) { $(id).classList.add("hidden"); });
  }

  // role switch (preview control)
  Array.prototype.forEach.call(document.querySelectorAll("#roleSwitch div"), function (d) {
    d.addEventListener("click", function () {
      Array.prototype.forEach.call(document.querySelectorAll("#roleSwitch div"), function (x) { x.classList.remove("on"); });
      d.classList.add("on");
      S.role = d.getAttribute("data-role");
      if (S.room && window.RoomsUI) window.RoomsUI.enter();
    });
  });

  $("btnTheme").addEventListener("click", function () { S.dark = !S.dark; applyTheme(); });
  $("btnBack").addEventListener("click", leaveRoom);
  $("btnNew").innerHTML = I.plus;
  $("btnNew").addEventListener("click", function () {
    var name = prompt("اسم الروم الجديد؟", "روم جديد");
    if (!name) return;
    A.ROOMS.unshift({ code: String(Math.floor(100000 + Math.random() * 899999)), name: name, meta: "روم جديد · دلوقتي", n: 1, cap: 150 });
    renderList();
  });
  $("btnDots").innerHTML = I.dots;
  $("btnBack").innerHTML = I.back;
  $("memSearchIcon").innerHTML = I.search;
  $("chatClose").innerHTML = I.x;
  $("memClose").innerHTML = I.x;
  $("chatSend").innerHTML = I.send;
  $("backIcon").innerHTML = I.doc;
  $("chatClose").addEventListener("click", function () { $("chatSheet").classList.add("hidden"); S.sheet = null; });
  $("memClose").addEventListener("click", function () { $("membersSheet").classList.add("hidden"); S.sheet = null; });
  $("backGo").addEventListener("click", function () { if (window.RoomsUI) window.RoomsUI.setMode("file"); });

  applyTheme();
  renderList();
  window.RoomsNav = { renderList: renderList, applyTheme: applyTheme, leaveRoom: leaveRoom };
})();

/* ---------- room UI: strip, toolbars, dock, recording, stage, board ---------- */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$, I = A.I;
  var cv, ctx, drawing = false, cur = null;

  function isHost() { return S.role === "host"; }

  function renderStrip() {
    var people = A.STUDENTS.slice(0, 4);
    var html = '<div class="avs">' + people.map(function (p) { return A.avatar(p, 26); }).join("") +
      '<div class="more">+' + (S.room.n - 4) + '</div></div>' +
      '<div class="txt"><b>' + S.room.n + ' موجود</b> جوه الروم</div>' +
      '<div style="margin-inline-start:auto;display:flex;align-items:center;gap:4px;color:var(--muted)">' + I.users + '</div>';
    var s = $("mstrip");
    s.innerHTML = html;
    s.onclick = openMembers;
  }

  function renderToolbars() {
    var t = $("toolbars");
    if (!isHost()) { t.innerHTML = ""; return; }
    var on = function (k) { return S.tool === k ? " on" : ""; };
    t.innerHTML =
      '<div class="pillrow">' +
        '<div class="btn toolbtn" data-act="clear" title="مسح السبورة">' + I.trash + '</div>' +
        '<div class="btn toolbtn' + on("text") + '" data-tool="text" title="نص">' + I.text + '</div>' +
        '<div class="btn toolbtn' + on("pen") + '" data-tool="pen" title="قلم">' + I.pen + '</div>' +
        '<div class="btn toolbtn' + on("hi") + '" data-tool="hi" title="هايلايتر">' + I.hi + '</div>' +
        '<div class="btn toolbtn" data-act="share" title="مشاركة لينك الروم">' + I.share + '</div>' +
        '<div class="btn toolbtn" data-act="play" title="اعرض الملف">' + I.play + '</div>' +
      '</div>';
    Array.prototype.forEach.call(t.querySelectorAll("[data-tool]"), function (b) {
      b.addEventListener("click", function () { S.tool = b.getAttribute("data-tool"); renderToolbars(); });
    });
    Array.prototype.forEach.call(t.querySelectorAll("[data-act]"), function (b) {
      var actName = b.getAttribute("data-act");
      b.addEventListener("click", function () { act(actName); });
      if (actName === "play") {
        // long-press the play button to pick a different file
        var holdTimer = null, held = false;
        b.addEventListener("pointerdown", function () {
          held = false;
          holdTimer = setTimeout(function () { held = true; $("filePick").click(); }, 550);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
          b.addEventListener(ev, function () { clearTimeout(holdTimer); });
        });
        b.addEventListener("click", function (e) { if (held) { e.stopImmediatePropagation(); held = false; } }, true);
      }
    });
  }

  function act(a) {
    if (a === "chat") { openChat(); return; }
    if (a === "share") { if (window.RoomsShare) window.RoomsShare.open(); return; }
    if (a === "file") { $("filePick").click(); return; }
    if (a === "play") { if (S.fileUrl) setMode("file"); else $("filePick").click(); return; }
    if (a === "clear") { S.strokes = []; S.redo = []; redraw(); if (window.RoomsNotes) window.RoomsNotes.clear(); return; }
    if (a === "undo") { if (S.strokes.length) { S.redo.push(S.strokes.pop()); redraw(); } return; }
    if (a === "redo") { if (S.redo.length) { S.strokes.push(S.redo.pop()); redraw(); } return; }
    if (a === "full") { var w = $("boardwrap"); w.style.position = "absolute"; w.style.inset = "0"; w.style.margin = "0"; w.style.zIndex = 9; w.style.borderRadius = "0"; return; }
  }

  function renderDock() {
    var d = $("dock");
    if (isHost()) {
      d.innerHTML = '<div class="big" data-act="mic" id="bigMic">' + (S.micOn ? I.mic : I.micOff) + '</div>' +
        '<div class="big" data-act="chat">' + I.chat + '</div>' +
        '<div class="big light" data-act="close">' + I.x + '</div>';
    } else {
      d.innerHTML = '<div class="big" data-act="chat">' + I.chat + '</div>' +
        '<div class="big muted" data-act="members">' + I.users + '</div>' +
        '<div class="big light" data-act="close">' + I.x + '</div>';
    }
    Array.prototype.forEach.call(d.querySelectorAll("[data-act]"), function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-act");
        if (a === "mic") { S.micOn = !S.micOn; renderDock(); return; }
        if (a === "chat") { openChat(); return; }
        if (a === "members") { openMembers(); return; }
        if (a === "close") { if (confirm("تقفل الروم وتخرج؟")) { S.room = null; window.RoomsNav.leaveRoom(); } return; }
      });
    });
  }

  function renderListen() {
    var b = $("listenBar");
    if (isHost()) { b.innerHTML = ""; return; }
    b.innerHTML = '<div class="listen"><div style="color:var(--acc)">' + (S.micOn ? I.mic : I.micOff) + '</div>' +
      '<div><b>بتسمع صوت الأدمن</b><span>' + (S.micOn ? "الصوت شغال · نت سريع" : "الأدمن قافل الصوت دلوقتي") + '</span></div>' +
      '<div class="lockbadge">' + I.lock + ' المايك مش متاح للطلبة</div></div>';
  }

  function renderRec() {
    var b = $("recbar");
    if (S.rec.state === "idle") {
      b.innerHTML = '<div class="recpill" data-act="rec-start"><span class="dot"></span> تسجيل المحاضرة</div>';
    } else if (S.rec.state === "rec") {
      b.innerHTML = '<div class="recpill" data-act="rec-stop"><span class="dot"></span> بيتسجل <span class="tm" dir="ltr">' + A.fmt(S.rec.secs) + '</span></div>' +
        '<div class="recpse" data-act="rec-pause" title="إيقاف مؤقت">' + I.pause + '</div>';
    } else {
      b.innerHTML = '<div class="recpill" data-act="rec-stop"><span class="dot" style="opacity:.5"></span> متوقف مؤقتًا <span class="tm" dir="ltr">' + A.fmt(S.rec.secs) + '</span></div>' +
        '<div class="recpse" data-act="rec-resume" title="استكمال">' + I.play + '</div>';
    }
    Array.prototype.forEach.call(b.querySelectorAll("[data-act]"), function (x) {
      x.addEventListener("click", function () { rec(x.getAttribute("data-act")); });
    });
  }

  function rec(a) {
    if (a === "rec-start" || a === "rec-resume") {
      S.rec.state = "rec";
      S.rec.timer = setInterval(function () { S.rec.secs++; renderRec(); }, 1000);
      renderRec(); return;
    }
    if (a === "rec-pause") { S.rec.state = "paused"; clearInterval(S.rec.timer); S.rec.timer = null; renderRec(); return; }
    if (a === "rec-stop") {
      clearInterval(S.rec.timer); S.rec.timer = null;
      S.rec.state = "idle"; S.rec.secs = 0; renderRec(); return;
    }
  }

  function setMode(m) {
    var ms = $("seg"); if (ms) ms.classList.toggle("hidden", S.role === "student");
    var fw = $("filewrap"); if (fw) fw.style.top = (S.role === "student") ? "0px" : "46px";
    S.mode = m;
    $("segFile").classList.toggle("on", m === "file");
    $("segBoard").classList.toggle("on", m === "board");
    $("filewrap").classList.toggle("hidden", m !== "file" || !S.fileUrl);
    $("boardwrap").classList.toggle("hidden", m === "file" && !!S.fileUrl);
    $("backfile").classList.toggle("hidden", !(m === "board" && S.fileUrl));
    if (m === "file" && !S.fileUrl) { $("filePick").click(); }
    if (m === "board") { sizeCanvas(); }
  }

  function openChat() { S.sheet = "chat"; $("membersSheet").classList.add("hidden"); $("chatSheet").classList.remove("hidden"); if(window.RoomsChat)window.RoomsChat.render(); }
  function openMembers() { S.sheet = "members"; $("chatSheet").classList.add("hidden"); $("membersSheet").classList.remove("hidden"); if(window.RoomsChat)window.RoomsChat.members(); }


  // ---------- board ----------
  function sizeCanvas() {
    if (!cv) return;
    var r = $("boardwrap").getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    redraw();
  }
  function redraw() {
    if (!ctx) return;
    var w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    S.strokes.forEach(function (s) {
      if (s.tool === "text") {
        ctx.save();
        ctx.fillStyle = s.color;
        ctx.font = "600 " + Math.round(0.035 * w) + "px 'Amiri', serif";
        ctx.textAlign = "right";
        ctx.direction = "rtl";
        ctx.fillText(s.text, s.points[0].x * w, s.points[0].y * h);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.globalAlpha = s.tool === "hi" ? 0.32 : 1;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.w * w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      s.points.forEach(function (p, i) { i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h); });
      ctx.stroke();
      ctx.restore();
    });
  }
  function pos(e) {
    var r = cv.getBoundingClientRect();
    var t = e.touches ? e.touches[0] : e;
    return { x: (t.clientX - r.left) / r.width, y: (t.clientY - r.top) / r.height };
  }
  function color() {
    var cs = getComputedStyle(document.getElementById("screen"));
    return cs.getPropertyValue("--pen").trim() || "#22303f";
  }

  function bindCanvas() {
    cv = $("board");
    ctx = cv.getContext("2d");
    cv.addEventListener("pointerdown", function (e) {
      if (!isHost() || S.mode !== "board") return;
      cv.setPointerCapture(e.pointerId);
      if (S.tool === "text") {
        var p = pos(e);
        var txt = prompt("اكتب النص:");
        if (txt && txt.trim() && window.RoomsNotes) window.RoomsNotes.add("board", p.x, p.y, txt.trim());
        return;
      }
      drawing = true;
      cur = { tool: S.tool, color: S.tool === "hi" ? "#ffe066" : color(), w: S.tool === "hi" ? 0.022 : 0.006, points: [pos(e)] };
      S.strokes.push(cur); S.redo = []; redraw();
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing || !cur) return;
      cur.points.push(pos(e));
      redraw();
    });
    cv.addEventListener("pointerup", function () { drawing = false; cur = null; });
    cv.addEventListener("pointercancel", function () { drawing = false; cur = null; });
    window.addEventListener("resize", sizeCanvas);
  }

  function bindFile() {
    $("filePick").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (window.RoomsFile) window.RoomsFile.load(f);
      e.target.value = "";
    });
  }

  function enter() {
    S.micOn = true;
    $("roomSub").textContent = isHost() ? "روم مفتوح · بدأت 9:02 م" : "بتشاهد · متابع عرض الأدمن";
    $("roomChip").innerHTML = isHost() ? '<div class="live"><i></i>مباشر</div>' : '<div class="chip on">متابع</div>';
    renderStrip(); renderToolbars(); renderDock(); renderListen(); renderRec();
    if (window.RoomsNotes) window.RoomsNotes.render();
    $("segFile").innerHTML = I.doc + " الملف";
    $("segBoard").innerHTML = I.board + " السبورة";
    $("segFile").onclick = function () { setMode("file"); };
    $("segBoard").onclick = function () { setMode("board"); };
    $("chatCount").textContent = S.room.n + " جوه الروم";
    $("memCount").textContent = S.room.n + " من " + S.room.cap;
    bindCanvas();
    setTimeout(function () { sizeCanvas(); setMode(S.fileUrl ? S.mode : "board"); }, 30);
  }

  window.RoomsUI = { enter: enter, setMode: setMode, renderMembers: function () { if (window.RoomsChat) window.RoomsChat.members(); } };
  window.RoomsUI.renderMembers = function () { if (window.RoomsChat) window.RoomsChat.members(); };
  window.RoomsUI.openChat = openChat;
  window.RoomsUI.openMembers = openMembers;
})();

/* ---------- chat + members ---------- */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$, I = A.I;

  var SEED = [
    { i: 0, t: "الجزء التاني من المحاضرة هيبقى فيه أسئلة؟", at: "9:14 م" },
    { i: 1, t: "لو سمحت يا دكتور، السؤال الرابع في الشيت مش واضح.", at: "9:16 م" },
    { i: 2, t: "ممكن حضرتك تعيد الجزء اللي فات ده؟", at: "9:17 م" },
    { i: 3, t: "السبورة بتتقطع عندي ساعة الرسم.", at: "9:18 م" },
    { i: 4, t: "تمام، الجزء اللي فات هيتسجل ويتنزل في «المحاضرات المسجلة».", at: "9:19 م" }
  ];

  function ensureMsgs() {
    if (!S.msgs.length) S.msgs = SEED.map(function (m) { return { p: A.STUDENTS[m.i], text: m.t, at: m.at }; });
  }

  function render() {
    ensureMsgs();
    var host = S.role === "host";
    $("chatMsgs").innerHTML = S.msgs.map(function (m) {
      return '<div class="msg">' + A.avatar(m.p, 38) + '<div class="mb">' +
        '<div class="mh">' + A.plate(m.p, 20) + '<span>' + m.at + '</span></div>' +
        '<p>' + A.esc(m.text) + '</p></div></div>';
    }).join("");
    var msgs = $("chatMsgs"); msgs.scrollTop = msgs.scrollHeight;

    $("chatLockPill").innerHTML = S.chatOpen
      ? (host ? '<div class="lockpill" id="btnLock">' + I.lock + ' أقفل المحادثة</div>' : '')
      : '<div class="lockpill">' + I.lock + ' مقفولة</div>';

    $("chatIn").classList.toggle("hidden", !S.chatOpen);
    $("chatClosed").classList.toggle("hidden", S.chatOpen);
    $("closedText").innerHTML = I.lock + ' الطلبة مش بيقدروا يكتبوا';
    $("btnOpenChat").style.display = host ? "" : "none";

    var lock = $("btnLock");
    if (lock) lock.addEventListener("click", function () { S.chatOpen = false; render(); });
    $("btnOpenChat").addEventListener("click", function () { S.chatOpen = true; render(); });
  }

  function send() {
    var box = $("chatInput");
    var t = (box.textContent || "").trim();
    if (!t) return;
    S.msgs.push({ p: S.role === "host" ? A.ME : A.STUDENTS[1], text: t, at: "الآن" });
    box.textContent = "";
    render();
  }

  function members() {
    var host = S.role === "host";
    var rows = '<div class="mrow">' + A.avatar(A.ME, 34) +
      '<div class="nm"><b>' + A.ME.name + '</b><span>صاحب الروم · مستوى أسطوري</span></div><div class="chip adm">أدمن</div></div>' +
      A.STUDENTS.slice(0, 5).map(function (p) {
        return '<div class="mrow">' + A.avatar(p, 34) + '<div class="nm"><b>' + p.name + '</b><span>مستوى ' + A.LEVELS[p.lv] + '</span></div>' +
          '<div class="chip">' + p.tag + '</div></div>';
      }).join("");
    $("memList").innerHTML = rows;
    $("memCount").textContent = S.room.n + " من " + S.room.cap;
  }

  $("chatSend").addEventListener("click", send);
  $("chatInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  });

  // ---------- share room link ----------
  function roomLink() {
    var base = location.origin + location.pathname;
    return base + "?room=" + encodeURIComponent((S.room && S.room.code) || "");
  }
  function copyText(t, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { done(true); }, function () { fallbackCopy(t, done); });
    } else { fallbackCopy(t, done); }
  }
  function fallbackCopy(t, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      done(!!ok);
    } catch (e) { done(false); }
  }
  function openShare() {
    $("chatSheet").classList.add("hidden");
    $("membersSheet").classList.add("hidden");
    $("shareName").textContent = (S.room && S.room.name) || "";
    $("shareCode").textContent = (S.room && S.room.code) || "—";
    $("shareLink").textContent = roomLink();
    $("shareNote").textContent = "";
    $("shareSheet").classList.remove("hidden");
    S.sheet = "share";
  }
  function closeShare() { $("shareSheet").classList.add("hidden"); if (S.sheet === "share") S.sheet = null; }
  function shareNote(t) { $("shareNote").textContent = t; }
  $("shareClose").innerHTML = I.x;
  $("shareClose").addEventListener("click", closeShare);
  $("shareCopy").addEventListener("click", function () {
    copyText(roomLink(), function (ok) { shareNote(ok ? "اتنسخ اللينك ✓" : "مش قادر أنسخ — علّم على اللينك وانسخه بإيدك"); });
  });
  $("shareCopyCode").addEventListener("click", function () {
    var code = (S.room && S.room.code) || "";
    copyText(code, function (ok) { shareNote(ok ? "اتنسخ الكود ✓" : "مش قادر أنسخ — الكود: " + code); });
  });
  $("shareNative").addEventListener("click", function () {
    var data = { title: (S.room && S.room.name) || "روم", text: "كود الروم: " + ((S.room && S.room.code) || ""), url: roomLink() };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else {
      copyText(roomLink(), function (ok) { shareNote(ok ? "المشاركة مش مدعومة هنا — اتنسخ اللينك بدلها ✓" : "المشاركة مش مدعومة على الجهاز ده"); });
    }
  });
  document.addEventListener("click", function (e) {
    var sh = $("shareSheet");
    if (!sh || sh.classList.contains("hidden")) return;
    if (e.target.closest && e.target.closest("#shareSheet")) return;
    if (e.target.closest && e.target.closest('[data-act="share"]')) return;
    closeShare();
  });

  window.RoomsShare = { open: openShare, close: closeShare, link: roomLink };

  window.RoomsChat = { render: render, members: members };
})();

/* ---------- text notes: place, tap to select, drag to move, handle to resize ---------- */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$;
  S.notes = S.notes || [];
  var sel = null, drag = null, uid = 0;

  function host() { return S.role !== "student"; }
  function layerEl(name) { return name === "file" ? $("fileNotes") : $("boardNotes"); }
  function boxOf(name) { return (name === "file" ? $("filewrap") : $("boardwrap")).getBoundingClientRect(); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function scaleOf(name) {
    if (name !== "file") return 1;
    var st = window.RoomsFile && window.RoomsFile.state;
    return (st && st.s) || 1;
  }
  function penColor() {
    var cs = getComputedStyle(document.getElementById("screen"));
    return cs.getPropertyValue("--pen").trim() || "#22303f";
  }

  function paint(n) {
    if (!n.el) return;
    var b = boxOf(n.layer), w = b.width || 1;
    n.el.style.right = ((1 - n.x) * 100).toFixed(2) + "%";
    n.el.style.top = (n.y * 100).toFixed(2) + "%";
    n.el.style.fontSize = Math.max(8, n.size * w).toFixed(1) + "px";
    n.el.style.maxWidth = Math.max(12, n.x * 100 - 2).toFixed(1) + "%";
  }
  function paintAll() { S.notes.forEach(paint); }

  function bindNote(n) {
    var el = n.el;
    el.addEventListener("pointerdown", function (e) {
      if (!host()) return;
      e.stopPropagation();
      if (e.target.classList.contains("del")) { remove(n); return; }
      select(n);
      var b = boxOf(n.layer);
      drag = { n: n, mode: e.target.classList.contains("hnd") ? "size" : "move",
               sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, osize: n.size,
               w: b.width || 1, h: b.height || 1 };
      el.classList.add("moving");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    el.addEventListener("pointermove", function (e) {
      if (!drag || drag.n !== n) return;
      e.stopPropagation();
      var k = scaleOf(n.layer);
      if (drag.mode === "move") {
        n.x = clamp(drag.ox + (e.clientX - drag.sx) / drag.w / k, 0.02, 0.98);
        n.y = clamp(drag.oy + (e.clientY - drag.sy) / drag.h / k, 0.02, 0.96);
      } else {
        n.size = clamp(drag.osize + ((e.clientY - drag.sy) / drag.w / k) * 0.5, 0.018, 0.14);
      }
      paint(n);
    });
    function end(e) {
      if (!drag || drag.n !== n) return;
      el.classList.remove("moving");
      drag = null;
      sync();
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("dblclick", function (e) {
      if (!host()) return;
      e.stopPropagation();
      var t = prompt("عدّل النص:", n.text);
      if (t !== null && t.trim()) { n.text = t.trim(); el.firstChild.nodeValue = n.text; paint(n); sync(); }
    });
  }

  function build(n) {
    var el = document.createElement("div");
    el.className = "tnote";
    el.setAttribute("data-note", n.id);
    el.textContent = n.text;
    if (n.color) el.style.color = n.color;
    var h = document.createElement("div"); h.className = "hnd"; el.appendChild(h);
    var x = document.createElement("div"); x.className = "del"; x.textContent = "×"; el.appendChild(x);
    n.el = el;
    layerEl(n.layer).appendChild(el);
    bindNote(n);
    paint(n);
  }

  function add(layer, x, y, text) {
    var n = { id: "n" + (++uid), layer: layer || "board",
              x: clamp(x, 0.02, 0.98), y: clamp(y, 0.02, 0.96),
              size: 0.05, text: text, color: penColor() };
    S.notes.push(n);
    build(n);
    select(n);
    sync();
    return n;
  }

  function remove(n) {
    if (n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el);
    S.notes = S.notes.filter(function (x) { return x !== n; });
    if (sel === n) sel = null;
    sync();
  }

  function select(n) {
    if (sel && sel.el) sel.el.classList.remove("sel");
    sel = n;
    if (n && n.el) n.el.classList.add("sel");
  }

  function clear(layer) {
    S.notes.forEach(function (n) {
      if (layer && n.layer !== layer) return;
      if (n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el);
    });
    S.notes = layer ? S.notes.filter(function (n) { return n.layer !== layer; }) : [];
    sel = null;
    sync();
  }

  function sync() {
    if (window.RoomsNotesSync) window.RoomsNotesSync(S.notes.map(function (n) {
      return { id: n.id, layer: n.layer, x: n.x, y: n.y, size: n.size, text: n.text, color: n.color };
    }));
  }

  function render() { S.notes.forEach(function (n) { n.el ? paint(n) : build(n); }); }

  document.addEventListener("pointerdown", function (e) {
    if (!sel) return;
    if (e.target.closest && e.target.closest(".tnote")) return;
    select(null);
  }, true);
  window.addEventListener("resize", paintAll);

  window.RoomsNotes = { add: add, render: render, paintAll: paintAll, clear: clear, remove: remove, select: select, list: function () { return S.notes; } };
})();

/* ---------- deep links + self test ---------- */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$;
  var q = new URLSearchParams(location.search);

  if (q.get("theme") === "dark") { S.dark = true; document.body.classList.add("dark", "dark-phone"); $("btnTheme").innerHTML = A.I.sun; }
  if (q.get("role") === "student") {
    S.role = "student";
    Array.prototype.forEach.call(document.querySelectorAll("#roleSwitch div"), function (d) {
      d.classList.toggle("on", d.getAttribute("data-role") === "student");
    });
  }
  if (q.get("demo") === "pdf") {
    fetch("assets/sample.pdf").then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      var f = new File([buf], "المحاضرة الرابعة — قانون الإثبات.pdf", { type: "application/pdf" });
      if (window.RoomsFile) window.RoomsFile.load(f);
    });
  }
  var roomCode = q.get("room");
  var card = roomCode ? document.querySelector('.rcard[data-code="' + roomCode + '"]') : null;
  if (!card && q.get("selftest")) card = document.querySelector(".rcard");
  if (card) card.click();

  if (!q.get("selftest")) return;
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.style.cssText = "position:fixed;top:0;left:0;z-index:9999;background:#fff;color:#000;font:12px monospace;padding:6px;max-height:100%;overflow:auto;direction:ltr;text-align:left";
  pre.textContent = "selftest: running...";
  document.body.appendChild(pre);
  var first = true;
  function ok(name, cond) {
    pre.textContent = (first ? "" : pre.textContent + "\n") + (cond ? "PASS " : "FAIL ") + name;
    first = false;
  }
  function fail(e) { pre.textContent += "\nFAIL suite exception: " + (e && e.message); }
  setTimeout(function () {
    try {
      ok("room open", !!S.room && !$("v-room").classList.contains("hidden"));
      ok("strip avatars", $("mstrip").querySelectorAll(".fav").length >= 4);
      ok("frames rendered", $("mstrip").querySelectorAll("img.fim").length >= 3);
      ok("single toolbar row (file bar removed)", $("toolbars").querySelectorAll(".pillrow").length === 1);
      ok("no file bar controls", $("toolbars").innerHTML.indexOf("filebtn") === -1);
      ok("single mic (toolbar has no mic)", $("toolbars").innerHTML.indexOf('data-act="mic"') === -1);
      ok("record idle", $("recbar").textContent.indexOf("تسجيل المحاضرة") > -1);
      $("recbar").querySelector('[data-act="rec-start"]').click();
      ok("record running", S.rec.state === "rec");
      $("recbar").querySelector('[data-act="rec-pause"]').click();
      ok("record paused", S.rec.state === "paused");
      var before = S.rec.secs;
      setTimeout(function () {
        try {
          ok("timer frozen while paused", S.rec.secs === before);
          $("recbar").querySelector('[data-act="rec-resume"]').click();
          ok("record resumed", S.rec.state === "rec");
          $("mstrip").click();
          ok("members sheet opens", !$("membersSheet").classList.contains("hidden"));
          ok("members rows", $("memList").querySelectorAll(".mrow").length >= 6);
          $("memClose").click();
          window.RoomsUI.openChat();
          ok("chat opens", !$("chatSheet").classList.contains("hidden"));
          ok("chat avatars + plates", $("chatMsgs").querySelectorAll(".fav").length >= 5 && $("chatMsgs").querySelectorAll(".pl").length >= 3);
          var lockBtn = $("btnLock");
          if (lockBtn) lockBtn.click();
          ok("chat locked", S.chatOpen === false && !$("chatClosed").classList.contains("hidden"));
          $("btnOpenChat").click();
          ok("chat reopened", S.chatOpen === true);
          $("chatClose").click();
          window.RoomsUI.setMode("board");
          var cv = $("board");
          function pe(type, x, y) { cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerId: 1, isPrimary: true })); }
          var r = cv.getBoundingClientRect();
          pe("pointerdown", r.left + r.width * 0.5, r.top + r.height * 0.5);
          pe("pointermove", r.left + r.width * 0.6, r.top + r.height * 0.55);
          pe("pointerup", r.left + r.width * 0.6, r.top + r.height * 0.55);
          ok("draw stroke", S.strokes.length === 1);
          ok("pdf viewer ready", !!(window.pdfjsLib && window.RoomsFile));
          ok("toolbar has no chat icon", $("toolbars").innerHTML.indexOf('data-act="chat"') === -1);
          ok("bottom chat button kept", !!$("btnOpenChat"));
          var nn = window.RoomsNotes.add("board", 0.5, 0.5, "تجربة نص");
          ok("text note placed", !!nn.el && document.querySelectorAll("#boardNotes .tnote").length === 1);
          ok("note selected on place", nn.el.classList.contains("sel"));
          window.RoomsNotes.select(nn);
          nn.x = 0.3; nn.y = 0.7; window.RoomsNotes.paintAll();
          ok("note moves", nn.el.style.right !== "" && Math.abs(parseFloat(nn.el.style.top) - 70) < 1);
          nn.size = 0.09; window.RoomsNotes.paintAll();
          ok("note resizes", parseFloat(nn.el.style.fontSize) > 30);
          window.RoomsNotes.remove(nn);
          ok("note removed", document.querySelectorAll("#boardNotes .tnote").length === 0);
        } catch (e) { fail(e); }
      }, 300);
    } catch (e) { fail(e); }
  }, 1200);
})();


/* ---------- presented file: full stage, pdf.js pages, pinch zoom + pan, swipe for pages ----------
   Host drives the view; students mirror it (RoomsFile.state is the one thing that gets sent). */
(function () {
  var A = window.RoomsApp, S = A.S, $ = A.$;
  var view = { page: 1, s: 1, x: 0, y: 0 };
  var doc = null, pages = 1, img = null, baseW = 0, baseH = 0;
  var pts = new Map(), pinch = null, pan = null, swipe = null, badgeTimer = null;

  function wrap() { return $("filewrap"); }
  function box() { return wrap().getBoundingClientRect(); }

  function clampView() {
    var b = box(), W = b.width, H = b.height;
    view.s = Math.min(6, Math.max(1, view.s));
    view.x = Math.min(0, Math.max(W * (1 - view.s), view.x));
    view.y = Math.min(0, Math.max(H * (1 - view.s), view.y));
    if (view.s <= 1.001) { view.x = 0; view.y = 0; }
  }

  function apply(showBadge) {
    clampView();
    $("filezoom").style.transform = "translate(" + view.x.toFixed(1) + "px," + view.y.toFixed(1) + "px) scale(" + view.s.toFixed(3) + ")";
    if (showBadge) {
      var bd = $("zoombadge");
      bd.textContent = "×" + view.s.toFixed(1);
      bd.classList.remove("hidden");
      clearTimeout(badgeTimer);
      badgeTimer = setTimeout(function () { bd.classList.add("hidden"); }, 900);
    }
    if (window.RoomsFileSync) window.RoomsFileSync({ page: view.page, s: view.s, x: view.x, y: view.y });
  }

  function pageBadge() {
    var pb = $("pagebadge");
    if (S.fileType === "pdf" && pages > 1) {
      pb.textContent = view.page + " / " + pages;
      pb.classList.remove("hidden");
    } else { pb.classList.add("hidden"); }
  }

  function fitScale() {
    var b = box();
    if (!baseW || !baseH) return 1;
    return Math.min(b.width / baseW, b.height / baseH);
  }

  function renderPage() {
    if (!doc) return;
    var b = box(), dpr = window.devicePixelRatio || 1;
    doc.getPage(view.page).then(function (page) {
      var vp1 = page.getViewport({ scale: 1 });
      baseW = vp1.width; baseH = vp1.height;
      var fit = Math.min(b.width / vp1.width, b.height / vp1.height);
      var vp = page.getViewport({ scale: fit * dpr });
      var cv = $("pdfcanvas");
      cv.width = Math.round(vp.width);
      cv.height = Math.round(vp.height);
      cv.style.width = (vp.width / dpr) + "px";
      cv.style.height = (vp.height / dpr) + "px";
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, cv.width, cv.height);
      page.render({ canvasContext: ctx, viewport: vp });
      // centre the page inside the stage
      var b2 = box();
      var offX = Math.max(0, (b2.width - vp.width / dpr) / 2);
      var offY = Math.max(0, (b2.height - vp.height / dpr) / 2);
      cv.style.left = offX + "px";
      cv.style.top = offY + "px";
      pageBadge();
    });
  }

  function setPage(p) {
    if (!doc) return;
    p = Math.min(pages, Math.max(1, p));
    if (p === view.page) return;
    view.page = p;
    renderPage();
    apply(false);
  }

  function reset() { view.s = 1; view.x = 0; view.y = 0; apply(false); }

  function load(file) {
    if (window.RoomsNotes) window.RoomsNotes.clear("file");
    if (S.fileUrl) URL.revokeObjectURL(S.fileUrl);
    S.fileUrl = URL.createObjectURL(file);
    S.fileName = file.name;
    $("backName").textContent = file.name;
    var isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    S.fileType = isPdf ? "pdf" : "img";
    view.page = 1; view.s = 1; view.x = 0; view.y = 0;
    doc = null; pages = 1;
    var cv = $("pdfcanvas"), im = $("fileimg");
    if (isPdf && window.pdfjsLib) {
      cv.classList.remove("hidden"); im.classList.add("hidden");
      file.arrayBuffer().then(function (buf) {
        return pdfjsLib.getDocument({ data: buf }).promise;
      }).then(function (d) {
        doc = d; pages = d.numPages;
        renderPage(); apply(false);
      }).catch(function () { fallbackIframe(); });
    } else if (isPdf) {
      fallbackIframe();
    } else {
      cv.classList.add("hidden"); im.classList.remove("hidden");
      im.src = S.fileUrl;
      baseW = 0; baseH = 0;
      pageBadge();
    }
    window.RoomsUI.setMode("file");
  }

  function fallbackIframe() {
    // if pdf.js is unavailable (offline), still show the file
    var cv = $("pdfcanvas");
    cv.classList.add("hidden");
    var im = $("fileimg");
    im.classList.remove("hidden");
    im.src = S.fileUrl;
    S.fileType = "img";
  }

  function local(e) { var r = box(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }

  var textTap = null;
  function placeText(e) {
    var b = box(), dpr = 1;
    var lx = (e.clientX - b.left - view.x) / view.s;
    var ly = (e.clientY - b.top - view.y) / view.s;
    var txt = prompt("اكتب النص:");
    if (txt && txt.trim() && window.RoomsNotes) {
      window.RoomsNotes.add("file", lx / (b.width || 1), ly / (b.height || 1), txt.trim());
    }
  }

  function bind() {
    var w = wrap();
    w.addEventListener("pointerdown", function (e) {
      if (S.role !== "host" || !S.fileUrl) return;
      if (S.tool === "text") { textTap = { x: e.clientX, y: e.clientY }; return; }
      w.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, local(e));
      var p = Array.from(pts.values());
      if (pts.size === 2) {
        pinch = { d: dist(p[0], p[1]), s: view.s, m: mid(p[0], p[1]), x: view.x, y: view.y };
        pan = null; swipe = null;
      } else if (pts.size === 1) {
        pan = { start: local(e), x: view.x, y: view.y };
        swipe = { x0: local(e).x, t0: Date.now() };
      }
    });
    w.addEventListener("pointermove", function (e) {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, local(e));
      var p = Array.from(pts.values());
      if (pts.size >= 2 && pinch) {
        var d = dist(p[0], p[1]), m = mid(p[0], p[1]);
        var ns = Math.min(6, Math.max(1, pinch.s * (d / pinch.d)));
        var k = ns / pinch.s;
        view.s = ns;
        view.x = m.x - (pinch.m.x - pinch.x) * k;
        view.y = m.y - (pinch.m.y - pinch.y) * k;
        apply(true);
        return;
      }
      if (pts.size === 1 && pan) {
        var c = local(e);
        if (view.s > 1.001) {
          view.x = pan.x + (c.x - pan.start.x);
          view.y = pan.y + (c.y - pan.start.y);
          apply(false);
        }
      }
    });
    function up(e) {
      if (textTap) {
        var moved = Math.hypot(e.clientX - textTap.x, e.clientY - textTap.y);
        var tap = textTap; textTap = null;
        if (moved < 12) placeText({ clientX: tap.x, clientY: tap.y });
        return;
      }
      var c = local(e);
      if (pts.size === 1 && swipe && S.role === "host" && view.s <= 1.001) {
        var dx = c.x - swipe.x0;
        if (Math.abs(dx) > 55 && Date.now() - swipe.t0 < 900) setPage(view.page + (dx < 0 ? 1 : -1));
      }
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) { pan = null; swipe = null; }
    }
    w.addEventListener("pointerup", up);
    w.addEventListener("pointercancel", up);
    w.addEventListener("wheel", function (e) {
      if (S.role !== "host" || !S.fileUrl) return;
      e.preventDefault();
      var c = local(e);
      var ns = Math.min(6, Math.max(1, view.s * (e.deltaY < 0 ? 1.12 : 0.89)));
      var k = ns / view.s;
      view.x = c.x - (c.x - view.x) * k;
      view.y = c.y - (c.y - view.y) * k;
      view.s = ns;
      apply(true);
    }, { passive: false });
    w.addEventListener("dblclick", function () { if (S.role === "host") reset(); });
    window.addEventListener("resize", function () { if (doc) renderPage(); apply(false); });
  }

  function setState(st) {
    if (!st) return;
    if (st.page) view.page = st.page;
    if (typeof st.s === "number") view.s = st.s;
    if (typeof st.x === "number") view.x = st.x;
    if (typeof st.y === "number") view.y = st.y;
    if (doc && st.page && st.page !== view.page) renderPage();
    apply(false);
  }
  window.RoomsFile = { load: load, reset: reset, state: view, apply: apply, set: setState, setPage: setPage, pages: function () { return pages; } };
  window.addEventListener("load", bind);
})();
