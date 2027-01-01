/* سكينة — تطبيق رمضان (أوفلاين بالكامل) */
(function(){
'use strict';
var DEF={settings:{notifOn:true,notifTime:'11:00',preAdhan:true,fontScale:1,city:'القاهرة'},habits:{},lastRead:{s:1,a:1},streak:0,seen:{}};
var CITIES=[['القاهرة',30.0444,31.2357],['الجيزة',30.0131,31.2089],['الإسكندرية',31.2001,29.9187],['المنصورة',31.0409,31.3785],['أسيوط',27.1809,31.1837],['أسوان',24.0889,32.8998],['طنطا',30.7885,31.0019],['الأقصر',25.6872,32.6396]];
var AYAHS=[
 ['شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ هُدًى لِّلنَّاس','سورة البقرة · آية ١٨٥'],
 ['إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا','سورة الشرح · آية ٦'],
 ['وَإِذَا سَأَلَكَ عِبَادِى عَنِّى فَإِنِّى قَرِيب','سورة البقرة · آية ١٨٦'],
 ['وَٱذْكُر رَّبَّكَ إِذَا نَسِيت','سورة الكهف · آية ٢٤'],
 ['إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِين','سورة البقرة · آية ١٥٣']
];
var PRAYERS=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
var HABITS=[['salah','الصلوات الخمس','فرض اليوم'],['wird','ورد القرآن','صفحة على الأقل'],['dhikr','أذكار الصباح والمساء',''],['sadaqah','صدقة اليوم','ولو كلمة طيبة']];
var state=load(), msgs=null, quran=null, cur='home', fs=1;
window.STATE=function(){return state;}; window.SAVE=function(){save();};

function ar(n){ return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];}); }
function $(s,r){return (r||document).querySelector(s);}
function el(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;}
function nativeState(){ try{ if(window.AndroidBridge&&window.AndroidBridge.state){ var t=window.AndroidBridge.state(); if(t) return JSON.parse(t); } }catch(e){} return null; }
function load(){ try{ var s=nativeState()||JSON.parse(localStorage.getItem('sakina')||'{}'); var o={}; for(var k in DEF)o[k]=DEF[k];
  for(var k2 in s)o[k2]=s[k2]; o.settings=Object.assign({},DEF.settings,s.settings||{});
  o.habits=s.habits||{}; o.lastRead=s.lastRead||{s:1,a:1}; o.seen=s.seen||{}; o.mf=s.mf||{page:1,bm:[],hl:{},ink:{}}; return o; }catch(e){ return JSON.parse(JSON.stringify(DEF)); } }
function save(){ try{ var j=JSON.stringify(state); localStorage.setItem('sakina',j);
  if(window.AndroidBridge&&window.AndroidBridge.saveState){ try{ window.AndroidBridge.saveState(j); }catch(e){} } }catch(e){} }
