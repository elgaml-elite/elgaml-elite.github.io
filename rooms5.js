/* ===== ELGAML ELITE — Rooms (clean rebuild) =====
   One file. Own namespace (rms-*), own state, own API client.
   Depends only on: window.API (room backend), window.AX (platform session),
   and the Supabase JS client loaded on demand for realtime.
   No code, ids or styles carried over from the previous rooms implementation. */
(function () {
  var AVX = true;
  var VER = (function () {
    try { var s = (document.currentScript && document.currentScript.src) || ""; var m = s.match(/rooms5?\.js\?v=(\d+)/); return m ? m[1] : "41"; } catch (e) { return "41"; }
  })();
  var ICE = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }, { urls: "stun:stun.cloudflare.com:3478" }];
  var ICE_KEY = "eg_ice_v2";
  function iceSig(a) { try { return JSON.stringify(a || []); } catch (e) { return ""; } }
  function iceCached() {
    try {
      var raw = sessionStorage.getItem(ICE_KEY); if (!raw) return null;
      var o = JSON.parse(raw); if (!o || !o.s || !o.s.length) return null;
      if (o.exp && Date.now() > o.exp) return null;
      return o.s;
    } catch (e) { return null; }
  }
  function iceSave(arr, exp) {
    try { sessionStorage.setItem(ICE_KEY, JSON.stringify({ s: arr, exp: exp || (Date.now() + 1800000) })); } catch (e) {}
  }
  function iceApply(arr, why) {
    if (!arr || !arr.length) return;
    var before = iceSig(ICE);
    ICE = arr;
    if (iceSig(ICE) !== before) {
      try { (window.__iceLog = window.__iceLog || []).push({ t: Date.now(), why: why || "", n: arr.length }); } catch (e) {}
      if (AVX) { try { avRebuildAll(); } catch (e) {} }
    }
  }
  function iceLoad() {
    var c = iceCached();
    if (c) { iceApply(c, "cache"); K.iceReady = 1; return Promise.resolve("cache"); }
    var tries = 0;
    function go() {
      tries++;
      return api({ turn: "1" }).then(function (j) {
        if (j && j.iceServers && j.iceServers.length) {
          var exp = 0; try { exp = Date.parse(j.expiresAt || "") || 0; } catch (e) {}
          iceSave(j.iceServers, exp ? Math.min(exp - 60000, Date.now() + 1800000) : 0);
          iceApply(j.iceServers, "net" + tries);
          return true;
        }
        return false;
      }).catch(function () { return false; });
    }
    return go().then(function (ok) {
      if (ok) return true;
      return new Promise(function (r) { setTimeout(r, 2000); }).then(go);
    }).then(function (ok) {
      K.iceReady = 1;
      if (AVX) { try { syncPeers(); } catch (e) {} }
      try { (window.__iceLog = window.__iceLog || []).push({ t: Date.now(), done: ok ? 1 : 0, tries: tries, n: ICE.length }); } catch (e) {}
      return ok;
    });
  }
  if (window.ROOMS) return;
  var SB_URL = "https://bzumpiccouyhkmnvthmt.supabase.co";
  var SB_KEY = "sb_publishable_WixxD9pcCGdEdQesExxNwA_N_KOMSSl";
  var INK = ["#111827", "#1d4ed8", "#b91c1c", "#047857"];
  var INKN = { "#111827": "أسود", "#1d4ed8": "أزرق", "#b91c1c": "أحمر", "#047857": "أخضر" };
  var SIZES = [2, 4, 8, 16, 32];
  var CAP_DEFAULT = 200;

  var DOCW = 2400, DOCH = 1800, MUA = false, HM = false, HC = false, MC = false, V = { z: 1, x: 0, y: 0, init: false }, ptrs = {}, G = null, PAN = null;
  var K = {
    open: false, mounted: false, code: null, name: "", key: "", host: false, cap: CAP_DEFAULT,
    rooms: [], chat: [], strokes: [], presence: [],
    tool: "pen", color: INK[0], size: 4,
    uid: "", me: "", av: 1,
    ch: null, sb: null, sbp: null, stream: null, streamP: null, micOn: false, ro: false,
    pcs: {}, ice: {}, imgTry: 1, imgFid: null, beat: 0, clock: 0, lst: 0, joinedAt: 0,
    drawing: false, cur: null, busy: false
  };

  /* ---------- tiny helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ini(n) { return (String(n || "؟").trim().charAt(0)) || "؟"; }
  function avImg(av, name) { var k = +av || 0; if (k < 1 || k > 12) return esc(ini(name)); return '<img src="avatars/av_' + ("0" + k).slice(-2) + '.webp" alt="">'; }
  function dur(ms) { var s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60), h = Math.floor(m / 60); s %= 60; m %= 60; return (h ? h + ":" : "") + (m < 10 && h ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s; }

  var SPR = {
    mic: '<path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v2.5"/>',
    micoff: '<path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v2.5"/><path d="M4 4l16 16"/>',
    pen: '<path d="M4 20l4-1 9.5-9.5a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/>',
    board: '<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M12 16.5v3M8 21h8"/>',
    eraser: '<path d="M7 17l7-7 4 4-7 7z"/><path d="M14 10l3-3a2 2 0 0 1 3 3l-3 3"/><path d="M4 21h9"/>',
    chat: '<path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z"/>',
    people: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 7.2a3 3 0 0 1 0 5.6"/><path d="M17 14.4c2.2.6 3.6 2.3 3.6 4.6"/>',
    leave: '<path d="M10 5H5.5v14H10"/><path d="M15 8.5l3.5 3.5-3.5 3.5"/><path d="M18.5 12H9"/>',
    undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h9a6 6 0 1 1 0 12"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    unlock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/>'
  };
  function ic(id, n) { n = n || 18; return '<svg viewBox="0 0 24 24" width="' + n + '" height="' + n + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (SPR[id] || "") + "</svg>"; }

  /* ---------- styles ---------- */
  var CSS = [
    "#rms-root{position:fixed;inset:0;z-index:80;display:none;background:radial-gradient(70% 40% at 80% -6%,rgba(185,244,255,.16),transparent 60%),linear-gradient(180deg,#101116,#0a0a0c 45%,#070709);color:#eef2f7;direction:rtl;overflow-y:auto;overscroll-behavior:contain;font-family:inherit}",
    "#rms-root.on{display:block}",
    "#rms-app{max-width:520px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;padding:14px 0 18px}",
    "#rms-btn{position:fixed;inset-inline-start:16px;bottom:78px;z-index:60;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:22px;border:1px solid rgba(255,255,255,.16);background:rgba(20,22,28,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#eef2f7;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}",
    "#rms-btn b{background:linear-gradient(180deg,#5ee89a,#22c55e);color:#04220f;border-radius:11px;padding:2px 7px;font-size:12px}",
    ".rms-hd{display:flex;align-items:center;gap:10px;row-gap:6px;flex-wrap:wrap;padding:0 16px 10px}",
    ".rms-hd .t{flex:1 1 100%;order:-1;min-width:0;overflow:hidden}.rms-hd h4{font-size:16px;font-weight:800;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rms-hd p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rms-me{color:#f3d98b;font-weight:800;cursor:pointer;text-decoration:underline;text-underline-offset:2px}",
    ".rms-hd h3{font-size:17px;font-weight:800;letter-spacing:.2px}",
    ".rms-hd p{font-size:11px;color:#8d98a6;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
    ".rms-x{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#cfd9e4;display:flex;align-items:center;justify-content:center;cursor:pointer}",
    ".rms-code{display:flex;gap:8px;padding:0 16px 12px}",
    ".rms-code input{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px 14px;color:#eef2f7;font-size:13px;font-family:inherit;outline:none}",
    ".rms-code input::placeholder{color:#78838f}",
    ".rms-pri{background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;border:0;border-radius:14px;padding:12px 18px;font-size:13px;font-weight:800;font-family:inherit;cursor:pointer}",
    "#rms-backbtn{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:79;display:none;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:rgba(16,17,22,.94);color:#eef2f7;border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 30px rgba(0,0,0,.45);font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}",
    "#rms-backbtn.on{display:inline-flex}",
    "#rms-backbtn i{width:8px;height:8px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 4px rgba(61,220,132,.18);display:block}",
    ".rms-list{padding:0 16px;display:flex;flex-direction:column;gap:9px}",
    ".rms-dead{opacity:.55}.rms-row{display:flex;align-items:center;gap:11px;padding:12px 13px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);cursor:pointer}",
    ".rms-row .n{flex:1;min-width:0;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".rms-row .c{font-size:11px;color:#8d98a6}",
    ".rms-row .k{font-family:ui-monospace,monospace;font-size:12px;letter-spacing:2px;color:#8fe6ff;background:rgba(143,230,255,.1);padding:3px 8px;border-radius:8px}",
    ".rms-empty{text-align:center;color:#8d98a6;font-size:12.5px;padding:26px 20px;line-height:1.6}",
    ".rms-cta{margin:14px 16px 0;display:flex;gap:9px}",
    ".rms-cta button{flex:1}",
    /* room */
    ".rms-rh{display:flex;align-items:center;gap:10px;row-gap:6px;flex-wrap:wrap;padding:0 16px 8px}",
    ".rms-rh .t{flex:1 1 100%;order:-1;min-width:0;text-align:center}",
    ".rms-rh h4{font-size:15px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}",
    ".rms-rh p{font-size:10.5px;color:#8d98a6;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
    ".dgq{font-weight:800}.dgq.f{color:#5fe0a0}.dgq.m{color:#f3d98b}.dgq.s{color:#ff8f8f}.dgq.u{color:#c8d2dc}",
    ".rms-host{font-size:8.5px;font-weight:800;letter-spacing:1px;color:#04220f;background:linear-gradient(180deg,#5ee89a,#22c55e);padding:2px 6px;border-radius:6px;margin-inline-start:6px;vertical-align:middle}",
    ".rms-timer{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#9aa6b4;background:rgba(255,255,255,.06);padding:5px 9px;border-radius:9px}",
    ".rms-timer i{width:6px;height:6px;border-radius:50%;background:#22c55e;display:block}",
    ".rms-cavs{display:flex;align-items:center;gap:7px;padding:0 18px 8px;overflow-x:auto;scrollbar-width:none}",
    ".rms-cavs::-webkit-scrollbar{display:none}",
    ".rms-av{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#0a0a0c;background:linear-gradient(150deg,#fff,#c6d0db 40%,#eef5fb 62%,#9aa6b4);flex:0 0 auto;box-shadow:0 0 0 2px rgba(255,255,255,.12)}",
    ".rms-av.mute{opacity:.45}",
    ".rms-av img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}",
    ".rms-cav{width:22px;height:22px;border-radius:50%;overflow:hidden;flex:0 0 auto;display:inline-block;vertical-align:-7px;margin-left:6px;background:#2a3140}.rms-cav img{width:100%;height:100%;object-fit:cover;display:block}",
    ".rms-bub .nc{color:#fff}",
    ".rms-cnt{font-size:11px;color:#98a3b1;font-weight:600;white-space:nowrap}",
    ".rms-stage{padding:0 16px 8px}",
    ".rms-board{position:relative;width:100%;height:min(46vh,320px);border-radius:22px;background:#fff;border:1px solid rgba(0,0,0,.12);overflow:hidden;box-shadow:0 18px 40px -24px rgba(0,0,0,.9)}",
    ".rms-board canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}",
    ".rms-bld{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;pointer-events:none;align-items:center;gap:8px;background:rgba(15,18,24,.88);color:#eef3f9;font:700 12px/1.4 inherit;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 26px -14px #000;white-space:nowrap}",
    ".rms-bld i{display:block;width:12px;height:12px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#e2b53b;animation:rmsSpin .7s linear infinite}",
    "@keyframes rmsSpin{to{transform:rotate(360deg)}}",
    ".rms-vnote{display:none;position:absolute;top:8px;right:8px;z-index:8;pointer-events:none;background:rgba(226,181,59,.94);color:#1a1204;font:800 11px/1 inherit;padding:7px 10px;border-radius:9px;box-shadow:0 6px 16px -8px #000}",
    ".rms-guest .rms-vnote{display:block}",
    ".rms-guest .rms-micbtn{display:none!important}",
    ".rms-guest #rms-rec{display:none!important}",
    ".rms-rostat{display:none}",
    ".rms-guest .rms-rostat{display:inline-flex;align-items:center;gap:5px;margin-inline-start:8px;padding:4px 9px;border-radius:999px;background:rgba(15,18,24,.74);border:1px solid rgba(255,255,255,.18);font:800 10px/1 inherit;color:#dfe6ee;white-space:nowrap}",
    ".rms-rostat i{display:block;width:6px;height:6px;border-radius:50%;background:#8d98a6}",
    ".rms-rostat.on i{background:#3ecf8e}",
    ".rms-rostat.idle i{background:#e2b53b}",
    ".rms-rostat.re i{background:#ff6b6b}",
    ".rms-rostat.wait i{background:#8d98a6}",
    ".rms-mode,#rms-mode,.rms-vnote,.rms-strip,.rms-fnav,#rms-fnav{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
    "#rms-filecv{pointer-events:none}",
    ".rms-mode{position:absolute;top:8px;left:8px;z-index:6;display:flex;gap:4px;background:rgba(15,18,24,.82);border:1px solid rgba(255,255,255,.16);border-radius:11px;padding:3px}",
    "#rms-mode{position:static;top:auto;left:auto;z-index:1;width:max-content;margin:0 auto 6px 0;align-self:flex-start}",
    ".rms-mode button{border:0;background:transparent;color:#cfd9e4;font:700 11px/1 inherit;padding:6px 10px;border-radius:8px;cursor:pointer}",
    ".rms-mode button.on{background:#e2b53b;color:#151515}",
    ".rms-fprog{position:absolute;inset:0;display:none;align-items:center;justify-content:center;z-index:7;background:rgba(10,13,18,.62);color:#eef3f9;font:700 13px/1.9 inherit;text-align:center;padding:18px}",
    ".rms-fprog.on{display:flex}",
    ".rms-fpb{width:min(72%,260px);height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;margin:9px auto 0}",
    ".rms-fpb i{display:block;height:100%;width:0;background:#e2b53b;transition:width .25s}.rms-fpb.ind i{width:34%;animation:rmsInd 1.1s linear infinite}@keyframes rmsInd{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}",
    ".rms-fnav{position:absolute;bottom:10px;left:10px;display:none;align-items:center;gap:6px;z-index:5;background:rgba(15,18,24,.84);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:4px 6px}",
    ".rms-fnav.on{display:flex}#rms-pprev,#rms-pnext{min-width:34px;font-size:19px;font-weight:900}",
    ".rms-fnav button{min-width:30px;height:30px;border-radius:9px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.1);color:#eef3f9;font-size:15px;font-weight:800;line-height:1;cursor:pointer;padding:0}",
    ".rms-fnav span{font-size:11px;font-weight:700;color:#dbe6f2;font-variant-numeric:tabular-nums}",
    "#rms-fnav{position:static;bottom:auto;left:auto;width:max-content;margin:6px auto 0 0;align-self:flex-start}",
    ".rms-tag{position:absolute;top:10px;left:10px;font-size:10px;font-weight:700;color:#334155;background:rgba(0,0,0,.06);border:1px solid rgba(0,0,0,.1);padding:4px 9px;border-radius:8px}",
    ".rms-msgs{display:flex;flex-direction:column;gap:2px;max-height:150px;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:0 16px 6px;justify-content:flex-start}",
    ".rms-bub{display:block;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.08);border-inline-start:3px solid rgba(143,230,255,.55);border-radius:16px;padding:8px 11px;font-size:12px;color:#e6edf5;max-width:84%;line-height:1.4;margin:0 0 6px auto;word-break:break-word}",
    ".rms-bub.mine{background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.3);border-inline-start-color:#22c55e;color:#d9ffe9;margin:0 auto 6px 0}",
    ".rms-bub .nc{display:block;font-size:9.5px;font-weight:800;color:#8fe6ff;letter-spacing:.3px;margin-bottom:2px}",
    ".rms-bub.mine .nc{color:#5ee89a}",
    ".rms-chtog{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 auto 4px;padding:3px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#dbe6f2;font-size:12px;cursor:pointer;flex:0 0 auto}.rms-chtog i{font-style:normal;transition:transform .25s}",
    ".rms-mode button{position:relative}",
    ".rms-mode button::after{content:\"\";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:44px;height:44px}",
    ".rms-chtog{position:relative}",
    ".rms-chtog::after{content:\"\";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:100%;min-width:44px;height:44px}",    "#rms-app.chc .rms-msgs,#rms-app.chc .rms-chatbar,#rms-app.chc .rms-locknote{display:none!important}#rms-app.chc .rms-chtog i{transform:rotate(180deg)}",
    ".rms-chatbar{display:flex;align-items:center;gap:8px;padding:0 16px 8px}",
    ".rms-chatbar input{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:12px 14px;color:#eef2f7;font-size:12px;font-family:inherit;outline:none}",
    ".rms-bub.failed{background:rgba(224,96,127,.14);border:1px solid rgba(224,96,127,.45)}",
    ".rms-fail{display:block;margin-top:3px;font-size:10.5px;font-weight:800;color:#ffb4b4;cursor:pointer;font-style:normal}",
    ".rms-locknote{flex:0 0 auto;margin:0 14px 8px;padding:8px 10px;border-radius:12px;background:rgba(224,96,127,.12);border:1px solid rgba(224,96,127,.32);color:#ffc9d5;font-size:11.5px;font-weight:700;text-align:center}",
    "#rms-chatlock.on{color:#ffc9d5;border-color:rgba(224,96,127,.45);background:rgba(224,96,127,.18)}",
    ".rms-chatbar input:disabled{color:#8d98a6;background:rgba(255,255,255,.03);border-style:dashed;cursor:not-allowed}",
    ".rms-chatbar button:disabled{opacity:.35;cursor:not-allowed}",
    ".rms-chatbar button{width:42px;height:42px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;cursor:pointer}",
    ".rms-strip{display:flex;flex-wrap:wrap;align-items:center;gap:6px;row-gap:6px;padding:0 16px 6px;overflow-x:visible;scrollbar-width:none}",
    ".rms-strip::-webkit-scrollbar{display:none}",
    ".rms-strip button{width:34px;height:34px;border-radius:11px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.055);color:#cfd9e4;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:13px;cursor:pointer;flex:0 0 auto}",
    ".rms-strip button.on{background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;border-color:transparent}",
    ".rms-strip .sw{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.25);cursor:pointer;flex:0 0 auto}",
    ".rms-strip .sw.on{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.35)}",
    ".rms-strip .div{width:1px;height:20px;background:rgba(255,255,255,.12);flex:0 0 auto}",
    ".rms-sheet{position:relative;margin:4px 10px 10px;border-radius:24px;padding:16px 12px 12px;background:rgba(24,27,34,.78);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}",
    ".rms-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}",
    ".rms-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:62px;border-radius:16px;font-size:10.5px;font-weight:700;color:#cfd9e4;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);font-family:inherit;padding:0;cursor:pointer}",
    ".rms-tile.on{background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;border-color:transparent}",
    ".rms-fab{position:absolute;top:-26px;right:16px;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;border:0;box-shadow:0 16px 30px -14px #000;cursor:pointer}",
    ".rms-fab.off{background:rgba(255,255,255,.08);color:#ff9db5}",
    ".rms-x.micbtn.off{color:#ff9db5;border-color:rgba(255,157,181,.4);background:rgba(255,90,110,.14)}",
    ".rms-x.micbtn.on{color:#8ff0c0;border-color:rgba(143,240,192,.4);background:rgba(34,197,94,.16)}",
    ".rms-share{position:absolute;top:-22px;left:16px;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(24,27,34,.92);border:1px solid rgba(255,255,255,.14);color:#cfd9e4;cursor:pointer}",
    /* sheet overlay */
    "#rms-scrim{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:85;display:none}",
    "#rms-scrim.on{display:block}",
    "#rms-sheet{position:fixed;left:50%;bottom:0;transform:translate(-50%,110%);width:100%;max-width:520px;z-index:86;background:#12141a;border-radius:22px 22px 0 0;border-top:1px solid rgba(255,255,255,.1);padding:16px 16px 22px;transition:transform .22s ease;direction:rtl;max-height:78vh;overflow-y:auto}",
    "#rms-sheet.on{transform:translate(-50%,0)}",
    "#rms-sheet h5{font-size:14px;font-weight:800;margin-bottom:10px}",
    "#rms-sheet .pr{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px}",
    "#rms-sheet .pr:last-child{border-bottom:0}",
    "#rms-sheet input{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:11px 13px;color:#eef2f7;font-size:13px;font-family:inherit;outline:none;margin-bottom:10px}",
    "#rms-sheet .btns{display:flex;gap:8px;margin-top:6px}",
    "#rms-sheet .btns button{flex:1}",
    "#rms-toast{position:fixed;left:50%;bottom:96px;transform:translate(-50%,16px);z-index:120;opacity:0;transition:.2s;padding:10px 14px;border-radius:12px;font-size:12px;font-weight:700;color:#0a0a0c;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 60%,#9aa6b4);box-shadow:0 16px 30px -16px rgba(0,0,0,.9);pointer-events:none;max-width:88vw;text-align:center}",
    "#rms-toast.on{opacity:1;transform:translate(-50%,0)}",
    "#rms-toast.bad{background:linear-gradient(180deg,#ff9db5,#e0607f)}",
    "@media (max-width:820px){",
    "#rms-root{overflow:hidden!important;height:100dvh!important;max-height:100dvh!important}",
    "#rms-root.on{display:flex!important;flex-direction:column}",
    "#rms-app{width:100%!important;min-width:0!important;height:100%!important;min-height:0!important;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 calc(env(safe-area-inset-bottom,0px) + 6px)!important;overflow:hidden}",
    "#rms-rh,#rms-cavs,.rms-msgs,.rms-strip,.rms-sheet{flex:0 0 auto}",
    ".rms-stage{flex:1 1 auto!important;min-height:0;display:flex;flex-direction:column;padding:0 12px 6px}",
    ".rms-board{flex:1 1 auto!important;height:auto!important;min-height:150px;width:100%}",
    "#rms-hgone{position:fixed;top:calc(env(safe-area-inset-top,0px) + 54px);left:50%;transform:translateX(-50%);z-index:70;display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;background:rgba(42,18,24,.96);border:1px solid rgba(224,96,127,.45);color:#ffc9d5;font-size:12.5px;font-weight:700;box-shadow:0 18px 34px -18px #000;max-width:92vw;direction:rtl}",
    "#rms-hgone button{border:0;border-radius:10px;padding:7px 11px;font:inherit;font-size:12px;font-weight:800;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;cursor:pointer;flex:0 0 auto}",
    ".rms-msgs{flex:0 0 auto!important;height:clamp(96px,15.5vh,150px)!important;max-height:none!important;min-height:0!important;margin:0 12px;padding:6px 4px 4px;border-top:1px solid rgba(255,255,255,.08);border-radius:14px 14px 0 0}",
    "@media (max-height:820px){.rms-stage{flex:0 0 auto!important}.rms-board{min-height:clamp(300px,44vh,430px)!important}#rms-app{overflow-y:auto!important;-webkit-overflow-scrolling:touch}.rms-msgs{height:clamp(76px,11vh,120px)!important}.rms-rh{gap:6px!important;padding:0 12px 4px!important}.rms-rh p{display:none!important}.rms-rh h4{font-size:14px!important}.rms-rh .rms-x,.rms-rh #rms-share{width:32px!important;height:32px!important}}",
    "}",
    "#rms-toast{top:calc(env(safe-area-inset-top,0px) + 104px)!important;bottom:auto!important;padding:7px 12px;border-radius:10px;font-size:11.5px;transform:translate(-50%,-8px)!important}",
    "#rms-toast.on{transform:translate(-50%,0)!important}",
    "#rms-toast.bad{background:#2a1218!important;border:1px solid rgba(224,96,127,.45);color:#ffc9d5}",
    "body.rms-open #rms-btn,body.rms-open .eginst{display:none!important}",
    "#rms-imgview{position:fixed;inset:0;z-index:130;background:rgba(6,7,10,.97);display:none;align-items:center;justify-content:center;padding:12px}",
    "#rms-imgview.on{display:flex}",
    "#rms-imgview img{max-width:100%;max-height:100%;border-radius:14px;box-shadow:0 24px 60px -20px #000}",
    "#rms-imgview .x{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);border:0;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;cursor:pointer}",
    "#rms-imgview .who{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);left:50%;transform:translateX(-50%);font-size:12px;font-weight:700;color:#e8eef6;background:rgba(255,255,255,.1);padding:7px 14px;border-radius:11px}",
    "#rms-imgbtn{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#cfd9e4;display:flex;align-items:center;justify-content:center;flex:0 0 auto;cursor:pointer}",
    ".rms-fab{position:absolute!important;right:12px!important;bottom:12px!important;top:auto!important;left:auto!important;width:68px!important;height:68px!important;background:linear-gradient(160deg,#ff5a6e,#e01934)!important;color:#fff!important;border:2px solid rgba(255,255,255,.28)!important;box-shadow:0 18px 34px -14px rgba(224,25,52,.85)!important;z-index:5!important}",
    ".rms-fab.off{background:linear-gradient(160deg,#2a2f39,#14171d)!important;color:#8d98a6!important;border-color:rgba(255,255,255,.14)!important;box-shadow:0 14px 28px -16px #000!important}",
    ".rms-fab svg{width:27px!important;height:27px!important}",
    "@media (max-width:820px){",
    ".rms-rh #rms-share{position:static!important;top:auto!important;left:auto!important;width:36px!important;height:36px!important;margin:0!important;flex:0 0 auto}",
    ".rms-strip{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden;max-width:100%;min-width:0;scrollbar-width:none;-webkit-overflow-scrolling:touch;touch-action:pan-x;overscroll-behavior-x:contain}",
    ".rms-strip::-webkit-scrollbar,.rms-grid::-webkit-scrollbar{display:none}",
    ".rms-strip>*{flex:0 0 auto!important}",
    ".rms-grid{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:9px!important;overflow:visible!important;max-width:100%!important;min-width:0!important}@media (max-width:420px){.rms-grid{grid-template-columns:repeat(3,1fr)!important;gap:7px!important}.rms-tile{min-width:0!important}}",
    ".rms-tile{width:78px!important}",
    "}",
    ".rms-ho{display:none!important}.rms-ishost .rms-ho{display:flex!important}",
    ".rms-guest .rms-sheet,.rms-nopanel .rms-sheet{display:none!important}",
    ".rms-nopanel .rms-msgs{max-height:none!important}",
    ".plat-l{max-height:46vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px}",
    "/* v31 layout fixes */",
    "@media(min-width:900px){#rms-app{max-width:min(1280px,96vw)!important}}",
    "@media(max-width:899px){#rms-app{height:100%!important;min-height:0!important;display:flex!important;flex-direction:column!important}.rms-stage{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}.rms-board{flex:1 1 auto!important;height:auto!important;min-height:clamp(240px,58vh,700px)!important}.rms-msgs{flex:0 0 auto!important}.rms-grid{flex:0 0 auto!important;position:relative!important;top:auto!important;transform:none!important;margin-top:8px!important}}",
    "@media(max-height:820px) and (max-width:899px){.rms-stage{flex:1 1 auto!important}.rms-board{min-height:clamp(210px,50vh,470px)!important}}",
    "#rms-sheet .plat-i{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:right;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#e8eef6;font:inherit;font-size:13px;padding:11px 12px;border-radius:12px;cursor:pointer}",
    "#rms-sheet .plat-i b{font-weight:800}",
    "#rms-pv{position:fixed;inset:0;z-index:140;background:#05060a;display:none}",
    "#rms-pv.on{display:block}",
    "#rms-pv iframe{width:100%;height:100%;border:0}",
    "#rms-pv .x{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);border:0;color:#fff;font-size:20px;z-index:2;cursor:pointer}",
    "#rms-rec{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#ffdede;font:800 11px/1 inherit;cursor:pointer}",
    "#rms-rec .d{width:9px;height:9px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 0 3px rgba(255,77,77,.18)}",
    "#rms-rec.on{background:rgba(255,77,77,.18);border-color:rgba(255,77,77,.5);color:#fff}",
    "#rms-rec .lb{font-family:inherit}",
    ".rms-main{display:flex;flex-direction:column;min-height:0;flex:1 1 auto}",
    ".rms-chatcol{display:flex;flex-direction:column;min-height:0;flex:0 0 auto}",
    ".rms-msgs{height:clamp(120px,20vh,220px)}",
    "@media (min-width:900px){#rms-app{max-width:1080px}#rms-app .rms-main{flex-direction:row;gap:14px;align-items:stretch}#rms-app .rms-main>.rms-stage{flex:1 1 auto;min-width:0}#rms-app .rms-main>.rms-chatcol{flex:0 0 340px;justify-content:flex-start}#rms-app .rms-msgs{height:auto!important;flex:1 1 auto;min-height:180px}}"
    ,"/* v32 room layout: board fills, toolbar pinned */"
    ,"@media(max-width:899px){#rms-app{height:100dvh!important;min-height:0!important;max-height:100dvh!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;padding-top:calc(env(safe-area-inset-top,0px) + 4px)!important}"
    +"#rms-app .rms-main{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}"
    +"#rms-app .rms-stage{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;padding:0 10px 4px!important}"
    +"#rms-app .rms-board{flex:1 1 auto!important;height:auto!important;min-height:0!important;max-height:none!important;width:100%!important}"
    +"#rms-app .rms-chatcol{flex:0 0 auto!important;padding:0!important;margin:0!important}#rms-app .rms-chatbar{padding:2px 10px 2px!important;margin:0!important}#rms-app .rms-strip{margin:2px 0!important;padding:2px 8px!important}"
    +"#rms-app .rms-msgs{flex:0 0 auto!important;height:clamp(56px,7.5vh,88px)!important;min-height:0!important;margin:0 10px!important;padding:2px 4px!important}"
    +"#rms-app.chc .rms-msgs,#rms-app.chc .rms-chatbar{display:none!important}"
    +"#rms-app .rms-grid{flex:0 0 auto!important;position:relative!important;top:auto!important;transform:none!important}"
    +"}"
    ,"@media(min-width:900px){#rms-app .rms-stage{flex:1 1 auto!important;min-height:0!important;overflow:hidden!important}#rms-app .rms-board{height:auto!important;min-height:280px!important;max-height:100%!important;flex:1 1 auto!important}}",
    "#rms-app .rms-strip{position:relative!important;z-index:60!important}",
    "#rms-app{box-sizing:border-box!important}#rms-app .rms-strip .czi{display:none!important}#rms-app .rms-strip.czo .czi{display:inline-flex!important}@media(min-width:900px){#rms-app .rms-main>.rms-stage{display:flex!important;flex-direction:column!important;min-height:0!important}#rms-app .rms-board{flex:1 1 auto!important;height:auto!important;min-height:280px!important;max-height:none!important}#rms-app .rms-chatcol>.rms-msgs{flex:1 1 auto!important;height:auto!important;max-height:none!important;min-height:0!important}}@media (pointer:coarse) and (max-height:560px),(orientation:landscape) and (max-height:560px) and (max-width:900px){#rms-app{height:100dvh!important;overflow:hidden!important;padding-top:2px!important}#rms-app .rms-rh{padding:0 10px 2px!important;row-gap:2px!important}#rms-app .rms-rh .t{flex:1 1 auto!important;order:0!important;text-align:start!important}#rms-app .rms-rh h4{font-size:13px!important}#rms-app .rms-rh p{display:none!important}#rms-app .rms-rh .rms-x,#rms-app .rms-rh #rms-share,#rms-app .rms-rh #rms-rec{width:30px!important;height:30px!important;font-size:10px!important}#rms-app .rms-rh .rms-timer{font-size:10px!important;padding:3px 6px!important}#rms-app .rms-cavs{display:none!important}#rms-app .rms-msgs{display:none!important}#rms-app .rms-chatbar{display:none!important}#rms-app .rms-chatcol{display:none!important}#rms-app.lchat .rms-chatcol{display:flex!important}#rms-app.lchat .rms-msgs{display:flex!important;height:44px!important;flex:0 0 auto!important}#rms-app.lchat .rms-chatbar{display:flex!important;flex:0 0 auto!important}#rms-app .rms-main{flex:1 1 auto!important;min-height:0!important}#rms-app .rms-stage{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;padding:0 10px 2px!important}#rms-app .rms-board{flex:1 1 auto!important;height:auto!important;min-height:0!important;max-height:none!important}#rms-app .rms-strip{flex:0 0 auto!important;display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:44px!important;padding:2px 8px!important;gap:4px!important}#rms-app .rms-strip button{width:32px!important;height:32px!important;min-width:32px!important}#rms-app .rms-strip .sw{width:24px!important;height:24px!important}#rms-app .rms-strip .div{height:22px!important}#rms-app .rms-strip.czo{flex-wrap:wrap!important;overflow:visible!important;max-height:none!important;height:auto!important}#rms-app.lchat .rms-sheet{max-height:48px!important;padding:4px!important}#rms-app.lchat .rms-tile{height:34px!important}#rms-app .rms-sheet{flex:0 0 auto!important;margin:2px 8px 2px!important;padding:6px!important;max-height:58px!important}#rms-app .rms-grid{grid-template-columns:repeat(6,1fr)!important;gap:5px!important}#rms-app .rms-tile{height:40px!important;font-size:9px!important;gap:2px!important}#rms-app .rms-fab{width:40px!important;height:40px!important;top:-16px!important;right:10px!important}}@media(max-width:520px){#rms-app .rms-strip{flex-wrap:wrap!important;overflow:visible!important;max-width:100%!important;padding:2px 8px 4px!important;gap:5px!important;row-gap:5px!important}#rms-app .rms-strip>*{flex:0 0 auto!important}#rms-app .rms-strip button{width:36px!important;height:36px!important}#rms-app .rms-strip .sw{width:30px!important;height:30px!important}#rms-app .rms-strip .div{height:26px!important}#rms-app .rms-msgs{height:clamp(36px,5.5vh,60px)!important}#rms-mode{margin:0 auto 4px 0!important}#rms-app{padding-bottom:0!important;height:100dvh!important;box-sizing:border-box!important}#rms-app .rms-sheet{margin-bottom:0!important;padding-bottom:2px!important}#rms-app .rms-strip #rms-cztog.on{outline:2px solid #e2b53b!important;outline-offset:1px}}}"
  ].join("\n");

  /* ---------- api + session ---------- */
  function api(body) {
    var url = window.API || "";
    if (!url) return Promise.resolve({ error: "noapi" });
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .catch(function () { return { error: "net" }; });
  }
  /* ---- outbox ---- */
  function obKey() { return "eg_ob_" + (K.code || ""); }
  function obLoad() { try { return JSON.parse(localStorage.getItem(obKey()) || "[]") || []; } catch (e) { return []; } }
  function obSave(a) { try { localStorage.setItem(obKey(), JSON.stringify(a.slice(-40))); } catch (e) {} }
  var OBK = 0, OBT = 0, OBN = 0;
  function obPush(body, key) {
    if (!K.code || !token()) return;
    body.tk = token(); body.c = K.code;
    var a = obLoad();
    if (key) { a = a.filter(function (x) { return x.k !== key; }); body.k = key; }
    body.q = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    a.push(body); obSave(a); obFlush();
  }
  function obFlush() {
    if (OBK || !K.code) return;
    var a = obLoad(); if (!a.length) return;
    OBK = 1;
    var it = a[0], body = {};
    for (var kk in it) { if (kk !== "k" && kk !== "q") body[kk] = it[kk]; }
    api(body).then(function (j) {
      OBK = 0;
      if (j && !j.error) {
        obSave(obLoad().filter(function (x) { return x.q !== it.q; }));
        OBN = 0; obFlush();
      } else {
        OBN = Math.min(16, OBN + 1);
        if (!OBT) OBT = setTimeout(function () { OBT = 0; obFlush(); }, Math.min(15000, 800 * Math.pow(2, OBN - 1)));
      }
    }, function () {
      OBK = 0; OBN = Math.min(16, OBN + 1);
      if (!OBT) OBT = setTimeout(function () { OBT = 0; obFlush(); }, Math.min(15000, 800 * Math.pow(2, OBN - 1)));
    });
  }
  function savePg(pg) {
    if (!K.host || !K.code || !token()) return;
    var n = Math.max(1, parseInt(pg, 10) || 1);
    if (K.pgSaved === n) return;
    K.pgSaved = n;
    obPush({ room: "pdf", op: "p", pg: n }, "pg");
  }
  function token() { return (window.AX && window.AX.tk) || ""; }
  function devTag() {
    try {
      var k = "eg_rms_dev", d = localStorage.getItem(k) || "";
      if (!d) { d = Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 5); localStorage.setItem(k, d); }
      return d;
    } catch (e) { return ""; }
  }
  function who() {
    var tk = token();
    var acct = String(tk).split("|")[0].toLowerCase();
    var dt = devTag();
    K.uid = acct;
    K.me = (window.AX && window.AX.nm) || "طالب";
    K.av = (window.AX && window.AX.av) || 1;
    try { var _meEl = document.getElementById("rms-me"); if (_meEl) { _meEl.textContent = K.me && K.me !== "طالب" ? " · إنت: " + K.me : ""; _meEl.onclick = function () { askOk("تسجيل الخروج من الحساب ده على الجهاز؟", function () { localStorage.removeItem("eg_tk"); localStorage.removeItem("eg_an"); localStorage.removeItem("eg_av"); location.reload(); }); }; } } catch (e) {}
    try { if (tk && window.API && !window.__rmsMeChk) { window.__rmsMeChk = 1; fetch(window.API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ acct: "me", tk: tk }) }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && j.name && j.name !== K.me) { K.me = j.name; K.av = j.avatar || K.av; try { if (window.AX) { window.AX.nm = j.name; window.AX.av = K.av; } } catch (e) {} try { localStorage.setItem("eg_an", j.name); localStorage.setItem("eg_av", String(K.av)); } catch (e) {} try { var _e2 = document.getElementById("rms-me"); if (_e2) _e2.textContent = " · إنت: " + j.name; } catch (e) {} try { renderChat(); } catch (e) {} } }).catch(function () {}); } } catch (e) {}
    return !!tk;
  }

  /* ---------- toast + sheet ---------- */
  function seenAdd(c) {
    try {
      var a = JSON.parse(localStorage.getItem("eg_rooms_seen") || "[]");
      if (!Array.isArray(a)) a = [];
      if (a.indexOf(c) < 0) { a.push(c); if (a.length > 60) a = a.slice(a.length - 60); localStorage.setItem("eg_rooms_seen", JSON.stringify(a)); }
    } catch (e) {}
  }
  function seenHas(c) {
    try { var a = JSON.parse(localStorage.getItem("eg_rooms_seen") || "[]"); return Array.isArray(a) && a.indexOf(c) >= 0; } catch (e) { return false; }
  }
  function toast(msg, bad) {
    var t = $("rms-toast");
    if (!t) { t = el("div"); t.id = "rms-toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "on" + (bad ? " bad" : "");
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.className = ""; }, 2800);
  }
  function toastAct(msg, label, fn) {
    var t = $("rms-toast");
    if (!t) { t = el("div"); t.id = "rms-toast"; document.body.appendChild(t); }
    t.innerHTML = "";
    var sp = el("span"); sp.textContent = msg; sp.style.cssText = "flex:1 1 auto;min-width:0";
    var b = el("button"); b.type = "button"; b.textContent = label;
    b.style.cssText = "flex:none;margin-inline-start:10px;border:0;border-radius:9px;padding:5px 10px;background:#f3d98b;color:#14161c;font:700 12px inherit";
    b.onclick = function () { t.className = ""; if (fn) fn(); };
    t.appendChild(sp); t.appendChild(b);
    t.style.display = "flex"; t.style.alignItems = "center"; t.style.gap = "6px";
    t.className = "on bad";
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.className = ""; }, 9000);
  }
  function askOk(msg, fn, no) {
    var old = $("rms-ask"); if (old && old.parentNode) old.parentNode.removeChild(old);
    var w = el("div"); w.id = "rms-ask";
    w.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9000;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 12px;background:rgba(10,12,18,.97);border-top:1px solid rgba(255,255,255,.16);color:#fff;font:700 13px/1.45 inherit;text-align:center";
    w.innerHTML = '<span style="flex:1 1 160px;min-width:140px">' + esc(msg) + "</span>" +
      '<button type="button" id="rms-ask-ok" style="background:#d64040;color:#fff;border:0;border-radius:10px;padding:9px 16px;font:700 13px inherit;cursor:pointer">متأكد</button>' +
      '<button type="button" id="rms-ask-no" style="background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:10px;padding:9px 16px;font:700 13px inherit;cursor:pointer">إلغاء</button>';
    document.body.appendChild(w);
    var close = function () { try { if (w.parentNode) w.parentNode.removeChild(w); } catch (e) {} };
    var okB = $("rms-ask-ok"), noB = $("rms-ask-no");
    if (okB) okB.onclick = function () { close(); try { fn(); } catch (e) {} };
    if (noB) noB.onclick = function () { close(); try { if (no) no(); } catch (e) {} };
    clearTimeout(askOk._t); askOk._t = setTimeout(function () { close(); try { if (no) no(); } catch (e) {} }, 12000);
  }
  function openSheet(html) {
    var s = $("rms-sheet"), sc = $("rms-scrim");
    if (!s) return;
    s.innerHTML = html; s.classList.add("on"); sc.classList.add("on");
    if (K.open && !K.code && !K.sh) { try { history.pushState({ rmsSheet: 1 }, "", location.href); K.sh = 1; } catch (e) {} }
  }
  function closeSheet(fromPop) {
    K.peopleOpen = 0;
    var s = $("rms-sheet"), sc = $("rms-scrim");
    var pop = !!(K.sh && fromPop !== true);
    K.sh = 0;
    if (s) { s.classList.remove("on"); s.innerHTML = ""; }
    if (sc) sc.classList.remove("on");
    if (pop) { K.shLock = Date.now(); try { history.back(); } catch (e) {} }
  }

  /* ---------- mount ---------- */
  function mount() {
    if (K.mounted) return;
    K.mounted = true;
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    var root = el("div"); root.id = "rms-root";
    root.innerHTML = '<div id="rms-app"></div>';
    root.addEventListener("click", function (ev) { try { if (ev.target === root && K.open && !K.code) closeAll(); } catch (e) {} }, false);
    document.body.appendChild(root);
    var sc = el("div"); sc.id = "rms-scrim"; sc.onclick = closeSheet; document.body.appendChild(sc);
    var sh = el("div"); sh.id = "rms-sheet"; document.body.appendChild(sh);
  }


  /* ---------- list cache (instant paint) ---------- */
  function rmsSkel() {
    var h = "";
    for (var i = 0; i < 3; i++) {
      h += '<div class="rms-row rms-sk"><div class="n" style="flex:1">' +
        '<div style="height:11px;width:' + (58 + i * 13) + '%;border-radius:6px;background:rgba(255,255,255,.10);margin-bottom:8px"></div>' +
        '<div style="height:9px;width:38%;border-radius:6px;background:rgba(255,255,255,.06)"></div></div>' +
        '<span class="k" style="width:46px;height:14px;border-radius:6px;background:rgba(255,255,255,.08);display:inline-block"></span></div>';
    }
    return h;
  }
  function rmsCacheGet() {
    try {
      var j = JSON.parse(localStorage.getItem("eg_rms_ls") || "null");
      if (j && j.rooms && j.rooms.length && Date.now() - (j.t || 0) < 864e5) { var rr0 = j.rooms.filter(function (r) { return r && !rmsGoneHas(r.code); }); if (rr0.length) { j.rooms = rr0; return j; } }
    } catch (e) {}
    return null;
  }
  function rmsCacheSave(list) {
    try { localStorage.setItem("eg_rms_ls", JSON.stringify({ t: Date.now(), rooms: list })); } catch (e) {}
  }
  function rmsGoneList() { try { return JSON.parse(localStorage.getItem("eg_rms_gone") || "[]") || []; } catch (e) { return []; } }
  function rmsGoneHas(code) { return rmsGoneList().indexOf(code) >= 0; }
  function rmsForget(code) {
    if (!code) return;
    try { var a = rmsGoneList(); if (a.indexOf(code) < 0) { a.push(code); localStorage.setItem("eg_rms_gone", JSON.stringify(a.slice(-80))); } } catch (e) {}
    try {
      var j = JSON.parse(localStorage.getItem("eg_rms_ls") || "null");
      if (j && j.rooms) { j.rooms = j.rooms.filter(function (r) { return r && r.code !== code; }); localStorage.setItem("eg_rms_ls", JSON.stringify(j)); }
    } catch (e) {}
    if (K.rooms && K.rooms.length) K.rooms = K.rooms.filter(function (r) { return r && r.code !== code; });
    var b = $("rms-rooms");
    if (b) {
      Array.prototype.forEach.call(b.querySelectorAll('[data-code="' + code + '"]'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      if (!b.querySelector("[data-code]")) b.innerHTML = '<div class="rms-empty">مفيش رومات مفتوحة دلوقتي — افتح واحد وابعت اللينك لصحابك</div>';
      b.__live = 1;
    }
  }
  function rmsRow(r) {
    var n2 = (r.c != null ? r.c : (r.cnt || 0)), hs = r.h || r.host || "";
    var st = n2 > 0 ? "نشط دلوقتي" : "محدش جوه — جرّب تدخل";
    return '<div class="rms-row' + (n2 > 0 ? "" : " rms-dead") + '" data-code="' + esc(r.code) + '"><div class="n">' + esc(r.n || "روم") +
      '<div class="c">' + n2 + " / " + (r.cap || CAP_DEFAULT) + " · " + esc(hs) + " · " + st + "</div></div>" +
      '<span class="k">' + esc(r.code) + "</span></div>";
  }
  function rmsBind(b) {
    Array.prototype.forEach.call(b.querySelectorAll("[data-code]"), function (n) {
      n.onclick = function () { joinByCode(n.getAttribute("data-code")); };
    });
  }
  function rmsCacheDraw() {
    var b = $("rms-rooms"); if (!b || b.__live) return;
    var c = rmsCacheGet(); if (!c) return;
    b.innerHTML = c.rooms.filter(function (r) { return r && r.code && ((r.c != null ? r.c : (r.cnt || 0)) > 0); }).map(rmsRow).join("");
    rmsBind(b);
  }
  /* ---------- rooms list ---------- */
  function showList() {
    mount();
    var app = $("rms-app");
    K.code = null; K.strokes = []; K.chat = []; K.presence = [];
    app.innerHTML =
      '<div class="rms-hd"><div class="t"><h3>غرف المذاكرة</h3><p>صوت · سبورة · ملفات — من غير تحميل</p></div>' +
      '<button class="rms-x" id="rms-close" aria-label="اقفل" title="اقفل">' + ic("close", 18) + "</button></div>" +
      '<div class="rms-code"><input id="rms-code" placeholder="كود الروم أو اللينك" inputmode="text"><button class="rms-pri" id="rms-go">دخول</button></div>' +
      '<div class="rms-list" id="rms-rooms">' + rmsSkel() + '</div>' +
      '<div class="rms-cta"><button class="rms-pri" id="rms-new">' + ic("plus", 16) + " افتح روم جديد</button></div>";
    $("rms-close").onclick = closeAll;
    $("rms-go").onclick = function () { joinByCode($("rms-code").value); };
    $("rms-code").onkeydown = function (e) { if (e.key === "Enter") joinByCode($("rms-code").value); };
    $("rms-new").onclick = newRoomSheet;
    rmsCacheDraw();
    $("rms-root").classList.add("on");
    document.body.classList.add("rms-open");
    K.open = true; pushH();
    loadRooms();
    clearInterval(K.lst);
    K.lst = setInterval(function () {
      if (!K.open || K.code || !$("rms-rooms")) { clearInterval(K.lst); K.lst = 0; return; }
      loadRooms();
    }, 5000);
  }
  function loadRooms() {
    var box = $("rms-rooms"); if (!box) return;
    if (window.ADMIN) {
      api({ room: "count" }).then(function (j) {
        var b = $("rms-rooms"); if (!b) return;
        var n = (j && j.ok && typeof j.n === "number") ? j.n : null;
        if (n != null) { try { window.__rmN = n; } catch (e) {} }
        b.innerHTML = '<div class="rms-empty">عدد الرومات المفتوحة دلوقتي: <b>' + (n == null ? "؟" : n) + '</b></div>';
      }).catch(function () { var b = $("rms-rooms"); if (b) b.innerHTML = '<div class="rms-empty">مش قادر أجيب عدد الرومات دلوقتي — جرّب تاني</div>'; });
      return;
    }
    if (!who()) { box.innerHTML = '<div class="rms-empty">سجّل دخول الأول عشان تدخل الرومات</div>'; return; }
    api({ room: "list", tk: token() }).then(function (j) {
      var b = $("rms-rooms"); if (!b) return;
      if (!j || !j.ok) { if (b.__h) return; b.__h = "err"; if (!rmsCacheGet()) b.innerHTML = '<div class="rms-empty">مش قادر أجيب الرومات دلوقتي — جرّب تاني</div>'; return; }
      K.rooms = (j.rooms || []).filter(function (r) { return r && r.code && !rmsGoneHas(r.code) && ((r.c != null ? r.c : (r.cnt || 0)) > 0); });
      try { window.__rmN = (j.n != null ? j.n : K.rooms.length); } catch (e) {}
      try { var _mx = 0; K.rooms.forEach(function (r) { if (r && +r.cap > _mx) _mx = +r.cap; }); if (_mx) { K.srvCap = _mx; capSync(); } } catch (e) {}
      var html;
      if (!K.rooms.length) html = '<div class="rms-empty">مفيش رومات مفتوحة دلوقتي — افتح واحد وابعت اللينك لصحابك</div>';
      else {
        K.rooms.forEach(function (r) { if (r && r.code) seenAdd(r.code); });
        html = K.rooms.map(rmsRow).join("");
        rmsCacheSave(K.rooms);
      }
      if (b.__h === html) return;
      b.__h = html; b.__live = 1; b.innerHTML = html;
      rmsBind(b);
    });
  }
  function capNow() { return (K.srvCap && K.srvCap > 0) ? K.srvCap : CAP_DEFAULT; }
  function capNote() { return '<div id="rms-capnote" style="font-size:11.5px;color:#8d98a6;margin-bottom:12px">الحد الأقصى ' + capNow() + ' طالب في الروم</div>'; }
  function capSync() { try { var el = $("rms-capnote"); if (el) el.textContent = "الحد الأقصى " + capNow() + " طالب في الروم"; } catch (e) {} }
  function newRoomSheet() {
    openSheet('<h5>روم جديد</h5><input id="rms-nm" placeholder="اسم الروم" maxlength="40">' + capNote() +
      '<div class="btns"><button class="rms-pri" id="rms-ok">افتح</button></div>');
    $("rms-ok").onclick = function () {
      var n = ($("rms-nm").value || "").trim();
      if (!n) { toast("اكتب اسم للروم", true); return; }
      if (!who()) { toast("سجّل دخول الأول", true); return; }
      try { audioUnlock(); } catch (e) {}
      var b = $("rms-ok"); b.disabled = true; b.textContent = "بجهّز الروم…";
      var t0 = Date.now(), hint = 0;
      var iv = setInterval(function () {
        var el = $("rms-ok"); if (!el) { clearInterval(iv); return; }
        var sc = Math.round((Date.now() - t0) / 1000);
        el.textContent = "بجهّز الروم… " + sc + "ث";
        if (sc >= 20 && !hint) { hint = 1; toast("السيرفر بياخد وقت — استنى شوية كمان", false); }
        if (sc >= 45) { clearInterval(iv); el.disabled = false; el.textContent = "افتح"; toast("الروم لسه بيتفتح — لو ظهر في القايمة ادخل منه", true); }
      }, 1000);
      api({ room: "create", tk: token(), n: n, cap: CAP_DEFAULT }).then(function (j) {
        clearInterval(iv);
        if (!j || !j.ok) { toast("مقدرتش أفتح الروم", true); b.disabled = false; b.textContent = "افتح"; return; }
        try { if (j.cap) K.srvCap = +j.cap; } catch (e) {}
        closeSheet(); enterRoom(j.code, n, true, j.k || "", j.cap || capNow());
      });
    };
  }
  function joinByCode(raw) {
    try { audioUnlock(); } catch (e) {}
    var s = String(raw || "").replace(/[\u0660-\u0669]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 1632); }).trim();
    var m = s.match(/[?&#]room=([A-Za-z0-9_-]{4,20})/) || s.match(/\/rooms?\/([A-Za-z0-9_-]{4,20})/) || s.match(/room[\s:=]+([A-Za-z0-9_-]{4,20})/i);
    var code = (m ? m[1] : s).replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 10);
    if (code.length < 4) { toast("الكود مش صح — اتأكد من كود الروم", true); return; }
    var k = "";
    var mk = s.match(/[?&#]k=([A-Za-z0-9]{8,64})/);
    if (mk) k = mk[1];
    K.fromLink = m ? 1 : 0;
    join(code, k);
  }
  function join(code, key) {
    if (!who()) { toast("سجّل دخول الأول", true); return; }
    toast("بدخل الروم…");
    api({ room: "join", tk: token(), c: code, k: key || "" }).then(function (j) {
      if (!j || !j.ok) {
        var trans = !j || j.error === "busy" || j.error === "net" || j.error === "lock";
        if (trans && !K.jretry) { K.jretry = 1; setTimeout(function () { K.jretry = 0; join(code, key); }, 1300); return; }
        if (j && j.error === "key") toast("الروم ده بالدعوة — اطلب لينك الدعوة", true);
        else if (j && j.error === "gone") { rmsForget(code); toast(seenHas(code) || K.fromLink ? "الروم ده اتقفل — اطلب لينك جديد" : "مفيش روم بالكود ده", true); }
        else if (j && j.error === "throttle") toast("جربت أكواد غلط كتير — استنى شوية وجرب تاني", true);
        else if (j && j.error === "full") toast("الروم مليان", true);
        else toast("مقدرتش أدخل الروم", true);
        if (!K.code) showList();
        return;
      }
      MUA = !j.host && !!(j.mu && j.mu.all); HM = !!j.host && !!(j.mu && j.mu.all);
      try { if (j.cap) K.srvCap = +j.cap; } catch (e) {}
      enterRoom(code, j.n || "روم", !!j.host, j.k || key || "", j.cap || capNow());
      try { if (j.mem && j.mem.length) { var _pp = []; j.mem.forEach(function (m) { if (m && m.k) _pp.push({ id: m.k, name: m.n || "طالب", av: m.a || 0, host: !!m.h, mic: 0 }); }); if (_pp.length) { K.presence = _pp; K.presT = Date.now(); renderPresence(); peopleRefresh(); } } } catch (eP) {}
      try { beat(); } catch (eB) {}
      try { wbSync(); } catch (eW) {}
    });
  }

  /* ---------- room ---------- */
  function wbSync() {
    if (!K.code) return;
    api({ room: "wb", tk: token(), c: K.code, op: "list" }).then(function (j) {
      if (!j || !j.ok) return;
      var arr = j.s || [], have = {}, add = 0;
      (K.strokes || []).forEach(function (x) { if (x && x.id) have[x.id] = 1; });
      arr.forEach(function (x) { if (!x || !x.points) return; var st = conv(x); if (!st.id) st.id = "s" + Math.random().toString(36).slice(2); if (!have[st.id]) { K.strokes.push(st); have[st.id] = 1; add++; } });
      if (add) { try { K.strokes.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); }); } catch (e0) {} redraw(); bldHide(); }
    }).catch(function () {});
  }
  function wbSend(s) {
    if (!K.code || !s) return;
    K.wbq = K.wbq || [];
    K.wbq.push(s);
    if (K.wbT) return;
    K.wbT = setTimeout(function () { K.wbT = 0; wbFlush(); }, 900);
  }
  function wbFlush() {
    var q = K.wbq || []; K.wbq = [];
    if (!q.length || !K.code) return;
    var code0 = K.code;
    api({ room: "wb", tk: token(), c: code0, op: "push", s: q }).then(function (j) {
      if (!j || !j.ok) { K.wbq = q.concat(K.wbq || []); }
    }).catch(function () { K.wbq = q.concat(K.wbq || []); });
  }
  function enterRoom(code, name, host, key, cap) {
    mount();
    K.code = code; seenAdd(code); K.name = name; K.host = !!host; K.key = key || ""; K.cap = cap || CAP_DEFAULT;
    V.init = false; G = null; PAN = null; ptrs = {}; K.live = {}; K.strokes = []; K.chat = []; K.presence = []; K.rt = {}; K.mode = "board"; K.pdf = null; K.vb = null; K.rtT = {}; K.stDone = false; K.joinedAt = Date.now(); var iv0=$("rms-imgview"); if(iv0) iv0.classList.remove("on"); K.img = null; K.imgTry = 1; K.imgFid = null; K.pdf = null; K.pdfP = K.pdfP || null; var pv0=$("rms-pdfview"); if(pv0) pv0.classList.remove("on");
    K.tool = "pen"; K.color = INK[0]; K.size = 4; K.drawing = false; K.cur = null; K.mode = "board"; K.fmarks = {}; try { K.follow = localStorage.getItem("eg_rms_follow") !== "0" ? 1 : 0; } catch (e) { K.follow = 1; } K.lastVw = null; K.rtry = 0; K.rtryT = 0; K.connUp = true;
    var app = $("rms-app");
    app.innerHTML =
      '<div class="rms-rh"><button class="rms-x" id="rms-back">' + ic("leave", 16) + "</button>" +
      '<button class="rms-x rms-ho" id="rms-end" title="اقفل الروم">' + ic("close", 16) + "</button>" +
      '<button class="rms-x" id="rms-imgbtn" title="ابعت صورة"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg></button>' +
      '<button class="rms-x" id="rms-pdfbtn" title="ملف PDF"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/></svg></button>' +
      '<button class="rms-x rms-ho" id="rms-platbtn" title="افتح ملف من المنصة"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H9l1.6 2H18.5A1.5 1.5 0 0 1 20 7.5v10A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/></svg></button>' +
      '<button class="rms-x" id="rms-follow" title="متابعة عرض صاحب الروم">👁</button>' +
      '<button class="rms-x rms-micbtn" id="rms-mic" title="المايك">' + ic("mic", 17) + "</button>" +
      '<button class="rms-x rms-ho" id="rms-muteall" title="كتم الكل">' + ic("micoff", 17) + "</button>" +
      '<button class="rms-x rms-ho" id="rms-chatlock" title="قفل شات الطلبة">' + ic("lock", 17) + "</button>" +
      '<button class="rms-x rms-ho" id="rms-ptoggle" title="لوحة التحكم"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '<div class="t"><h4>' + esc(name) + (host ? ' <span class="rms-host">HOST</span>' : "") + "</h4>" +
      "<p>روم صوتي · " + (cap || CAP_DEFAULT) + " حد أقصى<span class=\"rms-me\" id=\"rms-me\"></span></p></div>" +
      '<div class="rms-timer"><i></i><span id="rms-clock">00:00</span></div>' +
      '<div class="rms-rostat wait" id="rms-rostat"><i></i><span>جاري الاتصال…</span></div></div>' +
      '<div class="rms-cavs" id="rms-cavs"></div>' +
      '<div class="rms-main"><div class="rms-stage"><div class="rms-mode" id="rms-mode"><button type="button" data-mode="board" class="on">سبورة</button><button type="button" data-mode="file">الملف</button></div><div class="rms-board" id="rms-board"><canvas id="rms-filecv"></canvas><canvas id="rms-cv"></canvas><div class="rms-fprog" id="rms-fprog"></div><div class="rms-bld" id="rms-bld"><i></i><span>بيتحمّل السبورة…</span></div><div class="rms-vnote">وضع المشاهدة — الرسم للمضيف</div></div><div class="rms-fnav" id="rms-fnav"><button id="rms-pprev" title="السابق">‹</button><span id="rms-ppg"></span><button id="rms-pnext" title="التالي">›</button><button id="rms-pcls" title="قفل الملف">×</button></div></div>' +
      '<div class="rms-chatcol"><button type="button" class="rms-chtog" id="rms-chtog" aria-label="الشات">💬 الشات <i>▾</i></button><div class="rms-msgs" id="rms-msgs"></div>' +
      '<div class="rms-chatbar"><input id="rms-msg" placeholder="اكتب رسالة…" maxlength="2000"><span id="rms-mcnt" style="font-size:9px;color:#8d98a6;min-width:22px;text-align:center">0</span><button id="rms-send" type="button" aria-label="إرسال" title="إرسال">' + ic("send", 17) + "</button></div>" +
      '<div class="rms-locknote" id="rms-locknote" style="display:none">الشات مقفول — تقدر تقرأ الرسائل القديمة</div></div></div>' +
      '<div class="rms-strip" id="rms-strip"></div>' +
      '<div class="rms-sheet">' +
      '<button class="rms-share" id="rms-share" title="ابعت اللينك">' + ic("copy", 15) + "</button>" +
      '<div class="rms-grid">' +
      '<button class="rms-tile on" data-act="pen">' + ic("pen", 18) + "<span>قلم</span></button>" +
      '<button class="rms-tile" data-act="board">' + ic("board", 18) + "<span>سبورة</span></button>" +
      '<button class="rms-tile" data-act="eraser">' + ic("eraser", 18) + "<span>ممحاة</span></button>" +
      '<button class="rms-tile" data-act="chat">' + ic("chat", 18) + "<span>شات</span></button>" +
      '<button class="rms-tile" data-act="people">' + ic("people", 18) + "<span>أعضاء</span></button>" +
      '<button class="rms-tile" data-act="leave">' + ic("leave", 18) + "<span>خروج</span></button>" +
      "</div></div>";
    $("rms-root").classList.add("on");
    document.body.classList.add("rms-open");
    K.open = true; K.ent = Date.now(); pushH();
    applyRole();
    chatLockInit();
    try { who(); } catch (e) {}
    wire();
    audWatch();
    paintMode();
    drawStrip();
    try { if (!localStorage.getItem(boardKey())) bldShow(); } catch (e) {}
    paintMic();
    startClock();
    canvasSetup();
    K.pcs = {}; K.ice = {}; K.iceReady = 0;
    if (AVX) setTimeout(function () { if (!K.iceReady) { K.iceReady = 1; syncPeers(); } }, 12000);
    joinChannel().then(function () { return iceLoad(); }).then(function () { loadStrokes(); }).then(function () { void 0; loadImg(); pdfJoin(); });
    clearInterval(K.beat);
    K.beat = setInterval(beat, 15000);
    beatWorker();
    beat();
    renderPresence();
    renderChat();
  }
  var REJ = { n: 0, t: 0 };
  function rejoinQuiet() {
    if (!K.code || !token()) return;
    if (REJ.busy) return;
    REJ.busy = 1;
    var c9 = K.code;
    api({ room: "join", tk: token(), c: c9, k: "" }).then(function (j) {
      REJ.busy = 0;
      if (j && j.ok) { REJ.n = 0; if (j.host) { K.host = true; applyRole(); } beat(); return; }
      if (j && j.error && j.error !== "gone") return;
      try { toast("الروم اتقفل", true); } catch (e) {}
      closeAll(true); showList();
    }, function () { REJ.busy = 0; });
  }
  document.addEventListener("visibilitychange", function () { try { if (!document.hidden && K.open && K.code) beat(); } catch (e) {} });
  window.addEventListener("online", function () { try { if (K.open && K.code) beat(); } catch (e) {} });
  window.addEventListener("focus", function () { try { if (K.open && K.code) beat(); } catch (e) {} });
  function beatWorker() {
    try {
      if (K.wk) return;
      var wc = "setInterval(function(){postMessage(1)},15000)";
      var wu = URL.createObjectURL(new Blob([wc], { type: "text/javascript" }));
      K.wk = new Worker(wu);
      K.wk.onmessage = function () { try { if (K.open && K.code) beat(); } catch (e) {} };
    } catch (e) {}
  }
  function beat() {
    if (!K.code) return;
    api({ room: "beat", tk: token(), c: K.code, since: 0 }).then(function (j) {
      if (!j) return;
      if (!K.code) return;
      if (!j.ok) { if (j.error === "gone") { rejoinQuiet(); } return; }
      REJ.n = 0;
      if (j.host) { K.host = true; applyRole(); }
      if (!K.host) { MUA = !!(j.mu && j.mu.all); if (MUA && K.micOn) { K.micOn = false; if (K.stream) K.stream.getAudioTracks().forEach(function (t) { t.enabled = false; }); paintMic(); track(); } } else { HM = !!(j.mu && j.mu.all); }
      if (j.mem && j.mem.length) {
        var live = {};
        j.mem.forEach(function (m) { if (!m || !m.k) return; var old = null; (K.presence || []).forEach(function (p) { if (p && p.id === m.k) old = p; }); live[m.k] = { id: m.k, name: m.n || "طالب", av: m.a || 0, host: !!m.h, mic: old ? old.mic !== false : true, ms: (old && old.ms != null) ? old.ms : (old && old.mic === false ? 1 : 2), v: old ? old.v : "", ct: old ? old.ct : "?", rx: old ? old.rx : "none" }; });
        
        K.srv = live; K.srvT = Date.now();
        if (!K.presence || !K.presence.length) { K.presence = uniqPresence(Object.keys(live).map(function (k4) { return live[k4]; })); renderPresence(); }
        else if (K.uid && live[K.uid] && !(K.presence || []).some(function (p) { return p && p.id === K.uid; })) { K.presence = uniqPresence((K.presence || []).concat([live[K.uid]])); renderPresence(); }
      }
      (j.msgs || []).forEach(function (m) {
        var pm = chatParse(m.t, m.n || "", m.ts || Date.now(), m.i);
        pm.h = 1; var pk = chatKey(pm);
        var hit = null;
        K.chat.some(function (x) { if (chatKey(x) === pk) { hit = x; return true; } return false; });
        if (hit) { hit.i = pm.i; if (pm.ts) hit.ts = pm.ts; }
        else K.chat.push(pm);
      });
      K.chat = chatSorted();
      renderChat();
    });
  }
  function startClock() {
    clearInterval(K.clock);
    var tick = function () {
      var e = $("rms-clock");
      if (!e) { clearInterval(K.clock); return; }
      e.textContent = dur(Date.now() - K.joinedAt);
    };
    tick(); K.clock = setInterval(tick, 1000);
  }

  /* ---------- strip ---------- */
  function drawStrip() {
    var s = $("rms-strip"); if (!s) return;
    if (!K.host) {
      K.tool = "hand";
      s.innerHTML = '<button data-tool="hand" class="on" title="تحريك"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg></button>' +
        '<button id="rms-zin" title="تكبير">+</button><button id="rms-zout" title="تصغير">−</button><button id="rms-zfit" title="رجوع للمنتصف">◎</button>';
      var gzi = $("rms-zin"), gzo = $("rms-zout"), gzf = $("rms-zfit");
      var gcen = function () { var r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      if (gzi) gzi.onclick = function () { var c = gcen(); zoomAt(c[0], c[1], V.z * 1.3); };
      if (gzo) gzo.onclick = function () { var c = gcen(); zoomAt(c[0], c[1], V.z / 1.3); };
      if (gzf) gzf.onclick = function () { initView(); redraw(); vwTell(true); };
      return;
    }

    var html = '<span class="div"></span><button id="rms-undo" aria-label="تراجع" title="تراجع">' + ic("undo", 15) + "</button>" +
      '<button id="rms-clearall" type="button" aria-label="مسح الكل" title="مسح الكل" style="font-size:11px;font-weight:800;color:#ff8a8a">مسح الكل</button>' +
      '<button id="rms-pdfbtn2" type="button" aria-label="إرسال ملف PDF" title="إرسال ملف PDF" style="font-size:11px;font-weight:800">PDF</button>' +
      '<span class="div"></span>' +
      '<button data-tool="pen" class="' + (K.tool === "pen" ? "on" : "") + '">' + ic("pen", 16) + "</button>" +
      '<button data-tool="high" class="' + (K.tool === "high" ? "on" : "") + '">' + ic("board", 16) + "</button>" +
      '<button data-tool="eraser" class="' + (K.tool === "eraser" ? "on" : "") + '">' + ic("eraser", 16) + "</button>" +
      '<button data-tool="text" class="' + (K.tool === "text" ? "on" : "") + '" title="نص" aria-label="نص" style="font-weight:800;font-size:13px;font-family:Amiri,Tahoma,serif">T</button>' +
      '<button data-tool="hand" class="' + (K.tool === "hand" ? "on" : "") + '" title="تحريك"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg></button>' +
      '<button id="rms-zin" title="تكبير">+</button><button id="rms-zout" title="تصغير">−</button><button id="rms-zfit" title="رجوع للمنتصف">◎</button>' +
      '<button id="rms-cztog" type="button" title="الألوان والحجم" aria-label="الألوان والحجم" style="padding:0;display:flex;align-items:center;justify-content:center"><span style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#fff"><span style="display:block;width:13px;height:13px;border-radius:50%;background:' + K.color + '"></span></span></button><span class="div czi"></span>';
    INK.forEach(function (c) {
      html += '<span class="sw czi' + (K.color === c ? " on" : "") + '" data-color="' + c + '" role="button" tabindex="0" aria-label="لون ' + (INKN[c] || "") + '" title="لون ' + (INKN[c] || "") + '" style="background:' + c + '"></span>';
    });
    html += '<span class="div czi"></span>';
    SIZES.forEach(function (z) {
      html += '<button data-size="' + z + '" class="czi ' + (K.size === z ? "on" : "") + '" style="font-size:' + Math.min(30, 8 + z * 2) + 'px">•</button>';
    });

    s.innerHTML = html;
    var zi = $("rms-zin"), zo = $("rms-zout"), zf = $("rms-zfit"), pb = $("rms-pdfbtn2"); var ct = $("rms-cztog"); if (ct) ct.onclick = function () { s.classList.toggle("czo"); ct.classList.toggle("on", s.classList.contains("czo")); };
    if (pb) pb.onclick = function (e) { e.preventDefault(); pdfPick(); };
    function cen() { var r = cv.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    if (zi) zi.onclick = function () { var c = cen(); zoomAt(c[0], c[1], V.z * 1.3); };
    if (zo) zo.onclick = function () { var c = cen(); zoomAt(c[0], c[1], V.z / 1.3); };
    if (zf) zf.onclick = function () { initView(); redraw(); vwTell(true); };
    Array.prototype.forEach.call(s.querySelectorAll("[data-tool]"), function (b) {
      b.onclick = function () { K.tool = b.getAttribute("data-tool"); drawStrip(); };
    });
    Array.prototype.forEach.call(s.querySelectorAll("[data-color]"), function (b) {
      b.onclick = function () { K.color = b.getAttribute("data-color"); if (K.tool === "eraser") K.tool = "pen"; drawStrip(); };
    });
    Array.prototype.forEach.call(s.querySelectorAll("[data-size]"), function (b) {
      b.onclick = function () { K.size = parseInt(b.getAttribute("data-size"), 10) || 4; drawStrip(); };
    });
    $("rms-undo").onclick = undo;
    var _ca = $("rms-clearall"); if (_ca) _ca.onclick = clearBoard;
  }

  /* ---------- canvas ---------- */
  var cv = null, ctx = null;
  function canvasSetup() {
    cv = $("rms-cv"); if (!cv) return;
    ctx = cv.getContext("2d");
    fit();
    window.addEventListener("resize", fit);
    if (window.ResizeObserver && cv.parentNode) { new ResizeObserver(function () { fit(); }).observe(cv.parentNode); }
    if (cv.__rmsBound) { redraw(); return; }
    cv.__rmsBound = 1;
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || (!e.deltaX && Math.abs(e.deltaY) >= 50)) { zoomAt(e.clientX, e.clientY, V.z * Math.exp(-e.deltaY * 0.01)); }
      else { V.x -= e.deltaX; V.y -= e.deltaY; clampView(); redraw(); vwTell(); }
    }, { passive: false });
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", function (e) { DBG.cancel++; dbgWhy("cancel"); up(e); });
    cv.addEventListener("pointerleave", function (e) { DBG.leave++; if (K.drawing && K.cur && K.cur.points && K.cur.points.length >= 1) up(e); });
    redraw();
  }
  function fitZ() { var P = pdfState(), fc = $("rms-filecv"); if (!P.doc || !P.pw || !fc) return 1; var d = window.devicePixelRatio || 1, cw = fc.width / d, ch = fc.height / d; if (!(cw > 0 && ch > 0)) return 1; return Math.max(0.05, Math.min(cw / P.pw, ch / (P.ph || 842))); }
  function clampView() { var lo = mode() === "file" ? fitZ() : 0.02; var hi = mode() === "file" ? fitZ() * 3 : 6; V.z = Math.max(lo, Math.min(hi, V.z)); clampPan(); }
  function fileFit() {
    var P = pdfState(), fc = $("rms-filecv"); if (!P.doc || !P.pw || !fc) return;
    var d = window.devicePixelRatio || 1, cssW = fc.width / d, cssH = fc.height / d;
    if (!(cssW > 20 && cssH > 20)) { P.needFit = 1; return; }
    P.needFit = 0;
    V.z = fitZ();
    V.x = cssW / 2;
    var pg = Math.max(1, Math.min(P.pages || 1, P.pg || 1));
    V.y = cssH / 2 - (pdfTop(pg) + (P.ph || 842) / 2) * V.z;
    clampPan();
  }
  function clampPan() {
    if (mode() !== "file") return;
    var P = pdfState(), fc = $("rms-filecv"); if (!P.doc || !P.pw || !fc) return;
    var d = window.devicePixelRatio || 1, cssW = fc.width / d, cssH = fc.height / d;
    var pw = P.pw * V.z, th = pdfTotalH() * V.z;
    if (pw <= cssW) V.x = cssW / 2; else V.x = Math.min(pw / 2, Math.max(cssW - pw / 2, V.x));
    if (th <= cssH) V.y = cssH / 2; else V.y = Math.min(th / 2, Math.max(cssH - th / 2, V.y));
  }
  function initView() {
    var r = cv.getBoundingClientRect();
    V.z = Math.max(0.05, r.width / 1200);
    V.x = r.width / 2; V.y = r.height / 2;
    V.init = true;
  }
  function fit() {
    if (!cv) return;
    var r = cv.getBoundingClientRect();
    var d = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(r.width * d));
    cv.height = Math.max(1, Math.round(r.height * d));
    var fc = $("rms-filecv");
    if (fc) { fc.width = cv.width; fc.height = cv.height; }
    if (!V.init && r.width > 10) initView();
    if (r.width > 10 && K.pdf && K.pdf.needFit && mode() === "file") { try { fileFit(); } catch (e) {} }
    redraw();
  }
  function pt(e) {
    var r = cv.getBoundingClientRect();
    return [ Math.round((((e.clientX - r.left) - V.x) / V.z) * 10) / 10, Math.round((((e.clientY - r.top) - V.y) / V.z) * 10) / 10 ];
  }
  function line(c, s) {
    if (s.tool === "text") { var tp0 = (s.points && s.points[0]) || [0, 0]; var fs0 = Math.max(12, (s.ww || 6) * 5); c.globalCompositeOperation = "source-over"; c.direction = "rtl"; c.textAlign = "right"; c.textBaseline = "top"; c.font = "700 " + fs0 + "px Amiri, Tahoma, sans-serif"; c.fillStyle = s.color || "#111827"; c.fillText(String(s.text || ""), tp0[0], tp0[1]); return; }
    c.lineCap = "round"; c.lineJoin = "round";
    var isEr = s.tool === "eraser";
    c.globalCompositeOperation = isEr ? "destination-out" : "source-over";
    c.strokeStyle = isEr ? "#000000" : s.color;
        var hi = s.tool === "high"; var lw = Math.max(0.5, s.ww || 1); if (hi) { var hx = String(s.color || "#111827").replace("#", ""); if (hx.length === 3) hx = hx[0] + hx[0] + hx[1] + hx[1] + hx[2] + hx[2]; c.strokeStyle = "rgba(" + (parseInt(hx.slice(0, 2), 16) || 0) + "," + (parseInt(hx.slice(2, 4), 16) || 0) + "," + (parseInt(hx.slice(4, 6), 16) || 0) + ",.3)"; } c.lineWidth = isEr ? Math.max(6, lw * 1.8) : (hi ? Math.max(6, lw * 3.5) : lw);
    var p = s.points || [];
    if (p.length === 1) {
      c.beginPath(); c.arc(p[0][0], p[0][1], c.lineWidth / 2, 0, Math.PI * 2);
      c.fillStyle = c.strokeStyle; c.fill(); c.globalCompositeOperation = "source-over"; return;
    }
    c.beginPath();
    for (var i = 0; i < p.length; i++) { if (i) c.lineTo(p[i][0], p[i][1]); else c.moveTo(p[i][0], p[i][1]); }
    c.stroke();
    if (isEr) c.globalCompositeOperation = "source-over";
  }
  function conv(o) {
    if (!o || o.ww) return o;
    o.points = (o.points || []).map(function (q) { return [q[0] * DOCW, q[1] * DOCH]; });
    o.ww = o.bw ? o.bw * DOCW : ((o.size || 4) / 360) * DOCW;
    return o;
  }
  function serS(s) {
    var w2 = String(s.id).charAt(0) === "W";
    return { id: s.id, t: s.tool, x: s.text || undefined, c: s.color, w: w2 ? Math.round(s.ww * 10) / 10 : s.size, points: s.points.map(function (q) { return w2 ? [Math.round(q[0]), Math.round(q[1])] : [Math.round(q[0] / DOCW * 1000), Math.round(q[1] / DOCH * 1000)]; }) };
  }
  function desS(o) {
    var w2 = String(o.id || "").charAt(0) === "W";
    var t = o.t === "e" ? "eraser" : (o.t === "h" ? "high" : (o.t && o.t.length > 1 ? o.t : "pen"));
    if (w2) return { id: o.id, tool: t, color: o.c || INK[0], size: 4, ww: o.w || 2, text: o.x || "", points: (o.points || o.p || []).map(function (q) { return [q[0], q[1]]; }) };
    return conv({ id: o.id || ("x" + Math.random()), tool: t, color: o.c || INK[0], size: o.w || 4, text: o.x || "", points: (o.points || o.p || []).map(function (q) { return [q[0] / 1000, q[1] / 1000]; }) });
  }
  function redraw() {
    if (!ctx) return;
    drawFile();
    var d = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(d * V.z, 0, 0, d * V.z, d * V.x, d * V.y);
    var lk = layerTag();
    if (mode() !== "file") store().forEach(function (s) { line(ctx, s); });
    if (K.live) Object.keys(K.live).forEach(function (k) { var l = K.live[k]; if ((l.layer || "b") === lk) line(ctx, l); });
    if (K.cur && (K.cur.layer || "b") === lk) line(ctx, K.cur);
  }
  function pdfNat(doc) {
    var P = pdfState();
    if (P.pw && P.ph) return;
    doc.getPage(1).then(function (page) {
      var vp = page.getViewport({ scale: 1 });
      P.pw = Math.round(vp.width); P.ph = Math.round(vp.height);
      if (mode() === "file") fileFit();
      drawFile();
    }).catch(function () {});
  }
  function pdfGap() { var P = pdfState(); return Math.round((P.pw || 595) * 0.06); }
  function pdfTop(i) { var P = pdfState(); return -pdfTotalH() / 2 + (i - 1) * ((P.ph || 842) + pdfGap()); }
  function pdfTotalH() { var P = pdfState(), n = P.pages || 0, ph = P.ph || 842; return n * ph + Math.max(0, n - 1) * pdfGap(); }
  function pdfCv(i, need) {
    var P = pdfState(); if (!P.doc || !P.pw) return null;
    P.cvs = P.cvs || {};
    if (P.cvs[i]) return P.cvs[i];
    if (!need) return null;
    var w = Math.min(1400, Math.round(P.pw * Math.min(2, window.devicePixelRatio || 1)));
    var oc = document.createElement("canvas");
    oc.width = w; oc.height = Math.round(w * (P.ph || 842) / (P.pw || 595));
    P.cvs[i] = oc;
    P.doc.getPage(i).then(function (page) {
      var base = page.getViewport({ scale: 1 });
      var vp = page.getViewport({ scale: w / base.width });
      return pdfSafe(oc, page, vp);
    }).then(function () { oc.__ok = 1; oc.__err = ""; if (mode() === "file") drawFile(); }).catch(function (e) {
      oc.__err = String((e && e.message) || e || "err").slice(0, 90);
      try { toast("مشكلة في عرض الصفحة: " + oc.__err, true); } catch (x) {}
      if (mode() === "file") drawFile();
    });
    return null;
  }
  function fileActivePage() {
    var P = pdfState(), fc = $("rms-filecv"); if (!P.doc || !P.pw || !fc) return 1;
    var d = window.devicePixelRatio || 1, cssH = fc.height / d;
    var wy = (cssH / 2 - V.y) / (V.z || 1), i = 1;
    for (var k = 1; k <= (P.pages || 1); k++) { if (pdfTop(k) <= wy) i = k; }
    return i;
  }
  function drawFile() {
    var fc = $("rms-filecv"); if (!fc) return;
    var fctx = fc.getContext("2d"); if (!fctx) return;
    var d = window.devicePixelRatio || 1;
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, fc.width, fc.height);
    if (mode() !== "file") return;
    var P = K.pdf; if (!P || !P.doc || !P.pages) return;
    if (!P.pw) { pdfNat(P.doc); return; }
    var pw = P.pw, ph = P.ph, gap = pdfGap(), cssH = fc.height / d;
    fctx.setTransform(d * V.z, 0, 0, d * V.z, d * V.x, d * V.y);
    try { fctx.imageSmoothingQuality = "high"; } catch (e) {}
    var wy0 = -V.y / V.z, wy1 = (cssH - V.y) / V.z;
    for (var i = 1; i <= P.pages; i++) {
      var top = pdfTop(i);
      if (top > wy1 + ph || top + ph < wy0 - ph) continue;
      var cv = pdfCv(i, true);
      fctx.fillStyle = "#fff";
      fctx.fillRect(-pw / 2, top, pw, ph);
      if (cv && cv.__ok) fctx.drawImage(cv, -pw / 2, top, pw, ph);
      if (cv && !cv.__ok) { fctx.fillStyle = cv.__err ? "#b91c1c" : "#64748b"; fctx.font = "600 14px system-ui,sans-serif"; fctx.textAlign = "center"; fctx.fillText(cv.__err ? "مش قادر يعرض الصفحة" : "بجهز الصفحة…", 0, top + ph / 2); }
      var arr = storeFor("f:" + i);
      if (arr && arr.length) {
        var isc = Math.max(1, Math.min(3, V.z * (window.devicePixelRatio || 1))), iw = Math.ceil(pw * isc), ih = Math.ceil(ph * isc);
        var ic0 = window.__rmsInk || (window.__rmsInk = document.createElement("canvas"));
        if (ic0.width !== iw || ic0.height !== ih) { ic0.width = iw; ic0.height = ih; }
        var ix = ic0.getContext("2d"); ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, iw, ih); ix.setTransform(isc, 0, 0, isc, 0, 0);
        ix.lineCap = "round"; ix.lineJoin = "round";
        for (var n = 0; n < arr.length; n++) {
          var s2 = arr[n], pts = s2.points || []; if (!pts.length) continue;
          var er = s2.tool === "eraser";
          ix.globalCompositeOperation = er ? "destination-out" : "source-over";
          ix.strokeStyle = er ? "#000" : s2.color; ix.fillStyle = ix.strokeStyle;
          ix.lineWidth = Math.max(0.5, s2.ww || 1);
          ix.beginPath();
          if (pts.length === 1) { ix.arc(pts[0][0], pts[0][1], ix.lineWidth / 2, 0, Math.PI * 2); ix.fill(); continue; }
          for (var j = 0; j < pts.length; j++) { if (j) ix.lineTo(pts[j][0], pts[j][1]); else ix.moveTo(pts[j][0], pts[j][1]); }
          ix.stroke();
        }
        ix.globalCompositeOperation = "source-over";
        fctx.drawImage(ic0, -pw / 2, top, pw, ph);
      }
      fctx.strokeStyle = "rgba(0,0,0,.12)"; fctx.lineWidth = 1; fctx.strokeRect(-pw / 2, top, pw, ph);
    }
    var act = fileActivePage();
    if (act !== P.pg) {
      P.pg = act; var pp = $("rms-ppg"); if (pp) pp.textContent = act + " \u0645\u0646 " + P.pages;
      if (K.ch && K.host) { clearTimeout(drawFile.__t); drawFile.__t = setTimeout(function () { try { K.ch.send({ type: "broadcast", event: "pd", payload: { pg: act } }); } catch (e) {} }, 500); }
      if (K.host) { clearTimeout(drawFile.__ps); drawFile.__ps = setTimeout(function () { try { savePg(fileActivePage()); } catch (e) {} }, 900); }
    }
  }
  var VWT = 0;
  function vwTell(force) {
    if (!K.ch || !K.host || !cv) return;
    var send = function () {
      VWT = 0;
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      try { K.ch.send({ type: "broadcast", event: "vw", payload: { z: Math.round(V.z * 1000) / 1000, cx: Math.round(((r.width / 2 - V.x) / V.z) * 10) / 10, cy: Math.round(((r.height / 2 - V.y) / V.z) * 10) / 10, m: mode() } }); } catch (e) {}
    };
    if (force) { clearTimeout(VWT); send(); return; }
    if (VWT) return;
    VWT = setTimeout(send, 60);
  }
  function vwApply(p) {
    if (!p || !cv) return;
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    var z = Math.max(0.05, Math.min(6, +p.z || 1));
    V.z = z; V.x = r.width / 2 - (+p.cx || 0) * z; V.y = r.height / 2 - (+p.cy || 0) * z;
    if (p.m && p.m !== mode()) {
      if (p.m === "file") { if (K.pdf && K.pdf.pages) { pdfShow(true); fileFit(); } else { pdfFollow(); } }
      else { pdfShow(false); }
      paintMode();
    } else if (p.m === "file" && mode() === "file" && !(K.pdf && K.pdf.pages) && !K.__pdfTry) {
      K.__pdfTry = 1; setTimeout(function () { K.__pdfTry = 0; }, 4000); pdfFollow();
    }
    redraw();
  }
  function guestUnfollow() { try { if (K.host || !K.follow) return; K.follow = 0; try { localStorage.setItem("eg_rms_follow", "0"); } catch (e) {} var fb = $("rms-follow"); if (fb) { fb.classList.add("off"); fb.title = "المتابعة مقفولة — دوس تتابع عرض صاحب الروم"; fb.style.opacity = ".45"; } toast("وقفت المتابعة عشان تكبّر وتحرّك براحتك"); } catch (e) {} }
  function zoomAt(cx, cy, nz) {
    guestUnfollow();
    var r = cv.getBoundingClientRect(); var px = cx - r.left, py = cy - r.top;
    var dx = (px - V.x) / V.z, dy = (py - V.y) / V.z;
    V.z = Math.max(0.05, Math.min(6, nz)); V.x = px - dx * V.z; V.y = py - dy * V.z; clampView(); redraw(); vwTell();
  }
  function two() { var k = Object.keys(ptrs); if (k.length < 2) return null; var a = ptrs[k[0]], b = ptrs[k[1]]; return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  var DBG = { down: 0, move: 0, up: 0, cancel: 0, leave: 0, pinch: 0, commit: 0, drop: 0, why: [] };
  function dbgWhy(w) { try { DBG.why.push(w + "@" + Date.now()); if (DBG.why.length > 30) DBG.why.shift(); } catch (e) {} }
  function armWatch() {
    try { if (K.wdT) clearTimeout(K.wdT); } catch (e) {}
    var w = K.cur; if (!w) return;
    K.wdT = setTimeout(function () { strokeIdle(w); }, 2600);
  }
  function strokeIdle(w) {
    if (!K.drawing || K.cur !== w || !w.points || !w.points.length) return;
    if (Date.now() - (w.tLast || 0) < 2400) { armWatch(); return; }
    K.cur = null; dbgWhy("watchdog"); try { commitStroke(w); } catch (eC) {}
    if (K.drawing) K.cont = w;
  }
  function down(e) {
    if (!cv) return;
    DBG.down++;
    K.cont = null;
    var dup = !!ptrs[e.pointerId];
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    if (dup && K.drawing && K.cur) { dbgWhy("dupdown"); return; }
    var nowP = Date.now(); Object.keys(ptrs).forEach(function (k) { if (+k === e.pointerId) return; if (e.isPrimary || !ptrs[k] || nowP - (ptrs[k].t || 0) > 5000) delete ptrs[k]; });
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, t: nowP };
    if (Object.keys(ptrs).length >= 2) {
      DBG.pinch++; dbgWhy("pinch");
      if (K.cur) { var gs = K.cur; K.cur = null; K.drawing = false; try { commitStroke(gs); } catch (e7) {} }
      var t2 = two(); G = { d: t2.d, x: t2.x, y: t2.y, z: V.z, vx: V.x, vy: V.y }; PAN = null; redraw(); return;
    }
    if (K.cur && !K.drawing) { var orph = K.cur; K.cur = null; try { commitStroke(orph); } catch (e4) {} }
    if (!K.host) { dbgWhy("guest"); guestUnfollow(); PAN = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y }; if (!K.guestNote) { K.guestNote = 1; toast("إنت في وضع المشاهدة — الرسم للمضيف بس"); } return; }
    if (K.tool === "hand" || e.button === 1) { dbgWhy("hand"); PAN = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y }; return; }
    if (K.tool === "text") { var tp1 = pt(e), tx1 = ""; try { tx1 = window.prompt("اكتب النص اللي عايز تضيفه", "") || ""; } catch (eT) { tx1 = ""; } tx1 = String(tx1).trim().slice(0, 300); if (tx1) { commitStroke({ id: "W" + Date.now() + Math.random().toString(36).slice(2, 6), tool: "text", color: K.color, size: K.size, ww: Math.round((K.size / V.z) * 10) / 10, points: [tp1], text: tx1, mine: true, layer: layerTag() }); } return; }
    K.drawing = true;
    K.cur = { id: "W" + Date.now() + Math.random().toString(36).slice(2, 6), tool: K.tool, color: K.color, size: K.size, ww: Math.round((K.size / V.z) * 10) / 10, points: [pt(e)], mine: true, layer: layerTag() }; K.sent = 0; K.segT = 0; K.cur.tLast = Date.now(); try { flushSeg(true); } catch (e5) {} armWatch();
    redraw();
  }
  function move(e) {
    if (ptrs[e.pointerId]) { ptrs[e.pointerId].x = e.clientX; ptrs[e.pointerId].y = e.clientY; }
    if (G) {
      var t3 = two(); if (!t3) return; e.preventDefault();
      var r = cv.getBoundingClientRect();
      var nz = Math.max(0.05, Math.min(3, G.z * t3.d / G.d));
      var gx = ((G.x - r.left) - G.vx) / G.z, gy = ((G.y - r.top) - G.vy) / G.z;
      V.z = nz; V.x = (t3.x - r.left) - gx * nz; V.y = (t3.y - r.top) - gy * nz; clampView(); redraw(); vwTell(); return;
    }
    if (PAN) { e.preventDefault(); V.x = PAN.vx + (e.clientX - PAN.x); V.y = PAN.vy + (e.clientY - PAN.y); clampView(); redraw(); vwTell(); return; }
    if (K.drawing && !K.cur && K.cont) { var w0 = K.cont; K.cont = null; var l0 = w0.points && w0.points.length ? w0.points[w0.points.length - 1] : null; if (l0) { K.cur = { id: "W" + Date.now() + Math.random().toString(36).slice(2, 6), tool: w0.tool, color: w0.color, size: w0.size, ww: w0.ww, points: [l0], mine: true, layer: w0.layer, tLast: Date.now() }; K.sent = 0; K.segT = 0; } }
    if (!K.drawing || !K.cur) return;
    DBG.move++;
    e.preventDefault();
    K.cur.points.push(pt(e)); K.cur.tLast = Date.now(); armWatch();
    redraw();
    try { flushSeg(false); } catch (e6) {}
  }
  function commitStroke(s) {
    if (!s || !s.points || !s.points.length) { DBG.drop++; dbgWhy("empty"); return; }
    DBG.commit++;
    var lay = layerTag();
    if (String(lay).indexOf("f:") === 0) {
      var P9 = pdfState(), pg9 = parseInt(String(lay).slice(2), 10) || 1;
      var ox = -(P9.pw || 595) / 2, oy = pdfTop(pg9);
      s.points = s.points.map(function (q) { return [Math.round((q[0] - ox) * 10) / 10, Math.round((q[1] - oy) * 10) / 10]; });
    }
    try { storeFor(lay).push(s); } catch (e0) { K.strokes.push(s); }
    redraw();
    if ((s.layer || "b") === "b") save(s);
    bldHide();
    try { if (K.ch) K.ch.send({ type: "broadcast", event: "stroke", payload: s }); } catch (e2) {}     try { wbSend(s); } catch (e3) {}
  }
  function up(e) {
    DBG.up++;
    K.cont = null;
    delete ptrs[e.pointerId];
    if (G) { if (Object.keys(ptrs).length < 2) G = null; if (K.drawing && K.cur) { K.drawing = false; var g2 = K.cur; K.cur = null; try { commitStroke(g2); } catch (e9) {} } return; }
    if (PAN) { PAN = null; if (K.drawing && K.cur) { K.drawing = false; var p2 = K.cur; K.cur = null; try { commitStroke(p2); } catch (eA) {} } return; }
    if (!K.drawing || !K.cur) { dbgWhy("up-no-cur"); return; }
    K.drawing = false;
    try { flushSeg(true); } catch (e1) {}
    var s = K.cur; K.cur = null;
    commitStroke(s);
  }
  function flushSeg(force) {
    if (!K.cur || !K.ch) return;
    var now = Date.now();
    if (!force && now - K.segT < 100) return;
    var n = K.cur.points.length; if (n <= K.sent) return;
    K.segT = now;
    var from = Math.max(0, K.sent - 1);
    try { K.ch.send({ type: "broadcast", event: "seg", payload: { id: K.cur.id, tool: K.cur.tool, color: K.cur.color, size: K.cur.size, ww: K.cur.ww, i: from, pts: K.cur.points.slice(from), layer: K.cur.layer || "b" } }); } catch (e3) {}
    K.sent = n;
  }
  function boardKey() { return "rms_board_" + (K.code || ""); }
  function boardWrite() {
    try {
      localStorage.setItem(boardKey(), JSON.stringify(K.strokes.map(serS)));
    } catch (e) {}
  }
  function save(s) { boardWrite(); try { saveSrv(s); } catch (e8) {} }
  function showImg(src, who, fid) {
    var box = $("rms-imgview"); if (!box || !src) return;
    if (!K.host && K.imgHide && (K.imgHide === src || (fid && K.imgHide === fid))) return;
    K.imgHide = null;
    var el = $("rms-imgel");
    if (el && K.img === src && el.getAttribute("src") === src) {
      var w9 = $("rms-imgwho"); if (w9) w9.textContent = who ? (who + " · صورة") : "صورة";
      return;
    }
    if (el) {
      var cur = el.getAttribute("src") || "";
      if (cur && cur !== src) {
        var pre = new Image();
        pre.onload = function () { if (el.getAttribute("src") !== src) el.src = src; };
        pre.src = src;
        var w0 = $("rms-imgwho"); if (w0) w0.textContent = who ? (who + " · صورة") : "صورة";
        box.classList.add("on"); K.img = src; mkImgOpen();
        return;
      }      el.onerror = function () {
        if (fid && String(fid).indexOf("_") < 0 && String(el.src).indexOf("googleusercontent") < 0) el.src = "https://lh3.googleusercontent.com/d/" + fid + "=w1400";
        el.onerror = null;
      };
      el.src = src;
    }
    var w = $("rms-imgwho"); if (w) w.textContent = who ? (who + " · صورة") : "صورة";
    box.classList.add("on"); K.img = src; mkImgOpen();
  }
  function hideImg(bc) {
    var box = $("rms-imgview"); if (box) box.classList.remove("on");
    var was = K.img, wasF = K.imgFid;
    K.img = null;
    K.imgFid = null;
    if (bc && !K.host) { if (was || wasF) K.imgHide = wasF || was; return; }
    if (bc && K.ch) K.ch.send({ type: "broadcast", event: "img", payload: { u: "" } });
    if (bc && K.code && token()) api({ room: "img", tk: token(), c: K.code, op: "c" }).then(function () {});
  }
  function loadImg(n) {
    if (!K.code || !token()) return;
    n = n || 0;
    api({ room: "img", tk: token(), c: K.code, k: K.key || "", op: "g" }).then(function (j) {
      var o = (j && (j.im || j.v)) || null;
      if (j && j.ok && o && o.u && !K.img) { showImg(o.u, o.n || "", o.fid || null); return; }
      if (j && j.ok && !o && n < 2) {
        setTimeout(function () { if (K.open && K.code && !K.img) loadImg(n + 1); }, n ? 2500 : 1500);
      }
    });
  }
  function saveImg(data, who) {
    if (!K.code || !token()) return;
    if (!K.imgTry && Date.now() - (K.imgTryAt || 0) < 30000) return;
    var b64 = String(data).split(",")[1] || "";
    if (b64.length < 100) { K.imgTry = 0; K.imgTryAt = Date.now(); return; }
    api({ room: "img", tk: token(), c: K.code, op: "a", d: b64, n: who || K.me }).then(function (j) {
      if (j && j.ok) { K.imgTry = 1; K.imgTryAt = 0; K.imgHide = null; K.imgFid = j.p || null; try { if (K.ch) K.ch.send({ type: "broadcast", event: "img", payload: { r: 1, n: who || K.me } }); } catch (e) {} return; }
      if (j && j.error === "big") { toast("الصورة كبيرة — جرّب صورة أصغر", true); return; }
      if (j) { K.imgTry = 0; K.imgTryAt = Date.now(); }
    }).catch(function () { K.imgTry = 0; K.imgTryAt = Date.now(); });
  }
  function onImgPick(e) {
    var f = (e && e.target) ? e.target : $("rms-imgfile");
    var file = f && f.files && f.files[0]; if (!file) return;
    (function (file) {
      toast("بجهز الصورة…");
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var mx = 720, sc = Math.min(1, mx / Math.max(im.width, im.height));
          var c3 = document.createElement("canvas");
          c3.width = Math.max(1, Math.round(im.width * sc)); c3.height = Math.max(1, Math.round(im.height * sc));
          c3.getContext("2d").drawImage(im, 0, 0, c3.width, c3.height);
          var q = 0.6, d = c3.toDataURL("image/jpeg", q);
          while (d.length > 90000 && q > 0.3) { q -= 0.1; d = c3.toDataURL("image/jpeg", q); }
          if (d.length > 90000) { toast("الصورة كبيرة — جرّب صورة أصغر", true); return; }
          mkClearImg();
          showImg(d, K.me);
          if (K.ch) K.ch.send({ type: "broadcast", event: "img", payload: { u: d, n: K.me } });
          saveImg(d, K.me);
        };
        im.onerror = function () { toast("مش قادر أقرا الصورة", true); };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    })(file);
  }

  var PDF_CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.min.mjs";
  var PDF_WK = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.worker.min.mjs";
  var PDF_SF = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/standard_fonts/";
  function pdfLib(left) {
    if (left == null) left = 2;
    if (!K.pdfP) {
      K.pdfP = import(PDF_CDN).then(function (m) { m.GlobalWorkerOptions.workerSrc = PDF_WK; return m; });
      K.pdfP.catch(function () { K.pdfP = null; });
    }
    return K.pdfP.catch(function (e) {
      K.pdfP = null;
      if (left <= 0) throw e;
      return new Promise(function (r) { setTimeout(r, 500); }).then(function () { return pdfLib(left - 1); });
    });
  }
  function waitOpen(cb, t0) {
    var n = 0, g0 = (pdfState().g || 0), iv = setInterval(function () {
      n++;
      var P = pdfState();
      if ((P.g || 0) > g0 && P.doc && P.pages > 0 && P.oc) { clearInterval(iv); cb(true); return; }
      if (t0 ? (Date.now() - t0 > 180000) : n > 360) { clearInterval(iv); cb(false); }
    }, 500);
  }
  function pdfState() { if (!K.pdf) K.pdf = { doc: null, pg: 1, pages: 0, n: "", url: "", scale: 1 }; return K.pdf; }
  function mode() { return K.mode === "file" ? "file" : "board"; }
  function filePg() { var P = pdfState(); return P.pg || 1; }
  function layerTag() { var P9 = K.pdf; return (mode() === "file" && P9 && P9.doc && P9.pages) ? ("f:" + filePg()) : "b"; }
  function storeFor(tag) {
    if (String(tag || "b").indexOf("f:") === 0) {
      var pg = parseInt(String(tag).slice(2), 10) || 1;
      if (!K.fmarks) K.fmarks = {};
      return (K.fmarks[pg] = K.fmarks[pg] || []);
    }
    return K.strokes;
  }
  function store() { return storeFor(layerTag()); }
  function paintMode() {
    var w = $("rms-mode"); if (!w) return;
    Array.prototype.forEach.call(w.querySelectorAll("[data-mode]"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-mode") === mode());
    });
    var n = $("rms-fnav"); if (n) n.classList.toggle("on", mode() === "file" && !!(K.pdf && K.pdf.pages));
  }
  function pdfShow(on) {
    var v = $("rms-pdfview"); if (v) v.classList.remove("on");
    if (!on) { if (K.pdf) K.pdf.oc = null; if (mode() === "file") { K.mode = "board"; } }
    else { if (mode() !== "file") { K.vb = { z: V.z, x: V.x, y: V.y }; } K.mode = "file"; if (K.pdf && K.pdf.doc) fileFit(); }
    paintMode(); drawFile();
  }
  function pdfClose(bc) {
    var P = K.pdf;
    try { if (P && P.doc && P.doc.destroy) P.doc.destroy(); } catch (e) {}
    K.pdf = null; K.fmarks = {}; K.cur = null; K.drawing = false; K.mode = "board"; if (K.vb) { V.z = K.vb.z; V.x = K.vb.x; V.y = K.vb.y; K.vb = null; } else { try { initView(); } catch (e) {} }
    fProg(false);
    var pp = $("rms-ppg"); if (pp) pp.textContent = ""; var nmc = $("rms-pdfname"); if (nmc) nmc.textContent = "";
    var nv = $("rms-fnav"); if (nv) nv.classList.remove("on");
    paintMode(); drawFile(); redraw();
    if (!bc || !K.host) { if (bc === "g") toast("المضيف قفل الملف"); return; }
    if (K.code && token()) api({ room: "pdf", tk: token(), c: K.code, op: "c" });
    if (K.ch) { try { K.ch.send({ type: "broadcast", event: "pd", payload: { cl: 1, hard: 1 } }); } catch (e) {} }
    try { vwTell(true); } catch (e) {}
    toast("الملف اتقفل — تقدر تفتح غيره");
  }
  function pdfLabel() {
    var P = pdfState(), t = $("rms-pdfpg"), nm = $("rms-pdfname"), pp = $("rms-ppg");
    var lab = P.pages ? (P.pg + " \u0645\u0646 " + P.pages) : "";
    if (t) t.textContent = lab;
    if (nm) nm.textContent = P.n || "";
    if (pp) pp.textContent = lab;
    var nv = $("rms-fnav"); if (nv) nv.classList.toggle("on", mode() === "file" && !!(P.pages));
  }
  function pdfSafe(cv, page, vp) {
    try { var prev = cv.__rt; if (prev) { try { prev.cancel(); } catch (e1) {} } } catch (e2) {}
    var t = page.render({ canvasContext: cv.getContext("2d"), canvas: cv, viewport: vp });
    cv.__rt = t;
    return t.promise.then(function () { if (cv.__rt === t) cv.__rt = null; }).catch(function (e) {
      if (cv.__rt === t) cv.__rt = null;
      var nm = String((e && (e.name || e.message)) || e);
      if (/cancel/i.test(nm)) return;
      throw e;
    });
  }
  function pdfPre(pg) {
  try { if (!(navigator.deviceMemory >= 4)) return; } catch (e) { return; }
  var P = pdfState(); if (!P || !P.doc || !P.pages) return;
  if (pg >= P.pages) return;
  if (P.pre) { try { P.pre.c.width = 0; P.pre.c.height = 0; } catch (e) {} P.pre = null; }
  var np = pg + 1, W = P.rw || 1200;
  P.doc.getPage(np).then(function (page) {
    var base = page.getViewport({ scale: 1 });
    var h = Math.max(1, Math.round(W * base.height / base.width));
    var oc = document.createElement("canvas"); oc.width = W; oc.height = h;
    var vp = page.getViewport({ scale: W / base.width });
    return pdfSafe(oc, page, vp).then(function () { if (P.pg !== pg) { try { oc.width = 0; } catch (e) {} return; } P.pre = { pg: np, c: oc, w: W, h: h }; });
  }).catch(function () {});
}
function pdfRender() {
    var P = pdfState(); if (!P.doc) return;
    var pg = Math.max(1, Math.min(P.pages || 1, P.pg));
    if (P.pre && P.pre.pg === pg) { var _pc = P.pre; P.pre = null; P.oc = _pc.c; P.w = 1200; P.h = 1200 * _pc.h / _pc.w; try { pdfLabel(); drawFile(); } catch (e) {} try { pdfPre(pg); } catch (e) {} return; }
    P.doc.getPage(pg).then(function (page) {
      var base = page.getViewport({ scale: 1 });
      var _fc = document.getElementById("rms-filecv");var _d = Math.min(3, window.devicePixelRatio || 1);var _cw = (_fc && _fc.clientWidth) ? _fc.clientWidth : (window.innerWidth || 390);var w = Math.max(720, Math.min(1600, Math.round(_cw * _d))), h = Math.max(1, Math.round(w * base.height / base.width));P.rw = w;
      var oc = document.createElement("canvas");
      oc.width = w; oc.height = h;
      var octx = oc.getContext("2d");
      var vp = page.getViewport({ scale: w / base.width });
      return pdfSafe(oc, page, vp).then(function () {
        P.oc = oc; P.w = 1200; P.h = 1200 * h / w;
        if (!P.pend) { try { fProg(false); } catch (e) {} }
        pdfLabel(); drawFile();
        try { pdfPre(pg); } catch (e) {}
      });
    }).catch(function (err) { var m = String((err && err.message) || err); if (K.pdf !== P || /cancel|destroy/i.test(m)) { try { fProg(false); } catch (e) {} return; } try { toast("مشكلة في عرض الصفحة: " + m, true); } catch (e) {} });
  }
  function pdfKey(u) { return String(u || "").split("?")[0].split("#")[0]; }
  var PDFDB = null;
  function pdb() { return new Promise(function (ok, no) { if (PDFDB && PDFDB.objectStoreNames && PDFDB.objectStoreNames.contains("f")) return ok(PDFDB); try { PDFDB = null; var q = indexedDB.open("egpdf", 2); q.onupgradeneeded = function () { var d = q.result; if (!d.objectStoreNames.contains("f")) d.createObjectStore("f", { keyPath: "k" }); }; q.onsuccess = function () { PDFDB = q.result; try { window.__egCacheOk = PDFDB.objectStoreNames.contains("f") ? 1 : 0; } catch (e) {} ok(PDFDB); }; q.onerror = function () { try { window.__egCacheErr = "open:" + String(q.error && q.error.name); } catch (e) {} no(q.error); }; q.onblocked = function () { try { window.__egCacheErr = "blocked"; } catch (e) {} no(new Error("blocked")); }; } catch (e) { try { window.__egCacheErr = String(e).slice(0, 80); } catch (e2) {} no(e); } }); }
  function pcGet(k) { return pdb().then(function (d) { return new Promise(function (ok) { try { var rq = d.transaction("f", "readonly").objectStore("f").get(k); rq.onsuccess = function () { ok(rq.result || null); }; rq.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }).catch(function () { return null; }); }
  function pcPut(k, b) { return pdb().then(function (d) { return new Promise(function (ok) { try { var t = d.transaction("f", "readwrite"); t.objectStore("f").put({ k: k, b: b, t: Date.now() }); t.oncomplete = function () { ok(true); }; t.onerror = t.onabort = function () { ok(false); }; } catch (e) { ok(false); } }); }).catch(function () { return false; }); }
  function pcKeys() { return pdb().then(function (d) { return new Promise(function (ok) { try { var rq = d.transaction("f", "readonly").objectStore("f").getAll(); rq.onsuccess = function () { ok((rq.result || []).map(function (r) { return { k: r.k, t: r.t || 0, n: (r.b && r.b.byteLength) || 0 }; })); }; rq.onerror = function () { ok([]); }; } catch (e) { ok([]); } }); }).catch(function () { return []; }); }
  function pcDel(k) { return pdb().then(function (d) { return new Promise(function (ok) { try { var t = d.transaction("f", "readwrite"); t.objectStore("f").delete(k); t.oncomplete = t.onerror = t.onabort = function () { ok(true); }; } catch (e) { ok(false); } }); }).catch(function () { return false; }); }
  function pcPrune(keepKey) { pcKeys().then(function (rows) { rows.sort(function (a, b) { return (b.t || 0) - (a.t || 0); }); var tot = 0, drop = []; rows.forEach(function (r) { if (r.k === keepKey) return; tot += r.n; }); var i = 0; for (; i < rows.length; i++) { if (rows[i].k === keepKey) continue; if (tot <= 104857600 && i < 4) continue; tot -= rows[i].n; drop.push(rows[i].k); } drop.forEach(function (k) { pcDel(k); }); }).catch(function () {}); }
  var PDF_CACHE_MAX = 104857600, PDF_CACHE_SOFT = 41943040;
  var PC_INF = {};
  function pcFill(key, url, dk) {
    try {
      if (!window.indexedDB || !window.fetch) return;
      var cn = navigator.connection;
      if (cn && (cn.saveData || /2g/i.test(cn.effectiveType || ""))) return;
      setTimeout(function () {
        if (PC_INF[url]) return;
        PC_INF[url] = 1;
        var rel = function () { try { delete PC_INF[url]; } catch (e) {} };
        (dk ? pcGet(dk) : Promise.resolve(null)).then(function (r0) {
          if (r0 && r0.b && r0.b.byteLength > 1000 && (Date.now() - (r0.t || 0)) < 21600000) { rel(); return; }
          return fetch(url).then(function (r) { if (!r.ok) return null; var len = +(r.headers.get("content-length") || 0); if (len > PDF_CACHE_SOFT) { try { if (r.body && r.body.cancel) r.body.cancel(); } catch (e) {} return null; } return r.arrayBuffer(); }).then(function (b) { if (!b || b.byteLength < 1000 || b.byteLength > PDF_CACHE_MAX) return; return pcPut(key, b).then(function (ok) { if (ok) pcPrune(key); if (dk && dk !== key) return pcPut(dk, b); }); }).then(rel, rel);
        }).catch(rel);
      }, 9000);
    } catch (e) {}
  }
  function fProg(on, txt, pct) {
    var el = $("rms-fprog"); if (!el) return;
    if (!on) { el.classList.remove("on"); el.innerHTML = ""; return; }
    el.classList.add("on");
    el.innerHTML = "<div>" + esc(txt || "") + ((pct == null) ? '<div class="rms-fpb ind"><i></i></div>' : '<div class="rms-fpb"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>') + "</div>";
  }
  function pdfLoad(url, name, pg) {
    var P = pdfState(), key = (P.did ? ("did:" + P.did) : pdfKey(url)), idk = key;
    if (P.doc && P.key === key) { P.g = (P.g || 0) + 1; P.pg = Math.max(1, Math.min(P.pages || 1, pg || P.pg)); pdfRender(); if (mode() === "file") drawFile(); return; }
    if (P.pend && P.pendKey === key) { if (pg) P.pendPg = pg; return; }
    P.g = (P.g || 0) + 1; P.oc = 0; P.pend = 1; P.pendKey = key; P.pendPg = pg || 1;
    var t0 = Date.now(), last = 0; P.act = Date.now();
    fProg(true, "بجهز الملف…", 0);
    var stall = setInterval(function () {
      if (!P.pend) { clearInterval(stall); return; }
      if (Date.now() - last > 12000) fProg(true, "التحميل بطيء… لسه بنحاول (" + Math.round((Date.now() - t0) / 1000) + " ث)", null);
    }, 4000);
    var done = function () { P.pend = 0; P.pendKey = ""; clearInterval(stall); fProg(false); };
    var fail = function (msg) { done(); toast(msg, true); };
    pdfLib().then(function (m) {
      return (P.did ? pcGet("did:" + P.did) : Promise.resolve(null)).then(function (r0) {
        if (r0 && r0.b && r0.b.byteLength > 1000) { idk = "did:" + P.did; return r0; }
        return egIdent(url, name, key).then(function (idk2) { idk = idk2; return pcGet(idk); });
      }).then(function (rec) {
        if (rec && rec.b && rec.b.byteLength > 1000) {
          fProg(true, "بفتح الملف من الكاش…", 100);
          var o = { disableFontFace: true, useSystemFonts: false, standardFontDataUrl: PDF_SF, data: new Uint8Array(rec.b) };
          return m.getDocument(o).promise.then(function (doc) { doc.__egCached = 1; try { var _dk2 = (P.did ? ("did:" + P.did) : ""); if (_dk2 && idk !== _dk2) pcPut(_dk2, rec.b); } catch (e) {} return doc; }).catch(function () { pcDel(idk); return null; });
        }
        return null;
      }).then(function (doc) {
        if (doc) return doc;
      var prog = function (p) {
        if (!P.pend) return;
        last = Date.now(); P.act = last;
        if (p && p.total) fProg(true, "بيحمّل الملف… " + (p.loaded / 1048576).toFixed(1) + " من " + (p.total / 1048576).toFixed(1) + " ميجا", Math.round(p.loaded * 100 / p.total));
        else fProg(true, "بيحمّل الملف… " + Math.round((Date.now() - t0) / 1000) + " ث", null);
      };
      var fullLoad = function () {
        var task = m.getDocument({ url: url, rangeChunkSize: 65536, disableAutoFetch: true, disableStream: true, disableFontFace: true, useSystemFonts: false, standardFontDataUrl: PDF_SF });
        task.onProgress = prog;
        return task.promise;
      };
      return fullLoad();
      }).then(function (doc) {
        P.doc = doc; P.pages = doc.numPages; P.url = url; P.key = key; P.n = name || P.n; K.fmarks = {};
        P.cvs = {}; P.pw = 0; P.ph = 0;
        P.pg = Math.max(1, Math.min(doc.numPages, P.pendPg || 1));
        pdfNat(doc); pdfRender(); if (mode() === "file") drawFile(); if (!doc.__egCached && url && url !== "local") { var _dk = (P.did ? ("did:" + P.did) : ""); pcFill(idk, url, _dk); if (idk !== key) pcFill(key, url, _dk); }(function(){var t1=Date.now();var t2=setInterval(function(){if(!P.pend){clearInterval(t2);return;}fProg(true,"بجهز أول صفحة… "+Math.round((Date.now()-t1)/1000)+" ث",null);},700);var g=setInterval(function(){if(P.oc||Date.now()-t1>30000){clearInterval(g);clearInterval(t2);done();}},200);})();
      });
    }).catch(function (e) { if (K.pdf !== P) { try { fProg(false); } catch (_) {} return; } fail("مش قادر أفتح الملف: " + String((e && e.message) || e).slice(0, 300)); });
  }
  function egIdent(url, name, fallback) {
    try {
      return fetch(url, { method: "HEAD" }).then(function (r) {
        var n = parseInt(r.headers.get("content-length") || "0", 10);
        if (n > 1000 && name) return "n:" + String(name).slice(0, 60) + ":" + n;
        return fallback;
      }).catch(function () { return fallback; });
    } catch (e) { return Promise.resolve(fallback); }
  }
  function pdfLocal(buf, name) {
    var P = pdfState();
    pdfLib().then(function (m) { return m.getDocument({ data: new Uint8Array(buf), disableFontFace: true, useSystemFonts: false, standardFontDataUrl: PDF_SF }).promise; }).then(function (doc) {
      P.doc = doc; P.pages = doc.numPages; P.url = "local"; P.key = "local"; P.did = null; P.n = name; P.pg = 1; P.cvs = {}; P.pw = 0; P.ph = 0; K.fmarks = {}; pdfNat(doc); pdfRender(); if (mode() === "file") drawFile();
    }).catch(function () { toast("مش قادر أفتح الملف", true); });
  }
  function pdfGo(pg) {
    var P = pdfState(); if (!P.doc) return;
    var n = Math.max(1, Math.min(P.pages || 1, pg));
    if (n === P.pg) return;
    P.pg = n;
    var fc = $("rms-filecv");
    if (fc) { var d = window.devicePixelRatio || 1, cssH = fc.height / d; V.y = cssH / 2 - (pdfTop(n) + (P.ph || 842) / 2) * V.z; clampPan(); }
    pdfLabel(); drawFile(); pdfRender();
    if (K.host) {
      savePg(n);
      if (K.ch) K.ch.send({ type: "broadcast", event: "pd", payload: { pg: n } });
      vwTell(true);
    }
  }
  function pdfOpenRoom() {
    if (!K.code || !token()) return;
    api({ room: "pdf", tk: token(), c: K.code, op: "g" }).then(function (j) {
      if (!j || !j.ok || !j.pd || !j.pd.u) { pdfPick(); return; }
      pdfShow(true); pdfLoad(j.pd.u, j.pd.n, j.pd.pg); vwTell(true);
    });
  }
  function pdfJoin() {
    if (!K.code || !token()) return;
    api({ room: "pdf", tk: token(), c: K.code, op: "g" }).then(function (j) {
      if (!j || !j.ok || !j.pd || !j.pd.u) return;
      if (K.pdf && (K.pdf.url === "local" || K.pdf.key === pdfKey(j.pd.u))) return;
      pdfShow(true); pdfLoad(j.pd.u, j.pd.n, j.pd.pg);
    });
  }
  function pdfFollow() {
    if (!K.code || !token()) return;
    api({ room: "pdf", tk: token(), c: K.code, op: "g" }).then(function (j) {
      if (!j || !j.ok || !j.pd || !j.pd.u) { if (mode() === "file") pdfShow(false); return; }
      pdfShow(true); pdfLoad(j.pd.u, j.pd.n, j.pd.pg);
    });
  }
  function pdfPick() { var f = $("rms-pdffile"); if (!f || !K.code) return; f.value = ""; f.click(); }
  function onPdfPick(e) {
    var f = (e && e.target) ? e.target : $("rms-pdffile");
    var file = f && f.files && f.files[0]; if (!file) return;
    if (file.size > 8388608) { toast("الملف كبير — أقصى حجم 8 ميجا", true); return; }
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") { toast("اختار ملف PDF", true); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var buf = fr.result;
      pdfShow(true); pdfLocal(buf, file.name);
      var b64 = "";
      try {
        var bytes = new Uint8Array(buf), bin = "";
        for (var i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        b64 = btoa(bin);
      } catch (err) { toast("مش قادر أقرا الملف", true); return; }
      toast("برفع الملف…");
      api({ room: "pdf", tk: token(), c: K.code, op: "a", d: b64, n: file.name }).then(function (j) {
        if (j && j.ok) { toast("الملف اتفتح للروم"); if (K.ch) K.ch.send({ type: "broadcast", event: "pd", payload: { up: 1 } }); return; }
        if (j && j.error === "big") { toast("الملف كبير — أقصى حجم 8 ميجا", true); return; }
        toast("الرفع فشل", true);
      }).catch(function () { toast("الرفع فشل", true); });
    };
    fr.readAsArrayBuffer(file);
  }
  function pickImg() {
    var f = $("rms-imgfile"); if (!f || !K.code) return;
    f.value = "";
    f.click();
  }
  function saveSrv(s){ if(!K.code||!token()) return; obPush({ room: "mk", k: K.key || "", f: K.code, p: 1, op: "a", s: serS(s) }, "srv" + s.id); }
  var BLD = { t: 0, g: 0 };
  function bldShow(){ var b = $("rms-bld"); if (!b) return; b.style.display = "flex"; clearTimeout(BLD.t); BLD.t = setTimeout(bldHide, 120000); clearTimeout(BLD.g); BLD.g = setTimeout(bldHide, 8000); }
  function bldHide(){ var b = $("rms-bld"); if (!b) return; clearTimeout(BLD.t); clearTimeout(BLD.g); b.style.display = "none"; }
  function loadSrv(){ if(!K.code||!token()){ bldHide(); return Promise.resolve(0); } return api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: K.code, p: 1, op: "g" }).then(function (j) { if (j && j.ok && j.s && j.s.length) { var have = {}; K.strokes.forEach(function (s) { have[s.id] = 1; }); j.s.forEach(function (o) { if (have[o.id]) return; if (!(o.points || o.p) || (o.points || o.p).length < 2) return; K.strokes.push(desS(o)); }); boardWrite(); redraw(); } if (j && j.ok) bldHide(); return 1; }, function () { bldHide(); return 0; }); }
  function loadStrokes(quiet) {
    if (!K.code) return;
    var had = false;
    try {
      var raw = localStorage.getItem(boardKey());
      if (raw) {
        var arr = JSON.parse(raw);
        if (arr && arr.length) {
          K.strokes = arr.map(desS);
          redraw();
          had = true;
        }
      }
    } catch (e) {}
    if (!had && !quiet) bldShow();
    try { loadSrv(); } catch (e) { bldHide(); }
  }
  function undo() {
    var st = store(), inFile = layerTag() !== "b";
    var i = -1;
    for (var k = st.length - 1; k >= 0; k--) { if (st[k].mine) { i = k; break; } }
    if (i < 0 && st.length) i = st.length - 1;
    if (i < 0) { if (inFile) toast("مفيش رسم على الصفحة"); return; }
    var s = st.splice(i, 1)[0]; if (K.code && token()) api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: K.code, p: 1, op: "d", ids: [s.id] });
    redraw();
    if (!inFile) boardWrite();
    if (K.ch) K.ch.send({ type: "broadcast", event: "undo", payload: { id: s.id } });
  }

  function clearBoard() {
    if (!K.host) return;
    var st = store(), inFile = layerTag() !== "b";
    if (!st || !st.length) { toast(inFile ? "مفيش رسم على الصفحة" : "السبورة فاضية"); return; }
    var ids = st.map(function (x) { return x.id; });
    if (inFile) { st.length = 0; } else { K.strokes = []; }
    if (!inFile) try { obSave(obLoad().filter(function (x) { return !(x.k && String(x.k).indexOf("srv") === 0); })); } catch (e) {}
    if (K.code && token()) {
      api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: K.code, p: 1, op: "d", ids: ids });
      setTimeout(function () { if (K.code && token()) obPush({ room: "mk", k: K.key || "", f: K.code, p: 1, op: "d", ids: ids }, "clr"); }, 2500);
    }
    redraw();
    boardWrite();
    if (K.ch) K.ch.send({ type: "broadcast", event: "undo", payload: { all: 1 } });
    toast("السبورة اتمسحت");
  }

  /* ---------- chat ---------- */
  function renderChat() {
    var box = $("rms-msgs"); if (!box) return;
    var atBot = !box.__r || box.scrollHeight - box.scrollTop - box.clientHeight < 48;
    var st0 = box.scrollTop;
    box.innerHTML = chatSorted().slice(-200).map(function (m) {
      return '<div class="rms-bub' + (m.uid && m.uid === K.uid ? " mine" : "") + (m.fail ? " failed" : "") + '"><span class="rms-cav">' + avImg(m.av, m.name) + '</span><span class="nc">' + esc(m.name) + "</span>" + esc(m.text) + (m.fail ? '<i class="rms-fail" data-sid="' + (m.sid || "") + '">مش متسجلة — دوس تاني</i>' : "") + "</div>";
    }).join("");
    if (!box.__fw) { box.__fw = 1; box.addEventListener("click", function (e) { var el = e.target && e.target.closest ? e.target.closest(".rms-fail") : null; if (!el) return; var sid = el.getAttribute("data-sid"); var mm = K.chat.filter(function (x) { return String(x.sid) === String(sid); })[0]; if (!mm || !mm.__b) return; mm.fail = 0; renderChat(); msTry(mm.__b, 0, mm); }); }
    box.__r = 1;
    box.scrollTop = atBot ? box.scrollHeight : st0;
  }
  var CGM = /^\[\[([a-z0-9]{4,14}):(\d+)\/(\d+)(?::(\d+))?\]\]/i;
  function chatParts(t) {
    var LIM = 270, out = [], s = String(t);
    while (s.length > LIM) {
      var cut = s.lastIndexOf(" ", LIM);
      if (cut < 120) cut = LIM;
      out.push(s.slice(0, cut) + " \u2026");
      s = s.slice(cut).replace(/^\s+/, "");
    }
    if (s) out.push(s);
    return out;
  }
  function chatGroup() { return Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6); }
  function chatParse(raw, name, ts, idx) {
    var s = String(raw || ""), g = "", q = 0, tot = 0, sq = 0, m = s.match(CGM);
    if (m) { g = m[1]; q = +m[2]; tot = +m[3]; sq = +(m[4] || 0); s = s.slice(m[0].length); }
    return { uid: "", name: name || "", text: s, ts: ts || Date.now(), g: g, q: q, n: tot, sq: sq, i: +(idx || 0) };
  }
  function chatSq() {
    var v = 0;
    try { v = +(localStorage.getItem("eg_csq") || 0) || 0; } catch (e) {}
    v = v + 1;
    try { localStorage.setItem("eg_csq", String(v)); } catch (e) {}
    return v;
  }
  function adminChatLock() { try { var c = (window.EG_CFG || {}).chat; if (!c) { var l = JSON.parse(localStorage.getItem("eg_live") || "{}"); c = ((l || {}).cfg || {}).chat; } return !!(c && +c.lock); } catch (e) { return false; } }
  function chatLocked() { try { if (window.ADMIN || K.host) return false; if (MC) return true; return adminChatLock(); } catch (e) { return false; } }
  function applyChatLock() {
    var i = $("rms-msg"), s = $("rms-send"), n = $("rms-locknote");
    var lk = chatLocked(), room = !!(MC && !adminChatLock());
    if (i) { i.disabled = lk; i.placeholder = lk ? (room ? "الشات مقفول من صاحب الروم" : "الشات مقفول من الإدارة") : "اكتب رسالة…"; }
    if (s) s.disabled = lk;
    if (n) { n.textContent = room ? "الشات مقفول من صاحب الروم — تقدر تقرأ الرسائل" : "الشات مقفول من الإدارة — تقدر تقرأ الرسائل القديمة"; n.style.display = lk ? "" : "none"; }
  }
  function setRoomChatLock(on) {
    on = !!on; if (MC === on) return;
    MC = on; applyChatLock();
    if (on) { try { toast("صاحب الروم قفل الشات — مش هتقدر تكتب دلوقتي"); } catch (e) {} }
  }
  function paintChatLockBtn() {
    var b = $("rms-chatlock"); if (!b) return;
    b.classList.toggle("on", !!HC);
    b.title = HC ? "فتح شات الطلبة" : "قفل شات الطلبة";
    b.innerHTML = ic(HC ? "lock" : "unlock", 17);
  }
  function chatLockInit() {
    MC = false; HC = false;
    if (K.host && K.code) { try { HC = localStorage.getItem("eg_rms_cl_" + K.code) === "1"; } catch (e) {} }
    applyChatLock(); paintChatLockBtn();
  }
  function chatKey(m) {
    if (!m) return "";
    if (m.g) return "g:" + m.g + ":" + (+(m.q || 1));
    return "t:" + String(m.name || "") + "|" + String(m.text || "").trim();
  }
  function chatSorted() {
    var arr = K.chat.slice(), units = [], byG = {};
    arr.forEach(function (m) {
      var g = m.g;
      if (g) {
        if (!byG[g]) { byG[g] = { list: [], i: 0, ts: 0, sq: 0, name: String(m.name || "") }; units.push(byG[g]); }
        byG[g].list.push(m);
      } else {
        units.push({ list: [m], i: +(m.i || 0), ts: +(m.ts || 0), sq: +(m.sq || 0), name: String(m.name || "") });
      }
    });
    units.forEach(function (u) {
      u.list.sort(function (a, b) { return (+(a.q || 0)) - (+(b.q || 0)); });
      var i0 = 0, t0 = 0, s0 = 0;
      u.list.forEach(function (m) {
        var i = +(m.i || 0), t = +(m.ts || 0), s = +(m.sq || 0);
        if (i && (!i0 || i < i0)) i0 = i;
        if (t && (!t0 || t < t0)) t0 = t;
        if (s && (!s0 || s < s0)) s0 = s;
      });
      u.i = i0; u.ts = t0; u.sq = s0;
    });
    units = units.filter(function (u) { var n0 = +(u.list[0] && u.list[0].n || 1); if (!(n0 > 1)) return true; var fromHist = u.list.some(function (m) { return m.h; }); if (!fromHist) return true; var have = {}; u.list.forEach(function (m) { have[+(m.q || 1)] = 1; }); for (var q0 = 1; q0 <= n0; q0++) { if (!have[q0]) return false; } return true; });
    units.sort(function (a, b) {
      if (a.i && b.i) { if (a.i !== b.i) return a.i - b.i; }
      else if (a.i && !b.i) return -1;
      else if (!a.i && b.i) return 1;
      else if (a.ts !== b.ts) return a.ts - b.ts;
      return a.sq - b.sq;
    });
    var slots = {};
    units.forEach(function (u, i) { if (!slots[u.name]) slots[u.name] = []; slots[u.name].push(i); });
    var out = units.slice();
    Object.keys(slots).forEach(function (n) {
      var idxs = slots[n], us = idxs.map(function (i) { return units[i]; });
      if (us.length < 2) return;
      if (!us.every(function (u) { return u.sq > 0; })) return;
      var ordered = us.slice().sort(function (a, b) { return a.sq - b.sq; });
      idxs.forEach(function (pos, k) { out[pos] = ordered[k]; });
    });
    var res = [];
    out.forEach(function (u) { u.list.forEach(function (m) { res.push(m); }); });
    return res;
  }
  var MSID = 0;
  function msSend(body, m) { msTry(body, 0, m); }
  function msTry(body, n, m) {
    api(body).then(function (j) {
      if (j && j.ok) { if (m && m.fail) { m.fail = 0; renderChat(); } return; }
      var again = (j && (j.error === "busy" || j.error === "net")) && n < 3;
      if (again) { setTimeout(function () { msTry(body, n + 1, m); }, 350 * (n + 1)); return; }
      if (m) { m.fail = 1; m.__b = body; renderChat(); }
      toast("الرسالة مااتسجلتش في الأرشيف — دوس عليها تاني", true);
    });
  }
  function sendChat() {
    var i = $("rms-msg"); if (!i) return;
    var t = (i.value || "").trim(); if (!t) return; if (chatLocked()) { var _rm = !!(MC && !adminChatLock()); toast(_rm ? "الشات مقفول من صاحب الروم — مش هتقدر تكتب دلوقتي" : "الشات مقفول من الإدارة — مش هتقدر تكتب دلوقتي", true); return; }
    var parts = chatParts(t), ts0 = Date.now(), gid = chatGroup(), sq0 = chatSq();
    parts.forEach(function (p, ix) {
      var m = { uid: K.uid, name: K.me, av: K.av, text: p, ts: ts0 + ix, g: gid, q: ix + 1, n: parts.length, sq: sq0 + ix };
      K.chat.push(m);
      if (K.ch) { try { K.ch.send({ type: "broadcast", event: "chat", payload: m }); } catch (e) {} }
      m.sid = ++MSID; m.__b = { room: "ms", tk: token(), c: K.code, t: "[[" + gid + ":" + (ix + 1) + "/" + parts.length + ":" + (sq0 + ix) + "]]" + p, n: K.me };
      msSend(m.__b, m);
    });
    renderChat(); i.value = "";
  }

  /* ---------- presence ---------- */
  function uniqPresence(list) {
    var by = {}, out = [];
    (list || []).forEach(function (p) {
      if (!p || !p.id) return;
      var kk = String(p.name || "").trim() || String(p.id);
      var cur = by[kk];
      if (!cur) { by[kk] = p; out.push(p); return; }
      if (p.host) cur.host = true;
      if (p.mic === false) cur.mic = false; if (cur.ms == null && p.ms != null) cur.ms = p.ms; if ((!cur.ct || cur.ct === "?") && p.ct && p.ct !== "?") cur.ct = p.ct; if ((!cur.rx || cur.rx === "none") && p.rx && p.rx !== "none") cur.rx = p.rx;
    });
    return out;
  }
  function livePresence() {
    var now = Date.now();
    if (!K.ghost) K.ghost = {};
    Object.keys(K.ghost).forEach(function (g) { if (!(K.ghost[g] > now)) delete K.ghost[g]; });
    var raw = (K.presence || []).filter(function (p) { return p && p.id && !K.ghost[p.id]; });
    var byName = {}, out = [];
    raw.forEach(function (p) {
      var nm = String(p.name || "").trim();
      if (!nm) { out.push(p); return; }
      var cur = byName[nm];
      if (!cur) { byName[nm] = p; out.push(p); return; }
      var ca = +cur.at || 0, pa = +p.at || 0;
      var newer = pa >= ca ? p : cur, older = pa >= ca ? cur : p;
      if (now - (+newer.at || 0) < 20000) {
        byName[nm] = newer;
        K.ghost[older.id] = now + 120000;
        var io = out.indexOf(older), inw = out.indexOf(newer);
        if (io >= 0 && inw >= 0) out.splice(io, 1);
        else if (io >= 0) out[io] = newer;
        else if (inw < 0) out.push(newer);
        return;
      }
      out.push(p);
    });
    return out;
  }
  function renderPresence() {
    var box = $("rms-cavs"); if (!box) return;
    var list = K.presence.length ? livePresence() : [{ id: K.uid, name: K.me, mic: K.micOn, ms: micState() }];
    var sig = list.length + "|" + list.slice(0, 12).map(function (p) { return (p.id || "") + ":" + micMs(p) + ":" + (p.av || 0) + ":" + (p.name || ""); }).join(",");
    if (sig === K.presSig) return;
    K.presSig = sig;
    box.innerHTML = list.slice(0, 12).map(function (p) {
      return '<div class="rms-av' + (micMs(p) === 2 ? "" : " mute") + '" title="' + esc(p.name || "") + '">' + avImg(p.av, p.name) + "</div>";
    }).join("") + '<span class="rms-cnt">' + list.length + " في الروم</span>";
  }

  /* ---------- realtime ---------- */
  function sbLoad() {
    if (K.sbp) return K.sbp;
    K.sbp = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(function (m) {
      K.sb = m.createClient(SB_URL, SB_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 20 } } });
      return K.sb;
    }).catch(function () { return null; });
    return K.sbp;
  }
  function connChip(on, msg) {
    var el = $("rms-conn");
    if (!on) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    var _ct = msg || "\u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0627\u062a\u0642\u0637\u0639 \u2014 \u0628\u062c\u062f\u062f\u2026";
    if (el) { if (el.textContent !== _ct) el.textContent = _ct; return; }
    el = document.createElement("div");
    el.id = "rms-conn";
    el.textContent = _ct;
    el.style.cssText = "position:absolute;top:52px;left:50%;transform:translateX(-50%);z-index:40;background:rgba(20,22,28,.92);color:#f3d98b;border:1px solid rgba(243,217,139,.35);border-radius:99px;padding:6px 14px;font-size:12px;pointer-events:none";
    var host = $("rms-app") || document.body;
    host.appendChild(el);
  }
  function chDown() {
    if (!K.open || !K.code) return;
    K.connUp = false;
    connChip(true);
    try { if (!K.fbIv) { var _fb = 0; K.fbIv = setInterval(function () { try { if (!K.open || K.ch || _fb > 40) { clearInterval(K.fbIv); K.fbIv = null; return; } _fb++; stateSync(); } catch (e) {} }, 4000); } } catch (e) {}
    if (K.rtryT) return;
    var n = K.rtry || 0;
    var wait = Math.min(3000, 1000 * Math.pow(2, n));
    K.rtry = n + 1;
    K.rtryT = setTimeout(function () {
      K.rtryT = 0;
      if (!K.open) return;
      try { if (K.ch && K.sb) K.sb.removeChannel(K.ch); } catch (e) {}
      K.ch = null;
      joinChannel().then(function () {
        if (!K.ch && K.open) { K.rtryT = 0; chDown(); }
      }).catch(function () { K.rtryT = 0; chDown(); });
    }, wait);
  }
  function stateSync() {
    if (!K.code || !token()) return;
    try { if (!K.host && K.ch) K.ch.send({ type: "broadcast", event: "need", payload: { c: K.code } }); } catch (e) {}
    try { loadStrokes(1); } catch (e) {}
    try { loadImg(); } catch (e) {}
    api({ room: "pdf", tk: token(), c: K.code, op: "g" }).then(function (j) {
      if (!j || !j.ok || !j.pd || !j.pd.u) return;
      var u = j.pd.u, pg = Math.max(1, Number(j.pd.pg) || 1);
      if (!K.pdf || K.pdf.key !== pdfKey(u)) { pdfShow(true); pdfLoad(u, j.pd.n, pg); return; }
      var P = pdfState();
      if (K.host) { if (P && P.pg) savePg(P.pg); }
      else if (P && P.pg !== pg) { P.pg = pg; try { pdfRender(); } catch (e) {} }
      if (mode() !== "file") pdfShow(true);
    }).catch(function () {});
  }
  function chUp() {
    var wasDrop = K.connUp === false;
    var was = wasDrop || (K.chSilent || 0) > 0;
    K.connUp = true;
    K.chSilent = 0;
    K.rtry = 0;
    if (K.rtryT) { clearTimeout(K.rtryT); K.rtryT = 0; }
    connChip(false);
    track(); setTimeout(track, 1200); setTimeout(track, 4000);
    if (!K.ptrack) K.ptrack = setInterval(function () { track(); }, 45000);
    if (K.pfast) { clearInterval(K.pfast); K.pfast = null; }
    var _pn = 0;
    K.pfast = setInterval(function () {
      if (!K.open || !K.ch) { clearInterval(K.pfast); K.pfast = null; return; }
      _pn++; track();
      if (_pn >= 1) { clearInterval(K.pfast); K.pfast = null; }
    }, 10000);
    if (!K.rxIv) K.rxIv = setInterval(rxSample, 2000);
    rxSample();
    if (was) {
      try { beat(); } catch (e) {}
      if (wasDrop) toast("\u0631\u062c\u0639 \u0627\u0644\u0627\u062a\u0635\u0627\u0644");
      try { obFlush(); } catch (e) {}
      try { stateSync(); } catch (e) {}
      if (K.host) { try { vwTell(true); } catch (e) {} }
      else if (K.lastVw) { try { vwApply(K.lastVw); } catch (e) {} }
    }
  }
  function joinChannel() {
    return sbLoad().then(function (sb) {
      if (!sb) {
        if (!K.open || !K.code) return;
        K.sbp = null;
        connChip(true, "\u0628\u062d\u0627\u0648\u0644 \u0623\u062a\u0635\u0644 \u0628\u0627\u0644\u0631\u0648\u0645\u2026");
        if (!K.sbT) K.sbT = setTimeout(function () {
          K.sbT = 0;
          if (K.open && K.code && !K.ch) { try { joinChannel(); } catch (e) {} }
        }, 4000);
        return;
      }
      if (!K.code) return;
      var ch = sb.channel("room:" + K.code, { config: { presence: { key: K.uid || "anon" }, broadcast: { self: false } } });
      K.ch = ch;
      ch.on("broadcast", { event: "img" }, function (m) { if (!m || !m.payload) return; if (m.payload.r) { if (K.img) return; K.imgHide = null; loadImg(); return; } if (m.payload.u) showImg(m.payload.u, m.payload.n || ""); else hideImg(false); });
      ch.on("broadcast", { event: "pd" }, function (m) {
        if (!m || !m.payload) return;
        if (!K.host && !K.follow) return;
        if (m.payload.cl) { pdfClose(m.payload.hard ? "g" : false); return; }
        if (m.payload.up) { if (!(K.pdf && K.pdf.url === "local")) pdfOpenRoom(); return; }
        var P = pdfState();
        if (m.payload.pg) { P.pg = m.payload.pg; pdfRender(); var fcr = $("rms-filecv"); if (fcr && P.doc && P.pw) { var d2 = window.devicePixelRatio || 1, ch2 = fcr.height / d2; V.y = ch2 / 2 - (pdfTop(P.pg) + (P.ph || 842) / 2) * V.z; clampPan(); drawFile(); } }
      });
      ch.on("broadcast", { event: "vw" }, function (m) { if (K.host) return; var p9 = m && m.payload; if (!p9) return; K.lastVw = p9; if (!K.follow) return; vwApply(p9); });
      ch.on("broadcast", { event: "chat" }, function (m) {
        if (!m || !m.payload) return;
        var bp = m.payload, bk = chatKey(bp);
        if (K.chat.some(function (c) { return chatKey(c) === bk; })) return;
        K.chat.push(bp); renderChat();
      });
      mkBind(ch); recBind(ch);
      ch.on("broadcast", { event: "seg" }, function (m) {
        var p = m && m.payload; if (!p || !p.id || !p.pts) return;
        K.live = K.live || {};
        var L = K.live[p.id] || (K.live[p.id] = { id: p.id, tool: p.tool, color: p.color, size: p.size, layer: p.layer || "b", ww: p.ww || (p.bw ? p.bw * DOCW : ((p.size || 4) / 360) * DOCW), points: [] });
        var pts9 = p.ww ? p.pts : p.pts.map(function (q) { return [q[0] * DOCW, q[1] * DOCH]; });
        if (p.i > L.points.length) return;
        L.points = L.points.slice(0, p.i).concat(pts9);
        redraw();
      });
      ch.on("broadcast", { event: "stroke" }, function (m) {
        if (!m || !m.payload) return;
        if (K.live) delete K.live[m.payload.id];
        var st9 = storeFor(m.payload.layer);
        if (!st9.some(function (s) { return s.id === m.payload.id; })) st9.push(conv(m.payload));
        redraw();
        bldHide();
      });
      ch.on("broadcast", { event: "closed" }, function (m) {
        if (K.host) return;
        var pc = m && m.payload;
        if (pc && pc.c && pc.c !== K.code) return;
        try { toast("الروم اتقفل", true); } catch (e) {}
        closeAll(true); showList();
      });
      ch.on("broadcast", { event: "need" }, function (m) {
        if (!K.host || !K.code) return;
        var pc4 = m && m.payload;
        if (pc4 && pc4.c && pc4.c !== K.code) return;
        try { (K.strokes || []).forEach(function (s9) { try { K.ch.send({ type: "broadcast", event: "stroke", payload: s9 }); } catch (e) {} }); } catch (e) {}
      });
      ch.on("broadcast", { event: "hostleft" }, function (m) {
        if (K.host) return;
        var pc2 = m && m.payload;
        if (pc2 && pc2.c && pc2.c !== K.code) return;
        try { hgShow(true); } catch (e) {}
      });
      ch.on("broadcast", { event: "muteall" }, function (m) {
        if (K.host) return;
        if (m && m.payload && m.payload.on === 0) { MUA = false; toast("المضيف فتح المايكات"); return; }
        MUA = true;
        K.micOn = false;
        if (K.stream) K.stream.getAudioTracks().forEach(function (t) { t.enabled = false; });
        paintMic(); track(); toast("المضيف كتم الكل");
      });
      ch.on("broadcast", { event: "chatlock" }, function (m) {
        if (K.host) return;
        var p = m && m.payload; if (!p) return;
        if (p.c && p.c !== K.code) return;
        setRoomChatLock(!!p.on);
      });
      ch.on("broadcast", { event: "pv" }, function (m) {
        if (!m || !m.payload) return;
        if (m.payload.cl) { platPreviewClose(false); return; }
        if (m.payload.u) platPreview("https://drive.google.com/file/d/" + m.payload.u + "/view", m.payload.n || "");
      });
      ch.on("broadcast", { event: "undo" }, function (m) {
        if (!m || !m.payload) return;
        if (m.payload.all) { K.strokes = []; }
        else { K.strokes = K.strokes.filter(function (s) { return s.id !== m.payload.id; }); }
        if (K.fmarks) Object.keys(K.fmarks).forEach(function (k) { K.fmarks[k] = (K.fmarks[k] || []).filter(function (s) { return s.id !== m.payload.id; }); });
        if (K.live) delete K.live[m.payload.id];
        redraw();
      });
      ch.on("broadcast", { event: "sig" }, function (m) { if (m && m.payload && (!m.payload.to || m.payload.to === K.uid)) onSignal(m.payload); });
      ch.on("presence", { event: "sync" }, function () {
        var st = ch.presenceState() || {};
        var seen = {};
        Object.keys(st).forEach(function (k) {
          (st[k] || []).forEach(function (p) {
            var id = p.uid || k;
            seen[id] = { id: id, name: p.name || "", av: p.av || 0, mic: p.mic !== false, ms: (p.ms != null ? Number(p.ms) : (p.mic === false ? 1 : 2)), host: !!p.host, cl: p.cl ? 1 : 0, v: p.v || "", ct: p.ct || "?", rx: p.rx || "none", at: p.at || 0 };
          });
        });
        var _now = Date.now(), _ids = Object.keys(seen);
        if (_ids.length) {
          K.presence = _ids.map(function (k2) { return seen[k2]; });
          K.presT = _now;
        } else if (!(K.presence && K.presence.length && (_now - (K.presT || 0) < 6000))) {
          K.presence = [];
        }
        if (!K.host) { var _hcl = 0, _hseen = 0; _ids.forEach(function (k5) { var p5 = seen[k5]; if (p5 && p5.host) { _hseen = 1; if (p5.cl) _hcl = 1; } }); if (_hseen) setRoomChatLock(!!_hcl); }
        renderPresence(); syncPeers(); peopleRefresh();
        if (K.host) vwTell(true);
      });
      var subbed = 0, armed = 0;
      function clearArm() { if (armed) { clearTimeout(armed); armed = 0; } if (K.chSlow) { clearTimeout(K.chSlow); K.chSlow = 0; } }
      armed = setTimeout(function () {
        armed = 0;
        if (subbed || K.ch !== ch || !K.open) return;
        K.chSilent = (K.chSilent || 0) + 1;
        try { if (K.sb && K.ch) K.sb.removeChannel(K.ch); } catch (e) {}
        K.ch = null;
        try { joinChannel(); } catch (e) {}
      }, 6000);
      K.chSlow = setTimeout(function () {
        K.chSlow = 0;
        if (subbed || K.ch !== ch || !K.open) return;
        connChip(true, "\u0628\u062d\u0627\u0648\u0644 \u0623\u062a\u0635\u0644 \u0628\u0627\u0644\u0631\u0648\u0645\u2026");
      }, 10000);
      return ch.subscribe(function (status) {
        if (status === "SUBSCRIBED") { subbed = 1; clearArm(); connChip(false); chUp(); }
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") { clearArm(); chDown(); }
      });
    }).catch(function () { return null; });
  }
  function track() {
    if (K.ch && K.ch.track) K.ch.track({ uid: K.uid, name: K.me, av: K.av, mic: micState() === 2, ms: micState(), host: K.host, cl: HC ? 1 : 0, v: VER, at: Date.now(), ct: connType(), rx: K.rx || "none" });
  }

  /* ---------- voice ---------- */
  function egAudioSdp(pc) {
    try {
      var d = pc.localDescription; if (!d || !d.sdp) return;
      var sdp = d.sdp;
      var m = sdp.match(/a=rtpmap:(\d+) opus\/48000\/2/);
      if (m) {
        var pt = m[1];
        var _n = (K.presence || []).length;
        var _br = _n > 30 ? 16000 : 24000;
        var prm = "stereo=0;sprop-stereo=0;useinbandfec=1;usedtx=1;maxaveragebitrate=" + _br;
        var re = new RegExp("a=fmtp:" + pt + "[^\\r\\n]*");
        if (re.test(sdp)) sdp = sdp.replace(re, "a=fmtp:" + pt + " " + prm);
        else sdp = sdp.replace(new RegExp("(a=rtpmap:" + pt + " opus/48000/2[^\\r\\n]*)"), "$1\r\na=fmtp:" + pt + " " + prm);
      }
      if (sdp.indexOf("b=AS:") < 0) sdp = sdp.replace(/(m=audio [^\r\n]*\r\n)/, "$1b=AS:" + ((K.presence || []).length > 30 ? 20 : 24) + "\r\n");
      if (sdp === d.sdp) return;
      return pc.setLocalDescription({ type: d.type, sdp: sdp });
    } catch (e) {}
  }

  function startVoice() {
    /* student = receive only: never touch the microphone */
    if (!K.host) { K.ro = true; K.micOn = false; K.micAvail = false; K.stDone = true; K.stream = null; K.streamP = null; paintMic(); track(); paintRo(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { K.micOn = false; K.stDone = true; paintMic(); return; }
    K.streamP = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, sampleRate: 48000, channelCount: 1, googEchoCancellation: true, googAutoGainControl: true, googNoiseSuppression: true, googDucking: false, googHighpassFilter: true }, video: false })
      .then(function (st) { K.stream = st; K.micAvail = true; K.stDone = true; K.micOn = !MUA || K.host; if (!K.micOn) st.getAudioTracks().forEach(function (t) { t.enabled = false; }); paintMic(); track(); syncPeers(); return st; })
      .catch(function (err) { K.stream = null; K.micAvail = false; K.stDone = true; K.micOn = false; paintMic(); track();
        var nm = String((err && (err.name || err.code)) || "");
        var msg = /NotAllowed|Permission|Security/i.test(nm)
          ? "المتصفح رافض المايك — دوس على أيقونة القفل جنب عنوان الموقع ← المايك ← سماح، وبعدها اضغط زرار المايك تاني"
          : /NotFound|Devices/i.test(nm)
            ? "مفيش مايك متاح على الجهاز — وصّل مايك أو سماعة واضغط المايك تاني"
            : /NotReadable|Track/i.test(nm)
              ? "المايك مشغول بتطبيق تاني — اقفله واضغط المايك تاني"
              : "مش قادر أوصل للمايك — اسمح للمتصفح بالمايك من أيقونة القفل جنب العنوان واضغط المايك تاني (تقدر تسمع بس)";
        toastAct(msg, "\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a", function () { startVoice(); }); return null; });
    setTimeout(function () { K.stDone = true; syncPeers(); }, 6000);
  }
  function applyRole() {
    var r = $("rms-root"); if (!r) return;
    r.classList.toggle("rms-ishost", !!K.host);
    r.classList.toggle("rms-guest", !K.host);
    if (!K.host) { r.classList.remove("rms-nopanel"); if (K.tool !== "hand") K.tool = "hand"; }
    try { drawStrip(); } catch (e) {}
  }
  function roAudState() {
    var playing = 0, waiting = 0;
    try {
      (K.presence || []).forEach(function (p) {
        if (!p || !p.id || p.id === K.uid) return;
        var a = $("rms-aud-" + p.id); if (!a) return;
        var has = 0; try { has = a.srcObject && a.srcObject.getAudioTracks ? a.srcObject.getAudioTracks().length : 0; } catch (e) {}
        if (!has) return;
        if (!a.paused && a.readyState >= 2) playing = 1; else waiting = 1;
      });
    } catch (e) {}
    return { playing: playing, waiting: waiting };
  }
  function paintRo() {
    var el = $("rms-rostat"); if (!el) return;
    var st = "wait", rx = 0, ok = 0, re = 0;
    try {
      Object.keys(K.pcs || {}).forEach(function (id) {
        var pc = K.pcs[id]; if (!pc) return;
        var cs = pc.connectionState;
        if (cs === "connected") ok = 1;
        else if (cs === "disconnected" || cs === "failed") re = 1;
      });
    } catch (e) {}
    var au = roAudState();
    if (au.playing) { st = "ok"; rx = 1; }
    else if (ok) st = "ok";
    else if (re) st = "re";
    var txt = st === "ok" ? (rx ? "متصل · بيستقبل صوت" : "متصل · مستني الصوت") : st === "re" ? "إعادة اتصال…" : "جاري الاتصال…";
    var sp = el.querySelector("span"); if (sp && sp.textContent !== txt) sp.textContent = txt;
    var cls = "rms-rostat " + (st === "ok" ? (rx ? "on" : "idle") : st);
    if (el.className !== cls) el.className = cls;
  }
  function paintMic() {
    var b = $("rms-mic"); if (!b) return;
    b.classList.toggle("off", !K.micOn);
    b.classList.toggle("on", !!K.micOn);
    b.innerHTML = ic(K.micOn ? "mic" : "micoff", 17);
  }
  function toggleMic() {
    if (K.ro) return;
    if (!K.host && MUA && !K.micOn) { toast("المضيف كاتم الكل", true); return; }
    if (K.micOn) {
      K.micOn = false;
      if (K.stream) K.stream.getAudioTracks().forEach(function (t) { t.enabled = false; });
      paintMic(); track(); return;
    }
    if (K.stream && K.stream.getAudioTracks && K.stream.getAudioTracks().length) {
      K.micOn = true;
      K.stream.getAudioTracks().forEach(function (t) { t.enabled = true; });
      paintMic(); track(); return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast("المتصفح ده مش بيدعم المايك", true); paintMic(); return; }
    toast("\u0628\u0641\u062a\u062d \u0627\u0644\u0645\u0627\u064a\u0643\u2026", false);
    var micDone = 0;
    var micWatch = setTimeout(function () {
      if (micDone) return;
      micDone = 1;
      K.micOn = false; K.micAvail = false; K.stDone = true; K.streamP = null; paintMic(); track();
      toastAct("\u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0645\u0633\u062a\u0646\u064a \u0625\u0630\u0646 \u0627\u0644\u0645\u0627\u064a\u0643 \u2014 \u0644\u0648 \u0645\u0641\u064a\u0634 \u0646\u0627\u0641\u0630\u0629 \u0638\u0627\u0647\u0631\u0629\u060c \u062f\u0648\u0633 \u0639\u0644\u0649 \u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u0642\u0641\u0644 \u062c\u0646\u0628 \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0633\u0645\u062d \u0628\u0627\u0644\u0645\u0627\u064a\u0643", "\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a", function () { K.streamP = null; toggleMic(); });
    }, 9000);
    K.streamP = navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      micDone = 1; clearTimeout(micWatch);
      K.stream = st; K.micAvail = true; K.stDone = true; K.micOn = true; paintMic(); track(); syncPeers();
      if (AVX) avRebuildAll();
    }).catch(function (err) {
      micDone = 1; clearTimeout(micWatch);
      K.stream = null; K.streamP = null; K.micOn = false; K.micAvail = false; K.stDone = true; paintMic(); track();
      var nm = String((err && (err.name || err.code)) || "");
      var msg = /NotAllowed|Permission|Security/i.test(nm)
        ? "\u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0631\u0627\u0641\u0636 \u0625\u0630\u0646 \u0627\u0644\u0645\u0627\u064a\u0643 \u2014 \u0627\u0641\u062a\u062d \u0625\u0639\u062f\u0627\u062f\u0627\u062a \u0627\u0644\u0645\u0648\u0642\u0639 (\u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u0642\u0641\u0644 \u062c\u0646\u0628 \u0627\u0644\u0639\u0646\u0648\u0627\u0646) \u0648\u0627\u0633\u0645\u062d \u0628\u0627\u0644\u0645\u0627\u064a\u0643"
        : /NotFound|Devices/i.test(nm)
          ? "\u0645\u0641\u064a\u0634 \u0645\u0627\u064a\u0643 \u0645\u062a\u0627\u062d \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u2014 \u0648\u0635\u0651\u0644 \u0645\u0627\u064a\u0643 \u0623\u0648 \u0633\u0645\u0627\u0639\u0629 \u0648\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a"
          : /NotReadable|Track/i.test(nm)
            ? "\u0627\u0644\u0645\u0627\u064a\u0643 \u0645\u0634\u063a\u0648\u0644 \u0628\u062a\u0637\u0628\u064a\u0642 \u062a\u0627\u0646\u064a \u2014 \u0627\u0642\u0641\u0644\u0647 \u0648\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a"
            : "\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u0634\u063a\u0651\u0644 \u0627\u0644\u0645\u0627\u064a\u0643 \u2014 \u0627\u0633\u0645\u062d \u0644\u0644\u0645\u062a\u0635\u0641\u062d \u0628\u0627\u0644\u0645\u0627\u064a\u0643 \u0648\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a";
      toastAct(msg, "\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a", function () { toggleMic(); });
    });
  }
  function audEl(remote) {
    var a = $("rms-aud-" + remote);
    if (!a) { a = document.createElement("audio"); a.id = "rms-aud-" + remote; a.autoplay = true; a.setAttribute("playsinline", ""); a.playsInline = true; a.muted = false; a.volume = 1; a.style.display = "none"; document.body.appendChild(a); }
    return a;
  }
  var ACU = null;
  function audioUnlock() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { if (!ACU) { try { ACU = new AC(); } catch (e) { ACU = null; } } if (ACU && ACU.state === "suspended") { try { var pr = ACU.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} } }
    } catch (e) {}
    try {
      if (!window.__rmsSilent) {
        var s0 = document.createElement("audio");
        s0.id = "rms-silent"; s0.setAttribute("playsinline", ""); s0.playsInline = true;
        s0.muted = true; s0.loop = true;
        s0.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
        s0.style.display = "none";
        (document.body || document.documentElement).appendChild(s0);
        window.__rmsSilent = s0;
      }
      var p0 = window.__rmsSilent.play(); if (p0 && p0.catch) p0.catch(function () {});
    } catch (e) {}
    try { audResumeAll(); } catch (e) {}
  }
  function audPlay(a) { if (!a) return; try { var p = a.play(); if (p && p.catch) p.catch(function (e) { if (AVX) { try { (window.__avErr = window.__avErr || []).push({ play: String((e && e.name) || e) }); } catch (_) {} avPlayBtn(true); } }); } catch (e) {} }
  function avPlayBtn(show) {
    var b = $("rms-playbtn");
    if (!show) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
    if (b) return;
    b = document.createElement("button");
    b.id = "rms-playbtn";
    b.textContent = "\u062f\u0648\u0633 \u0644\u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0635\u0648\u062a";
    b.style.cssText = "position:absolute;top:88px;left:50%;transform:translateX(-50%);z-index:42;background:#f3d98b;color:#14161c;border:0;border-radius:99px;padding:8px 16px;font-size:13px;font-weight:700";
    b.onclick = function () { audResumeAll(); setTimeout(function () { var any = false; (K.presence || []).forEach(function (p) { var a = p && $("rms-aud-" + p.id); if (a && a.srcObject && a.paused) any = true; }); avPlayBtn(any); }, 700); };
    ($("rms-app") || document.body).appendChild(b);
  }
  function audAttach(remote, st) {
    if (!remote || !st) return;
    var a = audEl(remote);
    try { if (a.srcObject !== st) a.srcObject = st; } catch (e) { a.srcObject = st; }
    a.muted = false;
    audPlay(a);
    clearTimeout(a.__t1); clearTimeout(a.__t2);
    a.__t1 = setTimeout(function () { audPlay(a); }, 400);
    a.__t2 = setTimeout(function () { audPlay(a); }, 1600);
  }
  function audResumeAll() {
    (K.presence || []).forEach(function (p) { if (p && p.id && p.id !== K.uid) { var a = $("rms-aud-" + p.id); if (a && a.paused) audPlay(a); } });
  }
  function audWatch() {
    if (K.audIv) return;
    document.addEventListener("pointerdown", function () { try { audioUnlock(); } catch (e) {} audResumeAll(); }, true);
    document.addEventListener("touchend", function () { try { audioUnlock(); } catch (e) {} audResumeAll(); }, true);
    document.addEventListener("keydown", function () { try { audioUnlock(); } catch (e) {} audResumeAll(); }, true);
    K.audIv = setInterval(function () {
      if (!$("rms-app")) { clearInterval(K.audIv); K.audIv = null; return; }
      if (!K.code) return;
      try {
        K.rt = K.rt || {}; K.rtT = K.rtT || {};
        var nowT = Date.now();
        (K.presence || []).forEach(function (p) {
          if (!p || !p.id || p.id === K.uid) return;
          if (AVX) {
            if (!K.iceReady) return;
            var pc2 = K.pcs[p.id], bad = false;
            if (!pc2) bad = true;
            else {
              var st2 = pc2.connectionState;
              if (st2 === "failed" || st2 === "closed") bad = true;
              else if (st2 === "disconnected") { if (!pc2.__discT) pc2.__discT = nowT; bad = (nowT - pc2.__discT) > 12000; }
              else if ((st2 === "new" || st2 === "connecting") && nowT - (pc2.__t0 || 0) > 15000) bad = true;
              else if (st2 === "connected") pc2.__discT = 0;
            }
            if (!bad) return;
            var n2 = K.rt[p.id] || 0, gap2 = Math.min(4000 * Math.pow(2, n2), 60000);
            if (K.rtT[p.id] && nowT - K.rtT[p.id] < gap2) return;
            K.rtT[p.id] = nowT; K.rt[p.id] = n2 + 1;
            avDead(p.id, pc2);
            return;
          }
          if (K.pcs[p.id] || !wantPeer(p.id)) return;
          if (!K.host && !(K.uid < p.id)) return;
          if (!K.stDone && K.streamP) return;
          var n = K.rt[p.id] || 0, gap = Math.min(4000 * Math.pow(2, n), 60000);
          if (!K.rtT[p.id] || nowT - K.rtT[p.id] >= gap) { K.rtT[p.id] = nowT; K.rt[p.id] = n + 1; peer(p.id, true); }
        });
      } catch (e) {}
      (K.presence || []).forEach(function (p) {
        if (!p || !p.id || p.id === K.uid) return;
        var a = $("rms-aud-" + p.id), pc = K.pcs[p.id], live = null;
        if (pc) { try { pc.getReceivers().forEach(function (r) { if (r.track && r.track.kind === "audio" && r.track.readyState === "live") live = r.track; }); } catch (e) {} }
        if (!a) { if (live) audAttach(p.id, new MediaStream([live])); return; }
        if (a.paused) audPlay(a);
        var has = 0; try { has = a.srcObject && a.srcObject.getAudioTracks ? a.srcObject.getAudioTracks().length : 0; } catch (e) { has = 0; }
        if (!has && live) audAttach(p.id, new MediaStream([live]));
      });
      if (!K.host && K.code) {
        var _hE = null;
        (K.presence || []).forEach(function (x) { if (x && x.host) _hE = x; });
        var _srvH = 0;
        try { var _sv = K.srv || {}; for (var _sk in _sv) { if (_sv[_sk] && _sv[_sk].host) { _srvH = 1; break; } } } catch (e) {}
        if (_hE || _srvH) {
          HGl = Date.now();
          if (_hE && _hE.at !== HGlAt) HGlAt = _hE.at;
          if (HG) hgHide();
        } else {
          if (!HGl) HGl = Date.now();
          var _gap = Date.now() - HGl;
          if (_gap > 25000 && (!HG || HGs)) hgShow(true);
          if (HG && HGs && _gap > 40000) { hgShow(false); try { toast("صاحب الروم خرج", true); } catch (e) {} }
          if (HG && !HGs && _gap > 45000 && (K.presence || []).length <= 1) {
            try { toast("الروم اتقفل — صاحب الروم خرج", true); } catch (e) {}
            hgHide(); HGl = 0; HGlAt = 0; try { rmsForget(K.code); } catch (e) {} closeAll(true); showList(); return;
          }
        }
      }
      try { paintRo(); } catch (e) {}
      if (AVX && !K.host) {
        var hid4 = hostUid(), pc4 = hid4 ? K.pcs[hid4] : null;
        var dead4 = !pc4 || pc4.connectionState === "failed" || pc4.connectionState === "closed" || pc4.connectionState === "disconnected";
        var _nom4 = micState() === 0;
        var _gr4 = !K.ent || (Date.now() - K.ent < 12000);
        var _k4 = _nom4 ? (dead4 && !_gr4 ? "nom" : "") : (dead4 ? (_gr4 ? "" : "conn") : (K.rx === "no" ? "silent" : ""));
        avChip(HG ? "" : _k4);
        var paused4 = false;
        (K.presence || []).forEach(function (p5) { var a5 = p5 && $("rms-aud-" + p5.id); if (a5 && a5.srcObject && a5.paused) paused4 = true; });
        avPlayBtn(paused4);
      }
    }, 4000);
  }
  function hostIdOf() {
    var hid = "";
    (K.presence || []).forEach(function (p) { if (p && p.id && (p.h || p.host)) hid = p.id; });
    return hid;
  }
  function wantPeer(id) {
    if (!id || id === K.uid) return false;
    if (K.host) return true;
    var _hid = hostIdOf();
    if (!_hid) return true;
    return id === _hid;
  }
  function syncPeers() {
    if (AVX && !K.iceReady) return;
    (K.presence || []).forEach(function (p) {
      if (!p || !p.id || p.id === K.uid || K.pcs[p.id]) return;
      if (!wantPeer(p.id)) return;
      if (!K.stDone && K.streamP) return;
      if (!K.host && !(K.uid < p.id)) return;
      peer(p.id, true);
    });
  }
  function iceRestart(remote, force) {
    try {
      var pc = K.pcs[remote];
      if (!pc || !AVX || !K.open) return;
      var now = Date.now();
      if (!force && pc.__irT && now - pc.__irT < 15000) return;
      pc.__irT = now;
      if (K.uid < remote) {
        pc.createOffer({ iceRestart: true }).then(function (o) { return pc.setLocalDescription(o); })
          .then(function () { sig(remote, "offer", { sdp: pc.localDescription }); }).catch(function () {});
      } else {
        sig(remote, "rrq", {});
      }
    } catch (e) {}
  }
  function netKick() {
    try {
      if (!AVX || !K.open) return;
      Object.keys(K.pcs || {}).forEach(function (id) { try { iceRestart(id); } catch (e) {} });
    } catch (e) {}
  }
  function netWatch() {
    try {
      window.addEventListener("online", function () { netKick(); });
      var cn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (cn && cn.addEventListener) {
        var lastT = String(cn.type || "");
        cn.addEventListener("change", function () {
          var t = String(cn.type || "");
          if (t !== lastT) { lastT = t; netKick(); }
        });
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) { K.hidAt = Date.now(); return; }
        if (K.hidAt && Date.now() - K.hidAt > 20000) netKick();
        K.hidAt = 0;
      });
    } catch (e) {}
  }
  netWatch();
  setInterval(function () { try { paintRo(); } catch (_) {} }, 1500);
  function peer(remote, initiator) {
    if (K.pcs[remote]) return K.pcs[remote];
    var pc = new RTCPeerConnection({ iceServers: ICE });
    K.pcs[remote] = pc;
    pc.__t0 = Date.now();
    if (AVX) {
      avTracks(pc);
      if (!K.stream && initiator) { try { pc.addTransceiver("audio", { direction: "recvonly" }); } catch (_) {} }
    }
    else if (K.stream) K.stream.getTracks().forEach(function (t) { pc.addTrack(t, K.stream); });
    else if (initiator) { try { pc.addTransceiver("audio", { direction: "recvonly" }); } catch (_) {} }
    pc.onicecandidate = function (e) { if (e.candidate) sig(remote, "ice", { candidate: e.candidate }); };
    if (AVX) pc.onicecandidateerror = function (e) { try { (window.__avErr = window.__avErr || []).push({ u: e.url || "", c: e.errorCode || 0, t: e.errorText || "" }); } catch (_) {} };
    pc.ontrack = function (e) {
      try { if (e.track) e.track.onunmute = function () { audAttach(remote, (e.streams && e.streams[0]) || new MediaStream([e.track])); }; } catch (_) {}
      try { if (e.track) e.track.onended = function () { var a9 = $("rms-aud-" + remote); if (a9) { try { a9.srcObject = null; } catch (_) {} } }; } catch (_) {}
      audAttach(remote, (e.streams && e.streams[0]) || (e.track ? new MediaStream([e.track]) : null));
    };
    pc.onconnectionstatechange = function () {
      try { paintRo(); } catch (_) {}
      if (pc.connectionState === "connected") { pc.__discT = 0; K.rt = K.rt || {}; K.rtT = K.rtT || {}; K.rt[remote] = 0; K.rtT[remote] = 0; }
      if (pc.connectionState === "disconnected") {
        if (AVX) { try { pc.restartIce(); } catch (_) {} }
        clearTimeout(pc.__dgT);
        pc.__dgT = setTimeout(function () {
          if (K.pcs[remote] !== pc) return;
          if (pc.connectionState !== "disconnected" && pc.connectionState !== "failed") return;
          if (AVX) { if (!pc.__discT || Date.now() - pc.__discT > 12000) avDead(remote, pc); return; }
          try { pc.close(); } catch (_) {}
          delete K.pcs[remote];
          try { var a7 = $("rms-aud-" + remote); if (a7) a7.srcObject = null; } catch (_) {}
        }, 8000);
      }
      if (pc.connectionState === "failed" || pc.connectionState === "closed") {
        clearTimeout(pc.__dgT);
        if (AVX) {
          if (pc.connectionState === "failed" && (!pc.__irT || Date.now() - pc.__irT > 20000)) {
            iceRestart(remote);
            setTimeout(function () {
              if (K.pcs[remote] !== pc) return;
              if (pc.connectionState === "failed" || pc.connectionState === "disconnected") avDead(remote, pc);
            }, 7000);
            return;
          }
          avDead(remote, pc); return;
        }
        try { pc.close(); } catch (_) {}
        delete K.pcs[remote];
        try { var a8 = $("rms-aud-" + remote); if (a8) a8.srcObject = null; } catch (_) {}
      }
    };
    if (initiator) {
      pc.createOffer().then(function (o) { return pc.setLocalDescription(o); })
        .then(function () { return egAudioSdp(pc); })
        .then(function () { sig(remote, "offer", { sdp: pc.localDescription }); }).catch(function () {});
    }
    return pc;
  }
  /* ---------- AV experiment (?av=1) ---------- */
  function avTracks(pc) {
    if (!pc || !K.stream || !K.stream.getAudioTracks) return;
    var tr = K.stream.getAudioTracks();
    if (!tr.length) return;
    var have = {};
    try { (pc.getSenders() || []).forEach(function (s) { if (s && s.track) have[s.track.id] = 1; }); } catch (_) {}
    tr.forEach(function (t) {
      if (have[t.id]) return;
      var put = false;
      try {
        (pc.getTransceivers() || []).forEach(function (x) {
          if (put || !x || !x.receiver || !x.receiver.track || x.receiver.track.kind !== "audio") return;
          if (x.sender && x.sender.track) return;
          try { x.direction = "sendrecv"; x.sender.replaceTrack(t); put = true; } catch (_) {}
        });
      } catch (_) {}
      if (!put) { try { pc.addTrack(t, K.stream); } catch (_) {} }
    });
  }
  function avKill(remote) {
    var pc = K.pcs[remote];
    if (pc) { try { pc.__closing = 1; pc.close(); } catch (_) {} }
    delete K.pcs[remote];
    try { var a = $("rms-aud-" + remote); if (a) a.srcObject = null; } catch (_) {}
  }
  function avDead(remote, pc) {
    if (pc && K.pcs[remote] !== pc) return;
    if (pc && pc.__closing) return;
    avKill(remote);
    if (K.uid < remote) { setTimeout(function () { if (AVX && K.open && !K.pcs[remote]) { try { peer(remote, true); } catch (_) {} } }, 400); }
    else { try { sig(remote, "rb", {}); } catch (_) {} }
  }
  function avRebuildAll() {
    Object.keys(K.pcs || {}).forEach(function (id) { try { sig(id, "rb", {}); } catch (_) {} });
    Object.keys(K.pcs || {}).forEach(function (id) { avKill(id); });
    setTimeout(function () {
      if (!AVX || !K.open) return;
      (K.presence || []).forEach(function (p) {
        if (!p || !p.id || p.id === K.uid || K.pcs[p.id]) return;
        if (!wantPeer(p.id)) return;
        if (K.host || K.uid < p.id) { try { peer(p.id, true); } catch (_) {} }
      });
    }, 900);
  }
  function avChip(kind) {
    var el = $("rms-avw");
    if (!kind) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (!el) {
      el = document.createElement("div");
      el.id = "rms-avw";
      el.style.cssText = "position:absolute;top:88px;left:50%;transform:translateX(-50%);z-index:41;background:rgba(20,22,28,.92);color:#f3d98b;border:1px solid rgba(243,217,139,.35);border-radius:99px;padding:6px 14px;font-size:12px;pointer-events:none";
      ($("rms-app") || document.body).appendChild(el);
    }
    var tx = kind === "conn" ? "\u0627\u0644\u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u0635\u0648\u062a \u0627\u062a\u0642\u0637\u0639 \u2014 \u0628\u062c\u062f\u062f\u2026" : (kind === "nom" ? "\u0645\u0646 \u063a\u064a\u0631 \u0635\u0648\u062a \u2014 \u0627\u0644\u0631\u0648\u0645 \u0634\u063a\u0627\u0644 \u0639\u0627\u062f\u064a" : "\u0627\u0644\u0635\u0648\u062a \u0645\u0634 \u0648\u0627\u0635\u0644 \u2014 \u062c\u0631\u0628 \u062a\u062d\u062f\u064a\u062b \u0627\u0644\u0635\u0641\u062d\u0629");
    if (el.textContent !== tx) el.textContent = tx;
  }
  function avDiag() {
    var out = { uid: K.uid, host: !!K.host, mic: !!K.micOn, stream: !!K.stream, iceReady: !!K.iceReady, iceN: (ICE || []).length, iceLog: window.__iceLog || [], pcs: [] };
    Object.keys(K.pcs || {}).forEach(function (id) {
      var pc = K.pcs[id], o = { id: id, cs: pc.connectionState, ice: pc.iceConnectionState, sig: pc.signalingState, senders: 0, receivers: 0 };
      try { o.senders = (pc.getSenders() || []).filter(function (s) { return s.track; }).length; } catch (_) {}
      try { o.receivers = (pc.getReceivers() || []).filter(function (r) { return r.track; }).length; } catch (_) {}
      out.pcs.push(o);
    });
    return out;
  }
  function avDeep() {
    var jobs = Object.keys(K.pcs || {}).map(function (id) {
      var pc = K.pcs[id];
      return pc.getStats().then(function (rep) {
        var o = { id: id, cs: pc.connectionState, ice: pc.iceConnectionState, out: null, inb: null, pair: null };
        var rows = []; rep.forEach(function (r) { rows.push(r); });
        var cands = {};
        rows.forEach(function (r) { if (r.type === "local-candidate" || r.type === "remote-candidate") cands[r.id] = { t: r.candidateType || "", p: r.protocol || "" }; });
        rows.forEach(function (r) {
          if (r.type === "outbound-rtp" && (r.kind === "audio" || r.mediaType === "audio")) o.out = { bytes: r.bytesSent, pkts: r.packetsSent };
          if (r.type === "inbound-rtp" && (r.kind === "audio" || r.mediaType === "audio")) o.inb = { bytes: r.bytesReceived, pkts: r.packetsReceived, lvl: r.audioLevel, energy: r.totalAudioEnergy };
          if (r.type === "candidate-pair" && (r.selected || r.nominated || r.state === "succeeded")) o.pair = { state: r.state, rtt: r.currentRoundTripTime, l: cands[r.localCandidateId] || null, r: cands[r.remoteCandidateId] || null };
        });
        return o;
      }).catch(function () { return { id: id, err: 1 }; });
    });
    return Promise.all(jobs);
  }
  try { window.__avDiag = avDiag; window.__avDeep = avDeep; } catch (e) {}
  function sig(to, kind, extra) {
    if (!K.ch) return;
    var p = { to: to, from: K.uid, kind: kind };
    for (var k in extra) if (extra.hasOwnProperty(k)) p[k] = extra[k];
    K.ch.send({ type: "broadcast", event: "sig", payload: p });
  }
  function streamReady() {
    if (K.stream) return Promise.resolve();
    if (!K.streamP) return Promise.resolve();
    return Promise.race([K.streamP, new Promise(function (r) { setTimeout(r, 2500); })]);
  }
  function onSignal(p) {
    var from = p.from, pc = K.pcs[from];
    if (p.kind === "rb") {
      if (!AVX) return;
      avKill(from);
      if (wantPeer(from) && (K.host || K.uid < from)) setTimeout(function () { if (AVX && K.open && !K.pcs[from]) { try { peer(from, true); } catch (_) {} } }, 500);
      return;
    }
    if (p.kind === "offer") {
      streamReady().then(function () {
        var q = K.pcs[from];
        if (!q) q = peer(from, false);
        return q.setRemoteDescription(new RTCSessionDescription(p.sdp)).then(function () {
          (K.ice[from] || []).forEach(function (c) { q.addIceCandidate(new RTCIceCandidate(c)).catch(function () {}); });
          K.ice[from] = [];
          return q.createAnswer();
        }).then(function (a) { return q.setLocalDescription(a); })
          .then(function () { return egAudioSdp(q); })
          .then(function () { sig(from, "answer", { sdp: q.localDescription }); });
      }).catch(function () {});
    } else if (p.kind === "answer" && pc) {
      pc.setRemoteDescription(new RTCSessionDescription(p.sdp)).then(function () {
        (K.ice[from] || []).forEach(function (c) { pc.addIceCandidate(new RTCIceCandidate(c)).catch(function () {}); });
        K.ice[from] = [];
      }).catch(function () {});
    } else if (p.kind === "ice" && p.candidate) {
      if (pc && pc.remoteDescription) pc.addIceCandidate(new RTCIceCandidate(p.candidate)).catch(function () {});
      else { K.ice[from] = K.ice[from] || []; K.ice[from].push(p.candidate); }
    } else if (p.kind === "rrq") {
      if (pc && K.uid < from) { try { pc.__irT = 0; iceRestart(from, true); } catch (e) {} }
    }
  }

  /* ---------- marks layer: page space (PDF) and image space; points are integers 0..10000 of the page/image ---------- */
  var MK = { s: {}, live: {}, pen: { pdf: false, img: false }, cur: null, loaded: {}, key: { pdf: "", img: "" }, mine: [], iz: { z: 1, x: 0, y: 0 } };
  function mkHash(s) { var h = 5381; for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  function mkKeyPdf() { var P = pdfState(); return { f: "p" + mkHash(String(K.code || "") + "|" + (P.n || "") + "|" + (P.pages || 0)), p: P.pg || 1 }; }
  function mkKeyImg() { return { f: "i" + mkHash(String(K.code || "")), p: 1 }; }
  function mkK(o) { return o.f + "|" + o.p; }
  function mkList(k) { return MK.s[k] || (MK.s[k] = []); }
  function mkSize(cv, w, h) { var d = Math.min(2, window.devicePixelRatio || 1); cv.__d = d; cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d)); cv.style.width = w + "px"; cv.style.height = h + "px"; }
  function mkDraw(cv, k) {
    if (!cv || !k) return;
    var d = cv.__d || 1, W = cv.width / d, H = cv.height / d, c = cv.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(d, 0, 0, d, 0, 0);
    c.lineCap = "round"; c.lineJoin = "round";
    var arr = mkList(k).slice();
    Object.keys(MK.live).forEach(function (i) { if (MK.live[i].k === k) arr.push(MK.live[i]); });
    arr.forEach(function (s) {
      var p = s.p || []; if (!p.length) return;
      c.strokeStyle = s.c; c.fillStyle = s.c; c.lineWidth = Math.max(1.2, (s.w || 0.0035) * W);
      if (p.length === 1) { c.beginPath(); c.arc(p[0][0] / 10000 * W, p[0][1] / 10000 * H, c.lineWidth / 2, 0, 6.2832); c.fill(); return; }
      c.beginPath();
      for (var i = 0; i < p.length; i++) { var x = p[i][0] / 10000 * W, y = p[i][1] / 10000 * H; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    });
  }
  function mkDrawAll() { mkDraw($("rms-pdfmk"), MK.key.pdf); mkDraw($("rms-imgmk"), MK.key.img); }
  function mkLoad(kk) {
    var k = mkK(kk); if (MK.loaded[k] || !K.code || !token()) return; MK.loaded[k] = 1;
    api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: kk.f, p: kk.p, op: "g" }).then(function (j) {
      if (!j || !j.ok) { MK.loaded[k] = 0; return; }
      var have = {}; mkList(k).forEach(function (s) { have[s.id] = 1; });
      (j.s || []).forEach(function (s) { if (!have[s.id]) mkList(k).push({ id: s.id, c: s.c, w: s.w, t: "p", p: s.p }); });
      mkDrawAll();
    }).catch(function () { MK.loaded[k] = 0; });
  }
  function mkPdfSync() {
    var cv = $("rms-pdfcv"), o = $("rms-pdfmk"); if (!cv || !o) return;
    var w = parseFloat(cv.style.width) || cv.clientWidth, h = parseFloat(cv.style.height) || cv.clientHeight;
    mkSize(o, w, h);
    var kk = mkKeyPdf(); MK.key.pdf = mkK(kk); mkDraw(o, MK.key.pdf); mkLoad(kk);
  }
  function mkImgApply() { var st = $("rms-imgstage"); if (st) st.style.transform = "translate(" + MK.iz.x + "px," + MK.iz.y + "px) scale(" + MK.iz.z + ")"; }
  function mkImgSync() {
    var im = $("rms-imgel"), o = $("rms-imgmk"); if (!im || !o) return;
    var w = im.offsetWidth, h = im.offsetHeight; if (!w || !h) return;
    mkSize(o, w, h);
    var kk = mkKeyImg(); MK.key.img = mkK(kk); mkDraw(o, MK.key.img); mkLoad(kk);
  }
  function mkImgOpen() {
    var im = $("rms-imgel"); if (!im) return;
    MK.iz = { z: 1, x: 0, y: 0 }; mkImgApply();
    if (im.complete && im.naturalWidth) mkImgSync(); else im.addEventListener("load", mkImgSync, { once: true });
  }
  function mkClearImg() {
    var kk = mkKeyImg(), k = mkK(kk); MK.s[k] = []; MK.loaded[k] = 1; mkDrawAll();
    if (K.code && token()) api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: kk.f, p: kk.p, op: "c" });
    if (K.ch) K.ch.send({ type: "broadcast", event: "mclr", payload: { k: k } });
  }
  function mkFlush(force) {
    var s = MK.cur; if (!s || !K.ch) return;
    var now = Date.now(); if (!force && now - (s.t0 || 0) < 35) return;
    var n = s.p.length; if (n <= s.sent) return;
    s.t0 = now; var from = Math.max(0, s.sent - 1);
    K.ch.send({ type: "broadcast", event: "mseg", payload: { k: s.k, id: s.id, c: s.c, w: s.w, i: from, pts: s.p.slice(from) } });
    s.sent = n;
  }
  function mkEnd(keep) {
    var s = MK.cur; if (!s) return; mkFlush(true);
    MK.cur = null; delete MK.live[s.id];
    var o = { id: s.id, c: s.c, w: s.w, t: "p", p: s.p };
    mkList(s.k).push(o); MK.mine.push({ id: s.id, k: s.k, kk: s.kk });
    if (s.p.length > 1 && K.code && token()) api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: s.kk.f, p: s.kk.p, op: "a", s: o });
    if (K.ch) K.ch.send({ type: "broadcast", event: "mstroke", payload: { k: s.k, s: o } });
    mkDrawAll();
  }
  function mkNew(kk, which, pid, pt) {
    var s = { id: "M" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), k: mkK(kk), kk: kk, c: K.color || "#b91c1c", w: 0.0035, t: "p", p: [pt], sent: 0, t0: 0, pid: pid, which: which };
    MK.cur = s; MK.live[s.id] = s; return s;
  }
  function mkBindDraw(cv, which) {
    function pt(e) {
      var r = cv.getBoundingClientRect();
      return [Math.max(0, Math.min(10000, Math.round((e.clientX - r.left) / r.width * 10000))), Math.max(0, Math.min(10000, Math.round((e.clientY - r.top) / r.height * 10000)))];
    }
    cv.addEventListener("pointerdown", function (e) {
      if (!K.host) return;
      if (!MK.pen[which] || MK.cur) return;
      e.preventDefault(); e.stopPropagation(); try { cv.setPointerCapture(e.pointerId); } catch (z) {}
      mkNew(which === "pdf" ? mkKeyPdf() : mkKeyImg(), which, e.pointerId, pt(e)); mkDrawAll();
    });
    cv.addEventListener("pointermove", function (e) {
      var s = MK.cur; if (!s || s.pid !== e.pointerId) return;
      e.preventDefault(); var q = pt(e), l = s.p[s.p.length - 1];
      if (Math.abs(q[0] - l[0]) + Math.abs(q[1] - l[1]) < 3) return;
      s.p.push(q); mkDraw(cv, s.k); mkFlush(false);
      if (s.p.length >= 380) { var kk = s.kk, pid = s.pid; mkEnd(); mkNew(kk, which, pid, q); }
    });
    var end = function (e) { var s = MK.cur; if (!s || s.pid !== e.pointerId) return; mkEnd(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  function mkUndo(which) {
    var key = which === "pdf" ? MK.key.pdf : MK.key.img, i = -1;
    for (var n = MK.mine.length - 1; n >= 0; n--) { if (MK.mine[n].k === key) { i = n; break; } }
    if (i < 0) return;
    var m = MK.mine.splice(i, 1)[0];
    MK.s[m.k] = mkList(m.k).filter(function (x) { return x.id !== m.id; }); mkDrawAll();
    if (K.code && token()) api({ room: "mk", tk: token(), c: K.code, k: K.key || "", f: m.kk.f, p: m.kk.p, op: "d", ids: [m.id] });
    if (K.ch) K.ch.send({ type: "broadcast", event: "mundo", payload: { k: m.k, id: m.id } });
  }
  function mkBind(ch) {
    ch.on("broadcast", { event: "mseg" }, function (m) {
      var p = m && m.payload; if (!p || !p.id || !p.pts) return;
      var L = MK.live[p.id] || (MK.live[p.id] = { id: p.id, k: p.k, c: p.c, w: p.w, t: "p", p: [] });
      if (p.i > L.p.length) return; L.p = L.p.slice(0, p.i).concat(p.pts); mkDrawAll();
    });
    ch.on("broadcast", { event: "mstroke" }, function (m) {
      var p = m && m.payload; if (!p || !p.s) return; delete MK.live[p.s.id];
      var l = mkList(p.k); if (!l.some(function (x) { return x.id === p.s.id; })) l.push(p.s); mkDrawAll();
    });
    ch.on("broadcast", { event: "mundo" }, function (m) { var p = m && m.payload; if (!p) return; MK.s[p.k] = mkList(p.k).filter(function (x) { return x.id !== p.id; }); mkDrawAll(); });
    ch.on("broadcast", { event: "mclr" }, function (m) { var p = m && m.payload; if (!p) return; MK.s[p.k] = []; MK.loaded[p.k] = 1; mkDrawAll(); });
  }
  function mkSetPen(which, on) {
    MK.pen[which] = on;
    var o = $(which === "pdf" ? "rms-pdfmk" : "rms-imgmk"), b = $(which === "pdf" ? "rms-pdfpen" : "rms-imgpen");
    if (o) o.style.pointerEvents = on ? "auto" : "none";
    if (b) b.classList.toggle("on", on);
  }
  function mkImgZoomAt(cx, cy, nz) {
    var st = $("rms-imgstage"); if (!st) return;
    nz = Math.max(0.25, Math.min(8, nz)); var r = st.getBoundingClientRect();
    var L = r.left - MK.iz.x, T = r.top - MK.iz.y, ux = (cx - L - MK.iz.x) / MK.iz.z, uy = (cy - T - MK.iz.y) / MK.iz.z;
    MK.iz.x = cx - L - nz * ux; MK.iz.y = cy - T - nz * uy; MK.iz.z = nz; mkImgApply();
  }
  function mkInit() {
    if (!$("rms-mkcss")) {
      var st = document.createElement("style"); st.id = "rms-mkcss";
      st.textContent = "#rms-pdfstage{position:relative;display:inline-block;line-height:0;transform-origin:0 0;flex:none}#rms-pdfmk,#rms-imgmk{position:absolute;left:0;top:0;pointer-events:none;touch-action:none}#rms-imgview{touch-action:none;overflow:hidden}#rms-imgstage{position:relative;line-height:0;transform-origin:0 0;flex:none}#rms-imgview #rms-imgstage img{max-width:calc(100vw - 24px);max-height:calc(100vh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));display:block}#rms-imgtb{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;display:flex;gap:8px;z-index:2}#rms-imgtb button,#rms-pdfnav .mkb{min-width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;font-size:17px;font-weight:800;cursor:pointer}#rms-imgtb button.on,#rms-pdfnav .mkb.on{background:#e2b53b;color:#111;border-color:#e2b53b}";
      document.head.appendChild(st);
    }
    var cv = $("rms-pdfcv");
    if (cv && !$("rms-pdfstage")) {
      var sg = document.createElement("div"); sg.id = "rms-pdfstage"; cv.parentNode.insertBefore(sg, cv); sg.appendChild(cv);
      var o = document.createElement("canvas"); o.id = "rms-pdfmk"; sg.appendChild(o); mkBindDraw(o, "pdf");
      var nav = document.querySelector("#rms-pdfview .rms-fnav");
      if (nav) {
        var pb = document.createElement("button"); pb.className = "mkb"; pb.id = "rms-pdfpen"; pb.textContent = "✎"; pb.onclick = function () { mkSetPen("pdf", !MK.pen.pdf); };
        var ub = document.createElement("button"); ub.className = "mkb"; ub.id = "rms-pdfundo"; ub.textContent = "↶"; ub.onclick = function () { mkUndo("pdf"); };
        nav.appendChild(pb); nav.appendChild(ub);
      }
      var wrap = $("rms-pdfwrap"), t0 = 0, ratio = 1;
      function td(e) { var a = e.touches[0], b = e.touches[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }
      if (wrap) {
        wrap.addEventListener("touchstart", function (e) { if (e.touches.length === 2 && !MK.pen.pdf) { t0 = td(e); ratio = 1; } }, { passive: true });
        wrap.addEventListener("touchmove", function (e) { if (e.touches.length === 2 && t0) { e.preventDefault(); ratio = Math.max(0.5, Math.min(3, td(e) / t0)); sg.style.transform = "scale(" + ratio + ")"; } }, { passive: false });
        wrap.addEventListener("touchend", function (e) { if (t0 && e.touches.length < 2) { var r = ratio; t0 = 0; ratio = 1; sg.style.transform = ""; if (Math.abs(r - 1) > 0.04) { var P = pdfState(); P.scale = Math.max(0.25, Math.min(3, (P.scale || 1) * r)); pdfRender(); } } });
        wrap.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); var P = pdfState(); P.scale = Math.max(0.25, Math.min(3, (P.scale || 1) * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); clearTimeout(wrap.__wt); wrap.__wt = setTimeout(pdfRender, 120); }, { passive: false });
      }
    }
    var im = $("rms-imgel"), iv = $("rms-imgview");
    if (im && iv && !$("rms-imgstage")) {
      var g = document.createElement("div"); g.id = "rms-imgstage"; im.parentNode.insertBefore(g, im); g.appendChild(im);
      var o2 = document.createElement("canvas"); o2.id = "rms-imgmk"; g.appendChild(o2); mkBindDraw(o2, "img");
      im.addEventListener("load", mkImgSync);
      var tb = document.createElement("div"); tb.id = "rms-imgtb";
      tb.innerHTML = '<button id="rms-imgpen">✎</button><button id="rms-imgundo">↶</button><button id="rms-imgzo">−</button><button id="rms-imgzi">+</button><button id="rms-imgrs">◎</button>';
      iv.appendChild(tb);
      $("rms-imgpen").onclick = function () { mkSetPen("img", !MK.pen.img); };
      $("rms-imgundo").onclick = function () { mkUndo("img"); };
      $("rms-imgzi").onclick = function () { var r = iv.getBoundingClientRect(); mkImgZoomAt(r.left + r.width / 2, r.top + r.height / 2, MK.iz.z * 1.3); };
      $("rms-imgzo").onclick = function () { var r = iv.getBoundingClientRect(); mkImgZoomAt(r.left + r.width / 2, r.top + r.height / 2, MK.iz.z / 1.3); };
      $("rms-imgrs").onclick = function () { MK.iz = { z: 1, x: 0, y: 0 }; mkImgApply(); };
      var P1 = {}, last = 0;
      iv.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("#rms-imgtb,#rms-imgx")) return; if (MK.pen.img && e.target.id === "rms-imgmk") return; P1[e.pointerId] = { x: e.clientX, y: e.clientY }; last = 0; });
      iv.addEventListener("pointermove", function (e) {
        var p = P1[e.pointerId]; if (!p) return;
        var ids = Object.keys(P1);
        if (ids.length === 1) { MK.iz.x += e.clientX - p.x; MK.iz.y += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; mkImgApply(); return; }
        if (ids.length === 2) {
          var a = P1[ids[0]], b = P1[ids[1]], d0 = Math.hypot(a.x - b.x, a.y - b.y), mx0 = (a.x + b.x) / 2, my0 = (a.y + b.y) / 2;
          p.x = e.clientX; p.y = e.clientY;
          var d1 = Math.hypot(a.x - b.x, a.y - b.y), mx1 = (a.x + b.x) / 2, my1 = (a.y + b.y) / 2;
          if (d0 > 0) mkImgZoomAt(mx1, my1, MK.iz.z * d1 / d0);
          MK.iz.x += mx1 - mx0; MK.iz.y += my1 - my0; mkImgApply();
        }
      });
      var up2 = function (e) { delete P1[e.pointerId]; };
      iv.addEventListener("pointerup", up2); iv.addEventListener("pointercancel", up2);
      iv.addEventListener("wheel", function (e) { e.preventDefault(); mkImgZoomAt(e.clientX, e.clientY, MK.iz.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
    }
  }

  /* ---------- room recording (ported from the pre-rebuild recorder, app.js at fc888b2) ---------- */
  var REC = { on: 0, t0: 0, chunks: [], size: 0, mr: null, cv: null, ctx: null, ac: null, dst: null, src: {}, iv: null, ai: null, pn: null, url: "", nm: "", mt: "" };
  function recSize(b) { b = +b || 0; if (!b) return ""; if (b < 1048576) return Math.max(1, Math.round(b / 1024)) + " كيلو"; return (Math.round(b / 1048576 * 10) / 10) + " ميجا"; }
  function recFmt(s) { s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60, p = function (n) { return (n < 10 ? "0" : "") + n; }; return (h ? h + ":" : "") + p(m) + ":" + p(r); }
  function recSend(on) { try { if (K.ch) K.ch.send({ type: "broadcast", event: "rec", payload: { from: K.uid, n: K.me, on: on ? 1 : 0 } }); } catch (e) {} }
  function recBar() {
    var app = $("rms-app"); if (!app) return null;
    var e = $("rms-recbar");
    if (!$("rms-reccss")) {
      var s = document.createElement("style"); s.id = "rms-reccss";
      s.textContent = "#rms-recbar{flex:0 0 auto;display:none;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:6px 10px;margin:0 12px 6px;border-radius:12px;background:#b91c1c;color:#fff;font:700 13px/1.3 inherit;text-align:center}#rms-recbar i{width:9px;height:9px;border-radius:50%;background:#fff;animation:rcB 1s infinite}#rms-recbar button{border:0;border-radius:10px;background:#fff;color:#b91c1c;font:700 12px/1 inherit;padding:7px 12px;cursor:pointer}@keyframes rcB{50%{opacity:.2}}#rms-rec{flex:none;width:38px;height:38px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);cursor:pointer}#rms-rec .d{width:14px;height:14px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px rgba(239,68,68,.28)}#rms-rec.on{background:#dc2626}#rms-rec.on .d{width:12px;height:12px;border-radius:3px;background:#fff;box-shadow:none}@media (max-width:430px){.rms-rh{gap:4px!important;padding:0 8px 6px!important}.rms-rh p{display:none!important}.rms-rh h4{font-size:13px!important}.rms-rh .rms-x{width:32px!important;height:32px!important}#rms-rec{width:32px!important;height:32px!important}}";
      document.head.appendChild(s);
    }
    if (!e) { e = document.createElement("div"); e.id = "rms-recbar"; var rh = app.querySelector(".rms-rh"); if (rh && rh.nextSibling) app.insertBefore(e, rh.nextSibling); else app.appendChild(e); }
    return e;
  }
  function recPaint() {
    var e = recBar(); if (!e) return; var now = Date.now(), names = [];
    var rc = K.recs || {}; Object.keys(rc).forEach(function (k) { if (now - rc[k].t > 26000) delete rc[k]; else names.push(rc[k].n); });
    var b = $("rms-rec"); if (b) { b.classList.toggle("on", !!REC.on); b.title = REC.on ? "إيقاف التسجيل" : "تسجيل الروم"; }
    if (REC.on) { e.innerHTML = '<i></i><span>🔴 إنت بتسجل — ' + recFmt((now - REC.t0) / 1000) + (REC.size ? ' · ' + recSize(REC.size) : '') + (REC.noAud ? ' · ⚠ من غير صوت' : '') + '</span><button type="button" id="rms-recstop">إيقاف</button>'; e.style.display = "flex"; var sp = $("rms-recstop"); if (sp) sp.onclick = recStop; }
    else if (names.length) { e.innerHTML = '<i></i><span>🔴 ' + names.map(esc).join(" و ") + (names.length > 1 ? " بيسجلوا" : " بيسجل") + " الروم</span>"; e.style.display = "flex"; }
    else if (REC.rcShow && REC.rc) { e.innerHTML = '<span>في تسجيل لسه محفوظ على الجهاز من قبل كده</span><button type="button" id="rms-rcsv">💾 حفظ</button><button type="button" id="rms-rcdl">🗑 مسح</button>'; e.style.display = "flex"; var s1 = $("rms-rcsv"), s2 = $("rms-rcdl"); if (s1) s1.onclick = recRcSave; if (s2) s2.onclick = recRcDel; }
    else if (REC.url && REC.code === (K.code || "")) {
      var armed = !!(REC.armDel && Date.now() - REC.armDel < 6000);
      e.innerHTML = '<span>التسجيل جاهز</span><button type="button" id="rms-recsv">💾 حفظ التسجيل</button>';
      e.style.display = "flex";
      var sv = $("rms-recsv"); if (sv) sv.onclick = function () { recSave(); };
      var sd = document.createElement("button");
      sd.type = "button"; sd.id = "rms-recdel"; sd.className = "rms-recdel";
      sd.textContent = armed ? "متأكد؟ دوس تاني" : "🗑 مسح التسجيل";
      sd.style.background = armed ? "rgba(214,64,64,.92)" : "rgba(255,255,255,.18)";
      sd.style.color = "#fff";
      sd.onclick = function () {
        if (REC.armDel && Date.now() - REC.armDel < 6000) { recDiscard(); return; }
        REC.armDel = Date.now();
        toast("دوس تاني عشان تمسح التسجيل");
        recPaint();
        clearTimeout(REC.armT);
        REC.armT = setTimeout(function () { REC.armDel = 0; try { recPaint(); } catch (e) {} }, 6000);
      };
      e.appendChild(sd);
    }
    else e.style.display = "none";
  }
  function recNote(p) {
    if (!p || !p.from || p.from === K.uid) return; K.recs = K.recs || {};
    if (p.on) K.recs[p.from] = { n: p.n || "حد", t: Date.now() }; else delete K.recs[p.from];
    recPaint(); if (!REC.pn) REC.pn = setInterval(function () { if (!$("rms-app")) { clearInterval(REC.pn); REC.pn = null; return; } recPaint(); }, 2000);
  }
  function recBind(ch) { ch.on("broadcast", { event: "rec" }, function (m) { recNote(m && m.payload); }); }
  function recFit(w, h, W, H) { var s = Math.min(W / Math.max(1, w), H / Math.max(1, h)); return { s: s, x: (W - w * s) / 2, y: (H - h * s) / 2, w: w * s, h: h * s }; }
  function recDraw() {
    try {
      var c = REC.cv, x = REC.ctx; if (!c || !x) return; var W = c.width, H = c.height, kk = Math.max(.9, Math.min(1.5, W / 900));
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#0c2420"; x.fillRect(0, 0, W, H);
      var iv = $("rms-imgview"), im = $("rms-imgel");
      if (iv && iv.classList.contains("on") && im && im.naturalWidth) {
        /* image view: copy the screen exactly (stage position, zoom, pan and the ink layer on top) */
        var vw = Math.max(1, window.innerWidth || W), vh = Math.max(1, window.innerHeight || H);
        var sx = W / vw, sy = H / vh;
        var st = $("rms-imgstage") || im, sr = st.getBoundingClientRect();
        if (sr.width > 1 && sr.height > 1) {
          x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
          x.drawImage(im, sr.left * sx, sr.top * sy, sr.width * sx, sr.height * sy);
          var mk = $("rms-imgmk"); if (mk && mk.width > 10) x.drawImage(mk, sr.left * sx, sr.top * sy, sr.width * sx, sr.height * sy);
          x.restore();
        }
      } else {
        /* board box: it holds the board ink canvas AND the file layer canvas (PDF pages + page ink) */
        var bd = $("rms-board"), fc = $("rms-filecv"), bc = $("rms-cv");
        if (bd) {
          var br = bd.getBoundingClientRect(), f3 = recFit(br.width, br.height, W, H);
          x.save(); x.beginPath(); x.rect(f3.x, f3.y, f3.w, f3.h); x.clip();
          x.fillStyle = "#fff"; x.fillRect(f3.x, f3.y, f3.w, f3.h);
          if (fc && fc.width > 10) x.drawImage(fc, f3.x, f3.y, f3.w, f3.h);
          if (bc && bc.width > 10) x.drawImage(bc, f3.x, f3.y, f3.w, f3.h);
          x.restore();
        }
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
      try { var ms = (K.chat || []).slice(-3), fs = Math.max(11, Math.round(13 * kk + 4)), lh = fs + 8, y0 = H - 4 - ms.length * (lh + 3); x.font = "600 " + fs + "px sans-serif"; x.textBaseline = "middle"; try { x.direction = "rtl"; } catch (e) {} x.textAlign = "right"; ms.forEach(function (m, i) { var tx = (m.name || "") + ": " + String(m.text || "").slice(0, 70), w = Math.min(W - 12, x.measureText(tx).width + 16), yy = y0 + i * (lh + 3); x.fillStyle = "rgba(0,0,0,.62)"; x.fillRect(W - 6 - w, yy, w, lh); x.fillStyle = "#fff"; x.fillText(tx, W - 6 - 8, yy + lh / 2); }); x.textBaseline = "alphabetic"; try { x.direction = "ltr"; } catch (e) {} } catch (e) {}
      var tm = recFmt((Date.now() - REC.t0) / 1000); x.fillStyle = "rgba(0,0,0,.6)"; x.fillRect(4, 4, Math.round(88 * kk + 14), Math.round(18 * kk + 8)); x.fillStyle = "rgba(220,38,38,.95)"; x.beginPath(); x.arc(14 * kk + 4, 14 * kk + 4, 6 * kk + 1, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "700 " + Math.round(11 * kk + 2) + "px sans-serif"; x.textAlign = "left"; x.fillText("REC " + tm, 28 * kk + 4, 18 * kk + 4);
    } catch (e) {}
  }
  function recSync() { return; /* v26: recording is the mic track only - no Web Audio mix, no remote audio, no echo of our own */ }
  var RDB = null;
  function rdb() { return new Promise(function (ok, no) { if (RDB) return ok(RDB); try { var q = indexedDB.open("egrec", 2); q.onupgradeneeded = function () { var d = q.result; if (!d.objectStoreNames.contains("c")) d.createObjectStore("c", { keyPath: ["s", "n"] }); if (!d.objectStoreNames.contains("m")) d.createObjectStore("m", { keyPath: "s" }); if (!d.objectStoreNames.contains("lc")) d.createObjectStore("lc", { keyPath: ["s", "n"] }); if (!d.objectStoreNames.contains("lm")) d.createObjectStore("lm", { keyPath: "s" }); }; q.onsuccess = function () { RDB = q.result; ok(RDB); }; q.onerror = function () { no(q.error); }; } catch (e) { no(e); } }); }
  function rput(store, val) { return rdb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(store, "readwrite"); t.objectStore(store).put(val); t.oncomplete = function () { ok(); }; t.onerror = t.onabort = function () { no(t.error || new Error("idb")); }; }); }); }
  function rget(s) { return rdb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("c", "readonly"), rq = t.objectStore("c").getAll(IDBKeyRange.bound([s, 0], [s, 1e12])); rq.onsuccess = function () { ok(rq.result.map(function (r) { return { n: r.n, b: r.b }; })); }; rq.onerror = function () { no(rq.error); }; }); }); }
  function rdel(s) { return rdb().then(function (d) { return new Promise(function (ok) { var t = d.transaction(["c", "m"], "readwrite"); t.objectStore("c").delete(IDBKeyRange.bound([s, 0], [s, 1e12])); t.objectStore("m").delete(s); t.oncomplete = function () { ok(); }; t.onerror = t.onabort = function () { ok(); }; }); }); }
  function rmeta() { return rdb().then(function (d) { return new Promise(function (ok) { var rq = d.transaction("m", "readonly").objectStore("m").getAll(); rq.onsuccess = function () { ok(rq.result || []); }; rq.onerror = function () { ok([]); }; }); }); }
  function recName(t, mt) { var ext = /mp4/.test(mt || "") ? "mp4" : "webm", d = new Date(t || Date.now()), p = function (n) { return (n < 10 ? "0" : "") + n; }; return "ELGAML-room-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + "." + ext; }
  function recMimeList() { return ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1", "video/webm;codecs=vp8,opus", "video/webm"]; }
  function recBuild(ms) {
    var L = recMimeList(), MR = window.MediaRecorder;
    for (var i = 0; i < L.length; i++) {
      try { var o = { videoBitsPerSecond: 250000, audioBitsPerSecond: 24000, mimeType: L[i] }; var m = new MR(ms, o); return { mr: m, mt: m.mimeType || L[i] }; } catch (e) {}
    }
    try { var m2 = new MR(ms, { videoBitsPerSecond: 250000, audioBitsPerSecond: 24000 }); return { mr: m2, mt: m2.mimeType || "" }; } catch (e) {}
    return null;
  }
  function recStart() {
    if (K.ro) return;
    if (REC.on) return;
    var MR = window.MediaRecorder; if (!MR || !HTMLCanvasElement.prototype.captureStream) { toast("المتصفح ده مش بيدعم التسجيل — جرب Chrome", true); return; }
    var roomMic = function () {
      if (!K.stream || !K.stream.getAudioTracks) return null;
      var mts = K.stream.getAudioTracks();
      for (var mi = 0; mi < mts.length; mi++) { if (mts[mi].readyState === "live" && mts[mi].enabled !== false) return mts[mi]; }
      for (var mj = 0; mj < mts.length; mj++) { if (mts[mj].readyState === "live") return mts[mj]; }
      return null;
    };
    var go = function (micT) {
    try {
      var c = document.createElement("canvas"); c.width = 960; c.height = 540;
      REC.cv = c; REC.ctx = c.getContext("2d");
      try { c.style.cssText = "position:fixed;left:0;top:0;width:480px;height:270px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(c); } catch (e) {}
      REC.src = {};
      REC.mem = []; REC.got = 0; REC.dbEver = 0; REC.dbFail = 0; REC.lastT = Date.now();
      REC.userStop = 0; REC.starve = 0; REC.err = ""; REC.finishOnce = null;
      REC.noAud = !micT;
      var vs = c.captureStream(10);
      var ms = new MediaStream(vs.getVideoTracks().concat(micT ? [micT] : []));
      var built = recBuild(ms);
      if (!built) { try { REC.ac.close(); } catch (e) {} REC.ac = null; toast("التسجيل مش اشتغل على الجهاز ده", true); return; }
      var mr = built.mr;
      REC.log = [];
      try { ms.getTracks().forEach(function (tk) {
        tk.onended = function () { REC.log.push(tk.kind + " ended " + (Date.now() - REC.t0)); if (REC.on && !REC.userStop) toast("مسار " + (tk.kind === "audio" ? "الصوت" : "الفيديو") + " وقف — " + (Date.now() - REC.t0) / 1000 + "ث", true); };
        tk.onmute = function () { REC.log.push(tk.kind + " mute " + (Date.now() - REC.t0)); };
        tk.onunmute = function () { REC.log.push(tk.kind + " unmute " + (Date.now() - REC.t0)); };
      }); } catch (e) {}
      REC.mr = mr; REC.mt = built.mt; REC.chunks = []; REC.size = 0; REC.n = 0; REC.s = Date.now(); REC.db = 1; REC.wq = Promise.resolve(); REC.full = 0;
      if (REC.url) { try { URL.revokeObjectURL(REC.url); } catch (e) {} REC.url = ""; }
      rput("m", { s: REC.s, t: REC.s, mt: REC.mt, done: 0, code: (K.code || "") }).catch(function () { REC.db = 0; });
      try { if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { if (e && e.quota && e.quota - e.usage < 400e6) toast("مساحة الجهاز قليلة — التسجيل ممكن يقف لو المساحة خلصت", true); }); } catch (e) {}
      try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { REC.wl = w; w.onrelease = function () { if (REC.wl === w) REC.wl = null; }; }).catch(function () {}); } catch (e) {}
      mr.ondataavailable = function (e) {
        if (!e.data || !e.data.size) return;
        var n = REC.n++; REC.size += e.data.size; REC.got++; REC.lastT = Date.now();
        if (!REC.db) { REC.chunks.push({ n: n, b: e.data }); return; }
        REC.wq = REC.wq.then(function () {
          return rput("c", { s: REC.s, n: n, b: e.data }).then(function () { REC.dbEver = 1; });
        }).catch(function () {
          REC.dbFail = (REC.dbFail || 0) + 1;
          REC.chunks.push({ n: n, b: e.data });
          if (REC.dbFail >= 3 && REC.db) { REC.db = 0; toast("التخزين على الجهاز مش متاح — التسجيل بيتحفظ في الذاكرة", true); }
        });
      };
      mr.onerror = function (ev) {
        var er = (ev && (ev.error || (ev.target && ev.target.error))) || {};
        REC.err = (er.name || "خطأ") + (er.message ? ": " + er.message : "");
        toast("التسجيل فيه مشكلة: " + REC.err, true);
      };
      mr.onstop = function () {
        clearInterval(REC.iv); clearInterval(REC.ai); clearInterval(REC.ping); clearInterval(REC.pt); clearInterval(REC.wd); try { if (REC.cv && REC.cv.parentNode) REC.cv.parentNode.removeChild(REC.cv); } catch (e) {}
        try { if (REC.wl) { REC.wl.release(); REC.wl = null; } } catch (e) {}
        if (!REC.userStop) { toast("التسجيل وقف من غير ما تدوس إيقاف — بحفظ اللي اتسجل", true); recSend(0); }
        if (REC.finishOnce) { REC.finishOnce(); return; }
        REC.on = 0; recFinish();
      };
      REC.t0 = Date.now(); REC.on = 1; mr.start(1000);
      clearInterval(REC.wd); REC.wd = setInterval(function () {
        if (!REC.on || REC.userStop) return;
        try { if (mr.state === "paused") { mr.resume(); REC.log.push("resumed " + (Date.now() - REC.t0)); } } catch (e) {}
      }, 1000);
      if (!micT) setTimeout(function () { if (REC.on) toast("التسجيل شغال من غير صوت — المايك مش متاح", true); }, 1400);
      else { try { var st9 = micT.getSettings ? micT.getSettings() : null; if (st9) { var off = []; if (st9.echoCancellation === false) off.push("إلغاء الصدى"); if (off.length) setTimeout(function () { if (REC.on) toast("المايك مش شغال فيه: " + off.join(" و ") + " — استعمل سماعات", true); }, 1400); } } catch (e) {} }
      recDraw(); REC.iv = setInterval(recDraw, 125);
      recSend(1); REC.ping = setInterval(function () {
        recSend(1);
        if (REC.on && REC.got && Date.now() - REC.lastT > 12000 && !REC.starve) { REC.starve = 1; toast("التسجيل مش بياخد بيانات — أوقف وابدأ من جديد", true); }
      }, 8000); recPaint(); REC.pt = setInterval(recPaint, 1000);
      setTimeout(function () { if (REC.on && REC.n === 0) toast("التسجيل مش بياخد بيانات — جرب تقفل الصفحة وتفتحها تاني", true); }, 15000);
      toast("التسجيل شغال — الكل شايف إنك بتسجل · استخدم سماعات");
    } catch (e) { REC.on = 0; try { if (REC.ac) REC.ac.close(); } catch (x) {} REC.ac = null; toast("التسجيل مش اشتغل على الجهاز ده", true); recPaint(); }
    };
    REC.cloned = 0;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false, channelCount: 1, sampleRate: 48000, googEchoCancellation: true, googNoiseSuppression: false, googAutoGainControl: false, googHighpassFilter: true, googDucking: false }, video: false })
        .then(function (st) { REC.ownMic = st; var t = st.getAudioTracks ? st.getAudioTracks()[0] : null; go(t || roomMic()); })
        .catch(function () { var rm = roomMic(); var cl = null; try { cl = rm && rm.clone ? rm.clone() : null; if (cl) { cl.enabled = true; REC.ownMic = new MediaStream([cl]); } } catch (e) { cl = null; } go(cl || rm); });
    } else go(roomMic());
  }
  function recStop() {
    if (!REC.on) return;
    REC.userStop = 1;
    clearInterval(REC.iv); clearInterval(REC.ai); clearInterval(REC.ping); clearInterval(REC.pt); clearInterval(REC.wd); try { if (REC.cv && REC.cv.parentNode) REC.cv.parentNode.removeChild(REC.cv); } catch (e) {}
    try { if (REC.wl) { REC.wl.release(); REC.wl = null; } } catch (e) {}
    recSend(0);
    var done = 0;
    var fin = function () { if (done) return; done = 1; REC.on = 0; recFinish(); };
    REC.finishOnce = fin;
    try { if (REC.mr && REC.mr.state !== "inactive") REC.mr.stop(); else fin(); } catch (e) { fin(); }
    setTimeout(fin, 1500);
  }
  function recFinish() {
    try { if (REC.ac) REC.ac.close(); } catch (e) {} REC.ac = null; REC.src = {};
    try { if (REC.ownMic) REC.ownMic.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} REC.ownMic = null;
    try { if (REC.cv && REC.cv.parentNode) REC.cv.parentNode.removeChild(REC.cv); } catch (e) {}
    var s = REC.s, mt = REC.mt, t = REC.s;
    (REC.wq || Promise.resolve()).then(function () {
      if (!REC.dbEver) return [];
      return rget(s).catch(function () { return []; });
    }).then(function (rows) {
      var all = [], seen = {}, parts = [];
      (rows || []).forEach(function (o) { if (o && o.b) all.push(o); });
      (REC.chunks || []).forEach(function (o) { if (o && o.b) all.push(o); });
      all.sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
      all.forEach(function (o) { if (!o.b || !o.b.size) return; var k = String(o.n); if (seen[k]) return; seen[k] = 1; parts.push(o.b); });
      REC.chunks = [];
      if (!parts.length) { toast(REC.err ? ("التسجيل طلع فاضي — " + REC.err) : "التسجيل طلع فاضي", true); recPaint(); return; }
      REC.nm = recName(t, mt); REC.url = URL.createObjectURL(new Blob(parts, { type: mt })); REC.code = K.code || ""; REC.sid = (REC.dbEver && REC.db) ? s : 0; REC.size2 = parts.reduce(function (a, b) { return a + (b.size || 0); }, 0);
      if (REC.dbEver && REC.db) rput("m", { s: s, t: t, mt: mt, done: 1 }).catch(function () {});
      toast("التسجيل جاهز — " + parts.length + " جزء" + (recSize(REC.size2) ? " · " + recSize(REC.size2) : ""));
      recPaint();
      if (REC.autosave) { REC.autosave = 0; recSave(); }
    }).catch(function () { toast("التسجيل فشل يتحفظ", true); });
  }
  function recRecover() {
    try { if (!window.indexedDB) return; rmeta().then(function (ms) {
      var now = Date.now(), old = [], cc = String(K.code || ""); ms.forEach(function (m) { if (m.s === REC.s) return; if (m.done || now - m.t > 3 * 864e5) { rdel(m.s); return; } if (String(m.code || "") !== cc) return; old.push(m); });
      if (!old.length || REC.on) return; var m = old[0];
      rget(m.s).then(function (bl) { if (!bl.length) { rdel(m.s); return; } if (REC.on) return; REC.rc = m; REC.rcShow = 1; recPaint(); });
    }); } catch (e) {}
  }
  function recRcSave() { var m = REC.rc; if (!m) return; rget(m.s).then(function (bl) { if (!bl.length) return; REC.nm = recName(m.t, m.mt); REC.url = URL.createObjectURL(new Blob(bl.map(function (o) { return o.b; }), { type: m.mt })); REC.code = K.code || ""; REC.rcShow = 0; recSave(); rdel(m.s); REC.rc = null; recPaint(); }); }
  function recRcDel() { var m = REC.rc; if (!m) return; REC.rcShow = 0; REC.rc = null; rdel(m.s).then(function () { recPaint(); }); }
  function recDiscard() {
    var ss = REC.sid || 0;
    REC.armDel = 0; clearTimeout(REC.armT);
    try { if (REC.url) URL.revokeObjectURL(REC.url); } catch (e) {}
    REC.url = ""; REC.nm = ""; REC.size = 0; REC.size2 = 0; REC.chunks = []; REC.code = ""; REC.sid = 0;
    try { if (REC.cv && REC.cv.parentNode) REC.cv.parentNode.removeChild(REC.cv); } catch (e) {}
    REC.cv = null;
    if (ss) { try { rdel(ss).catch(function () {}); } catch (e) {} }
    toast("تم مسح التسجيل");
    recPaint();
  }
  function recSave() { try { if (!REC.url) return; var a = document.createElement("a"); a.href = REC.url; a.download = REC.nm || "room.webm"; a.style.display = "none"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); } catch (e) {} }
  function recToggle() { if (REC.on) recStop(); else { REC.stops = 0; recStart(); } }
  function recInit() {
    recBar();
    var rh = document.querySelector("#rms-app .rms-rh");
    if (rh && !$("rms-rec")) {
      var b = document.createElement("button"); b.id = "rms-rec"; b.type = "button"; b.setAttribute("aria-label","تسجيل"); b.title = "تسجيل"; b.innerHTML = '<span class="d"></span><span class="lb">تسجيل</span>'; b.onclick = recToggle;
      var t = rh.querySelector(".t"); if (t) rh.insertBefore(b, t); else rh.appendChild(b);
    }
    if (!REC.vis) {
      REC.vis = 1;
      document.addEventListener("visibilitychange", function () {
        if (!REC.on || document.visibilityState !== "visible") return;
        try { if (REC.ac && REC.ac.state !== "running") REC.ac.resume(); } catch (e) {}
        try { if (navigator.wakeLock && !REC.wl) navigator.wakeLock.request("screen").then(function (w) { REC.wl = w; w.onrelease = function () { if (REC.wl === w) REC.wl = null; }; }).catch(function () {}); } catch (e) {}
        try { recDraw(); } catch (e) {}
      });
    }
    recPaint(); setTimeout(recRecover, 1500);
    try { lecInit(); } catch (e) {}
  }

  /* ================= lecture recording — محاضرات الرومات =================
     المضيف بيبدأ المحاضرة بزرار، والتسجيل بيمشي لوحده لحد إغلاق الروم.
     الصوت: صوت المحاضر بس (مايكه لو هو على الجهاز ده، أو تراكه الجاي من الـ peer).
     الصورة: السبورة + الملف + الصور زي ما الطلبة شايفينها.
     الأجزاء بتتحفظ في IndexedDB وبتترفع على السيرفر وهي ماشية. */
  var LEC = { on: 0, id: "", t0: 0, mr: null, cv: null, ctx: null, ac: null, dst: null, own: null, noAud: 0,
    seq: 0, buf: [], bufN: 0, size: 0, sent: 0, upBusy: 0, q: [], err: "", stopping: 0, saved: 0, yt: "",
    dur: 0, tries: 0, doneCb: null, live: 0, liveN: "", tick: null, finishing: 0, pend: 0, recover: 0, rid: "" };
  var LCH = 2097152; /* 2MB — لازم تبقى من مضاعفات 256KB ليوتيوب */

  function lecBarEl() {
    var app = $("rms-app"); if (!app) return null;
    var e = $("rms-lecbar");
    if (!$("rms-leccss")) {
      var st = document.createElement("style"); st.id = "rms-leccss";
      st.textContent = "#rms-lecbar{flex:0 0 auto;display:none;align-items:center;justify-content:center;gap:8px;padding:7px 10px;margin:0 12px 6px;border-radius:12px;background:#0f766e;color:#fff;font-family:inherit;font-weight:700;font-size:13px;line-height:1.35;text-align:center;flex-wrap:wrap}#rms-lecbar i{width:9px;height:9px;border-radius:50%;background:#fff;animation:lcB 1s infinite}#rms-lecbar.rec{background:#b91c1c}#rms-lecbar.warn{background:#8a6410}#rms-lecbar.ok{background:#1f7a4d}#rms-lecbar button{border:0;border-radius:10px;background:#fff;color:#0f3d39;font-family:inherit;font-weight:700;font-size:12px;padding:7px 12px;cursor:pointer}@keyframes lcB{50%{opacity:.2}}#rms-lec{flex:none;width:38px;height:38px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);cursor:pointer;color:#fff}#rms-lec.on{background:#0f766e}@media (max-width:430px){#rms-lec{width:32px!important;height:32px!important}}";
      document.head.appendChild(st);
    }
    if (!e) { e = document.createElement("div"); e.id = "rms-lecbar"; var rh = app.querySelector(".rms-rh"); if (rh && rh.nextSibling) app.insertBefore(e, rh.nextSibling); else app.appendChild(e); }
    return e;
  }

  function lecPaint() {
    var e = lecBarEl(); if (!e) return;
    var b = $("rms-lec");
    if (b) { b.classList.toggle("on", !!LEC.on); b.title = LEC.on ? "المحاضرة بتتسجل — دوس للإنهاء" : "بدء المحاضرة والتسجيل"; }
    var html = "", cls = "";
    var _pct = LEC.size ? Math.min(99, Math.round(100 * (LEC.sent || 0) / Math.max(1, LEC.size))) : 0;
    if (LEC.on) {
      cls = "rec";
      html = '<i></i><span>\u{1F534} المحاضرة بتتسجل — ' + recFmt((Date.now() - LEC.t0) / 1000) + (LEC.size ? " · " + recSize(LEC.size) : "") + (LEC.noAud ? " · \u26A0 من غير صوت" : "") + (LEC.q.length ? " · فاضل " + LEC.q.length + " جزء" : "") + '</span>';
    } else if (LEC.stopping && !LEC.saved) {
      cls = "warn";
      html = '<i></i><span>بنحفظ المحاضرة وبنرفعها… ' + _pct + '%' + (LEC.pend ? " — الرفع واقف" : "") + '</span>' + (LEC.pend ? '<button type="button" id="rms-lecretry">جرّب تاني</button>' : '');
    } else if (LEC.saved) {
      cls = "ok";
      html = '<span>\u2713 المحاضرة اتحفظت في «المحاضرات المسجلة»' + (LEC.dur ? " · " + recFmt(LEC.dur) : "") + '</span><button type="button" id="rms-lecok">تمام</button>';
    } else if (LEC.pend || LEC.recover || LEC.err) {
      cls = "warn";
      html = '<span>المحاضرة مااتحفظتش: ' + esc(lecWhy()) + '</span><button type="button" id="rms-lecretry">جرّب تاني</button><button type="button" id="rms-lecok">مسح</button>';
    } else if (LEC.live) {
      cls = "rec";
      html = '<i></i><span>\u{1F534} المحاضرة بتتسجل' + (LEC.liveN ? " · " + esc(LEC.liveN) : "") + "</span>";
    }
    if (!html) { e.style.display = "none"; e.className = ""; return; }
    e.className = cls; e.innerHTML = html; e.style.display = "flex";
    var en = $("rms-lecend"); if (en) en.onclick = function () { lecStop(); };
    var rt = $("rms-lecretry"); if (rt) rt.onclick = function () { lecResume(); };
    var okb = $("rms-lecok"); if (okb) okb.onclick = function () { LEC.saved = 0; LEC.pend = 0; LEC.recover = 0; LEC.err = ""; LEC.stopping = 0; lecPaint(); };
  }

  function lecWhy() {
    var er = String(LEC.err || "");
    if (!er || er === "net") return "النت قطع أثناء الرفع";
    if (er === "auth" || er === "nothost") return "الصلاحية — اعمل خروج ودخول وجرّب تاني";
    if (/quota|exceeded|limit/i.test(er)) return "حد يوتيوب اليومي";
    if (/permission|إذن|صلاح/i.test(er)) return "صلاحية الحساب على السكربت";
    if (er === "nosess") return "جلسة الرفع ضاعت — جرّب تاني";
    if (er === "notdone") return "الرفع ماكملش على يوتيوب — جرّب تاني";
    return er.slice(0, 90);
  }

  function lecB64Main(b) {
    return new Promise(function (ok, no) {
      try {
        var fr = new FileReader();
        fr.onload = function () { var s = String(fr.result || ""), i = s.indexOf(","); ok(i < 0 ? "" : s.slice(i + 1)); };
        fr.onerror = function () { no(new Error("read")); };
        fr.readAsDataURL(b);
      } catch (e) { no(e); }
    });
  }

  /* تحويل الجزء لـbase64 بره الـmain thread — عشان إنكودر الصوت مايتنافسش معاه */
  function lecWk() {
    if (LEC.wk !== undefined) return LEC.wk;
    try {
      var src = "onmessage=function(e){var d=e.data;try{var fr=new FileReaderSync();var u=fr.readAsDataURL(d.b);var i=u.indexOf(',');postMessage({id:d.id,s:u.slice(i+1)});}catch(x){postMessage({id:d.id,e:String(x)})}}";
      LEC.wk = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      LEC.wq = {};
      LEC.wk.onmessage = function (ev) {
        var m = ev.data || {}, f = LEC.wq[m.id];
        if (!f) return;
        delete LEC.wq[m.id];
        if (m.e) f.no(new Error(m.e)); else f.ok(String(m.s || ""));
      };
      LEC.wk.onerror = function () { LEC.wk = null; };
    } catch (e) { LEC.wk = null; }
    return LEC.wk;
  }

  function lecB64(b) {
    var w = lecWk();
    if (!w) return lecB64Main(b);
    return new Promise(function (ok, no) {
      try {
        LEC.wi = (LEC.wi || 0) + 1;
        var id = LEC.wi;
        LEC.wq[id] = { ok: ok, no: no };
        w.postMessage({ id: id, b: b });
      } catch (e) { delete LEC.wq[LEC.wi]; lecB64Main(b).then(ok, no); }
    });
  }

  function lecDel(seq) {
    try {
      rdb().then(function (d) {
        var t = d.transaction("lc", "readwrite");
        t.objectStore("lc").delete([LEC.id, seq]);
      }).catch(function () {});
    } catch (e) {}
  }

  function lecDraw() {
    try {
      var c = LEC.cv, x = LEC.ctx; if (!c || !x) return;
      var W = c.width, H = c.height;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#0c2420"; x.fillRect(0, 0, W, H);
      var iv = $("rms-imgview"), im = $("rms-imgel");
      if (iv && iv.classList.contains("on") && im && im.naturalWidth) {
        var vw = Math.max(1, window.innerWidth || W), vh = Math.max(1, window.innerHeight || H);
        var sx = W / vw, sy = H / vh;
        var stg = $("rms-imgstage") || im, sr = stg.getBoundingClientRect();
        if (sr.width > 1 && sr.height > 1) {
          x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
          x.drawImage(im, sr.left * sx, sr.top * sy, sr.width * sx, sr.height * sy);
          var mk = $("rms-imgmk"); if (mk && mk.width > 10) x.drawImage(mk, sr.left * sx, sr.top * sy, sr.width * sx, sr.height * sy);
          x.restore();
        }
      } else {
        var bd = $("rms-board"), fc = $("rms-filecv"), bc = $("rms-cv");
        if (bd) {
          var br = bd.getBoundingClientRect(), f = recFit(br.width, br.height, W, H);
          x.save(); x.beginPath(); x.rect(f.x, f.y, f.w, f.h); x.clip();
          x.fillStyle = "#fff"; x.fillRect(f.x, f.y, f.w, f.h);
          if (fc && fc.width > 10) x.drawImage(fc, f.x, f.y, f.w, f.h);
          if (bc && bc.width > 10) x.drawImage(bc, f.x, f.y, f.w, f.h);
          x.restore();
        }
      }
      /* شارة REC بتتغيّر كل تيك — الكانفس لازم يفضل بيتغيّر عشان التسجيل مايقفش */
      try {
        var tm2 = recFmt((Date.now() - LEC.t0) / 1000), kk3 = Math.max(.9, Math.min(1.5, W / 900));
        x.fillStyle = "rgba(0,0,0,.62)"; x.fillRect(4, 4, Math.round(96 * kk3 + 14), Math.round(18 * kk3 + 8));
        x.fillStyle = "rgba(220,38,38,.95)"; x.beginPath(); x.arc(14 * kk3 + 4, 14 * kk3 + 4, 6 * kk3, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#fff"; x.font = "700 " + Math.round(12 * kk3) + "px sans-serif"; x.textAlign = "left"; x.textBaseline = "middle";
        x.fillText("REC " + tm2, 26 * kk3 + 4, 14 * kk3 + 4);
        x.textAlign = "right"; x.textBaseline = "alphabetic";
      } catch (e) {}
      /* الشات زي ما الطلبة شايفينه (آخر ٣ رسايل) */
      try {
        var ms = (K.chat || []).slice(-3), kk2 = Math.max(1, H / 540);
        var fs = Math.max(11, Math.round(13 * kk2 + 4)), lh = fs + 8;
        var y0 = H - 4 - ms.length * (lh + 3);
        x.font = "600 " + fs + "px sans-serif"; x.textBaseline = "middle";
        try { x.direction = "rtl"; } catch (e) {}
        x.textAlign = "right";
        ms.forEach(function (m, i) {
          var tx = (m.name || "") + ": " + String(m.text || "").slice(0, 70);
          var w = Math.min(W - 12, x.measureText(tx).width + 16), yy = y0 + i * (lh + 3);
          x.fillStyle = "rgba(0,0,0,.62)"; x.fillRect(W - 6 - w, yy, w, lh);
          x.fillStyle = "#fff"; x.fillText(tx, W - 6 - 8, yy + lh / 2);
        });
        x.textBaseline = "alphabetic"; try { x.direction = "ltr"; } catch (e) {}
      } catch (e) {}
    } catch (e) {}
  }

  /* صوت المحاضر: مايكه لو على الجهاز ده، أو تراكه الجاي من الـ peer */
  function lecHostTrack() {
    var host = hostUid() || "";
    if (!host || host === K.uid) return { own: 1, track: null };
    var a = $("rms-aud-" + host);
    var st = a && a.srcObject;
    try {
      var t = st && st.getAudioTracks ? st.getAudioTracks()[0] : null;
      if (t && t.readyState === "live") return { own: 0, track: t };
    } catch (e) {}
    return { own: 0, track: null };
  }

  function lecAudio() {
    /* المضيف على الجهاز ده → مايكه. غير كده (أدمن بيسجل من جهاز تاني) → صوت المضيف من الـ peer بس،
       وممنوع نسجل مايك أي حد تاني. */
    if (K.host) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false, channelCount: 1, sampleRate: 48000, googEchoCancellation: true, googNoiseSuppression: false, googAutoGainControl: false, googHighpassFilter: true, googDucking: false } })
          .then(function (st) { LEC.own = st; return st.getAudioTracks()[0]; })
          .catch(function () { var h0 = lecHostTrack(); return h0.track || null; });
      }
      return Promise.resolve(null);
    }
    var h = lecHostTrack();
    return Promise.resolve(h.track || null);
  }

  function lecAdm() {
    try { return (window.ADMIN && window.AT) ? String(window.AT) : ""; } catch (e) { return ""; }
  }

  function lecStart() {
    if (!K.host && !lecAdm()) { toast("التسجيل للمضيف بس", true); return; }
    if (LEC.on) return;
    toast("بجهّز المحاضرة…");
    var body = { lecture: "start", tk: token(), c: K.code, n: (K.name || "") };
    var ak = lecAdm(); if (ak) body.at = ak;
    api(body).then(function (j) {
      if (!j || !j.ok) {
        LEC.err = (j && (j.msg || j.error)) || "net";
        toast(LEC.err === "nothost" ? "المحاضرة بتتسجل من جهاز المضيف بس" : "مقدرتش أبدأ المحاضرة — جرّب تاني", true);
        lecPaint();
        return;
      }
      LEC.id = j.id; LEC.name = K.name || ""; LEC.t0 = Date.now(); LEC.seq = 0; LEC.buf = []; LEC.bufN = 0; LEC.size = 0; LEC.sent = 0;
      LEC.q = []; LEC.err = ""; LEC.saved = 0; LEC.yt = ""; LEC.stopping = 0; LEC.tries = 0; LEC.finishing = 0; LEC.pend = 0; LEC.recover = 0;
      lecRun();
    });
  }

  function lecRun() {
    var MR = window.MediaRecorder;
    if (!MR || !HTMLCanvasElement.prototype.captureStream) { lecFail("المتصفح ده مش بيدعم التسجيل — جرّب Chrome"); return; }
    lecAudio().then(function (track) {
      try {
        var c = document.createElement("canvas"); c.width = 1280; c.height = 720;
        LEC.cv = c; LEC.ctx = c.getContext("2d");
        var vs = c.captureStream(12);
        var out = vs.getVideoTracks();
        LEC.noAud = track ? 0 : 1;
        /* الصوت بيدخل المسجّل على طول من غير Web Audio — نفس مسار مسجّل الرومات اللي صوته نضيف */
        if (track) { try { track.enabled = true; } catch (e) {} out = out.concat([track]); }
        var built = recBuild(new MediaStream(out));
        if (!built) { lecFail("التسجيل مش اشتغل على الجهاز ده"); return; }
        var mr = built.mr; LEC.mr = mr; LEC.mt = built.mt;
        mr.ondataavailable = function (e) { if (e.data && e.data.size) { LEC.lastD = Date.now(); LEC.starve = 0; lecFeed(e.data); } };
        mr.onerror = function (ev) { var er = (ev && (ev.error || (ev.target && ev.target.error))) || {}; LEC.err = er.name || "err"; };
        mr.onstop = function () { clearInterval(LEC.tick); LEC.tick = null; lecFlush(); };
        mr.start(1000);
        LEC.on = 1;
        try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { LEC.wl = w; }).catch(function () {}); } catch (e) {}
        LEC.lastD = Date.now();
        LEC.tick = setInterval(function () { lecDraw(); lecPaint(); }, 66);
        try { clearInterval(LEC.wd); LEC.wd = setInterval(function () {
          if (!LEC.on) return;
          if (LEC.lastD && Date.now() - LEC.lastD > 12000 && !LEC.starve) { LEC.starve = 1; toast("التسجيل مش بياخد فريمات — أوقف وابدأ من تاني", true); }
        }, 8000); } catch (e) {}
        lecDraw(); recSend(1); lecPaint();
        toast(LEC.noAud ? (K.host ? "المحاضرة بدأت — بس مفيش صوت! شغّل المايك" : "المحاضرة بدأت — مش لاقي صوت المحاضر، اتأكد إن مايكه شغال") : "المحاضرة بدأت والتسجيل شغال · استخدم سماعات", LEC.noAud ? true : false);
      } catch (e) { lecFail("التسجيل مش اشتغل على الجهاز ده"); }
    });
  }

  function lecFeed(b) {
    LEC.buf.push(b); LEC.bufN += b.size; LEC.size += b.size;
    while (LEC.bufN >= LCH) {
      var all = new Blob(LEC.buf, { type: LEC.mt || "video/webm" });
      var part = all.slice(0, LCH), rest = all.slice(LCH);
      LEC.buf = rest.size ? [rest] : []; LEC.bufN = rest.size;
      lecQueue(part, 0);
    }
  }

  function lecQueue(b, final) {
    var seq = LEC.seq++;
    LEC.q.push({ seq: seq, b: b, final: final ? 1 : 0, tries: 0 });
    try { rput("lc", { s: LEC.id, n: seq, b: b }).catch(function () {}); } catch (e) {}
    lecPump();
  }

  function lecPump() {
    if (!LEC.id) return;
    if (LEC.upBusy || !LEC.q.length) { lecMaybeDone(); return; }
    var it = LEC.q[0];
    LEC.upBusy = 1;
    lecB64(it.b).then(function (b64) {
      var cb1 = { lecture: "chunk", tk: token(), id: LEC.id, seq: it.seq, b64: b64, final: it.final };
      var ak1 = lecAdm(); if (ak1) cb1.at = ak1;
      return api(cb1);
    }).then(function (j) {
      LEC.upBusy = 0;
      if (j && j.ok) {
        if (j.done && j.yt) LEC.yt = j.yt;
        if (j.next) LEC.sent = j.next;
        LEC.q.shift(); lecDel(it.seq);
        LEC.err = ""; LEC.tries = 0; LEC.pend = 0;
        lecPaint(); lecPump();
      } else {
        it.tries++;
        LEC.err = (j && (j.msg || j.error)) || "net";
        if (it.tries < 8) setTimeout(lecPump, Math.min(30000, 1000 * Math.pow(2, it.tries)));
        else { LEC.pend = 1; lecPaint(); }
      }
    }).catch(function () {
      LEC.upBusy = 0; it.tries++;
      LEC.err = "net";
      if (it.tries < 8) setTimeout(lecPump, Math.min(30000, 1000 * Math.pow(2, it.tries)));
      else { LEC.pend = 1; lecPaint(); }
    });
  }

  function lecStop(then) {
    if (!LEC.on) { if (then) then(1); return; }
    LEC.stopping = 1; LEC.doneCb = then || null;
    recSend(0);
    lecPaint();
    try { if (LEC.mr && LEC.mr.state !== "inactive") LEC.mr.stop(); else lecFlush(); } catch (e) { lecFlush(); }
    setTimeout(function () { if (LEC.on) lecFlush(); }, 3000);
  }

  function lecFlush() {
    LEC.on = 0;
    clearInterval(LEC.tick); LEC.tick = null; clearInterval(LEC.wd); LEC.wd = null;
    try { if (LEC.wl) { LEC.wl.release(); LEC.wl = null; } } catch (e) {}
    try { if (LEC.ac) LEC.ac.close(); } catch (e) {} LEC.ac = null;
    try { if (LEC.own) LEC.own.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} LEC.own = null;
    LEC.dur = Math.round((Date.now() - LEC.t0) / 1000);
    if (LEC.bufN > 0) {
      var b = new Blob(LEC.buf, { type: LEC.mt || "video/webm" });
      LEC.buf = []; LEC.bufN = 0; lecQueue(b, 1);
    } else if (LEC.q.length) { LEC.q[LEC.q.length - 1].final = 1; }
    lecPaint(); lecPump(); lecMaybeDone();
  }

  function lecMaybeDone() {
    if (!LEC.stopping || LEC.finishing || LEC.upBusy || LEC.q.length) return;
    if (!LEC.seq) { lecFail("التسجيل مطلعش أي بيانات — مفيش محاضرة اتحفظت"); return; }
    LEC.finishing = 1;
    var fb = { lecture: "finish", tk: token(), id: LEC.id, dur: LEC.dur, n: (K.name || LEC.name || ""), title: (K.name || LEC.name || "") };
    var ak2 = lecAdm(); if (ak2) fb.at = ak2;
    api(fb).then(function (j) {
      LEC.finishing = 0;
      var cb = LEC.doneCb; LEC.doneCb = null;
      if (j && j.ok && j.yt) {
        LEC.saved = 1; LEC.yt = j.yt; LEC.pend = 0; LEC.stopping = 0;
        toast("تم حفظ المحاضرة في «الشروحات» ✓");
        lecPaint();
        if (cb) cb(1);
      } else {
        LEC.pend = 1; LEC.err = (j && (j.msg || j.error)) || "net";
        toast("التسجيل محفوظ على الجهاز بس الرفع ماكملش — من «إعادة الرفع» تكمّله", true);
        lecPaint();
        if (cb) cb(0);
      }
    }).catch(function () {
      LEC.finishing = 0; LEC.pend = 1;
      var cb2 = LEC.doneCb; LEC.doneCb = null;
      lecPaint(); if (cb2) cb2(0);
    });
  }

  function lecFail(msg) {
    LEC.on = 0; LEC.stopping = 0;
    clearInterval(LEC.tick); LEC.tick = null;
    try { if (LEC.mr && LEC.mr.state !== "inactive") LEC.mr.stop(); } catch (e) {}
    try { if (LEC.ac) LEC.ac.close(); } catch (e) {} LEC.ac = null;
    try { if (LEC.own) LEC.own.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} LEC.own = null;
    if (LEC.id) { var xb = { lecture: "fail", tk: token(), id: LEC.id, msg: msg || "" }; var ak3 = lecAdm(); if (ak3) xb.at = ak3; api(xb); }
    LEC.err = msg || "";
    var cb = LEC.doneCb; LEC.doneCb = null;
    toast(msg || "التسجيل وقف", true);
    lecPaint();
    if (cb) cb(0);
  }

  /* استكمال رفع محاضرة موجودة على الجهاز */
  function lecResume() {
    var id = LEC.rid || LEC.id;
    if (!id) { toast("مفيش تسجيل محفوظ على الجهاز", true); return; }
    var sb = { lecture: "status", tk: token(), id: id };
    var ak4 = lecAdm(); if (ak4) sb.at = ak4;
    api(sb).then(function (j) {
      if (!j || !j.ok) { toast("مش قادر أوصل للسيرفر — جرّب لما النت يرجع", true); return; }
      var nseq = j.nseq || 0;
      return rdb().then(function (d) {
        return new Promise(function (ok) {
          var rq = d.transaction("lc", "readonly").objectStore("lc").getAll();
          rq.onsuccess = function () { ok((rq.result || []).filter(function (r) { return String(r.s) === String(id); })); };
          rq.onerror = function () { ok([]); };
        });
      }).then(function (rows) {
        rows.sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
        var todo = rows.filter(function (r) { return (r.n || 0) >= nseq; });
        if (!todo.length) { toast("مفيش أجزاء جديدة تترفع", true); return; }
        LEC.id = id; LEC.q = []; LEC.seq = nseq; LEC.recover = 0; LEC.pend = 0; LEC.stopping = 1; LEC.saved = 0;
        todo.forEach(function (r, i) { LEC.q.push({ seq: r.n, b: r.b, final: (i === todo.length - 1) ? 1 : 0, tries: 0 }); LEC.seq = Math.max(LEC.seq, r.n + 1); });
        lecPaint(); lecPump();
        toast("بكمّل رفع المحاضرة…");
      });
    }).catch(function () { toast("مش قادر أوصل للسيرفر", true); });
  }

  function lecCheckLive() {
    if (!K.code || !token()) return;
    api({ lecture: "live", tk: token(), c: K.code }).then(function (j) {
      if (!j || !j.ok) return;
      LEC.live = j.on ? 1 : 0; LEC.liveN = j.host || "";
      lecPaint();
    }).catch(function () {});
  }

  function lecRecover() {
    try {
      rdb().then(function (d) {
        var rq = d.transaction("lc", "readonly").objectStore("lc").getAll();
        rq.onsuccess = function () {
          var rows = rq.result || [];
          if (!rows.length || LEC.on) return;
          var ids = {};
          rows.forEach(function (r) { if (r && r.s) ids[r.s] = 1; });
          var keys = Object.keys(ids);
          if (!keys.length) return;
          LEC.rid = keys[keys.length - 1];
          if (K.host) { LEC.recover = 1; lecPaint(); }
        };
        rq.onerror = function () {};
      }).catch(function () {});
    } catch (e) {}
  }

  function lecInit() {
    lecBarEl();
    var rh = document.querySelector("#rms-app .rms-rh");
    if (rh && !$("rms-lec")) {
      var b = document.createElement("button");
      b.id = "rms-lec"; b.type = "button"; b.className = "rms-ho"; b.title = "بدء المحاضرة والتسجيل";
      b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0"/><path d="M12 17v4"/></svg>';
      b.onclick = function () { if (LEC.on) lecStop(); else lecStart(); };
      var rec0 = $("rms-rec");
      if (rec0 && rec0.parentNode) rec0.parentNode.insertBefore(b, rec0); else if (rh.querySelector(".t")) rh.insertBefore(b, rh.querySelector(".t")); else rh.appendChild(b);
      if (!K.host && lecAdm()) { b.classList.remove("rms-ho"); b.style.display = "flex"; }
    }
    lecPaint();
    lecCheckLive();
    try { clearInterval(LEC.liveT); LEC.liveT = setInterval(lecCheckLive, 60000); } catch (e) {}
    setTimeout(lecRecover, 1800);
  }

  /* ---------- wiring ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("#rms-chtog,.rms-chtog") : null;
    if (!t) return;
    try { t.onclick = null; } catch (e0) {}
    var ap = document.getElementById("rms-app"); if (!ap) return;
    ap.classList.toggle("chc");
    setTimeout(function () { try { fit(); if (mode() === "file") { fileFit(); drawFile(); } else redraw(); vwTell(true); } catch (e1) {} }, 80);
  }, true);
  function wire() {
    var ct0 = $("rms-chtog"); if (ct0 && !ct0._w) { ct0._w = 1; ct0.onclick = function () { var ap = $("rms-app"); if (!ap) return; ap.classList.toggle("chc"); setTimeout(function () { try { fit(); if (mode() === "file") { fileFit(); drawFile(); } else redraw(); vwTell(true); } catch (e) {} }, 80); }; }
    var rb0=$("rms-back"), sh0=$("rms-share"); if(rb0&&sh0&&sh0.parentNode!==rb0.parentNode){ rb0.parentNode.insertBefore(sh0, rb0); }
    if(!$("rms-imgview")){ var iv=document.createElement("div"); iv.id="rms-imgview"; iv.innerHTML='<button class="x" id="rms-imgx">×</button><img id="rms-imgel" alt=""><div class="who" id="rms-imgwho"></div>'; $("rms-root").appendChild(iv); }
    if(!$("rms-imgfile")){ var fi=document.createElement("input"); fi.type="file"; fi.id="rms-imgfile"; fi.accept="image/*"; fi.style.display="none"; fi.onchange=onImgPick; $("rms-root").appendChild(fi); }
    var ib=$("rms-imgbtn"); if(ib) ib.onclick=pickImg;
    if(!$("rms-pdfview")){
      var pv=document.createElement("div"); pv.id="rms-pdfview";
      pv.innerHTML='<div class="rms-pdfbar"><button class="x" id="rms-pdfx">×</button><span id="rms-pdfname"></span><span id="rms-pdfpg"></span><button class="x" id="rms-pdfup" title="ملف تاني"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/></svg></button></div><div class="rms-pdfwrap" id="rms-pdfwrap"><canvas id="rms-pdfcv"></canvas></div><div class="rms-fnav"><button id="rms-pdfprev">‹</button><button id="rms-pdfzo">−</button><button id="rms-pdfzi">+</button><button id="rms-pdfnext">›</button></div>';
      (document.body||document.documentElement).appendChild(pv);
      var pst=document.createElement("style");
      pst.textContent = "#rms-pdfview{position:fixed;inset:0;z-index:140;background:rgba(8,10,14,.98);display:none;flex-direction:column}#rms-pdfview.on{display:flex}#rms-pdfbar{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 8px;color:#e8eef6;font-size:12px;font-weight:700}#rms-pdfbar .x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}#rms-pdfname{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.9}#rms-pdfpg{opacity:.75;font-variant-numeric:tabular-nums}#rms-pdfwrap{flex:1;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:6px}#rms-pdfcv{background:#fff;border-radius:8px;box-shadow:0 18px 40px -18px #000}#rms-pdfnav{display:flex;gap:10px;justify-content:center;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 12px)}#rms-pdfnav button{min-width:46px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#e8f0f8;font-size:18px;font-weight:800;cursor:pointer}";
      document.head.appendChild(pst);
    }
    if(!$("rms-pdffile")){ var pf=document.createElement("input"); pf.type="file"; pf.id="rms-pdffile"; pf.accept="application/pdf"; pf.style.display="none"; pf.onchange=onPdfPick; $("rms-root").appendChild(pf); }
    var pb=$("rms-pdfbtn"); if(pb) pb.onclick=pdfOpenRoom;
    var fb=$("rms-follow");
    if(fb){ if(K.host){ fb.style.display="none"; } else {
      var paintF=function(){ fb.classList.toggle("off", !K.follow); fb.title = K.follow ? "بتتابع عرض صاحب الروم — دوس توقف المتابعة" : "المتابعة مقفولة — دوس تتابع عرض صاحب الروم"; fb.style.opacity = K.follow ? "1" : ".45"; };
      paintF();
      fb.onclick=function(){ K.follow = K.follow ? 0 : 1; try { localStorage.setItem("eg_rms_follow", K.follow ? "1" : "0"); } catch (e) {} paintF(); toast(K.follow ? "بتتابع عرض صاحب الروم" : "وقفت المتابعة — التنقل بيدك"); if (K.follow && K.lastVw) vwApply(K.lastVw); };
    } }
    var plb=$("rms-platbtn"); if(plb) plb.onclick=platPick;
    var px=$("rms-pdfx"); if(px) px.onclick=function(){ pdfClose(K.host ? true : false); };
    var md=$("rms-mode");
    if(md) Array.prototype.forEach.call(md.querySelectorAll("[data-mode]"), function(b){
      b.onclick=function(){ var m9=b.getAttribute("data-mode");
        if(m9==="file" && !(K.pdf && K.pdf.pages)){ if(K.host){ platPick(); return; } K.mode="file"; paintMode(); drawFile(); pdfOpenRoom(); return; }
        K.mode=m9; if (m9 === "file") fileFit(); paintMode(); redraw(); vwTell(true);
      };
    });
    var ppv=$("rms-pprev"), pnx=$("rms-pnext"), pcl=$("rms-pcls");
    if(ppv) ppv.onclick=function(){ pdfGo(pdfState().pg - 1); };
    if(pnx) pnx.onclick=function(){ pdfGo(pdfState().pg + 1); };
    if(!window.__rmsKeyNav){ window.__rmsKeyNav=1; document.addEventListener("keydown", function(e){ try { if (mode() !== "file" || !K.pdf || !K.pdf.pages) return; var tg=e.target; if (tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return; if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); pdfGo(pdfState().pg - 1); } else if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); pdfGo(pdfState().pg + 1); } } catch (x) {} }); }
    if(pcl) pcl.onclick=function(){ pdfClose(true); };
    var pu=$("rms-pdfup"); if(pu) pu.onclick=pdfPick;
    var ppr=$("rms-pdfprev"); if(ppr) ppr.onclick=function(){ pdfGo(pdfState().pg-1); };
    var pnx=$("rms-pdfnext"); if(pnx) pnx.onclick=function(){ pdfGo(pdfState().pg+1); };
    var pzi=$("rms-pdfzi"); if(pzi) pzi.onclick=function(){ var P=pdfState(); P.scale=Math.min(3,(P.scale||1)*1.25); pdfRender(); };
    var pzo=$("rms-pdfzo"); if(pzo) pzo.onclick=function(){ var P=pdfState(); P.scale=Math.max(.25,(P.scale||1)/1.25); pdfRender(); };
    var ix=$("rms-imgx"); if(ix) ix.onclick=function(){ hideImg(K.host?true:false); };
    mkInit(); recInit();
    $("rms-back").onclick = leaveRoom;
        var endB = $("rms-end");
    if (endB) {
      var endBusy = 0;
      var finishClose = function () {
        endBusy = 0;
        toast("\u0627\u0644\u0631\u0648\u0645 \u0627\u062a\u0642\u0641\u0644");
        try { if (K.ch) K.ch.send({ type: "broadcast", event: "closed", payload: { c: K.code } }); } catch (e) {}
        setTimeout(function () { closeAll(); showList(); }, 250);
      };
      var doClose = function (attempt) {
        var cd = K.code;
        if (!cd) { endBusy = 0; endB.disabled = false; return; }
        endBusy = 1; endB.disabled = true;
        var retry = function () {
          if (attempt >= 1) {
            endBusy = 0; endB.disabled = false;
            toastAct("\u0645\u0642\u062f\u0631\u062a\u0634 \u0623\u0642\u0641\u0644 \u0627\u0644\u0631\u0648\u0645 \u2014 \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a", "\u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a", function () { doClose(0); });
            return;
          }
          setTimeout(function () { doClose(attempt + 1); }, 1200);
        };
        api({ room: "close", tk: token(), c: cd }).then(function (j) {
          if (j && j.error === "gone") { try { rmsForget(cd); } catch (e) {} finishClose(); return; }
          if (!(j && j.ok)) { retry(); return; }
          api({ room: "join", tk: token(), c: cd, k: "" }).then(function (v) {
            if (v && v.ok) { retry(); return; }
            finishClose();
          }, function () { finishClose(); });
        }, function () { retry(); });
      };
      endB.onclick = function () {
        if (!K.host || endBusy) return;
        endB.disabled = true;
        var lcMsg = LEC.on ? "\u062a\u0642\u0641\u0644 \u0627\u0644\u0631\u0648\u0645\u061f \u0647\u0646\u0642\u0641\u0644 \u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0648\u0646\u0631\u0641\u0639 \u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0629 \u0642\u0628\u0644 \u0645\u0627 \u064a\u062a\u0642\u0641\u0644 \u0627\u0644\u0631\u0648\u0645." : "\u062a\u0642\u0641\u0644 \u0627\u0644\u0631\u0648\u0645 \u0644\u0643\u0644 \u0627\u0644\u0644\u064a \u0641\u064a\u0647\u061f \u0645\u0641\u064a\u0634 \u0645\u062d\u0627\u0636\u0631\u0629 \u0628\u062a\u062a\u0633\u062c\u0644 \u062f\u0644\u0648\u0642\u062a\u064a \u2014 \u0645\u0634 \u0647\u064a\u062a\u062d\u0641\u0638 \u0623\u064a \u0641\u064a\u062f\u064a\u0648.";
        askOk(lcMsg, function () {
          if (LEC.on) {
            toast("\u0628\u0646\u062d\u0641\u0638 \u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0629 \u0627\u0644\u0623\u0648\u0644\u2026");
            lecStop(function (ok) {
              if (!ok) toast("\u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643 \u0648\u0644\u0633\u0647 \u0645\u0627\u062a\u0631\u0641\u0639\u0634 \u2014 \u0627\u0631\u0641\u0639\u0647 \u0645\u0646 \u00ab\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0631\u0641\u0639\u00bb", true);
              doClose(0);
            });
          } else doClose(0);
        }, function () { endB.disabled = false; });
      };
    }
    $("rms-send").onclick = sendChat;
    $("rms-msg").onkeydown = function (e) { if (e.key === "Enter") sendChat(); };
    var mcEl = $("rms-msg"), mcN = $("rms-mcnt");
    if (mcEl && mcN) { var mcUpd = function () { mcN.textContent = String(mcEl.value.length); mcN.style.color = mcEl.value.length > 1800 ? "#f87171" : "#8d98a6"; }; mcEl.addEventListener("input", mcUpd); mcUpd(); }
    $("rms-mic").onclick = toggleMic;
    var ma = $("rms-muteall"); if (ma) ma.onclick = function () { if (!K.host) return; HM = !HM; api({ room: "mute", tk: token(), c: K.code, u: "all", on: HM ? 1 : 0 }); if (K.ch) K.ch.send({ type: "broadcast", event: "muteall", payload: { by: K.uid, on: HM ? 1 : 0 } }); ma.classList.toggle("on", HM); toast(HM ? "اتكتم الكل" : "اتفتحت المايكات"); };
    var cl9 = $("rms-chatlock"); if (cl9) cl9.onclick = function () { if (!K.host) return; HC = !HC; try { if (K.code) localStorage.setItem("eg_rms_cl_" + K.code, HC ? "1" : "0"); } catch (e) {} paintChatLockBtn(); if (K.ch) { try { K.ch.send({ type: "broadcast", event: "chatlock", payload: { by: K.uid, c: K.code, on: HC ? 1 : 0 } }); } catch (e) {} } try { track(); } catch (e) {} toast(HC ? "قفلت شات الطلبة — مش هيكتبوا" : "فتحت شات الطلبة — يقدروا يكتبوا"); };
    var pt9 = $("rms-ptoggle"); if (pt9) pt9.onclick = function () { if (!K.host) return; $("rms-root").classList.toggle("rms-nopanel"); };
    $("rms-share").onclick = share;
    Array.prototype.forEach.call(document.querySelectorAll(".rms-tile"), function (b) {
      b.onclick = function () {
        var a = b.getAttribute("data-act");
        if (a === "leave") { leaveRoom(); return; }
        if (a === "people") { peopleSheet(); return; }
        if (a === "chat") { if (window.matchMedia && matchMedia("(max-height:560px)").matches) { var ap = $("rms-app"); if (ap) { ap.classList.toggle("lchat"); var ii = $("rms-msg"); if (ap.classList.contains("lchat") && ii) { setTimeout(function () { try { ii.focus(); } catch (e) {} }, 60); } return; } } var i = $("rms-msg"); if (i) i.focus(); return; }
        if (a === "pen" || a === "eraser") { K.tool = a; }
        if (a === "board") { K.tool = "hand"; }
        Array.prototype.forEach.call(document.querySelectorAll(".rms-tile"), function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        drawStrip();
      };
    });
  }
  function share() {
    if (!K.code) return;
    var u = location.origin + location.pathname + "?room=" + K.code + (K.key ? "&k=" + K.key : "");
    var done = function () { toast("اتنسخ — ابعته لصحابك"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done).catch(function () { openSheet('<h5>لينك الروم</h5><input id="rms-lnk" value="' + esc(u) + '" readonly>'); });
    else openSheet('<h5>لينك الروم</h5><input id="rms-lnk" value="' + esc(u) + '" readonly>');
  }
  function dgCt(v) { return v === "wifi" ? "واي فاي" : v === "cell" ? "داتا" : "غير معروف"; }
  function dgQ(ms) { if (ms == null || !isFinite(ms)) return { t: "\u2014", c: "u" }; if (ms < 200) return { t: "نت سريع", c: "f" }; if (ms <= 450) return { t: "نت متوسط", c: "m" }; return { t: "نت بطيء", c: "s" }; }
  function dgHtml(q, mid, heard) { return '<b class="dgq ' + q.c + '">' + q.t + "</b> \u00b7 " + mid + " \u00b7 " + heard; }
  function dgRx(v) { return v === "ok" ? "بيسمع" : v === "no" ? "مش سامع" : "—"; } function micTxt(p) { var m = micMs(p); return m === 3 ? "مستقبل فقط" : m === 0 ? "مايك مش متاح" : m === 1 ? "مايك مقفول" : "مايك مفتوح"; } function micMs(p) { if (!p) return 1; if (p.ms != null) return Number(p.ms); return p.mic === false ? 1 : 2; } function micLbl(p) { var m = micMs(p); return m === 3 ? "مستقبل فقط" : m === 0 ? "مايك مش متاح" : m === 1 ? "مايك مقفول" : "المايك مفتوح"; } function micState() { if (K.ro) return 3; if (K.micAvail === false) return 0; if (!K.micOn) return 1; var live = false; try { (K.stream && K.stream.getAudioTracks ? K.stream.getAudioTracks() : []).forEach(function (t) { if (t.enabled && t.readyState === "live") live = true; }); } catch (e2) {} return live ? 2 : 1; }
  function hostUid() { var h = ""; (K.presence || []).forEach(function (x) { if (x.host) h = x.id; }); return h; }
  var HG = 0, HGs = 0, HGt = 0, HGl = 0, HGlAt = 0;
  function hgShow(soft) {
    var el = $("rms-hgone");
    if (!el) {
      try {
        el = document.createElement("div");
        el.id = "rms-hgone";
        el.innerHTML = "<span></span><button type=\"button\" id=\"rms-hgback\">ارجع للقائمة</button>";
        ($("rms-app") || document.body).appendChild(el);
        var b9 = el.querySelector("#rms-hgback");
        if (b9) b9.onclick = function () { try { rmsForget(K.code); } catch (e) {} try { closeAll(true); } catch (e) {} showList(); };
      } catch (e) { el = null; }
    }
    var sp = el && el.querySelector("span");
    var msg = soft ? "صاحب الروم خرج — بنستنى رجوعه…" : "صاحب الروم خرج — مفيش حد بيدير السبورة";
    if (sp && sp.textContent !== msg) sp.textContent = msg;
    HGs = soft ? 1 : 0;
    if (!HG) { HG = 1; try { avChip(false); } catch (e) {} }
  }
  function hgHide() { HG = 0; HGs = 0; var el = $("rms-hgone"); if (el && el.parentNode) el.parentNode.removeChild(el); }
  function connType() {
    try {
      var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!c) return "?";
      var t = String(c.type || "");
      if (t === "wifi") return "wifi";
      if (t === "cellular") return "cell";
      return "?";
    } catch (e) { return "?"; }
  }
  function rxSample() {
    if (K.host || !K.open) return;
    var hid = hostUid(), ks = Object.keys(K.pcs || {});
    var pc = hid ? K.pcs[hid] : (ks.length === 1 ? K.pcs[ks[0]] : null);
    if (!pc) { if (K.rx !== "none") { K.rx = "none"; track(); } return; }
    var hasTrack = false;
    try { (pc.getReceivers() || []).forEach(function (r) { if (r.track && r.track.kind === "audio") hasTrack = true; }); } catch (e) {}
    pc.getStats().then(function (rep2) {
      var inb = null;
      rep2.forEach(function (r) { if (r.type === "inbound-rtp" && (r.kind === "audio" || r.mediaType === "audio")) inb = r; });
      var t = Date.now(), pv = pc.__rx, bps = 0;
      if (inb && pv && pv.bytes != null && inb.bytesReceived != null && t > pv.t) bps = (inb.bytesReceived - pv.bytes) * 8 / (t - pv.t);
      var lvl = inb && inb.audioLevel != null ? inb.audioLevel : 0;
      pc.__rx = { t: t, bytes: inb ? inb.bytesReceived : null };
      var hmic = true;
      (K.presence || []).forEach(function (x) { if (x.host) hmic = x.mic !== false; });
      var nx = (bps > 0 || lvl > 0) ? "ok" : (hmic ? "no" : "none");
      if (nx !== K.rx) { K.rx = nx; track(); }
    }).catch(function () {});
  }
  function heardTxt(id, ab) {
    K.audPrev = K.audPrev || {}; K.audOk = K.audOk || {};
    var now = Date.now(), prev = K.audPrev[id];
    if (ab == null) { K.audPrev[id] = { b: null, t: now }; return (K.audOk[id] && now - K.audOk[id] < 4000) ? "صوته واصل" : "—"; }
    if (prev && prev.b != null && now - prev.t > 900) {
      var _dt = now - prev.t, _d = ab - prev.b;
      if (_d > 0 && (_d * 1000 / _dt) >= 800) K.audOk[id] = now;
    }
    K.audPrev[id] = { b: ab, t: now };
    if (K.audOk[id] && now - K.audOk[id] < 4500) return "صوته واصل";
    return prev ? "صوته واقف" : "—";
  }
  function srvPing() {
    var t0 = Date.now();
    return api({ room: "count", tk: token() }).then(function (j) { return (j && j.ok) ? (Date.now() - t0) : null; }).catch(function () { return null; });
  }
  function dgPoll() { if (!K.host) return; if (K.dgIv) return;
    K.dgIv = setInterval(function () {
      var rows = document.querySelectorAll("[data-dg]");
      if (!rows.length) { clearInterval(K.dgIv); K.dgIv = null; return; }
      Array.prototype.slice.call(rows, 0, 40).forEach(function (el) {
        var id = el.getAttribute("data-dg"), pc = K.pcs[id], pr = null;
        (K.presence || []).forEach(function (x) { if (x.id === id) pr = x; });
        var ct = dgCt(pr && pr.ct), rx = dgRx(pr && pr.rx), mt = micTxt(pr);
        if (!pc) {
          var tx2 = dgHtml(dgQ(K.srvMs == null ? null : K.srvMs), (K.srvMs ? ("سيرفر " + K.srvMs + "ms") : "…"), esc(heardTxt(id, null)));
          K.dgTxt = K.dgTxt || {}; K.dgTxt[id] = tx2;
          el.innerHTML = tx2;
          if (!K.srvMsT || Date.now() - K.srvMsT > 15000) { K.srvMsT = Date.now(); srvPing().then(function (v) { if (v != null) K.srvMs = v; }); }
          return;
        }
        pc.getStats().then(function (rep2) {
          var rtt = null, ab = null;
          rep2.forEach(function (r) {
            if (r.type === "candidate-pair" && r.currentRoundTripTime != null && (r.selected || r.nominated || r.state === "succeeded")) {
              if (rtt === null || r.selected || r.nominated) rtt = r.currentRoundTripTime;
            }
            if (r.type === "inbound-rtp" && (r.kind === "audio" || r.mediaType === "audio")) ab = (ab || 0) + (r.bytesReceived || 0);
          });
          var ms9 = rtt == null ? null : Math.round(rtt * 1000);
          var tx = dgHtml(dgQ(ms9), (ms9 == null ? "—" : ms9 + "ms"), esc(micMs(pr) === 2 ? heardTxt(id, ab == null ? 0 : ab) : "صوته واقف"));
          K.dgTxt = K.dgTxt || {}; K.dgTxt[id] = tx;
          el.innerHTML = tx;
        }).catch(function () { var tc = dgHtml(dgQ(null), "—", esc(heardTxt(id, null))); K.dgTxt = K.dgTxt || {}; K.dgTxt[id] = tc; el.innerHTML = tc; });
      });
    }, 2500);
  }
  function presencePrune() {
    if (!K.presence || !K.presence.length) return;
    if (Date.now() - (K.presT || 0) <= 6000) return;
    K.presence = [];
    try { renderPresence(); syncPeers(); peopleRefresh(); } catch (e) {}
  }
  function peopleRefresh() {
    if (!K.host || !K.peopleOpen) return;
    if (K.peopleT) { clearTimeout(K.peopleT); K.peopleT = 0; }
    K.peopleT = setTimeout(function () {
      K.peopleT = 0;
      if (!K.host || !K.peopleOpen) return;
      var ids = (K.presence || []).map(function (p) { return p && p.id ? p.id : ""; }).join("|");
      if (ids === K.peopleSig) { peopleMicUpdate(); return; }
      K.peopleSig = ids;
      try { peopleSheet(); } catch (e) {}
    }, 500);
  }
  function peopleMicUpdate() {
    Array.prototype.forEach.call(document.querySelectorAll("#rms-sheet [data-mic]"), function (n) {
      var id = n.getAttribute("data-mic"), pr = null;
      (K.presence || []).forEach(function (x) { if (x && x.id === id) pr = x; });
      if (!pr) return;
      var tx = micLbl(id === K.uid ? { ms: micState() } : pr);
      if (n.textContent !== tx) n.textContent = tx;
    });
  }
  function peopleSheet() {
    if (!K.host) { try { closeSheet(); } catch (e) {} toast("قايمة الأعضاء لصاحب الروم بس", true); return; }
    K.peopleOpen = 1; K.peopleSig = (K.presence || []).map(function (p) { return p && p.id ? p.id : ""; }).join("|");
    var list = (K.presence || []).slice();
    var selfIn = false;
    for (var li = 0; li < list.length; li++) { if (list[li] && list[li].id === K.uid) { selfIn = true; break; } }
    if (!selfIn) list.unshift({ id: K.uid, name: K.me, mic: K.micOn, ms: micState(), host: K.host ? 1 : 0, av: K.av });
    var hint = K.host ? '<div style="font-size:11px;color:#eef3f9;margin:-4px 0 10px">' + (list.length > 1 ? "تحت كل طالب تاني: جودة النت · البنج · الصوت واصل" : "مفيش حد تاني في الروم لسه — البيانات دي بتظهر تحت اسم كل طالب تاني") + "</div>" : "";
    openSheet(hint + "<h5>الأعضاء (" + list.length + ")</h5>" + list.map(function (p) {
      try {
        var row = '<div class="pr"><div class="rms-av' + (micMs(p) === 2 ? "" : " mute") + '">' + avImg(p.av, p.name) + "</div><div style='flex:1;color:#fff'>" + esc(p.name || "طالب") +
        (p.host ? ' <span class="rms-host">HOST</span>' : "") + (p.id && p.id !== K.uid ? '<div data-dg="' + esc(p.id) + '" style="font-size:10.5px;color:#eef3f9;margin-top:1px">' + ((K.dgTxt && K.dgTxt[p.id]) || '<b class="dgq u">—</b> · … · —') + '</div>' : "") + '</div><div style="font-size:11px;color:#eef3f9" data-mic="' + esc(p.id || "") + '">' + micLbl(p.id === K.uid ? { ms: micState() } : p) + "</div></div>";
        return row;
      } catch (e) {
        return '<div class="pr"><div class="rms-av">' + esc((p && p.name) || "طالب") + '</div><div style="flex:1;color:#fff">' + esc((p && p.name) || "طالب") + '</div></div>';
      }    }).join(""));
    try { dgPoll(); } catch (e) {}
  }

  /* ---------- platform file picker ---------- */
  function driveId(u) {
    var t = String(u || "");
    var m = t.match(/\/d\/([A-Za-z0-9_-]{10,})/) || t.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
    return m ? m[1] : "";
  }
  function platPreview(u, n) {
    var v = $("rms-pv");
    if (!v) {
      v = document.createElement("div"); v.id = "rms-pv";
      v.innerHTML = '<button class="x" aria-label="قفل">×</button><iframe allow="autoplay" referrerpolicy="no-referrer"></iframe>';
      document.body.appendChild(v);
      v.querySelector(".x").onclick = function () { platPreviewClose(true); };
    }
    var f = v.querySelector("iframe");
    f.src = "https://drive.google.com/file/d/" + driveId(u) + "/preview";
    v.classList.add("on");
    if (n) toast(n);
  }
  function platPreviewClose(bc) {
    var v = $("rms-pv");
    if (v) { v.classList.remove("on"); var f = v.querySelector("iframe"); if (f) f.src = "about:blank"; }
    if (bc && K.ch && K.host) K.ch.send({ type: "broadcast", event: "pv", payload: { cl: 1 } });
  }
  function platShare(id, nm) {
    if (K.ch) K.ch.send({ type: "broadcast", event: "pv", payload: { u: id, n: nm } });
    platPreview("https://drive.google.com/file/d/" + id + "/view", nm);
  }
  function platOpen(id, nm) {
    if (!K.code || !token() || !id) return;
    var P0 = pdfState();
    if (P0.doc && P0.did && P0.did === id) { toast("الملف ده مفتوح للروم بالفعل"); return; }
    var tClick = Date.now(), warnT = 0, warned = 0, pend = 1;
    pdfState().act = tClick;
    pcGet("did:" + id).then(function (r0) { if (r0 && r0.b && r0.b.byteLength > 1000 && (Date.now() - (r0.t || 0)) < 21600000) { var P1 = pdfState(); if (P1.doc && P1.did === id) return; P1.did = id; pdfShow(true); pdfLoad("cache:" + id, nm, 1); } }).catch(function () {});
    var armWarn = function () { warnT = setTimeout(function () { if (warned) return; var Pw = pdfState(), now = Date.now(), act = Pw.act || tClick; if (!pend && now - tClick > 45000 && now - act > 20000) { warned = 1; toast("الملف لسه بيجهز — استنى شوية", true); return; } if (now - tClick < 175000) armWarn(); }, 8000); };
    armWarn();
    toast("بجيب الملف…");
    api({ room: "pdf", tk: token(), c: K.code, op: "d", id: id, n: nm }).then(function (j) {
      if (j && j.ok) { pend = 0; toast("بفتح الملف…"); pdfState().act = Date.now(); pdfState().did = id; if (K.ch) K.ch.send({ type: "broadcast", event: "pd", payload: { up: 1 } }); pdfOpenRoom(); waitOpen(function (ok) { clearTimeout(warnT); if (ok) { toast("الملف اتفتح للروم"); } else if (!warned) { toast("الملف لسه بيجهز — استنى شوية", true); } else { toast("الملف لسه بيجهز — جرّب تفتحه تاني بعد شوية", true); } }, tClick); return; }
      clearTimeout(warnT); pend = 0;
      if (j && (j.error === "big" || j.error === "pdf")) { platShare(id, nm); toast(j.error === "big" ? "الملف كبير — بيتفتح بالعارض" : "الملف مش PDF — بيتفتح بالعارض", true); return; }
      toast("مش قادر أفتح الملف ده", true);
    });
  }
  function platVis(a) { return (a || []).filter(function (f) { return !(f && f.z && f.z > 52428800); }); }
  function platStep(sub) {
    var D = window.EG_DATA || [];
    var head = "<h5>افتح ملف من المنصة</h5>";
    if (!sub) {
      var rows = D.map(function (x, i) {
        return '<button class="plat-i" data-plat-s="' + i + '"><b>' + esc(x.name) + '</b><span style="font-size:10px;color:#8d98a6">' + esc(x.sub || "") + "</span></button>";
      }).join("");
      openSheet(head + '<div class="plat-l">' + (rows || '<div style="color:#8d98a6;font-size:12px">مفيش مواد</div>') + "</div>");
      Array.prototype.forEach.call(document.querySelectorAll("[data-plat-s]"), function (b) {
        b.onclick = function () { platStep(D[+b.getAttribute("data-plat-s")]); };
      });
      return;
    }
    var types = [["lec", "محاضرات"], ["sum", "ملخصات"], ["book", "كتب"], ["vid", "فيديوهات"]];
    var rows2 = types.map(function (t) {
      var arr = platVis(sub[t[0]]);
      return '<button class="plat-i" data-plat-t="' + t[0] + '"><b>' + t[1] + '</b><span style="font-size:10px;color:#8d98a6">' + arr.length + "</span></button>";
    }).join("");
    openSheet(head + '<div style="font-size:11px;color:#8d98a6;margin:-4px 0 8px">' + esc(sub.name) + '</div><div class="plat-l">' + rows2 + "</div>");
    Array.prototype.forEach.call(document.querySelectorAll("[data-plat-t]"), function (b) {
      b.onclick = function () {
        var arr = platVis(sub[b.getAttribute("data-plat-t")]);
        var rows3 = arr.map(function (f, i) {
          return '<button class="plat-i" data-plat-f="' + i + '"><b>' + esc(f.t || ("ملف " + (f.n || (i + 1)))) + "</b></button>";
        }).join("");
        openSheet("<h5>" + esc(sub.name) + '</h5><div class="plat-l">' + (rows3 || '<div style="color:#8d98a6;font-size:12px">مفيش ملفات</div>') + "</div>");
        Array.prototype.forEach.call(document.querySelectorAll("[data-plat-f]"), function (c) {
          c.onclick = function () {
            var f = arr[+c.getAttribute("data-plat-f")]; if (!f) return;
            var id = driveId(f.u), nm = String(f.t || sub.name).slice(0, 60);
            if (!id) { if (f.u) window.open(f.u, "_blank"); else toast("الملف مش متاح", true); return; }
            closeSheet();
            platOpen(id, nm);
          };
        });
      };
    });
  }
  function platPick() {
    if (!K.host) { toast("دي لصاحب الروم بس", true); return; }
    platStep(null);
  }

  /* ---------- close ---------- */
  var HS = false;
  function pushH() { try { if (!HS) { history.pushState({ rms: 1 }, "", location.href); HS = true; } } catch (_) {} }
  function backBtn() {
    var b = $("rms-backbtn");
    if (!b) {
      b = document.createElement("button"); b.id = "rms-backbtn"; b.type = "button";
      b.innerHTML = "<i></i> ارجع للروم";
      b.onclick = function () { roomShow(); };
      document.body.appendChild(b);
    }
    return b;
  }
  function backShow(on) { try { backBtn().classList.toggle("on", !!on); } catch (e) {} }
  function roomShow() {
    if (!K.open) return;
    var r = $("rms-root"); if (r) r.classList.add("on");
    document.body.classList.add("rms-open");
    backShow(false);
  }
  function roomHide() {
    if (!K.open) return;
    var r = $("rms-root"); if (r) r.classList.remove("on");
    document.body.classList.remove("rms-open");
    backShow(true);
  }
  window.addEventListener("popstate", function () { if (!K.open) { if (HS) HS = false; return; } if (K.shLock && Date.now() - K.shLock < 700) { K.shLock = 0; K.sh = 0; return; } var sh = $("rms-sheet"); if (sh && sh.classList.contains("on")) { closeSheet(true); return; } if (K.code) { setTimeout(roomShow, 0); return; } HS = false; setTimeout(function () { closeAll(true); }, 0); });
  window.addEventListener("hashchange", function () { if (K.open) setTimeout(roomHide, 0); });
  function leaveRoom() {
    if (K.host) {
      askOk("انت صاحب الروم — لو خرجت الصلاحية هتفضل معاك والروم هيفضل مفتوح للطلاب. تأكد إنك عايز تخرج؟", function () { closeAll(); });
      return;
    }
    closeAll();
  }
  function closeAll(fromPop) {
    backShow(false);
    K.sh = 0; K.shLock = 0;
    try { if (REC.on) { REC.autosave = 1; recStop(); } } catch (_) {}
    if (HS && fromPop !== true) { HS = false; try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} }
    try { if (K.code && !K.host) api({ room: "leave", tk: token(), c: K.code }); } catch (_) {}
    try { if (K.ch && K.sb) K.sb.removeChannel(K.ch); } catch (_) {}
    K.ch = null;
    Object.keys(K.pcs).forEach(function (k) { try { K.pcs[k].close(); } catch (_) {} delete K.pcs[k]; });
    if (K.stream) { try { K.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} K.stream = null; }
    clearInterval(K.beat); clearInterval(K.clock); clearInterval(K.lst); K.lst = 0;
    try { clearInterval(LEC.liveT); LEC.liveT = 0; } catch (e) {}
    try { LEC.live = 0; LEC.liveN = ""; LEC.saved = 0; LEC.stopping = 0; } catch (e) {}
    try { if (K.pfast) { clearInterval(K.pfast); K.pfast = null; } } catch (_) {}
    try { if (K.chSlow) { clearTimeout(K.chSlow); K.chSlow = 0; } } catch (_) {}
    try { if (K.sbT) { clearTimeout(K.sbT); K.sbT = 0; } } catch (_) {}
    try { if (K.wk) { K.wk.terminate(); K.wk = null; } } catch (e) {}
    try { if (K.host && K.code) localStorage.removeItem("eg_rms_cl_" + K.code); } catch (e) {}
    K.code = null; K.chat = []; K.strokes = []; K.presence = []; K.drawing = false; K.cur = null;
    closeSheet();
    K.open = false; K.ent = 0;
    try { if (K.audIv) { clearInterval(K.audIv); K.audIv = null; } } catch (e) {}
    try { avChip(false); connChip(false); avPlayBtn(false); } catch (e) {}
    try { hgHide(); } catch (e) {} HGt = 0; HGl = 0; HGlAt = 0;
    var r = $("rms-root"); if (r) r.classList.remove("on");
    document.body.classList.remove("rms-open");
    var pv9 = $("rms-pdfview"); if (pv9) pv9.classList.remove("on");
    var iv9 = $("rms-imgview"); if (iv9) iv9.classList.remove("on");
    try { showList(); } catch (e) {}
  }

  /* ---------- entry button ---------- */
  function bootButton() {
    mount();
    var o = $("rms-btn"); if (o && o.parentNode) o.parentNode.removeChild(o);
    return true;
  }

  function refreshCount() {
    if (!window.ADMIN) return;
    try {
      api({ room: "count" }).then(function (j) {
        if (!j || !j.ok || typeof j.n !== "number") return;
        window.__rmN = j.n;
        try { document.querySelectorAll("#rmAdm").forEach(function (e) { e.textContent = j.n; }); } catch (e) {}
      }).catch(function () {});
    } catch (e) {}
  }
  window.__rmRefresh = refreshCount;

  function boot() {
    var m = location.search.match(/[?&]room=([a-z0-9]{4,10})/i);
    if (!m) return false;
    var k = (location.search.match(/[?&]k=([A-Za-z0-9]{8,64})/) || [])[1] || "";
    var code9 = m[1].toLowerCase(), n = 0, warned = 0;
    K.pend = code9;
    if (window.__rmsPendIv) { try { clearInterval(window.__rmsPendIv); } catch (e) {} }
    var iv = setInterval(function () {
      n++;
      if (K.open && K.code === code9) { clearInterval(iv); K.pend = ""; return; }
      if (who()) { clearInterval(iv); K.pend = ""; join(code9, k); return; }
      if (!warned && n >= 3) { warned = 1; try { toast("سجّل دخولك وهنفتحلك الروم على طول"); } catch (e) {} }
    }, 1000);
    window.__rmsPendIv = iv;
    return true;
  }

  window.__rmOpen = function () { if (!K.open) showList(); };
  window.addEventListener("pagehide", function () {
    try { if (K.host && K.code && K.ch) K.ch.send({ type: "broadcast", event: "hostleft", payload: { c: K.code } }); } catch (e) {}
  });
  window.ROOMS = { open: showList, join: join, boot: boot, button: bootButton, state: K, dbg: function () { return JSON.parse(JSON.stringify(DBG)); }, close: function () { try { if (K.open) roomHide(); } catch (e) {} }, closeSheet: closeSheet };

  if (!window.__RMS_BOOTED) {
    window.__RMS_BOOTED = 1;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var ok = false;
      try { ok = bootButton(); } catch (e) { ok = false; }
      if (ok) { try { boot(); } catch (e) {} try { refreshCount(); setInterval(refreshCount, 60000); } catch (e) {} clearInterval(t); return; }
      if (tries > 25) clearInterval(t);
    }, 1200);
  }
})();

