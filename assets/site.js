/* Gerard Folten - portfolio scripts.
   One file shared by all five pages: each part only runs when its elements are on the page. */
(function(){
'use strict';
/* SETTINGS
   PHONE: WhatsApp number with country code, digits only (for example '60123456789').
   While it is empty, the WhatsApp form, buttons and phone links stay hidden. */
var PHONE='60163667960';
var PHONE_TEXT='+60 16-366 7960';   /* how the number is written on the page */
/* Pictures: placeholders until a picture is added with an "Add image" button (or copied in with these names). */
var IMG={main:'photos/placeholder-main.svg',casual:'photos/placeholder-casual.svg'};
var REAL={main:'photos/gerard-main.jpg',casual:'photos/gerard-casual.jpg',
  a:'photos/achievements/road-relay.jpg',b:'photos/achievements/deans-list.jpg',c:'photos/achievements/larian-pesko.jpg',d:'photos/achievements/fashion-show.jpg'};
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- toast ---------- */
var toast=$('#toast'),tt;
function say(m){if(!toast)return;toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},2600)}
window.SITE={say:say,reduce:reduce};   /* shared with gallery.js on the Achievements page */

/* ---------- phone number and photos ---------- */
var tel=PHONE.replace(/\D/g,'');
if(tel){
  $$('[data-need-phone]').forEach(function(e){e.hidden=false});
  $$('[data-no-phone]').forEach(function(e){e.hidden=true});
  $$('[data-tel]').forEach(function(e){e.href='tel:+'+tel});
  $$('[data-wa]').forEach(function(e){e.href='https://wa.me/'+tel});
  $$('[data-phone-text]').forEach(function(e){e.textContent=PHONE_TEXT||'+'+tel});
}
/* ---------- pictures: show whichever picture files exist in photos/ ---------- */
var saved={};
function setPhoto(slot,url){saved[slot]=url;IMG[slot]=url;
  $$('img[data-photo="'+slot+'"]').forEach(function(e){e.src=url});
  document.dispatchEvent(new CustomEvent('sitephoto',{detail:slot}))}
var ready=Promise.all(Object.keys(REAL).map(function(k){return new Promise(function(done){var im=new Image();im.onload=function(){setPhoto(k,REAL[k]);done()};im.onerror=function(){done()};im.src=REAL[k]})}));
window.SITE.ready=ready;window.SITE.saved=saved;

/* ---------- page-turn wipe between pages ---------- */
var wipe=$('.wipe');
document.addEventListener('click',function(e){
  if(reduce||!wipe||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;
  var h=a.getAttribute('href');if(!h||h.charAt(0)==='#'||/^[a-z][a-z0-9+.-]*:/i.test(h))return;
  e.preventDefault();wipe.classList.add('leave');var url=a.href;setTimeout(function(){location.href=url},320)});
addEventListener('pageshow',function(e){if(e.persisted&&wipe)wipe.classList.remove('leave')});

/* ---------- mobile menu ---------- */
var mb=$('#menu'),nv=$('#nav');
if(mb&&nv){
  var mIcon=$('use',mb);
  var setMenu=function(o){nv.classList.toggle('open',o);mb.setAttribute('aria-expanded',String(o));mIcon.setAttribute('href',o?'#i-x':'#i-menu')};
  mb.addEventListener('click',function(){setMenu(!nv.classList.contains('open'))});
  document.addEventListener('click',function(e){if(nv.classList.contains('open')&&!e.target.closest('#nav')&&!e.target.closest('#menu'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&nv.classList.contains('open')){setMenu(false);mb.focus()}});
  matchMedia('(min-width:861px)').addEventListener&&matchMedia('(min-width:861px)').addEventListener('change',function(m){if(m.matches)setMenu(false)});
}

/* ---------- reveal + counters ---------- */
function count(el){var to=+el.dataset.count,s=performance.now();(function f(t){var p=Math.min(1,(t-s)/900);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(s)}
(function(){var els=$$('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');$$('[data-count]',e).forEach(function(c){c.textContent=c.dataset.count})});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);$$('[data-count]',e.target).forEach(function(c){reduce?c.textContent=c.dataset.count:count(c)})}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(e){io.observe(e)})})();

