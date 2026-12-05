/* ===== ELGAML ELITE — Rooms v2 (standalone-derived, platform identity) ===== */
(function(){
if(window.ELGR2) return; window.ELGR2=1;
var SBU="https://otljbkumceaglyqnyxig.supabase.co";
var SBK="sb_publishable_zzwmu_3u4diJToLISyChuA_SE2tY39k";
var S={rooms:[],room:null,uid:"",name:"",av:1,isHost:false,ch:null,sb:null,stream:null,micOn:true,
  presence:[],peers:{},pcs:{},pendingIce:{},strokes:[],chat:[],tool:"pen",color:"#111827",size:4,
  layer:"board",file:null,filePage:0,poll:0,timer:0,drawing:false,cur:null,open:false};
var ico=function(id,n){n=n||18;return '<svg width="'+n+'" height="'+n+'" aria-hidden="true"><use href="#i-'+id+'"/></svg>';};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var initials=function(n){return (n||'؟').trim().charAt(0);};
function toast(msg,bad){var t=document.getElementById('r2toast');if(!t){t=document.createElement('div');t.id='r2toast';document.body.appendChild(t);}t.textContent=msg;t.className='on'+(bad?' bad':'');clearTimeout(t._t);t._t=setTimeout(function(){t.className='';},2600);}
function fmtDur(ms){var s=Math.max(0,Math.floor(ms/1000)),m=Math.floor(s/60),h=Math.floor(m/60);s%=60;m%=60;return (h?h+':':'')+(m<10&&h?'0':'')+m+':'+(s<10?'0':'')+s;}
function gas(o){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(o)}).then(function(r){return r.json();}).catch(function(){return {error:"net"};});}
var API=window.API||"";
function me(){var tk=(window.AX&&window.AX.tk)||"";S.uid=String(tk).split("|")[0].toLowerCase();S.name=(window.AX&&window.AX.nm)||"طالب";S.av=(window.AX&&window.AX.av)||1;return !!tk;}
function avu(n){return "avatars/av_"+("0"+(parseInt(n,10)||1)).slice(-2)+".webp";}
function sbLoad(){if(S.sbp)return S.sbp;S.sbp=import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(function(m){S.sb=m.createClient(SBU,SBK,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:60}}});return S.sb;}).catch(function(){return null;});return S.sbp;}
var SPRITE="<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><defs> <linearGradient id=\"gold\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff3c4\"/><stop offset=\".45\" stop-color=\"#e9c46a\"/><stop offset=\"1\" stop-color=\"#b07d24\"/></linearGradient> <symbol id=\"i-col\" viewBox=\"0 0 32 32\"><g fill=\"url(#gold)\"><rect x=\"7\" y=\"5\" width=\"18\" height=\"3.4\" rx=\"1.2\"/><rect x=\"9.5\" y=\"9.6\" width=\"13\" height=\"2\" rx=\"1\"/><rect x=\"10.6\" y=\"12.4\" width=\"10.8\" height=\"9.6\" rx=\"1\"/><rect x=\"9.5\" y=\"23\" width=\"13\" height=\"2\" rx=\"1\"/><rect x=\"7\" y=\"25.6\" width=\"18\" height=\"3.4\" rx=\"1.2\"/></g></symbol> <symbol id=\"i-chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14.5 6L8.5 12l6 6\"/></symbol> <symbol id=\"i-mic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"2.5\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5.5 11.5a6.5 6.5 0 0 0 13 0\"/><path d=\"M12 18v3.2M8.6 21.2h6.8\"/></symbol> <symbol id=\"i-micoff\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5.5A3 3 0 0 1 15 6v4.5\"/><path d=\"M5.5 11.5a6.5 6.5 0 0 0 10.4 5.1M18.5 11.5c0 .8-.14 1.6-.4 2.3\"/><path d=\"M12 18v3.2M8.6 21.2h6.8M4 4l16 16\"/></symbol> <symbol id=\"i-pen\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20.2l4.2-1.1L19.6 7.7a2.2 2.2 0 0 0-3.1-3.1L5.1 16z\"/><path d=\"M14.8 6.3l3 3\"/></symbol> <symbol id=\"i-high\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 15.5l8.2-9.2 3.2 3.2-9.2 8.2z\"/><path d=\"M9.5 15.5l-2.6 2.6M4 20.5h16\"/></symbol> <symbol id=\"i-eraser\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.4 15.6l6-6a1.8 1.8 0 0 1 2.5 0l3.5 3.5a1.8 1.8 0 0 1 0 2.5l-4.6 4.6H7.6z\"/><path d=\"M11 21.2h9\"/></symbol> <symbol id=\"i-board\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"13\" rx=\"2.2\"/><path d=\"M12 17v4M8 21h8\"/></symbol> <symbol id=\"i-file\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 2.8h7.2L19 7.6v13.6H7z\"/><path d=\"M14 2.8v5h5\"/></symbol> <symbol id=\"i-chat\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5.5h16v10.5H9.5L4 20z\"/></symbol> <symbol id=\"i-leave\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14.5 3.5h4.5v17h-4.5\"/><path d=\"M10 12H3.5M6.5 8.5L3 12l3.5 3.5\"/></symbol> <symbol id=\"i-plus\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M12 5v14M5 12h14\"/></symbol> <symbol id=\"i-undo\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8.5 7.5H4.5V3.5\"/><path d=\"M4.8 7.6a8 8 0 1 1-1.2 6.6\"/></symbol> <symbol id=\"i-users\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M2.8 20c0-3.4 2.8-5.6 6.2-5.6s6.2 2.2 6.2 5.6\"/><circle cx=\"17.4\" cy=\"9.2\" r=\"2.4\"/><path d=\"M16 14.6c2.9 0 5 1.9 5 4.6\"/></symbol> <symbol id=\"i-user\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"8\" r=\"3.4\"/><path d=\"M5 20c0-3.6 3.1-5.8 7-5.8s7 2.2 7 5.8\"/></symbol> <symbol id=\"i-x\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></symbol> <symbol id=\"i-send\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.5 12L20.5 4l-4 16-5.5-5.6z\"/></symbol> <symbol id=\"i-copy\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8.5\" y=\"8.5\" width=\"12\" height=\"12\" rx=\"2.4\"/><path d=\"M15.5 5.5H5.5a1 1 0 0 0-1 1v10\"/></symbol> <symbol id=\"i-zoom\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><circle cx=\"11\" cy=\"11\" r=\"6.6\"/><path d=\"M16 16l4.5 4.5M11 8.2v5.6M8.2 11h5.6\"/></symbol> </defs></svg>";
var CSS="/* ==========================================================================\n   ELGAML ELITE \u2014 Rooms  (direction 03 \u00b7 Liquid Chrome)\n   ========================================================================== */\n\n:root{\n  --bg:#0a0a0c; --ink:#eef2f7; --ink2:rgba(238,242,247,.45); --ink3:rgba(238,242,247,.28);\n  --line:rgba(255,255,255,.10);\n  --cyan:#8ef0ff; --gold:#ffd9a0; --pink:#ff9db5; --red:#ff5b7f;\n  --chrome:linear-gradient(150deg,#ffffff 0%,#c6d0db 14%,#7f8b99 32%,#eef5fb 50%,#9aa6b4 66%,#e3ebf3 82%,#7a8592 100%);\n  --metal:linear-gradient(180deg,#14151a,#0c0d10);\n  --r:16px;\n}\n*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}\nhtml,body{height:100%;}\nbody{\n  background:\n    radial-gradient(70% 44% at 78% -8%, rgba(185,244,255,.20), transparent 60%),\n    radial-gradient(60% 40% at 12% 6%, rgba(242,215,255,.14), transparent 62%),\n    radial-gradient(90% 60% at 50% 108%, rgba(120,150,190,.14), transparent 60%),\n    linear-gradient(180deg,#101116 0%,#0a0a0c 42%,#070709 100%);\n  background-attachment:fixed;\n  color:var(--ink); font-family:'PlexAr',system-ui,sans-serif; direction:rtl;\n  -webkit-font-smoothing:antialiased; overscroll-behavior-y:none;\n}\nbody:before{content:\"\";position:fixed;inset:0;pointer-events:none;opacity:.20;z-index:0;\n  background-image:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2'/></filter><rect width='140' height='140' filter='url(%23n)' opacity='.5'/></svg>\");}\n#r2app{position:relative;z-index:1;max-width:430px;margin:0 auto;min-height:100dvh;padding:0 16px calc(20px + env(safe-area-inset-bottom));}\n@media(min-width:520px){#r2app{padding-top:8px;}}\n\n/* ---------- atoms ---------- */\n.chrometext{background:var(--chrome);-webkit-background-clip:text;background-clip:text;color:transparent;}\n.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;border:0;border-radius:13px;\n  font-family:'PlexAr';font-weight:700;font-size:13.5px;color:#0a0a0c;cursor:pointer;\n  background:var(--chrome);box-shadow:0 14px 26px -16px rgba(190,215,240,.75), inset 0 1px 0 #fff, inset 0 -2px 4px rgba(0,0,0,.25);}\n.btn:active{transform:translateY(1px);}\n.btn[disabled]{opacity:.45;pointer-events:none;}\n.btn.ghost{background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));color:var(--ink);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 1px rgba(255,255,255,.08);}\n.btn.danger{background:linear-gradient(180deg,rgba(255,80,120,.35),rgba(255,80,120,.12));color:#ffb3c3;box-shadow:inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 1px rgba(255,110,145,.35);}\n.icon-btn{width:38px;height:38px;border:0;border-radius:50%;display:grid;place-items:center;color:var(--ink);cursor:pointer;\n  background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.2), inset 0 0 0 1px rgba(255,255,255,.08);}\n.panel{border-radius:18px;padding:1px;background:linear-gradient(150deg,rgba(255,255,255,.5),rgba(255,255,255,.06) 40%,rgba(255,255,255,.3));box-shadow:0 22px 40px -26px rgba(0,0,0,.95);}\n.panel>.in{border-radius:17px;padding:14px;background:var(--metal);box-shadow:inset 0 1px 0 rgba(255,255,255,.09);}\n.card{border-radius:16px;padding:11px;display:flex;align-items:center;gap:10px;position:relative;overflow:hidden;\n  background:linear-gradient(160deg,rgba(255,255,255,.085),rgba(255,255,255,.02) 55%,rgba(255,255,255,.05));\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.07), 0 14px 26px -20px rgba(0,0,0,.9);}\n.card:after{content:\"\";position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);}\n.muted{color:var(--ink2);}\n.small{font-size:11px;}\n.mono{font-family:'InterTight',sans-serif;letter-spacing:.06em;}\n\n/* fields */\n.field{display:flex;flex-direction:column;gap:6px;margin-bottom:10px;}\n.field label{font-size:11px;font-weight:600;color:var(--ink2);}\n.field input{height:44px;border:0;border-radius:11px;padding:0 12px;font-family:'PlexAr';font-size:13px;color:#fff;\n  background:linear-gradient(180deg,#1c1e25,#131419);box-shadow:inset 0 1px 0 rgba(255,255,255,.12), inset 0 0 0 1px rgba(255,255,255,.07);outline:none;}\n.field input:focus{box-shadow:inset 0 0 0 1.5px rgba(142,240,255,.55), inset 0 1px 0 rgba(255,255,255,.12);}\n.field input::placeholder{color:rgba(238,242,247,.28);}\n\n/* ---------- brand ---------- */\n.brandrow{display:flex;align-items:center;gap:10px;padding:18px 2px 10px;}\n.em{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;position:relative;flex:none;\n  background:conic-gradient(from 210deg,#b8c6d8,#f2d7ff,#b9f4ff,#d8d2ff,#f7e6c8,#b8c6d8);\n  box-shadow:0 10px 22px -12px rgba(0,0,0,.95), inset 0 1px 0 rgba(255,255,255,.9);}\n.em:before{content:\"\";position:absolute;inset:3px;border-radius:50%;background:linear-gradient(160deg,#1a1c22,#0b0b0e);box-shadow:inset 0 1px 0 rgba(255,255,255,.18);}\n.em svg{position:relative;z-index:2;}\n.word{font-family:'InterTight';font-weight:600;font-size:10.5px;letter-spacing:.34em;color:#eef2f7;}\n.word small{display:block;font-family:'PlexAr';font-weight:500;font-size:9px;letter-spacing:.14em;color:rgba(238,242,247,.42);margin-top:3px;}\n.chip{margin-inline-start:auto;display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px;border-radius:20px;\n  font-family:'InterTight';font-size:9px;font-weight:700;letter-spacing:.14em;color:#0a0a0c;background:var(--chrome);\n  box-shadow:0 6px 14px -8px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.95);}\n.chip i{width:4px;height:4px;border-radius:50%;background:#0a0a0c;display:block;}\n\n/* ---------- auth ---------- */\n#auth{padding-top:6px;}\n#auth h1{font-family:'Almarai';font-weight:800;font-size:44px;line-height:1.04;margin:10px 0 6px;letter-spacing:-.02em;}\n#auth .sub{font-family:'InterTight';font-size:11px;color:var(--ink2);letter-spacing:.06em;margin-bottom:18px;}\n.tabs{display:flex;gap:6px;padding:4px;border-radius:12px;background:rgba(255,255,255,.05);margin-bottom:14px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);}\n.tabs button{flex:1;height:34px;border:0;border-radius:9px;background:none;color:var(--ink2);font-family:'PlexAr';font-weight:700;font-size:12px;cursor:pointer;}\n.tabs button.on{background:var(--chrome);color:#0a0a0c;box-shadow:inset 0 1px 0 #fff;}\n.err{font-size:11.5px;color:#ffb3c3;min-height:16px;margin:2px 0 8px;}\n.legal{font-size:10px;color:var(--ink3);text-align:center;margin-top:14px;line-height:1.7;}\n\n/* ---------- rooms ---------- */\n.topbar{display:flex;align-items:center;gap:10px;padding:16px 2px 6px;}\n.avatar{width:34px;height:34px;border-radius:50%;padding:2px;flex:none;background:conic-gradient(from 200deg,#cfd9e5,#f6e7ff,#b9f4ff,#dcd6ff,#f7e8cc,#cfd9e5);}\n.avatar>.in{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;color:#0a0a0c;}\n.hero{font-family:'Almarai';font-weight:800;font-size:40px;line-height:1.05;margin:8px 0 4px;letter-spacing:-.02em;}\n.hero-sub{font-family:'InterTight';font-size:10.5px;letter-spacing:.08em;color:var(--ink2);margin-bottom:14px;}\n.codebox{display:flex;gap:6px;margin-top:10px;}\n.codebox input{flex:1;height:44px;border:0;border-radius:11px;text-align:center;font-family:'InterTight';font-weight:700;font-size:19px;letter-spacing:.34em;\n  color:#fff;background:linear-gradient(180deg,#1c1e25,#131419);box-shadow:inset 0 1px 0 rgba(255,255,255,.14), inset 0 -1px 0 rgba(0,0,0,.6);outline:none;padding-inline-start:.34em;}\n.codebox input:focus{box-shadow:inset 0 0 0 1.5px rgba(142,240,255,.5);}\n.codebox button{width:88px;height:44px;border:0;border-radius:11px;font-family:'PlexAr';font-weight:700;font-size:12.5px;color:#0a0a0c;background:var(--chrome);cursor:pointer;\n  box-shadow:0 12px 22px -16px rgba(190,215,240,.8), inset 0 1px 0 #fff;}\n.sechead{display:flex;align-items:center;gap:7px;margin:18px 0 9px;}\n.sechead h3{font-family:'InterTight';font-size:9.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--ink2);white-space:nowrap;}\n.sechead .ln{flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.18),transparent);}\n.rooms{display:flex;flex-direction:column;gap:9px;}\n.rname{font-size:13px;font-weight:700;color:#f4f7fb;display:flex;align-items:center;gap:6px;}\n.rmeta{margin-top:3px;font-size:9.5px;font-weight:500;color:var(--ink2);display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.live{display:inline-flex;align-items:center;gap:4px;color:var(--cyan);font-weight:700;}\n.live i{width:4.5px;height:4.5px;border-radius:50%;background:#7fe9ff;box-shadow:0 0 8px 1px rgba(127,233,255,.9);}\n.dot{width:3px;height:3px;border-radius:50%;background:rgba(238,242,247,.25);flex:none;}\n.rgo{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:none;color:#0a0a0c;background:var(--chrome);box-shadow:inset 0 1px 0 #fff;}\n.empty{padding:26px 14px;text-align:center;color:var(--ink3);font-size:12px;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);}\n.bottom-cta{position:sticky;bottom:12px;margin-top:18px;}\n\n/* ---------- room ---------- */\n.rh{display:flex;align-items:center;gap:9px;padding:14px 2px 10px;}\n.rh .t{flex:1;min-width:0;}\n.rh h4{font-size:14px;font-weight:700;color:#f6f9fc;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.host{font-family:'InterTight';font-size:7.5px;font-weight:800;letter-spacing:.1em;padding:2px 5px;border-radius:4px;color:#0a0a0c;background:var(--chrome);flex:none;}\n.rh p{margin-top:3px;font-size:9.5px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\n.timer{font-family:'InterTight';font-size:10.5px;font-weight:700;color:#dff6ff;display:flex;align-items:center;gap:5px;flex:none;}\n.timer i{width:4.5px;height:4.5px;border-radius:50%;background:#7fe9ff;box-shadow:0 0 8px 1px rgba(127,233,255,.9);}\n.cavs{display:flex;align-items:center;gap:8px;padding:4px 2px 10px;overflow-x:auto;scrollbar-width:none;}\n.cavs::-webkit-scrollbar{display:none;}\n.cav{position:relative;width:34px;height:34px;border-radius:50%;padding:2px;flex:none;background:conic-gradient(from 200deg,#cfd9e5,#f6e7ff,#b9f4ff,#dcd6ff,#f7e8cc,#cfd9e5);cursor:pointer;}\n.cav>.in{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;font-size:10.5px;font-weight:700;color:#0a0a0c;}\n.cav.speaking{box-shadow:0 0 0 1.5px rgba(127,233,255,.55), 0 0 18px rgba(127,233,255,.45);}\n.cav .mu{position:absolute;bottom:-2px;left:-2px;width:13px;height:13px;border-radius:50%;background:#12141a;border:1px solid rgba(255,255,255,.2);display:grid;place-items:center;color:#ff9db5;}\n.cav.more{background:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);display:grid;place-items:center;font-family:'InterTight';font-size:9.5px;font-weight:700;color:var(--ink2);}\n.cavnote{margin-inline-start:auto;font-size:8.5px;font-weight:600;color:var(--ink3);letter-spacing:.04em;flex:none;}\n\n.stage{position:relative;border-radius:18px;padding:1px;background:linear-gradient(150deg,rgba(255,255,255,.55),rgba(255,255,255,.08) 45%,rgba(255,255,255,.35));box-shadow:0 26px 44px -26px rgba(0,0,0,.95);}\n.stage>.in{position:relative;width:100%;aspect-ratio:3/4;max-height:52dvh;border-radius:17px;overflow:hidden;background:radial-gradient(90% 70% at 50% 0%,#1b1e26,#101116 60%,#0c0d11);box-shadow:inset 0 2px 14px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.08);}\n.stage>.in:before{content:\"\";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px);background-size:19px 19px;opacity:.5;pointer-events:none;}\n.stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;}\n.stage .pageimg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0c0d11;}\n.tag{position:absolute;top:9px;right:10px;z-index:5;font-family:'InterTight';font-size:8.5px;font-weight:700;letter-spacing:.12em;color:#0a0a0c;padding:3px 8px;border-radius:7px;background:var(--chrome);}\n.tag.left{right:auto;left:10px;}\n.tools{display:flex;align-items:center;gap:7px;padding:12px 2px 0;overflow-x:auto;scrollbar-width:none;}\n.tools::-webkit-scrollbar{display:none;}\n.tool{width:35px;height:35px;border:0;border-radius:50%;display:grid;place-items:center;flex:none;color:rgba(238,242,247,.75);cursor:pointer;\n  background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 1px rgba(255,255,255,.08);}\n.tool.on{color:#0a0a0c;background:var(--chrome);box-shadow:inset 0 1px 0 #fff, 0 10px 18px -12px rgba(200,225,245,.8);}\n.sw{width:15px;height:15px;border-radius:50%;border:0;flex:none;cursor:pointer;box-shadow:0 0 0 1.5px rgba(255,255,255,.3), inset 0 1px 2px rgba(255,255,255,.5);}\n.sw.on{box-shadow:0 0 0 2.5px #fff, inset 0 1px 2px rgba(255,255,255,.5);}\n.tdiv{width:1px;height:18px;background:rgba(255,255,255,.14);margin:0 2px;flex:none;}\n\n.chatpeek{margin-top:10px;display:flex;flex-direction:column;gap:6px;}\n.bubble{display:flex;align-items:center;gap:8px;padding:8px 11px;border-radius:13px;font-size:10.5px;color:rgba(238,242,247,.8);\n  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.12), inset 0 0 0 1px rgba(255,255,255,.05);}\n.bubble b{color:#fff;}\n.bubble.mine{background:linear-gradient(120deg,rgba(142,240,255,.16),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1px rgba(142,240,255,.2);}\n.chatbar{display:flex;gap:7px;margin-top:8px;}\n.chatbar input{flex:1;height:40px;border:0;border-radius:12px;padding:0 12px;font-family:'PlexAr';font-size:12px;color:#fff;background:linear-gradient(180deg,#1c1e25,#131419);box-shadow:inset 0 1px 0 rgba(255,255,255,.1), inset 0 0 0 1px rgba(255,255,255,.06);outline:none;}\n.chatbar button{width:40px;height:40px;border:0;border-radius:12px;background:var(--chrome);color:#0a0a0c;display:grid;place-items:center;cursor:pointer;}\n\n.controls{position:sticky;bottom:10px;margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;\n  padding:10px 12px;border-radius:20px;background:linear-gradient(180deg,rgba(16,17,22,.92),rgba(10,10,12,.96));backdrop-filter:blur(16px);\n  box-shadow:0 -1px 0 rgba(255,255,255,.08), 0 18px 34px -20px #000;}\n.cgroup{display:flex;gap:7px;}\n.cbtn{width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;color:var(--ink);cursor:pointer;\n  background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 1px rgba(255,255,255,.08);}\n.cbtn.leave{color:#ffb3c3;background:linear-gradient(180deg,rgba(255,80,120,.3),rgba(255,80,120,.08));box-shadow:inset 0 1px 0 rgba(255,255,255,.25), inset 0 0 0 1px rgba(255,110,145,.35);}\n.cbtn.off{color:#ff9db5;background:linear-gradient(180deg,rgba(255,80,120,.22),rgba(255,80,120,.06));box-shadow:inset 0 0 0 1px rgba(255,110,145,.3);}\n.micwrap{display:flex;flex-direction:column;align-items:center;gap:5px;}\n.mic{width:64px;height:64px;border:0;border-radius:50%;padding:2.5px;background:conic-gradient(from 200deg,#cfd9e5,#f6e7ff,#b9f4ff,#dcd6ff,#f7e8cc,#cfd9e5);cursor:pointer;\n  box-shadow:0 0 26px rgba(150,220,255,.26), 0 18px 34px -18px rgba(0,0,0,.95);}\n.mic>.in{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;color:#0a0a0c;background:linear-gradient(160deg,#fdfefe,#d3dde8 45%,#a9b5c3 75%,#e9f1f9);}\n.mic.off{background:conic-gradient(from 200deg,#7d5a63,#c98a9b,#7d5a63,#b57d8c,#7d5a63);}\n.mic.off>.in{background:linear-gradient(160deg,#3a2028,#2a161c);color:#ff9db5;}\n.miclab{font-family:'InterTight';font-size:8px;font-weight:700;letter-spacing:.16em;color:var(--ink2);}\n\n/* ---------- sheet / modal ---------- */\n.scrim{position:fixed;inset:0;background:rgba(4,4,6,.6);backdrop-filter:blur(3px);z-index:80;display:none;}\n.scrim.on{display:block;}\n.sheet{position:fixed;left:0;right:0;bottom:0;z-index:90;max-width:430px;margin:0 auto;padding:16px 16px calc(18px + env(safe-area-inset-bottom));\n  border-radius:22px 22px 0 0;background:linear-gradient(180deg,#15161b,#0b0b0e);box-shadow:0 -1px 0 rgba(255,255,255,.12), 0 -20px 50px rgba(0,0,0,.7);\n  transform:translateY(102%);transition:transform .22s ease;}\n.sheet.on{transform:none;}\n.sheet h3{font-size:15px;font-weight:700;margin-bottom:12px;display:flex;align-items:center;gap:8px;}\n.sheet .x{margin-inline-start:auto;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:var(--ink);cursor:pointer;display:grid;place-items:center;}\n.prow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);}\n.prow:last-child{border:0;}\n.prow .n{flex:1;font-size:12.5px;font-weight:600;}\n.prow .a{width:30px;height:30px;border-radius:9px;border:0;display:grid;place-items:center;color:var(--ink);background:rgba(255,255,255,.08);cursor:pointer;}\n\n/* toast */\n#toast{position:fixed;left:50%;bottom:88px;transform:translate(-50%,20px);z-index:120;opacity:0;transition:.2s;\n  padding:10px 14px;border-radius:12px;font-size:12px;font-weight:600;color:#0a0a0c;background:var(--chrome);\n  box-shadow:0 16px 30px -16px rgba(0,0,0,.9);pointer-events:none;max-width:88vw;text-align:center;}\n#toast.on{opacity:1;transform:translate(-50%,0);}\n#toast.bad{background:linear-gradient(180deg,#ff9db5,#e0607f);}\n\n.hide{display:none !important;}\n.spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(10,10,12,.25);border-top-color:#0a0a0c;animation:sp .7s linear infinite;}\n@keyframes sp{to{transform:rotate(360deg)}}\n";
/* ---------- mount ---------- */
var app, sheetEl, scrimEl;
function bootBtn(){
  mount();
  if(document.getElementById('rmBtn')) return;
  var b=document.createElement('button');
  b.id='rmBtn'; b.type='button';
  b.innerHTML='<span>الرومات</span><b id="rmCnt">0</b>';
  document.body.appendChild(b);
  b.onclick=function(){ open(); };
  try{ gas({room:"list",tk:(window.AX&&AX.tk)||""}).then(function(j){ if(j&&j.ok){ var c=document.getElementById('rmCnt'); if(c) c.textContent=(j.rooms||[]).length; } }); }catch(e){}
}
function mount(){
  if(document.getElementById('r2wrap')) return;
  var sp=document.createElement('div'); sp.innerHTML=SPRITE; sp.style.display='none'; document.body.appendChild(sp);
  var st=document.createElement('style'); st.textContent=CSS+'\n#r2wrap{position:fixed;inset:0;z-index:70;display:none;overflow-y:auto;overscroll-behavior:contain;background:radial-gradient(70% 44% at 78% -8%,rgba(185,244,255,.20),transparent 60%),radial-gradient(60% 40% at 12% 6%,rgba(242,215,255,.14),transparent 62%),radial-gradient(90% 60% at 50% 108%,rgba(120,150,190,.14),transparent 60%),linear-gradient(180deg,#101116 0%,#0a0a0c 42%,#070709 100%)}\n#r2wrap.on{display:block}\n#r2toast{position:fixed;left:50%;bottom:96px;transform:translate(-50%,20px);z-index:120;opacity:0;transition:.2s;padding:10px 14px;border-radius:12px;font-size:12px;font-weight:600;color:#0a0a0c;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 60%,#9aa6b4);box-shadow:0 16px 30px -16px rgba(0,0,0,.9);pointer-events:none;max-width:88vw;text-align:center}\n#r2toast.on{opacity:1;transform:translate(-50%,0)}\n#r2toast.bad{background:linear-gradient(180deg,#ff9db5,#e0607f)}\n#r2app .tools{flex-wrap:wrap;justify-content:center;gap:6px}\n#r2app .tools>*{flex:0 0 auto}\n#r2app .controls{display:none}\n#r2app .chatpeek{display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:hidden;padding:0 16px 6px}\n#r2app .chatpeek .bubble{display:block;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.08);border-inline-start:3px solid rgba(143,230,255,.55);border-radius:16px;padding:8px 11px;font-size:12px;color:#e6edf5;max-width:84%;line-height:1.4;margin:0 0 6px auto;direction:rtl}\n#r2app .chatpeek .bubble.mine{background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.3);border-inline-start-color:#22c55e;color:#d9ffe9;margin:0 auto 6px 0}\n#r2app .chatpeek .bubble .nc{display:block;font-size:9.5px;font-weight:800;color:#8fe6ff;letter-spacing:.3px;margin-bottom:2px}\n#r2app .chatpeek .bubble.mine .nc{color:#5ee89a}\n#r2app .sheet3{position:relative;margin:4px 10px 10px;border-radius:24px;padding:16px 12px 12px;background:rgba(24,27,34,.72);border:1px solid rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}\n#r2app .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}\n#r2app .tile3{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:62px;border-radius:16px;font-size:10.5px;font-weight:700;color:#cfd9e4;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);font-family:inherit;padding:0}\n#r2app .tile3 svg{width:18px;height:18px;stroke:#dfe7f0;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}\n#r2app .tile3.on{background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);color:#0a0a0c;border-color:transparent}\n#r2app .tile3.on svg{stroke:#0a0a0c}\n#r2app .fab3{position:absolute;top:-26px;right:16px;width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(150deg,#fff,#c6d0db 30%,#eef5fb 58%,#9aa6b4);box-shadow:0 16px 30px -14px #000,inset 0 1px 0 #fff;border:0}\n#r2app .fab3 svg{width:22px;height:22px;stroke:#0a0a0c;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}\n#r2app .fab3.off{background:rgba(255,255,255,.08)}\n#r2app .fab3.off svg{stroke:#ff9db5}\n#r2app .share3{position:absolute;top:-22px;left:16px;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(24,27,34,.9);border:1px solid rgba(255,255,255,.14)}\n#r2app .share3 svg{width:15px;height:15px;stroke:#cfd9e4;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}\n#r2app .tools.hide{display:none}\n#r2app #r2stage{background:#ffffff;background-image:radial-gradient(rgba(0,0,0,.055) 1px,transparent 1px);background-size:22px 22px;border-color:rgba(0,0,0,.12);box-shadow:0 18px 40px -24px rgba(0,0,0,.9)}\n#r2app #r2stage .tag{background:rgba(0,0,0,.06);border-color:rgba(0,0,0,.12);color:#334155}\n#r2app #r2cv{background:transparent}\n#rmBtn{position:fixed;inset-inline-start:16px;bottom:78px;z-index:60;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:22px;border:1px solid var(--bd,rgba(255,255,255,.16));background:var(--cd,rgba(20,22,28,.72));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--tx,#fff);font:600 14px/1 inherit;box-shadow:0 10px 26px rgba(0,0,0,.28);cursor:pointer;touch-action:manipulation}';
  document.head.appendChild(st);
  var w=document.createElement('div'); w.id='r2wrap'; w.innerHTML='<div id="r2app"></div><div class="scrim" id="r2scrim"></div><div class="sheet" id="r2sheet"></div>';
  document.body.appendChild(w);
  app=document.getElementById('r2app'); sheetEl=document.getElementById('r2sheet'); scrimEl=document.getElementById('r2scrim');
  scrimEl.addEventListener('click',closeSheet);
}
function openSheet(html){sheetEl.innerHTML=html;sheetEl.classList.add('on');scrimEl.classList.add('on');}
function closeSheet(){sheetEl.classList.remove('on');scrimEl.classList.remove('on');sheetEl.innerHTML='';}
sheetEl&&0;

