import {scenarios,lines,volume,verdict} from './settling-state.mjs?v=lab46';
import {level,axis} from './settling-model.mjs?v=lab46';
import {X,Y,Z} from './lab-plan.mjs?v=lab42';
import * as T from './three.module.min.js';

export function settlingLesson({ui,operator,reception,play,quiet,exit,back,speak,hush}){
 const panel=document.createElement('div');
 panel.className='ho-card settle-panel';panel.hidden=true;
 panel.innerHTML=`<small>08   /   SETTLING LAB</small><h3>Read the layers</h3>
 <div class="sd-header"><strong></strong><span>1 L · Simulation</span></div>
 <div class="ho-name"><b>Nadia · Analyst</b><button class="ho-voice">Listen</button></div>
 <p aria-live="polite"></p>
 <label class="sd-track">Elapsed time <output></output>
 <input type="range" min="0" max="30" step="0.1" value="0" aria-label="Simulated minutes"></label>
 <label class="sd-track sd-mark" hidden>Gold marker <output></output>
 <input type="range" min="0" max="1000" step="50" value="700" aria-label="Settled volume in millilitres"></label>
 <div class="ho-choices"></div><div class="ho-status" role="status"></div>`;
 ui.append(panel);
 const find=s=>panel.querySelector(s),menu=find('.ho-choices'),message=find('.ho-status');
 const [timer,marker]=panel.querySelectorAll('input'),[elapsed,reading]=panel.querySelectorAll('output');
 // Project the real graduations into the overlay after each camera resize.
 const hit=document.createElement('div');hit.className='sd-glass';hit.hidden=true;
 hit.title='Drag on the cylinder to set the gold marker';ui.querySelector('.ho-counter').append(hit);
 const projected=new T.Vector3();
 function resize(cam){
  const pixel=(x,ml)=>{
   projected.set(X-2.12+.075,Y+level(ml),Z+2.75-x).project(cam);
   return [(1+projected.x)*ui.clientWidth/2,(1-projected.y)*ui.clientHeight/2]
  };
  const [left,top]=pixel(axis-.175,1000),[right,base]=pixel(axis+.076,0);
  Object.assign(hit.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(base-top)+'px'})
 }
 function place(y){
  const r=hit.getBoundingClientRect();if(!r.height||mode!=='read')return;
  marker.value=Math.round(Math.max(0,Math.min(1,(r.bottom-y)/r.height))*20)*50;marker.oninput()
 }
 hit.onpointerdown=e=>{e.preventDefault();marker.focus({preventScroll:true});hit.setPointerCapture(e.pointerId);place(e.clientY)};
 hit.onpointermove=e=>{if(hit.hasPointerCapture(e.pointerId))place(e.clientY)};
 const title=ui.querySelector('.ho-counter>b'),original=title.textContent;
 const wrist=new T.Quaternion(),aim=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,.06,.03));
 const target=new T.Vector3(),pose={press:target,grip:0,tilt:0};
 let i=0,sample,time=0,line=0,mode='',playing=false,mark=700,point=0;
 function say(n){
  line=n;find('p').textContent=lines[n];speak('settle',n)
 }
 find('.ho-voice').onclick=()=>{if(!play.sound.enabled)play.setSound(true);say(line)};
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;menu.append(b);return b
 }
 function stage(next){
  if(menu.contains(document.activeElement)||mode!==next&&document.activeElement===marker)ui.querySelector('.ho-close').focus({preventScroll:true});
  mode=next;ui.dataset.phase=mode;playing=false;menu.replaceChildren();message.textContent='';
  hit.hidden=marker.parentElement.hidden=mode!=='read';
  timer.parentElement.hidden=mode==='quiz'||mode==='done';
  panel.scrollTop=0
 }
 let tick=-1,lastMark=-1;
 function draw(){
  const tenth=Math.round(time*10);
  if(tenth!==tick){
   timer.value=time;elapsed.value=time.toFixed(1)+' / 30 min';tick=tenth
  }
  if(mark!==lastMark){marker.value=mark;reading.value=mark+' mL';lastMark=mark}
  reception.column.update(volume(sample,time),time,mode==='read'?mark:mode==='quiz'||mode==='done'?sample.end:null)
 }
 function sampleStart(){
  sample=scenarios[i++%scenarios.length];time=0;mark=700;point=0;
  find('strong').textContent='Sample '+sample.name;
  stage('watch');say(0);controls();draw()
 }
 function controls(){
  const toggle=button('Start clock',()=>{
   playing=!playing;toggle.textContent=playing?'Pause':'Resume';
   if(playing&&line===0)say(1)
  });
  button('Jump to 30 min',()=>seek(30))
 }
 function seek(value){
  time=value;
  if(time>=30&&mode!=='read'){
   time=30;stage('read');say(2);play.sound.fx.beep();
   button('Check reading',check);message.textContent='Drag on the cylinder or use the slider.'
  }else if(time<30&&mode!=='watch'){
   stage('watch');controls();say(1)
  }
  draw()
 }
 timer.oninput=()=>{
  if(mode==='watch'){playing=false;menu.firstChild.textContent='Resume'}
  seek(+timer.value)
 };
 marker.oninput=()=>{mark=+marker.value;message.textContent='';draw()};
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
    button('Try another sample',sampleStart);button('Sample reception',back);button('Back to lab',exit)
   })
  }
 }
 function open(){
  panel.hidden=false;title.textContent='08  /  SETTLING COLUMN';ui.setAttribute('aria-label','Settling simulation');
  reception.settling(true);sampleStart()
 }
 function close(){
  hush();hit.hidden=true;panel.hidden=true;mode='';playing=false;operator.gazeX=operator.gazeY=null;
  title.textContent=original;ui.setAttribute('aria-label','Sample handover');reception.settling(false)
 }
 function update(dt,clock){
  if(playing)seek(Math.min(30,time+dt*3));
  const ml=volume(sample,time);
  const follow=mode==='watch'&&time>0||mode==='read';
  point+=((follow?1:0)-point)*(1-Math.exp(-dt*6));
  operator.g.position.set(-2.365,0,2.75-.184+.053*point);
  operator.g.rotation.y=-Math.PI/2-.19*point;
  operator.voiceLevel=operator.talkingNow&&play.sound.enabled?play.sound.amplitude():0;
  operator.gazeX=.004*point;operator.gazeY=-.003*point*(1-ml/1300);
  target.set(X-2.157,Y+level(ml)+.002,Z+2.75+.006);
  pose.grip=point;pose.tilt=-.6+.52*ml/1000;
  operator.pose(clock,0,'guide',clock,pose);
  const palm=operator.hands[1];palm.parent.getWorldQuaternion(wrist);
  palm.quaternion.slerp(wrist.invert().multiply(aim),point);
  if(!quiet.matches)operator.head.rotation.x+=.035*Math.sin(clock*3.2)*(1-point)
 }
 function inspect(element,y){
  if(element===hit)place(y)
 }
 return {open,close,update,resize,inspect,get active(){return !panel.hidden},get mode(){return mode},pick(n){menu.children[n]?.click()}}
}
