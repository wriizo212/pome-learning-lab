import {keep} from './proof-card.mjs?v=lab118';
import {drawSmooth} from './smooth-edges.mjs?v=lab105';
import {tab} from './learner.mjs?v=lab118';
import {rehearsePaint} from './paint-rehearsal.mjs?v=lab74';
import * as T from './three.module.min.js';
import {flightWorld} from './flight-world.mjs?v=lab102';
import {skiff} from './skiff.mjs?v=lab102';
import {pilotConsole} from './pilot.mjs?v=lab60';
import {route,samples,tests,launch,extraLines,recorded,recapStop} from './voyage.mjs?v=lab57';
import {points,atoms,legs,startOf,most,MicroLog} from './micro.mjs?v=lab57';
import {microView} from './micro-view.mjs?v=lab102';
import {LostWatch,Reaction,moodFor} from './mira-guide.mjs?v=lab57';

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
 panel.innerHTML='<div class="voy-top"><strong>✧ AQUA ONE</strong><div class="voy-tools"></div></div><div class="voy-view"><div class="voy-drag"></div><div class="voy-location"></div><div class="voy-models"></div><div class="voy-scans"></div><div class="voy-tip"></div><div class="voy-progress"></div></div><div class="voy-dock"><div class="voy-talk"><div class="voy-name"></div><div class="voy-caption" aria-live="polite"></div></div><div class="voy-choices"></div></div>';
 const el=k=>panel.querySelector('.voy-'+k);
 const btn=(id,label,cls='')=>'<button type="button" data-voy="'+id+'" class="'+cls+'">'+label+'</button>';
 const main=(id,label)=>btn(id,tr(label),'voy-main');
 let world,pilot,manual=false,free=false,hud,old,state,stops,idx,q,choices,wrong,pre,post,scans,first=false,paused=false,muted=false;
 let clock=0,seat=0,glide=null,talking=false,speechId=0,line='',given=0,ok=false,recap=0,tried=[],clue=false,hovered=-1,since=0,utterance=null,micro=null,view3=null,log=null,place=0,from=null,step=0,chosen=[],nudge='',gain=0,flight=null,heading=0,pitch=0,bank=0,pointer=null,hiddenLabels=[];
 const pos=new T.Vector3(),aim=new T.Vector3(),forward=new T.Vector3(),synth=window.speechSynthesis;
 const lost=new LostWatch(),react=new Reaction();
 // The device voice has its own queue. Clear it too, or a skipped line would
 // go on talking over the next one.
 function hush(){
  speechId++;talking=false;sound.hush();
  if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null;utterance=null;synth.cancel()}
 }
 function clip(){
  if(state==='intro')return 'intro';
  if(state==='pre'||state==='post'||state==='told')return state+q;
  if(state==='recap')return 'say'+recap;
  if(state==='fly'&&lost.lost)return 'lost';
  if(micro)return ({map:'micro',found:'fact'+place,changed:'change'+place,report:'microdone'})[state]||null;
  if(state==='done')return sum(post)===3?'perfect':'review';
  if(state==='fly'&&free&&pilot.running)return 'free';
  return ({fly:'fly',learn:'say',ask:'extra',scan:wrong?'hint':'ask',correct:'why'})[state]+idx
 }
 function voiceURL(key){return new URL('./mira/'+(language?'ms':'en')+'/'+key+'.mp3?v=lab60',import.meta.url)}
 function ahead(){
  if(micro)return [];
  if(state==='intro')return ['free','pre0'];
  if(state==='pre')return q<2?['pre'+(q+1)]:['fly0'];
  if(state==='post')return ['told'+q];
  if(state==='told')return q<2?['post'+(q+1)]:['perfect','review'];
  if(state==='fly'&&!free)return ['say'+idx];
  if(state==='learn')return ['extra'+idx,'ask'+idx];
  if(state==='ask')return ['ask'+idx];
  if(state==='scan')return ['why'+idx,'hint'+idx];
  if(state==='correct')return idx+1<stops.length?['fly'+(idx+1)]:['post0'];
  return []
 }
 function speak(){
  hush();if(paused||muted)return;
  const id=speechId,key=clip();if(!key)return;
  if(!recorded(key).includes(language?'ms':'en')){fallback();return}
  const url=voiceURL(key);
  sound.narrate(url,value=>{
   if(id!==speechId)return;
   talking=value;
   if(value)for(const next of ahead())if(recorded(next).includes(language?'ms':'en'))sound.warm(voiceURL(next))
  },()=>{if(id===speechId)fallback()})
 }
 function fallback(){
  // Only a voice stored on this device, in the language of the caption. Without
  // one the full caption stays on screen and says that it stands alone.
  const voice=window.SpeechSynthesisUtterance&&sound.deviceVoice(language?'ms':'en'),id=speechId;
  if(!voice){el('name').querySelector('b').textContent=tr('◉ MIRA · Captions only|◉ MIRA · Kapsyen sahaja');return}
  const utter=utterance=new SpeechSynthesisUtterance(tr(line).replace(/UASB/g,'U A S B').replace(/POME/g,'Pome'));
  utter.lang=voice.lang;utter.voice=voice;
  utter.pitch=1;utter.rate=.98;
  utter.onstart=()=>{if(id===speechId)talking=true};
  utter.onend=utter.onerror=()=>{if(id===speechId){talking=false;utterance=null}};
  synth.speak(utter)
 }
 function tools(){
  el('tools').innerHTML=btn('view',tr(first?'Outside view|Pandangan luar':'Cockpit|Kokpit'))+btn('centre','◎ '+tr(pilot?.running?'Align|Jajar':'Centre|Pusat'))+btn('pause',paused?tr('▶ Resume|▶ Sambung'):tr('Ⅱ Pause|Ⅱ Jeda'))+btn('sound',muted?tr('Sound off|Senyap'):tr('Sound on|Bunyi'))+btn('lang',language?'EN':'BM')+btn('exit',tr('Exit ×|Keluar ×'));
  panel.lang=language?'ms':'en';panel.setAttribute('aria-label','Adventure · Aqua One');
  el('name').innerHTML='<b>◉ MIRA · '+tr('AI voice|Suara AI')+'</b>'+btn('repeat',tr('↻ Replay voice|↻ Ulang suara'));
  el('tip').textContent=tr('Drag to look around|Seret untuk melihat sekitar');
  for(const key of ['scans','models','dock'])el(key).inert=paused
 }
 function paint(replay=true){
  tools();const stop=here();let title='',actions='',prompt='',note='';panel.classList.toggle('micro',!!micro);
  hovered=-1;since=0;hud.scan(null);el('scans').replaceChildren();
  const stage=String(idx+1).padStart(2,'0')+' / '+stops.length;
  if(state==='intro'){
   title='Adventure · Aqua One';line=intro;
   prompt=tr('Inlet → Treated water  •  '+stops.length+' stops  •  Enlarged particles, illustrative journey|Salur masuk → Air terawat  •  '+stops.length+' hentian  •  Zarah dibesarkan untuk ilustrasi');
   actions=main('mission','Pilot mission →|Misi juruterbang →')+btn('micro',tr('Micro mission|Misi mikro')+(micro0()?' · '+micro0():''))+btn('free',tr('Free flight|Terbang bebas'))+btn('start',tr('Mira • Auto'))
  }else if(state==='pre'||state==='post'){
   const before=state==='pre',test=tests[q][before?0:1];line=test[0];
   title=tr(before?'Before flight|Sebelum terbang':'Final check|Semakan akhir')+' · '+(q+1)+' / 3';
   actions=choices.map(i=>btn('answer'+i,tr(test[i]))).join('')
  }else if(state==='told'){
   const test=tests[q][1];line=extraLines['told'+q];
   title=tr('Final check|Semakan akhir')+' · '+(q+1)+' / 3';
   prompt=ok?'✓ '+tr(test[1]):tr('You chose|Pilihan anda')+': '+tr(test[given])+'  →  '+tr('Answer|Jawapan')+': '+tr(test[1]);
   actions=(ok?'':btn('recap',tr('↻ See the station again|↻ Lihat semula stesen')))+main('more',q<2?'Next question →|Soalan seterusnya →':'Mission report →|Laporan misi →')
  }else if(state==='recap'){
   title=tr('Explanation again|Penerangan semula')+' · '+tr(stops[recap].title);line=stops[recap].say;
   actions=main('back','Back to the answer|Kembali ke jawapan')
  }else if(state==='done'){
   const n=sum(post);title=tr('Mission report|Laporan misi');
   line=n===3?'Fantastic, captain! You can explain all three ideas. Tell a friend why clear water still needs testing.|Hebat, kapten! Anda menguasai ketiga-tiga konsep. Terangkan kepada rakan mengapa air jernih masih perlu diuji.':'All stations scanned! Look at the topics marked for review. Try explaining them in your own words.|Semua stesen diimbas! Ulang kaji topik yang ditanda. Cuba terangkan dengan ayat sendiri.';
   prompt=tr('Before → After|Sebelum → Selepas')+'  '+sum(pre)+'/3 → '+n+'/3   ·   '+tr('First scans|Imbasan pertama')+'  '+sum(scans)+'/'+stops.length;
   note=topics.map((v,i)=>(post[i]?'✓ ':'↻ ')+tr(v)).join('  ·  ');
   if(n<3)note+='<br>'+post.map((ok,i)=>ok?'':tr(tests[i][1][1])).filter(Boolean).join(' • ');
   actions=btn('again',tr('Fly again|Terbang lagi'))+main('exit','Return to model|Kembali ke model')
  }else if(micro&&state!=='fly'){
   ({title,line,prompt,actions,note=''}=microText())
  }else{
   title=micro?tr(points[place].name)+' · '+tr('follow the drops|ikut titisan'):stage+'  ·  '+tr(stop.title);
   if(state==='fly'){
    line=stop.fly;
    if(pilot.running){
     prompt=tr(matchMedia('(pointer:coarse),(max-width:900px)').matches?'Left stick to fly • Drag to steer • ↑ ↓ altitude • » boost • ■ brake|Kayu bedik kiri untuk terbang • Seret untuk membelok • ↑ ↓ ketinggian • » pecut • ■ brek':'WASD • E ↑ Q ↓ • Shift » • F align • Drag to steer|WASD • E ↑ Q ↓ • Shift » • F jajar • Seret untuk membelok');
     if(free){
      line='You’re flying! Pick a station and tap Align. Want to steer with your hand? Tap Hands.|Sekarang, kapten yang pandu! Pilih stesen dan tekan Jajar. Nak guna kamera? Tekan Tangan.';
      actions=btn('waypoint',tr('Next beacon|Sasaran lain'))+main('again','Back to base|Balik ke pangkalan')
     }else if(lost.lost){
      line=extraLines.lost;actions=btn('keep',tr('I can do it|Saya boleh'))+btn('assist',tr('Mira • Auto'))+main('face','Face the beacon|Hadap ke gelang')
     }else actions=(micro?btn('retry',tr('↺ From the last checkpoint|↺ Dari pusat terakhir')):'')+btn('assist',tr('Mira • Auto'))+main('arrive','Dock ↓|Berlabuh ↓')
    }else actions=btn('takeover',tr('Take control|Ambil kawalan'))+btn('arrive',tr('Skip flight ↓|Langkau penerbangan ↓'))
   }
   if(state==='learn'){line=stop.say;actions=btn('ask',tr(stop.extra[0]))+main('scan','◎ Scan samples|◎ Imbas sampel')}
   if(state==='ask'){line=stop.extra[1];prompt=tr(stop.extra[0]);actions=btn('learn',tr('Back to lesson|Kembali ke penerangan'))+main('scan','◎ Scan samples|◎ Imbas sampel')}
   if(state==='scan'){
    line=wrong||clue?stop.hint:stop.ask;
    prompt=wrong||clue?tr(stop.ask):tr('Select a floating sample • enlarged view|Pilih sampel terapung • paparan diperbesar');
    hud.scan(choices);
    el('scans').innerHTML=choices.map((k,i)=>'<button type="button" data-voy="pick'+i+'"'+(tried.includes(k)?' disabled class="tried"':'')+'><span>'+(tried.includes(k)?'✕ ':'')+tr(samples[k])+'</span></button>').join('');
    actions=(wrong||clue?'':btn('clue',tr('Give me a clue|Beri petunjuk')))+btn('learn',tr('Hear the lesson again|Dengar semula penerangan'))
   }
   if(state==='correct'){
    line=stop.why;prompt='✓ '+tr(samples[stop.keys[0]])+'  ·  '+tr('Scan complete|Imbasan lengkap');
    actions=main('next',idx===stops.length-1?'Final check →|Semakan akhir →':'Next stop →|Hentian seterusnya →')
   }
  }
  el('location').innerHTML='<b>'+title+'</b>';
  el('caption').innerHTML=(prompt?'<strong>'+prompt+'</strong>':'')+tr(line)+(note?'<small>'+note+'</small>':'');
  el('choices').innerHTML=actions;el('dock').scrollTop=0;
  el('progress').innerHTML=micro?points.map(p=>'<i class="'+(log.got(p.id,'match')?'finished':p.id===place?'now':'')+'"></i>').join(''):stops.map((s,i)=>'<i class="'+(i<scans.length?'finished':i===idx?'now':'')+'"></i>').join('');
  if(replay)speak()
 }
 // The unit being visited: a stop of the voyage, or a checkpoint of the micro mission.
 const here=()=>micro||stops[idx];
 const stored=()=>{try{return JSON.parse(tab.getItem('pome-micro'))}catch{return null}};
 const micro0=()=>{const l=new MicroLog(stored());return l.total()?l.total()+' / '+most:''};
 const keep=()=>{try{tab.setItem('pome-micro',JSON.stringify(log.save()))}catch{}};
 const star=(n,m)=>'<i class="voy-stars" role="img" aria-label="'+n+' / '+m+'">'+'★'.repeat(n)+'☆'.repeat(m-n)+'</i>';
 function microText(){
  const p=points[place],total=tr('Points|Mata')+' '+log.total()+' / '+most,won=gain?'  ·  +'+gain:'';
  if(state==='map'){
   const next=log.next();
   return {title:tr('Micro mission|Misi mikro')+'  ·  '+total,line:extraLines.micro,
    prompt:tr('Inlet → treated tank  •  any order  •  enlarged models|Salur masuk → tangki terawat  •  ikut mana-mana urutan  •  model dibesarkan'),
    actions:'<div class="voy-map">'+points.map(v=>btn('to'+v.id,'<b>'+(v.id+1)+'</b>'+tr(v.name)+star(log.got(v.id,'follow')+log.got(v.id,'match'),3),v.id===next?'next':'')).join('')+'</div>'+
     (log.complete?main('sum','See result →|Lihat keputusan →'):'')+(log.total()?btn('wipe',tr('Start over|Mula semula')):'')}
  }
  if(state==='find'){
   const i=view3.picked,k=i<0?null:view3.key(i);
   return {title:tr(p.name)+'  ·  '+total,
    line:nudge||(k?'Count the atoms, then confirm. Drag to look around it.|Kira atomnya, kemudian sahkan. Seret untuk melihat dari sudut lain.':'Tap one of the three models. Keys 1, 2 and 3 work too.|Tekan satu daripada tiga model. Kekunci 1, 2 dan 3 juga boleh digunakan.'),
    prompt:tr('Which model is|Model mana ialah')+' <span class="voy-symbol">'+p.symbol+'</span> ?'+(k?'  ·  '+tr('Model|Model')+' '+(i+1)+': '+tr(atoms[k][1]):''),
    actions:btn('chart',tr('Colour key|Petunjuk warna'))+btn('map',tr('Checkpoints|Pusat semakan'))+(k?main('sure',tr('This is|Ini')+' '+p.symbol):'')}
  }
  if(state==='found')return {title:tr(p.name)+'  ·  '+total+won,line:extraLines['fact'+place],prompt:'✓ '+p.symbol+(p.change&&!log.got(place,'explain')?'  ·  '+tr('One change to explain here|Satu perubahan boleh diterangkan di sini'):''),
   actions:btn('map',tr('Checkpoints|Pusat semakan'))+(p.change?btn('explain',tr('Explain the change|Terangkan perubahan')):'')+onward()};
  if(state==='explain'){
   const s=p.change.steps[step];
   return {title:tr(p.name)+'  ·  '+tr(p.change.title),line:nudge||s[0],
    prompt:p.change.steps.map((v,i)=>'<span class="voy-slot'+(i===step?' now':'')+'">'+(i<step?tr(v[1]):'?')+'</span>').join(' → ')+(nudge?'<br>'+tr(s[0]):''),
    actions:chosen.map(i=>'<button type="button" data-voy="part'+i+'"'+(tried.includes(i)?' disabled':'')+'>'+tr(s[i])+'</button>').join('')}
  }
  if(state==='changed'){
   const s=p.change.steps.map(v=>tr(v[1])),said=tr(p.change.tell[0]).replace(/\{(\d)\}/g,(_,n)=>s[n]);
   return {title:tr(p.name)+'  ·  '+total+won,line:extraLines['change'+place],prompt:'✓ '+said[0].toUpperCase()+said.slice(1),actions:btn('map',tr('Checkpoints|Pusat semakan'))+onward()}
  }
  return {title:tr('Micro mission|Misi mikro')+'  ·  '+total,line:extraLines.microdone,
   prompt:points.map(v=>(v.id+1)+' '+star(log.got(v.id,'follow')+log.got(v.id,'match'),3)).join('   ')+'   ·   '+tr('Explained|Penerangan')+' '+star(log.explained(),2),
   note:tr('Game points for this session only. A star is missing? Visit that checkpoint again to improve it.|Mata permainan untuk sesi ini sahaja. Ada bintang yang tiada? Lawati semula pusat itu untuk memperbaikinya.'),
   actions:btn('map',tr('Improve a checkpoint|Baiki pusat semakan'))+main('again','Back to base|Balik ke pangkalan')}
 }
 function onward(){const n=log.next();return log.complete?main('sum','See result →|Lihat keputusan →'):n===null||n===place?'':main('to'+n,tr('Next|Seterusnya')+': '+tr(points[n].name)+' →')}
 function openMap(){gain=0;nudge='';view3.show(null,pos,aim);change('map')}
 function begin(id){
  // Return to the place of the last checkpoint, so a reversed trip starts there.
  hold();gain=0;nudge='';view3.show(null,pos,aim);place=id;from=log.last;pos.set(...startOf(from));aim.copy(pos).add(forward);
  const p=points[id],s=route[p.stop],path=legs(from,id);
  micro={...s,title:p.name,cam:path.at(-1),via:path.slice(0,-1),fly:'Follow the drops through each ring. They run the way the water runs.|Ikut titisan melalui setiap gelang. Titisan bergerak mengikut arah aliran air.'};
  free=false;takeoff()
 }
 function find(){tried=[];nudge='';wrong=false;react.clear();state='find';view3.show(shuffle(points[place].keys),pos,aim);paint()}
 function sure(){
  const i=view3.picked;if(i<0)return;const k=view3.key(i),p=points[place];
  if(k===p.keys[0]){gain=log.award(place,'match',!wrong);keep();view3.show(null,pos,aim);sound.fx.pickup();change('found');react.set(wrong?'happy':'wow',1.4,!wrong);return}
  wrong=true;view3.rule(i);sound.fx.drop();
  nudge='That model is|Model itu ialah'.split('|').map((v,n)=>v+' '+atoms[k][0]+(n?'. Cari model dengan ':'. Look for a model with ')+tr(atoms[p.keys[0]][1],n)+'.').join('|');
  paint();react.set('worry',1.1)
 }
 function explain(){step=0;wrong=false;tried=[];nudge='';chosen=shuffle([1,2,3]);change('explain')}
 function part(i){
  const s=points[place].change.steps[step];
  if(i!==1){wrong=true;tried.push(i);nudge=s[4];sound.fx.drop();paint(false);react.set('worry',1);return}
  sound.fx.beep();nudge='';tried=[];chosen=shuffle([1,2,3]);
  if(++step<3){paint(false);react.set('happy',.7);return}
  gain=log.award(place,'explain',!wrong);keep();sound.fx.pickup();change('changed');react.set('wow',1.4,true)
 }
 // Micro mission buttons. Returns false when the button belongs to the voyage.
 function microClick(id){
  if(id==='micro'){log=new MicroLog(stored());view3.enter();place=log.next()??0;micro=route[points[place].stop];idx=0;openMap();return true}
  if(!micro)return false;
  if(id==='map'){hold();openMap();return true}
  if(/^to\d$/.test(id)){begin(+id.slice(2));return true}
  if(id==='retry'){begin(place);return true}
  if(id==='wipe'){log=new MicroLog();try{tab.removeItem('pome-micro')}catch{}openMap();return true}
  if(id==='sum'){view3.show(null,pos,aim);change('report');return true}
  if(/^model\d$/.test(id)&&state==='find'){view3.pick(+id.slice(-1));nudge='';sound.fx.beep();paint(false);return true}
  if(id==='sure'&&state==='find'){sure();return true}
  if(id==='chart'&&state==='find'){nudge='Dark is carbon, red is oxygen, white is hydrogen, blue is nitrogen. A plus or minus shows the charge.|Gelap ialah karbon, merah oksigen, putih hidrogen dan biru nitrogen. Tambah atau tolak menunjukkan cas.';paint(false);return true}
  if(id==='explain'){explain();return true}
  if(/^part\d$/.test(id)&&state==='explain'){part(+id.slice(-1));return true}
  return false
 }
 function change(next){state=next;react.clear();paint()}
 function centre(){heading=pitch=bank=0;pointer=null}
 function restart(){
  pilot.end();pilot.pause(false);manual=free=false;micro=null;view3.hide();camera.fov=60;camera.updateProjectionMatrix();pre=[];post=[];scans=[];idx=-1;flight=glide=null;paused=false;centre();
  pos.set(...launch[0]);aim.set(...launch[1]);change('intro')
 }
 // Built once behind the plant's loading screen, so opening the voyage and every
 // later change of view or sample finds its shaders ready.
 function build(){
  hud??=skiff(scene.environment);pilot??=pilotConsole({scene,camera,panel,sound,tr,command:id=>panel.querySelector('[data-voy='+id+']')?.click()});
  view3??=microView(scene,camera,el('models'));
  world??=flightWorld(scene,renderer,environment())
 }
 async function warm(){
  if(panel.open)return;
  build();await Promise.all([hud.prepare(renderer,camera,scene),pilot.prepare(renderer),world.compile(camera),view3.prepare(renderer)]);
  // The first set of round sample buttons used to hold the view for about 370 ms.
  const twin=panel.cloneNode(true),all=Object.keys(samples);
  twin.querySelector('.voy-scans').innerHTML=all.map((k,i)=>'<button type="button"'+(i%4?'':' class="tried"')+'><span>'+(i%4?'':'✕ ')+tr(samples[k])+'</span></button>').join('');
  await rehearsePaint(panel.parentElement?.closest('.reactor-frame')||document.querySelector('.reactor-view:not(.ponds-view) .reactor-frame'),[twin])
 }
 function open(){
  if(panel.open)return;
  language=lang();build();stops=integrated()?route:route.slice(0,-1);
  old={mode:visitor.mode(),near:camera.near,fov:camera.fov,cut:toggle.getAttribute('aria-pressed'),chem:molecules.getAttribute('aria-pressed'),sound:sound.enabled,tab:canvas.tabIndex};
  visitor.stop();visitor.setMode('orbit');if(old.cut!=='true')toggle.click();if(old.chem!=='true')molecules.click();
  world.enter();
  old.fog=scene.fog;scene.fog=new T.FogExp2(0xc3d7d6,.018);
  scene.traverse(n=>{if(n.isSprite&&n.userData.r==null){hiddenLabels.push([n,n.layers.mask]);n.layers.disableAll()}});
  camera.near=.023;camera.fov=60;camera.updateProjectionMatrix();
  canvas.before(anchor);canvas.tabIndex=-1;el('view').prepend(canvas);
  (document.fullscreenElement||document.body).append(panel);
  panel.showModal();sound.enable(!muted);sound.room(0);sound.fx.pickup();restart();
  hud.prepare(renderer,camera,scene);pilot.prepare(renderer)
 }
 function close(){
  if(!panel.open)return;
  pilot.end();view3.hide();micro=null;hud.park();hush();sound.enable(old.sound);panel.close();anchor.replaceWith(canvas);canvas.tabIndex=old.tab;
  camera.near=old.near;camera.fov=old.fov;camera.updateProjectionMatrix();
  if(old.cut!=='true')toggle.click();if(old.chem!=='true')molecules.click();
  world.leave();scene.fog=old.fog;hiddenLabels.forEach(([n,mask])=>n.layers.mask=mask);hiddenLabels=[];flight=pointer=null;
  if(old.mode!=='orbit')visitor.setMode(old.mode);
  else launchBtn.focus({preventScroll:true})
 }
 // Keep the last camera and ease out of it whenever the way of flying changes.
 function hold(){glide=reduced.matches?null:{p:camera.position.clone(),q:camera.quaternion.clone(),u:0}}
 function arrive(flown=false){if(pilot.running||flight)hold();pilot.end();camera.fov=60;camera.updateProjectionMatrix();flight=null;centre();pos.set(...here().cam);aim.set(...here().aim);sound.fx[idx===0||idx===4?'splash':'beep']();
  if(micro){if(flown)log.award(place,'follow');log.last=place;keep();find();return}
  change('learn')
 }
 function travel(){
  idx++;centre();wrong=clue=false;tried=[];choices=shuffle(stops[idx].keys);
  if(manual){takeoff();return}
  autoFly()
 }
 function takeoff(){
  hold();flight=null;manual=true;const stop=here();
  pilot.start(pos,free?[stop.cam]:[...(stop.via||[]),stop.cam],free);
  lost.reset();sound.fx.hiss();change('fly')
 }
 function autoFly(){
  const assisted=pilot.running;hold();
  if(assisted){aim.copy(pos).add(pilot.craft.dir);pilot.end();centre()}
  lost.reset();if(reduced.matches){arrive();return}
  const stop=here(),path=new T.CatmullRomCurve3([pos.clone(),...(assisted?[]:stop.via||[]).map(vector),vector(stop.cam)]);
  flight={path,from:aim.clone(),to:vector(stop.aim),time:0,duration:clamp(3.3+path.getLength()*.35,4,7)};
  sound.fx.hiss();change('fly')
 }
 function test(type){choices=shuffle([1,2,3]);change(type)}
 function answer(i){
  if(state==='pre'){
   // No verdict yet: this answer is kept to compare with the final check.
   pre.push(i===1);sound.fx.beep();
   if(++q<tests.length){test('pre');react.set('happy',.7);return}
   travel();return
  }
  if(state!=='post')return;
  given=i;ok=i===1;post.push(ok);change('told');
  if(ok){react.set('wow',1.3,true);sound.fx.pickup()}else{react.set('worry',1.1);sound.fx.drop()}
 }
 function more(){
  if(++q<tests.length){test('post');return}
  keep('adventure',sum(post),tests.length);
  try{tab.setItem('pome-voyage',JSON.stringify({path:stops.length===8?'Integrated':'UASB',pre:sum(pre),post:sum(post),first:sum(scans),total:stops.length,topics:topics.map((name,i)=>({name:tr(name,0),before:pre[i],after:post[i]})),stations:stops.map((s,i)=>({name:tr(s.title,0),firstTry:scans[i]}))}))}catch{}
  sound.fx.pickup();change('done')
 }
 panel.onclick=e=>{
  const id=e.target.closest('[data-voy]')?.dataset.voy;if(!id)return;
  if(id==='exit')return close();
  if(microClick(id))return;
  if(id==='face'){pilot.craft.align();lost.dismiss(pilot.craft.distance);paint(false);return}
  if(id==='keep'){lost.dismiss(pilot.craft.distance);hush();paint(false);return}
  if(id==='clue'){clue=true;change('scan');return}
  if(id==='more'&&state==='told')return more();
  if(id==='recap'){recap=recapStop[q];hold();const s=stops[recap];centre();pos.set(...s.cam);aim.set(...s.aim);change('recap');return}
  if(id==='back')return change('told');
  if(id==='view'){first=!first;tools();return}
  if(id==='centre')return pilot.running?pilot.craft.align():centre();
  if(id==='pause'){paused=!paused;pilot.pause(paused);sound.pause(paused);if(utterance)paused?synth.pause():synth.resume();tools();return}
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
   if(choices[+id.slice(-1)]===stops[idx].keys[0]){scans.push(!wrong&&!clue);sound.fx.pickup();change('correct');react.set(wrong?'happy':'wow',1.4,!wrong)}
   else{wrong=true;tried.push(choices[+id.slice(-1)]);sound.fx.drop();paint();react.set('worry',1.2)}
  }
  if(id==='next'){if(idx+1<stops.length)travel();else{q=0;test('post')}}
  if(id==='again')restart()
 };
 // Mira looks at whatever the learner is considering.
 const consider=e=>{const m=e.target.closest?.('[data-voy^=pick]')?.dataset.voy;hovered=m?+m.slice(-1):-1};
 panel.addEventListener('pointerover',consider);panel.addEventListener('focusin',consider);
 panel.oncancel=e=>{e.preventDefault();close()};launchBtn.onclick=open;
 const drag=el('drag');
 function steer(x,y){if(paused)return;if(pilot.running){pilot.craft.look(x*.0045,-y*.0045);return}heading=clamp(heading-x*.005,-1.25,1.25);pitch=clamp(pitch-y*.005,-.62,.62);bank=clamp(bank+x*.008,-.55,.55)}
 drag.onpointerdown=e=>{drag.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]};
 drag.onpointermove=e=>{if(!pointer)return;steer(e.clientX-pointer[0],e.clientY-pointer[1]);pointer=[e.clientX,e.clientY]};
 drag.onlostpointercapture=()=>pointer=null;
 function keyboard(e){
  if(!panel.open)return;
  e.stopPropagation();if(pilot?.key(e))return;
  if(state==='find'&&/^[1-3]$/.test(e.key)&&!e.repeat&&!paused){e.preventDefault();panel.querySelector('[data-voy=model'+(e.key-1)+']:not([disabled])')?.click();return}
  if(e.key.startsWith('Arrow')){e.preventDefault();steer(({ArrowLeft:-28,ArrowRight:28})[e.key]||0,({ArrowUp:-28,ArrowDown:28})[e.key]||0)}
 };
 window.addEventListener('keydown',keyboard,true);
 document.addEventListener('visibilitychange',()=>{if(panel.open&&document.hidden&&!paused)el('tools').querySelector('[data-voy=pause]').click()});
 // Where Mira looks, in screen pixels from the centre, and whether she points.
 const spot=new T.Vector3();
 function onScreen(v,w,h){
  spot.copy(v).project(camera);const back=spot.z>1;
  const x=clamp(back?-Math.sign(spot.x||1)*2:spot.x,-.9,.9),y=clamp(back?0:spot.y,-.78,.86);
  return {x:x*w/2,y:y*h/2}
 }
 function attention(w,h){
  const early=since<6;
  if(state==='fly'){
   if(pilot.running)return {look:onScreen(pilot.craft.goal,w,h),point:!free&&(since<4||lost.lost)};
   return {look:onScreen(goalOf(idx),w,h),point:early}
  }
  if(state==='learn'||state==='recap')return {look:onScreen(goalOf(state==='recap'?recap:idx),w,h),point:early||talking};
  if(state==='ask')return {look:onScreen(goalOf(idx),w,h)};
  if(state==='find')return {look:onScreen(view3.spot(view3.picked>=0?view3.picked:Math.floor(clock/1.7)%3),w,h)};
  if(micro&&(state==='map'||state==='explain'))return {look:{x:w*.26,y:-h*.5}};
  if(state==='scan'){
   const i=hovered>=0?hovered:Math.floor(clock/1.7)%3;
   return {look:{x:(i-1)*Math.min(w*.271,156),y:h*.049}}
  }
  // Questions and results are read in the panel below, on the learner's side.
  if(state==='pre'||state==='post'||state==='told')return {look:{x:w*.26,y:-h*.5}};
  return {look:null}
 }
 const seen=new T.Vector3(),goalOf=i=>seen.set(...(micro||stops[i]).aim);
 function render(dt,w,h){
  if(paused)dt=0;clock+=dt;since+=dt;
  let speed=0;bank*=Math.exp(-dt*4);
  if(flight){
   flight.time+=dt;
   const u=Math.min(1,flight.time/flight.duration),a=u*u*(3-2*u);
   flight.path.getPointAt(a,pos);aim.lerpVectors(flight.from,flight.to,a);speed=Math.sin(Math.PI*u);
   if(u===1)arrive()
  }
  seat=reduced.matches?Number(first):clamp(seat+(first?dt:-dt)/.42,0,1);
  let cockpit=seat,helm=seat;
  if(pilot.running){
   const result=pilot.update(dt,clock,first,reduced.matches,w,h);
   if(result.dock)arrive(true);
   else{pos.copy(pilot.craft.p);speed=pilot.craft.speed/4.3;if(pilot.craft.hit>.5)react.set('worry',.8);
    if(!free&&pilot.steering){const e=lost.update(dt,pilot.craft.distance);if(e)paint(e==='lost');if(e==='found')react.set('happy',1.2,true)}bank=pilot.craft.bank;cockpit=result.mix;helm=result.helm;seat=Number(first)}
  }
  if(!pilot.running){
  camera.position.copy(pos);if(!reduced.matches)camera.position.y+=.008*Math.sin(clock*2);
  camera.lookAt(aim);camera.rotateY(heading);camera.rotateX(pitch);
  }
  if(glide){
   glide.u+=dt/.6;
   // A skipped flight is a cut: easing that far would pass through the tanks.
   if(glide.u>=1||glide.p.distanceToSquared(camera.position)>5)glide=null;
   else{const u=glide.u*glide.u*(3-2*glide.u);camera.position.lerpVectors(glide.p,camera.position,u);camera.quaternion.slerpQuaternions(glide.q,camera.quaternion.clone(),u)}
  }
  if(!paused&&!muted){camera.getWorldDirection(forward);sound.listen(pos.x,pos.z,-Math.atan2(forward.x,-forward.z),dt)}
  if(micro)view3.update(dt,reduced.matches?0:clock,w,h);
  hud.mount(scene,pilot.running?pilot.craft:null,cockpit,clock);
  world.prepare(camera,pilot.tracking,pilot.running?pilot.craft:null);drawSmooth(renderer,()=>renderer.render(scene,camera));
  hud.render(renderer,{w,h,t:reduced.matches?0:clock,bank:pilot.running?bank:bank+speed*.23,speed,talking,voiceLevel:talking?sound.amplitude():0,mix:helm,dt,face:react.step(dt)||moodFor(state,{wrong:wrong||clue,ok,score:state==='done'?sum(post)/3:null,lost:lost.lost,talking}),hop:react.hop,...attention(w,h)})
 }
 return {get active(){return panel.open},get paused(){return paused},render,close,warm,get probe(){return {pilot,hud,view3,log,micro,place,lost,right:()=>choices.indexOf(stops[idx].keys[0]),state,idx,free,manual,first,talking,scans,pos}}}
}