function dkey(d){ d=d||new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function dayNum(){ var n=new Date(); return Math.floor((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/86400000); }
var _HIF=null;
function hijri(d){ try{ if(!_HIF) _HIF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
  var p=_HIF.formatToParts(d||new Date());
  var o={}; p.forEach(function(x){o[x.type]=x.value;}); return {day:+o.day,month:+o.month,year:+o.year}; }catch(e){ return null; } }
function hijriText(){ var h=hijri(); if(!h) return ''; var M=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
  return h.day+' '+M[h.month-1]+' '+h.year; }
var MONTHS=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
function hijriMonthName(){ var h=hijri(); return h? MONTHS[h.month-1] : ''; }
function nextOccasion(){
  var key='occ:'+dkey(); if(state['_occ']&&state['_occK']===key) return state['_occ'];
  var best=null;
  for(var i=0;i<400;i++){ var d=new Date(Date.now()+i*86400000), h=hijri(d); if(!h) continue;
    for(var j=0;j<(window.OCCASIONS||[]).length;j++){ var o=window.OCCASIONS[j];
      if(o.m===h.month&&o.d===h.day){ if(i===0&&!best){} if(!best){ best={name:o.n,days:i}; } } }
    if(best) break; }
  state['_occ']=best; state['_occK']=key; return best; }
function ramadanDay(){ var h=hijri(); return (h&&h.month===9)?h.day:0; }
function city(){ for(var i=0;i<CITIES.length;i++) if(CITIES[i][0]===state.settings.city) return CITIES[i]; return CITIES[0]; }
function times(d){ var c=city(); d=d||new Date(); var tz=-new Date(d.getFullYear(),d.getMonth(),d.getDate(),12).getTimezoneOffset()/60;
  return PrayerCalc.compute(d,{lat:c[1],lng:c[2],tz:tz}); }
function nowH(d){ d=d||new Date(); return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600; }
function fmtH(h){ return PrayerCalc.fmt(h); }
function nextPrayer(){ var t=times(), n=nowH(), list=[];
  PRAYERS.forEach(function(p){ list.push({k:p[0],name:p[1],h:t[p[0]]}); });
  for(var i=0;i<list.length;i++) if(list[i].h>n) return {p:list[i],today:true,left:list[i].h-n,t:t};
  var tm=times(new Date(Date.now()+86400000)); return {p:{k:'fajr',name:'الفجر',h:tm.fajr},today:false,left:(24-n)+tm.fajr,t:tm}; }
function hms(hours){ var s=Math.max(0,Math.round(hours*3600)); var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),ss=s%60;
  return (h<10?'0':'')+h+':'+(m<10?'0':'')+m+':'+(ss<10?'0':'')+ss; }
function toast(t){ var e=$('#toast'); e.textContent=t; e.classList.add('on'); clearTimeout(e._t); e._t=setTimeout(function(){e.classList.remove('on');},2600); }

var SCREENS={home:renderHome,prayer:renderPrayer,qibla:renderQibla,quran:renderQuran,habits:renderHabits,message:renderMessage,settings:renderSettings,more:renderMore,sins:renderSins,sin:function(){},stories:renderStories,story:function(){},duas:function(){renderDuas(DUA_GRP);},isra:renderIsra};
function go(name,opt){
  opt=opt||{};
  var s=$('#scr-'+name); if(!s) return;
  cur=name;
  document.querySelectorAll('.scr').forEach(function(el){ el.classList.remove('on','anim'); });
  s.classList.add('on');                       // ١) الشاشة تظهر فورًا
  $('#main').scrollTop=0;
  var fn=SCREENS[name]; if(fn) fn();           // ٢) المحتوى يتكتب قبل أول رسم
  s.classList.add('anim');                     // ٣) الحركة تبدأ من أول فريم
  var tabMap={home:'home',prayer:'prayer',qibla:'prayer',quran:'quran',habits:'habits',message:'more',settings:'more',more:'more',sins:'more',sin:'more',stories:'more',story:'more',duas:'more',isra:'more'};
  var active=tabMap[name]||name;
  document.querySelectorAll('nav .nv').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-go')===active); });
  if(name!=='qibla'){ if(window.NativeCompass&&window.NativeCompass.stop){try{window.NativeCompass.stop();}catch(e){}} clearInterval(window._qbPoll); window._qbPoll=null; }
  if(opt.morph) morph(opt.morph,s);
}
function morph(o,scr){
  try{
    var r0=o.rect, el=o.node; if(!r0||!r0.width||!el) return;
    var t=scr.querySelector('.mcard')||scr.querySelector('.top'); if(!t) return;
    var r1=t.getBoundingClientRect(); if(!r1.width) return;
    var c=el.cloneNode(true);
    c.style.cssText='position:fixed;left:'+r0.left+'px;top:'+r0.top+'px;width:'+r0.width+'px;height:'+r0.height+'px;margin:0;padding:12px 14px;box-sizing:border-box;z-index:1200;pointer-events:none;background:#FDFBF4;border-radius:16px;overflow:hidden;transform-origin:0 0;box-shadow:0 14px 34px rgba(0,0,0,.16);will-change:transform,opacity';
    document.body.appendChild(c);
    var dx=r1.left-r0.left, dy=r1.top-r0.top, sx=r1.width/r0.width, sy=r1.height/r0.height;
    var a=c.animate([
      {transform:'translate(0px,0px) scale(1,1)',opacity:1},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:0}
    ],{duration:400,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
    var done=function(){ if(c.parentNode) c.remove(); };
    a.onfinish=done; setTimeout(done,700);
  }catch(e){}
}
function mfEnter(){
  var m=document.getElementById('mushaf'); if(!m) return;
  m.classList.remove('mfin'); void m.offsetWidth; m.classList.add('mfin');
  clearTimeout(m._ft); m._ft=setTimeout(function(){ m.classList.remove('mfin'); },600);
}
function svg(p,w){ return '<svg width="'+(w||17)+'" height="'+(w||17)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'; }
var IC={"home":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />","book":"<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />","cal":"<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"m9 15 2 2 4-4\" />","more":"<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"19\" cy=\"12\" r=\"1\" /> <circle cx=\"5\" cy=\"12\" r=\"1\" />","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\" />","bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />","pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />","moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />","sun":"<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />","bm":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />","hl":"<path d=\"m9 11-6 6v3h9l3-3\" /> <path d=\"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4\" />","pen":"<path d=\"M13 21h8\" /> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />","undo":"<path d=\"M9 14 4 9l5-5\" /> <path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11\" />","menu":"<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />","gear":"<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />","chev":"<path d=\"m9 18 6-6-6-6\" />","check":"<path d=\"M20 6 9 17l-5-5\" />","mail":"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />","info":"<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 16v-4\" /> <path d=\"M12 8h.01\" />","search":"<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />","flame":"<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\" />","drop":"<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7\" />","spark":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />"};

function topBar(title,sub,right){ var sm=(sub&&sub.length<=14)?(title+' · '+sub):title;
  return '<div class="top"><button class="bel" data-go="settings" aria-label="الإعدادات">'+GIC('lantern',30,0)+'</button>'+
  '<div class="mid"><b>تَوبة</b><i class="gld">إسماعيل الجمل</i><i class="snm">'+sm+'</i></div>'+
  (right||'<span class="tsp"></span>')+'</div>'; }

function renderHome(){
  var r=ramadanDay(), h=hijri();
  var greet = r? ('يوم '+ar(r)+' من رمضان') : (h? ('يوم '+ar(h.day)+' من '+MONTHS[h.month-1]) : 'أهلًا بيك');
  var occ = nextOccasion();
  var a=AYAHS[dayNum()%AYAHS.length];
  var t=times(), n=nowH();
  var iftarLeft = t.maghrib>n ? (t.maghrib-n) : ((24-n)+t.maghrib);
  var done=habitsDone(), total=HABITS.length, pct=Math.round(done/total*100);
  var m=msgOf(dayNum());
  var s='';
  s+=topBar('الرئيسية','');
  s+='<div class="greet"><div class="g1">السلام عليكم ورحمة الله</div><div class="g2">'+greet+'</div></div>';
  s+='<button class="vbig" data-voice="1"><span class="vic">'+MIC_SVG(30)+'</span><span class="vt"><b>اتكلم معايا</b><span>اضغط واتكلم عادي: «افتح المصحف» · «مواعيد الصلاة» · «دعاء للميت»</span></span></button>';
  s+='<div class="ayc"><div class="gl"></div><div class="q">«'+a[0]+'»</div><div class="s">'+a[1]+'</div></div>';
  s+=updateCard();
  s+='<div class="lab">وصول سريع</div>';
  s+='<div class="qa">'+
     '<button class="qc" data-go="prayer"><span class="ic">'+GIC('sunrise',42)+'</span>الصلاة</button>'+
     '<button class="qc" data-go="habits"><span class="ic">'+GIC('mat',42)+'</span>العادات</button>'+
     '<button class="qc" data-go="quran"><span class="ic">'+GIC('quran',42)+'</span>المصحف</button>'+
     '<button class="qc" data-go="message"><span class="ic">'+GIC('hand',42)+'</span>رسالة اليوم</button></div>';
  if(r){ s+='<div class="ifs"><img src="img/d4iftar.jpg" alt=""><div class="shade"></div><div class="t"><b>إفطار اليوم</b><span>'+fmtH(t.maghrib)+' · باقي '+ar(hms(iftarLeft).slice(0,5))+'</span></div></div>'; }
  else { var nx=nextPrayer(); s+='<div class="ifs np" style="background:linear-gradient(135deg,#123A2B,#1E5A44)"><div class="shade" style="background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,.05))"></div><div class="t"><b>الصلاة الجاية · '+nx.p.name+'</b><span>'+fmtH(nx.p.h)+' · باقي '+ar(hms(nx.left).slice(0,5))+'</span></div></div>'; }
  s+='<div class="lab" style="padding-bottom:0">وِرد اليوم · '+done+' من '+total+'</div><div class="bar"><i style="width:'+pct+'%"></i></div>';
  if(occ){ s+='<div class="msgcard" style="background:#F7EFE0"><span class="mi">'+GIC('lantern',40)+'</span><span class="mx"><b>'+occ.name+'</b><span>'+(occ.days===0?'النهاردة':('باقي '+ar(occ.days)+' يوم'))+'</span></span><span class="mc">‹</span></div>'; }
  s+='<div class="msgcard" data-go="sins" style="background:#FBF3E4"><span class="mi">'+GIC('mosque',40)+'</span><span class="mx"><b>الابتعاد عن الذنب</b><span>خطوات عملية لسبع حاجات</span></span><span class="mc">‹</span></div>';
  s+='<button class="msgcard" data-go="message"><span class="mi">'+GIC('hand',40)+'</span><span class="mx"><b>رسالة اليوم</b><span>'+m.type+' · '+m.rawi+' رضي الله عنه</span></span><span class="mc">‹</span></button>';
  $('#scr-home').innerHTML=s;
}
function renderPrayer(){
  var nx=nextPrayer(), t=nx.t, s='';
  s+=topBar('الصلاة',city()[0]);
  s+='<div class="hero"><div class="city">'+GIC('compass',20,1)+' '+city()[0]+'</div><div class="ttl">باقي على '+(nx.p.name)+'</div>'+
     '<div class="cd">'+ar(hms(nx.left))+'</div><div class="sub">'+(nx.today?'النهاردة':'بكرة')+' · '+ar(fmtH(nx.p.h))+'</div></div>';
  s+='<div class="card">';
  PRAYERS.forEach(function(p){ var cls = nx.today&&nx.p.k===p[0]?'on':(t[p[0]]<nowH()?'past':'');
    s+='<div class="row '+cls+'"><div class="l">'+GIC('sunrise',20,1)+p[1]+'</div><b>'+ar(fmtH(t[p[0]]))+'</b></div>'; });
  if(ramadanDay()){
    s+='<div class="row"><div class="l">'+GIC('moon',20,1)+'الإمساك</div><b>'+ar(fmtH(t.imsak))+'</b></div>';
    s+='<div class="row"><div class="l">'+GIC('moon',20,1)+'الإفطار</div><b>'+ar(fmtH(t.maghrib))+'</b></div>';
  } else {
    s+='<div class="row"><div class="l">'+GIC('sunrise',20,1)+'الشروق</div><b>'+ar(fmtH(t.sunrise))+'</b></div>';
    s+='<div class="row" data-go="qibla"><div class="l">'+GIC('compass',20,1)+'القبلة<div class="st">اضغط للبوصلة</div></div><b>'+qiblaText()+' ›</b></div>';
  }
  s+='</div>';
  if(!ramadanDay()){
    s+='<div class="sgrp"><div class="srow" style="align-items:flex-start"><div class="l" style="align-items:flex-start;line-height:1.7">'+GIC('star',20,1)+'<span>السنن الرواتب<div class="st">٢ قبل الفجر · ٤ قبل الظهر و٢ بعده · ٢ بعد المغرب · ٢ بعد العشاء</div></span></div></div></div>';
  }
  s+='<div class="sgrp"><div class="srow"><div class="l">'+GIC('lantern',20,1)+'تنبيه قبل الأذان ١٠ دقايق</div><div class="sw'+(state.settings.preAdhan?'':' off')+'" data-tgl="preAdhan"></div></div></div>';
  s+='<div class="note">المواقيت محسوبة على الجهاز (طريقة الهيئة المصرية العامة للمساحة): الفجر ١٩٫٥° والعشاء ١٧٫٥°'+(ramadanDay()?'، والإمساك ١٠ دقايق قبل الفجر':'')+'.</div>';
  $('#scr-prayer').innerHTML=s;
}
function qiblaDeg(){ var c=posNow(), la=c[0]*Math.PI/180, lo=c[1]*Math.PI/180, L=21.4225*Math.PI/180, O=39.8262*Math.PI/180;
  var d=Math.atan2(Math.sin(O-lo), Math.cos(la)*Math.tan(L)-Math.sin(la)*Math.cos(O-lo));
  return (d*180/Math.PI+360)%360; }
function qiblaText(){ var q=qiblaDeg(); var dirs=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
  var i=Math.round(q/45)%8; return ar(Math.round(q))+'° · '+dirs[i]; }
function habitsDone(){ var d=state.habits[dkey()]||{}; var n=0; HABITS.forEach(function(h){ if(d[h[0]]) n++; }); return n; }
function renderHabits(){
  var d=state.habits[dkey()]||{}, done=habitsDone(), total=HABITS.length;
  var pct=done/total, C=2*Math.PI*46;
  var s=topBar('العادات والستريك','يوم '+ (ramadanDay()||hijriText()));
  s+='<div class="ring"><svg width="120" height="120" viewBox="0 0 110 110">'+
     '<circle cx="55" cy="55" r="46" stroke="#EADFC8" stroke-width="8" fill="none"/>'+
     '<circle cx="55" cy="55" r="46" stroke="#C6A15B" stroke-width="8" fill="none" stroke-linecap="round" '+
     'stroke-dasharray="'+(C*pct).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 55 55)"/>'+
     '<text x="55" y="52" text-anchor="middle" font-size="24" fill="#1E4436" font-family="Amiri,serif">'+done+'</text>'+
     '<text x="55" y="70" text-anchor="middle" font-size="11" fill="#8B978C" font-family="Amiri,serif">من '+total+'</text></svg></div>';
  s+='<div class="rows">';
  HABITS.forEach(function(h){ var on=!!d[h[0]];
    s+='<div class="hr '+(on?'done':'')+'" data-habit="'+h[0]+'"><div class="l"><span class="ic">'+GIC('mat',20,1)+'</span><span>'+h[1]+(h[2]?'<div class="st">'+h[2]+'</div>':'')+'</span></div>'+
       '<div class="chk">'+svg('<path d="M5 12l4 4 10-10"/>',16)+'</div></div>'; });
  s+='</div>';
  s+='<div class="note">الستريك: '+streakDays()+' يوم ورا بعض. كل ما تخلّص الأربعة في يوم، الستريك يزيد يوم.</div>';
  $('#scr-habits').innerHTML=s;
}
function streakDays(){ var n=0; for(var i=0;i<400;i++){ var d=new Date(Date.now()-i*86400000); var k=dkey(d), v=state.habits[k]||{};
  var c=0; HABITS.forEach(function(h){ if(v[h[0]]) c++; });
  if(c>=HABITS.length) n++; else if(i>0) break; } return n; }
function renderQuran(){
  var s=topBar('المصحف','الرسم العثماني');
  var lp=(state.mf&&state.mf.page)||1;
  s+='<div class="lab">آخر صفحة وقفت عندها: '+ar(lp)+' من ٦٠٤</div>';
  s+='<button class="cta ghost" id="continueBtn">افتح المصحف · صفحة '+ar(lp)+'</button>';
  s+='<div class="qlist" id="qlist"><div class="note">بتحميل المصحف…</div></div>';
  $('#scr-quran').innerHTML=s;
  loadQuran(function(){ var l=$('#qlist'); var h='';
    quran.forEach(function(x){ h+='<div class="qs" data-surah="'+x.n+'"><div class="num">'+x.n+'</div><div class="nm">'+x.name+'</div><div class="meta">'+x.ayahs.length+' آية · '+x.type+'</div></div>'; });
    l.innerHTML=h; });
}
function backupData(){ return JSON.stringify({app:'tawba',v:2,ts:Date.now(),mf:state.mf,habits:state.habits,settings:state.settings}); }
function doExport(){ var d=backupData();
  if(window.AndroidBridge&&window.AndroidBridge.exportBackup){ window.AndroidBridge.exportBackup(d); return; }
  try{ var b=new Blob([d],{type:'application/json'}), u=URL.createObjectURL(b), x=document.createElement('a');
    x.href=u; x.download='sakina-backup.json'; document.body.appendChild(x); x.click(); x.remove();
    setTimeout(function(){URL.revokeObjectURL(u);},2000); toast('اتحفظ الملف'); }catch(e){ toast('مش قادر أحفظ'); } }
function doImport(){
  if(window.AndroidBridge&&window.AndroidBridge.importBackup){ window.AndroidBridge.importBackup(); return; }
  var inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json';
  inp.onchange=function(){ var f=inp.files&&inp.files[0]; if(!f) return; var r=new FileReader();
    r.onload=function(){ window.MF_IMPORT(r.result); }; r.readAsText(f); }; inp.click(); }
window.MF_IMPORT=function(txt){ try{ var o=JSON.parse(txt); if(!o||(!o.mf&&!o.habits&&!o.settings)) throw 0;
  if(o.mf){ state.mf=o.mf; if(!state.mf.bm) state.mf.bm=[]; }
  if(o.habits&&typeof o.habits==='object') state.habits=o.habits;
  if(o.settings&&typeof o.settings==='object'){ for(var k in state.settings) if(o.settings[k]!==undefined) state.settings[k]=o.settings[k]; }
  save(); if(window.MF) window.MF.redraw(); if(cur) go(cur);
  toast('اترجعت النسخة: '+(state.mf&&state.mf.bm?state.mf.bm.length:0)+' مرجعية'); }
  catch(e){ toast('الملف مش نسخة صالحة'); } };
var UPD=null, UPD_DONE=false;
window.UPD=function(txt){ return; try{ var o=JSON.parse(txt); window.__UPD=o; UPD=o; window.__lastUpdChk=Date.now();
  if(o.ok&&o.newer){
    toast('في نسخة جديدة — بننزّلها لوحدها');
    if(cur==='home') renderHome(); if(cur==='settings') renderSettings();
    /* تنزيل تلقائي من غير ما المستخدم يدور على زرار */
    if(!window.__UPD_AUTO && o.url && isNative() && window.AndroidBridge && window.AndroidBridge.downloadUpdate){
      window.__UPD_AUTO=1;
      try{ window.AndroidBridge.downloadUpdate(o.url, o.sha||''); }catch(e){}
    }
  }
  else if(o.manual){ toast(o.ok? 'أنت على أحدث نسخة' : 'مش قادر أتحقق دلوقتي — اتأكد من النت'); } }catch(e){} };
window.UPD_DL=function(txt){ return; try{ var o=JSON.parse(txt);
  if(o.ok){ UPD_DONE=true; toast('النسخة اتنزّلت — بنفتح شاشة التثبيت');
    if(isNative() && window.AndroidBridge && window.AndroidBridge.installUpdate){
      setTimeout(function(){ try{ window.AndroidBridge.installUpdate(); }catch(e){} }, 900);
    } }
  else if(o.error==='hash'){ toast('الملف اللي نزل مش مطابق — اتلغى، جرّب تاني'); }
  else { toast('التنزيل فشل'); }
  if(cur==='home') renderHome(); if(cur==='settings') renderSettings(); }catch(e){} };
function updateCard(){ return '';
  var u=window.__UPD; if(!u||!u.ok||!u.newer) return '';
  var h='<div class="msgcard" style="background:#1E4436;color:#F3E7C9;border-color:#C6A15B">'+
    '<span class="mx"><b style="color:#F3E7C9">نسخة جديدة جاهزة</b><span style="color:#D9C48F">رقم '+ar(u.latest)+' · النسخة اللي عندك '+ar(u.cur)+'</span></span>'+
    (UPD_DONE? '<button class="cta" data-upd="install" style="width:auto;padding:0 16px;height:36px;font-size:13px">تثبيت</button>'
             : '<button class="cta" data-upd="go" style="width:auto;padding:0 16px;height:36px;font-size:13px">تحديث</button>')+
    '</div>';
  return h;
}
function mfSurah(n){ var p=1; try{ var I=window.MF&&window.MF.index?window.MF.index():null; p=(I&&I.surahPage[n])||1; }catch(e){ p=1; } if(window.MF) window.MF.open(p); mfEnter(); }
function surahName(n){ if(!quran) return 'سورة '+n; for(var i=0;i<quran.length;i++) if(quran[i].n===n) return quran[i].name; return 'سورة '+n; }
function loadQuran(cb){ if(quran) return cb(); if(window.QURAN){ quran=window.QURAN; return cb(); }
  fetch('data/quran.json'+(/^https?:/.test(location.protocol||'')?('?t='+Date.now()):'')).then(function(r){return r.json();}).then(function(j){ quran=j; cb(); }).catch(function(){ $('#qlist').innerHTML='<div class="note">مش قادر أقرا المصحف.</div>'; }); }
function assetData(name,cb){
  if(window.AndroidBridge&&window.AndroidBridge.asset){
    try{ var t=window.AndroidBridge.asset('data/'+name); if(t&&t.length>100){ (0,eval)(t); cb(); return true; } }catch(e){}
  }
  return false;
}
/* المحتوى: لو الصفحة جاية من الموقع (https) بنقرا الملفات من الموقع نفسه.
   ولو شغالين من النسخة المدمجة (مفيش نت) بنقرا من ملفات الـAPK — من غير ما نلمس النت خالص. */
function loadDataFile(name,cb){
  var live=/^https?:/.test(location.protocol||'');
  if(live){
    var sc=document.createElement('script');
    sc.src='data/'+name+'?t='+Date.now();
    sc.onload=function(){cb();};
    sc.onerror=function(){ if(!assetData(name,cb)) cb(); };
    document.head.appendChild(sc);
    return;
  }
  if(!assetData(name,cb)) cb();
}
function loadMsgs(cb){ if(msgs) return cb(); if(window.MESSAGES){ msgs=window.MESSAGES; return cb(); }
  fetch('data/messages.json'+(/^https?:/.test(location.protocol||'')?('?t='+Date.now()):'')).then(function(r){return r.json();}).then(function(j){ msgs=j.messages; cb(); }).catch(function(){
    if(assetData('messages.js',function(){ msgs=window.MESSAGES||[]; cb(); })) return;
    msgs=[]; cb(); }); }
function msgOf(idx){ if(!msgs||!msgs.length) return {type:'رسالة اليوم',text:'…',rawi:'',book:'',number:''}; return msgs[((idx%msgs.length)+msgs.length)%msgs.length]; }
function openSurah(n){
  loadQuran(function(){ var x=null; quran.forEach(function(y){ if(y.n===n) x=y; }); if(!x) return;
    $('#rdTitle').textContent=x.name;
    var b='<div class="bism">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
    x.ayahs.forEach(function(a,i){ b+='<div class="ayah">'+a+' <span class="an">'+(i+1)+'</span></div>'; });
    $('#rdBody').innerHTML=b; $('#rdBody').scrollTop=0; $('#reader').classList.add('on');
    state.lastRead={s:n,a:1}; save(); });
}
var FEM=['عائشة','أم سلمة','حفصة','أسماء بنت أبي بكر','أم عطية','أم حبيبة','صفية','ميمونة','جويرية','زينب','فاطمة','أم أيمن','أم هانئ','سودة'];
function rawiPron(r){ for(var i=0;i<FEM.length;i++) if((r||'').indexOf(FEM[i])===0) return 'عنها'; return 'عنه'; }
function renderMessage(){
  loadMsgs(function(){
    var idx=dayNum(), m=msgOf(idx);
    var s=topBar('رسالة اليوم','يوم '+(ramadanDay()||hijriText()));
    s+='<div class="mcard"><div class="kind">'+m.type+'</div><div class="txt">«'+m.text+'»</div>'+
       '<div class="rawi">عن '+m.rawi+' رضي الله '+rawiPron(m.rawi)+'</div>'+
       '<div class="src">'+(m.src || ('رواه '+m.book.replace('صحيح ','')+' · '+ar(m.number)))+
       (m.grade? ' · '+m.grade : '')+'</div></div>';
    s+='<button class="cta" id="tomorrowBtn">رسالة بكرة</button>';
    s+='<div class="note">رسالة واحدة كل يوم في الساعة '+state.settings.notifTime+'، ومحتواها جوّا التطبيق.</div>';
    s+='<div class="lab">الرسائل السابقة</div><div class="prev">';
    for(var i=1;i<=7;i++){ var p=msgOf(idx-i); s+='<div class="pv"><b>'+ar(i)+'</b><span>'+p.type+' · '+p.rawi+'</span></div>'; }
    s+='</div>';
    $('#scr-message').innerHTML=s;
  });
}
function renderMore(){
  var s=topBar('المزيد','كل حاجة على الجهاز');
  var rows=[['duas','أدعية','hand'],['isra','الإسراء والمعراج','moon'],['qibla','القبلة والاتجاهات','compass'],['message','رسالة اليوم','hand'],['stories','قصص الأنبياء والصحابة','book'],['sins','الابتعاد عن الذنب','mosque'],['settings','الإعدادات','lantern']];
  s+='<div class="sgrp">';
  rows.forEach(function(r){ s+='<div class="srow" data-go="'+r[0]+'"><div class="l">'+GIC(r[2],34)+r[1]+'</div><div class="v">‹</div></div>'; });
  s+='</div>';
  s+='<div class="note">تَوبة · إسماعيل الجمل · نسخة '+(window.APP_VERSION?ar(window.APP_VERSION.replace('.','٫')):'—')+' · أوفلاين بالكامل، من غير حساب ولا سيرفر.</div>';
  $('#scr-more').innerHTML=s;
}
function renderSins(){
  var s=topBar('الابتعاد عن الذنب','خطوات، مش وعظ');
  s+='<div class="note" style="text-align:right">اختار الحاجة اللي عايز تشتغل عليها، وهتلاقي ٤ خطوات مرتبة: المحفّز، البديل، البيئة، المتابعة — ومعاها الأدلة من القرآن والسنة. مفيش أي حاجة بتتسجل عنك.</div>';
  s+='<div class="sgrp">';
  (window.SINS||[]).forEach(function(x){ s+='<div class="srow" data-sin="'+x.id+'"><div class="l">'+GIC('star',20,1)+'<span>'+x.title+'<div class="st" style="font-size:11.5px;color:#8B978C">'+x.sub+'</div></span></div><div class="v">‹</div></div>'; });
  s+='</div>';
  $('#scr-sins').innerHTML=s;
}
function renderDoor(x, sel, back){
  back=back||'sins';
  if(!x) return go(back);
  var s='<div class="top"><button class="back" data-go="'+back+'">›</button><div class="mid"><b>تَوبة</b><i class="gld">إسماعيل الجمل</i><i class="snm">'+x.title+'</i></div><span class="tsp"></span></div>';
  s+='<div class="mcard"><div class="txt" style="font-size:16px;line-height:1.9">'+x.intro+'</div></div>';
  if(x.introAm) s+=amCard([x.introAm]);
  if(x.introGl) s+=glCard(x.introGl);
  s+='<div class="lab">من القرآن</div>';
  x.verses.forEach(function(v){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16.5px;line-height:2">'+v[2]+'</div><div class="src">سورة '+v[0]+' · آية '+ar(v[1])+'</div></div>';
    if(v[3]) s+=amCard([v[3]]);
    if(v[4]&&v[4].length) s+=glCard(v[4]); });
  if(x.hadiths&&x.hadiths.length) s+='<div class="lab">من السنة</div>';
  (x.hadiths||[]).forEach(function(hd){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16.5px;line-height:2">«'+hd[1]+'»</div><div class="rawi">عن '+hd[0]+' رضي الله عنه</div><div class="src">رواه '+hd[2].replace('سنن ','').replace('صحيح ','')+' · '+ar(hd[3])+' · '+hd[4]+'</div></div>';
    if(hd[5]) s+=amCard([hd[5]]);
    if(hd[6]&&hd[6].length) s+=glCard(hd[6]); });
  if(x.scene){
    s+='<div class="lab">'+x.scene.title+'</div>';
    s+='<div class="mcard" style="padding:16px 18px"><div class="rawi" style="margin-top:0;border-top:none;padding-top:0;font-size:15px">'+x.scene.who+'</div><div class="txt" style="font-size:15.5px;line-height:1.95;margin-top:8px">'+x.scene.text+'</div><div class="txt" style="font-size:16px;line-height:2;margin-top:10px;color:#1E4436">«'+x.scene.quote+'»</div><div class="src">'+x.scene.src+'</div></div>';
    if(x.scene.am) s+=amCard([x.scene.am]);
    if(x.scene.gl&&x.scene.gl.length) s+=glCard(x.scene.gl);
  }
  if(x.qalb){
    s+='<div class="lab">'+x.qalb.title+'</div>';
    s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:15.5px;line-height:1.95">'+x.qalb.intro+'</div></div>';
    if(x.qalb.introAm) s+=amCard([x.qalb.introAm]);
    if(x.qalb.introGl&&x.qalb.introGl.length) s+=glCard(x.qalb.introGl);
    x.qalb.points.forEach(function(pt,i){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:15.5px;line-height:1.9">'+pt+'</div></div>';
      if(x.qalb.pointsAm&&x.qalb.pointsAm[i]) s+=amCard([x.qalb.pointsAm[i]]);
      if(x.qalb.pointsGl&&x.qalb.pointsGl[i]&&x.qalb.pointsGl[i].length) s+=glCard(x.qalb.pointsGl[i]); });
  }
  if(x.harm){
    s+='<div class="lab">'+x.harm.title+'</div>';
    x.harm.points.forEach(function(pt){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:15.5px;line-height:1.9">'+pt[0]+'</div><div class="src" style="text-align:left;direction:ltr">'+pt[1]+'</div></div>'; });
    s+='<div class="note">'+x.harm.note+'</div>';
  }
  if(x.scenes){
    x.scenes.forEach(function(sc){
      s+='<div class="lab">'+sc.title+'</div>';
      s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16px;line-height:2">'+sc.matn+'</div><div class="src">'+sc.src+'</div></div>';
      if(sc.am) s+=amCard([sc.am]);
      if(sc.gl&&sc.gl.length) s+=glCard(sc.gl);
    });
  }
  s+='<div class="lab">خطوات عملية</div>';
  x.steps.forEach(function(st){ s+='<div class="mcard" style="padding:16px 18px"><div class="rawi" style="margin-top:0;border-top:none;padding-top:0;font-size:15px">'+st[0]+'</div><div class="txt" style="font-size:15.5px;line-height:1.85;margin-top:8px">'+st[1]+'</div></div>';
    if(st[2]) s+=amCard([st[2]]);
    if(st[3]&&st[3].length) s+=glCard(st[3]); });
  s+='<div class="note">الخطوات دي اقتراحات عملية، مش فتوى. لو محتاج حكم شرعي في حالة معينة اسأل أهل العلم.</div>';
  $(sel).innerHTML=s;
}
function renderSin(id){ var x=null; (window.SINS||[]).forEach(function(y){ if(y.id===id) x=y; }); renderDoor(x,'#scr-sin','sins'); }
function renderIsra(){ renderDoor(window.ISRA,'#scr-isra','more'); }
function aw(n){ return n===1?'آية':(n===2?'آيتان':(n<=10?'آيات':'آية')); }
function hw(n){ return n===1?'حديث':(n===2?'حديثان':(n<=10?'أحاديث':'حديثًا')); }
function renderStories(){
  var s=topBar('قصص','الأنبياء والصحابة');
  s+='<div class="note" style="text-align:right;margin:6px 18px 0">قصص من القرآن والأحاديث الصحيحة، بنص المرجع مش من الذاكرة. كل قصة كاملة بفصولها، وتحت كل فصل شرح بالعامية.</div>';
  ['نبي','صحابي'].forEach(function(kind){
    s+='<div class="lab">'+(kind==='نبي'?'الأنبياء':'الصحابة')+'</div><div class="sgrp">';
    (window.STORIES||[]).forEach(function(x){
      if(x.kind!==kind) return;
      var meta = x.full ? (ar(x.wc)+' كلمة — '+ar(x.verses.length)+' '+aw(x.verses.length)+' — '+ar(x.hadiths.length)+' '+hw(x.hadiths.length)) : 'مختصر — بيتوسّع';
      s+='<div class="srow" data-story="'+x.id+'"><div class="l">'+GIC(kind==='نبي'?'lantern':'mosque',34)+'<span>'+x.name+'<div class="st">'+x.sub+'</div><div class="st stm">'+meta+'</div></span></div>'+'<div class="v">‹</div></div>';
    });
    s+='</div>';
  });
  $('#scr-stories').innerHTML=s;
}
function amCard(lines){
  var h='<div class="amcard"><div class="amlab">بالعامية</div>';
  (lines||[]).forEach(function(l){ h+='<div class="amtxt">'+l+'</div>'; });
  return h+'</div>';
}
function glCard(items){
  if(!items||!items.length) return '';
  var h='<div class="glcard"><div class="gllab">معاني الكلمات</div>';
  items.forEach(function(g){ h+='<div class="glrow"><b>'+g[0]+'</b> = '+g[1]+'</div>'; });
  return h+'</div>';
}
function renderStoryFull(x){
  var s='<div class="top"><button class="back" data-go="stories">›</button><div class="mid"><b>تَوبة</b><i class="gld">إسماعيل الجمل</i><i class="snm">'+x.name+'</i></div><span class="tsp"></span></div>';
  s+='<div class="mcard"><div class="txt" style="font-size:16px;line-height:1.95">'+x.intro+'</div><div class="src">'+ar(x.wc)+' كلمة — '+ar(x.verses.length)+' '+aw(x.verses.length)+' — '+ar(x.hadiths.length)+' '+hw(x.hadiths.length)+'</div></div>';
  if(x.introAm) s+=amCard([x.introAm]);
  if(x.introGl) s+=glCard(x.introGl);
  (x.parts||[]).forEach(function(pt){
    s+='<div class="lab">'+pt.h+'</div>';
    pt.p.forEach(function(p){ s+='<div class="mcard" style="padding:15px 18px"><div class="txt" style="font-size:16px;line-height:2">'+p+'</div></div>'; });
    if(pt.am) s+=amCard(pt.am);
    if(pt.gl) s+=glCard(pt.gl);
  });
  s+='<div class="lab">من القرآن</div>';
  (x.verses||[]).forEach(function(v){
    s+='<div class="mcard" style="padding:16px 18px"><div class="txt quran" style="font-size:20px;line-height:2.15">'+v[2]+'</div><div class="src">سورة '+v[0]+' · آية '+ar(v[1])+'</div></div>';
    if(v[3]) s+=amCard([v[3]]);
  });
  s+='<div class="lab">من السنة</div>';
  (x.hadiths||[]).forEach(function(hd){
    s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16.5px;line-height:2">«'+hd.matn+'»</div><div class="rawi">عن '+hd.rawi+' رضي الله عنه</div><div class="src">رواه '+hd.src.replace('صحيح ','').replace('سنن ','')+' · '+hd.num+' · '+hd.grade+(hd.part?' · '+hd.part:'')+'</div>';
    if(hd.isnad) s+='<details><summary>السند</summary><div class="di">'+hd.isnad+'</div></details>';
    s+='</div>';
    if(hd.am) s+=amCard([hd.am]);
  });
  s+='<div class="lab">الدرس</div>';
  (x.lesson||[]).forEach(function(l,i){ s+='<div class="mcard" style="padding:14px 18px"><div class="txt" style="font-size:16px;line-height:1.9">'+ar(i+1)+'. '+l+'</div></div>'; });
  s+='<div class="note">القصة كلها من الآيات والأحاديث الصحيحة المذكورة بأرقامها، من غير إسرائيليات ولا روايات ضعيفة. والسطر اللي تحت كل مستطيل شرح بالعامية لنفس الكلام، مش زيادة عليه.</div>';
  $('#scr-story').innerHTML=s;
}
function renderStory(id){
  var x=null; (window.STORIES||[]).forEach(function(y){ if(y.id===id) x=y; }); if(!x) return go('stories');
  if(x.full) return renderStoryFull(x);
  var s='<div class="top"><button class="back" data-go="stories">›</button><div class="mid"><b>تَوبة</b><i class="gld">إسماعيل الجمل</i><i class="snm">'+x.name+'</i></div><span class="tsp"></span></div>';
  s+='<div class="mcard"><div class="txt" style="font-size:16px;line-height:1.95">'+x.summary+'</div></div>';
  (x.sections||[]).forEach(function(sec){
    s+='<div class="mcard" style="padding:16px 18px"><div class="rawi" style="margin-top:0;border-top:none;padding-top:0;font-size:15px">'+sec[0]+'</div><div class="txt" style="font-size:15.5px;line-height:1.9;margin-top:8px">'+sec[1]+'</div></div>';
  });
  if((x.verses||[]).length){
    s+='<div class="lab">من القرآن</div>';
    x.verses.forEach(function(v){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16.5px;line-height:2">'+v[2]+'</div><div class="src">سورة '+v[0]+' · آية '+v[1]+'</div></div>'; });
  }
  if((x.narrations||[]).length){
    s+='<div class="lab">من السنة</div>';
    x.narrations.forEach(function(hd){ s+='<div class="mcard" style="padding:16px 18px"><div class="txt" style="font-size:16px;line-height:2">«'+hd[1]+'»</div><div class="rawi">عن '+hd[0]+' رضي الله عنه</div><div class="src">رواه '+hd[2].replace('صحيح ','').replace('سنن ','')+' · '+ar(hd[3])+' · '+hd[4]+'</div></div>'; });
  }
  s+='<div class="note">القصص دي ملخّص لنص القرآن والأحاديث المذكورة، مش رواية من الخيال. للمزيد ارجع للمصادر.</div>';
  $('#scr-story').innerHTML=s;
}
function renderSettings(){
  var s=topBar('الإعدادات','كل حاجة على الجهاز');
  s+='<div class="sgrp">'+
    '<div class="srow"><div class="l">'+GIC('lantern',20,1)+'إشعار رسالة اليوم</div><div class="sw'+(state.settings.notifOn?'':' off')+'" data-tgl="notifOn"></div></div>'+
    '<div class="srow"><div class="l">'+GIC('sunrise',20,1)+'وقت الإشعار</div><input type="time" id="notifTime" value="'+state.settings.notifTime+'"></div>'+
    '</div>';
  s+='<div class="sgrp"><div class="srow"><div class="l">'+GIC('lantern',20,1)+'تنبيه قبل الأذان</div><div class="sw'+(state.settings.preAdhan?'':' off')+'" data-tgl="preAdhan"></div></div>'+
    '<div class="srow"><div class="l">'+GIC('compass',20,1)+'المدينة</div><select id="citySel" style="font-family:inherit;font-size:15px;color:#A87F3C;background:transparent;border:none">'+
    CITIES.map(function(c){return '<option'+(c[0]===state.settings.city?' selected':'')+'>'+c[0]+'</option>';}).join('')+'</select></div></div>';
  s+='<div class="sgrp"><div class="srow"><div class="l">'+GIC('quran',20,1)+'حجم خط التطبيق</div><div class="v"><button class="back" id="fsMinus" style="width:32px;height:32px;display:inline-flex">−</button> <button class="back" id="fsPlus" style="width:32px;height:32px;display:inline-flex">+</button></div></div></div>';
  s+='<div class="sgrp"><div class="srow" id="expBtn"><div class="l">'+GIC('quran',20,1)+'نسخة احتياطية للمصحف</div><div class="v">حفظ</div></div>'+
     '<div class="srow" id="impBtn"><div class="l">'+GIC('quran',20,1)+'استرجاع نسخة احتياطية</div><div class="v">فتح</div></div></div>';
  s+='<div class="note">النسخة الاحتياطية بتحفظ المرجعيات والهايلايت ورسم القلم في ملف على جهازك — تفضل معاك حتى لو مسحت التطبيق وثبّته تاني. مفيش أي حاجة بتطلع على سيرفر.</div>';
  s+='<div class="sgrp"><div class="srow"><div class="l">'+GIC('hand',20,1)+'جرّب إشعار دلوقتي</div><button class="back" id="testNotif" style="width:auto;padding:0 14px;height:34px;font-size:13px">جرّب</button></div></div>';
  s+='<div class="note" id="notifNote"></div>';
  s+='<div class="note">تَوبة · إسماعيل الجمل · نسخة '+(window.APP_VERSION?ar(window.APP_VERSION.replace('.','٫')):'—')+' · أوفلاين بالكامل، من غير حساب ولا سيرفر. الرسائل من صحيح البخاري وصحيح مسلم.</div>';
  $('#scr-settings').innerHTML=s;
  var note=$('#notifNote');
  if(isNative()) note.innerHTML='الإشعارات على أندرويد بتتظبط على الجهاز. لو قفلت إشعارات التطبيق من إعدادات الموبايل مش هتوصل.';
  else if(isIOS()) note.innerHTML='على الآيفون: الإشعارات بتشتغل بس لو ضفت الموقع للشاشة الرئيسية (iOS 16.4+) وسمحت بالإشعارات، وممكن تتأخر أو متوصلش لو التطبيق مقفول. الأضمن إنك تفتح التطبيق وتقرا الرسالة من الكارت.';
  else note.innerHTML='على المتصفح: الإشعار بيوصل والتطبيق مفتوح. لو قفلت التاب ممكن ميوصلش.';
}
function isNative(){ return !!window.AndroidBridge; }
function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1); }
function scheduleNotif(){
  if(!msgs) return;
  var m=msgOf(dayNum()), t=state.settings.notifTime.split(':'), h=+t[0], mi=+t[1];
  var body=m.text.length>110? (m.text.slice(0,110).replace(/\s+\S*$/,'')+'…') : m.text;
  body+='\nعن '+m.rawi+' رضي الله '+rawiPron(m.rawi)+' · '+(m.src||(m.book+' '+m.number));
  if(isNative()&&window.AndroidBridge.scheduleDaily){
    window.AndroidBridge.scheduleDaily(h,mi,'رسالة اليوم · '+m.type,body);
  }
}
function schedulePrayer(){
  if(!isNative()||!window.AndroidBridge.schedulePrayers) return;
  var list=[];
  [0,1].forEach(function(k){ var t=times(new Date(Date.now()+k*86400000));
    PRAYERS.forEach(function(p){ var hh=Math.floor(t[p[0]]), mm=Math.round((t[p[0]]-hh)*60); if(mm===60){mm=0;hh++;} list.push(hh+':'+mm+':'+p[1]); }); });
  window.AndroidBridge.schedulePrayers(list.join('|'), state.settings.preAdhan?10:0);
}
function askNotifPerm(){
  if(isNative()){ if(window.AndroidBridge.askNotif) window.AndroidBridge.askNotif(); return; }
  if('Notification' in window && Notification.permission==='default') Notification.requestPermission();
}
function testNotif(){
  var m=msgOf(dayNum());
  if(isNative()&&window.AndroidBridge.notifyNow){ window.AndroidBridge.notifyNow('رسالة اليوم · '+m.type, m.text.slice(0,110)); toast('اتبعت'); return; }
  if('Notification' in window){ if(Notification.permission==='granted'){ new Notification('رسالة اليوم · '+m.type,{body:m.text.slice(0,110)}); toast('اتبعت'); }
    else Notification.requestPermission().then(function(p){ if(p==='granted') new Notification('رسالة اليوم · '+m.type,{body:m.text.slice(0,110)}); else toast('الإشعارات مقفولة من إعدادات المتصفح'); }); }
  else toast('المتصفح ده مش بيدعم الإشعارات');
}
function intro(){
  var e=$('#intro'); e.classList.add('show');
  setTimeout(function(){ e.classList.add('step2'); }, 800);
  var t=setTimeout(done,2600);
  function done(){ clearTimeout(t); e.classList.add('gone'); $('#app').classList.remove('hidden'); go('home'); }
  e.addEventListener('click',done);
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    clearTimeout(t); e.classList.add('step2'); setTimeout(done,600);
  }
}

/* ================= القبلة والاتجاهات ================= */
var MAKKAH=[21.4225,39.8262];
/* ===== الموقع: GPS لو متاح، وإلا المدينة المختارة ===== */
var GPS=null, GPS_ERR='', GEO_ASKED=false;
function posNow(){ if(GPS) return [GPS.lat,GPS.lon]; var c=city(); return [c[1],c[2]]; }
function posLabel(){ return GPS? 'موقعك الحالي (GPS)' : 'المدينة: '+city()[0]; }
function yearDecimal(){ var d=new Date(); return d.getFullYear()+(d.getMonth()+d.getDate()/30)/12; }
function declNow(){ try{ var p=posNow(); return window.WMM? window.WMM.declination(p[0],p[1],0,yearDecimal()) : 0; }catch(e){ return 0; } }
function askGeo(cb){
  if(!navigator.geolocation){ GPS_ERR='مفيش GPS في الجهاز'; if(cb) cb(); return; }
  GEO_ASKED=true;
  navigator.geolocation.getCurrentPosition(function(p){
    GPS={lat:p.coords.latitude, lon:p.coords.longitude, acc:Math.round(p.coords.accuracy||0), ts:Date.now()};
    GPS_ERR=''; if(cb) cb();
  }, function(e){ GPS_ERR=(e&&e.code===1)?'مرفوض من الإعدادات':(e&&e.code===3)?'خد وقت أطول من اللازم':'مش قادر أحدد موقعك'; if(cb) cb(); },
  {enableHighAccuracy:true, timeout:9000, maximumAge:60000});
}
var QIB_KABA='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E7C87A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6 20 7v10l-8 4.4L4 17V7z"/><path d="M4 9.4 12 13l8-3.6"/><path d="M12 13v8.4"/><path d="M4.4 10.2h15.2" stroke-width="2.4" opacity=".85"/></svg>';
function haversineKm(a,b){ var R=6371, dLat=(b[0]-a[0])*Math.PI/180, dLon=(b[1]-a[1])*Math.PI/180,
  la1=a[0]*Math.PI/180, la2=b[0]*Math.PI/180;
  var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(la1)*Math.cos(la2)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h))); }
function distMakkah(){ var p=posNow(); return Math.round(haversineKm([p[0],p[1]],MAKKAH)); }
function dirWord(deg){ var d=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
  return d[Math.round((((deg%360)+360)%360)/45)%8]; }
function qbRose(){
  var s='', i, a;
  for(i=0;i<72;i++){ a=i*5; var long=(i%6===0);
    s+='<div class="qbt" style="transform:rotate('+a+'deg);height:calc(50% - '+(long?'9px':'17px')+');background:'+(long?'#CBB98F':'#E3D8C0')+'"></div>'; }
  s+='<div class="qbn n">ش</div><div class="qbn e">ق</div><div class="qbn s">ج</div><div class="qbn w">غ</div>';
  return s;
}
var hdg=null, hdgSmooth=null, hdgListen=false, hdgNoSensor=false, qbTick=null, qbPainted=null;
function angDelta(a,b){ return ((a-b+540)%360)-180; }
/* الشمال الحقيقي = قراءة البوصلة (مغناطيسي) + الانحراف المغناطيسي + زاوية الشاشة */
function trueHdgNow(){
  if(hdgSmooth===null) return null;
  var sa=0;
  try{ sa=(screen.orientation&&screen.orientation.angle)||window.orientation||0; }catch(e){}
  return ((hdgSmooth + declNow() + sa)%360+360)%360;
}
function feedHeading(h){
  if(h==null||isNaN(h)) return;
  h=((h%360)+360)%360;
  if(hdgSmooth===null){ hdgSmooth=h; hdg=h; hdgNoSensor=false; return; }
  var d=angDelta(h,hdgSmooth);
  hdg=h; hdgNoSensor=false;
  if(Math.abs(d)>35){ hdgSmooth=h; return; }          /* قفزة كبيرة: نثبّت على القراءة الجديدة */
  hdgSmooth=(hdgSmooth + d*0.22 + 360)%360;           /* تنعيم دائري */
}
function startHeading(){
  if(!hdgListen){
    hdgListen=true;
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
  }
  if(window.NativeCompass&&window.NativeCompass.start){ try{ window.NativeCompass.start(); }catch(e){} }
  clearInterval(window._qbPoll); window._qbPoll=setInterval(pollHeading,120);
  clearInterval(qbTick); qbTick=setInterval(function(){ if(cur!=='qibla'){ clearInterval(qbTick); qbTick=null; return; } paintHeading(); },90);
  setTimeout(function(){ if(cur==='qibla'&&hdg===null){ hdgNoSensor=true; paintHeading(); } },1800);
}
function onOrient(ev){
  var h=null;
  if(typeof ev.webkitCompassHeading==='number'&&!isNaN(ev.webkitCompassHeading)) h=ev.webkitCompassHeading;
  else if(ev.absolute&&typeof ev.alpha==='number'&&!isNaN(ev.alpha)) h=(360-ev.alpha)%360;
  if(h!=null) feedHeading(h);
}
function pollHeading(){
  if(!window.NativeCompass||!window.NativeCompass.heading) return;
  try{ var v=parseFloat(window.NativeCompass.heading()); if(!isNaN(v)&&v>=0) feedHeading(v); }catch(e){}
}
function paintHeading(){
  if(cur!=='qibla') return;
  var q=qiblaDeg(), dial=$('#qbDial'); if(!dial) return;
  var th=trueHdgNow(); var use=(th===null?0:th);
  var key=Math.round(use*2)+'|'+Math.round(q*2)+'|'+(hdgNoSensor?1:0);
  if(key===qbPainted) return;
  qbPainted=key;
  dial.style.transform='rotate('+(-use).toFixed(1)+'deg)';
  [].forEach.call(dial.querySelectorAll('.qbn'),function(n){ n.style.transform=(n.className.indexOf('e')>=0||n.className.indexOf('w')>=0)?'translateY(-50%) rotate('+use.toFixed(1)+'deg)':'translateX(-50%) rotate('+use.toFixed(1)+'deg)'; });
  var ka=$('#qbKa'); if(ka){ ka.style.transform='rotate('+q+'deg)';
    var ki=ka.firstChild; if(ki) ki.style.transform='translateX(-50%) rotate('+((use-q)).toFixed(1)+'deg)'; }
  var rel=((q-use)%360+360)%360, turn=rel>180?360-rel:rel, side=rel>180?'يسار':'يمين';
  var rd=$('#qbRel'), hint=$('#qbHint'), head=$('#qbHead');
  if(rd) rd.textContent=ar(Math.round(turn))+'°';
  if(hint){
    if(hdgNoSensor){ hint.textContent='مفيش حساس اتجاه في الجهاز — القبلة على '+ar(Math.round(q))+'° من الشمال ('+dirWord(q)+')'; }
    else if(hdg===null){ hint.textContent='بنجهّز البوصلة…'; }
    else if(turn<=5){ hint.textContent='قصادك — انت في اتجاه الكعبة'; }
    else { hint.textContent='لف الموبايل '+side+' '+ar(Math.round(turn))+'° لحد ما الكعبة تيجي قصاد السهم'; }
  }
  if(head) head.textContent = (th===null) ? '—' : ar(Math.round(th))+'°';
}
function renderQibla(){
  var q=qiblaDeg(), d=distMakkah(), s='';
  s+=topBar('القبلة','اتجاه الكعبة من '+posLabel());
  s+='<div class="qbwrap"><div class="qbros" id="qbDial">'+qbRose()+
     '<div class="qbka" id="qbKa" style="transform:rotate('+q+'deg)"><div class="qbki">'+QIB_KABA+'</div></div>'+
     '</div><div class="qbptr"></div></div>';
  s+='<div class="qbnow"><b id="qbRel">'+ar(Math.round(q))+'°</b><span id="qbHint">بنجهّز البوصلة…</span></div>';
  s+='<div class="card">'+
     '<div class="row"><div class="l">'+GIC('compass',20,1)+'قبلة '+posLabel()+'</div><b>'+ar(Math.round(q))+'° · '+dirWord(q)+'</b></div>'+
     '<div class="row"><div class="l">'+GIC('pin',20,1)+'المسافة للكعبة</div><b>'+ar(d)+' كم</b></div>'+
     '<div class="row"><div class="l">'+GIC('lantern',20,1)+'بوصلة الجهاز (شمال حقيقي)</div><b id="qbHead">—</b></div>'+
     '<div class="row" data-geo="1"><div class="l">'+GIC('pin',20,1)+(GPS?'تحديث موقعي (GPS)':'استخدم موقعي الحالي (GPS)')+'<div class="st">'+(GPS?('دقة ±'+ar(GPS.acc)+' م'):(GPS_ERR||'أدق من المدينة المختارة'))+'</div></div><b>تحديد ›</b></div>'+
     '</div>';
  s+='<div class="note">القبلة بالحساب الجيوديسي للكعبة (٢١٫٤٢٢٥، ٣٩٫٨٢٦٢) من '+(GPS?'موقعك الحالي':'إحداثيات '+city()[0])+'. البوصلة بتقرا الشمال المغناطيسي، والتطبيق بيصحّحه للشمال الحقيقي بنموذج WMM-2025 (الفرق عندك دلوقتي '+ar(Math.abs(declNow()).toFixed(1))+'° '+(declNow()>=0?'شرق':'غرب')+'). خلّي الموبايل بعيد عن المعادن وحرّكه على شكل ٨ لو الرقم مش ثابت.</div>';
  $('#scr-qibla').innerHTML=s;
  qbPainted=null;
  startHeading(); paintHeading();
  if(!GPS && !GEO_ASKED) askGeo(function(){ if(cur==='qibla') renderQibla(); });
}

function bind(){
  document.body.addEventListener('click',function(ev){
    var vb=ev.target.closest('[data-voice]'); if(vb){ voiceOpen(); return; }
    var vc=ev.target.closest('[data-vclose]'); if(vc){ voiceShow(false); return; }
    var vm=ev.target.closest('[data-vmic]'); if(vm){ VOICE_TRIES=0; VOICE_BUSY=false; voiceStart(); return; }
    var vs2=ev.target.closest('[data-vsend]'); if(vs2){ voiceTyped(); return; }
    var dg=ev.target.closest('[data-duag]'); if(dg){ renderDuas(dg.getAttribute('data-duag')); return; }
    var vx=ev.target.closest('[data-vex]'); if(vx){ VOICE_TRIES=0; voiceGot(vx.getAttribute('data-vex')); return; }
    var st=ev.target.closest('[data-story]'); if(st){ var rc=st.getBoundingClientRect(); renderStory(st.getAttribute('data-story')); go('story',{morph:{rect:rc,node:st}}); return; }
    var t=ev.target.closest('[data-go]'); if(t){ go(t.getAttribute('data-go')); return; }
    var gg=ev.target.closest('[data-geo]'); if(gg){ toast('بندوّر على موقعك…'); askGeo(function(){ if(cur==='qibla') renderQibla(); else toast(GPS?'اتحدد موقعك':'مش قادر أحدد موقعك'); }); return; }
    var sw=ev.target.closest('[data-tgl]'); if(sw){ var k=sw.getAttribute('data-tgl'); state.settings[k]=!state.settings[k]; save(); sw.classList.toggle('off',!state.settings[k]);
      if(k==='notifOn'){ if(state.settings.notifOn){ askNotifPerm(); scheduleNotif(); } else if(isNative()&&window.AndroidBridge.cancelDaily) window.AndroidBridge.cancelDaily(); }
      if(k==='preAdhan'){ schedulePrayer(); }
      return; }
    var hb=ev.target.closest('[data-habit]'); if(hb){ var k2=hb.getAttribute('data-habit'); var d=state.habits[dkey()]||{}; d[k2]=!d[k2]; state.habits[dkey()]=d; save(); renderHabits(); return; }
    var sn=ev.target.closest('[data-sin]'); if(sn){ var rc2=sn.getBoundingClientRect(); go('sin'); renderSin(sn.getAttribute('data-sin')); morph({rect:rc2,node:sn},$('#scr-sin')); return; }
    var qs=ev.target.closest('[data-surah]'); if(qs){ mfSurah(+qs.getAttribute('data-surah')); return; }
    var ub=ev.target.closest('[data-upd]');
    if(ub){ var a2=ub.getAttribute('data-upd');
      if(a2==='go'&&window.__UPD&&window.AndroidBridge&&window.AndroidBridge.downloadUpdate){ toast('بننزّل النسخة…'); window.AndroidBridge.downloadUpdate(window.__UPD.url, window.__UPD.sha||''); }
      else if(a2==='install'&&window.AndroidBridge&&window.AndroidBridge.installUpdate){ window.AndroidBridge.installUpdate(); }
      return; }
    if(ev.target.closest('#updBtn')){ if(window.AndroidBridge&&window.AndroidBridge.checkUpdate) window.AndroidBridge.checkUpdate(); else toast('التحديث التلقائي في نسخة الأندرويد بس'); return; }
    if(ev.target.closest('#expBtn')){ doExport(); return; }
    if(ev.target.closest('#impBtn')){ doImport(); return; }
    if(ev.target.id==='continueBtn'){ if(window.MF) window.MF.open((state.mf&&state.mf.page)||1); return; }
    if(ev.target.id==='tomorrowBtn'){ toast('رسالة بكرة في الساعة '+state.settings.notifTime); return; }
    if(ev.target.id==='testNotif'){ testNotif(); return; }
    if(ev.target.id==='rdClose'){ $('#reader').classList.remove('on'); return; }
    if(ev.target.id==='rdPlus'||ev.target.id==='rdMinus'||ev.target.id==='fsPlus'||ev.target.id==='fsMinus'){
      var up=(ev.target.id==='rdPlus'||ev.target.id==='fsPlus'); fs=Math.min(1.8,Math.max(.8,fs+(up?.1:-.1)));
      document.documentElement.style.setProperty('--fs',fs.toFixed(2)); state.settings.fontScale=fs; save(); toast('حجم الخط '+Math.round(fs*100)+'%'); return; }
    if(ev.target.closest('#notifTime')){ return; }
  });
  document.body.addEventListener('change',function(ev){
    if(ev.target.id==='notifTime'){ state.settings.notifTime=ev.target.value||'11:00'; save(); askNotifPerm(); scheduleNotif(); toast('الإشعار بقى '+state.settings.notifTime); }
    if(ev.target.id==='citySel'){ state.settings.city=ev.target.value; save(); renderSettings(); schedulePrayer(); toast('المدينة: '+ev.target.value); }
  });
  setInterval(function(){ if(cur==='prayer'||cur==='home'){ var h=$('#scr-'+cur+' .cd'); if(h){ var nx=nextPrayer(); h.textContent=hms(nx.left); } } },1000);
}
/* ======================= الأوامر الصوتية ======================= */
var VOICE_ON=false, VOICE_LISTEN=false, VOICE_TRIES=0, VOICE_REC=null, VOICE_BUSY=false;
var VOICE_EX=[['افتح المصحف','quran'],['مواعيد الصلاة','prayer'],['دعاء للميت','duas:mayyit'],['دعاء السفر','duas:safar'],['أي دعاء','duas:all'],['القبلة','qibla'],['الورد','habits'],['قصص الأنبياء','stories']];
function MIC_SVG(sz){ sz=sz||26; return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>'; }
function vEl(id){ return document.getElementById(id); }
function voiceNorm(t){
  t=String(t||'').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640\u200e\u200f]/g,'');
  t=t.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
  t=t.replace(/[^\u0621-\u064a0-9\s]/g,' ');
  return t.replace(/\s+/g,' ').trim();
}
/* نية الأمر من الكلام — الأخص الأول */
function voiceIntent(raw){
  var t=' '+voiceNorm(raw)+' ';
  function has(re){ return re.test(t); }
  if(has(/ميت|متوف|جناز|فقيد|مات|قبر|الرحمه/)) return {to:'duas',grp:'mayyit',say:'فتحتلك دعاء الميت'};
  if(has(/سفر|مسافر|سفريه|رحله|مطار/)) return {to:'duas',grp:'safar',say:'فتحتلك دعاء السفر'};
  if(has(/دعاء|ادعيه|ادعيه|بتدعي/)) return {to:'duas',grp:'all',say:'فتحتلك الأدعية'};
  if(has(/قبل|كعب|اتجاه|بوصله|شمال/)) return {to:'qibla',say:'فتحتلك القبلة'};
  if(has(/صلاه|صلوات|مواعيد|ميعاد|اذان|فجر|ظهر|عصر|مغرب|عشا|وقت الصلاه/)) return {to:'prayer',say:'فتحتلك مواعيد الصلاة'};
  if(has(/مصحف|قران|اقرا|سوره|ايات|تلاوه/)){
    var sn=voiceSurah(t);
    return sn? {to:'quran',surah:sn,say:'فتحتلك سورة '+surahTitle(sn)} : {to:'quran',say:'فتحتلك المصحف'};
  }
  if(has(/ورد|عادات|عاده|اذكار|ذكر|تسبيح|استغفار/)) return {to:'habits',say:'فتحتلك الورد والأذكار'};
  if(has(/قصص|قصه|نبي|انبياء|صحابه|سيره/)) return {to:'stories',say:'فتحتلك القصص'};
  if(has(/ذنب|ذنوب|معصيه|حرام|بعد عن الحرام/)) return {to:'sins',say:'فتحتلك الابتعاد عن الذنب'};
  if(has(/رساله|حديث اليوم/)) return {to:'message',say:'فتحتلك رسالة اليوم'};
  if(has(/اعداد|ضبط|ظبط/)) return {to:'settings',say:'فتحتلك الإعدادات'};
  if(has(/رئيسيه|الرئيسيه|الصفحه الاولي|البيت|ابدأ/)) return {to:'home',say:'رجعناك للرئيسية'};
  return null;
}
function surahTitle(n){ var q=(window.QURAN||[]); for(var i=0;i<q.length;i++) if(q[i].n===n) return q[i].name; return ''; }
function voiceSurah(t){
  var q=window.QURAN||[];
  var tt=' '+t+' ';
  for(var i=0;i<q.length;i++){ var nm=voiceNorm(q[i].name); if(nm.length>=2 && tt.indexOf(' '+nm+' ')>=0) return q[i].n; }
  return 0;
}
function surahPage(n){
  var M=window.MUSHAF||{}, want=voiceNorm(surahTitle(n));
  for(var p in M){ var L=M[p]||[];
    for(var i=0;i<L.length;i++){ if(L[i][0]==='h'){ var h=voiceNorm(String(L[i][1])).replace(/^سوره\s*/,''); if(h===want) return +p; } } }
  return 0;
}
function voiceRun(it){
  if(!it) return false;
  if(it.to==='duas'){ DUA_GRP=it.grp||'all'; go('duas'); renderDuas(DUA_GRP); return true; }
  if(it.to==='quran' && it.surah){
    go('quran');
    loadQuran(function(){ var p=surahPage(it.surah); if(p && window.MF && window.MF.open) MF.open(p); });
    return true;
  }
  go(it.to);
  return true;
}
function voiceSay(t){
  if(!t) return;
  if(window.AndroidBridge && window.AndroidBridge.speak){ try{ window.AndroidBridge.speak(t); return; }catch(e){} }
  try{ if(window.speechSynthesis && window.SpeechSynthesisUtterance){ var u=new SpeechSynthesisUtterance(t); u.lang='ar-EG'; u.rate=0.95; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } }catch(e){}
}
function voiceSet(st,heard){
  var a=vEl('vsSt'), b=vEl('vsHeard');
  if(a && st!=null) a.textContent=st;
  if(b && heard!=null) b.textContent=heard;
}
function voiceMic(on){
  var m=vEl('vsMic'); if(!m) return;
  m.classList.toggle('rec',!!on);
  VOICE_LISTEN=!!on;
}
function voiceShow(on){
  VOICE_ON=!!on;
  var s=vEl('voiceSheet'); if(!s) return;
  s.classList.toggle('on',VOICE_ON);
  document.body.classList.toggle('vlock',VOICE_ON);
  if(!VOICE_ON){ voiceStop(); }
}
function voiceOpen(){
  if(!VOICE_ON){
    voiceSet('اضغط على الميكروفون واتكلم عادي','');
    var ex=vEl('vsEx');
    if(ex && !ex.innerHTML){ var h=''; VOICE_EX.forEach(function(e){ h+='<button data-vex="'+e[0]+'">'+e[0]+'</button>'; }); ex.innerHTML=h; }
    voiceShow(true);
  }
  setTimeout(voiceStart,320);
}
function voiceStop(){
  voiceMic(false);
  if(window.AndroidBridge && window.AndroidBridge.stopListen){ try{ window.AndroidBridge.stopListen(); }catch(e){} }
  if(VOICE_REC){ try{ VOICE_REC.abort(); }catch(e){} VOICE_REC=null; }
  if(window.AndroidBridge && window.AndroidBridge.stopSpeak){ try{ window.AndroidBridge.stopSpeak(); }catch(e){} }
  try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){}
}
function voiceStart(){
  if(VOICE_BUSY) return;
  VOICE_TRIES++;
  voiceSet('اتفضل اتكلم… أنا سامعك','');
  voiceMic(true);
  if(window.AndroidBridge && window.AndroidBridge.listen){ try{ window.AndroidBridge.listen(); return; }catch(e){} }
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR){
    try{
      var r=new SR(); r.lang='ar-EG'; r.interimResults=true; r.continuous=false; r.maxAlternatives=3;
      r.onresult=function(ev){ var txt='',fin=false;
        for(var i=ev.resultIndex;i<ev.results.length;i++){ txt+=ev.results[i][0].transcript; if(ev.results[i].isFinal) fin=true; }
        if(txt) voiceSet(null,txt);
        if(fin) voiceGot(txt);
      };
      r.onerror=function(e){ VOICE_REC=null; voiceErr(e&&e.error?e.error:'error'); };
      r.onend=function(){ VOICE_REC=null; };
      VOICE_REC=r; r.start(); return;
    }catch(e){ VOICE_REC=null; }
  }
  voiceMic(false);
  voiceSet('الجهاز ده مش بيدعم الكلام هنا','اكتب الأمر في الخانة تحت والزرار شغال عادي');
  var inp=vEl('vsIn'); if(inp) try{ inp.focus(); }catch(e){}
}
function voiceGot(text){
  if(!text || !String(text).trim()) return voiceErr('no_match');
  VOICE_BUSY=true; voiceMic(false);
  var it=voiceIntent(text);
  voiceSet(null,'«'+String(text).trim()+'»');
  if(it){
    voiceSet(it.say,'«'+String(text).trim()+'»');
    voiceRun(it); voiceSay(it.say);
    setTimeout(function(){ voiceShow(false); VOICE_BUSY=false; VOICE_TRIES=0; },850);
    return;
  }
  VOICE_BUSY=false;
  if(VOICE_TRIES<2){
    voiceSet('مش فهمت — تقصد إيه؟','قل تاني: «افتح المصحف» أو «مواعيد الصلاة» أو «دعاء للميت»');
    voiceSay('مش فهمت. تقصد إيه؟');
    setTimeout(function(){ VOICE_BUSY=false; voiceStart(); },1500);
  } else {
    voiceMic(false);
    voiceSet('مش قادر أفهمك','اكتب الأمر في الخانة تحت: المصحف · الصلاة · دعاء للميت');
    voiceSay('اكتب الأمر في الخانة تحت');
    var inp=vEl('vsIn'); if(inp) try{ inp.focus(); }catch(e){}
  }
}
function voiceErr(code){
  voiceMic(false);
  var m={no_match:'مسمعتش حاجة — جرّب تاني',network:'محتاج نت عشان أسمعك',perm:'محتاج إذن الميكروفون',busy:'الميكروفون مشغول — جرّب تاني',timeout:'مفيش كلام — دوس على الميكروفون',audio:'مشكلة في الميكروفون'};
  voiceSet(m[code]||'مش سامعك — جرّب تاني','تقدر كمان تكتب الأمر في الخانة تحت');
  VOICE_BUSY=false;
  if(code==='network'){ var n=vEl('vsNote'); if(n) n.style.color='#A87F3C'; }
}
function voiceTyped(){
  var inp=vEl('vsIn'); if(!inp) return;
  var t=inp.value; inp.value='';
  if(!t || !t.trim()) return;
  VOICE_TRIES=0; voiceGot(t);
}
document.addEventListener('DOMContentLoaded',function(){ var i=document.getElementById('vsIn');
  if(i){ i.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); voiceTyped(); } }); } });
