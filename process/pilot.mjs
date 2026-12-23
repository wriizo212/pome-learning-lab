import {FlightCheck} from './flight-check.mjs?v=shift35';
import * as T from './three.module.min.js';
import {Flight} from './flight.mjs?v=lab57';
import {flightAir} from './flight-air.mjs?v=lab57';
import {gestures} from './visitor-hands.mjs?v=lab60';

const controls=new Set(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','Space','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
const poses={idle:'Show hand|Tunjuk tangan',thrust:'Forward|Maju',reverse:'Reverse|Undur',turn:'Aim|Halakan',boost:'Boost|Pecut',brake:'Brake|Brek',view:'Switch view|Tukar pandangan',lock:'Align|Jajar'};
const notes={
 'Requesting camera…':'Requesting camera…|Meminta kebenaran kamera…','Loading hand tracking…':'Loading hand tracking…|Memuatkan penjejak tangan…',
 'Camera disconnected':'Camera disconnected • Try again|Kamera terputus • Cuba lagi',
 'Camera permission was declined. You can use the movement controls.':'Camera permission was declined. Keyboard and touch still work.|Kebenaran kamera ditolak. Papan kekunci dan sentuhan masih berfungsi.',
 'Camera unavailable. Check the device and try again.':'Camera unavailable. Check the device and try again.|Kamera tidak dapat digunakan. Semak peranti dan cuba lagi.',
 'Tracking interrupted. Restart camera to retry.':'Tracking interrupted. Start the camera again.|Penjejakan terganggu. Mulakan kamera semula.',
 'Tracking unavailable. Try another browser or use the movement controls.':'Tracking unavailable. Try another browser, or use keys and touch.|Penjejakan tidak tersedia. Cuba pelayar lain, atau guna kekunci dan sentuhan.'
};
// Remember the words we wrote: the page may show them in Malay.
const set=(el,text)=>{if(el.said!==text)el.textContent=el.said=text};
const clip=T.MathUtils.clamp;

export function pilotConsole({scene,camera,panel,sound,tr,command}){
 const craft=new Flight(),view=panel.querySelector('.voy-view'),box=document.createElement('div');
 box.className='pilot';box.hidden=true;
 // Single, pre-rasterised transparent sights avoid compositing several new
 // gradient, dashed-border and shadow layers during the first flight frame.
 box.innerHTML='<div class="pilot-sight" aria-hidden="true"></div><div class="pilot-marker"><b></b></div>'+
  '<div class="pilot-strip"><div class="pilot-speed"></div><div class="pilot-height"></div><div class="pilot-yaw"></div><div class="pilot-fps"></div></div>'+
  '<div class="pilot-target"></div><button type="button" class="pilot-recover" hidden></button><div class="pilot-controls"><button class="pilot-cam"></button><button class="pilot-monitor" hidden aria-pressed="false">◉</button><button class="pilot-help">?</button></div>'+
  '<div class="pilot-preview"><div class="pilot-feed"><video muted playsinline hidden></video><canvas width="160" height="120" class="pilot-tile" aria-hidden="true"></canvas><div class="pilot-zone" aria-hidden="true"></div><i hidden></i></div><span role="status"></span><div class="pilot-check" hidden><output></output><button type="button"></button></div></div>'+
  '<div class="pilot-pad"><div class="pilot-stick"><b></b></div><div class="pilot-lift"><button data-key="KeyE">↑</button><button data-key="KeyQ">↓</button><button data-key="ShiftLeft">»</button><button data-key="Space">■</button></div></div>'+
  '<canvas class="pilot-radar" width="288" height="288" aria-hidden="true"></canvas><div class="pilot-manual" hidden></div>';
 view.append(box);
 const get=name=>box.querySelector('.pilot-'+name);
 function reticle(guide){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.strokeStyle=guide?'#deffa4':'#efffff';g.fillStyle='#fff';
  g.lineWidth=guide?7:3;g.shadowColor='#002833';g.shadowBlur=6;
  if(guide){g.setLineDash([20,12]);g.strokeRect(5,5,118,118)}
  else{
   g.beginPath();g.arc(64,64,35,0,Math.PI*2);g.stroke();
   g.fillRect(9,62,27,4);g.fillRect(92,62,27,4);
   g.beginPath();g.arc(64,64,4,0,Math.PI*2);g.fill()
  }
  return 'url('+c.toDataURL()+')'
 }
 get('sight').style.backgroundImage=reticle(false);
 get('zone').style.backgroundImage=reticle(true);
 const cam=get('cam'),vid=box.querySelector('video'),dot=get('preview').querySelector('i'),status=get('preview').querySelector('span'),manual=get('manual');
 const stick=get('stick'),nub=stick.firstChild,marker=get('marker'),target=get('target');
 const proxy=document.createElement('button'),message=document.createElement('span');
 const recover=get('recover');
 recover.onclick=()=>{craft.recover();sound.fx.pickup();recover.hidden=true};
 const air=flightAir(scene);
 let running=false,paused=false,lastUI=0,pointer=null,originalTip='',prompt=null;
 let started=0,frames=0,results=0,rate=0,preview=false;
 let previousFrame=0,lastMiss=-Infinity,limitUntil=0;
 const monitor=get('monitor'),tile=get('tile').getContext('2d',{alpha:false,willReadFrequently:true});
 const check=new FlightCheck(),test=get('check'),testBtn=test.querySelector('button'),report=test.querySelector('output');
 testBtn.onclick=()=>{
  if(check.state==='waiting'||check.state==='running')check.cancel();else check.arm();
  refresh()
 };
 const feed={
  active:()=>preview&&running&&!paused,
  busy:()=>performance.now()<limitUntil,
  draw(image){
   if(image)tile.putImageData(image,0,0);
   else if(vid.readyState>=2){
    tile.setTransform(-1,0,0,1,160,0);tile.drawImage(vid,0,0,160,120);tile.resetTransform()
   }
  }
 };
 const blank=()=>{tile.fillStyle='#041c24';tile.fillRect(0,0,160,120)};
 blank();
 monitor.onclick=()=>{preview=!preview;if(!preview){check.cancel();blank()}refresh()};
 const stop=gestures(proxy,vid,message,()=>{},(points,now,taken)=>{
  if(!vid.srcObject){check.cancel();blank()}
  if(!running||paused||!manual.hidden)return;
  if(vid.srcObject)results++;
  const fire=craft.hand.sample(points,now,taken);
  check.sample(craft.hand,now);
  if(fire==='view')command('view');if(fire==='lock')craft.align();
  dot.hidden=!points;
  if(points){
   const centre=k=>(points[0][k]+points[5][k]+points[9][k]+points[17][k])/4;
   if(preview){dot.style.left=(1-centre('x'))*100+'%';dot.style.top=centre('y')*100+'%'}
  }
 },feed);
 function refresh(){
  const on=proxy.getAttribute('aria-pressed')==='true',busy=proxy.dataset.state==='busy';
  if(cam.getAttribute('aria-pressed')!==String(on))cam.setAttribute('aria-pressed',String(on));
  set(cam,tr(on?'■ Camera|■ Kamera':busy?'Cancel|Batal':'Hands|Tangan'));
  const text=on?tr(poses[craft.hand.pose])+(craft.hand.progress?' '+Math.round(craft.hand.progress*100)+'%':'')+(rate?' · '+rate+' Hz':''):message.textContent;
  set(status,text==='Camera off'?'':tr(notes[text]||text));
  const caption=tr(preview?'Hide preview|Tutup pratonton':'Show preview|Buka pratonton');
  if(monitor.title!==caption){monitor.title=caption;monitor.setAttribute('aria-label',caption)}
  if(monitor.hidden===on)monitor.hidden=!on;
  if(monitor.getAttribute('aria-pressed')!==String(preview))monitor.setAttribute('aria-pressed',String(preview));
  // The video track can feed the worker without adding another compositor layer.
  // Keep permission and connection errors visible even with the preview off.
  const hidden=on?!preview:busy||!status.textContent;
  if(get('preview').hidden!==hidden)get('preview').hidden=hidden;
  dot.hidden=vid.hidden||craft.hand.pose==='idle';
  const testing=on&&preview&&craft.free;
  if(test.hidden===testing)test.hidden=!testing;
  if(testing){
   set(report,check.label(performance.now(),tr));
   set(testBtn,tr(check.state==='waiting'||check.state==='running'?'Cancel test|Batal ujian':check.state==='complete'?'Test again|Uji lagi':'Test gestures|Uji gesture'))
  }
  const tip=panel.querySelector('.voy-caption strong');
  if(tip!==prompt){prompt=tip;originalTip=tip?.textContent}
  if(tip&&running)set(tip,on?tr('Open palm to fly • Fist to brake • 1 aim • 2 view • 3 boost • 4 reverse • Pinch to align|Buka tapak tangan untuk maju • Genggam untuk brek • 1 halakan • 2 pandangan • 3 pecut • 4 undur • Cubit untuk jajar'):originalTip)
 }
 cam.onclick=()=>{if(!paused){rate=results=0;proxy.click();refresh()}};
 function release(){
  craft.clear();pointer=null;nub.style.transform='';
  for(const b of box.querySelectorAll('[data-key]'))b.classList.remove('held')
 }
 function help(toggle){
  manual.hidden=!toggle;release();
  if(toggle){
   manual.innerHTML='<b>'+tr('Pilot controls|Kawalan juruterbang')+'</b><p>'+
    tr('W/S forward and reverse · A/D strafe · E/Q climb and dive · Shift boost · Space brake · V change view · F face gate · R recover.|W/S maju dan undur · A/D gerak sisi · E/Q naik dan turun · Shift pecut · Space brek · V tukar pandangan · F hadap gelang · R pulih.')+'</p><p>'+
    tr('Drag or use arrows to steer. Touch the left stick to fly. ↑ ↓ altitude, » boost, ■ brake.|Seret atau guna anak panah untuk membelok. Kayu bedik kiri untuk terbang. ↑ ↓ ketinggian, » pecut, ■ brek.')+'</p><p>'+
    tr('Hands • Move your palm left, right, up or down to steer. Open palm flies, fist brakes, one finger aims, four reverse, three boost. Hold two fingers to change view or pinch to align. Camera frames stay on this device.|Tangan • Gerakkan tapak tangan ke kiri, kanan, atas atau bawah. Buka untuk maju, genggam untuk brek, satu jari untuk menghala, empat untuk undur, tiga untuk pecut. Tahan dua jari untuk tukar pandangan atau cubit untuk jajar. Video diproses pada peranti ini.')+
    '</p><p>'+tr('Select ◉ to show the camera preview. Leave it off for smoother flight.|Tekan ◉ untuk paparan kamera. Biarkan pratonton ditutup untuk penerbangan lebih lancar.')+'</p><button>'+tr('Understood|Faham')+'</button>';
   manual.querySelector('button').onclick=()=>help(false)
  }
 }
 get('help').onclick=()=>help(manual.hidden);
 function joystick(e){
  if(e.pointerId!==pointer)return;
  const r=stick.getBoundingClientRect(),m=r.width*.34,x=(e.clientX-r.left-r.width/2)/m,y=(e.clientY-r.top-r.height/2)/m;
  const n=Math.max(1,Math.hypot(x,y));craft.stick.x=x/n;craft.stick.y=-y/n;
  nub.style.transform='translate('+m*x/n+'px,'+m*y/n+'px)'
 }
 stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);joystick(e)};
 stick.onpointermove=joystick;
 stick.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;craft.stick.x=craft.stick.y=0;nub.style.transform=''}};
 for(const b of box.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);craft.keys.add(b.dataset.key);b.classList.add('held')};
  b.onlostpointercapture=()=>{craft.keys.delete(b.dataset.key);b.classList.remove('held')}
 }
 function key(e){
  if(!running)return false;
  if(!controls.has(e.code)&&!['KeyV','KeyF','KeyH','KeyR'].includes(e.code))return false;
  e.preventDefault();if(paused)return true;
  if(e.code==='KeyH'&&!e.repeat)help(manual.hidden);
  if(manual.hidden){
   if(!e.repeat&&e.code==='KeyV')command('view');
   if(!e.repeat&&e.code==='KeyF')craft.align();
   if(!e.repeat&&e.code==='KeyR'){craft.recover();sound.fx.pickup()}
   if(controls.has(e.code))craft.keys.add(e.code)
  }
  return true
 }
 window.addEventListener('keyup',e=>craft.keys.delete(e.code));
 window.addEventListener('blur',release);
 const ring=new T.Group();scene.add(ring);ring.visible=false;
 const gold=new T.MeshBasicMaterial({color:0xe5ff87,toneMapped:false});
 const halo=new T.MeshBasicMaterial({color:0x35f9ec,transparent:true,opacity:.32,depthWrite:false,toneMapped:false});
 for(const [radius,r,mat] of [[.415,.008,gold],[.418,.025,halo],[.47,.004,halo]]){
  ring.add(new T.Mesh(new T.TorusGeometry(radius,r,6,56),mat))
 }
 const tick=new T.BoxGeometry(.028,.082,.023),marks=new T.InstancedMesh(tick,gold,12),temp=new T.Object3D();
 for(let i=0;i<12;i++){
  const a=Math.PI*i/6;temp.position.set(.47*Math.sin(a),.47*Math.cos(a),0);temp.rotation.z=-a;
  temp.scale.setScalar(i%3?.55:1);temp.updateMatrix();marks.setMatrixAt(i,temp.matrix)
 }
 ring.add(marks);
 const path=new T.InstancedMesh(new T.OctahedronGeometry(.021),halo,14);
 path.frustumCulled=false;path.visible=false;scene.add(path);
 let prepared=null;
 function prepare(renderer){
  if(!renderer.compileAsync)return Promise.resolve();
  if(prepared)return prepared;
  // Include the instanced marker shader while the briefing is on screen.
  return prepared=Promise.all([renderer.compileAsync(ring,camera,scene),renderer.compileAsync(path,camera,scene),air.prepare(renderer,camera)]).catch(()=>{prepared=null})
 }
 const map=new T.Vector3();
 const screen=get('radar').getContext('2d');
 // North-up scope. Local X/Z offsets are in the same model units as the hull.
 let lastX,lastZ,lastYaw,goalX,goalZ;
 function radar(){
  if(!screen)return;
  const ctx=screen,p=craft.p;
  // Skip the scope redraw until the map or heading moves visibly.
  if(goalX===craft.goal.x&&goalZ===craft.goal.z&&Math.abs(lastX-p.x)<.014&&Math.abs(lastZ-p.z)<.014&&Math.abs(lastYaw-craft.yaw)<.003)return;
  goalX=craft.goal.x;goalZ=craft.goal.z;lastX=p.x;lastZ=p.z;lastYaw=craft.yaw;
  ctx.clearRect(0,0,288,288);ctx.save();ctx.translate(144,144);
  function disc(x,y,r,fill,stroke){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
  }
  ctx.lineWidth=2;disc(0,0,138,'rgba(4,26,35,.87)','#8cd7cd');ctx.clip();
  for(let i=0;i<36;i++){
   ctx.rotate(Math.PI/18);ctx.fillStyle=i%9?'#689392':'#dcff8b';ctx.fillRect(-1,121+(i%9?7:0),2,i%9?6:13)
  }
  for(const r of [46,92,120])disc(0,0,r,null,'#26505a');
  ctx.fillStyle='#3b666d';ctx.fillRect(-120,0,240,1);ctx.fillRect(0,-120,1,240);
  ctx.save();ctx.scale(12,12);ctx.translate(-p.x,-p.z);
  ctx.fillStyle='#43777a';ctx.fillRect(-5.7,0,2.25,1.8);ctx.fillRect(.4,-.7,2.8,2.4);
  ctx.fillRect(-1.3,-2.67,1.8,1);ctx.fillRect(2,-2.7,2.4,1.45);
  disc(-1.4,0,1.34,'#427978');disc(4.75,.7,.85,'#427978');ctx.restore();
  ctx.fillStyle='#d4fff9';ctx.font='bold 21px system-ui';ctx.fillText('N',-8,-97);
  const dx=craft.goal.x-p.x,dz=craft.goal.z-p.z,scale=Math.min(12,108/(Math.hypot(dx,dz)||1));
  ctx.strokeStyle='#d4ff89';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(dx*scale,dz*scale);ctx.stroke();
  disc(dx*scale,dz*scale,9,'#cbfc6e','#eeffc5');
  ctx.rotate(craft.yaw);
  ctx.fillStyle='#63efef29';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,110,-2.09,-1.05);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(13,13);ctx.lineTo(0,7);ctx.lineTo(-13,13);ctx.fill();ctx.restore()
 }
 // Initialise the 2D backing store and font before switching to manual flight.
 radar();
 let markerX,markerY,launching=false,boosting=false;
 function navigate(t,w,h){
  ring.position.copy(craft.goal);ring.lookAt(camera.position);ring.rotateZ(t*.27);
  ring.scale.setScalar(1+.04*Math.sin(t*3));
  path.count=0;
  for(let i=0;i<14;i++){
   const a=(i+(t*1.35)%1)/14;
   if(a*craft.distance<.74||(1-a)*craft.distance<.54)continue;
   temp.position.lerpVectors(craft.p,craft.goal,a);temp.position.y-=.17;
   temp.scale.setScalar(.6+.48*Math.sin(a*Math.PI));temp.updateMatrix();path.setMatrixAt(path.count++,temp.matrix)
  }
  path.instanceMatrix.needsUpdate=true;
  camera.updateMatrixWorld();map.copy(craft.goal).project(camera);
  const back=map.z>1||map.z< -1;
  const x=clip((back?-map.x:map.x)*50,-40,40)||0,y=clip(-map.y*50,-32,30)||0;
  const px=Math.round(x*w/100),py=Math.round(y*h/100);
  if(markerX!==px||markerY!==py){
   markerX=px;markerY=py;
   marker.style.transform='translate(-50%,-185%) translate3d('+px+'px,'+py+'px,0)'
  }
  set(marker.firstChild,(back?'↶ ':Math.abs(x)>=40?x>0?'→ ':'← ':'')+craft.distance.toFixed(1)+' m');
 }
 function start(at,points,free){
  started=performance.now();frames=results=rate=0;set(get('fps'),'– FPS');
  craft.begin(at,points,free);craft.mix=1;launching=true;boosting=false;running=true;box.hidden=false;ring.visible=path.visible=true;
  panel.classList.add('piloting');refresh()
 }
 function end(){
  if(!running)return;
  running=false;ring.visible=path.visible=false;box.hidden=true;panel.classList.remove('piloting');recover.hidden=true;box.classList.remove('knock');air.hide();help(false);stop();sound.engine(null)
 }
 function update(dt,t,first,reduce,w,h){
  const now=performance.now(),hold=paused||!manual.hidden;
  // Back off inference on repeated missed refreshes, then try full speed
  // again after a calm period. Keep flight physics and input smoothing live.
  if(hold||!vid.srcObject){previousFrame=limitUntil=0;lastMiss=-Infinity}
  else{
   if(previousFrame&&now-previousFrame>26){
    if(now-lastMiss<500)limitUntil=now+3500;
    lastMiss=now
   }
   previousFrame=now
  }
  if(hold)check.cancel();else check.frame(now);
  if(!paused)frames++;
  if(now-started>=1000){
   set(get('fps'),paused?'Ⅱ':Math.round(1000*frames/(now-started))+' FPS');
   rate=Math.round(1000*results/(now-started));frames=results=0;started=now
  }
  const event=hold?null:craft.step(dt,now);
  if(event==='gate')sound.fx.pickup();
  if(craft.boost&&!boosting)sound.fx.boost();boosting=craft.boost;
  if(craft.hit>.5)sound.fx.knock(craft.hit);
  if(event==='dock')return {dock:true};
  const mix=craft.place(camera,first,dt,reduce);
  // Taking the controls pulls the camera out of the cabin. No dashboard yet.
  if(launching&&(mix===0||craft.mix===1&&first))launching=false;
  air.update(hold?0:dt,craft,camera,mix,reduce);
  navigate(t,w,h);
  if(now-lastUI>66){
   lastUI=now;refresh();radar();sound.engine(hold?null:Math.min(1,craft.rpm*.6+craft.speed/4.3*.5),{boost:craft.boost,inside:mix,lean:craft.spinX*.2});
   set(get('speed'),craft.speed.toFixed(1)+' m/s');
   set(get('height'),'ALT '+craft.p.y.toFixed(1)+' m');
   set(get('yaw'),String((Math.round(craft.yaw*180/Math.PI)%360+360)%360).padStart(3,'0')+'°');
   const heading=tr(craft.bump?'Obstacle • climb ↑|Halangan • naik ↑':craft.edge>.35?'Edge of the site • turn back|Sempadan tapak • pusing balik':craft.boost?'BOOST|PECUT':craft.free?'FREE FLIGHT|TERBANG BEBAS':'GATE '+(craft.gate+1)+' / '+craft.points.length+'|GELANG '+(craft.gate+1)+' / '+craft.points.length);
   set(target,!monitor.hidden&&!preview&&!craft.bump?heading+' · '+status.textContent:heading);
   box.classList.toggle('boost',craft.boost);box.classList.toggle('knock',craft.bump>.12);
   const offer=craft.stuck>1.2;if(recover.hidden===offer){recover.hidden=!offer;set(recover,tr('↺ Recover (R)|↺ Pulihkan (R)'))}
  }
  return {mix,helm:launching?0:mix}
 }
 return {craft,prepare,start,end,update,key,get running(){return running},get steering(){return running&&!paused&&manual.hidden},get tracking(){return running&&!!vid.srcObject},stats:stop.stats,pause(value){paused=value;if(value){release();stop();sound.engine(null)}box.inert=value}}
}