/* ---------- small things: year, age, scroll progress ---------- */
var yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
var b=new Date(2007,11,16),now=new Date(),age=now.getFullYear()-b.getFullYear();if(now<new Date(now.getFullYear(),11,16))age--;
age=Math.max(19,age);   /* shows 19 as requested, also before the 19th birthday on 16 Dec 2026 */
$$('[data-age]').forEach(function(e){e.textContent=age});
var prog=$('#prog');
function setProg(){var m=document.documentElement.scrollHeight-innerHeight,r=m>0?Math.min(scrollY/m,1):0;prog.style.transform='scaleX('+r+')';document.documentElement.style.setProperty('--p',r.toFixed(4))}
var progRaf=0;function onScroll(){if(!progRaf)progRaf=requestAnimationFrame(function(){progRaf=0;setProg()})}
if(prog){addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);setProg()}

/* ---------- top left: the visitor's current time and time zone (read from their device) ---------- */
(function(){
  var box=$('#tz');if(!box||!window.Intl)return;
  var time=$('#tzTime'),name=$('#tzName');
  function tick(){var d=new Date(),off=-d.getTimezoneOffset(),a=Math.abs(off),m=a%60,
      gmt='GMT'+(off<0?'-':'+')+Math.floor(a/60)+(m?':'+('0'+m).slice(-2):''),
      zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'',city=zone.split('/').pop().replace(/_/g,' ');
    time.textContent=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
    name.textContent=gmt;if(city){var s=document.createElement('span');s.textContent=' · '+city;name.appendChild(s)}
    box.title='Your time zone: '+(zone||gmt)}
  tick();box.hidden=false;setInterval(tick,1000);
})();

/* ---------- typing line on the cover ---------- */
var T=$('#type');
if(T){var tx=['From Miri, Sarawak','Runner','Accountancy student','UiTM Sarawak'],ti=0,ci=0,del=0;
  (function tp(){var w=tx[ti];if(reduce){T.textContent=w;ti=(ti+1)%tx.length;return setTimeout(tp,2400)}
    ci+=del?-1:1;T.textContent=w.slice(0,ci);var d=del?30:70;
    if(!del&&ci===w.length){del=1;d=1500}else if(del&&ci===0){del=0;ti=(ti+1)%tx.length;d=300}setTimeout(tp,d)})()}

/* ---------- spotlight reveal on the About photo ---------- */
(function(){
  var pic=$('#pic');if(!pic)return;
  var sp=$('.spot',pic),dot=$('.dot',pic);

  var st={x:0,y:0,tx:0,ty:0,r:0,tr:0,raf:0,off:0};
  function size(){return pic.clientWidth*.27}
  function paint(){var m='radial-gradient('+Math.max(st.r,.01)+'px at '+st.x+'px '+st.y+'px,#000 58%,transparent 100%)';sp.style.webkitMaskImage=m;sp.style.maskImage=m;dot.style.transform='translate('+st.tx+'px,'+st.ty+'px) translate(-50%,-50%)'}
  function tick(){var k=reduce?1:.22;st.x+=(st.tx-st.x)*k;st.y+=(st.ty-st.y)*k;st.r+=(st.tr-st.r)*(reduce?1:.16);paint();
    if(Math.abs(st.tx-st.x)>.3||Math.abs(st.ty-st.y)>.3||Math.abs(st.tr-st.r)>.3)st.raf=requestAnimationFrame(tick);else{st.raf=0;st.x=st.tx;st.y=st.ty;st.r=st.tr;paint()}}
  function kick(){if(!st.raf)st.raf=requestAnimationFrame(tick)}
  function pos(e){var b=pic.getBoundingClientRect();st.tx=e.clientX-b.left;st.ty=e.clientY-b.top}
  function show(v,big){clearTimeout(st.off);pic.classList.toggle('on',v);st.tr=v?(big?pic.clientWidth*1.4:size()):0;kick()}
  pic.addEventListener('pointerenter',function(e){pos(e);if(!pic.classList.contains('on')){st.x=st.tx;st.y=st.ty}show(true)});
  pic.addEventListener('pointermove',function(e){pos(e);if(!pic.classList.contains('on'))show(true);else kick()});
  pic.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')show(false);else st.off=setTimeout(function(){show(false)},900)});
  pic.addEventListener('pointerdown',function(e){pos(e);if(e.pointerType!=='mouse'){st.x=st.tx;st.y=st.ty;show(true)}});
  pic.addEventListener('pointerup',function(e){if(e.pointerType!=='mouse'){clearTimeout(st.off);st.off=setTimeout(function(){show(false)},1100)}});
  pic.addEventListener('pointercancel',function(){show(false)});
  pic.addEventListener('focus',function(){if(pic.matches(':focus-visible')){st.tx=st.x=pic.clientWidth/2;st.ty=st.y=pic.clientHeight/2;show(true,true)}});
  pic.addEventListener('blur',function(){show(false)});
  addEventListener('resize',function(){if(pic.classList.contains('on')){st.tr=size();kick()}});
})();

