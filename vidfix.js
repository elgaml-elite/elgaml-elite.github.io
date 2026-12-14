/* ===== ELGAML ELITE — إصلاح مدة تسجيلات الرومات (MP4 مجزّأ) =====
   ملف مستقل، مش بيلمس rooms5.js.
   التصميم: مفيش أي منع للتنزيل. التنزيل الأصلي بيحصل زي ما هو،
   وفي الخلفية بنجهّز نسخة مصلّحة، ولما تخلص بنعرض شريط فيه لينك <a download> حقيقي
   «النسخة المصلّحة جاهزة — اضغط للحفظ». الضغطة دي إشارة مستخدم جديدة وشغالة على آيفون.
   أي فشل: مفيش شريط، والملف الأصلي نزل عادي. */
(function () {
  'use strict';
  if (window.__vidFixOn) return;
  window.__vidFixOn = 1;
  var VER = '2';
  function log(o) { try { o.v = VER; o.t = Date.now(); localStorage.setItem('eg_vidfix_last', JSON.stringify(o)); } catch (e) {} }
  try { localStorage.setItem('eg_vidfix_on', JSON.stringify({ v: VER, t: Date.now(), href: location.href })); } catch (e) {}

  var blobs = {}, fixed = {}, clicked = {}, fixing = {};
  var _cou = window.URL && window.URL.createObjectURL;
  if (_cou) {
    window.URL.createObjectURL = function (b) {
      var u = _cou.apply(window.URL, arguments);
      try {
        if (b && /mp4/i.test(b.type || '') && b.size > 1024 && !fixing[u]) {
          blobs[u] = b; fixing[u] = 1;
          fixBlob(b).then(function (res) {
            fixing[u] = 0;
            if (!res || !res.blob) {
              log({ ok: 0, why: 'nofix', size: b.size, type: b.type || '' });
              if (clicked[u]) toastMsg('مش قادر أصلّح الملف');
              return;
            }
            fixed[u] = _cou.call(window.URL, res.blob);
            window.__vfMs = res.ms;
            log({ ok: 1, ms: res.ms, size: b.size, out: res.blob.size, type: b.type || '', auto: clicked[u] ? 0 : 1 });
            if (clicked[u]) showBar(res.blob, '');
          }).catch(function (e) { fixing[u] = 0; log({ ok: 0, why: 'err', msg: String(e && e.message || e) }); });
        }
      } catch (e) {}
      return u;
    };
  }

  function u8(b) { return new Uint8Array(b); }
  function r32(d, o) { return ((d[o] << 24) | (d[o + 1] << 16) | (d[o + 2] << 8) | d[o + 3]) >>> 0; }
  function type(d, o) { return String.fromCharCode(d[o + 4], d[o + 5], d[o + 6], d[o + 7]); }

  function boxes(d, from, to, cb) {
    var off = from;
    while (off + 8 <= to) {
      var sz = r32(d, off);
      if (sz === 1) { if (off + 16 > to) break; sz = r32(d, off + 8) * 4294967296 + r32(d, off + 12); }
      if (sz < 8 || off + sz > to) break;
      if (cb(type(d, off), off, sz, off + 8) === false) return;
      off += sz;
    }
  }

  /* المدة الحقيقية من الفراجمنتس: tfdt + مجموع مدد العينات في trun، على timescale الـmdhd */
  function fragDurMs(d) {
    var mdhdTs = {}, mvhdTs = 0, mvhdDur = 0;
    boxes(d, 0, d.length, function (t, o, sz, body) {
      if (t !== 'moov') return;
      boxes(d, body, o + sz, function (t2, o2, s2, b2) {
        if (t2 === 'mvhd') {
          var v = d[b2];
          mvhdTs = v === 1 ? r32(d, b2 + 20) : r32(d, b2 + 12);
          mvhdDur = v === 1 ? (r32(d, b2 + 24) * 4294967296 + r32(d, b2 + 28)) : r32(d, b2 + 16);
        } else if (t2 === 'trak') {
          var tid = 0;
          boxes(d, b2, o2 + s2, function (t3, o3, s3, b3) {
            if (t3 === 'tkhd') { tid = r32(d, b3 + (d[b3] === 1 ? 20 : 12)); }
            else if (t3 === 'mdia') {
              boxes(d, b3, o3 + s3, function (t4, o4, s4, b4) {
                if (t4 !== 'mdhd') return;
                var v4 = d[b4], ts4 = v4 === 1 ? r32(d, b4 + 20) : r32(d, b4 + 12);
                if (tid && ts4) mdhdTs[tid] = ts4;
              });
            }
          });
        }
      });
    });
    var best = 0;
    boxes(d, 0, d.length, function (t, o, sz, body) {
      if (t !== 'moof') return;
      boxes(d, body, o + sz, function (t2, o2, s2, b2) {
        if (t2 !== 'traf') return;
        var tid = 0, base = 0, acc = 0;
        boxes(d, b2, o2 + s2, function (t3, o3, s3, b3) {
          if (t3 === 'tfhd') {
            var fl = r32(d, b3) & 0xffffff;
            tid = r32(d, b3 + 4);
            if (fl & 0x1) base = r32(d, b3 + 8) * 4294967296 + r32(d, b3 + 12);
          } else if (t3 === 'tfdt') {
            base = d[b3] === 1 ? (r32(d, b3 + 4) * 4294967296 + r32(d, b3 + 8)) : r32(d, b3 + 4);
          } else if (t3 === 'trun') {
            var f2 = r32(d, b3) & 0xffffff, n = r32(d, b3 + 4), p = b3 + 8;
            var hasDur = !!(f2 & 0x100);
            if (f2 & 0x1) p += 4;
            if (f2 & 0x4) p += 4;
            for (var i = 0; i < n && p + 4 <= d.length; i++) {
              if (hasDur) { acc += r32(d, p); p += 4; }
              if (f2 & 0x200) p += 4;
              if (f2 & 0x400) p += 4;
              if (f2 & 0x800) p += 4;
            }
          }
        });
        var ts = mdhdTs[tid] || mvhdTs || 1000;
        var ms = (base + acc) * 1000 / ts;
        if (ms > best) best = ms;
      });
    });
    if (!best && mvhdTs && mvhdDur) best = mvhdDur * 1000 / mvhdTs;
    return Math.round(best);
  }

  function put(d, o, v, wide) {
    if (wide) { for (var i = 7; i >= 0; i--) { d[o + i] = v % 256; v = Math.floor(v / 256); } }
    else { d[o] = (v >>> 24) & 255; d[o + 1] = (v >>> 16) & 255; d[o + 2] = (v >>> 8) & 255; d[o + 3] = v & 255; }
  }

  function fixHeaders(d, durMs) {
    var mts = 1000, touched = 0;
    boxes(d, 0, d.length, function (t, o, sz, body) {
      if (t !== 'moov') return;
      boxes(d, body, o + sz, function (t2, o2, s2, b2) {
        if (t2 === 'mvhd') {
          var v = d[b2];
          mts = v === 1 ? r32(d, b2 + 20) : r32(d, b2 + 12);
          if (!mts) mts = 1000;
          put(d, v === 1 ? b2 + 24 : b2 + 16, Math.round(durMs * mts / 1000), v === 1);
          touched++;
        } else if (t2 === 'trak') {
          boxes(d, b2, o2 + s2, function (t3, o3, s3, b3) {
            if (t3 === 'tkhd') {
              var v3 = d[b3];
              put(d, v3 === 1 ? b3 + 28 : b3 + 20, Math.round(durMs * mts / 1000), v3 === 1);
              touched++;
            } else if (t3 === 'mdia') {
              boxes(d, b3, o3 + s3, function (t4, o4, s4, b4) {
                if (t4 !== 'mdhd') return;
                var v4 = d[b4], ts4 = v4 === 1 ? r32(d, b4 + 20) : r32(d, b4 + 12);
                if (!ts4) ts4 = mts;
                put(d, v4 === 1 ? b4 + 24 : b4 + 16, Math.round(durMs * ts4 / 1000), v4 === 1);
                touched++;
              });
            }
          });
        }
      });
    });
    return touched;
  }

  /* بيرجع {blob, ms} أو null لو مفيش تصليح */
  function fixBlob(blob) {
    if (!blob || !/mp4/i.test(blob.type || '')) return Promise.resolve(null);
    if (blob.size < 1024) return Promise.resolve(null);
    return blob.arrayBuffer().then(function (buf) {
      try {
        var d = u8(buf);
        var ms = fragDurMs(d);
        if (!ms || ms < 1000) return null;
        if (!fixHeaders(d, ms)) return null;
        return { blob: new Blob([d], { type: blob.type || 'video/mp4' }), ms: ms };
      } catch (e) { return null; }
    }).catch(function () { return null; });
  }

  var done = {}, doing = {}, bar = null, barTimer = null;

  function hideBar() {
    if (barTimer) { clearTimeout(barTimer); barTimer = null; }
    if (bar) { try { bar.remove(); } catch (e) {} bar = null; }
  }

  function toastMsg(t) {
    try {
      var old = document.getElementById('egVidFixToast');
      if (old) { try { old.remove(); } catch (e) {} }
      var d = document.createElement('div');
      d.id = 'egVidFixToast';
      d.textContent = t;
      d.setAttribute('style', 'position:fixed;z-index:2147483000;left:10px;right:10px;bottom:12px;background:#3a1020;color:#fff;border:1px solid #6a2a44;border-radius:14px;padding:10px 14px;font:14px/1.5 system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:center;direction:rtl');
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 9000);
    } catch (e) {}
  }

  function showBar(blob, name) {
    try {
      var old = document.getElementById('egVidFixBar');
      if (old) { try { old.remove(); } catch (e) {} }
      var u = URL.createObjectURL(blob);
      var d = document.createElement('div');
      d.id = 'egVidFixBar';
      d.setAttribute('style', 'position:fixed;z-index:2147483000;left:10px;right:10px;bottom:12px;background:#101018;color:#fff;border:1px solid #3a3a55;border-radius:14px;padding:10px 12px;font:14px/1.5 system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);display:flex;align-items:center;gap:10px;flex-wrap:wrap;direction:rtl');
      var txt = document.createElement('span');
      txt.textContent = 'اتصلحت: ' + Math.round((window.__vfMs || 0) / 1000) + ' ثانية — اضغط للحفظ';
      txt.setAttribute('style', 'flex:1 1 auto');
      var a = document.createElement('a');
      a.href = u; a.download = name || 'room.mp4';
      a.textContent = 'حفظ النسخة المصلّحة';
      a.setAttribute('style', 'background:#2f7d32;color:#fff;text-decoration:none;padding:8px 14px;border-radius:10px;font-weight:700');
      var x = document.createElement('button');
      x.type = 'button'; x.textContent = '×';
      x.setAttribute('style', 'background:transparent;border:0;color:#aaa;font-size:20px;line-height:1;padding:0 4px;cursor:pointer');
      x.onclick = function () { hideBar(); };
      d.appendChild(txt); d.appendChild(a); d.appendChild(x);
      document.body.appendChild(d);
      bar = d;
      barTimer = setTimeout(function () { hideBar(); }, 120000);
    } catch (e) {}
  }

  /* swap href before the default download runs: no preventDefault, no stopPropagation */
  document.addEventListener('click', function (ev) {
    try {
      var el = ev.target;
      while (el && el !== document && !(el.tagName === 'A' && el.hasAttribute && el.hasAttribute('download'))) el = el.parentNode;
      if (!el || el === document || !el.getAttribute) return;
      var href = el.getAttribute('href') || '';
      if (href.indexOf('blob:') !== 0) return;
      if (fixed[href]) {
        el.setAttribute('href', fixed[href]);
        log({ ok: 1, why: 'swapped', ms: window.__vfMs || 0 });
        return;
      }
      if (fixing[href] || blobs[href]) { clicked[href] = 1; return; }
    } catch (e) {}
  }, true);


  /* pause / resume for the recorder */
  var _MR = window.MediaRecorder, curMR = null, pbtn = null, ptimer = null;
  function pLog(o) { try { o.t = Date.now(); localStorage.setItem('eg_rec_pause_last', JSON.stringify(o)); } catch (e) {} }
  function hideBtn() { if (pbtn) { try { pbtn.remove(); } catch (e) {} pbtn = null; } }
  function paintBtn() {
    if (!curMR || !pbtn) return;
    if (curMR.state === 'paused') {
      pbtn.textContent = '\u25B6 \u0627\u0633\u062a\u0643\u0645\u0627\u0644';
      pbtn.style.background = '#8a6d1f';
      pbtn.style.borderColor = '#c9a227';
    } else {
      pbtn.textContent = '\u23F8 \u0625\u064a\u0642\u0627\u0641 \u0645\u0624\u0642\u062a';
      pbtn.style.background = '#1d1d28';
      pbtn.style.borderColor = '#3a3a55';
    }
  }
  function showBtn() {
    if (pbtn) return;
    try {
      pbtn = document.createElement('button');
      pbtn.id = 'egRecPause';
      pbtn.type = 'button';
      pbtn.setAttribute('style', 'position:fixed;bottom:18px;left:14px;z-index:2147483000;background:#1d1d28;color:#fff;border:1px solid #3a3a55;border-radius:12px;padding:9px 14px;font:600 13px/1 system-ui,-apple-system,Segoe UI,Tahoma,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4);direction:rtl');
      pbtn.onclick = function (e) {
        try {
          e.preventDefault(); e.stopPropagation();
          if (!curMR) return;
          var now = Date.now();
          if (now - lastTap < 700) { plog('ignored-double-tap'); return; }
          lastTap = now;
          if (curMR.state === 'paused') {
            userPaused = 0;
            var r = curMR.__vfR || curMR.resume;
            r.call(curMR);
            plog('resume');
          } else if (curMR.state === 'recording') {
            userPaused = 1;
            curMR.pause();
            plog('pause');
          }
          setTimeout(paintBtn, 120);
        } catch (x) {}
      };
      document.body.appendChild(pbtn);
      paintBtn();
    } catch (e) {}
  }
  var userPaused = 0, lastTap = 0;
  function plog(a) {
    try {
      var arr = JSON.parse(localStorage.getItem('eg_rec_pause_log') || '[]');
      arr.push({ a: a, t: Date.now(), st: curMR ? curMR.state : '?' });
      if (arr.length > 12) arr = arr.slice(-12);
      localStorage.setItem('eg_rec_pause_log', JSON.stringify(arr));
    } catch (e) {}
  }
  function track(mr) {
    try {
      if (!mr || typeof mr.pause !== 'function' || typeof mr.resume !== 'function') return;
      curMR = mr;
      userPaused = 0;
      /* rooms5 فيها watchdog كل ثانية: لو mr.state === 'paused' بتنادي mr.resume() لوحدها.
         بنمنع نداءاتها بس، وبنستخدم النسخة الأصلية لما المستخدم يدوس استكمال. */
      try {
        if (!mr.__vfR) {
          var origR = mr.resume.bind(mr);
          mr.__vfR = origR;
          mr.resume = function () { if (userPaused) { plog('blocked-auto-resume'); return; } return origR(); };
        }
      } catch (e) {}
      if (ptimer) clearInterval(ptimer);
      ptimer = setInterval(function () {
        try {
          if (!curMR || curMR.state === 'inactive') { hideBtn(); clearInterval(ptimer); ptimer = null; return; }
          showBtn(); paintBtn();
        } catch (e) {}
      }, 700);
      showBtn();
    } catch (e) {}
  }
  if (_MR && _MR.prototype) {
    var MRW = function (st, op) { var mr = new _MR(st, op); try { track(mr); } catch (e) {} return mr; };
    MRW.prototype = _MR.prototype;
    try { if (_MR.isTypeSupported) MRW.isTypeSupported = function (t) { return _MR.isTypeSupported(t); }; } catch (e) {}
    window.MediaRecorder = MRW;
  }

  window.vidFixBlob = fixBlob;
  window.vidFixFragDurMs = function (buf) { try { return fragDurMs(u8(buf)); } catch (e) { return 0; } };
})();
