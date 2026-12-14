/* ============================================================================
   ELGAML ELITE — محاضرات الرومات
   تسجيل المحاضرة في الروم ← رفع مجزّأ ← يوتيوب Unlisted ← قسم «الشروحات»

   ملف إضافي لمشروع Apps Script. مفيش أي دالة قديمة اتغيرت.
   المطلوب في doPost فقط: سطر واحد قبل سطر الأدمن:
       if (q.room) return json(roomOp(q));
       if (q.lecture) return json(lecOp_(q));      // <-- السطر الجديد
       if (!isAdmTok_(q.t)) return json({error: 'no'});

   المتطلبات (مرة واحدة):
   - تفعيل YouTube Data API v3 على مشروع جوجل المرتبط بالسكربت.
   - إضافة الصلاحية https://www.googleapis.com/auth/youtube في appsscript.json.
   - إعادة تفويض المشروع (تشغيل أي دالة → Allow).

   التخزين: شيت «lectures» جوه نفس ملف الحسابات (accsheet)،
   والفيديو نفسه على يوتيوب (Unlisted) — مفيش ملفات فيديو على درايف.
   ============================================================================ */

var LEC_TAB = 'lectures';
var LEC_COLS = ['id', 'room', 'title', 'subject', 'date', 'host', 'hkey', 'dur', 'size', 'mime', 'yt', 'status', 'created', 'updated', 'published', 'err'];
var LEC_CHUNK = 2 * 1024 * 1024; // 2MB — لازم تكون من مضاعفات 256KB ليوتيوب

/* ---------- الشيت ---------- */
function lecSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('accsheet');
  if (!id) throw new Error('accsheet property missing');
  var ss = SpreadsheetApp.openById(id);
  var sh = ss.getSheetByName(LEC_TAB);
  if (!sh) {
    sh = ss.insertSheet(LEC_TAB);
    sh.appendRow(LEC_COLS);
    sh.setFrozenRows(1);
  }
  if (sh.getLastRow() === 0) sh.appendRow(LEC_COLS);
  return sh;
}

function lecAll_() {
  var c = CacheService.getScriptCache();
  var hit = c.get('lec_rows');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var v = lecSheet_().getDataRange().getValues();
  var head = v[0] || LEC_COLS, out = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    var o = { _row: i + 1 };
    for (var j = 0; j < head.length; j++) o[String(head[j])] = v[i][j];
    out.push(o);
  }
  try { c.put('lec_rows', JSON.stringify(out), 30); } catch (e) {}
  return out;
}

function lecBust_() { try { CacheService.getScriptCache().remove('lec_rows'); } catch (e) {} }

function lecGet_(id) {
  var a = lecAll_();
  for (var i = 0; i < a.length; i++) if (String(a[i].id) === String(id)) return a[i];
  return null;
}

function lecCol_(name) { return LEC_COLS.indexOf(name) + 1; }

function lecSet_(id, patch) {
  var sh = lecSheet_(), row = 0, a = lecAll_();
  for (var i = 0; i < a.length; i++) if (String(a[i].id) === String(id)) { row = a[i]._row; break; }
  if (!row) return false;
  patch = patch || {};
  patch.updated = Date.now();
  for (var k in patch) {
    var col = lecCol_(k);
    if (col > 0) sh.getRange(row, col).setValue(patch[k]);
  }
  lecBust_();
  return true;
}

function lecAdd_(o) {
  var sh = lecSheet_(), row = [];
  for (var i = 0; i < LEC_COLS.length; i++) row.push(o[LEC_COLS[i]] != null ? o[LEC_COLS[i]] : '');
  sh.appendRow(row);
  lecBust_();
}

function lecPub_(o) {
  return {
    id: String(o.id || ''),
    title: String(o.title || ''),
    subject: String(o.subject || ''),
    date: String(o.date || ''),
    dur: Number(o.dur) || 0,
    yt: String(o.yt || ''),
    host: String(o.host || ''),
    status: String(o.status || '')
  };
}

function lecAdminShape_(o) {
  var p = lecPub_(o);
  p.size = Number(o.size) || 0;
  p.mime = String(o.mime || '');
  p.room = String(o.room || '');
  p.err = String(o.err || '');
  p.published = Number(o.published) ? 1 : 0;
  p.created = Number(o.created) || 0;
  p.updated = Number(o.updated) || 0;
  return p;
}

/* ---------- يوتيوب (Resumable) ---------- */
function lecYt_(path, opt) {
  opt = opt || {};
  opt.headers = opt.headers || {};
  opt.headers['Authorization'] = 'Bearer ' + ScriptApp.getOAuthToken();
  opt.muteHttpExceptions = true;
  return UrlFetchApp.fetch('https://www.googleapis.com/' + path, opt);
}