/* ---------- About photos: two pictures (normal + hover) ----------
   SETTINGS you can change:
   - SHOW_EDIT_BUTTON: true shows the "Change photos" button on the picture to everyone. Leave false for visitors
     (you can still open the editor any time by adding ?edit to the About page address, e.g. about.html?edit). */
(function(){
  var SHOW_EDIT_BUTTON=false;
  var A=$('#picA');if(!A)return;
  var B=$('#picB'),ed=$('#editor'),btn=$('#editBtn');
  var K={n:'gf_photo_normal',h:'gf_photo_hover'};
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){return v===undefined?null:false}}
  function res(v){return v&&v.charAt(0)==='@'?IMG[v.slice(1)]:v}
  function setN(src){A.src=src}
  function setH(src){B.src=src}
  /* a picture chosen in the ?edit panel wins; otherwise the default photo (updated when a saved file loads) */
  function init(){[[K.n,'main',setN],[K.h,'casual',setH]].forEach(function(s){var v=store(s[0]);if(v&&v.charAt(0)!=='@')return s[2](v);var k=v?v.slice(1):s[1];if(!IMG[k])k=s[1];s[2](IMG[k])})}
  init();document.addEventListener('sitephoto',init);

  var isEdit=/[?&]edit\b/.test(location.search);
  if(SHOW_EDIT_BUTTON||isEdit)btn.hidden=false;
  btn.addEventListener('click',function(){ed.hidden=!ed.hidden;if(!ed.hidden)refresh()});
  if(isEdit)ed.hidden=false;
  var thN=$('#thN'),thH=$('#thH'),stN=$('#stN'),stH=$('#stH');
  function thumb(el,src,empty){el.innerHTML=src?'<img alt="" src="'+src+'">':empty}
  function mark(slot,val){$$('.ed-btns[data-slot="'+slot+'"] .pk',ed).forEach(function(b){b.classList.toggle('sel',b.dataset.v===val)})}
  function label(v,fallback){if(!v)return fallback;return v.charAt(0)==='@'?(v==='@main'?'Main photo':'Casual photo'):'Your uploaded picture'}
  function refresh(){var n=store(K.n),h2=store(K.h);
    thumb(thN,res(n)||A.src,'default');stN.textContent=label(n,'Default (main photo)');mark('n',n||'@main');
    thumb(thH,res(h2)||B.src,'default');stH.textContent=label(h2,'Default (casual photo)');mark('h',h2||'@casual')}
  function shrink(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){
      var s=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      var alpha=/png|webp|gif/.test(file.type);cb(alpha?c.toDataURL('image/webp',.9):c.toDataURL('image/jpeg',.88))};im.src=fr.result};fr.readAsDataURL(file)}
  function commit(key,val,apply){if(store(key,val)===false){say('Too big to save here. Try a smaller picture.');return}apply(res(val));refresh();say('Photo updated')}
  function pickInput(input,key,apply){input.addEventListener('change',function(){var f=input.files&&input.files[0];if(!f)return;shrink(f,function(d){commit(key,d,apply)});input.value=''})}
  pickInput($('#fN'),K.n,setN);pickInput($('#fH'),K.h,setH);
  $$('.ed-btns .pk',ed).forEach(function(b){b.addEventListener('click',function(){var slot=b.parentNode.dataset.slot;commit(slot==='n'?K.n:K.h,b.dataset.v,slot==='n'?setN:setH)})});
  $('#rN').addEventListener('click',function(){store(K.n,null);location.reload()});
  $('#rH').addEventListener('click',function(){store(K.h,null);init();refresh();say('Hover photo reset')});
  $('#edClose').addEventListener('click',function(){ed.hidden=true});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!ed.hidden)ed.hidden=true});
  A.addEventListener('load',function(){if(!ed.hidden)refresh()});refresh();
})();

