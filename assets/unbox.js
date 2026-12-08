/* The 3D unboxing on the home page. Scroll drives everything:
   the box lid hinges open (the box model's own animation), then one shoe of the pair is lifted out and presented.
   Models: assets/shoe-config.js points at models/nike-shoe-box.glb and models/nike-air-zoom-alphafly-next.glb.
   Units are metres, so lighting and shadows behave like a real product shot. */
(function(){
'use strict';
var sec=document.getElementById('unbox');if(!sec)return;
var reduce=!!(window.SITE||{}).reduce;
var cvs=document.getElementById('ubCanvas'),stageEl=document.getElementById('ubStage'),pin=sec.querySelector('.ub-pin'),loadEl=document.getElementById('ubLoad');
var cfg={box:'models/nike-shoe-box.glb',shoe:'models/nike-air-zoom-alphafly-next.glb',boxScale:.86,restLift:0,flipToe:false,pull:'front',handSway:1},cu=window.AB_SHOE||{};
for(var k0 in cu)cfg[k0]=cu[k0];
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function sstep(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
function ease(t){t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}   /* cubic in-out: how a hand speeds up and slows down */
function lerp(a,b,t){return a+(b-a)*t}
function C(h){return new THREE.Color(h).convertSRGBToLinear()}
function fail(msg){sec.classList.add('no3d');var p=sec.querySelector('.ub-fallback p');if(p&&msg)p.textContent=msg}

if(!window.THREE||!THREE.GLTFLoader){fail();return}
if(location.protocol==='file:'){fail('The 3D models cannot load from a double-clicked file. Open this site through XAMPP: http://localhost/ (see README).');return}
var renderer;try{renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true})}catch(e){fail();return}
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.02,30),maxAniso=renderer.capabilities.getMaxAnisotropy();

/* ---------- studio lighting: soft reflections + one shadow-casting key light ---------- */
(function(){
  var es=new THREE.Scene(),c=document.createElement('canvas');c.width=16;c.height=256;var g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#cfd6e3');gr.addColorStop(.5,'#3c414b');gr.addColorStop(1,'#1a1410');g.fillStyle=gr;g.fillRect(0,0,16,256);
  var tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide})));
  function panel(w,h,x,y,z,s,col){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col||0xffffff,side:THREE.DoubleSide}));m.material.color.multiplyScalar(s);m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)}
  panel(8,5,-7,8,6,4);panel(9,3,8,4,-5,3,0xffe3d2);panel(6,6,0,12,0,3.5);panel(6,2,0,2.5,11,2);
  var pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.03).texture;pm.dispose();
  var key=new THREE.DirectionalLight(0xffffff,1.8);key.position.set(.7,1.5,.9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  var sc=key.shadow.camera;sc.left=-.6;sc.right=.6;sc.top=.6;sc.bottom=-.6;sc.near=.3;sc.far=4;key.shadow.bias=-.0003;key.shadow.normalBias=.004;scene.add(key);
  var rim=new THREE.DirectionalLight(C(0xcfe0ff),.9);rim.position.set(-1,.6,-.9);scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe6f2,0x1a1410,.35));
})();

/* a dark surface that fades out, so the shadows have something to fall on */
(function(){
  var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),r=g.createRadialGradient(128,128,8,128,128,128);
  r.addColorStop(0,'#fff');r.addColorStop(.5,'#b4b4b4');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,256,256);
  var m=new THREE.Mesh(new THREE.CircleGeometry(1.4,72),new THREE.MeshStandardMaterial({color:C(0x15171b),roughness:.8,metalness:0,transparent:true,alphaMap:new THREE.CanvasTexture(c),envMapIntensity:.25}));
  m.rotation.x=-Math.PI/2;m.receiveShadow=true;scene.add(m)})();

/* ---------- loading the two models ---------- */
var loader=new THREE.GLTFLoader(),boxG=null,shoeG=null,progress=[0,0];
function setPct(){var p=Math.round((progress[0]+progress[1])/2*100);if(loadEl)loadEl.textContent='Loading 3D models '+p+'%'}
function load(url,i){return new Promise(function(res,rej){loader.load(url,res,function(e){if(e.lengthComputable){progress[i]=e.loaded/e.total;setPct()}},rej)})}
Promise.all([load(cfg.box,0),load(cfg.shoe,1)]).then(function(r){boxG=r[0];shoeG=r[1];build()},function(){fail('The 3D models could not be loaded. Check that the files are in the models folder and that the site is opened through XAMPP.')});

