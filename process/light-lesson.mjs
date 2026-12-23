import * as T from './three.module.min.js';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';
import {holds} from './hand-contact.mjs?v=lab55';
import {lampX,pitch,leverX,baseY,carriage} from './light-model.mjs?v=lab60';
import {lightCase,reference,nextReading,railPose,narration} from './light-state.mjs?v=lab49';

const around=[.008,.06,.02];
export function lightLesson({evidence,contact,reports,ui,operator,reception,play,quiet,exit,back,speak,hush}){
 const {meter}=reception,deck=ui.querySelector('.ho-counter'),title=deck.querySelector('b'),original='07 \u00a0 / \u00a0 SAMPLE RECEPTION';
 const panel=document.createElement('div');panel.hidden=true;panel.className='ho-card light-panel';
 panel.innerHTML=`<small>09 / LIGHT BENCH</small><h3>Compare transmitted light</h3>
 <div class="lb-readings" aria-label="Simulated detector signals"></div>
 <div class="ho-name"><b>Nadia · Analyst</b><button class="ho-voice">Listen</button></div>
 <p aria-live="polite"></p><div class="ho-choices"></div><div class="ho-status" role="status"></div>`;
 ui.append(panel);
 const find=s=>panel.querySelector(s),menu=find('.ho-choices'),msg=find('.ho-status');
 const readings=[],hits=[],project=new T.Vector3();
 const fingers={flat:[1,1],point:0,wrap:0,open:0,fit:holds.knob.fit},pose={grip:0,tilt:-.49,desk:fingers},move={};
 let gaze=0,sensing=false;
 let task,phase='',mask=0,slot=0,line=0,from=0,x=0,t=0,grip=0,feedback=0,good=false;
 for(let j=0;j<3;j++){
  const cell=document.createElement('div');cell.innerHTML='<span></span><strong></strong>';
  find('.lb-readings').append(cell);readings.push(cell);
  const b=document.createElement('button');b.className='lb-vial';b.hidden=true;
  b.onclick=()=>select(j);deck.append(b);hits.push(b)
 }
 const label=i=>i?'Sample '+task.samples[i-1].name:'REF';
 const signal=i=>i?task.samples[i-1].signal:reference;
 function resize(cam){
  const w=deck.clientWidth,h=deck.clientHeight;
  for(let j=0;j<3;j++){
   project.set(X-2.12+.04,Y+baseY+.201,Z+2.75-x-(j-1)*pitch).project(cam);
   const hit=hits[j];
   hit.style.left=(1+project.x)*w*.5+'px';hit.style.top=(1-project.y)*h*.5+'px';
   hit.style.width=Math.max(28,.102*h/.66)+'px';hit.style.height=Math.max(36,.112*h/.66)+'px'
  }
 }
 let camera;
 function say(n){
  line=n;find('p').textContent=narration[n];speak('light',n);
  play.sound.warm(new URL('./cast/light-'+([2,0,3,4,5,6,7,0,4,6][n])+'.mp3',import.meta.url))
 }
 find('.ho-voice').onclick=()=>{if(!play.sound.enabled)play.setSound(true);say(line)};
 function stage(next,heading){
  if(menu.contains(document.activeElement)||hits.includes(document.activeElement))ui.querySelector('.ho-close').focus({preventScroll:true});
  phase=next;ui.dataset.phase=next;find('h3').textContent=heading;menu.replaceChildren();
  find('.ho-voice').disabled=next==='moving';msg.textContent='';
  for(let i=0;i<3;i++)hits[i].hidden=next!=='load'||!!(mask&(1<<i));
  panel.scrollTop=0
 }
 function button(text,fn){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;menu.append(b);return b
 }
 function respond(right){
  if(!right)evidence.miss('light');
  feedback=1;good=right;operator.react(right?'good':'fix');
  if(right)play.sound.fx.success();else play.sound.fx.click()
 }
 function load(){
  stage('load',mask?'Measure the samples':'Set the reference');
  for(let i=0;i<3;i++){
   const b=button(label(i),()=>select(i));b.disabled=!!(mask&(1<<i));
   readings[i].classList.toggle('logged',b.disabled);
   readings[i].lastChild.textContent=b.disabled?signal(i):'—'
  }
  msg.textContent='Settled · '+task.samples.map(s=>s.name+' '+s.end+' mL').join('   /   ');
  if(camera)resize(camera);
  say(!mask?0:mask===1?2:3)
 }
 function select(i){
  if(phase!=='load')return;
  const action=nextReading(mask,i);
  if(action==='reference'){respond(false);say(1);msg.textContent='Select REF first.';return}
  if(action!=='scan')return;
  evidence.begin(task.samples.map(s=>s.name));
  hush();play.sound.fx.click();sensing=false;slot=i;t=0;from=x;
  stage('moving','Reading '+label(i));meter.show('ALIGN',null);
  find('p').textContent='Nadia is aligning the cell with the light sensor…'
 }
 function finishReading(){
  mask|=1<<slot;play.sound.fx.beep();meter.show(label(slot).toUpperCase(),signal(slot));
  readings[slot].lastChild.textContent=signal(slot);readings[slot].classList.add('logged');
  if(mask!==7){load();return}
  stage('compare-light','Compare the signals');say(4);
  for(let i=0;i<2;i++){
   const b=button(label(i+1),()=>{
    if(i!==task.high){b.classList.add('miss');respond(false);say(8);return}
    respond(true);percent()
   })
  }
  msg.textContent='All readings are simulated light units.'
 }
 function percent(){
  stage('percent','Calculate transmission');say(5);
  msg.textContent=task.samples[task.high].signal+' ÷ '+reference+' × 100 = ?';
  for(const value of task.options){
   const b=button(value+'%',()=>{
    if(value!==task.answer){b.classList.add('miss');respond(false);msg.textContent='Divide by the reference before multiplying by 100.';return}
    respond(true);interpret()
   })
  }
 }
 function interpret(){
  stage('interpret','What does light tell us?');say(6);
  const wrong=button('Yes, the clearest has less COD',()=>{wrong.classList.add('miss');respond(false);say(9)});
  button('No, check COD separately',()=>{
   evidence.finish('light',{names:task.samples.map(s=>s.name),values:task.samples.map(s=>s.percent),answer:task.answer,comment:'light-7'});
   stage('complete','Light check complete');respond(true);say(7);
   play.sound.warm(new URL('./cast/records-0.mp3',import.meta.url));
   msg.textContent=task.samples.map(s=>s.name+' · '+s.end+' mL settled · '+s.percent+'% light').join(' \n');
   button('10 · Check the COD reports',()=>reports(task)).className='lb-reports';
   button('Compare a new pair',back);button('Repeat light check',reset);button('Back to lab',exit)
  })
 }
 function reset(){
  mask=0;grip=0;gaze=0;feedback=0;x=lampX;meter.reset(task);
  for(let i=0;i<3;i++){
   hits[i].setAttribute('aria-label','Load '+label(i));readings[i].firstChild.textContent=label(i)
  }
  load()
 }
 function open(left,right){
  task=lightCase(left,right);panel.hidden=false;
  ui.setAttribute('aria-label','Light bench');title.textContent='09  /  LIGHT BENCH';
  reception.settling(true);reception.column.stand.visible=false;meter.root.visible=true;reset()
 }
 function close(){
  grip=gaze=0;hush();panel.hidden=true;phase='';meter.root.visible=false;
  for(const b of hits)b.hidden=true;
  title.textContent=original;operator.gazeX=operator.gazeY=null;reception.settling(false);
  ui.setAttribute('aria-label','Sample handover')
 }
 function update(dt,clock){
  if(phase==='moving'){
   t+=dt*(quiet.matches?2:1);
   railPose(t,from,carriage(slot),move);
   x=move.position;grip=move.grip;
   meter.set(x,move.power,signal(slot));
   if(move.power>0&&!sensing){
    sensing=true;
    meter.show('SENSE',null);find('p').textContent='Reading the transmitted light…'
   }
   if(move.done)finishReading()
  }
  feedback=Math.max(0,feedback-dt);
  const reach=x+leverX,centre=.25+.7*(x-lampX);
  gaze+=((phase==='moving'?1:0)-gaze)*(1-Math.exp(-dt*10));
  operator.g.position.set(-2.345+.019*grip,0,2.75-centre);
  operator.g.rotation.y=-Math.PI/2-.115*grip;
  play.sound.voice(operator,operator.talkingNow);
  operator.gazeX=.004*gaze;operator.gazeY=-.003*gaze;
  pose.grip=grip;pose.look=gaze;pose.travel=(x-lampX)/pitch;
  fingers.wrap=contact.close(grip);fingers.open=contact.open(grip);
  operator.pose(clock,0,'slide',clock,pose);
  contact.touch(0,contact.rest(0,Math.min(.43,centre+.12)));
  contact.touch(1,contact.rest(1,Math.min(.12,centre-.14),.733,0,-.14),contact.knob(reach,baseY+.2185,0),contact.travel(grip),1,around);
  operator.head.rotation.y-=.145*gaze*(1-reach);
  if(!quiet.matches){
   const reaction=.115*Math.sin(feedback*3*Math.PI)*Math.sin(feedback*Math.PI);
   if(good)operator.head.rotation.x-=reaction;else operator.head.rotation.y+=reaction
  }
 }
 return {open,close,update,resize(cam){camera=cam;resize(cam)},get active(){return !panel.hidden},get phase(){return phase},pick(n){menu.children[n]?.click()}}
}