/* ---------- lightbox (Moments) ---------- */
(function(){
  var lb=$('#lb');if(!lb)return;var lbi=$('#lbi');
  $$('.shot').forEach(function(s){s.addEventListener('click',function(){var im=$('img',s);lbi.src=im.src;lbi.alt=im.alt;if(lb.showModal)lb.showModal()})});
  $('#lbx').addEventListener('click',function(){lb.close()});lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
})();

/* ---------- contact page ---------- */
(function(){
  var form=$('#form');if(!form)return;
  $('#copy').addEventListener('click',function(){var v='+'+tel;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){say('Number copied')},function(){say(v)})});
  form.addEventListener('submit',function(e){e.preventDefault();var nm=$('#fn').value.trim(),em=$('#fe').value.trim(),ms=$('#fm').value.trim();
    $('#fnE').textContent=nm?'':'Please enter your name.';$('#fmE').textContent=ms?'':'Please write a message.';
    $('#fn').setAttribute('aria-invalid',String(!nm));$('#fm').setAttribute('aria-invalid',String(!ms));
    if(!nm||!ms){(nm?$('#fm'):$('#fn')).focus();return}
    if(!tel)return;
    var txt="Hi Gerard, I'm "+nm+(em?' ('+em+')':'')+'.\n\n'+ms;
    window.open('https://wa.me/'+tel+'?text='+encodeURIComponent(txt),'_blank','noopener');say('Opening WhatsApp…')});
})();

/* ---------- ambient music: header button on every page, full player on the Skills page ---------- */
(function(){
  var snd=$('#snd');if(!snd)return;
  var player=$('#player');
  var tracks=[{name:'Ambient Pad',sub:'Built-in · loops',pad:1}],cur=0,playing=false,au=new Audio(),ac,master,mi,padStart=0,ui;
  var pp=$('#pp'),seek=$('#seek'),tcur=$('#tcur'),tdur=$('#tdur');
  var ch=[[130.81,261.63,329.63,392],[98,196,246.94,293.66],[110,220,261.63,329.63],[87.31,174.61,220,261.63]],ci2=0;
  function fmt(s){if(!isFinite(s))return'∞';s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
  function padOn(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
    master=ac.createGain();master.gain.value=.9;var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;
    var dl=ac.createDelay(1);dl.delayTime.value=.42;var fb=ac.createGain();fb.gain.value=.4;
    master.connect(lp);lp.connect(ac.destination);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(ac.destination);
    chord();mi=setInterval(chord,4000);padStart=performance.now()}
  function padOff(){clearInterval(mi);if(master){var m=master,t=ac.currentTime;m.gain.cancelScheduledValues(t);m.gain.setValueAtTime(m.gain.value,t);m.gain.linearRampToValueAtTime(0,t+.4);setTimeout(function(){try{m.disconnect()}catch(e){}},600);master=null}}
  function chord(){var f=ch[ci2++%4],t=ac.currentTime;f.forEach(function(q){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+1.5);g.gain.linearRampToValueAtTime(0,t+4.6);o.connect(g);g.connect(master);o.start(t);o.stop(t+4.8)})}
  function setP(p){if(!seek)return;seek.style.setProperty('--p',(p*100)+'%');seek.value=Math.round(p*1000)}
  function paint(){
    if(player){player.classList.toggle('playing',playing);
      pp.innerHTML='<svg class="i"><use href="#'+(playing?'i-pause':'i-play')+'"/></svg>';pp.setAttribute('aria-label',playing?'Pause':'Play');
      var t=tracks[cur];$('#tn').textContent=t.name;$('#ts').textContent=t.sub;seek.disabled=!!t.pad;
      if(t.pad){tdur.textContent='∞'}
      $('#plist').innerHTML=tracks.map(function(x,i){return'<li class="'+(i===cur?'cur':'')+'"><button type="button" data-i="'+i+'"><span class="n">'+(i===cur&&playing?'♪':i+1)+'</span><span>'+x.name.replace(/</g,'&lt;')+'</span><span class="s">'+(x.pad?'Built-in':'Your song')+'</span></button></li>'}).join('')}
    snd.setAttribute('aria-pressed',playing);snd.innerHTML='<svg class="i"><use href="#'+(playing?'i-vol':'i-mute')+'"/></svg>'}
  function loop(){if(!player)return;clearInterval(ui);ui=setInterval(function(){var t=tracks[cur];
    if(t.pad){tcur.textContent=fmt((performance.now()-padStart)/1000);setP(((performance.now()-padStart)/1000%16)/16)}
    else{tcur.textContent=fmt(au.currentTime);tdur.textContent=fmt(au.duration);setP(au.duration?au.currentTime/au.duration:0)}},250)}
  function stopAll(){padOff();au.pause();playing=false;clearInterval(ui)}
  function play(){var t=tracks[cur];stopAll();playing=true;
    if(t.pad){padOn()}else{au.src=t.url;au.play().catch(function(){playing=false;paint()})}
    loop();paint()}
  function go(i){cur=(i+tracks.length)%tracks.length;setP(0);if(tcur)tcur.textContent='0:00';play()}
  function toggle(){if(playing){stopAll();paint()}else{
    if(!tracks[cur].pad&&au.src){playing=true;au.play().catch(function(){playing=false;paint()});loop();paint()}
    else{play();if(!player)say('Music on. It stops when you change page.')}}}
  snd.addEventListener('click',toggle);
  if(player){
    pp.addEventListener('click',toggle);
    $('#next').addEventListener('click',function(){go(cur+1)});$('#prev').addEventListener('click',function(){go(cur-1)});
    $('#plist').addEventListener('click',function(e){var b=e.target.closest('button');if(b)go(+b.dataset.i)});
    au.addEventListener('ended',function(){go(cur+1)});
    seek.addEventListener('input',function(){if(!tracks[cur].pad&&au.duration){au.currentTime=seek.value/1000*au.duration;setP(seek.value/1000)}});
    $('#song').addEventListener('change',function(e){var fs=Array.prototype.slice.call(e.target.files||[]);if(!fs.length)return;var first=tracks.length;
      fs.forEach(function(f){tracks.push({name:f.name.replace(/\.[^.]+$/,''),sub:'Your song',url:URL.createObjectURL(f)})});e.target.value='';go(first);say(fs.length+(fs.length>1?' songs added':' song added'))});
  }
  paint();
})();