/* ---------- scene objects (filled in by build) ---------- */
var boxUnit=new THREE.Group(),mixer=null,lidAction=null,lidDur=1,shoes=[],pullShoe=null,rest=null,rimY=.15,info={};
scene.add(boxUnit);

function prepMaterials(root,env){
  root.traverse(function(o){if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
      ['map','normalMap','metalnessMap','roughnessMap','aoMap','emissiveMap','alphaMap'].forEach(function(k){if(m[k])m[k].anisotropy=Math.min(8,maxAniso)});
      if('envMapIntensity' in m)m.envMapIntensity=env;
      if(m.transparent){m.depthWrite=false}})})}

function meshWorldPoints(obj,fn){obj.updateWorldMatrix(true,true);var v=new THREE.Vector3();
  obj.traverse(function(o){if(!o.isMesh)return;var a=o.geometry.attributes.position;for(var i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);fn(v)}})}

/* turn a shoe so its length runs along X with the toe pointing to +X and its sole on y = 0 */
function standUp(S){
  var holder=new THREE.Group();scene.add(holder);holder.attach(S);
  var bb=new THREE.Box3().setFromObject(holder),sz=new THREE.Vector3();bb.getSize(sz);
  var lenAxis=sz.x>=sz.z?'x':'z',lo=bb.min[lenAxis],hi=bb.max[lenAxis],seg=(hi-lo)*.14,loTop=-1e9,hiTop=-1e9;
  meshWorldPoints(holder,function(v){var q=v[lenAxis];if(q<lo+seg)loTop=Math.max(loTop,v.y);else if(q>hi-seg)hiTop=Math.max(hiTop,v.y)});
  var toeAtHi=hiTop<loTop;                      /* the toe end is the lower end; the heel collar is taller */
  if(cfg.flipToe)toeAtHi=!toeAtHi;
  var d=new THREE.Vector2(0,0);d[lenAxis==='x'?'x':'y']=toeAtHi?1:-1;   /* (x,z) direction of the toe */
  var yaw=Math.atan2(d.y,d.x);
  holder.rotation.y=yaw;holder.updateMatrixWorld(true);
  var b2=new THREE.Box3().setFromObject(holder),c=new THREE.Vector3();b2.getCenter(c);
  var unit=new THREE.Group();scene.add(unit);unit.attach(holder);holder.position.set(holder.position.x-c.x,holder.position.y-b2.min.y,holder.position.z-c.z);
  unit.updateMatrixWorld(true);var b3=new THREE.Box3().setFromObject(unit);b3.getSize(sz);
  return {unit:unit,size:sz.clone(),toeAtHi:toeAtHi}}

function build(){
  /* the box: lid is the animated part */
  var boxRoot=boxG.scene;boxUnit.add(boxRoot);prepMaterials(boxRoot,.8);
  if(boxG.animations&&boxG.animations.length){mixer=new THREE.AnimationMixer(boxRoot);lidAction=mixer.clipAction(boxG.animations[0]);lidAction.play();lidAction.paused=true;lidDur=boxG.animations[0].duration;setLid(0)}
  boxUnit.updateMatrixWorld(true);
  var bb=new THREE.Box3().setFromObject(boxRoot),c=new THREE.Vector3(),sz=new THREE.Vector3();bb.getCenter(c);bb.getSize(sz);
  boxRoot.position.set(-c.x,-bb.min.y,-c.z);boxUnit.scale.setScalar(cfg.boxScale);boxUnit.updateMatrixWorld(true);
  info.boxSize=sz.clone().multiplyScalar(cfg.boxScale);rimY=sz.y*cfg.boxScale;
  /* the pair of shoes */
  var roots=[],ss=shoeG.scene;
  var group=ss.getObjectByName('GLTF_SceneRootNode');
  if(group)group.children.forEach(function(ch){roots.push(ch)});
  if(roots.length<2){roots=[];ss.traverse(function(o){if(o.isMesh)roots.push(o)})}
  prepMaterials(ss,1);
  roots.slice(0,2).forEach(function(r){shoes.push(standUp(r))});
  shoes.forEach(function(s){boxUnit.parent.add(s.unit)});
  /* lay them side by side in the box (the one nearer the camera comes out) */
  var w=shoes[0].size.z,gap=.006,floor=.006*cfg.boxScale+cfg.restLift;
  shoes.sort(function(a,b){return 0});
  shoes[0].unit.position.set(0,floor,-(w/2+gap));shoes[1].unit.position.set(0,floor,w/2+gap);
  pullShoe=cfg.pull==='back'?shoes[0]:shoes[1];
  rest={x:pullShoe.unit.position.x,y:pullShoe.unit.position.y,z:pullShoe.unit.position.z};
  info.shoeSize=shoes[0].size.clone();
  if(loadEl)loadEl.style.display='none';sec.classList.add('ready');
  if(window.__dbg)window.__dbg();
  resize();start()}

