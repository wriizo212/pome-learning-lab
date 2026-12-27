import * as T from './three.module.min.js';
import {gestures} from './visitor-hands.mjs?v=lab60';
import {onTouch,stickAt} from './by-touch.mjs?v=lab79';

/*
 Walk the plant as one of the workers. Orbit, first-person and third-person views;
 smooth acceleration, sprint with stamina, jumping with gravity, pointer-lock mouse look,
 collisions with equipment and other workers, and an action API so a play layer can
 make the character use tools. Events: step, jump, land, mode, key, role-change.
*/
export function explore(view,canvas,camera,world,orbit,inspect,cutaway,zoom,arcade=false){
 const controls=document.createElement('div');controls.className='reactor-explore';
 controls.innerHTML='<label>Camera view <select><option value="orbit">Orbit model</option><option value="first">First person</option><option value="third">Third person</option></select></label> <button class="hand-start" aria-pressed="false">Start gesture camera</button> <button class="wide">Fullscreen</button> <button class="tags" aria-pressed="true">Task tags</button><div class="walkpad" hidden><button data-key="w" aria-label="Walk forward">↑</button><button data-key="a" aria-label="Step left">←</button><button data-key="s" aria-label="Walk backward">↓</button><button data-key="d" aria-label="Step right">→</button><button data-key="shift" class="run" aria-label="Run">Run</button><button data-key="jump" class="jump" aria-label="Jump">Jump</button></div><details><summary>Movement &amp; gestures</summary><p>Walk with W A S D or the arrow keys, hold Shift to run and press Space to jump. Click the scene to steer with the mouse (Esc releases it), or drag to look around. With the gesture camera on, move one finger off centre to look. Show an open palm to move forward and steer, lower your open palm to reverse, or make a fist to stop. Hold two fingers to change view, three to open or close the equipment, four to change worker, or aim your fingertip and pinch to inspect a unit.</p></details><span class="tracking" role="status"></span>';
 view.append(controls);const frameEl=view.querySelector('.reactor-frame');const video=document.createElement('video');video.muted=true;video.playsInline=true;video.hidden=true;frameEl.append(video);
 const marker=document.createElement('span');marker.className='hand-aim';marker.hidden=true;marker.setAttribute('aria-hidden','true');frameEl.append(marker);
 // Live crew board: what every worker is doing right now.
 const board=document.createElement('ol');board.className='crew-board';board.setAttribute('aria-label','Crew on shift');controls.append(board);
 const rows=world.roles.map((r,i)=>{const li=document.createElement('li');li.dataset.crew=i;li.innerHTML='<i></i><b></b><span></span>';li.querySelector('b').textContent=(r.person?r.person+' · ':'')+r.name;board.append(li);return li});
 const cells=rows.map(row=>row.querySelector('span'));
 let boardVisible=false;
 const watchBoard=new IntersectionObserver(es=>{boardVisible=es.at(-1).isIntersecting;if(boardVisible)refreshBoard()},{rootMargin:'160px'});
 function refreshBoard(){
  if(document.hidden||!boardVisible)return;
  world.status().forEach((st,i)=>{
   if(cells[i].said!==st.label)cells[i].textContent=cells[i].said=st.label;
   if(rows[i].dataset.job!==st.job)rows[i].dataset.job=st.job
  })
 }
 watchBoard.observe(board);const boardTimer=setInterval(()=>{
  if(!board.isConnected){clearInterval(boardTimer);watchBoard.disconnect();return}
  refreshBoard()
 },400);
 const tagButton=controls.querySelector('.tags');tagButton.onclick=()=>{const on=tagButton.getAttribute('aria-pressed')!=='true';tagButton.setAttribute('aria-pressed',String(on));world.tags(on)};
 // Steady camera: no head bob, landing dip or speed zoom. Follows the system setting until chosen.
 let steady=matchMedia('(prefers-reduced-motion:reduce)').matches;try{const v=localStorage.getItem('pome-steady');if(v)steady=v==='1'}catch{}
 const calm=document.createElement('button');calm.type='button';calm.className='steady';calm.setAttribute('data-noi18n','');
 const paintCalm=()=>{const ms=window.pomeLang?.()==='ms';calm.textContent=ms?'Kamera stabil':'Steady camera';calm.title=ms?'Kurangkan gerakan kamera semasa berjalan':'Less camera movement while walking';calm.setAttribute('aria-pressed',String(steady))};
 calm.onclick=()=>{steady=!steady;try{localStorage.setItem('pome-steady',steady?'1':'0')}catch{}paintCalm()};paintCalm();window.addEventListener('pome-lang',paintCalm);tagButton.after(calm);
 const picker=controls.querySelector('select'),pad=controls.querySelector('.walkpad'),keys=new Set();
 // On a touch screen the walking buttons sit on the picture, under the left thumb.
 const push={x:0,y:0,run:false};
 if(onTouch()){
  frameEl.append(pad);frameEl.classList.add('touch');pad.oncontextmenu=e=>e.preventDefault();
  // The four arrows stand on one thumb stick. A screen reader still finds and presses each of them.
  const stick=document.createElement('div'),knob=document.createElement('i');stick.className='stick';knob.className='knob';stick.append(...pad.querySelectorAll('[data-key=w],[data-key=a],[data-key=s],[data-key=d]'),knob);pad.prepend(stick);
  const set=(x,y,run)=>{push.x=x;push.y=y;push.run=run;knob.style.transform=`translate(${(x*34).toFixed(1)}px,${(-y*34).toFixed(1)}px)`;stick.classList.toggle('run',run)};
  let finger=null;const move=e=>{const r=stick.getBoundingClientRect(),s=stickAt(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.42);set(s.x,s.y,s.run)};
  stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();finger=e.pointerId;stick.setPointerCapture(finger);move(e)},true);
  stick.addEventListener('pointermove',e=>{if(e.pointerId===finger)move(e)});
  const free=e=>{if(e.pointerId===finger){finger=null;set(0,0,false)}};stick.addEventListener('pointerup',free);stick.addEventListener('pointercancel',free);stick.addEventListener('lostpointercapture',free);
  for(const b of stick.querySelectorAll('button'))b.addEventListener('click',e=>{if(e.detail)return;keys.add(b.dataset.key);setTimeout(()=>keys.delete(b.dataset.key),420)})
 }
 let player=world.roles[0].actor,pos=player.g.position;
 const label=document.createElement('label');label.textContent='Play as ';const role=document.createElement('select');world.roles.forEach((r,i)=>role.add(new Option((r.person?r.person+' · ':'')+r.name,i)));label.append(role);picker.parentElement.after(label);
 const listeners={};const on=(name,fn)=>(listeners[name]||=[]).push(fn),emit=(name,...a)=>(listeners[name]||[]).forEach(fn=>fn(...a));
 role.onchange=()=>{emit('role-change',player);player.g.visible=true;player.g.position.y=ground(pos.x,pos.z,baseY);player=world.roles[Number(role.value)].actor;pos=player.g.position;baseY=pos.y;heading=bodyYaw=player.g.rotation.y;setMode(picker.value==='orbit'?'third':picker.value)};
 let idle=1,pace=0,sway=0,heading=0,bodyYaw=0,tilt=.03,forward=0,turn=0,vertical=0,walkTime=0,stridePhase=0,lastStep=0,jumpY=0,vy=0,grounded=true,landing=0,stamina=1,action=null,held=null,jumpQueued=false,winded=false,ground0=0,moveSpeed=0;
 const vel=new T.Vector2(),baseFov=camera.fov,camPos=new T.Vector3(),camReady={v:false};
 let obstacles=arcade?[[-7.6,-5.8,-3.4,-1.8],[.75,1.05,-3.75,-3.45],[4.9,5.1,-3.4,-3.2],[-5.98,-5.9,-2.25,-.05],[-2.53,.7,-3.25,.02],[.53,4.73,-1.63,.96],[1.59,4.57,-4.21,-2.04],[-4.54,-.67,1.67,3.44],[4.95,5.45,-.42,1.02],
  [-7.62,-6.78,.05,2.1],[-7.65,-6.75,-1.95,-.7],[6.35,7.55,-1.05,-.05],[6.3,7.7,1.9,2.9],[4.62,5.08,-2.45,-2.15]]
  :[[-5.83,-3.26,-.13,1.94],[-2.91,.1,-1.55,1.55],[.32,3.3,-.83,1.87],[-1.57,.76,-2.9,-1.47],[2,4.44,-2.68,-1.22],[3.8,5.68,-.23,1.65]];
 let extraBlock=()=>false,bounds=arcade?{x:7.6,z0:-4.36,z1:3.67}:{x:6.03,z0:-3.02,z1:3.02},ground=()=>.11,baseY=.11;
 // Round obstacles (palm trunks, posts) in a coarse spatial grid so thousands stay cheap.
 let grid=new Map();const CELL=3,cellKey=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);
 function circleAt(x,z){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=grid.get((Math.floor(x/CELL)+i)+','+(Math.floor(z/CELL)+j));if(list)for(const [cx,cz,r] of list)if((x-cx)**2+(z-cz)**2<r*r)return true}return false}
 let wall=()=>false,porch=()=>false,fixture=()=>false,inRoom=()=>false,nearRoom=()=>false;
 function solid(x,z){return wall(x,z)||porch(x,z)||!(Math.abs(x)<bounds.x&&z>bounds.z0&&z<bounds.z1)||obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)}
 function workerAt(x,z){return world.roles.some(r=>r.actor!==player&&Math.hypot(r.actor.g.position.x-x,r.actor.g.position.z-z)<.34)}
 function allowed(x,z){return !solid(x,z)&&!fixture(x,z)&&!circleAt(x,z)&&!workerAt(x,z)&&!extraBlock(x,z)}
 function setMode(mode){
  if(picker.value==='orbit'||mode!=='orbit')heading=bodyYaw=player.g.rotation.y;
  world.control(mode==='orbit'?null:player);world.setPlayer?.(mode==='orbit'?null:pos);picker.value=mode;pad.hidden=mode==='orbit';player.g.visible=mode!=='first';
  baseY=ground(pos.x,pos.z,pos.y);jumpY=vy=landing=0;grounded=true;jumpQueued=false;keys.clear();forward=turn=vertical=0;vel.set(0,0);action=null;pace=sway=0;camReady.v=false;if(mode==='orbit'){camera.fov=baseFov;camera.updateProjectionMatrix();if(document.pointerLockElement===canvas)document.exitPointerLock()}
  canvas.focus({preventScroll:true});emit('mode',mode);
 }
 picker.onchange=()=>setMode(picker.value);
 const wide=controls.querySelector('.wide');wide.hidden=!document.fullscreenEnabled;wide.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():view.requestFullscreen()).catch(()=>{})};
 const codeKey={KeyW:'w',ArrowUp:'w',KeyS:'s',ArrowDown:'s',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',ShiftLeft:'shift',ShiftRight:'shift'};
 canvas.addEventListener('keydown',e=>{if(picker.value==='orbit')return;const k=codeKey[e.code];
  if(k){keys.add(k);e.preventDefault();return}
  if(e.code==='Space'){if(!e.repeat)jumpQueued=true;e.preventDefault();return}
  if(!e.repeat&&/^(KeyE|KeyF|KeyQ|KeyR|Digit[1-6])$/.test(e.code)){emit('key',e.code);e.preventDefault()}});
 window.addEventListener('keyup',e=>{const k=codeKey[e.code];if(k)keys.delete(k)});window.addEventListener('blur',()=>keys.clear());canvas.addEventListener('blur',()=>keys.clear());
 for(const b of pad.querySelectorAll('button')){const k=b.dataset.key;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(k==='jump')jumpQueued=true;else keys.add(k)};b.onlostpointercapture=()=>keys.delete(k);b.onpointerup=b.onpointercancel=()=>keys.delete(k)}
 function look(dx,dy){heading-=dx;tilt=T.MathUtils.clamp(tilt-dy,-1.08,1.08)}
 // Pointer lock: click the scene while walking to steer with the mouse.
 canvas.addEventListener('click',()=>{if(picker.value!=='orbit'&&!frameEl.querySelector('.play-talk:not([hidden]),.learn-quiz:not([hidden]),.play-card:not([hidden])')&&document.pointerLockElement!==canvas&&canvas.requestPointerLock&&!matchMedia('(pointer:coarse)').matches){try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&picker.value!=='orbit')look(e.movementX*.0024,e.movementY*.002)});
 document.addEventListener('pointerlockchange',()=>{frameEl.classList.toggle('locked',document.pointerLockElement===canvas)});
 let handControl=null;
 const stop=gestures(controls.querySelector('.hand-start'),video,controls.querySelector('.tracking'),(cmd,x,y)=>{
  if(handControl?.(cmd,x,y)){forward=turn=vertical=0;marker.hidden=true;return}
  if(cmd==='aim'){marker.hidden=false;marker.style.left=(x*100)+'%';marker.style.top=(y*100)+'%';return}if(cmd==='hideAim'){marker.hidden=true;return}
  forward=turn=vertical=0;if(cmd==='clear')return;
  if(cmd==='role'){role.selectedIndex=(role.selectedIndex+1)%role.options.length;role.onchange();return}
  if(cmd==='view'){const modes=['orbit','first','third'];setMode(modes[(modes.indexOf(picker.value)+1)%3]);return}
  if(cmd==='cut'){cutaway();return}if(cmd==='inspect'){inspect(x,y);return}
  const dead=n=>Math.abs(n)<.1?0:Math.sign(n)*(Math.abs(n)-.1);
  turn=dead(x-.5)*2.6;vertical=dead(y-.5)*1.8;forward=cmd==='move'?(y>.72?-1:1):0;
 });
 const eye=new T.Vector3(),direction=new T.Vector3(),chase=new T.Vector3(),want=new T.Vector3(),right=new T.Vector3();
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function relocate(x,z,angle){
  if(!player||action)return false;
  pos.set(x,ground(x,z,.11),z);baseY=pos.y;heading=bodyYaw=angle;player.g.rotation.y=angle;
  tilt=-.045;camReady.v=false;vel.set(0,0);pace=jumpY=vy=sway=0;grounded=true;keys.clear();return true
 }
 const longTools=new Set(['rake','shovel','dipper']);
 let subject=null,zoomIn=0,priorYaw=0,priorTilt=0;
 function focusOn(target){
  if(target&&!subject){priorYaw=heading;priorTilt=tilt}
  if(!target&&subject){heading=priorYaw;tilt=priorTilt}
  subject=target
 }
 function frame(dt){
  if(picker.value==='orbit'){orbit(turn*dt,vertical*dt);if(forward)zoom(-forward*dt*1.5);return false}
  look(turn*dt,vertical*dt);
  let f=Number(keys.has('w'))-Number(keys.has('s'))+forward+push.y,s=Number(keys.has('d'))-Number(keys.has('a'))+push.x;
  if(subject){
   const bearing=Math.atan2(pos.x-subject.x,pos.z-subject.z);
   const k=1-Math.exp(-dt*9);
   heading+=wrap(bearing-(picker.value==='first'?.12:.08)-heading)*k;
   tilt+=(-.04-tilt)*k;
   f=s=0
  }
  zoomIn+=((subject?1:0)-zoomIn)*(1-Math.exp(-dt*6));
  if(action){f=s=0}
  const len=Math.hypot(f,s),part=push.x||push.y?Math.min(1,len):1,sprint=(keys.has('shift')||push.run)&&f>0&&!winded&&stamina>.02&&(grounded||pace>.5),top=(sprint?3.15:1.5)*(f<0&&!s?.7:1);
  const ix=len?(-Math.sin(heading)*f+Math.cos(heading)*s)/len:0,iz=len?(-Math.cos(heading)*f-Math.sin(heading)*s)/len:0;
  const k=1-Math.exp(-dt*(grounded?(len?9:12):1.5));vel.x+=(ix*top*part-vel.x)*k;vel.y+=(iz*top*part-vel.y)*k;
  const ox=pos.x,oz=pos.z,dx=vel.x*dt,dz=vel.y*dt;
  if(allowed(pos.x+dx,pos.z))pos.x+=dx;else vel.x*=.2;if(allowed(pos.x,pos.z+dz))pos.z+=dz;else vel.y*=.2;
  // A short, interruptible approach aligns the worker with the selected bench.
  const approach=action?.station,aligning=approach&&action.delay>0;
  if(aligning){
   action.delay=Math.max(0,action.delay-dt);
   const k=1-T.MathUtils.smoothstep(action.delay/approach.time,0,1);
   const x=T.MathUtils.lerp(approach.x,approach.destX,k),z=T.MathUtils.lerp(approach.z,approach.destZ,k);
   if(allowed(x,z)){pos.x=x;pos.z=z}
   heading+=wrap(Math.PI-heading)*(1-Math.exp(-dt*10));
   tilt+=(-.18-tilt)*(1-Math.exp(-dt*7));
  }
  const moved=Math.hypot(pos.x-ox,pos.z-oz),speed=moved/Math.max(dt,1e-4);
  // After running out of breath, walk until some of it is back.
  if(stamina<=.02)winded=true;else if(stamina>.22)winded=false;moveSpeed=speed;
  stamina=Math.max(0,Math.min(1,stamina+(sprint&&speed>.5?-dt*.2:dt*(speed>.5?.1:.18))));
  // Body faces where you move in third person; in first person it follows the camera.
  if(picker.value==='first')bodyYaw=heading;else if(speed>.15)bodyYaw+=wrap(Math.atan2(-vel.x,-vel.y)-bodyYaw)*(1-Math.exp(-dt*11));
  if(subject)bodyYaw+=wrap(heading-bodyYaw)*(1-Math.exp(-dt*8));
  if(approach)bodyYaw+=wrap(Math.PI-bodyYaw)*(1-Math.exp(-dt*14));
  // Jumping.
  // A jump pressed just before landing still counts.
  ground0=jumpQueued?.12:Math.max(0,ground0-dt);jumpQueued=false;
  if(ground0>0&&grounded&&!action){vy=3.7;grounded=false;ground0=0;emit('jump')}
  if(!grounded){vy-=11.5*dt;jumpY+=vy*dt;if(jumpY<=0){jumpY=0;emit('land',-vy);grounded=true;landing=Math.min(1,-vy/5)}}
  landing=Math.max(0,landing-dt*4);
  // Preserve the current foot phase when accelerating or releasing Shift.
  pace+=(T.MathUtils.smoothstep(speed,1.52,3.05)-pace)*(1-Math.exp(-dt*15));
  // From a standstill, begin with one boot under the body and the other stepping out.
  if(moved<=1e-4)idle+=dt;else{if(idle>.25){stridePhase=(Math.ceil(stridePhase/Math.PI/2)+.3)*Math.PI*2;lastStep=Math.floor(stridePhase/Math.PI)}idle=0}
  const run=pace>.5;stridePhase+=moved/(.72+.43*pace)*Math.PI*2;
  if(grounded&&moved>1e-4&&Math.floor(stridePhase/Math.PI)!==lastStep){lastStep=Math.floor(stridePhase/Math.PI);emit('step',{run,x:pos.x,z:pos.z})}
  walkTime+=dt;
  // Ground height can change (platform to yard); step smoothly between levels.
  // Face and stand first: the boots are placed from where the body really is.
  baseY+=(ground(pos.x,pos.z,baseY)-baseY)*(1-Math.exp(-dt*12));
  player.heading=bodyYaw;player.g.rotation.y=bodyYaw;pos.y=baseY+jumpY;
  const carry=held&&!longTools.has(held)?held:null,tool=held&&longTools.has(held)?held:null;
  if(action&&!aligning){action.t+=dt;player.pose(walkTime,0,action.job,action.t,{carry,press:approach?.target});if(action.t>=action.dur){const done=action.done;action=null;done?.()}}
  else if(!grounded)player.pose(walkTime,0,'air',walkTime,{vy,carry,up:jumpY});
  else player.pose(walkTime,moved>1e-4?Math.min(1,speed/1.5):0,'',walkTime,{phase:stridePhase,run,pace,landing,carry,tool});
  world.setPlayer?.(pos);
  // Camera: head-bob in first person, smooth over-the-shoulder follow in third person.
  const bob=!steady&&grounded&&moved>1e-4?Math.sin(stridePhase*2)*(.015+.015*pace):0;
  sway+=(bob-sway)*(1-Math.exp(-dt*19));
  eye.copy(pos);eye.y+=(inRoom(pos.x,pos.z)?.939:.878)+sway-(steady?0:landing*.048);direction.set(-Math.sin(heading)*Math.cos(tilt),Math.sin(tilt),-Math.cos(heading)*Math.cos(tilt));
  if(picker.value==='third'){
   right.set(Math.cos(heading),0,-Math.sin(heading));want.copy(eye).addScaledVector(right,.32);want.y+=.21;
   chase.copy(direction).multiplyScalar(-2.15+zoomIn*1.13);chase.y=.61-zoomIn*.32+Math.max(0,-tilt)*.4;let reach=1;for(let g=.1;g<=1.01;g+=.1){if(solid(want.x+chase.x*g,want.z+chase.z*g)){reach=Math.max(.15,g-.1);break}}
   want.addScaledVector(chase,reach);
   if(nearRoom(pos.x,pos.z)){
    want.y=Math.min(want.y,1.405);
    if(wall(want.x,want.z))want.lerp(eye,.68)
   }
   if(!camReady.v){camPos.copy(want);camReady.v=true}camPos.lerp(want,1-Math.exp(-dt*12));if(wall(camPos.x,camPos.z))camPos.copy(want);camera.position.copy(camPos);
   camera.lookAt(eye.x+direction.x*2+right.x*.32,eye.y+direction.y*2-.08,eye.z+direction.z*2+right.z*.32);
  }else{camera.position.copy(eye);camera.lookAt(eye.addScaledVector(direction,2))}
  const fov=baseFov-zoomIn*19+(nearRoom(pos.x,pos.z)?21:0)+(steady?0:pace*7)+(picker.value==='first'?8:3);if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*(1-Math.exp(-dt*6));camera.updateProjectionMatrix()}
  return true;
 }
 return {touch:frameEl.classList.contains('touch'),frame,look,focusOn,setMode,on,relocate,setRoom(plan){wall=plan.wall;porch=plan.porch??(()=>false);fixture=plan.fixture;inRoom=plan.inside;nearRoom=plan.near},setHandControl(fn){handControl=fn},isWalking:()=>picker.value!=='orbit',mode:()=>picker.value,stop:()=>{stop();keys.clear()},
  get player(){return player},get position(){return pos},get heading(){return bodyYaw},get viewHeading(){return heading},get stamina(){return stamina},
  act(job,dur,done,station=null){if(action)return false;action={job,dur,t:0,done,station,delay:station?.time||0};vel.set(0,0);return true},busy:()=>!!action,get job(){return action&&!(action.station&&action.delay>0)?action.job:null},get jobTime(){return action?.t||0},get speed(){return moveSpeed},get steady(){return steady},clear:(x,z)=>!solid(x,z)&&!fixture(x,z)&&!circleAt(x,z)&&!extraBlock(x,z),
  setHeld(name){held=name},
  // A scene can widen the walkable area, add obstacles and give the ground a height.
  configure(o){if(o.bounds)bounds=o.bounds;if(o.obstacles)obstacles=o.obstacles;if(o.ground)ground=o.ground;if(o.circles){grid=new Map();for(const c of o.circles){const k=cellKey(c[0],c[1]);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(c)}}},get held(){return held},blockWith(fn){extraBlock=fn},controls,
  roleIndex:()=>Number(role.value),selectRole(i){role.value=String(i);role.onchange()},
  faceTowards(x,z){bodyYaw=Math.atan2(-(x-pos.x),-(z-pos.z));if(picker.value==='first')heading=bodyYaw}};
}
