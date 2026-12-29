import * as T from './three.module.min.js';
import {smoothEdges,drawSmooth} from './smooth-edges.mjs?v=lab105';
import {plaque,repaint} from './board.mjs?v=lab78';
import './words-crew.mjs?v=lab106';
import './words-mill.mjs?v=lab88';
import {sky,environment,premiumSurfaces,wind} from './life.mjs?v=lab102';
import {loadNature} from './nature.mjs?v=lab114';
import {loadPeople,peopleKit} from './people.mjs?v=lab114';
import {inTime,loadModel,packMaps} from './asset.mjs?v=lab114';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {depthFirst} from './depth-first.mjs?v=lab77';
import {TIERS,resolveTier,savedChoice} from './quality.mjs?v=lab59';
import {frameBudget} from './frame-budget.mjs?v=lab101';
import {linkInParts,drawInParts,uploadMaps} from './rehearse.mjs?v=lab101';
import {builder} from './build-steps.mjs?v=lab101';
import {populateInSteps} from './crew.mjs?v=lab106';
import {explore} from './explore.mjs?v=lab99';
import {signs} from './signs.mjs?v=lab106';
import {millSound} from './mill-sound.mjs?v=lab101';
import {wetFloor} from './mill-wet.mjs?v=lab102';
import {millYard} from './mill-yard.mjs?v=lab102';
import {graphicsAwake,trustShaders,shaderReport} from './swift-start.mjs?v=lab94';
import {pick} from './words.mjs?v=lab101';
import {millWorks} from './mill-build.mjs?v=lab114';
import {millLand} from './mill-land.mjs?v=lab102';
import {MILL_CREW,SOLID} from './mill-crew.mjs?v=lab88';
import {followBunch} from './mill-follow.mjs?v=lab112';
import {millWays} from './mill-ways.mjs?v=lab101';
import {millShift} from './mill-shift.mjs?v=lab112';
import {store} from './learner.mjs?v=lab112';
import {ASK,read,save,due,mixed,line} from './mill-check.mjs?v=lab92';
import {STATIONS,STREAMS,WHOLE,ALONG,reach,nearest} from './mill-model.mjs?v=lab99';
/*
 The palm oil mill as a place to look at and to walk through. mill-open.mjs opens it in a dialog
 that fills the screen; the pictures in the page rest meanwhile, so only one world is drawn at a time.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const both=(a,b)=>{const [x,y]=a.split('|'),[u,v]=b.split('|');return x+' '+u+'|'+y+' '+v},OVERVIEW='Fruit bunches come in on the left. Palm oil, kernels and POME come out on the right. Three of the eight stations send dirty water to the POME tank.|Tandan buah masuk dari kiri. Minyak sawit, isirong dan POME keluar di sebelah kanan. Tiga daripada lapan stesen menghantar air kotor ke tangki POME.';
export async function buildMill(view,{close,travel}){
 const step=builder('mill',760),tierName=resolveTier(),tier=TIERS[tierName],hi=tier.detail>=.65,sharp=tierName==='high';
 const growing=inTime(loadNature(sharp),45e3).catch(()=>null),coming=inTime(loadPeople(sharp),45e3).catch(()=>null),model=await inTime(loadModel('mill1',['c','d','e'],sharp),9e4);
 const frameEl=view.querySelector('.reactor-frame'),canvas=frameEl.querySelector('canvas');
 const renderer=trustShaders(new T.WebGLRenderer({canvas,antialias:sharp,powerPreference:'high-performance'}));graphicsAwake();if(sharp)smoothEdges(renderer);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=tierName==='lite'?T.BasicShadowMap:T.PCFSoftShadowMap;deepShadow(renderer);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,2,.1,240);scene.userData.build='mill';scene.fog=new T.FogExp2(0xb3c5bd,.0052);
 const atmosphere=sky(scene,{sunDir:new T.Vector3(-6,11,8),horizon:0xd9ebe9,zenith:0x6ba1d0});environment(renderer,scene,{intensity:.62});
 // The hall has a roof, so more of its light comes from the open side than outdoors.
 const hemi=new T.HemisphereLight(0xeaf2f8,0xa3977c,1.35);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1d6,2.3),SUN=new T.Vector3(-7,10.5,14);sun.castShadow=true;sun.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;sun.shadow.camera.near=1;sun.shadow.camera.far=90;scene.add(sun,sun.target);
 await step('light');
 const N=await growing;await packMaps(renderer,model.maps);await step('maps');
 const works=await millWorks({step,scene,model,nature:N,hi,renderer}),grove=millLand({scene,nature:N,TS:tier.texture,hi});await step('land');const wet=wetFloor(scene),passing=millYard({scene,nature:N,works}),noise=millSound({works});
 const mat=(color,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const world=await populateInSteps(step,scene,{steel:mat(0x8f9a98,.4,.6),brass:mat(0xc9a23f,.4,.6),cement:mat(0xa49e89,.85),dark:mat(0x2f3534,.6,.4),base:mat(0x7d8578,.9),leaf:mat(0x506a43,.78),nature:N,people:await peopleKit(renderer,coming)},MILL_CREW);
 await step('crew');premiumSurfaces(scene,tier,renderer);
 /* ---------- names in the picture ---------- */
 const labels=[];
 function label(text,x,y,z,w,color,key){
  const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);let s,fit=1;
  const draw=()=>{g.clearRect(0,0,512,96);fit=plaque(g,pick(text),{color,ground:'#092b2bef',ink:'#f4fff9'});if(s)s.userData.fit=fit};draw();const t=repaint(new T.CanvasTexture(c),draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.position.set(x,y,z);s.renderOrder=9;w*=1.47;s.scale.set(w,w*96/512,1);Object.assign(s.userData,{fit,station:key,info:'mill'});scene.add(s);labels.push(s);return s}
 const TOP=[2.9,2.65,4.55,5.35,4.55,5.1,6.35,2.55];
 // The name that travels with the bunch. It is written again whenever the bunch becomes something else.
 function hero(){const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);let now='';const s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));const draw=()=>{g.clearRect(0,0,512,96);if(now)plaque(g,pick(now),{color:'#d9f58a',ground:'#0d3029f7',ink:'#ffffff'})};s.material.map=repaint(new T.CanvasTexture(c),draw);s.material.map.colorSpace=T.SRGBColorSpace;s.renderOrder=12;return {sprite:s,say(t){if(t===now)return;now=t;draw();s.material.map.needsUpdate=true}}}
 STATIONS.forEach((s,i)=>label(s.name.split('|').map(t=>s.n+'  '+t).join('|'),s.at[0]-(i===7?1.2:0),TOP[i],i===0?.6:.2,1.5,'#d9f58a',i));
 const hex=c=>'#'+c.toString(16).padStart(6,'0');label(STREAMS.cond.short,-13.2,.42,2.15,.95,hex(STREAMS.cond.color),1);label(STREAMS.sludge.short,4.85,.42,2.15,.95,hex(STREAMS.sludge.color),4);label(STREAMS.wash.short,10.75,.42,2.15,.95,hex(STREAMS.wash.color),5);
 /* ---------- words and buttons ---------- */
 const card=view.querySelector('.mill-card'),list=view.querySelector('.mill-stops'),tools=view.querySelector('.mill-tools');let at=-1,named=true,loud=false;
 const stops=STATIONS.map((s,i)=>{const li=el('li'),b=press('','',()=>go(i));b.dataset.name=s.name;b.append(el('b','',String(s.n)),el('span'));li.append(b);list.append(li);return b});
 const chips=(title,rows)=>{const d=el('div','mill-flow'),u=el('ul');d.append(el('h4','',title),u);for(const [t,k] of rows){const li=el('li','',t);if(k){li.className='pome';li.style.setProperty('--stream',hex(STREAMS[k].color));li.append(el('small','','part of POME|sebahagian POME'))}u.append(li)}return d};
 const walkB=press('','',()=>visitor.isWalking()?visitor.setMode('orbit'):walk()),wholeB=press('','',()=>go(-1)),nameB=press('','',()=>{named=!named;words()}),soundB=press('','',()=>{loud=!loud;hear();words()});tools.append(wholeB,walkB,nameB,soundB);
 // Three questions before the first visit, and the same three after it.
 let quiz=null,asked=0;const kept=store;
 function ask(){
  const {when,i,said}=quiz,body=el('div','mill-body'),nav=el('nav'),end=i>=ASK.length,h=el('h3','',end?'Thank you|Terima kasih':when==='before'?'Before you start|Sebelum mula':'What do you say now?|Apa jawapan anda sekarang?');
  if(end){const v=save(kept,when,quiz.right),l=line(v);dispatchEvent(new Event('pome-proof'));body.append(el('p','mill-say',when==='before'?'Your answers are kept. You will see the same three questions again after your visit.|Jawapan anda disimpan. Anda akan melihat tiga soalan yang sama selepas lawatan.':`You have ${quiz.right} of 3 right.|Anda betul ${quiz.right} daripada 3.`));if(when==='after'&&l)body.append(el('p','mill-why',l));nav.append(press('primary',when==='before'?'Into the mill|Masuk ke kilang':'Whole mill|Seluruh kilang',()=>{quiz=null;words(true)}))}
  else{const q=ASK[i],box=el('div','mill-answers');box.setAttribute('role','group');box.setAttribute('aria-label',pick(q.q));body.append(el('p','mill-note',`Question ${i+1} of 3|Soalan ${i+1} daripada 3`),el('p','mill-say mill-question',q.q));
   for(const k of mixed(i,asked)){const told=said!==null&&when==='after',b=press(told&&k===0?'right':told&&k===said?'wrong':'',q.a[k],()=>{if(k===0)quiz.right++;if(when==='before'){quiz.i++;ask()}else{quiz.said=k;ask()}});b.disabled=told;box.append(b)}body.append(box);
   if(said!==null){body.append(el('p','mill-why',q.why));nav.append(press('primary','Next|Seterusnya',()=>{quiz.i++;quiz.said=null;ask()}))}else nav.append(el('p','mill-hint',when==='before'?'Not sure? Choose what you think.|Tidak pasti? Pilih apa yang anda fikir.':'Choose one answer.|Pilih satu jawapan.'))}
  const held=card.contains(document.activeElement)||document.activeElement===document.body;card.replaceChildren(h,body,nav);if(held)card.querySelector('nav .primary,.mill-answers button')?.focus({preventScroll:true})
 }
 function words(focus){
  if(trip.on){trip.draw();return}if(shift.on){shift.draw();return}if(quiz&&at<0){ask();return}quiz=null;
  if(ways.going){card.querySelectorAll('button').forEach(b=>b.disabled=true);return}
  const s=STATIONS[at],walking=visitor.isWalking(),body=el('div','mill-body'),nav=el('nav');
  const how=noise.voice(),aloud=press('mill-read'+(noise.busy?' on':''),noise.busy?'Stop|Henti':how==='english'?'Listen|Dengar (Inggeris)':'Listen|Dengar',()=>{noise.read(at,s?both(s.say,s.why):OVERVIEW);words('.mill-read')});aloud.setAttribute('aria-pressed',String(noise.busy));
  stops.forEach((b,i)=>{b.lastChild.textContent=pick(STATIONS[i].name);b.setAttribute('aria-label',STATIONS[i].n+'. '+pick(STATIONS[i].name));b.toggleAttribute('aria-current',i===at);b.classList.toggle('feeds',STATIONS[i].out.some(q=>q[1]))});
  if(s){body.append(el('p','mill-say',s.say),chips('Goes in|Masuk',s.into),chips('Comes out|Keluar',s.out),el('p','mill-why',s.why));
   if(s.n===2)body.append(el('p','mill-note','Time runs faster here than in a real mill.|Masa di sini berjalan lebih pantas daripada kilang sebenar.'));
   const next=STATIONS[at+1],back=press('back',at?'Back|Kembali':'Whole mill|Seluruh kilang',()=>go(at-1));nav.append(back,next?press('primary',next.name.split('|').map((t,i)=>['Next: ','Seterusnya: '][i]+t).join('|'),()=>go(at+1)):press('primary','Whole mill|Seluruh kilang',()=>go(-1)));if(s.n===8){nav.lastChild.classList.replace('primary','back');nav.append(press('primary','Choose a pathway|Pilih laluan',()=>ways.open()));if(ways.on){body.replaceChildren();ways.draw(body);const b=ways.button();nav.replaceChildren(press('back','Back|Kembali',()=>{ways.clear();go(7)}),...(b?[b]:[]))}}}
  else{body.append(el('p','mill-say','Fruit bunches come in on the left. Palm oil, kernels and POME come out on the right.|Tandan buah masuk dari kiri. Minyak sawit, isirong dan POME keluar di sebelah kanan.'));
   const u=el('ul','mill-three');for(const k in STREAMS){const li=el('li','',STREAMS[k].name);li.style.setProperty('--stream',hex(STREAMS[k].color));li.append(el('small','',STATIONS[STREAMS[k].from-1].name.split('|').map((t,i)=>['from station ','dari stesen '][i]+STREAMS[k].from+', '+t.toLowerCase()).join('|')));u.append(li)}
   body.append(el('p','mill-why','Three of the eight stations send dirty water to the POME tank:|Tiga daripada lapan stesen menghantar air kotor ke tangki POME:'),u);const did=trip.tried(),b1=press(did?'':'primary','Follow one bunch|Ikut satu tandan',()=>trip.start()),b2=press(did?'primary':'','Work one shift|Buat satu syif',()=>shift.start()),ways2=el('div','mill-do'),v=read(kept),d=due(v,did||shift.tried()),b0=d?press('primary',d==='before'?'Three questions first|Tiga soalan dahulu':'The same three questions|Tiga soalan yang sama',()=>{quiz={when:d,i:0,right:0,said:null};asked++;ask()}):null;b1.dataset.go='bunch';b2.dataset.go='shift';if(b0){b0.dataset.go='ask';b0.append(el('small','',d==='before'?'What do you know already? It takes a minute.|Apa yang anda sudah tahu? Hanya seminit.':'See what you have learned.|Lihat apa yang anda telah pelajari.'));b1.classList.remove('primary');b2.classList.remove('primary');ways2.append(b0)}b1.append(el('small','','Predict what 25 kg of fruit turns into.|Ramal apa yang terhasil daripada 25 kg buah.'));b2.append(el('small','','Seven jobs. Mistakes change the POME.|Tujuh kerja. Kesilapan mengubah POME.'));ways2.append(b1,b2);if(line(v)){const l=el('p','mill-note mill-grown',line(v));ways2.append(l)}body.prepend(ways2);nav.append(press('back','Look at the stations|Lihat stesen satu demi satu',()=>go(0)))}
  if(!s&&due(read(kept),trip.tried()||shift.tried())==='before')body.querySelectorAll('.mill-why,.mill-three').forEach(x=>x.remove());
  const h=el('h3','',ways.on&&s?'One mill, three pathways|Satu kilang, tiga laluan':s?s.name:'How a palm oil mill makes POME|Bagaimana kilang sawit menghasilkan POME');if(s&&!ways.on)h.prepend(el('b','',String(s.n)));if(!ways.on&&(s||trip.tried()||shift.tried()||due(read(kept),false)!=='before'))h.append(aloud);
  const held=card.contains(document.activeElement);card.replaceChildren(h,body,nav);if(held)card.querySelector(typeof focus==='string'&&focus||'.primary')?.focus({preventScroll:true});
  view.classList.toggle('walking',walking);for(const [k,t] of [['jump','Jump|Lompat'],['w','Forward|Ke hadapan'],['s','Back|Ke belakang'],['a','Left|Ke kiri'],['d','Right|Ke kanan'],['shift','Run|Lari']]){const b=view.querySelector(`.walkpad [data-key=${k}]`);if(!b)continue;b.setAttribute('aria-label',pick(t));if(k==='jump'||k==='shift')b.textContent=pick(t)}
  wholeB.textContent=pick('Whole mill|Seluruh kilang');wholeB.setAttribute('aria-pressed',String(at<0&&!walking));walkB.textContent=pick(walking?'Stop walking|Berhenti berjalan':'Walk|Berjalan');walkB.setAttribute('aria-pressed',String(walking));
  nameB.textContent=pick('Names|Nama');nameB.setAttribute('aria-pressed',String(named));soundB.textContent=pick('Sound|Bunyi');soundB.setAttribute('aria-pressed',String(loud))
 }
 /* ---------- camera ---------- */
 const goal=new T.Vector3(...WHOLE.at),look=goal.clone(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let yaw=WHOLE.yaw,pitch=WHOLE.pitch,dist=40,sy=yaw,sp=pitch,sd=dist,near=dist,W=1,H=1;
 const far=()=>W<H*1.45?ALONG:WHOLE,fit=s=>reach(s,camera.fov,W/Math.max(1,H));
 function aim(){const s=STATIONS[at]||far();goal.set(...s.at);yaw=s.yaw;pitch=s.pitch;dist=near=fit(s)}
 function go(i){noise.quiet();if(trip.on)trip.stop();if(shift.on)shift.stop(true);if(ways.on)ways.clear();if(visitor.isWalking()){if(i<0)visitor.setMode('orbit');else{const s=STATIONS[i];at=i;visitor.relocate(s.walk[0],s.walk[1],0);words();canvas.focus({preventScroll:true});return}}
  at=Math.max(-1,Math.min(STATIONS.length-1,i));words();aim();stops[at]?.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'});dispatchEvent(new CustomEvent('pome-mill',{detail:{station:at+1}}))}
 function walk(){const s=STATIONS[Math.max(0,at)];at=Math.max(0,at);visitor.setMode('first');visitor.relocate(s.walk[0],s.walk[1],0);if(!loud){loud=true;hear()}words()}
 const orbit=(dx,dy)=>{yaw=Math.max(-1.2,Math.min(1.2,yaw-dx));pitch=Math.max(.03,Math.min(1.2,pitch+dy))},zoom=d=>{dist=Math.max(2.6,Math.min(at<0?near*1.25:near*2.2,dist+d))};
 const trip=followBunch({scene,works,card,view,wholeB,stops,el,press,hex,label:hero,still,words,
  see(p,d,a=.10,b=.16){goal.copy(p);dist=d;yaw=a;pitch=b},
  stand(i){at=i;aim();dispatchEvent(new CustomEvent('pome-mill',{detail:{station:i+1}}))},leave(){at=-1;words();aim()},wide:()=>W/Math.max(1,H)});
 // The view that shows the tank, the three pipes and what comes back along the front of the hall.
 const RETURNS={at:[15.2,1.0,2.6],wide:33,high:9,yaw:.10,pitch:.27},NEAR={at:[23,1.2,1.2],wide:15,high:8,yaw:-.55,pitch:.30};
 const ways=millWays({scene,works,el,press,hex,label:(...a)=>label(...a),still,follow:trip.carry,travel,redraw:words,see(i){const s=i<0||W<H*1.45?NEAR:RETURNS;goal.set(...s.at);yaw=s.yaw;pitch=s.pitch;dist=near=fit(s)}});
 const shift=millShift({scene,works,card,view,wholeB,stops,el,press,still,look(s){goal.set(...s.at);yaw=s.yaw;pitch=s.pitch;dist=near=fit(s)},stand(i){at=i;aim()},leave(){at=-1;words();aim()},treat(cod){at=7;ways.load(cod);ways.open()}});
 const ray=new T.Raycaster(),spot=new T.Vector2();
 function choose(u,v){if(trip.on||shift.on)return;ray.setFromCamera(spot.set(u*2-1,1-v*2),camera);const sign=ray.intersectObjects(labels.filter(l=>l.visible&&l.material.visible&&l.userData.way===undefined),false)[0];if(sign)return go(sign.object.userData.station);
  const hit=ray.intersectObjects(works.root.children.filter(o=>/^s\d-/.test(o.name)),false)[0];if(hit)go(+hit.object.name[1]-1)}
 const visitor=explore(view,canvas,camera,world,orbit,choose,()=>{},zoom);visitor.configure({bounds:{x:27,z0:-3.9,z1:4.6},obstacles:SOLID,ground:()=>0});visitor.selectRole(4);visitor.setMode('orbit');
 visitor.on('mode',m=>{if(m==='orbit'){aim();sd=Math.min(sd,near);look.copy(visitor.position)}words()});visitor.on('step',e=>noise.step(e));noise.onread(()=>{if(!quiz&&!trip.on&&!shift.on)words()});
 let drag=null,moved=0;const touches=new Map();let gap=0;
 canvas.addEventListener('pointerdown',e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY};moved=touches.size>1?99:0;gap=0;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size>1&&!visitor.isWalking()){const [a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(dist*(gap/Math.max(20,d)-1));gap=d;drag={x:e.clientX,y:e.clientY};return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);if(visitor.isWalking())visitor.look(dx*.009,dy*.007);else orbit(dx*.005,dy*.004);drag={x:e.clientX,y:e.clientY}});
 const lifted=e=>{touches.delete(e.pointerId);if(!touches.size)drag=null;gap=0};
 canvas.addEventListener('pointerup',e=>{if(drag&&moved<6&&!visitor.isWalking()){const r=canvas.getBoundingClientRect();choose((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}lifted(e)});canvas.addEventListener('pointercancel',lifted);
 canvas.addEventListener('wheel',e=>{if(visitor.isWalking())return;e.preventDefault();zoom(dist*(e.deltaY>0?.1:-.1))},{passive:false});
 canvas.addEventListener('keydown',e=>{if(visitor.isWalking())return;const k={ArrowLeft:()=>orbit(-.1,0),ArrowRight:()=>orbit(.1,0),ArrowUp:()=>orbit(0,.07),ArrowDown:()=>orbit(0,-.07),'+':()=>zoom(-dist*.12),'=':()=>zoom(-dist*.12),'-':()=>zoom(dist*.12)}[e.key];if(k){k();e.preventDefault()}});
 const readable=signs({scene,camera,list:labels,limit:9,tall:tierName==='lite'?24:27,keep:()=>{const f=frameEl.getBoundingClientRect(),r=tools.getBoundingClientRect();return [[r.left-f.left-4,r.top-f.top-4,r.right-f.left,r.bottom-f.top]]}});
 /* ---------- sound ---------- */
 const hear=()=>noise.set(loud,open);
 /* ---------- drawing ---------- */
 let reduced=tierName==='lite',heavy=0,light=0,open=false,loop=0,last=0,time=0,closeUp=null;const auto=savedChoice()==='auto',fitted=new T.Vector3(1e9,0,0);
 const meter=view.querySelector('.mill-fps');
 const budget=frameBudget(renderer,(f,stats)=>{meter.textContent=f+' FPS';api.stats={f,...stats};if(!auto)return;const k=stats.pace,cost=Math.max(stats.cpuMs,stats.gpuMs??0)/k;heavy=f*k<58&&cost>11?heavy+1:0;light=f*k>=59&&cost<9?light+1:0;if(heavy>=2&&!reduced){reduced=true;budget.flight(true,false)}if(light>=12&&tierName!=='lite'&&reduced){reduced=false;budget.flight(false,false)}},{cap:tier.pixels});
 if(auto&&reduced)budget.flight(true,false);
 // Shadows are sharp where the learner looks: a small area up close, the whole hall from afar.
 function shade(){const wide=sd>17,c=sun.shadow.camera,r=wide?[33,11]:[8.5,8.5];if(closeUp===!wide&&look.distanceToSquared(fitted)<(wide?1e9:5))return;closeUp=!wide;fitted.copy(look);Object.assign(c,{left:-r[0],right:r[0],top:r[1],bottom:-r[1]});c.updateProjectionMatrix();sun.target.position.copy(wide?goal.clone().set(0,1,0):look);sun.position.copy(sun.target.position).addScaledVector(SUN,2.1);budget.refreshShadows()}
 function size(){W=canvas.clientWidth;H=canvas.clientHeight;if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio())){renderer.setSize(W,H,false);camera.aspect=W/Math.max(1,H);camera.updateProjectionMatrix();if(!visitor.isWalking()){const was=near;near=fit(STATIONS[at]||far());dist*=near/Math.max(.1,was)}}}
 let hall=0;
 function frame(now){
  if(!open)return;loop=requestAnimationFrame(frame);if(document.hidden){budget.idle();last=now;return}
  if(budget.tick(now)){last=now;return}const dt=Math.min(.08,(now-last)/1000);last=now;time+=dt;size();
  wind.value=time;atmosphere.update(time);works.step(dt,camera.position);ways.step(dt);shift.step(dt);trip.step(dt,camera);world.animate(time);const walking=visitor.frame(dt);
  const k=still?1:1-Math.exp(-dt*3.4);sy+=(yaw-sy)*k;sp+=(pitch-sp)*k;sd+=(dist-sd)*k;
  if(walking){look.copy(visitor.position);sd=6;const s=nearest(visitor.position.x),i=STATIONS.indexOf(s);if(i!==at){at=i;words()}}
  else{look.lerp(goal,k);camera.position.set(look.x+sd*Math.cos(sp)*Math.sin(sy),Math.max(.25,look.y+sd*Math.sin(sp)),look.z+sd*Math.cos(sp)*Math.cos(sy));camera.lookAt(look)}
  shade();for(const l of labels)l.visible=l.userData.way!==undefined?l.userData.way===ways.way&&!trip.on&&!ways.going:named&&!walking&&!trip.moving&&!(shift.on&&shift.stage==='ask')&&!ways.on&&(l.scale.y>0)&&(at<0||l.userData.station===at||at===7||STATIONS.indexOf(STATIONS[l.userData.station])!==at&&sd<near*1.02&&labels.indexOf(l)<8);
  readable.update(dt,{w:W,h:H,on:named,walking});camera.updateMatrixWorld();grove?.(camera);
  noise.frame(dt,walking?camera.position.x:look.x,walking?camera.position.z:look.z+2.5,walking?visitor.viewHeading:0,look.x);wet.step(time);passing.step(time,at<0&&!walking&&!trip.on&&!shift.on);if(noise.busy&&(trip.on||shift.on||quiz))noise.quiet();
  drawSmooth(renderer,()=>show(camera));budget.end()
 }
 // The big models write their depth first, so nothing behind a tank or a wall is ever lit.
 const show=depthFirst(renderer,scene,works.root.children.filter(o=>/^(hall|s\d|drain)-[CDE]$/.test(o.name)));
 await uploadMaps(renderer,scene);if(tierName!=='lite')wet.mirror(renderer,sharp?512:256);await linkInParts(renderer,scene,camera);await drawInParts(renderer,scene,camera);
 const again=()=>words();addEventListener('pome-lang',again);
 const api={
  show(station){open=true;size();words();if(station===undefined)station=at;at=-2;go(station??-1);size();aim();sy=yaw;sp=pitch;sd=dist;look.copy(goal);hear();budget.refreshShadows();last=performance.now();cancelAnimationFrame(loop);/* one loop, also when it is opened twice */loop=requestAnimationFrame(frame)},
  hide(){open=false;ways.clear();if(shift.on)shift.stop(true);if(trip.on)trip.stop(true);if(visitor.isWalking())visitor.setMode('orbit');visitor.stop();if(document.pointerLockElement===canvas)document.exitPointerLock();noise.close()},
  // Esc leaves the walk first, then the mill.
  back(){if(trip.on){trip.stop();return true}if(shift.on){shift.stop();return true}if(!visitor.isWalking())return false;visitor.setMode('orbit');return true},
  go,walk,visitor,trip,ways,shift,get station(){return at}
 };
 canvas.addEventListener('webglcontextlost',()=>{open=false;close('lost')});
 if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__mill=Object.defineProperties(Object.create(api),Object.getOwnPropertyDescriptors({get stats(){return api.stats},noise,wet,works,world,renderer,scene,camera,budget,labels,get cam(){return {yaw:sy,pitch:sp,dist:sd,near}},aimAt(x,y,z,d,a,b){goal.set(x,y,z);dist=d;yaw=a;pitch=b}}));
 return api
}