var LID_OPEN=1.02;   /* the box animation opens the lid in its first second, then holds, then closes; we only use the opening */
function setLid(sec){if(!lidAction)return;lidAction.time=clamp(sec,0,lidDur*.999);mixer.update(0)}

/* ---------- camera path (metres) ---------- */
var KF=[{p:0,pos:[.46,.4,.82],tg:[0,.06,0]},{p:.14,pos:[.4,.44,.8],tg:[0,.06,-.01]},{p:.44,pos:[.2,.62,.68],tg:[0,.05,-.02]},{p:.74,pos:[.09,.38,.78],tg:[.01,.15,.03]},{p:1,pos:[.03,.27,.68],tg:[.03,.225,.09]}];
var camPos=new THREE.Vector3(),camTg=new THREE.Vector3(),aspect=1,shiftX=0,shiftY=0,wideZoom=.13;
/* wide screens: captions sit on the left, so slide the scene right until the finished shoe clears them.
   narrow screens: captions sit at the bottom, so slide the scene up. */
function calcShift(W,H){
  shiftX=0;shiftY=0;
  if(innerWidth<=860){shiftY=-.085*(1+Math.max(0,1.15-aspect)*.8);return}
  if(aspect<1.25)return;
  var capRight=clamp(.05*innerWidth,20,76)+Math.min(430,.38*innerWidth),half=.15,tanH=Math.tan(THREE.MathUtils.degToRad(cam.fov/2));
  /* the finished shoe is about .30 m across: step the camera back until it fits in the room right of the captions (4:3 screens need more than wide ones) */
  var room=Math.max(200,W-(capRight+28)-70);
  wideZoom=clamp(H*.30/(room*2*tanH)/.6-1,.13,1);
  var dist=.6*(1+wideZoom),vis=2*dist*tanH,ppu=H/vis;
  var shiftPx=capRight+28+half*ppu-W/2;shiftX=shiftPx>0?-shiftPx/ppu:0}
function camAt(p){
  var i=0;while(i<KF.length-2&&p>KF[i+1].p)i++;
  var a=KF[i],b=KF[i+1],t=sstep(a.p,b.p,p);
  camPos.set(lerp(a.pos[0],b.pos[0],t),lerp(a.pos[1],b.pos[1],t),lerp(a.pos[2],b.pos[2],t));
  camTg.set(lerp(a.tg[0],b.tg[0],t),lerp(a.tg[1],b.tg[1],t),lerp(a.tg[2],b.tg[2],t));
  var kk=1+Math.max(0,1.15-aspect)*.8;if(aspect>=1.25)kk*=1+wideZoom*sstep(.6,1,p);   /* wide screens: step back a little so the whole shoe fits */
  camPos.sub(camTg).multiplyScalar(kk).add(camTg);
  var sy=shiftY*(1-sstep(.4,.9,p));   /* keep the box clear of the captions at first, then let the shoe take the frame */
  if(aspect>=1.25)sy+=.07*sstep(.55,1,p);   /* wide screens: aim at the middle of the lifted shoe */
  camPos.x+=shiftX;camTg.x+=shiftX;camPos.y+=sy;camTg.y+=sy}