/* short-screen fit for the room (<=820px tall) */
;(function(){try{if(document.getElementById("rms-short"))return;var st=document.createElement("style");st.id="rms-short";st.textContent="\n@media (max-height:820px){\n #rms-app{padding-top:calc(env(safe-area-inset-top,0px) + 4px)!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 4px)!important}\n #rms-app .rms-cavs{padding-bottom:4px}\n #rms-app .rms-av{width:28px;height:28px;font-size:11px}\n #rms-app .rms-tile{height:50px;gap:4px;font-size:10px}\n #rms-app .rms-sheet{padding:10px 10px 8px;margin:2px 10px 6px}\n #rms-app .rms-msgs{height:clamp(90px,14vh,150px)}\n #rms-app .rms-board{min-height:120px}\n}\n@media (max-height:700px){\n #rms-app .rms-tile{height:44px}\n #rms-app .rms-msgs{height:clamp(70px,12vh,120px)}\n #rms-app .rms-board{min-height:100px}\n}\n";document.head.appendChild(st);}catch(e){}})();

/* room page-lock styles */
;(function(){try{if(document.getElementById("rms-lockcss"))return;var st=document.createElement("style");st.id="rms-lockcss";st.textContent="\nbody.rms-open{overscroll-behavior:none!important}\n#rms-root{overscroll-behavior:contain}\n";document.head.appendChild(st);}catch(e){}})();

