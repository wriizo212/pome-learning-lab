import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {panelCover,clearView} from './guide-kit.mjs?v=lab58';
import {store as learnerStore} from './learner.mjs?v=lab115';
import {openSkills} from './skills-panel.mjs?v=lab115';
import {skills} from './skills.mjs?v=lab75';
import {cases,caseFor,routeCases,EVIDENCE,SURE,endings} from './route-cases.mjs?v=lab58';

/*
 Field Shift, one incident per treatment route. The learner asks a crew member, finds the
 place in the 3D plant and picks the right lab slip, in any order, then decides how sure to
 be. Leaving, changing route or closing the tab keeps the case where it was.
*/
let store=null;
export const sharedCases=()=>store||=routeCases(learnerStore);

// Where things are, in scene metres. pins: the three places. view: camera per place.
const PLACES={
 ponds:{pins:[[-3.7,1.1,2.6],[-9.4,1.35,.35],[6.4,.95,0]],all:{at:[-1.4,.5,.4],dist:21,yaw:.14,pitch:.66},close:{at:[-3.7,.5,2.5],dist:5.2,yaw:.3,pitch:.52}},
 uasb:{pins:[[-.35,3.1,1.05],[1.8,1.5,.6],[3.2,1.75,-1.95]],all:{at:[.4,1.4,0],dist:12.4,yaw:.18,pitch:.4},close:{at:[-.45,2.35,1],dist:4.6,yaw:.35,pitch:.16}},
 recovery:{pins:[[6.85,1.45,.2],[8.45,2.6,1.75],[1.8,1.5,.6]],all:{at:[4.2,.9,.6],dist:12.4,yaw:.16,pitch:.45},close:{at:[6.87,.02,.45],dist:3.3,yaw:-.2,pitch:.62}}
};
export function numberFace(n){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',{willReadFrequently:true});
 g.fillStyle='#e6ff9a';g.strokeStyle='#17342a';g.lineWidth=7;g.beginPath();g.arc(64,56,46,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(48,100);g.lineTo(80,100);g.lineTo(64,124);g.fill();
 g.fillStyle='#10271f';g.font='800 58px "Segoe UI",system-ui,sans-serif';g.textAlign='center';g.fillText(n,64,77);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
export function routeShift({view,scene,visitor,play,world,camera,home,labels,route,ground=()=>0}){
 const book=sharedCases(),frame=view.querySelector('.reactor-frame'),ui=document.createElement('section'),button=document.createElement('button');
 button.dataset.noi18n='';button.dataset.route='';button.setAttribute('aria-pressed','false');
 ui.className='guide route-case';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><button data-close></button></header><div class="body" tabindex="-1"><p class="lead"></p><p class="say" aria-live="polite"></p><p class="ask"></p><ul class="found"></ul><nav></nav><small class="made"></small></div>';
 frame.append(ui);const q=s=>ui.querySelector(s),nav=q('nav'),cover=panelCover(ui,frame),fx=play.sound.fx;
 let page='board',note='',good=null,order={},speaker=null,held=null;
 const id=()=>caseFor(route()),C=()=>cases[id()],run=()=>book.run(id()),place=()=>PLACES[route()];

 /* ---- what can be seen in the plant while a case is open ---- */
 const root=new T.Group();root.name='route incident';root.visible=false;scene.add(root);
 const mat=(color,roughness=.6,metalness=0,x={})=>new T.MeshStandardMaterial({color,roughness,metalness,...x});
 const put=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
 const signs={},pins=[0,1,2].map(i=>{const s=new T.Sprite(new T.SpriteMaterial({map:numberFace(i+1),depthTest:false,depthWrite:false}));s.center.set(.5,.03);s.renderOrder=9;s.userData.n=i;s.visible=false;root.add(s);return s});
 const lamp=new T.MeshBasicMaterial({color:0xff9a2e,toneMapped:false});
 function prop(kind){
  if(signs[kind])return signs[kind];
  const g=new T.Group();root.add(g);signs[kind]=g;
  if(kind==='ponds'){
   // Mud and a wet track where the water ran over the bank and down the outer slope.
   const wet=mat(0x24170d,.72,0,{transparent:true,opacity:.9,vertexColors:true,envMapIntensity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),N=18,pos=[],col=[],idx=[];
   for(let i=0;i<=N;i++)for(let j=0;j<=6;j++){const f=i/N,side=j/6-.5,w=.42+.38*f+.1*Math.sin(i*2.3)+.08*Math.sin(i*4.1),x=-3.7+side*2*w+.07*Math.sin(i*1.7+j*2.2),z=1.95+f*1.75;pos.push(x,ground(x,z)+.025,z);const c=.75+.25*Math.sin(i*2.9+j*1.7),fade=Math.min(1,(1-Math.abs(side)*2)*3.2,f*7+.2,(1-f)*3.5);col.push(c,c,c,Math.max(0,fade))}
   for(let i=0;i<N;i++)for(let j=0;j<6;j++){const a=i*7+j;idx.push(a,a+7,a+1,a+1,a+7,a+8)}
   const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,4));geo.computeVertexNormals();
   const m=new T.Mesh(geo,wet);m.receiveShadow=true;m.renderOrder=1;g.add(m);
   const clump=mat(0x3a2819,.55),stick=mat(0x7b5a38,.85);
   for(let i=0;i<16;i++){const x=-3.7+Math.sin(i*2.4)*.6,z=2.05+(i%8)*.17,y=ground(x,z);const b=put(g,new T.IcosahedronGeometry(.03+.018*(i%3),1),clump,x,y+.03,z);b.scale.set(1.5,.5,1.1);b.rotation.y=i;
    if(i%4===0){const s=put(g,new T.CylinderGeometry(.012,.015,.42,7),stick,x+.1,y+.06,z);s.rotation.set(1.5,i,.4)}}
  }
  if(kind==='uasb'){
   const steel=mat(0xb7c2c2,.3,.85),c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d',{willReadFrequently:true});
   p.fillStyle='#fbfaf0';p.fillRect(0,0,256,256);p.lineWidth=16;for(const [a,b,col] of [[2.36,3.5,'#e0862e'],[3.5,5.2,'#d8dccf'],[5.2,7.06,'#4c9d57']]){p.strokeStyle=col;p.beginPath();p.arc(128,136,94,a,b);p.stroke()}
   p.strokeStyle=p.fillStyle='#14282a';p.lineWidth=5;for(let i=0;i<=10;i++){const a=2.36+i*.47;p.beginPath();p.moveTo(128+76*Math.cos(a),136+76*Math.sin(a));p.lineTo(128+100*Math.cos(a),136+100*Math.sin(a));p.stroke()}
   p.font='700 34px "Segoe UI",sans-serif';p.textAlign='center';p.fillText('GAS',128,214);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   const dial=new T.Group();dial.position.set(-.35,2.45,1.17);dial.rotation.y=.42;g.add(dial);
   put(dial,new T.CylinderGeometry(.27,.27,.09,48),steel,0,0,0).rotation.x=Math.PI/2;const face=put(dial,new T.CircleGeometry(.235,48),new T.MeshBasicMaterial({map}),0,0,.048);face.castShadow=false;
   const hand=new T.Group();hand.position.set(0,-.007,.056);hand.rotation.z=-(2.36+.62);dial.add(hand);put(hand,new T.BoxGeometry(.17,.014,.006),new T.MeshBasicMaterial({color:0xc8261c}),.07,0,0);put(dial,new T.CylinderGeometry(.02,.02,.02,20),steel,0,-.007,.06).rotation.x=Math.PI/2;
   put(dial,new T.CylinderGeometry(.03,.03,.34,16),steel,0,0,-.2).rotation.x=Math.PI/2
  }
  if(kind==='recovery'){
   const pool=mat(0x2c3b3d,.05,0,{transparent:true,opacity:.72,envMapIntensity:1.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),shape=new T.Shape();
   for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=.47+.09*Math.sin(3*a)+.05*Math.cos(5*a);shape[i?'lineTo':'moveTo'](Math.cos(a)*r*1.35,Math.sin(a)*r*.8)}
   const m=put(g,new T.ShapeGeometry(shape,1),pool,6.85,-.272,.86);m.rotation.x=-Math.PI/2;m.castShadow=false;m.renderOrder=1;
   put(g,new T.CylinderGeometry(.035,.045,.62,14),mat(0x9aa6a4,.35,.8),7.5,-.02,.62);put(g,new T.SphereGeometry(.075,22,14),lamp,7.5,.34,.62);put(g,new T.CylinderGeometry(.05,.06,.05,18),mat(0x23302d,.5,.4),7.5,.27,.62);
   g.userData.drop=put(g,new T.SphereGeometry(.022,12,10),mat(0xbfe6ee,.05,0,{transparent:true,opacity:.85}),6.85,-.02,.46)
  }
  g.visible=false;return g
 }
 function stage(){
  const r=route(),on=!ui.hidden&&!!C();root.visible=on;for(const k in signs)signs[k].visible=on&&k===r;
  if(on)prop(r).visible=true;
  const pinned=on&&page==='field';pins.forEach((s,i)=>{s.visible=pinned;if(pinned)s.position.set(...place().pins[i])})
 }

 /* ---- the card ---- */
 // A fixed shuffle per case and question, so the right answer is not always first.
 const mixed=(name,n)=>order[id()+name]||=(()=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a})();
 const add=(text,fn,cls,data)=>{const b=document.createElement('button');b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;if(data)Object.assign(b.dataset,data);nav.append(b);return b};
 const labelsOf={witness:'Ask the crew|Tanya kru',field:'Find the place|Cari tempatnya',lab:'Read the lab slip|Baca slip makmal'};
 const seat=()=>world.roles.findIndex(r=>r.spec.kit===C().witness.kit),actorOf=()=>world.roles[seat()].actor,who=()=>world.roles[seat()].person;
 // The crew member stops working and faces us while we ask.
 function release(){if(held===null)return;world.hold(held,null);world.roles[held].actor.radioHeading=null;held=null}
 function show(){
  button.textContent=pick('Investigate|Siasat kejadian');ui.setAttribute('aria-label',button.textContent);
  if(ui.hidden||!C())return;
  const c=C(),r=run(),done=!!r.ending,left=book.missing(id());
  if(done&&page!=='board')page='end';
  q('header b').textContent=pick(c.title);q('[data-close]').textContent=pick('Close|Tutup');
  const lead=q('.lead'),ask=q('.ask'),found=q('.found');nav.replaceChildren();found.hidden=!['board','decide','end'].includes(page);
  found.innerHTML='';for(const e of page==='board'?r.got:EVIDENCE){const li=document.createElement('li'),has=r.got.includes(e);li.className=has?'has':'';li.innerHTML='<i aria-hidden="true"></i><span></span>';li.children[1].textContent=has?pick(c[e].note):pick(labelsOf[e])+pick(' (not yet)| (belum)');found.append(li)}
  lead.hidden=page==='decide';lead.textContent='';ask.textContent='';
  if(page==='board'){
   lead.textContent=pick(c.call);ask.textContent=pick(`Evidence: ${r.got.length} of 3|Bukti: ${r.got.length} daripada 3`);
   for(const e of left)add(e==='witness'?labelsOf.witness.split('|').map((t,i)=>i?`Tanya ${who()}`:`Ask ${who()}`).join('|'):labelsOf[e],()=>go(e),left.length===3&&e==='witness'?'go':'',{go:e});
   if(done){page='end';return show()}
   add(left.length?'Decide now|Buat keputusan sekarang':'Decide|Buat keputusan',()=>go('decide'),left.length?'':'go',{go:'decide'})
  }
  if(page==='witness'){
   lead.textContent=pick(`${who()} was on duty. Which question gives useful evidence?|${who()} bertugas ketika itu. Soalan manakah memberi bukti yang berguna?`);
   for(const n of mixed('ask',3))add(c.witness.ask[n][0],()=>question(n),'',{n})
  }
  if(page==='field'){
   lead.textContent=pick('Which place shows the problem? Tap a number or choose a name.|Tempat manakah menunjukkan masalah? Tekan nombor atau pilih nama.');
   c.field.spots.forEach((s,n)=>add(s[0].split('|').map(t=>`${n+1} · ${t}`).join('|'),()=>spot(n),'',{n}))
  }
  if(page==='lab'){
   const metric=pick(c.lab.metric);
   if(!r.slip){lead.textContent=pick(`Which ${metric} slip can we use? We need: ${pick(c.lab.want,false)}.|Slip ${metric} manakah boleh digunakan? Kita perlukan: ${pick(c.lab.want,true)}.`);for(const n of mixed('slip',3))add(c.lab.slips[n][0],()=>slip(n),'slip',{n})}
   else{const s=c.lab.slips.find(x=>x[1]);lead.textContent=pick(s[3]);ask.innerHTML='<span class="reading"></span>';ask.firstChild.textContent=`${metric}  ${s[2].toLocaleString('en')}`;ask.append(pick(' Which unit belongs here?| Unit manakah yang betul?'));for(const n of mixed('unit',3))add(c.lab.units[n][0],()=>unit(n),'',{n})}
  }
  if(page==='decide'){
   ask.textContent=pick('What caused it?|Apakah puncanya?');for(const n of mixed('cause',3))add(c.causes[n][0],()=>cause(n),'',{n});
   if(left.length)add('Not enough evidence yet|Bukti belum cukup',wait,'',{wait:''})
  }
  if(page==='sure'){lead.textContent=pick(c.causes.find(x=>x[1])[0])+'.';ask.textContent=pick('How sure are we?|Sejauh mana kita pasti?');SURE.forEach((t,n)=>add(t,()=>sure(n),'',{n}))}
  if(page==='end'){
   lead.textContent=pick(endings[r.ending])+'. '+pick(c.sureWhy);found.hidden=false;ask.textContent=pick('Next step: |Langkah seterusnya: ')+pick(c.next);
   note='You showed: |Anda menunjukkan: '.split('|').map((t,i)=>t+Object.values(skills).map(s=>s.name.split('|')[i].toLowerCase()).join(', ')+'.').join('|');good=true;
   add('My skills|Kemahiran saya',e=>openSkills(e.currentTarget),'',{skills:''});add('Do it again|Ulang kes',()=>{book.again(id());order={};page='board';note='';good=null;fx.ui();view3();show();focus()},'',{again:''});add('Finish|Selesai',()=>close(),'go')
  }
  if(!['board','end'].includes(page))add('Back|Kembali',()=>{page='board';note='';good=null;fx.ui();hush();view3();show();focus()},'back',{back:''});
  q('.say').textContent=note?pick(note):'';if(good===null)delete q('.say').dataset.good;else q('.say').dataset.good=good;
  q('.made').textContent=book.saved?pick('Invented class data. Your progress stays on this device.|Data rekaan untuk kelas. Kemajuan anda disimpan pada peranti ini.'):pick('Invented class data. This browser cannot save your progress.|Data rekaan untuk kelas. Pelayar ini tidak dapat menyimpan kemajuan anda.');
  q('.body').scrollTop=0;stage()
 }
 const focus=()=>(nav.querySelector('.go')||nav.querySelector('button')||q('.body')).focus({preventScroll:true});
 function hush(){play.sound.hush();if(speaker){speaker.talk(false);speaker=null}}
 function result(ok,text){good=ok;note=text;if(ok)fx.success();else fx.drop();}
 async function view3(){
  if(page==='witness'){if(held!==null)return;const a=actorOf(),p=a.g.position,at=[p.x,p.y+.6,p.z],turn=held=seat();world.hold(held,'talk');const v=await clearView(scene,a.g,at,3.2,(a.heading??0)+Math.PI+.3,.14,world.roles.map(r=>r.actor.g));
   if(held!==turn||page!=='witness'||ui.hidden)return;a.radioHeading=v.yaw-Math.PI;camera({at,dist:3.2,yaw:v.yaw,pitch:v.pitch});return}
  release();
  if(page==='field'){camera(run().got.includes('field')?place().close:place().all);return}
  if(page==='end'||page==='board')camera(place().all)
 }
 function go(p){page=p;note='';good=null;fx.ui();hush();view3();show();focus()}
 function question(n){
  const ok=book.ask(id(),n),line=C().witness.ask[n][2];if(ok===null)return;
  hush();result(ok,line);if(ok)page='board';speak(line);show();if(ok)focus();else q('.say').scrollIntoView({block:'nearest'})
 }
 // Only a voice that is stored on this device. Otherwise the caption carries the line.
 function speak(line){
  if(!play.sound.enabled)return;const ms=pick('0|1')==='1',using=ms?play.sound.deviceVoice('ms','id'):play.sound.deviceVoice('en');if(!using)return;
  const a=actorOf();speaker=a;play.sound.say(pick(line),{using,onstart:()=>a.talk(true),onend:()=>{a.talk(false);if(speaker===a)speaker=null}})
 }
 function spot(n){const ok=book.look(id(),n);if(ok===null)return;result(ok,C().field.spots[n][2]);if(ok){camera(place().close);page='board'}show();if(ok)focus()}
 function slip(n){const ok=book.slip(id(),n),s=C().lab.slips[n];if(ok===null)return;fx.paper();result(ok,ok?'':s[3]);show();if(ok)focus()}
 function unit(n){const ok=book.unit(id(),n);if(ok===null)return;result(ok,ok?C().lab.unitWhy:'That unit measures something else. Look at what was tested.|Unit itu mengukur perkara lain. Lihat apa yang diuji.');if(ok)page='board';show();if(ok)focus()}
 function cause(n){
  const r=book.conclude(id(),n),c=C().causes[n];if(r===null)return;
  if(r==='guess'){result(false,'That is a guess for now. Find the missing evidence first.|Buat masa ini, itu tekaan. Cari dahulu bukti yang belum ada.')}
  else if(r==='right'){result(true,'');page='sure'}
  else result(false,c[3]);
  show();if(r==='right')focus()
 }
 function wait(){page='board';result(true,'Good decision. A careful scientist waits for enough evidence.|Keputusan yang baik. Saintis yang teliti menunggu bukti yang cukup.');show();focus()}
 function sure(n){const ok=book.sure(id(),n);if(ok===null)return;result(ok,ok?'':n===0?'One lab result can still be wrong. What would make us more certain?|Satu keputusan makmal masih boleh silap. Apakah yang boleh menambah keyakinan kita?':'We have three pieces of evidence, so it is more than a guess.|Kita ada tiga bukti, jadi ini lebih daripada tekaan.');if(ok){page='end';view3()}show();if(ok)focus()}
 function open(){
  if(!C())return;if(visitor.isWalking())visitor.setMode('orbit');
  view.dispatchEvent(new CustomEvent('guide-open',{detail:'route'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  ui.hidden=false;view.classList.add('in-guide');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});
  page=run().ending?'end':'board';note='';good=null;
  if(!run().ending&&(run().got.length||run().slip))note='Welcome back. Your evidence is still here.|Selamat kembali. Bukti anda masih ada di sini.';
  if(run().cause&&!run().ending)page='sure';view3();show();focus()
 }
 function close(back=true){if(ui.hidden)return;hush();release();ui.hidden=true;stage();view.classList.remove('in-guide');labels(true);button.setAttribute('aria-pressed','false');if(back!==false){home();button.focus({preventScroll:true})}}
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='route')close(false)});
 addEventListener('pome-lang',show);show();
 let last=null;
 return {button,open,close,book,root,
  // Build the props once during loading so opening a case never stalls a frame.
  prepare(kinds){kinds.forEach(prop);return root},
  sync(){const r=route();if(r===last)return;last=r;button.hidden=!caseFor(r);if(!ui.hidden)close(false)},
  get active(){return !ui.hidden},get cover(){return cover.now},get state(){return {page,route:route(),id:id(),run:structuredClone(run())}},
  tap(ray){if(page!=='field')return;const hit=ray.intersectObjects(pins,false)[0];if(hit)spot(hit.object.userData.n)},
  step(t,eye){
   if(ui.hidden)return;if(speaker)play.sound.voice(speaker);
   for(const s of pins)if(s.visible){const d=s.position.distanceTo(eye.position)*.062;s.scale.set(d,d,1)}
   const drop=signs.recovery?.userData.drop;if(drop&&route()==='recovery'){const f=t*.7%1;drop.position.y=-.04-.23*f*f;drop.visible=f<.98;lamp.color.setRGB(1,.42+.16*Math.sin(t*4),.1)}
  }}
}