/* ---------- captions + readout ---------- */
var steps=[].slice.call(sec.querySelectorAll('.ub-step')),pctEl=document.getElementById('ubPct'),hud=sec.querySelector('.ub-hud');
function stepsUpdate(p){steps.forEach(function(s){var on=p>=+s.dataset.a&&p<+s.dataset.b;if(on!==s.classList.contains('on'))s.classList.toggle('on',on)});
  if(hud){hud.style.setProperty('--p',Math.round(p*100)+'%');hud.style.opacity=(1-.9*sstep(.9,.98,p)).toFixed(2)}   /* the readout steps aside once the shoe is revealed */
if(pctEl)pctEl.textContent=Math.round(p*100)+'%';
  sec.classList.toggle('revealed',p>.85)}

/* ---------- interaction: gentle parallax + drag to turn the shoe ---------- */
var mx=0,my=0,userYaw=0,dragging=false,lastX=0;
pin.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){var r=pin.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*2;my=((e.clientY-r.top)/r.height-.5)*2}});
cvs.addEventListener('pointerdown',function(e){if(P<.88)return;dragging=true;lastX=e.clientX;cvs.setPointerCapture(e.pointerId);cvs.classList.add('drag')});
cvs.addEventListener('pointermove',function(e){if(dragging){userYaw+=(e.clientX-lastX)*.011;lastX=e.clientX}});
function endDrag(){dragging=false;cvs.classList.remove('drag')}
cvs.addEventListener('pointerup',endDrag);cvs.addEventListener('pointercancel',endDrag);

/* ---------- size + visibility ---------- */
function resize(){var w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);aspect=w/h;cam.aspect=aspect;cam.fov=aspect<.9?36:30;cam.updateProjectionMatrix();calcShift(w,h)}
resize();if(window.ResizeObserver)new ResizeObserver(resize).observe(stageEl);else addEventListener('resize',resize);
var visible=true,running=false;
if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)start()},{rootMargin:'200px 0px'}).observe(sec);

/* ---------- the animation, driven by scroll ---------- */
var P=0,lastT=0,swayT=0;
function noise(t,s){return Math.sin(t*s)*.6+Math.sin(t*s*2.31+1.7)*.4}
function frame(now){
  if(!visible||!shoes.length){running=false;return}
  requestAnimationFrame(frame);
  if(window.__ubOverride){window.__ubOverride(now);renderer.render(scene,cam);return}
  var dt=Math.min(.05,(now-lastT)/1000||.016);lastT=now;
  var r=sec.getBoundingClientRect(),span=Math.max(1,r.height-innerHeight),target=clamp(-r.top/span,0,1);
  P+=(target-P)*(reduce?1:Math.min(1,dt*7));
  var p=P;
  /* 1) the lid hinges open (the model's own animation) */
  setLid(clamp((p-.10)/.34,0,1)*LID_OPEN);
  /* 2) one shoe is lifted straight up out of the box, then brought forward and turned to show its side */
  var t=clamp((p-.46)/.46,0,1),up=ease(t/.58),out=ease((t-.34)/.66),u=pullShoe.unit;
  var liftH=rimY-rest.y+.11;
  var amp=reduce?0:cfg.handSway*(.0035*(up*(1-up)*4+out*(1-out)*4)+.0012*sstep(.85,1,p));   /* a hand is never perfectly steady */
  swayT+=dt;
  u.position.set(rest.x+out*.03+amp*noise(swayT,2.1),rest.y+up*liftH+amp*noise(swayT,1.7),rest.z+out*.13+amp*noise(swayT,2.6));
  var extra=userYaw*sstep(.9,1,p);
  u.rotation.set(amp*2.2*noise(swayT,1.9)+up*.05-out*.05,-out*.62+extra,out*.2+up*.04+amp*2.2*noise(swayT,2.4));
  /* camera */
  camAt(p);camPos.x+=mx*.012;camPos.y+=-my*.008;cam.position.copy(camPos);cam.lookAt(camTg);
  stepsUpdate(p);
  renderer.render(scene,cam)}
function start(){if(running||!shoes.length)return;running=true;lastT=performance.now();requestAnimationFrame(frame)}
if(/[?&]debug3d/.test(location.search))window.__ub={cam:cam,scene:scene,boxUnit:boxUnit,shoes:shoes,mixer:mixer,get lid(){return lidAction},THREE:THREE,setLid:setLid,info:info,get pull(){return pullShoe}};
})();