/* ---------- start-line reaction game on the cover ---------- */
(function(){
  var lane=$('#lane');if(!lane)return;
  var run=$('#runner'),btn=$('#react'),res=$('#cres'),fx=$('#csfx'),state='idle',timer=0,t0=0,best=null,anim=null,actx=null;
  try{best=parseInt(localStorage.getItem('gf_start_ms'),10)||null}catch(e){}
  function beep(f){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();actx.resume();
    var t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();o.type='square';o.frequency.value=f;
    g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+.2)}catch(e){}}
  function verdict(ms){return ms<200?'Lightning start!':ms<300?'Great start.':ms<450?'Solid start.':'Keep practising.'}
  function done(label){state='idle';lane.classList.remove('go');fx.hidden=true;btn.textContent=label}
  btn.addEventListener('click',function(){
    if(state==='idle'){
      state='wait';if(anim)anim.cancel();fx.hidden=true;btn.textContent='Run!';res.textContent='On your marks… wait for GO.';
      timer=setTimeout(function(){state='go';t0=performance.now();lane.classList.add('go');fx.hidden=false;res.textContent='GO!';beep(880)},1500+Math.random()*2000);
    }else if(state==='wait'){
      clearTimeout(timer);done('Try again');res.textContent='False start! Wait for GO.';beep(180);
    }else{
      var ms=Math.round(performance.now()-t0),isBest=best===null||ms<best;
      if(isBest){best=ms;try{localStorage.setItem('gf_start_ms',String(ms))}catch(e){}}
      done('Run again');res.textContent=ms+' ms. '+verdict(ms)+(isBest?' New best!':' Best: '+best+' ms');
      var end=Math.max(0,lane.clientWidth-run.offsetWidth-40);
      anim=run.animate([{transform:'translateX(0)'},{transform:'translateX('+end+'px)'}],{duration:reduce?1:900,easing:'cubic-bezier(.3,.6,.3,1)',fill:'forwards'});
    }
  });
})();
})();
