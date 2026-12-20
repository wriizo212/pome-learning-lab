import * as T from './three.module.min.js';
import {lesson,slotAngle} from './rotor-lesson.mjs?v=lab44';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';

export function rotorStation({frame,canvas,sound,rotor,spinner,operator,visitor,quiet}){
 const simulation=lesson();
 const panel=document.createElement('section');panel.hidden=true;panel.className='rotor-stage';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Centrifuge balance');
 panel.innerHTML=`<div class="rotor-deck"><b>06 &nbsp; / &nbsp; CENTRIFUGE</b><button class="rotor-close" aria-label="Close centrifuge">×</button></div>
 <div class="rotor-card">
 <small>PHYSICS &nbsp; / &nbsp; SIMULATION</small>
 <h3>Balance the rotor</h3>
 <div class="rotor-key"><span>Sample</span><span>Equal mass</span></div>
 <div class="rotor-track" aria-label="Simulated separation inside the tube"><div></div><i></i><span>Sample tube</span></div>
 <p aria-live="polite"></p>
 <button class="rotor-start">Start spin</button>
 <div class="rotor-proof" hidden><b>What changed?</b>
 <button data-pick="0">Suspended solids separated</button><button data-pick="1">All dissolved material disappeared</button></div>
 <div class="rotor-feedback" aria-live="polite"></div></div>`;
 frame.append(panel);
 const find=s=>panel.querySelector(s),deck=find('.rotor-deck'),go=find('.rotor-start'),msg=find('p'),quiz=find('.rotor-proof'),hint=find('.rotor-feedback'),progress=find('.rotor-track i');
 const cam=new T.PerspectiveCamera(40,1,.015,12);
 cam.up.set(-1,0,0);cam.position.set(X-2.83,Y+1.57,Z+1.48);cam.lookAt(X-3.1,Y+.9,Z+1.48);cam.layers.set(2);cam.updateMatrixWorld();
 const local=new T.Vector3(),chips=[];
 let prior=0,closing=0,shown=false;
 function layout(){
  if(panel.hidden)return;
  const w=panel.clientWidth,h=panel.clientHeight,sw=deck.clientWidth,sh=deck.clientHeight;
  if(!w||!h||!sw||!sh)return;

  const span=.612*Math.max(1,sh/sw);
  cam.fov=2*Math.atan(span/(2*.714))*180/Math.PI;
  cam.setViewOffset(sw,sh,0,0,w,h);
  for(let i=0;i<8;i++){
   const a=slotAngle(i);
   local.set(X-3.1+.129*Math.cos(a),Y+.923,Z+1.48+.129*Math.sin(a)).project(cam);
   chips[i].style.left=((local.x+1)*w*.5)+'px';
   chips[i].style.top=((1-local.y)*h*.5)+'px'
  }
 }
 new ResizeObserver(layout).observe(deck);
 function display(){
  const {phase,sample,weight}=simulation,run=phase==='run',done=phase==='result';
  panel.dataset.state=phase;
  msg.textContent={
   load:'The orange sample is in slot '+(sample+1)+'. Place an equal mass in a numbered slot to balance it.',
   uneven:'Off balance. Look across the central axis from the orange sample. Where do the two forces cancel?',
   ready:'Balanced. The masses are equal and opposite. Start the simulation to see the rotor accelerate.',
   run:'Cover locked. The denser suspended particles move outward as the rotor spins.',
   result:'The rotor has stopped. A deposit forms at the outer end of the sample tube.'
  }[phase];
  for(const [i,chip] of chips.entries()){
   chip.hidden=run||done;chip.disabled=i===sample;
   chip.setAttribute('aria-pressed',String(i===weight))
  }
  rotor.place(0,sample);rotor.place(1,weight);
  go.disabled=phase!=='ready'&&!done;go.textContent=done?'New balance challenge':run?'Spinning…':'Start spin';
  quiz.hidden=!done;
  if(!run&&!done){progress.style.transform='scaleX(0)';progress.previousElementSibling.style.opacity=1;hint.textContent=''}
  if(done)hint.textContent='Choose an observation above.'
 }
 function choose(i){
  if(['run','result'].includes(simulation.phase)||i===simulation.sample)return;
  simulation.place(i);display();sound.fx.click()
 }
 for(let i=0;i<8;i++){
  const b=document.createElement('button');b.className='rotor-slot';b.textContent=i+1;b.setAttribute('aria-label','Slot '+(i+1));
  b.onclick=()=>choose(i);chips.push(b);deck.append(b)
 }
 function reset(next){
  simulation.reset(next);closing=0;spinner.rotation.y=0;
  rotor.cover.visible=false;display();find('.rotor-card').scrollTop=0
 }
 function close(){
  if(panel.hidden)return;
  panel.hidden=true;pointer.remove();rotor.cover.visible=true;rotor.cover.position.y=.959;
  rotor.place(0,0);rotor.place(1,4);spinner.rotation.y=prior;
  operator.g.visible=true;visitor.player.g.visible=visitor.mode()!=='first';
  frame.classList.remove('using-rotor');canvas.focus({preventScroll:true})
 }
 find('.rotor-close').onclick=close;
 function open(){
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  prior=spinner.rotation.y;
  panel.hidden=false;frame.classList.add('using-rotor');
  rotor.lamp.material.color.setHex(0xffae41);operator.g.visible=false;visitor.player.g.visible=false;
  reset(shown);shown=true;layout();find('.rotor-close').focus({preventScroll:true})
 }
 go.onclick=()=>{
  if(simulation.phase==='result'){reset(true);return}
  if(!simulation.start())return;
  rotor.lamp.material.color.setHex(0x53ffe0);rotor.cover.visible=true;closing=.44;display();sound.fx.beep()
 };
 quiz.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const correct=b.dataset.pick==='0';
  hint.textContent=correct?'Correct. Clearer water can still contain dissolved material. Check the other measurements.':'Look again. Separating particles does not remove all dissolved substances.';
  if(correct)sound.fx.success();else sound.fx.click();
  const card=find('.rotor-card');card.scrollTop=card.scrollHeight
 };
 panel.onkeydown=e=>{
  e.stopPropagation();
  if(e.code==='Escape'||e.code==='KeyC'){e.preventDefault();close()}
  else if(/^[1-8]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1)}
 };
 function update(dt){
  if(simulation.phase!=='run')return;
  if(closing>0){
   closing=Math.max(0,closing-dt);rotor.cover.position.y=.959+.064*(closing/.44)**2;
   return
  }
  const state=simulation.step(dt);
  spinner.rotation.y=quiet.matches?0:state.angle;
  progress.style.transform='scaleX('+state.settled+')';progress.previousElementSibling.style.opacity=1-state.settled*.95;
  if(state.finished){
   sound.fx.beep();display();const card=find('.rotor-card');card.scrollTop=card.scrollHeight
  }
 }
 const pointer=document.createElement('i');pointer.className='sh-cursor';
 function hand(cmd,x,y){
  if(cmd==='hideAim'){pointer.remove();return}
  if(cmd!=='aim'&&cmd!=='inspect')return;
  const box=panel.getBoundingClientRect(),px=box.left+x*box.width,py=box.top+y*box.height;
  pointer.style.left=px+'px';pointer.style.top=py+'px';panel.append(pointer);
  if(cmd==='inspect'){
   const hit=document.elementFromPoint(px,py)?.closest('button');
   if(hit&&panel.contains(hit))hit.click()
  }
 }
 return {open,close,update,cam,hand,get active(){return !panel.hidden},get stage(){return simulation.phase}}
}
