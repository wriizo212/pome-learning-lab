import {shiftTicket,saveHandover,displayReading} from './handover-state.mjs?v=lab49';
import {voiceURL} from './voice-index.mjs?v=lab56';
import * as T from './three.module.min.js';
import {cases,tests,initial,resolve,next,simulate,assets} from './shift-cases.mjs?v=shift41';
import {tablet} from './shift-tablet.mjs?v=lab84';

import {learner,store} from './learner.mjs?v=lab118';
import {progress} from './skills.mjs?v=lab75';

const key='pome.field-shift.v1';
function read(){
 try{
  const s=JSON.parse(store.getItem(key));
  if(s&&cases[s.index]&&Object.keys(initial()).every(k=>Array.isArray(initial()[k])?Array.isArray(s[k]):typeof s[k]===typeof initial()[k]))return s
 }catch{}
 return initial()
}
export function fieldShift(env){
 const {scene,view,canvas,visitor,play,weather,world,adventure}=env;
 let facility=null,s=read(),studio,version=0,elapsed=0,active=false,saved=true;
 const u={page:0,metric:0,scale:0,msg:'',quiz:null,measuring:false,reset:false};
 const frame=canvas.closest('.reactor-frame');
 const panel=document.createElement('dialog'),launch=document.createElement('button'),watch=document.createElement('button');
 panel.className='sh-dialog';panel.setAttribute('aria-label','POME Lab engineer tablet');
 launch.className='shift-launch';launch.innerHTML='<i>◈</i> <span><b>Field Shift</b><small>Career missions · Lab · Plant builder</small></span><strong>Open tablet ↗</strong>';
 view.querySelector('.voy-launch').after(launch);
 watch.className='sh-watch';watch.hidden=true;frame.append(watch);view.append(panel);
 const marker=new T.Group(),gold=new T.MeshBasicMaterial({color:0xffc545});
 const ring=new T.Mesh(new T.TorusGeometry(.34,.022,8,40),gold);
 ring.rotation.x=Math.PI/2;const arrow=new T.Mesh(new T.ConeGeometry(.11,.21,6),gold);
 arrow.rotation.z=Math.PI;marker.add(ring,arrow);marker.visible=false;scene.add(marker);
 const target=()=>s.stage==='sample'?[1.62,2.22]:[5.75,2.35];
 const isField=()=>s.stage==='sample'||s.stage==='bench';
 const incident=()=>!['brief','debrief'].includes(s.stage);
 const climate=sky=>weather.set(sky,incident(),incident()&&s.index===0);
 let voiceBtn=null,speaking=false;
 const clip=index=>voiceURL([cases[s.index].brief,cases[s.index].log,cases[s.index].meter][index].split(' • ').at(-1));
 function stopVoice(){
  if(speaking){speaking=false;play.sound.hush()}
  if(voiceBtn?.isConnected)voiceBtn.textContent=voiceBtn.dataset.label;
  voiceBtn=null
 }
 function listen(index,btn){
  const same=voiceBtn&&voiceBtn===btn;stopVoice();if(same)return;
  const url=clip(index);if(!url)return;
  if(!play.sound.enabled)play.setSound(true);
  if(btn){voiceBtn=btn;btn.dataset.label=btn.textContent;btn.textContent='Ⅱ Stop audio'}
  // Same path as every other voice: one speaker at a time, one level, and the next report is ready.
  speaking=true;
  play.sound.narrate(url,on=>{if(!on&&speaking){speaking=false;stopVoice()}},()=>{speaking=false;stopVoice();const o=panel.querySelector('output');if(o)o.textContent='Audio unavailable. The transcript is shown on your tablet.'});
  if(index<2)play.sound.warm(clip(index+1))
 }
 function persist(){
  facility?.refreshLog();
  try{store.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
 }
 function paint(msg=''){
  stopVoice();const gen=++version;
  u.measuring=false;u.msg=msg||(!saved?'Storage unavailable. Export your results before leaving.':'');
  studio?.clear();u.skills=progress(store);panel.innerHTML=tablet(s,u,env);
  const host=panel.querySelector('.sh-mount');
  if(!host)return;
  import('./shift-studio.mjs?v=shift41').then(({studio:make})=>{
   if(gen!==version||!panel.open)return;
   studio??=make();
   if(u.page===1)studio.mount(host,'lab',u.metric,s.lab.includes(u.metric),s.lab.includes(u.metric)?cases[s.index].readings[u.metric]:null);
   if(u.page===3)studio.mount(host,'micro',u.scale);
   if(u.page===4)studio.mount(host,'plant',s.chain)
  }).catch(()=>{host.textContent='3D preview unavailable. The controls and notebook still work.'})
 }
 // A detached copy of the front page, so its first paint can be rehearsed while loading.
 function preview(){
  const page=panel.cloneNode(false);page.innerHTML=tablet(s,{...u,page:0,quiz:null,reset:false},env);return page
 }
 function show(page=0,msg=''){
  if(view.hidden||adventure.active)return;
  facility?.finishTalk();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  view.querySelector('.tips3d button')?.click();
  u.page=page;u.quiz=null;u.reset=false;
  if(!panel.open)panel.showModal();paint(msg)
 }
 function close(){
  stopVoice();++version;studio?.clear();u.measuring=false;
  if(panel.open)panel.close();
  canvas.focus({preventScroll:true})
 }
 launch.onclick=()=>show();panel.oncancel=e=>{e.preventDefault();close()};
 function go(){
  facility?.returnToPlant();
  close();if(!visitor.isWalking())visitor.selectRole(0);
  if(s.stage==='bench'&&!visitor.held){world.equip(visitor.player,'bottle');visitor.setHeld('bottle');shiftBottle=true}
  frame.scrollIntoView({block:'center'});canvas.focus({preventScroll:true});
  const [x,z]=target();
  visitor.look(visitor.viewHeading-Math.atan2(visitor.position.x-x,visitor.position.z-z),0)
 }
 const distance=()=>{const [x,z]=target();return Math.hypot(visitor.position.x-x,visitor.position.z-z)};
 const near=()=>distance()<.79&&visitor.position.z>1.84&&visitor.position.z<2.85;
 let shiftBottle=false;
 function release(){
  if(shiftBottle&&visitor.held==='bottle')visitor.setHeld(null);
  shiftBottle=false
 }
 visitor.on('role-change',release);
 function collect(own){
  if(s.stage!=='sample')return;
  s.stage='bench';persist();
  if(own&&!visitor.held){world.equip(visitor.player,'bottle');visitor.setHeld('bottle');shiftBottle=true}
 }
 function bench(){
  if(s.stage!=='bench')return;
  release();s.stage='lab';persist();u.metric=0;show(1,'Bottle logged. Select an instrument and take a reading.')
 }
 canvas.addEventListener('sample-filled',e=>{if(e.detail==='aeration')collect(false)});
 canvas.addEventListener('sample-tested',e=>{if(e.detail==='aeration')bench()});
 function interact(){
  if(!isField()||!visitor.isWalking()){show(s.stage==='lab'?1:['detect','respond'].includes(s.stage)?5:0);return}
  if(visitor.busy())return;
  if(!near()){go();return}
  const sample=s.stage==='sample',actor=visitor.player;
  visitor.faceTowards(sample?1.62:5.75,sample?1.05:1.74);
  world.equip(actor,sample?'dipper':'probe');world.equip(actor,'bottle');
  visitor.act(sample?'dip':'test',sample?5.7:4.9,()=>{
   if(sample){play.sound.fx.splash();collect(true)}
   else{play.sound.fx.beep();bench()}
  });
  canvas.focus({preventScroll:true})
 }
 watch.onclick=interact;
 canvas.addEventListener('keydown',e=>{
  if(e.repeat||adventure.active||panel.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='KeyT'){e.preventDefault();show()}
  if(e.code==='KeyG'&&!e.defaultPrevented&&incident()){e.preventDefault();interact()}
 });
 const cursor=document.createElement('i');cursor.className='sh-cursor';
 visitor.setHandControl((cmd,x,y)=>{
  if(facility?.intake?.active){facility.intake.hand(cmd,x,y);return true}
  if(facility?.machine?.active){facility.machine.hand(cmd,x,y);return true}
  if(facility?.scope?.active){facility.scope.hand(cmd,x,y);return true}
  if(!panel.open){
   if(!adventure.active&&cmd==='inspect'&&facility?.interact())return true;
   if(!adventure.active&&cmd==='inspect'&&isField()&&visitor.isWalking()&&near()){interact();return true}
   return false
  }
  if(cmd==='hideAim')cursor.remove();
  if(cmd==='inspect'||cmd==='aim'){
   const box=panel.getBoundingClientRect(),px=box.left+x*box.width,py=box.top+y*box.height;
   if(cmd==='aim'){panel.append(cursor);cursor.style.left=px+'px';cursor.style.top=py+'px'}
   else{
    const hit=document.elementFromPoint(px,py)?.closest('button[data-do]');
    if(hit&&panel.contains(hit)&&!['print','csv','new','confirm'].includes(hit.dataset.do))hit.click()
   }
  }
  return true
 });
 function report(){
  const rows=[['Learner','Activity','Result','Notes']],who='Learner '+learner.slot;
  tests.forEach(([q],i)=>rows.push([who,q,s.pre[i]===undefined?'':+s.pre[i],s.post[i]===undefined?'':'Exit '+Number(s.post[i])]));
  for(const h of s.history)rows.push([who,cases[h.id].title,h.errors+(h.errors===1?' retry':' retries'),h.date]);
  for(const r of s.signoffs||[])rows.push([who,'Sample handover',r.id,displayReading(r.metric,r.value)]);
  for(const p of s.plans)rows.push([who,'Design',simulate(p).cod+' mg/L',p.map(i=>assets[i][0]).join(' -> ')]);
  const text=rows.map(row=>row.map(v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));a.download='POME-shift.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 // Print the report in normal document flow so modal height never clips pages.
 let paper;
 window.addEventListener('beforeprint',()=>{
  if(!panel.open||u.page!==6||u.quiz||paper)return;
  paper=document.createElement('section');paper.className='sh-paper';
  const heading=document.createElement('h1');heading.textContent='POME Lab   /   Field Shift';
  paper.append(heading,panel.querySelector('main').cloneNode(true));document.body.append(paper)
 });
 window.addEventListener('afterprint',()=>{paper?.remove();paper=null});
 panel.oninput=e=>{if(e.target.matches('input')){s.name=e.target.value.slice(0,24);persist()}};
 panel.onclick=e=>{
  const button=e.target.closest('[data-do]');if(!button)return;
  const [,cmd,v]=button.dataset.do.match(/^([a-z]+)(\d*)$/),i=Number(v);
  let msg='';
  if(cmd==='back'){close();frame.scrollIntoView({block:'center'});return}
  if(cmd==='tab'){show(i);return}
  if(cmd==='pre'||cmd==='post')u.quiz=cmd;
  if(cmd==='later')u.quiz=null;
  if(cmd==='answer'&&u.quiz){
   const a=s[u.quiz];a.push(i===0);
   if(a.length===tests.length){u.page=u.quiz==='post'?6:0;msg=u.quiz==='pre'?'Entry check saved. You can start your field round.':'Exit check saved.';u.quiz=null}
  }
  if(cmd==='sky'){climate(['day','rain','dusk'][i]);msg='Weather changed. Return to the plant to see it.'}
  if(cmd==='start'){
   s.stage='sample';persist();climate(cases[s.index].sky);play.sound.fx.alarm();go();return
  }
  if(cmd==='visit'){close();facility.visit();return}
  if(cmd==='field'){go();return}
  if(cmd==='radio'){close();frame.scrollIntoView({block:'center'});play.radio(i);return}
  if(cmd==='fly'){close();view.querySelector('.voy-launch').click();return}
  if(cmd==='meter')u.metric=i;
  if(cmd==='measure'&&s.stage==='lab'&&!u.measuring){
   const instrument=u.metric,gen=version;u.measuring=true;button.disabled=true;button.textContent='Reading…';
   studio?.mount(panel.querySelector('.sh-mount'),'lab',instrument,true);
   setTimeout(()=>{
    if(!panel.open||gen!==version)return;
    if(!s.lab.includes(instrument))s.lab.push(instrument);
    if(s.lab.length===3)s.stage='detect';
    play.sound.fx.beep();persist();paint('Reading saved in your notebook.')
   },1050);return
  }
  if(cmd==='voice'){listen(i,button);return}
  if(cmd==='log'||cmd==='dispatch'){
   if(!s.logs.includes(i))s.logs.push(i);
   u.page=5;persist();paint();
   if(cmd==='dispatch'||play.sound.enabled)listen(i+1,panel.querySelector('[data-do=voice'+(i+1)+']'));return
  }
  if(cmd==='cause'&&s.stage==='detect'&&s.logs.length===2){
   if(i===0){s.stage='respond';msg='That fits the evidence. Choose a response.'}
   else{s.mistakes++;msg='Recheck the crew records. Which explanation accounts for both observations?'}
  }
  if(cmd==='respond'&&s.stage==='respond'){
   if(i===0&&resolve(s)){climate('day');play.sound.fx.pickup();msg='Case resolved. The plant has returned to the baseline scene.'}
   else{s.mistakes++;msg='Check whether that response addresses the fault you identified.'}
  }
  if(cmd==='next'){next(s);u.metric=0}
  if(cmd==='scale')u.scale=i;
  if(cmd==='scan'){
   if(i===0&&!s.scan.includes(u.scale)){s.scan.push(u.scale);msg='Scan complete · +25 XP'}
   else msg='Study the field notes and try again.'
  }
  if(['pause','slow','xray'].includes(cmd)){
   const a=studio?.control(cmd,u.scale);if(!a)return;
   button.textContent=cmd==='pause'?(a.freeze?'Resume':'Freeze'):cmd==='slow'?(a.rate===1?'Slow motion':'Normal speed'):(a.xray?'Solid shell':'X-ray');return
  }
  if(cmd==='in'||cmd==='out'){studio?.zoom(cmd==='in'?-.8:.8);return}
  if(cmd==='unit'&&assets[i]&&!s.chain.includes(i))s.chain.push(i);
  if(cmd==='undo')s.chain.pop();
  if(cmd==='reset')s.chain=[];
  if(cmd==='save'&&!simulate(s.chain).issues.length){
   if(s.plans.some(p=>String(p)===String(s.chain)))msg='This layout is already in your record.';
   else{s.plans.push([...s.chain]);msg='Layout saved · +50 XP'}
  }
  if(cmd==='print'){window.print();return}
  if(cmd==='csv'){report();return}
  if(cmd==='new')u.reset=true;
  if(cmd==='cancel')u.reset=false;
  if(cmd==='confirm'&&u.reset){release();s=initial();u.reset=false;u.page=0;climate('day')}
  persist();paint(msg)
 };
 function update(dt){
  if(!active||!incident()||facility?.nearLab()){if(marker.visible)marker.visible=false;if(!watch.hidden)watch.hidden=true;return}
  const physical=isField()&&visitor.isWalking();
  marker.visible=physical;
  if(physical){
   const [x,z]=target();marker.position.set(x,.155,z);
   elapsed+=dt;arrow.position.y=.65+.075*Math.sin(elapsed*3.1)
  }
  const label=s.stage==='sample'?'Basin':s.stage==='bench'?'Field bench':s.stage==='lab'?'Open lab':'Case file';
  const text=physical?(visitor.busy()?'Working…':near()?'G · '+(s.stage==='sample'?'Collect sample':'Log bottle'):label+' · '+distance().toFixed(1)+' m · G to face'):'G · '+label;
  if(watch.said!==text)watch.textContent=watch.said=text;
  if(watch.hidden)watch.hidden=false
 }
 return {update,preview,setFacility(lab){facility=lab;lab.refreshLog()},
  log(){return (s.signoffs||[]).slice(-4).reverse().map(r=>r.id+'   '+displayReading(r.metric,r.value)+'   OK')},
  desk(){u.metric=0;show(s.stage==='detect'||s.stage==='respond'?5:1)},
  get stage(){return s.stage},
  ticket(){return shiftTicket(s,cases)},
  sign(task){if(!saveHandover(s,cases,task))return false;persist();return saved},
  get readings(){return s.lab},
  get sample(){return s.stage==='bench'||s.stage==='lab'},
  measure(index){
   if(s.stage==='bench'){release();s.stage='lab'}
   if(s.stage!=='lab')return null;
   if(!s.lab.includes(index))s.lab.push(index);
   if(s.lab.length===3)s.stage='detect';
   persist();return cases[s.index].readings[index]
  },
  inspect(index){u.metric=index;show(1)},
  get open(){return panel.open},sync(on){
  if(!on){if(panel.open)close();marker.visible=false;watch.hidden=true}
  if(on&&!active&&incident())climate(cases[s.index].sky);
  active=on
 }}
}
