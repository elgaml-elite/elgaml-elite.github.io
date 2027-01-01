/* توبة — التثبيت الذكي (عربي/إنجليزي): بانر آيفون بسهم متحرك، زرار أندرويد بـbeforeinstallprompt،
   ورسالة للمتصفحات اللي جوّه التطبيقات (واتساب/انستجرام/فيسبوك/تليجرام). بيشتغل على الموقع بس. */
(function(){
  var ua = navigator.userAgent || '';
  if (window.AndroidBridge) return;                 /* جوّه الـAPK مفيش داعي */
  if (!/^https?:/.test(location.protocol || '')) return;

  var I18N = {
    ar: {
      dir:'rtl', lang:'ar',
      appTag:'تَوبة — إسماعيل الجمل',
      pageTitle:'ثبّت «تَوبة» على شاشتك',
      pageSub:'أيقونة على الشاشة الرئيسية، بتفتح زي أي تطبيق، من غير متصفح ومن غير حساب.',
      bannerTitle:'ثبّت «تَوبة» على شاشتك',
      bannerSub:'خطوتين بس، ومن غير أي حساب',
      s1:'دوس على زرار المشاركة',
      s1s:'المربع اللي فيه سهم لفوق، تحت في نص الشاشة',
      s2:'اختار «إضافة إلى الشاشة الرئيسية»',
      s2s:'بتلاقيه في القايمة اللي بتفتح، وانزل لتحت لو مش ظاهر',
      close:'إغلاق', ok:'تمام، هعمل كده',
      androidSub:'أيقونة على الشاشة، وتفتح زي أي تطبيق',
      install:'ثبّت التطبيق',
      apkAsk:'الزرار مش شغال؟', apk:'نزّل ملف التثبيت (APK)',
      inAppTitle:'افتح اللينك في سفاري',
      inAppSub:'انت جوّه متصفح تطبيق تاني، والتثبيت مش بيشتغل من هنا',
      inApp1:'دوس على النقط التلاتة فوق (أو زرار المشاركة)',
      inApp1s:'واختار «Open in Safari» أو «فتح في سفاري»',
      inApp2:'لما الصفحة تفتح في سفاري، هتلاقي بانر التثبيت ظهر لوحده',
      copy:'انسخ اللينك', copied:'اتنسخ ✓ — افتحه في سفاري',
      doneTitle:'التطبيق متثبت عندك', doneSub:'تقدر تفتحه من الأيقونة على الشاشة الرئيسية',
      open:'افتح توبة',
      otherTitle:'التثبيت حسب نوع الموبايل',
      otherIos:'آيفون: من سفاري، زرار المشاركة ← «إضافة إلى الشاشة الرئيسية».',
      otherAndroid:'أندرويد: من كروم، النقط التلاتة ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
      toggle:'English', safariShare:'زرار المشاركة في سفاري'
    },
    en: {
      dir:'ltr', lang:'en',
      appTag:'Tawba — Ismail Elgaml',
      pageTitle:'Install Tawba on your screen',
      pageSub:'An icon on your home screen that opens like an app, with no browser and no account.',
      bannerTitle:'Install Tawba on your screen',
      bannerSub:'Two steps, no account needed',
      s1:'Tap the Share button',
      s1s:'The square with an arrow, at the bottom centre of the screen',
      s2:'Choose “Add to Home Screen”',
      s2s:'It is in the menu that opens; scroll down if you do not see it',
      close:'Close', ok:'Got it',
      androidSub:'An icon on your screen that opens like an app',
      install:'Install the app',
      apkAsk:'Button not working?', apk:'Download the APK',
      inAppTitle:'Open the link in Safari',
      inAppSub:'You are inside another app’s browser, and installing does not work from here',
      inApp1:'Tap the three dots at the top (or the Share button)',
      inApp1s:'and choose “Open in Safari”',
      inApp2:'Once it opens in Safari, the install banner appears by itself',
      copy:'Copy the link', copied:'Copied ✓ — open it in Safari',
      doneTitle:'The app is already installed', doneSub:'Open it from the icon on your home screen',
      open:'Open Tawba',
      otherTitle:'How to install on your phone',
      otherIos:'iPhone: in Safari, tap Share, then “Add to Home Screen”.',
      otherAndroid:'Android: in Chrome, tap the three dots, then “Install app” or “Add to Home screen”.',
      toggle:'عربي', safariShare:'Share button in Safari'
    }
  };
  var LKEY = 'tw_lang';
  function lang(){
    try { var s = localStorage.getItem(LKEY); if (s === 'ar' || s === 'en') return s; } catch(e) {}
    return /^ar/i.test(navigator.language || '') ? 'ar' : 'en';
  }
  function T(k){ return I18N[lang()][k]; }

  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|TikTok|Snapchat|Pinterest|MicroMessenger/i.test(ua);
  var isSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS|mercury/i.test(ua) && !inApp;
  var isAndroid = /Android/i.test(ua) && !inApp;
  var standalone = false;
  try { standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch(e) {}

  var SHARE = '<svg class="twg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 8.4 6.8l1.1 1.1 1.7-1.7V15h1.6V6.2l1.7 1.7 1.1-1.1L12 3.2zM6 10.6h3v1.6H7.6v8.2h8.8v-8.2H15v-1.6h3V22H6V10.6z"/></svg>';
  var ADD   = '<svg class="twg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4V4zm1.6 1.6v3.8h3.8V5.6H5.6zM13 4h7v7h-7V4zm1.6 1.6v3.8h3.8V5.6h-3.8zM4 13h7v7H4v-7zm1.6 1.6v3.8h3.8v-3.8H5.6zM17.2 13h1.6v2.4H21v1.6h-2.2V20h-1.6v-3H15v-1.6h2.2V13z"/></svg>';
  var DOWN  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 5.6 13l1.5-1.5 3.9 4V3.5h2v12l3.9-4L18.4 13z"/></svg>';

  var CSS = ''
  + '.twb{position:fixed;inset-inline:0;bottom:0;z-index:99998;background:#FFFDF7;border-top:1px solid #E6D8B8;'
  + 'border-radius:22px 22px 0 0;box-shadow:0 -12px 40px rgba(20,50,40,.22);padding:14px 16px 18px;'
  + 'font-family:Amiri,system-ui,sans-serif;color:#2A2A22;transform:translateY(110%);'
  + 'transition:transform .45s cubic-bezier(.16,1,.3,1);max-height:80vh;overflow:auto}'
  + '.twb.on{transform:translateY(0)}'
  + '.twb .hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}'
  + '.twb .hd img{width:38px;height:38px;border-radius:11px;box-shadow:0 3px 10px rgba(30,68,54,.25)}'
  + '.twb .hd b{font-size:17px;color:#1E4436;display:block}'
  + '.twb .hd span{display:block;font-size:12px;color:#8A7A56}'
  + '.twb .x{margin-inline-start:auto;border:0;background:#F1E8D2;color:#1E4436;font:600 13px Amiri,system-ui;padding:7px 14px;border-radius:999px}'
  + '.twb ol{margin:0;padding:0;list-style:none}'
  + '.twb li{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px dashed #EDE2C8}'
  + '.twb li:first-child{border-top:0}'
  + '.twb .n{flex:0 0 26px;height:26px;border-radius:50%;background:#1E4436;color:#F3E7C9;font:700 13px/26px Amiri,system-ui;text-align:center}'
  + '.twb .tx{font-size:14px;line-height:1.5}'
  + '.twb .tx small{display:block;color:#7E6E4C;font-size:12px;margin-top:2px}'
  + '.twg{width:24px;height:24px;flex:0 0 24px;fill:#1E4436;opacity:.9;vertical-align:-6px;margin:0 4px}'
  + '.twb .arrow{display:flex;justify-content:center;margin:-2px 0 -2px}'
  + '.twb .arrow svg{width:26px;height:26px;fill:#C6A15B;animation:twDown 1.15s ease-in-out infinite}'
  + '@keyframes twDown{0%,100%{transform:translateY(-4px);opacity:.5}50%{transform:translateY(5px);opacity:1}}'
  + '.twb .cta2{display:block;width:100%;margin-top:10px;border:0;border-radius:14px;background:#1E4436;color:#F3E7C9;font:700 16px Amiri,system-ui;padding:13px}'
  + '.twb .apk{display:block;text-align:center;margin-top:8px;font-size:12px;color:#7E6E4C}'
  + '.twb .apk a{color:#1E4436;font-weight:700}';

  function seen(){ try{ return localStorage.getItem('tw_install_seen_v1') === '1'; }catch(e){ return false; } }
  function mark(){ try{ localStorage.setItem('tw_install_seen_v1','1'); }catch(e){} }
  function q(s,r){ return (r||document).querySelector(s); }

  var openSheet = null;
  function sheet(html){
    if (!q('style[data-tw]')) { var st=document.createElement('style'); st.setAttribute('data-tw','1'); st.textContent=CSS; document.head.appendChild(st); }
    if (openSheet) { openSheet.remove(); openSheet = null; }
    var d = document.createElement('div'); d.className='twb'; d.setAttribute('role','dialog');
    d.setAttribute('dir', I18N[lang()].dir); d.setAttribute('lang', I18N[lang()].lang);
    d.innerHTML = html; document.body.appendChild(d); openSheet = d;
    requestAnimationFrame(function(){ d.classList.add('on'); });
    function shut(){ d.classList.remove('on'); mark(); setTimeout(function(){ d.remove(); if (openSheet===d) openSheet=null; }, 400); }
    var x = q('.x', d); if (x) x.addEventListener('click', shut);
    var y = q('.x2', d); if (y) y.addEventListener('click', shut);
    return d;
  }

  function iosBanner(){
    if (seen()) return;
    sheet('<div class="arrow">'+DOWN+'</div>'
      + '<div class="hd"><img src="img/icon-96.png" alt=""><div><b>'+T('bannerTitle')+'</b><span>'+T('bannerSub')+'</span></div><button class="x">'+T('close')+'</button></div>'
      + '<ol><li><span class="n">1</span><div class="tx">'+T('s1')+SHARE+'<small>'+T('s1s')+'</small></div></li>'
      + '<li><span class="n">2</span><div class="tx">'+T('s2')+ADD+'<small>'+T('s2s')+'</small></div></li></ol>'
      + '<button class="cta2 x2">'+T('ok')+'</button>');
  }
  function inAppBanner(){
    if (seen()) return;
    var d = sheet('<div class="hd"><img src="img/icon-96.png" alt=""><div><b>'+T('inAppTitle')+'</b><span>'+T('inAppSub')+'</span></div><button class="x">'+T('close')+'</button></div>'
      + '<ol><li><span class="n">1</span><div class="tx">'+T('inApp1')+'<small>'+T('inApp1s')+'</small></div></li>'
      + '<li><span class="n">2</span><div class="tx">'+T('inApp2')+'</div></li></ol>'
      + '<button class="cta2 cp">'+T('copy')+'</button>');
    var b = q('.cp', d);
    if (b) b.addEventListener('click', function(){
      var link = location.href;
      try { navigator.clipboard.writeText(link); } catch(e) {
        var ta=document.createElement('textarea'); ta.value=link; document.body.appendChild(ta); ta.select();
        try{ document.execCommand('copy'); }catch(e2){} ta.remove();
      }
      b.textContent = T('copied');
    });
  }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; if (isAndroid) androidBanner(); });
  function androidBanner(){
    if (seen()) return;
    var d = sheet('<div class="hd"><img src="img/icon-96.png" alt=""><div><b>'+T('bannerTitle')+'</b><span>'+T('androidSub')+'</span></div><button class="x">'+T('close')+'</button></div>'
      + '<button class="cta2 go">'+T('install')+'</button>'
      + '<span class="apk">'+T('apkAsk')+' <a href="tawba-v1.31.apk" download>'+T('apk')+'</a></span>');
    var g = q('.go', d);
    if (g) g.addEventListener('click', function(){
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function(){ mark(); if (d.parentNode) d.remove(); }); }
      else { location.href = 'tawba-v1.31.apk'; }
    });
  }

  /* ===== صفحة install.html (لو موجودة) ===== */
  function renderPage(){
    var root = document.getElementById('twInstallPage');
    if (!root) return;
    var t = I18N[lang()];
    document.documentElement.setAttribute('dir', t.dir);
    document.documentElement.setAttribute('lang', t.lang);
    root.querySelectorAll('[data-t]').forEach(function(el){ el.textContent = t[el.getAttribute('data-t')] || ''; });
    root.querySelectorAll('[data-t-html]').forEach(function(el){ el.innerHTML = t[el.getAttribute('data-t-html')] || ''; });
    var lb = document.getElementById('twLangBtn'); if (lb) lb.textContent = t.toggle;
    ['ios','android','inapp','done','other'].forEach(function(k){
      var c = document.getElementById('card-'+k); if (c) c.classList.toggle('hidden', false);
    });
    var show = standalone ? 'done' : (inApp ? 'inapp' : (isSafari || isIOS ? 'ios' : (isAndroid ? 'android' : 'other')));
    if (show === 'other') show = 'other';
    ['ios','android','inapp','done','other'].forEach(function(k){
      var c = document.getElementById('card-'+k); if (c) c.classList.toggle('hidden', k !== show);
    });
    var g1 = document.getElementById('stepShareGlyph'); if (g1) g1.innerHTML = SHARE;
    var g2 = document.getElementById('stepAddGlyph'); if (g2) g2.innerHTML = ADD;
    var ab = document.getElementById('pageAndroidBtn');
    if (ab) ab.onclick = function(){
      if (deferred) { deferred.prompt(); }
      else { location.href = 'tawba-v1.31.apk'; }
    };
    var cb = document.getElementById('pageCopyBtn');
    if (cb) cb.onclick = function(){
      var link = location.href;
      try { navigator.clipboard.writeText(link); } catch(e) {}
      cb.textContent = t.copied;
    };
  }
  function setLang(l){
    try { localStorage.setItem(LKEY, l); } catch(e) {}
    renderPage();
    if (openSheet) { var had = openSheet; had.remove(); openSheet = null; run(true); }
  }

  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js'); } catch(e) {}

  function run(force){
    if (standalone) return;
    if (inApp) return inAppBanner();
    if (isSafari || (isIOS && !inApp)) return iosBanner();
    if (isAndroid) return androidBanner();
  }
  function boot(){
    renderPage();
    var lb = document.getElementById('twLangBtn');
    if (lb) lb.addEventListener('click', function(){ setLang(lang() === 'ar' ? 'en' : 'ar'); });
    if (document.getElementById('twInstallPage')) {
      if (inApp) setTimeout(inAppBanner, 800);
      else if (isSafari || isIOS) setTimeout(iosBanner, 1200);
      else if (isAndroid) setTimeout(androidBanner, 1200);
    } else setTimeout(run, 900);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 60);
  else document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 60); });

  window.TWInstall = { ios: iosBanner, inApp: inAppBanner, android: androidBanner, page: renderPage, setLang: setLang };
})();
