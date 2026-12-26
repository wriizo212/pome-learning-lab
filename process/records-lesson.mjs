import * as T from './three.module.min.js';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';
import {keyX,paperX,base,keyTop} from './records-model.mjs?v=lab78';
import {recordCase,recordCSV,prompts,pressPose} from './records-state.mjs?v=lab49';

const over=[0,.04,0];
export function recordsLesson({evidence,notebook,contact,ui,operator,reception,play,quiet,exit,back,speak,hush}){
 const {printer}=reception,deck=ui.querySelector('.ho-counter'),title=deck.querySelector('b'),original='07 \u00a0 / \u00a0 SAMPLE RECEPTION';
 const panel=document.createElement('div');panel.hidden=true;panel.className='ho-card light-panel records-panel';
 panel.innerHTML=`<small>10 / INDEPENDENT REPORTS</small><h3></h3>
 <div class="rp-data"></div><div class="ho-name"><b>Nadia · Analyst</b><button class="ho-voice">Listen</button></div>
 <p aria-live="polite"></p><div class="ho-choices"></div><div class="ho-status" role="status"></div>`;
 ui.append(panel);
 const find=s=>panel.querySelector(s),menu=find('.ho-choices'),message=find('.ho-status'),voice=find('.ho-voice');
 const cards=[],keys=[],project=new T.Vector3(),motion={},fingers={flat:[1,1],point:0,wrap:0};
 const pose={grip:0,aim:0,lift:0,desk:fingers};
 const hum=play.sound.ambient('hum',{x:0,z:0},{gain:.055,freq:74,radius:1,indoor:true});hum.on=false;
 let task,phase='',elapsed=0,mask=0,slot=0,line=0,prediction,printed=false,clicked=false,response=0,right=false;
 const letter=i=>task.rows[i].name,names=()=>task.rows.map(r=>r.name);
 for(let i=0;i<2;i++){
  const card=document.createElement('div');
  card.innerHTML='<span></span><strong></strong><em></em>';find('.rp-data').append(card);cards.push(card);
  const button=document.createElement('button');button.className='rp-key';button.dataset.slot=i;button.hidden=true;button.onclick=()=>print(i);deck.append(button);keys.push(button)
 }
 function resize(cam){
  const w=deck.clientWidth,h=deck.clientHeight;
  for(let i=0;i<2;i++){
   project.set(X-2.12,Y+base+keyTop,Z+2.75-keyX[i]).project(cam);
   const b=keys[i];b.style.top=(1-project.y)*h*.5+'px';b.style.left=(1+project.x)*w*.5+'px';
   b.style.width=Math.min(43,Math.max(26,Math.min(w/.96,h/.66)*.072))+'px'
  }
 }
 function say(n){
  line=n;find('p').textContent=prompts[n];speak('records',n);
  if(n<5)play.sound.warm(new URL('./cast/records-'+(n+1)+'.mp3',import.meta.url))
 }
 voice.onclick=()=>{if(!play.sound.enabled)play.setSound(true);say(line)};
 function stage(next,heading,n){
  if(menu.contains(document.activeElement)||keys.includes(document.activeElement))ui.querySelector('.ho-close').focus({preventScroll:true});
  ui.dataset.phase=phase=next;find('h3').textContent=heading;menu.replaceChildren();
  voice.disabled=next==='printing';message.textContent='';panel.scrollTop=0;
  keys.forEach((k,i)=>k.hidden=next!=='choose-print'||!!(mask&(1<<i)));
  if(n!=null)say(n)
 }
 function button(text,fn){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;menu.append(b);return b
 }
 function reaction(ok){
  response=1;right=ok;operator.react(ok?'good':'fix');
  if(ok)play.sound.fx.success();else play.sound.fx.click()
 }
 function answer(text,ok,next,hint){
  const b=button(text,()=>{
   reaction(ok);
   if(ok)next();else{b.classList.add('miss');evidence.miss('cod');say(hint);message.textContent='Try again.'}
  })
 }
 function reset(){
  mask=elapsed=response=0;slot=0;printer.reset(task);
  task.rows.forEach((r,i)=>{
   const card=cards[i];card.firstChild.textContent='SAMPLE '+r.name;card.children[1].textContent='COD  —';
   card.lastChild.textContent=r.percent+'% light · '+r.end+' mL settled';
   keys[i].textContent=r.name;keys[i].setAttribute('aria-label','Print report '+r.name)
  });
  stage('predict-cod','Predict the lower COD',0);
  for(const i of [0,1,-1])button(i===-1?'Need the reports':'Sample '+letter(i),()=>{
   prediction=i;evidence.begin(names());evidence.predict('cod',i<0?null:letter(i));choose()
  });
  message.textContent='Practice only · Your prediction is ungraded.'
 }
 function choose(){
  stage('choose-print',mask?'Print the second result':'Retrieve both results',mask?2:1);
  for(let i=0;i<2;i++)button('Print '+letter(i),()=>print(i)).disabled=!!(mask&(1<<i));
  message.textContent='Simulated COD reports · mg O₂/L'
 }
 function print(i){
  if(phase!=='choose-print'||(mask&(1<<i)))return;
  slot=i;clicked=printed=false;elapsed=0;hush();stage('printing','Printing sample '+letter(i));
  find('p').textContent='Nadia is retrieving the separate COD result for sample '+letter(i)+'.';
  printer.show('SAMPLE '+letter(i),'QUEUED')
 }
 function finish(){
  mask|=1<<slot;play.sound.fx.beep();const value=task.rows[slot].cod;
  cards[slot].children[1].textContent=value+' mg O₂/L';
  printer.show('COD  '+letter(slot),value+' mg O₂/L');
  if(mask!==3){choose();return}
  stage('read-cod','Which COD is lower?',3);
  for(let i=0;i<2;i++)answer('Sample '+letter(i),i===task.low,difference,8);
  message.textContent=prediction===-1?'Both results are now available.':'Your prediction was sample '+letter(prediction)+'.'
 }
 function difference(){
  stage('cod-gap','Difference in COD',4);
  for(const n of task.options)answer(n+' mg O₂/L',n===task.gap,conclusion,9)
 }
 function conclusion(){
  stage('cod-check','Can light replace COD?',5);
  message.textContent='The sample with higher transmission had '+(task.agrees?'lower':'higher')+' COD in this pair.';
  answer('Yes, use the light reading',false,complete,10);
  answer('No, use a separate test',true,complete,10)
 }
 function download(){
  const url=URL.createObjectURL(new Blob([recordCSV(task)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='POME-practice-'+letter(0)+'-'+letter(1)+'.csv';
  a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function complete(){
  evidence.finish('cod',{names:names(),values:task.rows.map(r=>r.cod),answer:task.gap,comment:'records-'+(task.agrees?7:6)});
  stage('cod-complete','Report checked',task.agrees?7:6);
  printer.show('COD GAP',task.gap+' mg O₂/L');
  button('Save practice CSV',download);button('Try a new pair',back);button('Back to lab',exit);button('Open evidence book',notebook);
  message.textContent='Sample '+letter(task.low)+' was lower by '+task.gap+' mg O₂/L. Simulated data only.'
 }
 function open(pair){
  task=recordCase(pair);panel.hidden=false;
  title.textContent='10  /  COD REPORTS';ui.setAttribute('aria-label','Independent COD reports');
  reception.settling(true);reception.column.stand.visible=false;reset()
 }
 function close(){
  hum.on=false;if(hum.out)play.sound.level(hum);
  if(phase==='printing')printer.move(slot,pressPose(0,motion));
  elapsed=0;hush();phase='';panel.hidden=true;printer.root.visible=false;keys.forEach(b=>b.hidden=true);
  title.textContent=original;operator.gazeX=operator.gazeY=null;reception.settling(false);ui.setAttribute('aria-label','Sample handover')
 }
 function update(dt,clock){
  hum.on=phase==='printing'&&motion.feed>0&&motion.feed<1;if(hum.out)play.sound.level(hum);
  if(phase==='printing'){
   elapsed+=dt*(quiet.matches?2:1);pressPose(elapsed,motion);printer.move(slot,motion);
   if(!clicked&&elapsed>=.82){clicked=true;play.sound.fx.click()}
   if(!printed&&motion.feed>0){printed=true;play.sound.fx.paper();printer.show('SAMPLE '+letter(slot),'PRINTING')}
   if(motion.done)finish()
  }else pressPose(0,motion);
  const {look,reach,drop,feed}=motion;
  // Look at the key before reaching, then follow the report up the guide.
  const track=look*T.MathUtils.smoothstep(elapsed,1.01,1.48);
  const focus=look*(.255-keyX[slot])+track*(keyX[slot]-paperX[slot]);
  operator.g.position.set(-2.335+.017*reach,0,2.75-.255+(.018-(keyX[slot]-keyX[0])*1.2)*reach);
  operator.g.rotation.y=-Math.PI/2-.112*focus;
  play.sound.voice(operator,operator.talkingNow);
  operator.gazeX=.009*focus;operator.gazeY=-.003*look+.002*track*feed;
  pose.grip=reach;pose.aim=focus;pose.lift=track*feed;pose.look=look;
  fingers.point=T.MathUtils.smoothstep(reach,.1,.6);
  operator.pose(clock,0,'print',clock,pose);
  contact.touch(0,contact.rest(0,.38));
  contact.touch(1,contact.rest(1,.12,.716,0,-.14),contact.key(keyX[slot],base+keyTop-.018*drop,-.01),reach,1,over);
  response=Math.max(0,response-dt);
  if(response&&!quiet.matches){
   const k=.102*Math.sin(response*Math.PI*3)*Math.sin(response*Math.PI);
   if(right)operator.head.rotation.x-=k;else operator.head.rotation.y+=k
  }
 }
 return {open,close,update,resize,get active(){return !panel.hidden},get phase(){return phase},pick(n){menu.children[n]?.click()}}
}