/* ---------- rooms list ---------- */
function renderRooms(){
  app.innerHTML=''
  +'<div class="topbar"><div class="em">'+ico('col',19)+'</div><div class="word">ELGAML ELITE<small>غرف المذاكرة</small></div><div class="chip" id="livechip"><i></i>LIVE <span id="livecount">0</span></div></div>'
  +'<div class="hero chrometext">الرومات</div>'
  +'<div class="hero-sub">صوت · سبورة · ملف — من غير تحميل</div>'
  +'<div class="panel"><div class="in"><div style="display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:600;color:var(--ink2)"><span>لينك الروم أو الكود</span><span class="mono" style="font-size:9px">INVITE</span></div>'
  +'<div class="codebox"><input id="r2code" inputmode="numeric" placeholder="——————" maxlength="6" dir="ltr"><button id="r2join">دخول</button></div></div></div>'
  +'<div class="sechead"><h3>شغال الآن</h3><div class="ln"></div><span class="mono" style="font-size:9px;font-weight:700;color:var(--ink3)" id="r2count">00</span></div>'
  +'<div class="rooms" id="r2rooms"><div class="empty">بجيب الرومات…</div></div>'
  +'<div class="bottom-cta"><button class="btn" id="r2new">'+ico('plus',15)+' افتح روم جديد</button></div>'
  +'<div class="topbar" style="padding:18px 2px 4px"><div class="avatar"><div class="in">'+esc(initials(S.name))+'</div></div><div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">'+esc(S.name)+'</div><div class="mono" style="font-size:9px;color:var(--ink3)">ELGAML ELITE</div></div><button class="icon-btn" id="r2close" title="قفل">'+ico('x',16)+'</button></div>'
  +'<div style="text-align:center;font-family:\'InterTight\';font-size:8.5px;letter-spacing:.24em;color:var(--ink3);padding:10px 0 14px">ELGAML ELITE — إعداد الجمل</div>';
  app.querySelector('#r2join').onclick=function(){joinByCode(app.querySelector('#r2code').value);};
  app.querySelector('#r2code').onkeydown=function(e){if(e.key==='Enter')joinByCode(app.querySelector('#r2code').value);};
  app.querySelector('#r2new').onclick=newRoomSheet;
  app.querySelector('#r2close').onclick=closeAll;
  refreshRooms(); clearInterval(S.poll); S.poll=setInterval(refreshRooms,6000);
}
function refreshRooms(){
  if(!me()){app.innerHTML='<div class="empty" style="margin:40px 10px">سجّل دخول الأول عشان تدخل الرومات</div>';return;}
  gas({room:"list",tk:window.AX.tk}).then(function(j){
    if(!j||!j.ok) return;
    S.rooms=j.rooms||[];
    var wrap=document.getElementById('r2rooms'); if(!wrap) return;
    var c=document.getElementById('r2count'); if(c)c.textContent=String(S.rooms.length).padStart(2,'0');
    var lc=document.getElementById('livecount'); if(lc)lc.textContent=String(S.rooms.length);
    if(!S.rooms.length){wrap.innerHTML='<div class="empty">مفيش رومات شغالة دلوقتي — افتح واحد وابعت اللينك لصحابك</div>';return;}
    wrap.innerHTML=S.rooms.map(function(r){
      var nm=r.n||r.name||'روم';
      return '<div class="card" data-code="'+esc(r.code)+'" style="cursor:pointer"><div class="cav" style="width:38px;height:38px;padding:2px"><div class="in" style="font-size:13px">'+esc(initials(nm))+'</div></div>'
      +'<div style="flex:1;min-width:0"><div class="rname">'+esc(nm)+'</div><div class="rmeta"><span class="live"><i></i>مباشر</span><span class="dot"></span><span>'+(r.cnt!=null?r.cnt:0)+' / '+(r.cap||150)+'</span><span class="dot"></span><span>'+esc(r.host||r.hn||'')+'</span></div></div>'
      +'<div class="rgo">'+ico('chev',14)+'</div></div>';
    }).join('');
    wrap.querySelectorAll('[data-code]').forEach(function(el){el.onclick=function(){joinByCode(el.getAttribute('data-code'));};});
  });
}
function newRoomSheet(){
  openSheet('<h3>'+ico('plus',16)+' روم جديد <button class="x" data-close>'+ico('x',14)+'</button></h3>'
  +'<div class="field"><label>اسم الروم</label><input id="r2nr" placeholder="روم المراجعة ١" maxlength="40"></div>'
  +'<div class="err" id="r2nre"></div><button class="btn" id="r2ngo">افتح الروم</button>');
  sheetEl.querySelector('[data-close]').onclick=closeSheet;
  sheetEl.querySelector('#r2ngo').onclick=function(){
    var nm=(sheetEl.querySelector('#r2nr').value||'').trim();
    if(nm.length<2){sheetEl.querySelector('#r2nre').textContent='اكتب اسم للروم';return;}
    var b=sheetEl.querySelector('#r2ngo');b.disabled=true;b.innerHTML='<span class="spin"></span>';
    gas({room:"create",tk:window.AX.tk,n:nm,cap:150}).then(function(j){
      b.disabled=false;b.textContent='افتح الروم';
      if(!j||!j.ok){sheetEl.querySelector('#r2nre').textContent='مقدرتش أفتح الروم — جرب تاني';return;}
      closeSheet(); joinRoom(j.code,j.k);
    });
  };
  setTimeout(function(){var i=sheetEl.querySelector('#r2nr');if(i)i.focus();},200);
}
function joinByCode(raw){
  var code=String(raw||'').replace(/\D/g,'').slice(0,6);
  if(code.length<4) return toast('الكود ٦ أرقام',true);
  joinRoom(code,'');
}
function joinRoom(code,k){
  toast('بدخل الروم…');
  gas({room:"join",tk:window.AX.tk,c:code,k:k||""}).then(function(j){
    if(!j||!j.ok){
      if(j&&j.error==='key') toast('الروم ده بالدعوة — اطلب لينك الدعوة',true);
      else if(j&&j.error==='gone') toast('الروم ده اتقفل',true);
      else if(j&&j.error==='full') toast('الروم مليان',true);
      else toast('مقدرتش أدخل الروم',true);
      renderRooms();
      return;
    }
    enterRoom(code,j.n||'روم',j.host?1:0,j.cap||150);
  });
}
/* ---------- room ---------- */
function enterRoom(code,name,host,cap){
  S.room={code:code,name:name,cap:cap}; S.isHost=!!host; S.strokes=[]; S.chat=[]; S.presence=[]; S.pcs={}; S.pendingIce={};
  S.layer='board'; S.file=null; S.filePage=0; S.micOn=true; S.joinedAt=Date.now();
  app.innerHTML=''
  +'<div class="rh"><button class="icon-btn" id="r2back">'+ico('leave',16)+'</button><div class="t"><h4>'+esc(name)+(host?' <span class="host">HOST</span>':'')+'</h4><p>روم صوتي · '+(cap||150)+' حد أقصى</p></div><div class="timer"><i></i><span id="r2clock">00:00</span></div></div>'
  +'<div class="cavs" id="r2cavs"></div>'
  +'<div class="stage"><div class="in" id="r2stage"><canvas id="r2cv"></canvas><div class="tag" id="r2tag">سبورة</div></div></div>'
  +'<div class="chatpeek" id="r2chat"></div>'
  +'<div class="chatbar"><input id="r2msg" placeholder="اكتب رسالة…" maxlength="200"><button id="r2send">'+ico('send',17)+'</button></div>'
  +'<div class="tools hide" id="r2tools">'
  +'<button class="tool on" data-tool="pen">'+ico('pen',17)+'</button><button class="tool" data-tool="high">'+ico('high',17)+'</button><button class="tool" data-tool="eraser">'+ico('eraser',17)+'</button><div class="tdiv"></div>'
  +'<button class="sw on" data-color="#111827" style="background:#111827"></button><button class="sw" data-color="#1d4ed8" style="background:#1d4ed8"></button><button class="sw" data-color="#b91c1c" style="background:#b91c1c"></button><button class="sw" data-color="#047857" style="background:#047857"></button><div class="tdiv"></div>'
  +'<button class="tool" data-size="2">•</button><button class="tool on" data-size="4" style="font-size:15px">•</button><button class="tool" data-size="8" style="font-size:20px">•</button><div class="tdiv"></div>'
  +'<button class="tool" id="r2undo">'+ico('undo',16)+'</button></div>'
  +'<div class="sheet3"><button class="fab3" id="r2mic">'+ico('mic',22)+'</button>'
  +'<button class="share3" id="r2share" title="ابعت اللينك">'+ico('copy',15)+'</button>'
  +'<div class="grid3">'
  +'<button class="tile3 on" data-act="pen">'+ico('pen',18)+'<span>قلم</span></button>'
  +'<button class="tile3" data-act="tools">'+ico('board',18)+'<span>سبورة</span></button>'
  +'<button class="tile3" data-act="eraser">'+ico('eraser',18)+'<span>ممحاة</span></button>'
  +'<button class="tile3" data-act="chat">'+ico('chat',18)+'<span>شات</span></button>'
  +'<button class="tile3" id="r2people">'+ico('users',18)+'<span>أعضاء</span></button>'
  +'<button class="tile3" id="r2leave">'+ico('leave',18)+'<span>خروج</span></button>'
  +'</div></div>';
  wireRoom(); startClock();
  joinChannel().then(function(){ loadStrokes(); }).then(function(){ joinVoice(); });
  clearInterval(S.beatT); S.beatT=setInterval(beat,15000); beat();
}
function beat(){
  if(!S.room) return;
  gas({room:"beat",tk:window.AX.tk,c:S.room.code,since:0}).then(function(j){
    if(!j||!j.ok){ if(j&&(j.error==='gone')){ toast('الروم اتقفل',true); closeAll(); } return; }
    if(j.host) S.isHost=true;
    (j.msgs||[]).forEach(function(m){ S.chat.push({uid:m.n,name:m.n,text:m.t,ts:m.ts}); });
    renderChat();
  });
}
function startClock(){
  clearInterval(S.timer);
  var t=function(){var e=document.getElementById('r2clock');if(!e){clearInterval(S.timer);return;}e.textContent=fmtDur(Date.now()-S.joinedAt);};
  t(); S.timer=setInterval(t,1000);
}
/* ---------- realtime ---------- */
function joinChannel(){
  return sbLoad().then(function(sb){
    if(!sb||!S.room) return;
    var ch=sb.channel('room:'+S.room.code,{config:{presence:{key:S.uid},broadcast:{self:false}}});
    S.ch=ch;
    ch.on('presence',{event:'sync'},function(){
      var st=ch.presenceState(); S.presence=[];
      Object.keys(st).forEach(function(k){ var v=st[k]&&st[k][0]||{}; S.presence.push({id:k,name:v.name||'طالب',mic:v.mic!==false,host:!!v.host}); });
      renderParticipants(); syncPeers();
    });
    ch.on('broadcast',{event:'chat'},function(m){ if(m&&m.payload){S.chat.push(m.payload);renderChat();} });
    ch.on('broadcast',{event:'stroke'},function(m){ if(m&&m.payload){S.strokes.push(m.payload);drawAll();} });
    ch.on('broadcast',{event:'clear'},function(){ S.strokes=[];drawAll(); });
    ch.on('broadcast',{event:'sig'},function(m){ if(m&&m.payload&&m.payload.to===S.uid) onSignal(m.payload); });
    ch.on('broadcast',{event:'muteall'},function(m){ if(S.isHost) return; if(m&&m.payload&&(!m.payload.to||m.payload.to===S.uid)){setMic(false,true);toast('المضيف كتم المايكات');} });
    ch.on('broadcast',{event:'kick'},function(m){ if(m&&m.payload&&m.payload.to===S.uid){toast('اتشالت من الروم',true);closeAll();} });
    return new Promise(function(res){ ch.subscribe(function(s){ if(s==='SUBSCRIBED'){ ch.track({name:S.name,mic:S.micOn,host:S.isHost,at:Date.now()}); res(); } }); });
  });
}
function renderParticipants(){
  var box=document.getElementById('r2cavs'); if(!box) return;
  var list=S.presence.slice().sort(function(a,b){return (b.host?1:0)-(a.host?1:0);});
  box.innerHTML=list.slice(0,8).map(function(p){
    return '<div class="cav" data-uid="'+esc(p.id)+'" title="'+esc(p.name)+'"><div class="in">'+esc(initials(p.name))+'</div>'+(p.mic?'':'<div class="mu">'+ico('micoff',7)+'</div>')+'</div>';
  }).join('')+(list.length>8?'<div class="cav more">+'+(list.length-8)+'</div>':'')+'<div class="cavnote">'+list.length+' في الروم</div>';
  box.querySelectorAll('[data-uid]').forEach(function(el){el.onclick=peopleSheet;});
}
function peopleSheet(){
  var rows=S.presence.map(function(p){
    return '<div class="prow"><div class="avatar" style="width:30px;height:30px"><div class="in">'+esc(initials(p.name))+'</div></div><div class="n">'+esc(p.name)+(p.host?' <span class="host">HOST</span>':'')+(p.mic?'':' <span class="small muted">— مايك مقفول</span>')+'</div>'
    +(S.isHost&&p.id!==S.uid?'<button class="a" data-mute="'+esc(p.id)+'">'+ico('micoff',14)+'</button><button class="a" data-kick="'+esc(p.id)+'">'+ico('x',14)+'</button>':'')+'</div>';
  }).join('');
  openSheet('<h3>'+ico('users',16)+' المشاركين <button class="x" data-close>'+ico('x',14)+'</button></h3>'+(rows||'<div class="empty">لسه محدش غيرك</div>')
  +(S.isHost?'<button class="btn ghost" id="r2muteall" style="margin-top:12px">'+ico('micoff',15)+' اكتم كل المايكات</button>':'')
  +'<button class="btn ghost" id="r2copycode" style="margin-top:8px">'+ico('copy',15)+' ابعت لينك الروم</button>');
  sheetEl.querySelector('[data-close]').onclick=closeSheet;
  var ma=sheetEl.querySelector('#r2muteall'); if(ma) ma.onclick=function(){S.ch&&S.ch.send({type:'broadcast',event:'muteall',payload:{}});toast('كتمت المايكات');};
  var cc=sheetEl.querySelector('#r2copycode'); if(cc) cc.onclick=shareLink;
  sheetEl.querySelectorAll('[data-mute]').forEach(function(b){b.onclick=function(){S.ch&&S.ch.send({type:'broadcast',event:'muteall',payload:{to:b.getAttribute('data-mute')}});toast('بعته يكتم');};});
  sheetEl.querySelectorAll('[data-kick]').forEach(function(b){b.onclick=function(){S.ch&&S.ch.send({type:'broadcast',event:'kick',payload:{to:b.getAttribute('data-kick')}});closeSheet();toast('شلته من الروم');};});
}
/* ---------- voice ---------- */
function joinVoice(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){S.micOn=false;paintMic();return;}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(st){
    S.stream=st; S.micOn=true; paintMic(); track(); syncPeers();
  }).catch(function(){ S.stream=null; S.micOn=false; paintMic(); toast('مش قادر أوصل للمايك — اسمع بس',true); });
}
function track(){ if(S.ch) S.ch.track({name:S.name,mic:S.micOn,host:S.isHost,at:Date.now()}); }
function paintMic(){
  var b=document.getElementById('r2mic'),l=document.getElementById('r2miclab'); if(!b) return;
  b.classList.toggle('off',!S.micOn);
  b.querySelector('.in').innerHTML=ico(S.micOn?'mic':'micoff',24);
  if(l) l.textContent=S.micOn?'MIC ON':'MIC OFF';
}
function setMic(on,byHost){
  S.micOn=!!on;
  if(S.stream) S.stream.getAudioTracks().forEach(function(t){t.enabled=S.micOn;});
  paintMic(); track();
}
function syncPeers(){
  var others=S.presence.map(function(p){return p.id;}).filter(function(id){return id&&id!==S.uid;});
  others.forEach(function(id){ if(!S.pcs[id]&&S.stream&&S.uid<id) createPeer(id,true); });
}
function createPeer(remoteId,initiator){
  if(S.pcs[remoteId]) return S.pcs[remoteId];
  var pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]});
  S.pcs[remoteId]=pc;
  if(S.stream) S.stream.getTracks().forEach(function(t){pc.addTrack(t,S.stream);});
  pc.onicecandidate=function(e){ if(e.candidate) sendSig(remoteId,'ice',{candidate:e.candidate}); };
  pc.ontrack=function(e){
    var a=document.getElementById('r2aud-'+remoteId);
    if(!a){a=document.createElement('audio');a.id='r2aud-'+remoteId;a.autoplay=true;a.playsInline=true;document.body.appendChild(a);}
    a.srcObject=e.streams[0]; a.play().catch(function(){});
  };
  pc.onconnectionstatechange=function(){ if(['failed','closed'].indexOf(pc.connectionState)>=0){ try{pc.close();}catch(_){} delete S.pcs[remoteId]; } };
  if(initiator) makeOffer(remoteId);
  return pc;
}
function makeOffer(remoteId){
  var pc=S.pcs[remoteId]; if(!pc) return;
  pc.createOffer().then(function(o){return pc.setLocalDescription(o);}).then(function(){ sendSig(remoteId,'offer',{sdp:pc.localDescription}); }).catch(function(){});
}
function sendSig(to,kind,extra){
  if(!S.ch) return;
  var p={to:to,from:S.uid,kind:kind}; for(var k in extra) p[k]=extra[k];
  S.ch.send({type:'broadcast',event:'sig',payload:p});
}
function onSignal(p){
  var from=p.from, pc=S.pcs[from];
  if(p.kind==='offer'){
    if(!pc) pc=createPeer(from,false);
    pc.setRemoteDescription(new RTCSessionDescription(p.sdp)).then(function(){
      (S.pendingIce[from]||[]).forEach(function(c){pc.addIceCandidate(new RTCIceCandidate(c)).catch(function(){});});
      S.pendingIce[from]=[];
      return pc.createAnswer();
    }).then(function(a){return pc.setLocalDescription(a);}).then(function(){ sendSig(from,'answer',{sdp:pc.localDescription}); }).catch(function(){});
  } else if(p.kind==='answer'&&pc){
    pc.setRemoteDescription(new RTCSessionDescription(p.sdp)).then(function(){
      (S.pendingIce[from]||[]).forEach(function(c){pc.addIceCandidate(new RTCIceCandidate(c)).catch(function(){});});
      S.pendingIce[from]=[];
    }).catch(function(){});
  } else if(p.kind==='ice'&&p.candidate){
    if(pc&&pc.remoteDescription) pc.addIceCandidate(new RTCIceCandidate(p.candidate)).catch(function(){});
    else (S.pendingIce[from]=S.pendingIce[from]||[]).push(p.candidate);
  }
}
/* ---------- pen canvas ---------- */
function setupCanvas(){
  var cv=document.getElementById('r2cv'),stage=document.getElementById('r2stage');
  if(!cv||!stage) return;
  var r=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
  drawAll();
}
function pos(e,cv){
  var r=cv.getBoundingClientRect();
  return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];
}
function ink(col){
  try{
    var m=/^#([0-9a-f]{6})$/i.exec(col||''); if(!m) return col||'#111827';
    var n=parseInt(m[1],16), r=(n>>16)&255, g=(n>>8)&255, bl=n&255;
    var lum=(0.299*r+0.587*g+0.114*bl)/255;
    if(lum<0.62) return col;
    var mx=Math.max(r,g,bl), mn=Math.min(r,g,bl), l=(mx+mn)/510, s2=mx===mn?0:(mx-mn)/(255-Math.abs(2*l-1));
    var h=0;
    if(mx===mn) h=0; else if(mx===r) h=((g-bl)/(mx-mn))%6; else if(mx===g) h=(bl-r)/(mx-mn)+2; else h=(r-g)/(mx-mn)+4;
    h*=60; if(h<0) h+=360;
    var L=0.34, S=Math.max(0.55,s2), C=(1-Math.abs(2*L-1))*S, X=C*(1-Math.abs((h/60)%2-1)), m2=L-C/2;
    var rr=0,gg=0,bb=0;
    if(h<60){rr=C;gg=X;} else if(h<120){rr=X;gg=C;} else if(h<180){gg=C;bb=X;} else if(h<240){gg=X;bb=C;} else if(h<300){rr=X;bb=C;} else {rr=C;bb=X;}
    var hex=function(v){var t=Math.round((v+m2)*255);t=t<0?0:t>255?255:t;return ('0'+t.toString(16)).slice(-2)};
    return '#'+hex(rr)+hex(gg)+hex(bb);
  }catch(e){ return '#111827'; }
}
function drawStroke(ctx,cv,s){
  var W=cv.width,H=cv.height;
  ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.strokeStyle=s.tool==='eraser'?'#ffffff':ink(s.color);
  ctx.lineWidth=(s.size||4)*(W/390)*(s.tool==='eraser'?3.4:1);
  ctx.globalAlpha=s.tool==='high'?0.38:1;
  var pts=s.p||[];
  ctx.beginPath();
  if(pts.length===1){ ctx.arc(pts[0][0]*W,pts[0][1]*H,ctx.lineWidth/2,0,Math.PI*2); ctx.fillStyle=ctx.strokeStyle; ctx.fill(); }
  else { pts.forEach(function(pt,i){ var px=pt[0]*W,py=pt[1]*H; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }); ctx.stroke(); }
  ctx.globalAlpha=1;
}
function drawAll(){
  var cv=document.getElementById('r2cv'); if(!cv) return;
  var ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);
  S.strokes.filter(function(s){return (s.layer||'board')===S.layer&&(s.page||0)===S.filePage;}).forEach(function(s){drawStroke(ctx,cv,s);});
}
function wireCanvas(){
  var cv=document.getElementById('r2cv'); if(!cv) return;
  cv.onpointerdown=function(e){
    e.preventDefault(); S.drawing=true;
    S.cur={tool:S.tool,color:S.color,size:S.size,layer:S.layer,page:S.filePage,p:[pos(e,cv)]};
    try{cv.setPointerCapture(e.pointerId);}catch(_){}
    drawAll(); drawStroke(cv.getContext('2d'),cv,S.cur);
  };
  cv.onpointermove=function(e){
    if(!S.drawing) return; e.preventDefault();
    S.cur.p.push(pos(e,cv)); drawAll(); drawStroke(cv.getContext('2d'),cv,S.cur);
  };
  var end=function(){
    if(!S.drawing) return; S.drawing=false;
    var s=S.cur; S.cur=null;
    if(!s||!s.p.length) return;
    S.strokes.push(s); drawAll();
    if(S.ch) S.ch.send({type:'broadcast',event:'stroke',payload:s});
    mkSave(s);
  };
  cv.onpointerup=end; cv.onpointercancel=end; cv.onpointerleave=end;
  window.addEventListener('resize',setupCanvas);
}
function mkSave(s){
  if(!S.room) return;
  var flat=[]; s.p.forEach(function(pt){flat.push(Math.round(pt[0]*1000));flat.push(Math.round(pt[1]*1000));});
  gas({room:"mk",tk:window.AX.tk,c:S.room.code,f:"pen",p:0,op:"a",s:{id:S.uid+"-"+Date.now(),ow:S.uid,t:s.tool==='high'?'p':'p',c:s.color,w:(s.size||4)/390,a:s.tool==='high'?0.38:1,p:flat}});
}
function loadStrokes(){
  if(!S.room) return;
  gas({room:"mk",tk:window.AX.tk,c:S.room.code,f:"pen",p:0,op:"g"}).then(function(j){
    if(j&&j.ok&&j.s){
      S.strokes=j.s.map(function(s){
        var pts=[],f=s.p||[];
        for(var i=0;i+1<f.length;i+=2) pts.push([f[i]/1000,f[i+1]/1000]);
        return {tool:'pen',color:s.c,size:Math.round((s.w||0.01)*390),layer:'board',page:0,p:pts};
      });
    }
    setupCanvas(); wireCanvas();
  }).catch(function(){ setupCanvas(); wireCanvas(); });
}
/* ---------- chat ---------- */
function renderChat(){
  var box=document.getElementById('r2chat'); if(!box) return;
  box.innerHTML=S.chat.slice(-4).map(function(m){
    return '<div class="bubble '+(m.uid===S.uid?'mine':'')+'"><span class="nc">'+esc(m.name)+'</span>'+esc(m.text)+'</div>';
  }).join('');
}
function sendChat(){
  var inp=document.getElementById('r2msg'); if(!inp) return;
  var text=(inp.value||'').trim(); if(!text) return;
  var m={uid:S.uid,name:S.name,text:text,ts:Date.now()};
  S.chat.push(m); renderChat(); inp.value='';
  if(S.ch) S.ch.send({type:'broadcast',event:'chat',payload:m});
  if(S.room) gas({room:"ms",tk:window.AX.tk,c:S.room.code,t:text,n:S.name});
}
/* ---------- wiring ---------- */
function wireTiles(){
  var s=document.querySelector('.sheet3'); if(!s) return;
  var t=Array.prototype.slice.call(s.querySelectorAll('[data-act]'));
  function act(a){
    t.forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-act')===a); });
    if(a==='pen'||a==='eraser'){ var el=document.querySelector('#r2tools [data-tool="'+a+'"]'); if(el) el.click(); }
    else if(a==='tools'){ var st=document.getElementById('r2tools'); if(st) st.classList.toggle('hide'); }
    else if(a==='chat'){ var i=document.getElementById('r2msg'); if(i) i.focus(); }
  }
  t.forEach(function(b){ b.onclick=function(){ act(b.getAttribute('data-act')); }; });
}
function wireRoom(){
  document.getElementById('r2back').onclick=closeAll;
  document.getElementById('r2leave').onclick=closeAll;
  document.getElementById('r2send').onclick=sendChat;
  document.getElementById('r2msg').onkeydown=function(e){if(e.key==='Enter')sendChat();};
  document.getElementById('r2mic').onclick=function(){setMic(!S.micOn);};
  document.getElementById('r2people').onclick=peopleSheet;
  document.getElementById('r2share').onclick=shareLink;
  document.getElementById('r2undo').onclick=function(){
    var mine=null;
    for(var i=S.strokes.length-1;i>=0;i--){ if(S.strokes[i].layer===S.layer){mine=S.strokes[i];break;} }
    if(!mine) return;
    S.strokes.splice(S.strokes.indexOf(mine),1); drawAll();
    if(S.ch) S.ch.send({type:'broadcast',event:'clear',payload:{}});
  };
  document.querySelectorAll('#r2tools [data-tool]').forEach(function(b){b.onclick=function(){
    S.tool=b.getAttribute('data-tool');
    document.querySelectorAll('#r2tools [data-tool]').forEach(function(x){x.classList.toggle('on',x===b);});
  };});
  document.querySelectorAll('#r2tools [data-color]').forEach(function(b){b.onclick=function(){
    S.color=b.getAttribute('data-color');
    document.querySelectorAll('#r2tools [data-color]').forEach(function(x){x.classList.toggle('on',x===b);});
  };});
  document.querySelectorAll('#r2tools [data-size]').forEach(function(b){b.onclick=function(){
    S.size=Number(b.getAttribute('data-size'));
    document.querySelectorAll('#r2tools [data-size]').forEach(function(x){x.classList.toggle('on',x===b);});
  };});
}
  try{ wireTiles(); }catch(e){}