function lecYtStart_(title, desc, size) {
  var body = {
    snippet: { title: String(title || 'محاضرة').slice(0, 95), description: String(desc || '').slice(0, 4000), categoryId: '27' },
    status: { privacyStatus: 'unlisted', embeddable: true, selfDeclaredMadeForKids: false }
  };
  var h = { 'X-Upload-Content-Type': 'video/webm' };
  if (size) h['X-Upload-Content-Length'] = String(size);
  var r = lecYt_('upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(body), headers: h
  });
  var code = r.getResponseCode();
  if (code !== 200 && code !== 201) return { error: 'ytstart', code: code, msg: String(r.getContentText() || '').slice(0, 300) };
  var hs = r.getHeaders() || {}, loc = hs['Location'] || hs['location'] || '';
  if (!loc) return { error: 'ytloc' };
  return { ok: 1, url: loc };
}

function lecYtPut_(sess, bytes, start, total) {
  var end = start + bytes.length - 1;
  var r = UrlFetchApp.fetch(sess, {
    method: 'put',
    contentType: 'video/webm',
    payload: bytes,
    headers: { 'Content-Range': 'bytes ' + start + '-' + end + '/' + (total ? String(total) : '*') },
    muteHttpExceptions: true
  });
  var code = r.getResponseCode();
  if (code === 308) return { ok: 1, done: 0, next: end + 1 };
  if (code === 200 || code === 201) {
    var j = null; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    if (j && j.id) return { ok: 1, done: 1, id: j.id };
    return { error: 'ytresp', code: code, msg: String(r.getContentText() || '').slice(0, 300) };
  }
  return { error: 'ytput', code: code, msg: String(r.getContentText() || '').slice(0, 300) };
}

function lecYtDel_(vid) {
  try {
    var r = lecYt_('youtube/v3/videos?id=' + encodeURIComponent(vid), { method: 'delete' });
    return r.getResponseCode() < 300;
  } catch (e) { return false; }
}

function lecYtMeta_(vid, title, desc) {
  try {
    var r = lecYt_('youtube/v3/videos?part=snippet', {
      method: 'put', contentType: 'application/json',
      payload: JSON.stringify({ id: vid, snippet: { title: String(title).slice(0, 95), description: String(desc || '').slice(0, 4000), categoryId: '27' } })
    });
    return r.getResponseCode() < 300;
  } catch (e) { return false; }
}

/* ---------- مساعدات ---------- */
function lecKey_(q) { return acctVerify_(q.tk); }

function lecHostOk_(key, code) {
  if (!key || !code) return false;
  var p = PropertiesService.getScriptProperties();
  var R = {}; try { R = JSON.parse(p.getProperty('rooms') || '{}'); } catch (e) { R = {}; }
  var room = R[String(code)];
  if (!room) return false;
  return String(room.t || '') === String(key);
}

function lecName_(key) {
  try { var row = acctGet_(key); return row && row.name ? String(row.name) : ''; } catch (e) { return ''; }
}

function lecDefTitle_(subject, date) {
  var d = String(date || '');
  return (subject ? subject + ' — ' : '') + 'محاضرة ' + d;
}