/* lock the page behind the room so it can't scroll (restores the scroll position on close) */
;(function(){
  var y=0, locked=false, obs=null;
  function lock(){ if(locked) return; try{ y=window.scrollY||document.documentElement.scrollTop||0; }catch(e){ y=0; }
    try{ var b=document.body; b.style.position="fixed"; b.style.top=(-y)+"px"; b.style.left="0"; b.style.right="0"; b.style.width="100%"; document.documentElement.style.overflow="hidden"; }catch(e){} locked=true; }
  function unlock(){ if(!locked) return;
    try{ var b=document.body; b.style.position=""; b.style.top=""; b.style.left=""; b.style.right=""; b.style.width=""; document.documentElement.style.overflow=""; }catch(e){}
    locked=false; try{ window.scrollTo(0,y); }catch(e){} }
  function sync(){ var on=false; try{ on=document.body.classList.contains("rms-open"); }catch(e){} if(on&&!locked) lock(); else if(!on&&locked) unlock(); }
  try{ obs=new MutationObserver(sync); obs.observe(document.body,{attributes:true,attributeFilter:["class"]}); }catch(e){}
  try{ document.addEventListener("DOMContentLoaded",sync); }catch(e){}
  setTimeout(sync,600); setTimeout(sync,2500);
  window.__rmsPageLock=sync;
})();

