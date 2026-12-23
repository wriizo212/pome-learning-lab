import {receptionStation} from './handover.mjs?v=lab59';
import {rotorStation} from './rotor.mjs?v=lab44';
import {strideAngle,fitStride} from './gait.mjs?v=lab52';
import {opticalBench} from './optical-bench.mjs?v=lab51';
import {lines} from './lab-lines.mjs?v=lab42';
import {pick} from './words.mjs?v=lab55';
import * as T from './three.module.min.js';
import {labModel} from './lab-model.mjs?v=lab58';
import {stations,names,X,Y,Z,doorwayActive,inside,stationAt,fixture,wall} from './lab-plan.mjs?v=lab42';

const ease=x=>T.MathUtils.smoothstep(x,0,1);
export function laboratory({view,canvas,scene,world,visitor,shift,play,camera,adventure,light}){
 const {root,room,doors,spinner,probes,screens,water,rotor,reception}=labModel(scene,light);
 const operator=world.createAnalyst();room.add(operator.g);
 operator.g.traverse(o=>o.layers.enable(2));
 scene.children.forEach(o=>{if(o.isLight)o.layers.enable(2)});
 const frame=canvas.closest('.reactor-frame'),btn=document.createElement('button');
 btn.className='lab-visit';btn.textContent='Visit 3D lab';btn.title='Start at the water quality laboratory (L)';
 view.querySelector('.play-bar').querySelector('.play-go').after(btn);
 const hud=document.createElement('div');hud.className='lab-hud';hud.hidden=true;
 hud.innerHTML='<button class="lab-hint"></button><button class="lab-leave">Return to plant</button>';
 const [action,leave]=hud.children;frame.append(hud);
 const ask=document.createElement('button'),chat=document.createElement('section');
 ask.textContent='Ask Nadia';ask.className='lab-ask';ask.hidden=true;leave.before(ask);
 chat.className='lab-chat';chat.hidden=true;
 chat.innerHTML='<button class="lab-close" aria-label="End conversation">×</button><b>Nadia · Lab analyst</b><p aria-live="polite"></p><div></div>';
 frame.append(chat);
 const scope=opticalBench(frame,canvas,visitor,play.sound);
 const optical=document.createElement('button');
 optical.className='scope-go';optical.hidden=true;optical.textContent='M · Microscope';ask.before(optical);
 function examine(){
  if(visitor.busy()||!insideLast||shift.open||adventure.active)return;
  finishTalk();scope.open()
 }
 optical.onclick=examine;
 let rinseTime=4;
 const byLight=p=>p.x<X-1.38&&Math.abs(p.z-Z-2.46)<.42;
 const byColumn=p=>p.x>X+1.45&&Math.abs(p.z-Z-1.48)<.55;
 const bySink=p=>p.x>X+1.45&&Math.abs(p.z-Z-2.55)<.51;
 const byScope=p=>p.x>X+1.45&&p.z>Z+3.12&&p.z<Z+3.97;
 let talking=false,analystTime=0,heading=Math.PI/2;
 const transcript=chat.querySelector('p'),choices=chat.querySelector('div');
 function finishTalk(){
  if(!talking)return;
  visitor.focusOn(null);talking=false;chat.hidden=true;play.sound.hush();operator.talk(false);operator.voiceLevel=0
 }
 function say(i){
  if(!talking)return;
  if(!play.sound.enabled)play.setSound(true);
  play.sound.hush();operator.talk(false);
  transcript.textContent=lines[i][1];
  const url=new URL('./cast/nadia-'+i+'.mp3',import.meta.url);
  play.sound.narrate(url,on=>operator.talk(talking&&on),()=>operator.talk(false));
  for(const [j,choice] of [...choices.children].entries())choice.setAttribute('aria-pressed',String(i===j))
 }
 for(const [i,[q]] of lines.entries()){
  const choice=document.createElement('button');choice.textContent=q;choice.onclick=()=>say(i);choices.append(choice)
 }
 function converse(){
  if(visitor.busy()||!inside(position().x,position().z))return;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  if(talking){finishTalk();canvas.focus({preventScroll:true});return}
  visitor.focusOn(operator.g.getWorldPosition(new T.Vector3()));
  talking=true;chat.hidden=false;say(0)
 }
 ask.onclick=converse;
 chat.querySelector('button').onclick=()=>{finishTalk();canvas.focus({preventScroll:true})};
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const machine=rotorStation({frame,canvas,sound:play.sound,rotor,spinner,operator,visitor,quiet});
 const intake=receptionStation({frame,canvas,operator,visitor,shift,play,reception,quiet});
 const intakeBtn=document.createElement('button');intakeBtn.hidden=true;intakeBtn.textContent='H · Handover';
 intakeBtn.className='lab-intake';ask.before(intakeBtn);
 const atDesk=p=>p.x<X-1.38&&Math.abs(p.z-Z-3.42)<.52;
 const columnBtn=document.createElement('button');columnBtn.hidden=true;columnBtn.textContent='J · Settling';
 columnBtn.className='lab-column';ask.before(columnBtn);
 columnBtn.onclick=()=>verify(true);
 const lightBtn=document.createElement('button');lightBtn.hidden=true;lightBtn.textContent='K · Light';
 lightBtn.className='lab-light';ask.before(lightBtn);lightBtn.onclick=()=>verify('light');
 // One button opens the book, which leads to stations 11 to 14. U, I, O and P go straight there.
 const bookBtn=document.createElement('button'),bookText=()=>bookBtn.textContent=pick('B · Evidence book|B · Buku bukti');
 bookBtn.hidden=true;bookBtn.className='lab-book';bookBtn.dataset.noi18n='';bookText();addEventListener('pome-lang',bookText);
 ask.before(bookBtn);bookBtn.onclick=()=>verify('book');
 const benches={KeyB:'book',KeyU:'tune',KeyI:'check',KeyO:'flow',KeyP:'viva'};
 function verify(column=false){
  if(!insideLast||visitor.busy()||scope.active||machine.active||intake.active||shift.open||adventure.active)return;
  finishTalk();intake.open(clock,typeof column==='string'?column:column===true)
 }
 intakeBtn.onclick=verify;
 const spinBtn=document.createElement('button');spinBtn.className='lab-spin';spinBtn.hidden=true;
 spinBtn.textContent='C · Rotor';ask.before(spinBtn);
 const byRotor=p=>p.x<X-1.38&&Math.abs(p.z-Z-1.48)<.63;
 function balance(){
  if(!insideLast||visitor.busy()||scope.active||machine.active||shift.open||adventure.active)return;
  finishTalk();machine.open()
 }
 spinBtn.onclick=balance;
 // Heard only in the room: the ventilation and the centrifuge on bench 06.
 play.sound.ambient('roar',{x:X,z:Z+3},{gain:.05,radius:30,indoor:true});
 const whirr=play.sound.ambient('hum',{x:X-3.1,z:Z+1.48},{gain:.05,freq:92,radius:6.5,indoor:true});whirr.on=false;
 let moving=0;
 let anchor=null,opening=0,insideLast=false,current=null,notice='',until=0,clock=0,isolated=false;
 let activated=false,nearby=false;
 const position=()=>visitor.position;
 const nearLab=()=>visitor.isWalking()&&Math.abs(position().x-X)<3.74&&position().z>Z-1.79&&position().z<Z+5.98;
 const atBench=()=>stationAt(position().x,position().z);
 function tell(text,dur=2.8){notice=text;until=clock+dur}
 function resetGaze(){
  if(isolated){camera.layers.set(0);isolated=false}
 }
 function release(){
  scope.close();machine.close();intake.close();
  if(anchor&&anchor.actor===visitor.player){
   const {actor,pos,angle,path}=anchor;
   actor.g.position.copy(pos);actor.g.rotation.y=angle;actor.heading=angle;
   actor.route=path
  }
  finishTalk();anchor=null;current=null;notice='';resetGaze()
 }
 visitor.on('role-change',release);
 visitor.on('mode',mode=>{
  current=null;
  if(mode==='orbit'){release();screens.forEach(f=>f('READY'))}
  else visitor.player.g.traverse(o=>o.layers.enable(2))
 });
 function visit(){
  if(adventure.active||visitor.busy()||view.hidden||shift.open)return;
  if(!visitor.isWalking())visitor.setMode('third');
  const actor=visitor.player;
  if(!nearLab()&&!anchor)anchor={actor,pos:position().clone(),angle:visitor.heading,path:actor.route?.slice()||[]};
  if(!nearLab())visitor.relocate(X,Z-1.48,Math.PI);
  frame.scrollIntoView({block:'center'});canvas.focus({preventScroll:true});
  view.querySelector('.tips3d button')?.click();
  tell('Walk through the automatic doors  ·  W / ↑',2.3)
 }
 function returnToPlant(){
  if(visitor.busy()||!visitor.isWalking())return;
  finishTalk();
  if(anchor){
   const {pos,angle}=anchor;release();visitor.relocate(pos.x,pos.z,angle)
  }else if(nearLab()){
   // Preserve a continuous return path for a worker who walked in manually.
   const route=visitor.player.route;
   if(route)route.push({x:X,z:Z+1.1},{x:X,z:Z-.75});
   visitor.relocate(X,4.99,0)
  }
  canvas.focus({preventScroll:true})
 }
 function read(i){
  if(visitor.busy()||current)return;finishTalk();
  const withSample=shift.sample;
  const duration=i===2?3.35:2.65;
  const sampleId=shift.stage;
  const {x,z}=position(),destX=X+stations[i],destZ=Z+4.951;
  const time=.36+Math.hypot(x-destX,z-destZ)*1.08;
  const station={x,z,destX,destZ,time,target:new T.Vector3(destX-.115,Y+.73,Z+5.169)};
  const reading=current={i,t:-time,duration,actor:visitor.player};
  visitor.faceTowards(X+stations[i],Z+5.42);
  screens[i]('SCAN');
  play.sound.fx.click();
  visitor.act('assay',duration,()=>{
   if(current!==reading)return;
   current=null;
   const value=withSample&&sampleId===shift.stage?shift.measure(i):null;
   const result=value??[3.4,7.1,210][i],text=String(result)+(i===1?'':' mg/L');
   screens[i](String(result));
   play.sound.fx.beep();
   tell((value==null?'Practice · ':'Recorded · ')+names[i]+' '+text+(shift.stage==='detect'?' · T for case file':''),4);
  },station);
  canvas.focus({preventScroll:true})
 }
 function interact(){
  if(!nearLab()||adventure.active||shift.open)return false;
  if(visitor.busy()||scope.active||machine.active||intake.active)return true;
  const p=position(),i=atBench();
  if(i>=0)read(i);
  else if(byLight(p))verify('light');
  else if(atDesk(p))verify();
  else if(byRotor(p))balance();
  else if(byScope(p))examine();
  else if(byColumn(p))verify(true);
  else if(bySink(p)){
   finishTalk();
   if(rinseTime<3.18){rinseTime=3.18;play.sound.fx.click()}
   else{
    rinseTime=0;play.sound.fx.splash();
    visitor.faceTowards(X+3.174,Z+2.55)
   }
   canvas.focus({preventScroll:true})
  }
  else if(p.x<X-1.42&&p.z>Z+.83&&p.z<Z+4.12)converse();
  else if(p.z<Z+.39){visitor.look(visitor.viewHeading-Math.PI,0);canvas.focus({preventScroll:true});tell('Move forward to the three numbered benches')}
  else shift.desk();
  return true
 }
 action.onclick=interact;leave.onclick=returnToPlant;btn.onclick=visit;
 canvas.addEventListener('keydown',e=>{
  if(shift.open||adventure.active||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(talking&&['Escape','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','Space'].includes(e.code))finishTalk();
  if(benches[e.code]&&insideLast){e.preventDefault();e.stopImmediatePropagation();verify(benches[e.code]);return}
  if(e.code==='KeyK'&&insideLast){e.preventDefault();e.stopImmediatePropagation();verify('light');return}
  if(e.code==='KeyJ'&&insideLast){e.preventDefault();e.stopImmediatePropagation();verify(true);return}
  if(e.code==='KeyH'&&insideLast){e.preventDefault();e.stopImmediatePropagation();verify();return}
  if(e.code==='KeyC'&&insideLast){e.preventDefault();e.stopImmediatePropagation();balance();return}
  if(e.code==='KeyM'&&insideLast){e.preventDefault();e.stopImmediatePropagation();examine();return}
  if(e.code==='KeyN'&&insideLast){e.preventDefault();converse();return}
  if(e.code==='KeyT')finishTalk();
  if(e.code==='KeyL'){e.preventDefault();if(nearLab())returnToPlant();else visit()}
  if((e.code==='KeyG'||e.code==='KeyE')&&interact()){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 visitor.setRoom({wall,inside,near:(x,z)=>Math.abs(x-X)<3.72&&z>Z-1.82&&z<Z+5.97,fixture:(x,z)=>fixture(x,z)||(Math.abs(z-Z)<.15&&Math.abs(x-X)<1&&Math.abs(x-X)+.145>.965*ease(opening))});
 const runSwitch=new T.Vector3(X-2.877,Y+.745,Z+1.35);
 const step=fitStride(1.94,.58);
 function analyst(dt){
  if(!talking)analystTime+=dt;
  const t=analystTime;
  // Nadia transfers a sample from the rotor to the register, records it and returns.
  // First she looks at the tube through the window, then starts the run.
  const time=t%27.2-2.2,out=time>=6&&time<11,back=time>=20,walk=out||back;
  const f=out?(time-6)/5:back?(time-20)/5:0;
  const k=.5-.5*Math.cos(f*Math.PI);
  const z=1.48+1.94*(out?k:back?1-k:time<6?0:1);
  // She turns on the spot before setting off, and turns to the bench as she arrives.
  const there=time>5.15&&time<11.3,turn=there?ease((time-5.15)/.75)*ease((11.3-time)/.6):time>19.42?ease((time-19.42)/.7)*ease((25-time)/.6):0;
  operator.g.position.set(-2.645+.266*Math.sin(f*Math.PI),0,z);
  const yaw=talking?Math.atan2(operator.g.position.x+X-position().x,z+Z-position().z):Math.PI*.5+(there?1:-1)*turn*1.57;
  const diff=yaw-heading;heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*6));
  operator.g.rotation.y=heading;
  play.sound.voice(operator,talking&&operator.talkingNow);
  const run=walk?Math.sin(f*Math.PI):0;
  const job=time<0?'watch':time<5?'assay':time>11.5&&time<19.4?'clipboard':'';
  if(talking)operator.pose(clock,0,operator.talkingNow?'talk':'',clock,{carry:out?'bottle':null,attend:true});
  else operator.pose(clock,run,job,time<0?time+2.2:time<6?time:time-11.5,{kind:'analyst',phase:strideAngle(k*1.94,step),stride:step,left:(1-k)*1.94,carry:out?'bottle':null,press:job==='assay'?runSwitch:null});
  const pushed=ease((time-.4)/.32)*ease((1.12-time)/.38);
  rotor.lamp.position.x=-2.877-.007*pushed;rotor.lamp.updateMatrix();
  rotor.lamp.material.color.setHex(time<.7||time>20?0xffae41:0x53ffe0);
  whirr.on=time>.9&&time<20;
  if(!quiet.matches&&!talking)spinner.rotation.y+=dt*12*ease(time-.88)*ease(20-time)
 }
 world.equip(operator,'bottle');
 function inspectRotor(dt){
  machine.update(dt);room.visible=true;
  restrictRoom(machine.cam);
 }
 // Bounding boxes around static benches are tighter than their long diagonal spheres.
 const sight=new T.Frustum(),pv=new T.Matrix4(),interior=[];
 room.updateWorldMatrix(true,true);
 for(const child of room.children){
  if(!child.isMesh)continue;
  child.geometry.computeBoundingBox();
  interior.push([child,child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld)])
 }
 const port=new T.Box3(new T.Vector3(X-1,Y-.03,Z-.12),new T.Vector3(X+1,Y+2.04,Z+.12));
 function restrictRoom(eye){
  eye.updateMatrixWorld();
  sight.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
  for(const [mesh,box] of interior)mesh.visible=sight.intersectsBox(box)
 }
 function update(dt,walking){
  const p=position(),near=walking&&nearLab(),within=near&&inside(p.x,p.z);
  clock+=dt;
  if(!walking&&anchor)release();
  if(current&&(!visitor.busy()||!walking)){screens[current.i]('READY');current=null}
  let gap=Infinity;
  for(const {actor} of world.roles){
   const q=actor.g.position;
   if(Math.abs(q.x-X)<1.53)gap=Math.min(gap,Math.abs(q.z-Z))
  }
  const open=gap<1.37||(walking&&doorwayActive(p.x,p.z,camera.position.x,camera.position.z));
  const swing=open&&opening<1?1:!open&&opening>0?-1:0;
  if(swing&&swing!==moving)play.sound.at('door',X,Z,9);moving=swing;
  opening=T.MathUtils.clamp(opening+(open?dt*3.05:-dt*1.8),0,1);
  play.sound.room(within?1-.55*opening:0);
  const slide=ease(opening);
  doors[0].position.x=-(.475+slide*.97);doors[1].position.x=.475+slide*.97;
  room.visible=within||opening>0||inside(camera.position.x,camera.position.z);
  if(rinseTime<3.6){rinseTime+=dt;water(rinseTime)}
  if(room.visible){
   restrictRoom(camera);
   analyst(dt);
   for(let i=0;i<3;i++){
    const {probe,rest}=probes[i],f=current?.i===i?(current.t+=dt)/current.duration:0;
    probe.position.y=rest-(i===2?.087:.176)*ease(f*3.8)*ease((1-f)*4.4)
   }
  }
  if(near!==nearby){hud.hidden=!near;nearby=near;view.classList.toggle('near-lab',near)}
  if(within!==insideLast){bookBtn.hidden=lightBtn.hidden=columnBtn.hidden=intakeBtn.hidden=spinBtn.hidden=optical.hidden=ask.hidden=!within;if(!within)finishTalk();view.classList.toggle('inside-lab',within);insideLast=within}
  if(near){
   const i=atBench(),fresh=shift.sample;
   const label=current?'Reading '+names[current.i]+'…':i>=0?'G · '+names[i]+(fresh?'  /  Sample':'  /  Practice'):
    !within?'Walk forward · Automatic doors':byLight(p)?'K · Light bench':atDesk(p)?'G · Check ticket':byRotor(p)?'G · Balance rotor':byColumn(p)?'J · Read settling column':bySink(p)?(rinseTime<3.18?'G · Stop water':'G · Run tap'):byScope(p)?'G · Examine slides':p.x<X-1.42&&p.z<Z+4.12?'G · Ask Nadia':
    '01 DO    /    02 pH    /    03 COD   ·   G at bench';
   const text=clock<until&&!current&&(i<0||notice.includes("· "+names[i]))?notice:label;
   if(action.textContent!==text)action.textContent=text
  }
  // Only an opaque, closed room can occlude the entire exterior. Keep
  // environment lighting and the full-resolution player and equipment.
  const cameraInside=inside(camera.position.x,camera.position.z)&&camera.position.y<Y+2.34;
  const enclosed=within&&cameraInside&&(opening===0||!sight.intersectsBox(port));
  if(enclosed&&!isolated){camera.layers.set(2);isolated=true}
  if(!enclosed)resetGaze()
  if(activated!==within){activated=within;if(within)visitor.player.g.traverse(o=>o.layers.enable(2))}
 }
 // The station camera is fixed until resize, a mode switch or re-entry.
 // Recheck the static room only then. Dynamic hands and trays remain live.
 let lastView=-1;
 function inspectTicket(dt){
  room.visible=true;intake.update(dt);
  if(lastView!==intake.revision){
   root.updateMatrixWorld(true);
   restrictRoom(intake.cam);lastView=intake.revision
  }else{
   // The fixed close-up uses a static room and lights. Only the analyst
   // and the visible parts of the trolley can change world transforms.
   operator.g.updateMatrixWorld(true);
   for(const child of reception.desk.children)if(child.visible)child.updateMatrixWorld(true)
  }
 }
 // The demonstration goes straight to one station with the pair of samples it needs.
 function station(kind,names){
  if(intake.active)intake.close();
  visit();if(!visitor.isWalking())return false;
  visitor.relocate(X-.6,Z+2.9,Math.PI/2);finishTalk();intake.open(clock,{kind,names});return intake.active
 }
 const api={station,scope,machine,intake,refreshLog(){reception.showLog(shift.log())},inspectTicket,inspectRotor,visit,finishTalk,nearLab,interact,returnToPlant,update,resetGaze,root,get aperture(){return ease(opening)},get open(){return opening},get isolated(){return isolated}};
 shift.setFacility(api);return api
}
