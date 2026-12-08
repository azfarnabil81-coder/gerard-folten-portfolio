/* Trophy room (achievements page): picture cards + the game-style "inspect" viewer.
   Pictures come from assets/gallery-data.js (published) and from this browser (added with ?edit). */
(function(){
'use strict';
var grid=document.getElementById('trophies');if(!grid)return;
var $=function(s,c){return(c||document).querySelector(s)};
var SITE=window.SITE||{},say=SITE.say||function(){},reduce=!!SITE.reduce;
var SET=window.AB_SETTINGS||{};if(SET.showLocked===undefined)SET.showLocked=true;
var EDIT=/[?&]edit\b/.test(location.search),KEY='gf_trophies';
var SLOTS=[
  {key:'a',tier:'bronze',title:'3rd Place',tag:'Road relay · UiTM Sarawak'},
  {key:'b',tier:'gold',title:"Dean's List",tag:'Semester 2 · Accountancy'},
  {key:'c',tier:'bronze',title:'3rd Place',tag:'Larian PESKO 2026'},
  {key:'d',tier:'silver',title:'2nd Place',tag:'Fashion show · Accountancy'}];
var TIER={gold:'Gold',silver:'Silver',bronze:'Bronze',rare:'Rare find',photo:'Moment'};
var GLOW={gold:'255,197,49',silver:'199,208,225',bronze:'217,149,91',rare:'232,65,43',photo:'229,80,42'};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function icon(id){var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');var u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#'+id);s.appendChild(u);return s}

/* ---------- data: published pictures + pictures saved in this browser ---------- */
function loadLocal(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveLocal(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}}
var loc=loadLocal();
var pub=(window.AB_TROPHIES||[]).map(function(p,i){return{uid:'p'+i,src:p.src,title:p.title||'Picture',caption:p.caption||'',tier:TIER[p.tier]?p.tier:'rare',tag:p.tag||'',medal:p.medal||'',video:p.video||'',local:false}});
/* pictures saved into the photos folder with "Add image" */
function disk(){var s=SITE.saved||{};return SLOTS.filter(function(sl){var u=s[sl.key];return u&&!pub.some(function(p){return p.src===u.split('?')[0]})}).map(function(sl){return{uid:'d'+sl.key,src:s[sl.key],title:sl.title,caption:'',tier:sl.tier,tag:sl.tag,medal:sl.key,local:false}})}
function all(){return pub.concat(disk(),loc.map(function(p){return{uid:'l'+p.id,id:p.id,src:p.src,title:p.title||'Picture',caption:p.caption||'',tier:TIER[p.tier]?p.tier:'rare',tag:p.tag||'',medal:p.medal||'',local:true}}))}

var cells=[],view=[];
function compose(){var a=all(),used={};
  cells=SLOTS.map(function(s){var p=null;for(var i=0;i<a.length;i++){if(a[i].medal===s.key&&!used[a[i].uid]){p=a[i];used[p.uid]=1;break}}return{slot:s,pic:p}});
  var rest=a.filter(function(p){return!used[p.uid]});
  view=[];cells.forEach(function(c){if(c.pic)view.push(c.pic)});rest.forEach(function(p){if(!p.video)view.push(p)});
  return rest}
function indexOfUid(u){for(var i=0;i<view.length;i++)if(view[i].uid===u)return i;return 0}

/* ---------- cards ---------- */
function tiltCard(btn,tc){
  btn.addEventListener('pointermove',function(e){if(reduce||e.pointerType==='touch')return;var b=tc.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    tc.style.setProperty('--ry',((x-.5)*16).toFixed(1)+'deg');tc.style.setProperty('--rx',((.5-y)*16).toFixed(1)+'deg');tc.style.setProperty('--mx',(x*100).toFixed(0));tc.style.setProperty('--my',(y*100).toFixed(0))});
  btn.addEventListener('pointerleave',function(){tc.style.setProperty('--rx','0deg');tc.style.setProperty('--ry','0deg')})}
function pictureCard(p){
  var b=el('button','tcard');b.type='button';b.dataset.tier=p.tier;b.setAttribute('aria-label','Look at picture: '+p.title+(p.tag?', '+p.tag:''));
  var tc=el('span','tc');var im=new Image();im.alt=p.title;im.loading='lazy';im.decoding='async';im.src=p.src;im.onerror=function(){b.classList.add('broken')};tc.appendChild(im);
  tc.appendChild(el('i','foil'));tc.appendChild(el('i','glare'));tc.appendChild(el('span','tier',TIER[p.tier]));
  var v=el('span','view','⤢');v.setAttribute('aria-hidden','true');tc.appendChild(v);
  var nm=el('span','nm');nm.appendChild(el('b','',p.title));if(p.tag)nm.appendChild(el('small','',p.tag));tc.appendChild(nm);
  b.appendChild(tc);tiltCard(b,tc);
  b.addEventListener('click',function(){openViewer(indexOfUid(p.uid),b)});
  return b}
/* a clip plays in place, with the normal video controls */
function videoCard(p){
  var d=el('div','tcard video');d.dataset.tier=p.tier;
  var tc=el('span','tc'),v=document.createElement('video');v.controls=true;v.preload='none';v.playsInline=true;v.poster=p.src;v.src=p.video;v.setAttribute('aria-label','Video: '+p.title);
  tc.appendChild(v);tc.appendChild(el('span','tier',TIER[p.tier]));d.appendChild(tc);
  var nm=el('span','nm');nm.appendChild(el('b','',p.title));if(p.tag)nm.appendChild(el('small','',p.tag));d.appendChild(nm);
  return d}
var slotInput=null,pendingSlot=null;
function lockedCard(s){
  var d=el('div','tcard locked');d.dataset.tier=s.tier;
  var tc=el('span','tc');tc.appendChild(icon('i-lock'));tc.appendChild(el('span','lk','Locked'));tc.appendChild(el('b','',s.title));tc.appendChild(el('small','',s.tag));
  if(SITE.canAdd&&SITE.canAdd()){d.classList.add('add');d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','Add image for '+s.title+', '+s.tag);tc.appendChild(el('span','cap','Add image'));
    var pick=function(){SITE.pickPhoto(s.key)};d.addEventListener('click',pick);d.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})}
  else if(EDIT){d.classList.add('add');d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','Add a picture for '+s.title+', '+s.tag);tc.appendChild(el('span','cap','Add picture'));
    var go=function(){pendingSlot=s;slotInput.click()};d.addEventListener('click',go);d.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})}
  else d.setAttribute('aria-label','Locked: '+s.title+', '+s.tag+'. No picture yet.');
  d.appendChild(tc);return d}
