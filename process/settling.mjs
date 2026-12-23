import {scenarios,lines,volume,verdict,pairCase} from './settling-state.mjs?v=lab49';
import {level,axis,pairAxes} from './settling-model.mjs?v=lab49';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';
import * as T from './three.module.min.js';

const topReach=.9,over=[0,.03,0];
export function settlingLesson({evidence,contact,light,ui,operator,reception,play,quiet,exit,back,speak,hush}){
 const panel=document.createElement('div');
 panel.className='ho-card settle-panel';panel.hidden=true;
 panel.innerHTML=`<small>08   /   SETTLING LAB</small><h3>Read the layers</h3>
 <div class="sd-header"><strong></strong><span>1 L · Simulation</span></div>
 <div class="ho-name"><b>Nadia · Analyst</b><button class="ho-voice">Listen</button></div>
 <p aria-live="polite"></p>
 <label class="sd-track">Elapsed time <output data-noi18n></output>
 <input type="range" min="0" max="30" step="0.1" value="0" aria-label="Simulated minutes"></label>
 <label class="sd-track sd-mark" hidden>Gold marker <output data-noi18n></output>
 <input type="range" min="0" max="1000" step="50" value="700" aria-label="Settled volume in millilitres"></label>
 <div class="ho-choices"></div><div class="ho-status" role="status"></div>`;
 ui.append(panel);
 const find=s=>panel.querySelector(s),menu=find('.ho-choices'),message=find('.ho-status');
 const [timer,marker]=panel.querySelectorAll('input'),[elapsed,reading]=panel.querySelectorAll('output');
 // Project the real graduations into the overlay after each camera resize.
 const hit=document.createElement('div');hit.className='sd-glass';hit.hidden=true;
 hit.title='Drag on the cylinder to set the gold marker';ui.querySelector('.ho-counter').append(hit);
 const projected=new T.Vector3();
 let dragRect=null;
 function resize(cam){
  dragRect=null;
  const pixel=(x,ml)=>{
   projected.set(X-2.12+.075,Y+level(ml),Z+2.75-x).project(cam);
   return [(1+projected.x)*deck.clientWidth/2,(1-projected.y)*deck.clientHeight/2]
  };
  badges.forEach((tag,n)=>{
   const [x,y]=pixel(pairAxes[n]-.036,-95);
   tag.style.left=x+'px';tag.style.top=y+'px'
  });
  const [left,top]=pixel(axis-.175,1000),[right,base]=pixel(axis+.076,0);
  Object.assign(hit.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(base-top)+'px'})
 }
 function place(y){
  const r=dragRect??=hit.getBoundingClientRect();if(!r.height||mode!=='read')return;
  const next=Math.round(Math.max(0,Math.min(1,(r.bottom-y)/r.height))*20)*50;
  if(next!==mark){marker.value=next;marker.oninput()}
 }
 hit.onpointerdown=e=>{e.preventDefault();marker.focus({preventScroll:true});hit.setPointerCapture(e.pointerId);dragRect=null;place(e.clientY)};
 hit.onlostpointercapture=()=>{dragRect=null};
 hit.onpointermove=e=>{if(hit.hasPointerCapture(e.pointerId))place(e.clientY)};
 const deck=ui.querySelector('.ho-counter');
 const badges=pairAxes.map((x,n)=>{
  const b=document.createElement('button');b.className='sd-sample';b.hidden=true;
  b.onclick=()=>{if(mode==='predict')predict(n)};
  deck.append(b);return b
 });
 const chart=document.createElement('div');chart.className='sd-chart';chart.hidden=true;
 menu.before(chart);
 let pair=null,pairNo=0,prediction=-1,elapsedPair=0;
 function setPair(dual){
  reception.twin.stand.visible=dual;
  reception.column.stand.position.x=dual?pairAxes[0]-axis:0;
  reception.twin.stand.position.x=pairAxes[1]-axis;
  for(const tag of badges)tag.hidden=!dual;
  panel.classList.toggle('dual',dual);
  if(!dual)pair=null
 }
 const title=ui.querySelector('.ho-counter>b'),original='07 \u00a0 / \u00a0 SAMPLE RECEPTION';
 const fingers={flat:[1,1],point:0,wrap:0},pose={grip:0,tilt:0,desk:fingers};
 let i=0,sample,time=0,line=0,mode='',playing=false,mark=700,point=0,gazeML=1000,response=0,affirm=false;
 function say(n){
  if([3,4,5,9,10,11].includes(n)){response=1;affirm=n!==5&&n!==9}
  line=n;find('p').textContent=lines[n];speak('settle',n);if(response===1)operator.react(affirm?'good':'fix');
  const next=[1,2,3,4,0,2,7,8,9,10,6,6][n];
  play.sound.warm(new URL('./cast/settle-'+next+'.mp3',import.meta.url))
 }
 find('.ho-voice').onclick=()=>{if(!play.sound.enabled)play.setSound(true);say(line)};
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.append(b);return b
 }
 function stage(next){
  if(menu.contains(document.activeElement)||mode!==next&&document.activeElement===marker)ui.querySelector('.ho-close').focus({preventScroll:true});
  mode=next;ui.dataset.phase=mode;playing=false;menu.replaceChildren();message.textContent='';
  hit.hidden=marker.parentElement.hidden=mode!=='read';
  timer.parentElement.hidden=!['watch','read','race','gap'].includes(mode);
  chart.hidden=mode!=='report';
  for(const b of badges)b.disabled=mode!=='predict';
  panel.scrollTop=0
 }
 let tick=-1,lastMark=-1;
 const timeText=document.createTextNode(''),readText=document.createTextNode('');
 elapsed.append(timeText);reading.append(readText);
 function draw(){
  const tenth=Math.round(time*10);
  if(tenth!==tick){
   timer.value=time;timeText.data=(tenth/10).toFixed(1)+' / 30 min';tick=tenth
  }
  if(mark!==lastMark){if(+marker.value!==mark)marker.value=mark;readText.data=mark+' mL';lastMark=mark}
  if(pair){
   const a=volume(pair.left,time),b=volume(pair.right,time);
   reception.column.update(a,time,time===30?a:null);
   reception.twin.update(b,time,time===30?b:null);return
  }
  reception.column.update(volume(sample,time),time,mode==='read'?mark:mode==='quiz'||mode==='done'?sample.end:null)
 }
 function sampleStart(){
  setPair(false);title.textContent='08  /  SETTLING COLUMN';
  find('h3').textContent='Read the layers';
  sample=scenarios[i++%scenarios.length];time=0;mark=700;point=0;
  find('strong').textContent='Sample '+sample.name;
  stage('watch');say(0);controls();draw()
 }
 function controls(){
  const toggle=button('Start clock',()=>{
   playing=!playing;toggle.textContent=playing?'Pause':'Resume';
   if(playing&&line===0)say(1)
  });
  button('Jump to 30 min',()=>seek(30));
  button('Compare two samples',compare).className='sd-compare'
 }
 function seek(value){
  time=value;
  if(pair){
   if(time>=30&&mode!=='gap')askGap();
   else if(time<30&&mode==='gap')pairControls(false);
   draw();return
  }
  if(time>=30&&mode!=='read'){
   time=30;stage('read');say(2);play.sound.fx.beep();
   button('Check reading',check);message.textContent='Drag on the cylinder or use the slider.'
  }else if(time<30&&mode!=='watch'){
   stage('watch');controls();say(1)
  }
  draw()
 }
 timer.oninput=()=>{
  if((mode==='watch'||mode==='race')&&playing){playing=false;menu.firstChild.textContent='Resume'}
  seek(+timer.value)
 };
 marker.oninput=()=>{if(mark===+marker.value)return;mark=+marker.value;if(message.textContent)message.textContent='';draw()};
 function check(){
  const result=verdict(sample,time,mark);
  if(result!=='ok'){
   say(5);message.textContent=result==='lower'?'Move the marker down.':'Move the marker up.';return
  }
  stage('quiz');draw();play.sound.fx.success();say(3);
  const answers=['Settled layer volume','Dissolved pollutant level','Safe water for discharge'];
  for(let j=0;j<3;j++){
   const n=(j+i)%3;
   const b=button(answers[n],()=>{
    if(n!==0){
     b.classList.add('miss');message.textContent=n===1?'The scale measures volume, not concentration.':'Appearance alone cannot confirm discharge quality.';return
    }
    stage('done');say(4);draw();play.sound.fx.success();
    find('strong').textContent=mark+' mL · '+mark/10+'%';
    message.textContent=mark+' mL out of 1,000 mL at 30 min. Practice only.';
    button('Try another sample',sampleStart);button('Sample reception',back);button('Back to lab',exit);button('Compare two samples',compare).className='sd-compare'
   })
  }
 }
 function compare(){
  pair=pairCase(pairNo++);prediction=-1;time=0;elapsedPair=0;setPair(true);
  title.textContent='08  /  SIDE BY SIDE';find('h3').textContent='Predict the smaller layer';
  find('strong').textContent=pair.left.name+'  vs  '+pair.right.name;
  stage('predict');say(6);
  [pair.left,pair.right].forEach((item,n)=>{
   badges[n].textContent='Sample '+item.name;
   badges[n].classList.remove('chosen');
   button('Sample '+item.name,()=>predict(n))
  });
  button('Single sample',sampleStart);draw()
 }
 function predict(n){
  if(document.activeElement===badges[n])ui.querySelector('.ho-close').focus({preventScroll:true});
  evidence.begin([pair.left.name,pair.right.name]);evidence.predict('settle',(n?pair.right:pair.left).name);
  prediction=n;badges[n].classList.add('chosen');play.sound.fx.click();
  pairControls(true);say(7)
 }
 function pairControls(run){
  stage('race');playing=run;find('h3').textContent='Compare at the same time';
  const toggle=button(run?'Pause':'Resume',()=>{playing=!playing;toggle.textContent=playing?'Pause':'Resume'});
  button('Jump to 30 min',()=>seek(30));button('Restart prediction',()=>{pairNo--;compare()});
  message.textContent='Your prediction · Sample '+(prediction?pair.right:pair.left).name
 }
 function askGap(){
  stage('gap');find('h3').textContent='Find the difference';say(8);play.sound.fx.beep();
  pair.options.forEach(value=>{
   const b=button(value+' mL',()=>{
    if(value!==pair.gap){
     b.classList.add('miss');evidence.miss('settle');say(9);message.textContent='Each small division is 50 mL.';return
    }
    report()
   })
  })
 }
 function report(){
  stage('report');play.sound.fx.success();say(prediction===pair.correct?10:11);
  evidence.finish('settle',{names:[pair.left.name,pair.right.name],values:[pair.left.end,pair.right.end],answer:pair.gap,comment:'settle-'+line});
  const small=pair.correct?pair.right:pair.left,large=pair.correct?pair.left:pair.right;
  find('h3').textContent='Sample '+small.name+' settled lower';
  find('strong').textContent=large.end+' − '+small.end+' = '+pair.gap+' mL';
  message.textContent=prediction===pair.correct?'Your prediction matched.':'Your prediction differed. Compare the curves.';
  const path=s=>Array.from({length:61},(_,k)=>(k?'L':'M')+(8+4*k)+' '+(5+(1000-volume(s,k/2))*.055).toFixed(2)).join(' ');
  chart.innerHTML='<svg class="sd-plot" viewBox="0 0 256 64" aria-hidden="true"><path d="M8 5V60H248M8 32H248" stroke="#498485" fill="none"/>'+
   '<path d="'+path(pair.left)+'" stroke="#86ebdc" fill="none" stroke-width="2.5"/>'+
   '<path d="'+path(pair.right)+'" stroke="#ffd277" fill="none" stroke-width="2.5" stroke-dasharray="5 2"/></svg>'+
   '<div><b>'+pair.left.name+' · '+pair.left.end+' mL</b><span>0 → 30 min</span><b>'+pair.right.name+' · '+pair.right.end+' mL</b></div>';
  button('09 · Test both with light',()=>light(pair.left,pair.right)).className='sd-light';button('Compare next pair',compare);button('Single sample',sampleStart);button('Back to lab',exit)
 }
 function open(dual=false,names=null){
  // A repeat from the evidence book or the viva starts at that very pair.
  if(names)for(let k=0;k<6;k++){const p=pairCase(k);if(names.includes(p.left.name)&&names.includes(p.right.name))pairNo=k}
  panel.hidden=false;title.textContent='08  /  SETTLING COLUMN';ui.setAttribute('aria-label','Settling simulation');
  reception.settling(true);if(dual)compare();else sampleStart()
 }
 function close(){
  dragRect=null;hush();setPair(false);hit.hidden=true;panel.hidden=true;mode='';response=0;gazeML=1000;point=0;playing=false;operator.gazeX=operator.gazeY=null;
  title.textContent=original;ui.setAttribute('aria-label','Sample handover');reception.settling(false)
 }
 function update(dt,clock){
  if(playing)seek(Math.min(30,time+dt*3));
  if(pair)elapsedPair+=dt;
  const ml=volume(pair?pair.right:sample,time);
  // Track an abrupt seek with a smooth arm follow-through while keeping the
  // actual volume, ruler and quiz response synchronous with the slider.
  gazeML+= (ml-gazeML)*(quiet.matches?1:1-Math.exp(-dt*13));
  response=Math.max(0,response-dt*1.05);
  const follow=mode==='watch'&&time>0||mode==='read'||mode==='race'||mode==='gap';
  point+=((follow?1:0)-point)*(1-Math.exp(-dt*6));
  const centre=(pair ? .395 : .19)+.015*point;
  operator.g.position.set(-2.365+.045*point,0,2.75-centre);
  operator.g.rotation.y=-Math.PI/2-.19*point;
  play.sound.voice(operator,operator.talkingNow);
  const glance=pair&&!quiet.matches ? .5+.5*Math.sin(elapsedPair*1.75) : 0;
  operator.gazeX=.004*point+.002*glance;operator.gazeY=-.003*point*(1-ml/1300);
  fingers.point=T.MathUtils.smoothstep(point,.1,.6);pose.grip=point;pose.tilt=-.6+.52*gazeML/1000;
  operator.pose(clock,0,'guide',clock,pose);
  operator.head.rotation.y-=.16*glance;
  if(response&&!quiet.matches){
   const a=.115*Math.sin(response*3*Math.PI)*Math.sin(response*Math.PI);
   if(affirm)operator.head.rotation.x-=a;else operator.head.rotation.y+=a
  }
  operator.torso.rotation.z+=.024*point;
  // The index pad rests on the glass at the boundary. Above comfortable reach it
  // points from just off the glass and lands as the layer comes down.
  const boundary=level(gazeML),y=Math.min(boundary,topReach),off=.03*T.MathUtils.smoothstep(boundary,topReach-.004,topReach+.035);
  contact.touch(0,contact.rest(0,Math.min(.43,centre+.12)));
  contact.touch(1,contact.rest(1,centre-.1),contact.glass(pair?pairAxes[1]:axis,y,.0669+off),point,1,over);
  if(!quiet.matches)operator.head.rotation.x+=.035*Math.sin(clock*3.2)*(1-point)
 }
 function inspect(element,y){
  if(element===hit)place(y)
 }
 return {open,close,update,resize,inspect,get active(){return !panel.hidden},get mode(){return mode},pick(n){menu.children[n]?.click()}}
}