function lecToday_() {
  var d = new Date();
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

/* ---------- العمليات ---------- */
function lecOp_(q) {
  var op = String(q.lecture || '');
  var p = PropertiesService.getScriptProperties();

  /* قايمة المحاضرات للطلبة (المنشور والمحفوظ بس) */
  if (op === 'list') {
    var k0 = lecKey_(q); if (!k0) return { error: 'auth' };
    var all = lecAll_(), out = [];
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      if (String(o.status) !== 'saved') continue;
      if (!Number(o.published)) continue;
      if (!o.yt) continue;
      out.push(lecPub_(o));
    }
    out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    return { ok: 1, items: out, n: out.length };
  }

  /* هل فيه محاضرة بتتسجل في الروم ده؟ (للطلبة) */
  if (op === 'live') {
    var k1 = lecKey_(q); if (!k1) return { error: 'auth' };
    var code1 = String(q.c || '');
    var all1 = lecAll_();
    for (var i1 = all1.length - 1; i1 >= 0; i1--) {
      var o1 = all1[i1];
      if (String(o1.room) === code1 && String(o1.status) === 'recording') return { ok: 1, on: 1, id: String(o1.id), host: String(o1.host || '') };
    }
    return { ok: 1, on: 0 };
  }

  /* بدء محاضرة — المضيف بس */
  if (op === 'start') {
    var k2 = lecKey_(q); if (!k2) return { error: 'auth' };
    var code2 = String(q.c || '');
    if (!lecHostOk_(k2, code2) && !isAdmTok_(q.at)) return { error: 'nothost' };
    var all2 = lecAll_();
    for (var i2 = 0; i2 < all2.length; i2++) {
      if (String(all2[i2].room) === code2 && String(all2[i2].status) === 'recording') {
        return { ok: 1, id: String(all2[i2].id), resumed: 1 };
      }
    }
    var date2 = lecToday_();
    var subject2 = String(q.subject || '').slice(0, 60);
    var title2 = String(q.title || '').slice(0, 90) || lecDefTitle_(subject2, date2);
    var id2 = 'lec' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var st = lecYtStart_(title2, 'ELGAML ELITE — ' + title2, 0);
    if (!st.ok) return st;
    p.setProperty('lecS_' + id2, st.url);
    p.setProperty('lecO_' + id2, '0');
    p.setProperty('lecN_' + id2, '0');
    lecAdd_({
      id: id2, room: code2, title: title2, subject: subject2, date: date2,
      host: lecName_(k2), hkey: k2, dur: 0, size: 0, mime: 'video/webm', yt: '',
      status: 'recording', created: Date.now(), updated: Date.now(), published: 0, err: ''
    });
    return { ok: 1, id: id2, title: title2 };
  }

  /* جزء من الفيديو */
  if (op === 'chunk') {
    var k3 = lecKey_(q); if (!k3) return { error: 'auth' };
    var id3 = String(q.id || '');
    var row3 = lecGet_(id3);
    if (!row3) return { error: 'nolec' };
    if (String(row3.hkey) !== String(k3) && !isAdmTok_(q.at)) return { error: 'auth' };
    if (String(row3.status) !== 'recording' && String(row3.status) !== 'uploading') return { error: 'state', status: row3.status };
    var sess = p.getProperty('lecS_' + id3);
    if (!sess) return { error: 'nosess' };
    var off = parseInt(p.getProperty('lecO_' + id3) || '0', 10) || 0;
    var nxt = parseInt(p.getProperty('lecN_' + id3) || '0', 10) || 0;
    var seq = parseInt(q.seq, 10);
    if (seq < nxt) return { ok: 1, skip: 1, next: off, nseq: nxt }; // جزء وصل قبل كده
    if (seq > nxt) return { error: 'gap', next: off, nseq: nxt };    // فيه جزء ناقص
    var bytes = null;
    try { bytes = Utilities.base64Decode(String(q.b64 || '')); } catch (e) { return { error: 'bad' }; }
    if (!bytes || !bytes.length) return { error: 'bad' };
    if (bytes.length > LEC_CHUNK + 65536) return { error: 'big' };
    var final = Number(q.final) ? 1 : 0;
    var total = final ? (off + bytes.length) : 0;
    var up = lecYtPut_(sess, bytes, off, total);
    if (!up.ok) return up;
    p.setProperty('lecO_' + id3, String(off + bytes.length));
    p.setProperty('lecN_' + id3, String(nxt + 1));
    lecSet_(id3, { size: off + bytes.length, status: final ? 'uploading' : 'recording' });
    if (up.done) {
      lecSet_(id3, { yt: up.id, status: 'saved', err: '' });
      p.deleteProperty('lecS_' + id3); p.deleteProperty('lecO_' + id3); p.deleteProperty('lecN_' + id3);
      return { ok: 1, done: 1, yt: up.id, next: off + bytes.length, nseq: nxt + 1 };
    }
    return { ok: 1, next: off + bytes.length, nseq: nxt + 1, done: 0 };
  }

  /* تأكيد النهاية (لو آخر جزء مش هو اللي خلّص الرفع) */
  if (op === 'finish') {
    var k4 = lecKey_(q); if (!k4) return { error: 'auth' };
    var id4 = String(q.id || '');
    var row4 = lecGet_(id4);
    if (!row4) return { error: 'nolec' };
    if (String(row4.hkey) !== String(k4) && !isAdmTok_(q.at)) return { error: 'auth' };
    var dur4 = Math.max(0, parseInt(q.dur, 10) || 0);
    var patch4 = { dur: dur4 };
    if (q.title) patch4.title = String(q.title).slice(0, 90);
    if (q.subject) patch4.subject = String(q.subject).slice(0, 60);
    if (String(row4.status) === 'saved' && row4.yt) {
      lecSet_(id4, patch4);
      return { ok: 1, yt: String(row4.yt), saved: 1 };
    }
    // لو لسه فيه بايتات مرفوعة ومحصلش done: جرّب استعلام الجلسة بإرسال صفر بايت
    var sess4 = p.getProperty('lecS_' + id4);
    if (sess4) {
      var off4 = parseInt(p.getProperty('lecO_' + id4) || '0', 10) || 0;
      try {
        var rr = UrlFetchApp.fetch(sess4, {
          method: 'put', payload: [], contentType: 'video/webm',
          headers: { 'Content-Range': 'bytes */' + off4 }, muteHttpExceptions: true
        });
        var jj = null; try { jj = JSON.parse(rr.getContentText()); } catch (e) {}
        if (jj && jj.id) {
          lecSet_(id4, { yt: jj.id, status: 'saved', dur: dur4, err: '' });
          p.deleteProperty('lecS_' + id4); p.deleteProperty('lecO_' + id4);
          return { ok: 1, yt: jj.id, saved: 1 };
        }
      } catch (e) {}
    }
    return { error: 'notdone', size: Number(row4.size) || 0 };
  }

  /* فشل من جهة المتصفح */
  if (op === 'fail') {
    var k5 = lecKey_(q); if (!k5) return { error: 'auth' };
    var row5 = lecGet_(String(q.id || ''));
    if (!row5 || (String(row5.hkey) !== String(k5) && !isAdmTok_(q.at))) return { error: 'auth' };
    if (String(row5.status) === 'saved') return { ok: 1, saved: 1 };
    lecSet_(row5.id, { status: 'failed', err: String(q.msg || '').slice(0, 200) });
    return { ok: 1 };
  }

  /* حالة محاضرة (للأدمن صاحبها) */
  if (op === 'status') {
    var k6 = lecKey_(q); if (!k6) return { error: 'auth' };
    var row6 = lecGet_(String(q.id || ''));
    if (!row6 || (String(row6.hkey) !== String(k6) && !isAdmTok_(q.at))) return { error: 'auth' };
    var off6 = parseInt(p.getProperty('lecO_' + row6.id) || '0', 10) || 0;
    var nseq6 = parseInt(p.getProperty('lecN_' + row6.id) || '0', 10) || 0;
    return { ok: 1, item: lecAdminShape_(row6), offset: off6, nseq: nseq6 };
  }

  /* لوحة الأدمن */
  if (op === 'adm') {
    if (!isAdmTok_(q.t)) return { error: 'no' };
    var sub = String(q.a || 'list');
    if (sub === 'list') {
      var all7 = lecAll_(), out7 = [];
      for (var i7 = 0; i7 < all7.length; i7++) out7.push(lecAdminShape_(all7[i7]));
      out7.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
      return { ok: 1, items: out7, n: out7.length };
    }
    var id8 = String(q.id || '');
    var row8 = lecGet_(id8);
    if (!row8) return { error: 'nolec' };
    if (sub === 'edit') {
      var patch8 = {};
      if (q.title != null) patch8.title = String(q.title).slice(0, 90);
      if (q.subject != null) patch8.subject = String(q.subject).slice(0, 60);
      if (q.date != null) patch8.date = String(q.date).slice(0, 10);
      lecSet_(id8, patch8);
      if (row8.yt && q.title != null) lecYtMeta_(String(row8.yt), patch8.title, 'ELGAML ELITE — ' + patch8.title);
      return { ok: 1, item: lecAdminShape_(lecGet_(id8)) };
    }
    if (sub === 'publish') { lecSet_(id8, { published: q.on ? 1 : 0 }); return { ok: 1 }; }
    if (sub === 'del') {
      if (row8.yt) lecYtDel_(String(row8.yt));
      var sh9 = lecSheet_();
      sh9.deleteRow(row8._row);
      lecBust_();
      try { p.deleteProperty('lecS_' + id8); p.deleteProperty('lecO_' + id8); } catch (e) {}
      return { ok: 1 };
    }
    if (sub === 'retry') {
      // إعادة فتح محاضرة فشلت أو اتقفلت في النص: جلسة يوتيوب جديدة، والرفع يبدأ من الصفر
      var st9 = lecYtStart_(String(row8.title || 'محاضرة'), 'ELGAML ELITE — ' + String(row8.title || ''), 0);
      if (!st9.ok) return st9;
      p.setProperty('lecS_' + id8, st9.url);
      p.setProperty('lecO_' + id8, '0');
      lecSet_(id8, { status: 'recording', err: '', size: 0, yt: '' });
      return { ok: 1, reset: 1 };
    }
    return { error: 'op' };
  }

  return { error: 'op' };
}