;(function(){try{if(document.getElementById('rms54'))return;var st=document.createElement('style');st.id='rms54';st.textContent=".rms-rh .rhpin{display:none}\n.rms-strip .czw{display:contents}\n/* v54 landscape */\n@media (pointer:coarse) and (max-height:560px),(orientation:landscape) and (max-height:560px) and (max-width:900px){\n#rms-app .rms-main{display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important}\n#rms-app .rms-stage{order:1!important;flex:1 1 auto!important;min-height:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}\n#rms-app .rms-board{flex:1 1 auto!important;min-height:0!important;max-height:none!important;height:auto!important}\n#rms-app.lchat .rms-chatcol{order:2!important;flex:0 0 auto!important;display:flex!important;flex-direction:column!important;max-height:124px!important}\n#rms-app.lchat .rms-msgs{flex:0 0 auto!important;height:80px!important;min-height:80px!important;max-height:80px!important;overflow-y:auto!important;margin:0 10px!important;padding:4px!important}\n#rms-app.lchat .rms-chatbar{flex:0 0 auto!important;height:40px!important;min-height:40px!important}\n#rms-app.lchat .rms-sheet{display:none!important}\n#rms-app .rms-rh .rhpin{display:flex!important;width:30px!important;height:30px!important;min-width:30px!important;padding:0!important;font-size:0!important;border-radius:9px!important}\n#rms-app .rms-rh .rhpin svg{width:15px!important;height:15px!important}\n#rms-app .rms-strip{position:relative!important}\n#rms-app .rms-strip.czo{flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:visible!important;max-height:44px!important;height:auto!important}\n#rms-app .rms-strip .czw{display:none!important;position:absolute!important;bottom:calc(100% + 6px)!important;left:6px!important;right:6px!important;flex-wrap:wrap!important;justify-content:center!important;align-items:center!important;gap:5px!important;padding:7px!important;background:rgba(18,22,28,.97)!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:14px!important;box-shadow:0 12px 26px rgba(0,0,0,.5)!important;z-index:30!important}\n#rms-app .rms-strip.czo .czw{display:flex!important}\n#rms-app .rms-strip .czw .czi{display:inline-flex!important}\n#rms-app .rms-strip .czw .div.czi{flex:0 0 100%!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;display:block!important}\n#rms-app .rms-strip .czw button{width:30px!important;height:30px!important;min-width:30px!important;border-radius:9px!important;font-size:11px!important}\n#rms-app .rms-strip .czw .sw{width:26px!important;height:26px!important;min-width:26px!important}\n#rms-app.lchat.chc .rms-chatcol{display:none!important}\n#rms-app.lchat.chc .rms-msgs,#rms-app.lchat.chc .rms-chatbar{display:none!important}\n#rms-app.lchat.chc .rms-sheet{display:flex!important;flex:0 0 auto!important;max-height:40px!important;padding:3px!important;margin:1px 8px!important}\n#rms-app.lchat:not(.chc) .rms-strip .czw{bottom:calc(100% + 98px)!important}\n}\n";document.head.appendChild(st)}catch(e){}})();
;(function(){try{
function pins(){try{var rh=document.querySelector('#rms-app .rms-rh'),sh=document.querySelector('#rms-app .rms-sheet');
 if(!rh||!sh||rh.querySelector('.rhpin'))return;
 ['leave','people'].forEach(function(a){var t=sh.querySelector('.rms-tile[data-act="'+a+'"]');if(!t)return;
  var b=document.createElement('button');b.type='button';b.className='rms-tile rhpin';b.setAttribute('data-pin',a);
  b.innerHTML=t.innerHTML;b.onclick=function(e){e.preventDefault();e.stopPropagation();t.click()};rh.appendChild(b)});}catch(e){}}
pins();

if(window.__czw)return;window.__czw=1;
function wrap(){try{var st=document.querySelector('#rms-app .rms-strip');if(!st||st.querySelector('.czw'))return;
 var items=[].slice.call(st.children).filter(function(e){return e.classList&&e.classList.contains('czi')});
 if(!items.length)return;var w=document.createElement('div');w.className='czw';st.insertBefore(w,items[0]);
 for(var i=0;i<items.length;i++)w.appendChild(items[i]);}catch(e){}}
wrap();pins();
try{new MutationObserver(function(){wrap();pins()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
}catch(e){}})();
