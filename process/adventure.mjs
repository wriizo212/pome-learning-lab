import * as T from './three.module.min.js';
import {flightWorld} from './flight-world.mjs?v=shift34';
import {skiff} from './skiff.mjs?v=shift34';
import {pilotConsole} from './pilot.mjs?v=shift35';
import {route,samples,tests,launch} from './voyage.mjs?v=shift34';

const clamp=T.MathUtils.clamp;
const sum=a=>a.filter(Boolean).length;
function shuffle(keys){
 const a=keys.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const intro='Hey, Captain! I’m Mira. Ready to follow a drop of mill wastewater? Let’s start with three quick questions.|Hai, kapten! Saya Mira. Jom ikut perjalanan air sisa kilang. Sebelum tu, cuba jawab tiga soalan ringkas.';
const topics=['Screening|Penapisan','Microbes & energy|Mikrob dan tenaga','Water quality|Kualiti air'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const vector=a=>new T.Vector3(...a);
export function createAdventure({view,canvas,scene,camera,renderer,visitor,play,integrated,toggle,molecules,environment}){
 const launchBtn=document.createElement('button'),panel=document.createElement('dialog'),sound=play.sound;
 const anchor=document.createComment('reactor canvas');
 launchBtn.className='voy-launch';launchBtn.id='adventure';panel.className='voy';
 for(const el of [launchBtn,panel])el.setAttribute('data-noi18n','');
 view.prepend(launchBtn);document.body.append(panel);
 const lang=()=>window.pomeLang?.()==='en'?0:1;
 let language=lang();
 const tr=(v,i=language)=>v.split('|')[i]||v.split('|')[0];
 function banner(){
  launchBtn.innerHTML='<span class="voy-logo">✧</span><span><strong>Adventure · Aqua One</strong><small>'+tr('Pilot the craft • Hands, keyboard or touch|Kawal kapal • Tangan, papan kekunci atau sentuhan',lang())+'</small></span><b>'+tr('Launch|Mula',lang())+' ↗</b>'
 }
 banner();window.addEventListener('pome-lang',banner);
 panel.innerHTML='<div class="voy-top"><strong>✧ AQUA ONE</strong><div class="voy-tools"></div></div><div class="voy-view"><div class="voy-drag"></div><div class="voy-location"></div><div class="voy-scans"></div><div class="voy-tip"></div><div class="voy-progress"></div></div><div class="voy-dock"><div class="voy-talk"><div class="voy-name"></div><div class="voy-caption" aria-live="polite"></div></div><div class="voy-choices"></div></div>';
 const el=k=>panel.querySelector('.voy-'+k);
 const btn=(id,label,cls='')=>'<button type="button" data-voy="'+id+'" class="'+cls+'">'+label+'</button>';
 const main=(id,label)=>btn(id,tr(label),'voy-main');
 let world,pilot,manual=false,free=false,hud,old,state,stops,idx,q,choices,wrong,pre,post,scans,first=false,paused=false,muted=false;
 let clock=0,talking=false,speechId=0,line='',mood=0,flight=null,heading=0,pitch=0,bank=0,pointer=null,hiddenLabels=[];
 const pos=new T.Vector3(),aim=new T.Vector3(),forward=new T.Vector3(),synth=window.speechSynthesis;
 function hush(){speechId++;talking=false;sound.hush()}
 function clip(){
  if(state==='intro')return 'intro';
  if(state==='pre'||state==='post')return state+q;
  if(state==='done')return sum(post)===3?'perfect':'review';
  if(state==='fly'&&free&&pilot.running)return 'free';
  return ({fly:'fly',learn:'say',ask:'extra',scan:wrong?'hint':'ask',correct:'why'})[state]+idx
 }
 function voiceURL(key){return new URL('./mira/'+(language?'ms':'en')+'/'+key+'.mp3?v=shift34',import.meta.url)}
 function ahead(){
  if(state==='intro')return ['free','pre0'];
  if(state==='pre'||state==='post')return q<2?[state+(q+1)]:state==='pre'?['fly0']:['perfect','review'];
  if(state==='fly'&&!free)return ['say'+idx];
  if(state==='learn')return ['extra'+idx,'ask'+idx];
  if(state==='ask')return ['ask'+idx];
  if(state==='scan')return ['why'+idx,'hint'+idx];
  if(state==='correct')return idx+1<stops.length?['fly'+(idx+1)]:['post0'];
  return []
 }
 function speak(){
  hush();if(paused||muted)return;
  const id=speechId,url=voiceURL(clip());
  sound.narrate(url,value=>{
   if(id!==speechId)return;
   talking=value;
   if(value)for(const key of ahead())sound.warm(voiceURL(key))
  },()=>{if(id===speechId)fallback()})
 }
 function fallback(){
  if(!synth||!window.SpeechSynthesisUtterance)return;
  const tag=language?'ms':'en',voices=synth.getVoices(),voice=voices.find(v=>v.lang.startsWith(tag))||voices.find(v=>v.lang.startsWith('en'));
  const useBM=language&&voice?.lang.startsWith('ms'),id=speechId;
  if(language&&!useBM)el('name').querySelector('b').textContent='◉ MIRA · Suara EN';
  const utter=new SpeechSynthesisUtterance(tr(line,useBM?1:0).replace(/UASB/g,'U A S B').replace(/POME/g,'Pome'));
  utter.lang=voice?.lang||'en-US';if(voice)utter.voice=voice;
  utter.pitch=1;utter.rate=.98;
  utter.onstart=()=>{if(id===speechId)talking=true};
  utter.onend=utter.onerror=()=>{if(id===speechId)talking=false};
  synth.speak(utter)
 }
 function tools(){
  el('tools').innerHTML=btn('view',first?'1P → 3P':'3P → 1P')+btn('centre','◎ '+tr(pilot?.running?'Align|Jajar':'Centre|Pusat'))+btn('pause',paused?tr('▶ Resume|▶ Sambung'):tr('Ⅱ Pause|Ⅱ Jeda'))+btn('sound',muted?tr('Sound off|Senyap'):tr('Sound on|Bunyi'))+btn('lang',language?'EN':'BM')+btn('exit',tr('Exit ×|Keluar ×'));
  panel.lang=language?'ms':'en';panel.setAttribute('aria-label','Adventure · Aqua One');
  el('name').innerHTML='<b>◉ MIRA · '+tr('AI voice|Suara AI')+'</b>'+btn('repeat',tr('↻ Replay voice|↻ Ulang suara'));
  el('tip').textContent=tr('Drag to look around|Seret untuk melihat sekitar');
  for(const key of ['scans','dock'])el(key).inert=paused
 }
 function paint(replay=true){
  tools();const stop=stops[idx];let title='',actions='',prompt='',note='';
  mood=0;hud.scan(null);el('scans').replaceChildren();
  const stage=String(idx+1).padStart(2,'0')+' / '+stops.length;
  if(state==='intro'){
   title='Adventure · Aqua One';line=intro;
   prompt=tr('Inlet → Treated water  •  '+stops.length+' stops  •  Enlarged particles, illustrative journey|Salur masuk → Air terawat  •  '+stops.length+' hentian  •  Zarah dibesarkan untuk ilustrasi');
   actions=main('mission','Pilot mission →|Misi juruterbang →')+btn('free',tr('Free flight|Terbang bebas'))+btn('start',tr('Mira • Auto'))
  }else if(state==='pre'||state==='post'){
   const before=state==='pre',test=tests[q][before?0:1];line=test[0];
   title=tr(before?'Before flight|Sebelum terbang':'Final check|Semakan akhir')+' · '+(q+1)+' / 3';
   actions=choices.map(i=>btn('answer'+i,tr(test[i]))).join('')
  }else if(state==='done'){
   const n=sum(post);mood=n===3?1:0;title=tr('Mission report|Laporan misi');
   line=n===3?'Fantastic, captain! You can explain all three ideas. Tell a friend why clear water still needs testing.|Hebat, kapten! Anda menguasai ketiga-tiga konsep. Terangkan kepada rakan mengapa air jernih masih perlu diuji.':'All stations scanned! Look at the topics marked for review. Try explaining them in your own words.|Semua stesen diimbas! Ulang kaji topik yang ditanda. Cuba terangkan dengan ayat sendiri.';
   prompt=tr('Before → After|Sebelum → Selepas')+'  '+sum(pre)+'/3 → '+n+'/3   ·   '+tr('First scans|Imbasan pertama')+'  '+sum(scans)+'/'+stops.length;
   note=topics.map((v,i)=>(post[i]?'✓ ':'↻ ')+tr(v)).join('  ·  ');
   if(n<3)note+='<br>'+post.map((ok,i)=>ok?'':tr(tests[i][1][1])).filter(Boolean).join(' • ');
   actions=btn('again',tr('Fly again|Terbang lagi'))+main('exit','Return to model|Kembali ke model')
  }else{
   title=stage+'  ·  '+tr(stop.title);
   if(state==='fly'){
    line=stop.fly;
    if(pilot.running){
     prompt=tr(matchMedia('(pointer:coarse),(max-width:900px)').matches?'Left stick to fly • Drag to steer • ↑ ↓ altitude • » boost • ■ brake|Kayu bedik kiri untuk terbang • Seret untuk membelok • ↑ ↓ ketinggian • » pecut • ■ brek':'WASD • E ↑ Q ↓ • Shift » • F align • Drag to steer|WASD • E ↑ Q ↓ • Shift » • F jajar • Seret untuk membelok');
     if(free){
      line='You’re flying! Pick a station and tap Align. Want to steer with your hand? Tap Hands.|Sekarang, kapten yang pandu! Pilih stesen dan tekan Jajar. Nak guna kamera? Tekan Tangan.';
      actions=btn('waypoint',tr('Next beacon|Sasaran lain'))+main('again','Back to base|Balik ke pangkalan')
     }else actions=btn('assist',tr('Mira • Auto'))+main('arrive','Dock ↓|Berlabuh ↓')
    }else actions=btn('takeover',tr('Take control|Ambil kawalan'))+btn('arrive',tr('Skip flight ↓|Langkau penerbangan ↓'))
   }
   if(state==='learn'){line=stop.say;actions=btn('ask',tr(stop.extra[0]))+main('scan','◎ Scan samples|◎ Imbas sampel')}
   if(state==='ask'){line=stop.extra[1];prompt=tr(stop.extra[0]);actions=btn('learn',tr('Back to lesson|Kembali ke penerangan'))+main('scan','◎ Scan samples|◎ Imbas sampel')}
   if(state==='scan'){
    line=wrong?stop.hint:stop.ask;mood=wrong?-1:0;
    prompt=wrong?tr(stop.ask):tr('Select a floating sample • enlarged view|Pilih sampel terapung • paparan diperbesar');
    hud.scan(choices);
    el('scans').innerHTML=choices.map((k,i)=>btn('pick'+i,'<span>'+tr(samples[k])+'</span>')).join('');
    actions=btn('learn',tr('Hear the lesson again|Dengar semula penerangan'))
   }
   if(state==='correct'){
    mood=1;line=stop.why;prompt='✓ '+tr(samples[stop.keys[0]])+'  ·  '+tr('Scan complete|Imbasan lengkap');
    actions=main('next',idx===stops.length-1?'Final check →|Semakan akhir →':'Next stop →|Hentian seterusnya →')
   }
  }
  el('location').innerHTML='<b>'+title+'</b>';
  el('caption').innerHTML=(prompt?'<strong>'+prompt+'</strong>':'')+tr(line)+(note?'<small>'+note+'</small>':'');
  el('choices').innerHTML=actions;el('dock').scrollTop=0;
  el('progress').innerHTML=stops.map((s,i)=>'<i class="'+(i<scans.length?'finished':i===idx?'now':'')+'"></i>').join('');
  if(replay)speak()
 }
 function change(next){state=next;paint()}
 function centre(){heading=pitch=bank=0;pointer=null}
 function restart(){
  pilot.end();pilot.pause(false);manual=free=false;camera.fov=60;camera.updateProjectionMatrix();pre=[];post=[];scans=[];idx=-1;flight=null;paused=false;centre();
  pos.set(...launch[0]);aim.set(...launch[1]);change('intro')
 }
 function open(){
  if(panel.open)return;
  language=lang();hud??=skiff();pilot??=pilotConsole({scene,camera,panel,sound,tr,command:id=>panel.querySelector('[data-voy='+id+']')?.click()});stops=integrated()?route:route.slice(0,-1);
  old={mode:visitor.mode(),near:camera.near,fov:camera.fov,cut:toggle.getAttribute('aria-pressed'),chem:molecules.getAttribute('aria-pressed'),sound:sound.enabled,tab:canvas.tabIndex};
  visitor.stop();visitor.setMode('orbit');if(old.cut!=='true')toggle.click();if(old.chem!=='true')molecules.click();
  world??=flightWorld(scene,renderer,environment());world.enter();
  old.fog=scene.fog;scene.fog=new T.FogExp2(0xc3d7d6,.018);
  scene.traverse(n=>{if(n.isSprite&&n.userData.r==null){hiddenLabels.push([n,n.layers.mask]);n.layers.disableAll()}});
  camera.near=.023;camera.fov=60;camera.updateProjectionMatrix();
  canvas.before(anchor);canvas.tabIndex=-1;el('view').prepend(canvas);
  (document.fullscreenElement||document.body).append(panel);
  panel.showModal();sound.enable(!muted);sound.fx.pickup();restart();
  hud.prepare(renderer,camera,scene);
  pilot.prepare(renderer)
 }
 function close(){
  if(!panel.open)return;
  pilot.end();hud.park();hush();sound.enable(old.sound);panel.close();anchor.replaceWith(canvas);canvas.tabIndex=old.tab;
  camera.near=old.near;camera.fov=old.fov;camera.updateProjectionMatrix();
  if(old.cut!=='true')toggle.click();if(old.chem!=='true')molecules.click();
  world.leave();scene.fog=old.fog;hiddenLabels.forEach(([n,mask])=>n.layers.mask=mask);hiddenLabels=[];flight=pointer=null;
  if(old.mode!=='orbit')visitor.setMode(old.mode);
  else launchBtn.focus({preventScroll:true})
 }
 function arrive(){pilot.end();camera.fov=60;camera.updateProjectionMatrix();flight=null;centre();pos.set(...stops[idx].cam);aim.set(...stops[idx].aim);sound.fx[idx===0||idx===4?'splash':'beep']();change('learn')}
 function travel(){
  idx++;centre();wrong=false;choices=shuffle(stops[idx].keys);
  if(manual){takeoff();return}
  autoFly()
 }
 function takeoff(){
  flight=null;manual=true;const stop=stops[idx];
  pilot.start(pos,free?[stop.cam]:[...(stop.via||[]),stop.cam],free);
  sound.fx.hiss();change('fly')
 }
 function autoFly(){
  const assisted=pilot.running;
  if(assisted){aim.copy(pos).add(pilot.craft.dir);pilot.end();centre()}
  if(reduced.matches){arrive();return}
  const stop=stops[idx],path=new T.CatmullRomCurve3([pos.clone(),...(assisted?[]:stop.via||[]).map(vector),vector(stop.cam)]);
  flight={path,from:aim.clone(),to:vector(stop.aim),time:0,duration:clamp(3.3+path.getLength()*.35,4,7)};
  sound.fx.hiss();change('fly')
 }
 function test(type){choices=shuffle([1,2,3]);change(type)}
 function answer(i){
  (state==='pre'?pre:post).push(i===1);sound.fx.beep();
  if(++q<tests.length){test(state);return}
  if(state==='pre'){travel();return}
  try{sessionStorage.setItem('pome-voyage',JSON.stringify({path:stops.length===8?'Integrated':'UASB',pre:sum(pre),post:sum(post),first:sum(scans),total:stops.length,topics:topics.map((name,i)=>({name:tr(name,0),before:pre[i],after:post[i]})),stations:stops.map((s,i)=>({name:tr(s.title,0),firstTry:scans[i]}))}))}catch{}
  sound.fx.pickup();change('done')
 }
 panel.onclick=e=>{
  const id=e.target.closest('[data-voy]')?.dataset.voy;if(!id)return;
  if(id==='exit')return close();
  if(id==='view'){first=!first;tools();return}
  if(id==='centre')return pilot.running?pilot.craft.align():centre();
  if(id==='pause'){paused=!paused;pilot.pause(paused);sound.pause(paused);tools();return}
  if(id==='sound'){muted=!muted;sound.enable(!muted);sound.pause(paused);tools();speak();return}
  if(id==='lang'){language=1-language;paint();return}
  if(id==='repeat')return speak();
  if(id==='start'||id==='mission'){manual=id==='mission';q=0;test('pre')}
  if(id==='free'){free=true;idx=0;takeoff()}
  if(id==='takeover')takeoff();
  if(id==='assist')autoFly();
  if(id==='waypoint'){idx=(idx+1)%stops.length;pilot.craft.goal.set(...stops[idx].cam);pilot.craft.align();paint(false)}
  if(id.startsWith('answer'))answer(Number(id.slice(-1)));
  if(id==='arrive')arrive();
  if(id==='scan'||id==='learn'||id==='ask')change(id);
  if(id.startsWith('pick')){
   if(choices[+id.slice(-1)]===stops[idx].keys[0]){scans.push(!wrong);sound.fx.pickup();change('correct')}
   else{wrong=true;sound.fx.drop();paint()}
  }
  if(id==='next'){if(idx+1<stops.length)travel();else{q=0;test('post')}}
  if(id==='again')restart()
 };
 panel.oncancel=e=>{e.preventDefault();close()};launchBtn.onclick=open;
 const drag=el('drag');
 function steer(x,y){if(paused)return;if(pilot.running){pilot.craft.look(x*.0045,-y*.0045);return}heading=clamp(heading-x*.005,-1.25,1.25);pitch=clamp(pitch-y*.005,-.62,.62);bank=clamp(bank+x*.008,-.55,.55)}
 drag.onpointerdown=e=>{drag.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]};
 drag.onpointermove=e=>{if(!pointer)return;steer(e.clientX-pointer[0],e.clientY-pointer[1]);pointer=[e.clientX,e.clientY]};
 drag.onlostpointercapture=()=>pointer=null;
 function keyboard(e){
  if(!panel.open)return;
  e.stopPropagation();if(pilot?.key(e))return;
  if(e.key.startsWith('Arrow')){e.preventDefault();steer(({ArrowLeft:-28,ArrowRight:28})[e.key]||0,({ArrowUp:-28,ArrowDown:28})[e.key]||0)}
 };
 window.addEventListener('keydown',keyboard,true);
 document.addEventListener('visibilitychange',()=>{if(panel.open&&document.hidden&&!paused)el('tools').querySelector('[data-voy=pause]').click()});
 function render(dt,w,h){
  if(paused)dt=0;clock+=dt;
  let speed=0;bank*=Math.exp(-dt*4);
  if(flight){
   flight.time+=dt;
   const u=Math.min(1,flight.time/flight.duration),a=u*u*(3-2*u);
   flight.path.getPointAt(a,pos);aim.lerpVectors(flight.from,flight.to,a);speed=Math.sin(Math.PI*u);
   if(u===1)arrive()
  }
  let cockpit=first;
  if(pilot.running){
   const result=pilot.update(dt,clock,first,reduced.matches,w,h);
   if(result.dock)arrive();
   else{pos.copy(pilot.craft.p);speed=pilot.craft.speed/4.3;bank=pilot.craft.bank;cockpit=result.cockpit}
  }
  if(!pilot.running){
  camera.position.copy(pos);if(!reduced.matches)camera.position.y+=.008*Math.sin(clock*2);
  camera.lookAt(aim);camera.rotateY(heading);camera.rotateX(pitch);
  }
  if(!paused&&!muted){camera.getWorldDirection(forward);sound.listen(pos.x,pos.z,-Math.atan2(forward.x,-forward.z),dt)}
  hud.mount(scene,pilot.running?pilot.craft:null,cockpit,clock);
  world.prepare(camera,pilot.tracking,pilot.running?pilot.craft:null);renderer.render(scene,camera);
  hud.render(renderer,{w,h,t:reduced.matches?0:clock,bank:pilot.running?bank:bank+speed*.23,speed,talking,voiceLevel:talking?sound.amplitude():0,mood,first:cockpit})
 }
 return {get active(){return panel.open},get paused(){return paused},render,close}
}