window.VoiceBridge={
  onReady:function(){ voiceSet('اتفضل اتكلم… أنا سامعك',''); voiceMic(true); },
  onPartial:function(t){ if(t) voiceSet(null,t); },
  onEnd:function(){},
  onResult:function(t){ voiceGot(t); },
  onError:function(c){ voiceErr(c); }
};
/* ==================== شاشة الأدعية ==================== */
var DUA_GRP='all';
function renderDuas(gid){
  if(gid) DUA_GRP=gid;
  var D=window.DUAS||{groups:[],items:[]};
  var s=topBar('أدعية','من القرآن والسنة');
  s+='<div class="dgrp"><button class="dchip'+(DUA_GRP==='all'?' on':'')+'" data-duag="all">الكل</button>';
  D.groups.forEach(function(g){ s+='<button class="dchip'+(DUA_GRP===g.id?' on':'')+'" data-duag="'+g.id+'">'+g.title+'</button>'; });
  s+='</div>';
  var items=D.items.filter(function(it){ return DUA_GRP==='all'||it.g===DUA_GRP; });
  items.forEach(function(it){
    s+='<div class="dcard">';
    if(it.when) s+='<div class="dt">'+it.when+'</div>';
    s+='<div class="dm">«'+it.matn+'»</div>';
    if(it.rawi) s+='<div class="dr">عن '+it.rawi+'</div>';
    s+='<div class="ds">'+(it.grade?('رواه '+it.src+' · '+it.num+' · '+it.grade):(it.src+' · آية '+it.num))+'</div>';
    if(it.isnad) s+='<details><summary>السند</summary><div class="di">'+it.isnad+'</div></details>';
    s+='</div>';
    if(it.gl&&it.gl.length) s+=glCard(it.gl);
  });
  s+='<div class="note">الأدعية من صحيح مسلم وسنن الترمذي والقرآن بالرسم العثماني، وكل حديث بسنده ودرجته.</div>';
  $('#scr-duas').innerHTML=s;
}

function fillNav(){
  var map={home:'mosque',quran:'quran',prayer:'sunrise',habits:'mat',more:'lantern'};
  document.querySelectorAll('nav .nv').forEach(function(b){
    var sp=b.querySelector('.nvi'); if(!sp) return;
    sp.outerHTML=GIC(map[b.getAttribute('data-go')]||'star',30);
  });
}
function boot(){ fillNav();
  fs=state.settings.fontScale||1; document.documentElement.style.setProperty('--fs',fs.toFixed(2));
  loadDataFile('mushaf.js',function(){ loadDataFile('quran.js',function(){
  loadMsgs(function(){ loadQuran(function(){ bind();
    intro();
    askNotifPerm(); scheduleNotif(); schedulePrayer();
    }); });
  }); });
}
document.addEventListener('visibilitychange',function(){ return;
  if(document.visibilityState!=='visible') return;
  if(!isNative()||!window.AndroidBridge||!window.AndroidBridge.checkUpdate) return;
  var now=Date.now();
  if(!window.__lastUpdChk || now-window.__lastUpdChk > 1800000){ window.__lastUpdChk=now; try{ window.AndroidBridge.checkUpdate(); }catch(e){} }
});
document.addEventListener('DOMContentLoaded',function(){ boot(); });
})();
