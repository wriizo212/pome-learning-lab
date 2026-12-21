import {recordsLesson} from './records-lesson.mjs?v=lab49';
import {lightLesson} from './light-lesson.mjs?v=lab49';
import {scenarios} from './settling-state.mjs?v=lab49';
import {settlingLesson} from './settling.mjs?v=lab49';
import * as T from './three.module.min.js';
import {challenge,voice} from './handover-state.mjs?v=lab49';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';

const ease=t=>T.MathUtils.smoothstep(t,0,1);
export function receptionStation({frame,canvas,play,shift,operator,visitor,reception,quiet}){
 const {desk,slots,beam}=reception;
 const ui=document.createElement('section');ui.className='handover';ui.hidden=true;
 ui.setAttribute('role','dialog');ui.setAttribute('aria-label','Sample handover');
 ui.innerHTML=`<div class="ho-counter">
  <b>07 &nbsp; / &nbsp; SAMPLE RECEPTION</b><button class="ho-close" aria-label="Close laboratory activity">×</button>
  <div class="ho-slots"></div><button class="sd-go">08 &nbsp; Settling lab →</button></div>
  <div class="ho-card"><small></small><h3>Sample handover</h3>
   <div class="ho-ticket"><span>FIELD TICKET</span><strong></strong><em>Aeration basin</em></div>
   <div class="ho-name"><b>Nadia · Analyst</b><button class="ho-voice">Listen</button></div>
   <p aria-live="polite"></p><div class="ho-choices"></div><div class="ho-status" role="status"></div>
  </div>`;
 frame.append(ui);
 const find=s=>ui.querySelector(s),stage=find('.ho-counter'),card=find('.ho-card'),menu=find('.ho-choices'),slotBar=find('.ho-slots');
 const light=lightLesson({reports,ui,operator,reception,play,quiet,exit:close,back:()=>settling(true),speak,hush});
 const records=recordsLesson({ui,operator,reception,play,quiet,exit:close,back:()=>settling(true),speak,hush});
 function reports(task){
  light.close();phase='reports';records.open(task);resize();find('.ho-close').focus({preventScroll:true})
 }
 const lesson=settlingLesson({light:illuminate,ui,operator,reception,play,quiet,exit:close,back:start,speak,hush});
 const settleButton=find('.sd-go');
 function illuminate(left=scenarios[0],right=scenarios[1]){
  if(lesson.active)lesson.close();
  phase='light';slotBar.hidden=true;card.hidden=true;settleButton.hidden=true;
  light.open(left,right);resize();find('.ho-close').focus({preventScroll:true})
 }
 function settling(pair=false){
  if(records.active)records.close();else if(light.active)light.close();
  phase='settle';slotBar.hidden=true;card.hidden=true;settleButton.hidden=true;
  lesson.open(pair===true);resize();find('.ho-close').focus({preventScroll:true})
 }
 settleButton.onclick=settling;
 const palm=new T.Quaternion(),hold=new T.Quaternion().setFromEuler(new T.Euler(.15,-Math.PI/2,.14,'YXZ'));
 const cam=new T.PerspectiveCamera(37,1,.025,9);cam.layers.set(2);
 const viewport=new T.Vector4();let revision=0;
 const hand=new T.Vector3(),point=new T.Vector3(),cursor=document.createElement('i');cursor.className='sh-cursor';
 const saved=new T.Vector3(),buttons=[];
 let task,phase,step=0,seconds=0,round=0,heading=0,line=0,audioToken=0,selected=-1,clock=0;
 const notify=text=>find('.ho-status').textContent=text;
 function resize(){
  if(ui.hidden)return;
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const span=records.active||light.active?Math.max(.66,.96*h/w):lesson.active?Math.max(.64,.94*h/w):Math.max(.82,1.08*h/w);
  cam.fov=2*Math.atan(span/2.37)*180/Math.PI;
  // Project only into the uncovered 3D stage. Keep the native pixel ratio.
  cam.setViewOffset(w,h,0,0,w,h);
  viewport.set(0,ui.clientHeight-h,w,h);revision++;
  cam.position.set(X-.94,Y+.902,Z+2.75);
  cam.lookAt(X-2.12,Y+.794,Z+2.75);cam.updateMatrixWorld();
  if(lesson.active)lesson.resize(cam);
  if(light.active)light.resize(cam);
  if(records.active)records.resize(cam);
  for(let i=0;i<3;i++){
   point.set(X-2.1,Y+.7,Z+2.75-(i-1)*.253).project(cam);
   buttons[i].style.left=(point.x+1)*w*.5+'px';
   buttons[i].style.top=(1-point.y)*h*.5+'px'
  }
 }
 new ResizeObserver(resize).observe(stage);
 function hush(){
  ++audioToken;play.sound.hush();operator.talk(false);operator.voiceLevel=0
 }
 function say(i){
  line=i;find('p').textContent=voice[i];speak('handover',i)
 }
 function speak(name,i){
  hush();
  if(!play.sound.enabled)return;
  const token=audioToken;
  play.sound.narrate(new URL('./cast/'+name+'-'+i+'.mp3',import.meta.url),on=>{
   if(token===audioToken)operator.talk(on)
  },()=>{if(token===audioToken)operator.talk(false)})
 }
 find('.ho-voice').onclick=()=>{if(!play.sound.enabled)play.setSound(true);say(line)};
 function show(phaseName){
  if(menu.contains(document.activeElement)||slotBar.contains(document.activeElement))find('.ho-close').focus({preventScroll:true});
  phase=phaseName;ui.dataset.phase=phase;settleButton.hidden=phase==='scan';menu.replaceChildren();notify('');
  slotBar.hidden=phase!=='match';
  find('small').textContent=(task.training?'PRACTICE':'FIELD SHIFT')+'   /   '+({match:'01   ID CHECK',scan:'02   SCANNING',record:'03   RECORD',done:'COMPLETE'})[phase];
  find('strong').textContent=task.id;
  find('em').textContent=phase==='match'||phase==='scan'?'Aeration basin':task.answer;
  card.scrollTop=0
 }
 function start(){
  if(lesson.active){lesson.close();resize();find('.ho-close').focus({preventScroll:true})}card.hidden=settleButton.hidden=false;
  task=challenge(shift.ticket(),round++);reception.reset(task.labels);selected=-1;
  buttons.forEach((b,i)=>{
   b.classList.remove('miss');b.dataset.code=task.labels[i];b.setAttribute('aria-label','Select bottle '+(i+1)+' '+task.labels[i])
  });
  find('.ho-voice').disabled=false;show('match');say(0);notify('Choose the matching bottle · 1 / 2 / 3')
 }
 function choose(i){
  if(phase!=='match')return;
  buttons.forEach((b,j)=>b.classList.toggle('miss',j===i&&i!==task.place));
  if(i!==task.place){say(1);notify(task.labels[i]+' does not match '+task.id+'.');return}
  selected=i;seconds=0;step=0;show('scan');hush();play.sound.fx.click();
  find('p').textContent='Checking the sample label against the field ticket…';
  find('.ho-voice').disabled=true
 }
 for(let i=0;i<3;i++){
  const b=document.createElement('button');b.className='ho-pick';b.textContent=i+1;b.onclick=()=>choose(i);slotBar.append(b);buttons.push(b)
 }
 function record(){
  show('record');say(2);find('.ho-voice').disabled=false;
  task.rows.forEach((text,i)=>{
   const b=document.createElement('button');b.textContent=(i+1)+'   /   '+text;
   b.onclick=()=>{
    if(i!==task.entry){say(3);b.classList.add('miss');notify('Compare your choice with the meter entry on the ticket.');return}
    const logged=!task.training&&shift.sign(task);
    show('done');play.sound.fx.success();say(4);
    notify(task.training?'Practice complete. Take a Field Shift reading to verify a live ticket.':logged?'Verified · Added to the Field Shift notebook and CSV.':'Case changed. Please check the current ticket.');
    const again=document.createElement('button');again.textContent=task.training?'Next practice ticket':'Review again';again.onclick=start;menu.append(again);
    const exit=document.createElement('button');exit.textContent='Back to lab';exit.onclick=close;menu.append(exit)
   };menu.append(b)
  })
 }
 function open(t,column=false){
  if(!ui.hidden)return;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  saved.copy(operator.g.position);heading=operator.g.rotation.y;clock=t;
  visitor.player.g.visible=false;operator.g.visible=true;operator.tag.visible=false;
  frame.classList.add('using-handover');ui.hidden=false;desk.visible=true;reception.dock.visible=false;
  if(column==='light')illuminate();else if(column)settling();else start();resize();find('.ho-close').focus({preventScroll:true})
 }
 function close(){
  if(ui.hidden)return;
  if(records.active)records.close();else if(light.active)light.close();else if(lesson.active)lesson.close();else hush();ui.hidden=true;desk.visible=false;reception.dock.visible=true;cursor.remove();frame.classList.remove('using-handover');
  operator.g.position.copy(saved);operator.g.rotation.y=heading;
  visitor.player.g.visible=visitor.mode()!=='first';canvas.focus({preventScroll:true})
 }
 find('.ho-close').onclick=close;
 ui.onkeydown=e=>{
  e.stopPropagation();
  if(e.repeat)return;
  if(e.code==='KeyH'||e.code==='Escape'){e.preventDefault();close()}
  if(/^[123]$/.test(e.key)){
   if(records.active)records.pick(Number(e.key)-1);
   else if(light.active)light.pick(Number(e.key)-1);
   else if(lesson.active)lesson.pick(Number(e.key)-1);
   else if(phase==='match')choose(Number(e.key)-1);
   else if(phase==='record')menu.children[Number(e.key)-1]?.click()
  }
 };
 function update(dt){
  clock+=dt;if(records.active){records.update(dt,clock);return}if(light.active){light.update(dt,clock);return}if(lesson.active){lesson.update(dt,clock);return}
  const scanning=phase==='scan';
  if(scanning)seconds+=dt;
  const t=seconds;
  const align=scanning?ease(t/.58)*ease((3.34-t)/.59):0;
  const grip=scanning?ease((t-.34)/.49)*ease((3.02-t)/.48):0;
  const up=scanning?ease((t-.89)/.52)*ease((2.49-t)/.46):0;
  const x=(selected-1)*.253;
  // Travel sideways first, then reach. Follow the real cap in world space.
  operator.g.position.set(-2.365,0,2.75-(x+.116)*align);
  operator.g.rotation.y=-Math.PI/2;
  operator.voiceLevel=operator.talkingNow&&play.sound.enabled?play.sound.amplitude():0;
  if(scanning){
   const bottle=slots[selected];bottle.position.y=.608+.103*up;
   bottle.position.z=.005-.029*up;
   hand.set(X-2.12+bottle.position.z-.012,Y+bottle.position.y+.179,Z+2.75-x+.046);
   operator.pose(clock,0,'receive',t,{grip,press:hand});
   // Turn the palm against the exposed side of the cap during the lift.
   const handJoint=operator.hands[1];
   handJoint.parent.getWorldQuaternion(palm);
   handJoint.quaternion.slerp(palm.invert().multiply(hold),grip);
   beam.visible=t>1.39&&t<2.04;
   if(beam.visible){
    beam.position.set(x,.757+.052*(quiet.matches?0:Math.sin((t-1.39)*9.67-1.57)),.048);
    beam.updateMatrix();
    if(!step){step=1;play.sound.fx.beep()}
   }
   if(t>=3.34)record()
  }else{
   operator.pose(clock,0,operator.talkingNow?'talk':'receive',clock,{grip:0});
   operator.head.rotation.y*=.5;
   if(phase==='done')operator.head.rotation.x+=.06*Math.sin(clock*4)
  }
 }
 function handInput(cmd,x,y){
  if(cmd==='hideAim'){cursor.remove();return}
  if(cmd!=='aim'&&cmd!=='inspect')return;
  const r=ui.getBoundingClientRect(),px=r.left+x*r.width,py=r.top+y*r.height;
  cursor.style.left=px+'px';cursor.style.top=py+'px';ui.append(cursor);
  if(cmd==='inspect'){
   const el=document.elementFromPoint(px,py),b=el?.closest('button');
   if(b&&ui.contains(b))b.click();else if(lesson.active)lesson.inspect(el,py)
  }
 }
 return {open,close,cam,viewport,get revision(){return revision},update,hand:handInput,get active(){return !ui.hidden},get phase(){return records.active?records.phase:light.active?light.phase:lesson.active?lesson.mode:phase}}
}