function xp(n,extra){var bar=$('#xpBar'),txt=$('#xpTxt');if(!bar)return;
  bar.style.setProperty('--p',Math.round(n/SLOTS.length*100)+'%');bar.setAttribute('aria-valuenow',n);
  txt.textContent=n+' / '+SLOTS.length+' achievements pictured'+(extra?' · +'+extra+' bonus':'')}
function render(){var rest=compose(),n=0;grid.textContent='';
  cells.forEach(function(c){if(c.pic){grid.appendChild(pictureCard(c.pic));n++}else if(SET.showLocked||EDIT)grid.appendChild(lockedCard(c.slot))});
  rest.forEach(function(p){grid.appendChild(p.video?videoCard(p):pictureCard(p))});xp(n,rest.length)}

/* ---------- adding pictures (editor mode: achievements.html?edit) ---------- */
function shrink(file,cb){var fr=new FileReader();fr.onerror=function(){cb(null)};fr.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){
  var s=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
  var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.84))};im.src=fr.result};fr.readAsDataURL(file)}
function addFiles(files,slot){
  var list=Array.prototype.slice.call(files||[]).filter(function(f){return/^image\//.test(f.type)});if(!list.length)return;
  var done=0,added=0;
  list.forEach(function(f,i){shrink(f,function(d){done++;
    if(d){loc.push({id:Date.now()+i,src:d,title:slot?slot.title:f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').slice(0,40),caption:'',tier:slot?slot.tier:'rare',tag:slot?slot.tag:'Added by me',medal:slot?slot.key:''});added++}
    if(done===list.length){
      if(added&&!saveLocal(loc)){loc.splice(loc.length-added,added);say('Browser storage is full. Try fewer or smaller pictures.')}
      else if(added)say(added+(added>1?' pictures added':' picture added'));
      else say('Could not read that file. Try a JPG or PNG.');
      render()}})})}
if(EDIT){
  var tools=$('#tools');tools.hidden=false;
  slotInput=el('input','vh');slotInput.type='file';slotInput.accept='image/*';slotInput.setAttribute('aria-hidden','true');slotInput.tabIndex=-1;document.body.appendChild(slotInput);
  slotInput.addEventListener('change',function(){var s=pendingSlot;pendingSlot=null;addFiles(slotInput.files,s);slotInput.value=''});
  $('#addPics').addEventListener('change',function(e){addFiles(e.target.files,null);e.target.value=''});
  $('#trySample').addEventListener('click',function(){openViewer(0,this,[{uid:'sample',src:'photos/placeholder-main.svg',title:'Sample picture',caption:'This is how your pictures will look. Move your mouse over me!',tier:'gold',tag:'Sample · not saved',medal:'',local:false}])})}

/* ---------- the inspect viewer ---------- */
var vw=$('#viewer'),stage=$('#vwStage'),pop=$('#vwPop'),card=$('#vwCard'),vimg=$('#vwImg'),fx=$('#vwFx'),fc=fx.getContext('2d');
var flash=$('#vwFlash'),banner=$('#vwBanner'),sndBtn=$('#vwSnd'),prevB=$('#vwPrev'),nextB=$('#vwNext'),ed=$('#vwEdit');
var cur=0,list=[],opener=null,raf=0,parts=[],FW=0,FH=0,tierNow='gold',first=true;
var P={tx:0,ty:0,rx:0,ry:0,z:1,tz:1,sc:1,tsc:1,mx:50,my:50,idle:99999,last:0,zoom:false,down:false};
var soundOn=true,actx=null;try{soundOn=localStorage.getItem('gf_fx_sound')!=='0'}catch(e){}
function paintSnd(){sndBtn.setAttribute('aria-pressed',String(soundOn));sndBtn.innerHTML='<svg class="i"><use href="#'+(soundOn?'i-vol':'i-mute')+'"/></svg>'}
sndBtn.addEventListener('click',function(){soundOn=!soundOn;try{localStorage.setItem('gf_fx_sound',soundOn?'1':'0')}catch(e){}paintSnd()});paintSnd();
function chime(){if(!soundOn)return;try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();actx.resume();var t=actx.currentTime;
  [[784,0],[1046.5,.09],[1568,.18]].forEach(function(n){var o=actx.createOscillator(),g=actx.createGain(),s=t+n[1];o.type='triangle';o.frequency.setValueAtTime(n[0],s);
    g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.12,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.38);o.connect(g);g.connect(actx.destination);o.start(s);o.stop(s+.42)})}catch(e){}}

function sizeFx(){FW=fx.width=innerWidth;FH=fx.height=innerHeight}
function spawn(n,burst){var c=GLOW[tierNow];for(var i=0;i<n;i++){var a=Math.random()*6.283,sp=burst?2+Math.random()*7:.4+Math.random()*1.3;
  parts.push({x:burst?FW/2:Math.random()*FW,y:burst?FH*.48:FH*(.6+Math.random()*.4),vx:burst?Math.cos(a)*sp:(Math.random()-.5)*.5,vy:burst?Math.sin(a)*sp:-sp,r:1+Math.random()*2.4,life:0,max:burst?45+Math.random()*30:150+Math.random()*120,burst:burst,c:c})}}
function drawFx(){fc.clearRect(0,0,FW,FH);fc.globalCompositeOperation='lighter';
  for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.life++;p.x+=p.vx;p.y+=p.vy;if(p.burst){p.vx*=.95;p.vy*=.95}var a=1-p.life/p.max;if(a<=0){parts.splice(i,1);continue}
    fc.fillStyle='rgba('+p.c+','+(a*.9).toFixed(2)+')';fc.beginPath();fc.arc(p.x,p.y,p.r,0,6.283);fc.fill()}
  fc.globalCompositeOperation='source-over'}

function fit(){var r=(vimg.naturalWidth/vimg.naturalHeight)||.75;r=clamp(r,.62,1.5);card.style.setProperty('--ar',r);
  var maxW=Math.min(innerWidth*.84,540),maxH=Math.max(190,Math.min(innerHeight*.56,innerHeight-62-96-24));card.style.width=Math.round(Math.min(maxW,maxH*r))+'px'}
function setZoom(on){P.zoom=!!on;P.tz=on?2.4:1;card.classList.toggle('zoomed',on);card.setAttribute('aria-label',on?'Picture, zoomed in. Click to zoom out.':'Picture. Click to zoom in.')}
function aim(e){var w=card.offsetWidth,h=card.offsetHeight,sb=stage.getBoundingClientRect(),cx=sb.left+sb.width/2,cy=sb.top+62+(sb.height-62-96)/2;
  P.tx=clamp((e.clientX-cx)/(w*.7),-1,1);P.ty=clamp((e.clientY-cy)/(h*.7),-1,1);
  P.mx=clamp(50+(e.clientX-cx)/w*100,0,100);P.my=clamp(50+(e.clientY-cy)/h*100,0,100);P.idle=0;P.tsc=1.04}
vw.addEventListener('pointermove',function(e){if(e.pointerType==='touch'&&!P.down)return;aim(e)});
vw.addEventListener('pointerdown',function(e){if(e.target.closest('button,form,input,select'))return;P.down=true;aim(e)});
addEventListener('pointerup',function(){P.down=false});
vw.addEventListener('pointerleave',function(){P.tx=0;P.ty=0;P.tsc=1;P.idle=1500});
card.addEventListener('click',function(){setZoom(!P.zoom)});
function frame(t){raf=requestAnimationFrame(frame);P.last=t;P.idle+=16;var tx=P.tx,ty=P.ty;
  if(P.idle>2400&&!reduce&&!P.zoom){tx=Math.sin(t/950)*.4;ty=Math.cos(t/1300)*.28;P.mx=50+tx*34;P.my=50+ty*34;P.tsc=1}
  var k=reduce?1:.14,tilt=reduce?0:(P.zoom?.25:1);
  P.rx+=(-ty*16*tilt-P.rx)*k;P.ry+=(tx*18*tilt-P.ry)*k;P.z+=(P.tz-P.z)*k;P.sc+=(P.tsc-P.sc)*k;
  var pan=(P.z-1)/(2*P.z)*100,hyp=Math.min(1,Math.hypot(P.rx,P.ry)/20);
  card.style.setProperty('--rx',P.rx.toFixed(2)+'deg');card.style.setProperty('--ry',P.ry.toFixed(2)+'deg');card.style.setProperty('--sc',(P.zoom?1:P.sc).toFixed(3));
  card.style.setProperty('--mx',P.mx.toFixed(1));card.style.setProperty('--my',P.my.toFixed(1));card.style.setProperty('--hyp',hyp.toFixed(2));
  vimg.style.setProperty('--z',P.z.toFixed(3));vimg.style.setProperty('--px',(-tx*pan).toFixed(2)+'%');vimg.style.setProperty('--py',(-ty*pan).toFixed(2)+'%');
  if(!reduce){if(Math.random()<.35&&parts.length<140)spawn(1,false);drawFx()}}

function renderEdit(it){
  if(!(EDIT&&it.local)){ed.hidden=true;return}
  ed.hidden=false;ed.elements.t.value=it.title;ed.elements.c.value=it.caption;ed.elements.g.value=it.tag;ed.elements.r.value=it.tier}
function show(i,fromOpen){
  cur=(i+list.length)%list.length;var it=list[cur];tierNow=it.tier;
  card.dataset.tier=it.tier;$('#vwBadge').textContent=TIER[it.tier];$('#vwTitle').textContent=it.title;$('#vwCap').textContent=it.caption;$('#vwTag').textContent=it.tag;
  $('#vwBannerTitle').textContent=it.title;vimg.alt=it.title;setZoom(false);P.z=1;P.tz=1;
  vimg.onload=fit;vimg.src=it.src;if(vimg.complete&&vimg.naturalWidth)fit();
  pop.classList.remove('enter');void pop.offsetWidth;if(!reduce)pop.classList.add('enter');
  flash.classList.remove('go');void flash.offsetWidth;if(!reduce)flash.classList.add('go');
  if(fromOpen&&!reduce){banner.hidden=false;banner.style.animation='none';void banner.offsetWidth;banner.style.animation=''}
  else banner.hidden=true;
  if(!reduce)spawn(70,true);chime();
  prevB.hidden=nextB.hidden=list.length<2;renderEdit(it);
  vw.setAttribute('aria-label','Picture viewer: '+it.title)}
function openViewer(i,from,custom){
  list=custom||view;if(!list.length||!vw.showModal)return;opener=from||null;sizeFx();parts=[];P.tx=P.ty=0;P.rx=P.ry=0;P.idle=99999;P.sc=P.tsc=1;
  vw.showModal();show(i,true);card.focus({preventScroll:true});cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
vw.addEventListener('close',function(){cancelAnimationFrame(raf);raf=0;parts=[];fc.clearRect(0,0,FW,FH);banner.hidden=true;if(opener&&opener.focus)try{opener.focus({preventScroll:true})}catch(e){}});
addEventListener('resize',function(){if(vw.open){sizeFx();fit()}});
$('#vwX').addEventListener('click',function(){vw.close()});
vw.addEventListener('click',function(e){if(e.target===vw||e.target===stage)vw.close()});
prevB.addEventListener('click',function(){show(cur-1)});nextB.addEventListener('click',function(){show(cur+1)});
vw.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('form'))return;
  if(e.key==='ArrowRight'){show(cur+1);e.preventDefault()}else if(e.key==='ArrowLeft'){show(cur-1);e.preventDefault()}
  else if((e.key==='Enter'||e.key===' ')&&e.target===card){setZoom(!P.zoom);e.preventDefault()}});

/* editor panel inside the viewer (only for pictures added in this browser) */
ed.addEventListener('submit',function(e){e.preventDefault();var it=list[cur];if(!it||!it.local)return;
  for(var i=0;i<loc.length;i++)if(loc[i].id===it.id){loc[i].title=ed.elements.t.value.trim()||'Picture';loc[i].caption=ed.elements.c.value.trim();loc[i].tag=ed.elements.g.value.trim();loc[i].tier=ed.elements.r.value}
  if(!saveLocal(loc)){say('Browser storage is full.');return}
  var uid=it.uid;render();list=view;show(indexOfUid(uid));say('Saved')});
$('#vwDel').addEventListener('click',function(){var it=list[cur];if(!it||!it.local)return;
  if(!confirm('Remove this picture from this browser?'))return;
  loc=loc.filter(function(p){return p.id!==it.id});saveLocal(loc);vw.close();render();say('Picture removed')});

render();
document.addEventListener('sitephoto',render);
if(SITE.ready)SITE.ready.then(render);
})();