function shareLink(){
  if(!S.room) return;
  var url=location.origin+location.pathname+'?room='+S.room.code;
  var text='روم «'+S.room.name+'» على ELGAML ELITE\n'+url;
  if(navigator.share) navigator.share({text:text,url:url}).catch(function(){});
  else if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){toast('اللينك اتنسخ — ابعته لصحابك');}).catch(function(){toast(url);});
  else toast(url);
}
/* ---------- lifecycle ---------- */
function closeAll(){
  clearInterval(S.timer); clearInterval(S.poll); clearInterval(S.beatT);
  try{ if(S.ch){ S.ch.send({type:'broadcast',event:'bye',payload:{uid:S.uid}}); } }catch(_){}
  try{ if(S.ch&&S.sb){ S.ch.untrack(); S.sb.removeChannel(S.ch); } }catch(_){}
  S.ch=null;
  Object.keys(S.pcs).forEach(function(k){try{S.pcs[k].close();}catch(_){}}); S.pcs={};
  document.querySelectorAll('audio[id^=r2aud-]').forEach(function(a){a.remove();});
  if(S.stream){ S.stream.getTracks().forEach(function(t){t.stop();}); S.stream=null; }
  if(S.room){ gas({room:"leave",tk:window.AX.tk,c:S.room.code}); }
  S.room=null; S.presence=[];
  var w=document.getElementById('r2wrap'); if(w) w.classList.remove('on');
  app.innerHTML='';
}
/* ---------- entry ---------- */
function open(){
  mount(); me();
  var w=document.getElementById('r2wrap'); if(w) w.classList.add('on');
  renderRooms();
}
function joinCode(code,k){ mount(); me(); var w=document.getElementById('r2wrap'); if(w) w.classList.add('on'); joinRoom(code,k||''); }
function bootFromUrl(){
  var m=location.search.match(/[?&]room=([a-z0-9]{4,8})/i);
  if(!m) return false;
  var k=(location.search.match(/[?&]k=([a-f0-9]{16,})/i)||[])[1]||'';
  setTimeout(function(){ joinCode(m[1],k); },600);
  return true;
}
window.ELGR2={open:open,join:joinCode,boot:bootFromUrl};
if(!window.__R2BOOT){ window.__R2BOOT=1; var __n=0; var __t=setInterval(function(){ __n++; try{ if(bootBtn()||__n>20){ clearInterval(__t); } }catch(e){ if(__n>20) clearInterval(__t); } },1200); }
})();
