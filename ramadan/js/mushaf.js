/* المصحف — تخطيط صفحة مطبوعة ثابت (604 صفحة، 15 سطر) */
(function(){
  var M = window.MUSHAF || null;
  var JZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  var JZNAME=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','الثلاثون'];
  var idx=null, cur=1, zoom=1, mode='read', stage=null, wrap=null, pageEl=null, cv=null, ctx=null, busy=false;
  var panX=0, panY=0;

  function A(n){ return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];}); }
  function $(s){ return document.querySelector(s); }
  function st(){ return window.STATE ? window.STATE() : {}; }

  function buildIndex(){
    if(idx) return idx;
    if(!M) M=window.MUSHAF||null;            // البيانات بتوصل بعد تحميل الملف، فبنقراها هنا
    if(!M) return {surahPage:{},juzPage:{},first:{}};
    var surahPage={}, juzPage={}, first={};
    for(var p=1;p<=604;p++){
      var ls=M[p]; if(!ls) continue;
      for(var i=0;i<ls.length;i++){
        var L=ls[i]; if(L[0]!=='v') continue;
        for(var j=0;j<L[1].length;j++){
          var parts=L[1][j][0].split(':'), s=+parts[0], a=+parts[1], w=+parts[2];
          if(!first[p]) first[p]=[s,a];
          if(a===1&&w===1&&!surahPage[s]) surahPage[s]=p;
          for(var k=0;k<JZ.length;k++) if(JZ[k][0]===s&&JZ[k][1]===a&&!juzPage[k+1]) juzPage[k+1]=p;
        }
      }
    }
    idx={surahPage:surahPage,juzPage:juzPage,first:first};
    return idx;
  }

  function meta(p){
    var I=buildIndex(), f=I.first[p]||[1,1], s=f[0], a=f[1];
    var jz=1;
    for(var k=0;k<JZ.length;k++){ if(JZ[k][0]<s||(JZ[k][0]===s&&JZ[k][1]<=a)) jz=k+1; }
    var q=window.QURAN||[], info=null;
    for(var i=0;i<q.length;i++) if(q[i].n===s) info=q[i];
    var jp=I.juzPage[jz]||1;
    return {p:p,s:s,name:info?info.name:('سورة '+s),ayahs:info?info.ayahs.length:0,juz:jz,
            inJuz:p-jp+1, side:(p%2? 'يمين':'يسار')};
  }

  function lines(p){
    var out=[], ls=M[p]||[];
    for(var i=0;i<ls.length;i++){
      var L=ls[i];
      if(L[0]==='h'){ out.push({t:'h',text:L[1]}); }
      else if(L[0]==='b'){ out.push({t:'b'}); }
      else {
        var ws=[];
        for(var j=0;j<L[1].length;j++){
          var loc=L[1][j][0], txt=L[1][j][1], m=txt.match(/^(.*?)\s+([٠-٩]+)$/);
          if(m) ws.push({loc:loc,w:m[1],num:m[2]}); else ws.push({loc:loc,w:txt});
        }
        out.push({t:'v',ws:ws});
      }
    }
    return out;
  }

  function esc(s){ return s; }

  function pageHTML(p){
    var m=meta(p), L=lines(p), s='';
    var bms=(st().mf&&st().mf.bm)||[];
    if(bms.indexOf(p)>=0) s+='<div class="mf-bm"></div>';
    s+='<canvas class="mf-hlcv"></canvas>';
    s+='<div class="mf-frame"></div>';
    s+='<div class="mf-head">';
    s+='<div class="mf-hr"><b>'+A(m.s)+'</b><i>سورة</i></div>';
    s+='<div class="mf-hline"></div>';
    s+='<div class="mf-hc"><span>'+m.name+'</span></div>';
    s+='<div class="mf-hline"></div>';
    s+='<div class="mf-hl"><b>'+A(m.ayahs)+'</b><i>آية</i></div>';
    s+='</div>';
    s+='<div class="mf-rail r1"><span>من الجزء '+JZNAME[m.juz-1]+'</span></div>';
    s+='<div class="mf-rail r2"><span>الصفحة '+A(m.inJuz)+' من الجزء</span></div>';
    s+='<div class="mf-lines">';
    L.forEach(function(x){
      if(x.t==='h'){ s+='<div class="mf-ln mf-surah"><span class="band">'+x.text+'</span></div>'; }
      else if(x.t==='b'){ s+='<div class="mf-ln mf-bism"><span class="w">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span></div>'; }
      else {
        s+='<div class="mf-ln">';
        x.ws.forEach(function(w,i){
          if(i) s+=' ';
          s+='<span class="w" data-loc="'+w.loc+'">'+w.w+(w.num? ' <span class="ay">'+w.num+'</span>':'')+'</span>';
        });
        s+='</div>';
      }
    });
    s+='</div>';
    s+='<div class="mf-foot"><b>'+A(p)+'</b><i>صفحة</i><em>الجزء '+A(m.juz)+' · '+m.side+'</em></div>';
    return s;
  }

  function sizePage(){
    if(!stage||!pageEl) return;
    var sb=stage.getBoundingClientRect();
    var pw=sb.width-12, ph=sb.height-12;
    var R=0.665;                                   /* نسبة الصفحة المطبوعة: عرض/ارتفاع */
    var h=ph, w=h*R;
    if(w>pw){ w=pw; h=w/R; }
    wrap.style.width=Math.floor(w)+'px'; wrap.style.height=Math.floor(h)+'px';
    if(location.search.indexOf('dbg')>=0){ document.body.setAttribute('data-dbg', JSON.stringify({sbw:sb.width,sbh:sb.height,w:w,h:h,pageW:pageEl.getBoundingClientRect().width,lines:pageEl.querySelector('.mf-lines')?pageEl.querySelector('.mf-lines').clientHeight:0,fs:pageEl.style.getPropertyValue('--mffs'),cvw:cv?cv.width:0,cvh:cv?cv.height:0,ink:(st().mf&&st().mf.ink&&st().mf.ink[cur]||[]).length,hl:(st().mf&&st().mf.hl&&st().mf.hl[cur]||[]).length})); }
  }
  function natW(ln){
    var g=parseFloat(getComputedStyle(ln).columnGap||'0')||0;
    var k=ln.children, w=0;
    for(var i=0;i<k.length;i++) w+=k[i].getBoundingClientRect().width;
    return w+g*Math.max(0,k.length-1);
  }
  function fit(){
    if(!pageEl) return;
    sizePage();
    var box=pageEl.querySelector('.mf-lines'); if(!box) return;
    var lns=[].slice.call(box.querySelectorAll('.mf-ln'));
    var n=lns.length||15;
    var availW=box.clientWidth, availH=box.clientHeight;
    if(!availW||!availH) return;
    /* 1) قياس عرض كل سطر عند مقاس مرجعي */
    var PROBE=20;
    pageEl.style.setProperty('--mffs', PROBE+'px');
    lns.forEach(function(l){ l.style.transform='none'; });
    var maxNat=0;
    lns.forEach(function(l){ var w=natW(l); if(w>maxNat) maxNat=w; });
    if(!maxNat) return;
    /* 2) المقاس اللي يخلي أطول سطر يتشدّد بنسبة ٠٫٨٨ (خطوط مليانة زي المصحف) */
    var TARGET=0.88;
    var fsW=PROBE*(availW/maxNat)/TARGET;
    var fsH=(availH/n)/1.55;
    var fs=Math.max(9,Math.min(fsW,fsH));
    pageEl.style.setProperty('--mffs', fs.toFixed(2)+'px');
    /* 3) كل سطر يتشدّد/ينضغط عشان يملأ العرض من الحرف للحد */
    lns.forEach(function(l){
      l.style.transform='none';
      var nat=natW(l);
      if(!nat) return;
      var sc=(availW-1.5)/nat;
      if(sc>1) sc=1;
      if(sc<0.62) sc=0.62;
      l.style.transformOrigin='right center';
      l.style.transform='scaleX('+sc.toFixed(4)+')';
    });
    var lh=Math.max(1.35, Math.min(2.2, (availH/n)/fs));
    pageEl.style.setProperty('--mflh', lh.toFixed(3));
    if(typeof paintInk==='function') setTimeout(paintInk,30);
    if(typeof paintHL==='function') setTimeout(paintHL,30);
  }

  function paintInk(){
    if(!cv) return;
    var r=cv.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,r.width,r.height);
    var S=st(), ink=(S.mf&&S.mf.ink&&S.mf.ink[cur])||[];
    ctx.strokeStyle='#1E4436'; ctx.lineWidth=Math.max(1.4,r.width*0.006); ctx.lineCap='round'; ctx.lineJoin='round';
    ink.forEach(function(pts){
      ctx.beginPath();
      for(var i=0;i<pts.length;i+=2){ var x=pts[i]*r.width, y=pts[i+1]*r.height; i? ctx.lineTo(x,y) : ctx.moveTo(x,y); }
      ctx.stroke();
    });
  }

  /* ===== هايلايت بالسحب: شريط بارتفاع السطر وطول المسافة المسحوبة ===== */
  var hlLive=null, hlDrawing=false, hlStroke=[];

  function hlCanvas(){
    if(!pageEl) return null;
    var c=pageEl.querySelector('.mf-hlcv'); if(!c) return null;
    var r=pageEl.getBoundingClientRect(); if(!r.width) return null;
    var dpr=Math.min(2,window.devicePixelRatio||1);
    var W=Math.round(r.width*dpr), H=Math.round(r.height*dpr);
    if(c.width!==W||c.height!==H){ c.width=W; c.height=H; }
    return {c:c, g:c.getContext('2d'), w:r.width, h:r.height, dpr:dpr};
  }

  function lineBands(){
    if(!pageEl) return [];
    var pr=pageEl.getBoundingClientRect(), out=[];
    [].forEach.call(pageEl.querySelectorAll('.mf-ln'), function(l){
      var r=l.getBoundingClientRect();
      out.push({top:(r.top-pr.top)/pr.height, bot:(r.bottom-pr.top)/pr.height});
    });
    return out;
  }

  /* من نقاط ممسوكة (x,y مقيّسة ٠..١) لشرايط: سطر + مدى أفقي */
  function bandsOf(pts){
    var bands=lineBands(), res={}, n=pts.length/2;
    for(var i=0;i<n;i++){
      var x=pts[i*2], y=pts[i*2+1], li=-1;
      for(var b=0;b<bands.length;b++){ if(y>=bands[b].top-0.006 && y<=bands[b].bot+0.006){ li=b; break; } }
      if(li<0) continue;
      var k=res[li]||(res[li]={a:x,b:x});
      if(x<k.a) k.a=x;
      if(x>k.b) k.b=x;
    }
    var out=[];
    for(var key in res){ out.push({a:res[key].a, b:res[key].b, band:bands[+key]}); }
    return out;
  }

  function paintHL(){
    var H=hlCanvas(); if(!H) return;
    var g=H.g, w=H.w, h=H.h;
    g.setTransform(H.dpr,0,0,H.dpr,0,0);
    g.clearRect(0,0,w,h);
    var S=st(), list=((S.mf&&S.mf.hls&&S.mf.hls[cur])||[]).slice();
    if(hlLive&&hlLive.length) list.push(hlLive);
    g.fillStyle='rgba(198,161,91,.42)';
    list.forEach(function(pts){
      if(!pts||typeof pts[0]!=='number') return;
      bandsOf(pts).forEach(function(seg){
        var x1=Math.min(seg.a,seg.b)*w, x2=Math.max(seg.a,seg.b)*w;
        if(x2-x1 < w*0.04) x2=Math.min(w, x1+w*0.04);
        var y0=seg.band.top*h, y1=seg.band.bot*h;
        var rad=Math.min(4,(y1-y0)/3);
        g.beginPath();
        g.moveTo(x1+rad,y0); g.lineTo(x2-rad,y0);
        g.quadraticCurveTo(x2,y0,x2,y0+rad); g.lineTo(x2,y1-rad);
        g.quadraticCurveTo(x2,y1,x2-rad,y1); g.lineTo(x1+rad,y1);
        g.quadraticCurveTo(x1,y1,x1,y1-rad); g.lineTo(x1,y0+rad);
        g.quadraticCurveTo(x1,y0,x1+rad,y0);
        g.fill();
      });
    });
  }

  function addHlPt(e){
    if(!pageEl) return;
    var r=pageEl.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    x=Math.max(0,Math.min(1,x)); y=Math.max(0,Math.min(1,y));
    hlStroke.push(x,y); hlLive=hlStroke;
    paintHL();
  }

  function applyHL(){
    if(!pageEl) return;
    var S=st(), list=(S.mf&&S.mf.hl&&S.mf.hl[cur])||[];
    var map={}; list.forEach(function(l){ map[l]=1; });
    [].forEach.call(pageEl.querySelectorAll('.w[data-loc]'),function(w){
      w.classList.toggle('hl', !!map[w.getAttribute('data-loc')]);
    });
  }

  function render(p){
    cur=p; zoom=1; panX=panY=0;
    wrap.style.transform='scale(1)';
    pageEl.innerHTML=pageHTML(p);
    pageEl.style.setProperty('--mfp', p);
    fit(); applyHL(); paintInk(); paintHL();
    var S=st(); if(S.mf) S.mf.page=p; if(window.SAVE) window.SAVE();
    var f=$('#mfPos'); if(f) f.textContent='صفحة '+A(p)+' من ٦٠٤';
    var bm=$('#mfBm'); if(bm){ var on=(st().mf&&st().mf.bm||[]).indexOf(p)>=0; bm.classList.toggle('on',on); }
    var bgo=$('#mfBmGo'); if(bgo){ bgo.classList.toggle('has', !!(st().mf&&st().mf.bm&&st().mf.bm.length)); }
    pageEl.classList.toggle('hasbm', (st().mf&&st().mf.bm||[]).indexOf(p)>=0);
  }

  function turn(dir){
    if(busy) return; var np=cur+dir;
    if(np<1){ toastMini('أول المصحف'); return; }
    if(np>604){ toastMini('آخر المصحف'); return; }
    busy=true;
    var ghost=pageEl.cloneNode(true);
    ghost.classList.add('mf-ghost');
    ghost.removeAttribute('id');
    pageEl.parentNode.appendChild(ghost);
    var outCls = dir>0? 'mf-out-next':'mf-out-prev';
    var inCls  = dir>0? 'mf-in-next':'mf-in-prev';
    ghost.classList.add(outCls);
    render(np);
    pageEl.classList.add(inCls);
    setTimeout(function(){
      ghost.remove(); pageEl.classList.remove(inCls); busy=false;
    }, 340);
  }

  function toastMini(t){
    var e=$('#toast'); if(!e) return; e.textContent=t; e.classList.add('on');
    clearTimeout(e._t); e._t=setTimeout(function(){e.classList.remove('on');},1600);
  }

  function setMode(m){
    mode=m;
    [].forEach.call(document.querySelectorAll('[data-mfmode]'),function(b){
      b.classList.toggle('on', b.getAttribute('data-mfmode')===m);
    });
    $('#mushaf').classList.toggle('pen', m==='pen');
    $('#mushaf').classList.toggle('hl', m==='hl');
    if(cv) cv.style.pointerEvents = m==='pen'? 'auto':'none';
    toastMini(m==='pen'?'قلم: ارسم بإصبعك': m==='hl'?'هايلايت: اسحب بإصبعك على اللي عايز تلونه':'وضع القراءة');
  }

  function bind(){
    stage=$('#mfStage'); wrap=$('#mfZoom'); pageEl=$('#mfPage'); cv=$('#mfInk');
    if(!stage||!cv) return;
    ctx=cv.getContext('2d');

    // swipe + pinch
    var pts={}, start=null, pinching=false, z0=1, d0=0;
    stage.addEventListener('pointerdown',function(e){
      pts[e.pointerId]={x:e.clientX,y:e.clientY};
      var n=Object.keys(pts).length;
      if(n===1){ start={x:e.clientX,y:e.clientY,t:Date.now()}; }
      if(n===2){ pinching=true; var k=Object.keys(pts); d0=dist(pts[k[0]],pts[k[1]]); z0=zoom; }
      if(mode==='pen'&&e.target===cv){ drawing=true; curStroke=[]; addPt(e); }
      if(mode==='hl'){ hlDrawing=true; hlStroke=[]; hlLive=null; addHlPt(e); }
    });
    var drawing=false, curStroke=[];
    function dist(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }
    function addPt(e){
      var r=cv.getBoundingClientRect();
      curStroke.push((e.clientX-r.left)/r.width, (e.clientY-r.top)/r.height);
      paintInk();
      var S=st(); S.mf=S.mf||{}; S.mf.ink=S.mf.ink||{};
      var arr=S.mf.ink[cur]||(S.mf.ink[cur]=[]); arr.push(curStroke);
      paintInk();
      arr.pop();
    }
    stage.addEventListener('pointermove',function(e){
      if(pts[e.pointerId]) { pts[e.pointerId].x=e.clientX; pts[e.pointerId].y=e.clientY; }
      if(pinching && Object.keys(pts).length===2){
        var k=Object.keys(pts), d=dist(pts[k[0]],pts[k[1]]);
        zoom=Math.max(1,Math.min(3.5, z0*d/Math.max(1,d0)));
        wrap.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom.toFixed(3)+')';
        return;
      }
      if(hlDrawing){ addHlPt(e); return; }
      if(drawing){ addPt(e); return; }
      if(zoom>1 && start && !pinching){
        panX=e.clientX-start.x; panY=e.clientY-start.y;
        wrap.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';
      }
    });
    stage.addEventListener('pointerup',function(e){
      delete pts[e.pointerId];
      if(pinching && Object.keys(pts).length<2){ pinching=false; return; }
      if(drawing){
        drawing=false;
        var S=st(); S.mf=S.mf||{}; S.mf.ink=S.mf.ink||{};
        (S.mf.ink[cur]=S.mf.ink[cur]||[]).push(curStroke);
        curStroke=[]; if(window.SAVE) window.SAVE(); paintInk(); return;
      }
      if(hlDrawing){
        hlDrawing=false;
        if(hlStroke.length>=2){
          var SH=st(); SH.mf=SH.mf||{}; SH.mf.hls=SH.mf.hls||{};
          (SH.mf.hls[cur]=SH.mf.hls[cur]||[]).push(hlStroke);
          if(window.SAVE) window.SAVE();
        }
        hlStroke=[]; hlLive=null; paintHL(); return;
      }
      if(!start) return;
      var dx=e.clientX-start.x, dy=e.clientY-start.y, dt=Date.now()-start.t;
      start=null;
      if(zoom>1) return;
      if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.2 && dt<800){ turn(dx>0? 1 : -1); }
      else if(Math.abs(dx)<8 && Math.abs(dy)<8){ tapAt(e); }
    });

    stage.addEventListener('dblclick',function(){ zoom= zoom>1? 1:2; panX=panY=0; wrap.style.transform='scale('+zoom+')'; });

    // toolbar
    $('#mushaf').addEventListener('click',function(e){
      var mb0=e.target.closest('[data-mfmode]');
      if(mb0){ var mm=mb0.getAttribute('data-mfmode'); setMode(mode===mm?'read':mm); return; }
      var b=e.target.closest('[data-mfact]'); if(!b) return;
      var a=b.getAttribute('data-mfact');
      if(a==='back'){ close(); }
      else if(a==='prev'){ turn(-1); }
      else if(a==='next'){ turn(1); }
      else if(a==='bm'){
        var S=st(); S.mf=S.mf||{}; S.mf.bm=S.mf.bm||[];
        var i=S.mf.bm.indexOf(cur);
        if(i>=0){ S.mf.bm.splice(i,1); toastMini('شيلنا المرجعية'); } else { S.mf.bm.push(cur); toastMini('مرجعية على الصفحة '+A(cur)); }
        if(window.SAVE) window.SAVE();
        render(cur);
      }
      else if(a==='undo'){
        var S2=st(); if(!S2.mf) S2.mf={};
        var inks=(S2.mf.ink&&S2.mf.ink[cur])||[], hls=(S2.mf.hls&&S2.mf.hls[cur])||[];
        if(mode==='hl'&&hls.length){ hls.pop(); if(window.SAVE) window.SAVE(); paintHL(); toastMini('اتشال آخر هايلايت'); }
        else if(inks.length){ inks.pop(); if(window.SAVE) window.SAVE(); paintInk(); toastMini('اتشال آخر خط'); }
        else if(hls.length){ hls.pop(); if(window.SAVE) window.SAVE(); paintHL(); toastMini('اتشال آخر هايلايت'); }
        else toastMini('مفيش حاجة تتشال');
      }
      else if(a==='gobm'){
        var SB=st(), bms=(SB.mf&&SB.mf.bm)||[];
        if(!bms.length){ toastMini('مفيش علامة حفظ لسه — دوس على أيقونة العلامة في الشريط العلوي في الصفحة اللي انت واقف عليها'); }
        else {
          var t=bms[bms.length-1];
          if(t===cur){ toastMini('انت بالفعل على صفحة علامة الحفظ · '+A(t)); }
          else { render(t); toastMini('رجعتك لعلامة الحفظ · صفحة '+A(t)); }
        }
      }
      else if(a==='idx'){ openIndex(); }
    });
  }

  var lastTap=0, lastWord=null;
  function tapAt(e){
    if(mode==='hl'){ return; }
    if(false){
      var w=document.elementFromPoint(e.clientX,e.clientY);
      if(w&&w.classList.contains('w')&&w.getAttribute('data-loc')){
        var loc=w.getAttribute('data-loc'), S=st();
        S.mf=S.mf||{}; S.mf.hl=S.mf.hl||{};
        var arr=S.mf.hl[cur]||(S.mf.hl[cur]=[]), i=arr.indexOf(loc);
        if(i>=0) arr.splice(i,1); else arr.push(loc);
        if(window.SAVE) window.SAVE();
        applyHL();
      }
    } else if(mode==='read'){
      var now=Date.now();
      if(now-lastTap<320){ zoom= zoom>1?1:2; panX=panY=0; wrap.style.transform='scale('+zoom+')'; }
      lastTap=now;
    }
  }

  function openIndex(){
    var q=window.QURAN||[], I=buildIndex(), s='';
    s+='<div class="mfi-head"><button class="back" data-mfact="back">›</button><b>فهرس السور</b></div>';
    s+='<div class="mfi-list">';
    q.forEach(function(x){
      s+='<div class="mfi-row" data-mfpage="'+(I.surahPage[x.n]||1)+'"><span class="n">'+A(x.n)+'</span><span class="nm">'+x.name+'</span><span class="pg">ص '+A(I.surahPage[x.n]||1)+'</span></div>';
    });
    s+='</div>';
    var ov=document.createElement('div');
    ov.className='mfi'; ov.id='mfi'; ov.innerHTML=s;
    document.body.appendChild(ov);
    ov.addEventListener('click',function(e){
      var r=e.target.closest('[data-mfpage]');
      if(r){ ov.remove(); render(+r.getAttribute('data-mfpage')); }
      else if(e.target.closest('[data-mfact]')) ov.remove();
    });
  }

  function fitSoon(){
    fit();
    setTimeout(fit,120); setTimeout(fit,400);
    if(document.fonts){
      try{ document.fonts.load('20px MushafQuran').then(function(){ fit(); },function(){}); }catch(e){}
      if(document.fonts.ready&&document.fonts.ready.then) document.fonts.ready.then(function(){ fit(); });
    }
    window.addEventListener('resize',function(){ fit(); });
    window.addEventListener('orientationchange',function(){ setTimeout(fit,300); });
  }

  function open(p){
    if(!M) M=window.MUSHAF||null;
    if(!M){ toastMini('بيانات المصحف لسه بتحمّل'); return; }
    var S=st(); var page=p || (S.mf&&S.mf.page) || 1;
    $('#mushaf').classList.add('on');
    if(!stage) bind();
    setMode('read');
    render(page);
    fitSoon();
    setTimeout(function(){ paintInk(); },80);
  }
  function close(){ $('#mushaf').classList.remove('on'); }

  window.addEventListener('error',function(ev){ document.body.setAttribute('data-err', (ev.message||'')+' @'+(ev.filename||'')+':'+(ev.lineno||'')); });
  function demo(){
    var S=st(); S.mf=S.mf||{}; S.mf.hl=S.mf.hl||{}; S.mf.ink=S.mf.ink||{}; S.mf.bm=S.mf.bm||[];
    var ls=lines(2), picks=[];
    ls.forEach(function(x){ if(x.t==='v') x.ws.forEach(function(w){ if(picks.length<4 && w.loc.indexOf('2:2:')===0) picks.push(w.loc); }); });
    S.mf.hl[2]=picks;
    S.mf.ink[2]=[[0.12,0.72,0.3,0.75,0.5,0.73,0.7,0.76,0.86,0.74]];
    if(S.mf.bm.indexOf(2)<0) S.mf.bm.push(2);
    render(2);
  }
  function flipDemo(){
    var ghost=pageEl.cloneNode(true); ghost.classList.add('mf-ghost','mf-out-next');
    ghost.style.animationDelay='-.16s'; ghost.style.animationPlayState='paused';
    pageEl.parentNode.appendChild(ghost);
    pageEl.classList.add('mf-in-next'); pageEl.style.animationDelay='-.16s'; pageEl.style.animationPlayState='paused';
  }
  window.MF={ open:open, close:close, page:function(){return cur;}, turn:turn, meta:meta, index:buildIndex, redraw:function(){ fit(); paintInk(); applyHL(); } };
})();
