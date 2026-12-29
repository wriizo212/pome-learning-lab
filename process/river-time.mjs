import * as T from './three.module.min.js';
import {smoothEdges,drawSmooth} from './smooth-edges.mjs?v=lab105';
import {sky,environment,premiumSurfaces,wind} from './life.mjs?v=lab102';
import {loadNature} from './nature.mjs?v=lab114';
import {inTime} from './asset.mjs?v=lab114';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {TIERS,resolveTier,savedChoice} from './quality.mjs?v=lab59';
import {frameBudget} from './frame-budget.mjs?v=lab101';
import {linkInParts,drawInParts,uploadMaps} from './rehearse.mjs?v=lab101';
import {builder} from './build-steps.mjs?v=lab101';
import {graphicsAwake,trustShaders,shaderReport} from './swift-start.mjs?v=lab94';
import {liquidClock} from './molecules.mjs?v=lab102';
import {reach} from './mill-model.mjs?v=lab99';
import {pick} from './words.mjs?v=lab101';
import {keep,tried} from './proof-card.mjs?v=lab118';
import {riverWorld,OUTLET} from './river-world.mjs?v=lab115';
import {DAYS,START,FULL,FISH,WAYS,ASK,LEVEL,NOTE,river} from './river-days.mjs?v=lab104';
/*
 "The river over 14 days": a river cut open, and a time line. The learner predicts, lets the days
 pass and sees what happens to the oxygen, the fish and the colour of the water; then chooses a
 treatment, and another one to compare. The days themselves come from river-days.mjs.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const NS='http://www.w3.org/2000/svg',svg=(tag,o,text)=>{const e=document.createElementNS(NS,tag);for(const k in o)e.setAttribute(k,o[k]);if(text)e.textContent=text;return e};
const num=v=>v.toFixed(1);
export async function buildRiver(view,{close}){
 const step=builder('river',2),tierName=resolveTier(),tier=TIERS[tierName],hi=tier.detail>=.65,sharp=tierName==='high';
 const N=await inTime(loadNature(sharp),45e3).catch(()=>null);
 const frameEl=view.querySelector('.reactor-frame'),canvas=frameEl.querySelector('canvas'),card=view.querySelector('.mill-card'),strip=view.querySelector('.rt-time');
 const renderer=trustShaders(new T.WebGLRenderer({canvas,antialias:sharp,powerPreference:'high-performance'}));graphicsAwake();if(sharp)smoothEdges(renderer);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=tierName==='lite'?T.BasicShadowMap:T.PCFSoftShadowMap;deepShadow(renderer);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,2,.1,240);scene.userData.build='river';scene.fog=new T.FogExp2(0xb3c5bd,.0052);
 const atmosphere=sky(scene,{sunDir:new T.Vector3(-6,11,8),horizon:0xd9ebe9,zenith:0x6ba1d0});environment(renderer,scene,{intensity:.62});
 scene.add(new T.HemisphereLight(0xeaf2f8,0x8f9a72,1.25));const sun=new T.DirectionalLight(0xfff1d6,2.6);sun.position.set(-8,13,12);sun.target.position.set(0,0,-3);sun.castShadow=true;sun.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-15,right:15,top:9,bottom:-9,near:1,far:45});scene.add(sun,sun.target);
 await step('light');const world=riverWorld({scene,nature:N,tier,sharp,hi});await step('land');premiumSurfaces(scene,tier,renderer);
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 /* ---------- names in the picture: plain page text, so they are always sharp ---------- */
 const NAMES=[[[OUTLET[0],1.45,OUTLET[1]-.7],'The mill’s outlet|Alur keluar kilang',[-3.6,-.62,2.2],'From the mill|Dari kilang'],[[-7.4,.30,-1.0],'Upstream, before the mill|Hulu, sebelum kilang',[-5.0,-2.35,2.2],'Upstream|Hulu'],[[4.6,.30,-1.4],'Downstream, after the mill|Hilir, selepas kilang',[1.7,-2.35,2.2],'Downstream|Hilir']].map(([at,text,near,short])=>{const e=el('span','rt-name');frameEl.append(e);return{wide:new T.Vector3(...at),tall:new T.Vector3(...near),text,short,e}}),spot=new T.Vector3();
 /* ---------- the lesson ---------- */
 const S={stage:0,way:null,ways:[],day:0,limit:0,said:[null,null,null],right:0,playing:false,to:0,again:tried('days')};
 const order=ASK.map(()=>{const a=[0,1,2];for(let i=2;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a});
 const wayOf=id=>WAYS.find(w=>w.id===id),now=()=>river(S.way||'none',S.day),outlet=()=>S.day<START||!S.way?WAYS[0].outlet:wayOf(S.way).outlet;
 /* the time line */
 const play=press('rt-play','',()=>S.playing?halt():go(S.day>=S.limit-.01?0:S.day,S.limit)),range=el('input','rt-range'),dayText=el('output','rt-day'),marks=el('div','rt-marks');range.type='range';range.min=0;range.max=DAYS;range.step=.1;range.value=0;
 const track=el('div','rt-track');track.append(range,marks);strip.append(play,track,dayText);
 range.oninput=()=>{halt();const v=Math.min(S.limit,+range.value);range.value=v;const jump=Math.abs(v-S.day)>1.2;S.day=v;apply(jump);if(S.next&&v>=S.limit-.01)finish();else redraw()};
 // What waits for the days to pass happens also when the learner pauses and moves the days by hand.
 const finish=()=>{const f=S.next;S.next=null;f?.();redraw()};
 function apply(hard){if(guest?.state){const s=guest.state();world.set(s,s.outlet,hard);return}world.set(now(),outlet(),hard)}
 function halt(){if(S.playing){S.playing=false;redraw()}}
 function go(from,to,done){S.day=from;S.to=to;if(done)S.next=done;apply(from===0);if(still){S.day=to;apply(true);finish();return}S.playing=true;redraw()}
 const speed=()=>S.to<=START?.55:1.25; // days in a second: slow at first, so the order can be seen
 /* readings */
 const box=el('div','rt-now'),oxy=el('div','rt-oxy'),fishRow=el('div','rt-fish'),cod=el('p','rt-cod');
 oxy.append(el('span','rt-label'),el('b'),el('i','rt-bar'),el('em'));oxy.querySelector('.rt-bar').append(document.createElement('i'));fishRow.append(el('span','rt-label'),el('b'));const school=el('span','rt-school');school.setAttribute('aria-hidden','true');for(let i=0;i<FISH;i++){const s=svg('svg',{viewBox:'0 0 26 14',class:'rt-one'});s.append(svg('path',{d:'M1 7C5 1.5 13 .8 18.5 6L25 2.2C23.6 5.4 23.6 8.6 25 11.8L18.5 8C13 13.2 5 12.5 1 7Z'}),svg('circle',{cx:5.6,cy:5.9,r:1}));school.append(s)}fishRow.append(school);cod.append(el('i'),el('span'));box.append(oxy,fishRow,cod);box.setAttribute('role','group');view.insertBefore(box,strip);
 const WATER=[[60,'Clear water|Air jernih'],[180,'Slightly cloudy|Sedikit keruh'],[600,'Cloudy water|Air keruh'],[1e9,'Brown water|Air perang']];
 function readings(){
  const r=now();oxy.children[0].textContent=pick(W<430?'Oxygen|Oksigen':'Oxygen in the water|Oksigen dalam air');oxy.children[1].textContent=num(r.oxygen)+' mg/L';oxy.dataset.level=r.level;oxy.querySelector('.rt-bar i').style.transform=`scaleX(${(r.oxygen/FULL).toFixed(3)})`;oxy.children[3].textContent=pick(LEVEL[r.level]);
  fishRow.children[0].textContent=pick(W<430?'Fish|Ikan':'Fish here|Ikan di sini');fishRow.children[1].textContent=pick(`${r.fish} of ${FISH}|${r.fish} daripada ${FISH}`);[...school.children].forEach((s,i)=>s.classList.toggle('gone',i>=r.fish));
  cod.children[1].textContent=pick(WATER.find(w=>r.cod<=w[0])[1])+`, COD ${r.cod.toLocaleString('en')} mg/L`;cod.children[0].style.background=`color-mix(in oklab,#4a2a12 ${Math.round(r.murk*100)}%,#8fd0c2)`;
  const d=Math.floor(S.day+.001);dayText.textContent=pick(`Day ${d}|Hari ${d}`);range.value=S.day;range.setAttribute('aria-valuetext',pick(`Day ${d}, oxygen ${num(r.oxygen)} milligrams per litre, ${r.fish} fish|Hari ${d}, oksigen ${num(r.oxygen)} miligram seliter, ${r.fish} ikan`));strip.style.setProperty('--at',S.day/DAYS);strip.style.setProperty('--open',S.limit/DAYS)
 }
 /* oxygen over the days, one line for each treatment that was tried */
 let head=null,plot=null;
 function chart(){
  const W=330,H=148,L=26,R=8,TOP=12,B=22,x=d=>L+(W-L-R)*d/DAYS,y=o=>TOP+(H-TOP-B)*(1-o/8),fig=el('figure','rt-chart'),s=svg('svg',{viewBox:`0 0 ${W} ${H}`,role:'img',class:'rt-graph'}),cap=el('figcaption','','Oxygen (mg/L) on each day|Oksigen (mg/L) pada setiap hari');
  s.append(svg('rect',{x:L,y:y(3),width:W-L-R,height:y(0)-y(3),class:'rt-low'}));for(const o of [0,3,5,8]){s.append(svg('line',{x1:L,x2:W-R,y1:y(o),y2:y(o),class:'rt-grid'}),svg('text',{x:L-6,y:y(o)+4,'text-anchor':'end'},String(o)))}
  s.append(svg('text',{x:W-R-4,y:y(3)+13,'text-anchor':'end',class:'rt-in'},pick('too little for fish|terlalu sedikit untuk ikan')));for(const d of [0,3,7,14])s.append(svg('text',{x:x(d),y:H-6,'text-anchor':d===14?'end':'middle'},d===0?pick('Day 0|Hari 0'):String(d)));s.append(svg('line',{x1:x(START),x2:x(START),y1:TOP,y2:y(0),class:'rt-start'}));
  const list=S.ways.length?S.ways:['none'];for(const id of list){const path=svg('path',{class:'rt-line',stroke:wayOf(id).color});path.dataset.way=id;path.classList.toggle('back',id!==(S.way||'none'));s.append(path)}head=svg('circle',{r:4.5,class:'rt-head'});s.append(head);
  const ends=list.map(id=>pick(wayOf(id).name)+': '+pick('day 14|hari 14')+', '+num(river(id,DAYS).oxygen)+' mg/L');s.setAttribute('aria-label',pick(cap.textContent)+(S.limit>=DAYS?'. '+ends.join('; '):''));
  const key=el('ul','rt-key');for(const id of S.ways){const li=el('li','',wayOf(id).name),seen=id!==S.way||S.limit>=DAYS&&!S.playing;li.style.setProperty('--way',wayOf(id).color);if(seen){const e=river(id,DAYS);li.append(el('small','',`day 14: ${num(e.oxygen)} mg/L, ${e.fish} fish|hari 14: ${num(e.oxygen)} mg/L, ${e.fish} ikan`))}key.append(li)}
  fig.append(cap,s,key);plot={x,y,s};return fig
 }
 const pathTo=(id,day)=>{let d='';for(let t=0;t<=day+1e-6;t+=.1){const r=river(id,t);d+=(d?'L':'M')+plot.x(t).toFixed(1)+' '+plot.y(r.oxygen).toFixed(1)}return d};
 function trace(){if(!plot?.s.isConnected)return;for(const p of plot.s.querySelectorAll('.rt-line')){const live=p.dataset.way===(S.way||'none');if(live||!p.getAttribute('d'))p.setAttribute('d',pathTo(p.dataset.way,live?Math.max(S.day,S.playing?0:S.limit>=DAYS?DAYS:S.day):DAYS))}const r=now();head.setAttribute('cx',plot.x(S.day));head.setAttribute('cy',plot.y(r.oxygen))}
 /* the words */
 function ask(i,then){
  const q=ASK[i],said=S.said[i],list=el('div','mill-answers'),out=[el('p','mill-say mill-question',q.q),list];list.setAttribute('role','group');list.setAttribute('aria-label',pick(q.q));
  for(const k of order[i]){const told=said!==null,b=press(told&&!S.playing?k===0?'right':k===said?'wrong':'':told&&k===said?'mine':'',q.a[k],()=>{S.said[i]=k;if(k===0)S.right++;then()});b.disabled=told;list.append(b)}
  return out
 }
 // Another lesson may use the same river, for example the four-part case. It then draws the card.
 let guest=null,maker=null;const stage={scene,tier,sharp,hi,sunk:world.sunk,gifts:null,bottle:null};let warm=0;
 const focusAt=k=>{const s=shape(),n=k===null?null:NAMES[k];if(!n){aim();return}const p=s===TALL?n.tall:n.wide;goal.set(p.x,s.at[1],s.at[2]);dist=near*.62;yaw=s.yaw;pitch=s.pitch};
 // Any place in the river, for a guest that has something to show there; null goes back to the whole view.
 const lookTo=(x,y,z,part=.6)=>{if(x===null){aim();return}goal.set(x,y,z);dist=near*part};
 // The picture as it is now, for paper. It is taken in the same moment as it is drawn.
 const photo=()=>{try{drawSmooth(renderer,()=>renderer.render(scene,camera));return canvas.toDataURL('image/jpeg',.9)}catch{return ''}};
 const verdict=i=>{const p=el('p','mill-why rt-verdict',(S.said[i]===0?'You were right. |Ramalan anda betul. ':'The river shows something else. |Sungai menunjukkan sesuatu yang lain. ').split('|').map((t,k)=>t+ASK[i].why.split('|')[k]).join('|'));p.tabIndex=-1;p.setAttribute('role','status');return p};
 const choices=skip=>{const row=el('div','mill-answers rt-ways');for(const w of WAYS){const b=press('',w.name,()=>choose(w.id));b.style.setProperty('--way',w.color);b.dataset.way=w.id;b.disabled=skip.includes(w.id);b.setAttribute('aria-pressed',String(w.id===S.way));row.append(b)}return row};
 function choose(id){S.way=id;if(!S.ways.includes(id))S.ways.push(id);S.day=START;S.limit=START;
  if(S.stage===1){S.stage=2;apply(false);draw(true);return}
  if(S.stage===3)S.stage=4;S.limit=DAYS;go(START,DAYS,()=>{if(S.stage===4){S.stage=5;draw(true)}else draw()});draw(true)}
 function draw(focus){
  if(guest){guest.draw(focus);return}
  const body=el('div','mill-body'),nav=el('nav'),tell=[],title=['What happens to a river?|Apa yang berlaku kepada sungai?','Choose a treatment|Pilih satu rawatan','The treatment starts|Rawatan bermula','Try another treatment|Cuba rawatan lain','Same river, another treatment|Sungai sama, rawatan lain','Compare two rivers|Banding dua sungai','Now try it yourself|Sekarang cuba sendiri'][S.stage];
  if(S.stage===0){if(S.said[0]===null)tell.push(el('p','mill-say','This river is clean and has 12 fish. A palm oil mill upstream now lets out POME that is not treated.|Sungai ini bersih dan ada 12 ikan. Sebuah kilang sawit kini melepaskan POME yang tidak dirawat.'));tell.push(...ask(0,()=>{S.limit=START;draw();go(0,START,()=>draw(true))}));if(S.said[0]!==null&&!S.playing&&S.day>=START-.01){tell.push(verdict(0));nav.append(press('primary','Next: help the river|Seterusnya: bantu sungai',()=>{S.stage=1;S.day=START;apply();draw(true)}))}else if(S.said[0]===null)nav.append(el('p','mill-hint','Choose what you think. Then three days pass.|Pilih apa yang anda fikir. Kemudian tiga hari berlalu.'))}
  if(S.stage===1){tell.push(el('p','mill-say','It is day 3. The fish have left. From today the mill’s water goes through a treatment first. Which one?|Hari ke-3. Ikan sudah pergi. Mulai hari ini, air kilang melalui rawatan dahulu. Rawatan yang mana?'),choices(['none']));nav.append(el('p','mill-hint','You can try another one later.|Anda boleh cuba yang lain nanti.'))}
  if(S.stage===2){tell.push(...ask(1,()=>{S.limit=DAYS;draw();go(START,DAYS,()=>draw(true))}));if(S.said[1]!==null&&!S.playing&&S.limit===DAYS){tell.push(verdict(1));nav.append(press('primary','Next: another treatment|Seterusnya: rawatan lain',()=>{S.stage=3;draw(true)}))}else if(S.said[1]===null)nav.append(el('p','mill-hint','Choose what you think. Then eleven days pass.|Pilih apa yang anda fikir. Kemudian sebelas hari berlalu.'))}
  if(S.stage===3){tell.push(el('p','mill-say','A fair test: the same river, the same day 3. Change only the treatment.|Ujian yang adil: sungai yang sama, hari ke-3 yang sama. Ubah rawatan sahaja.'),choices(S.ways))}
  if(S.stage===4)tell.push(el('p','mill-say','Watch the new line. Is it above or below the first one?|Perhatikan garisan baharu. Adakah ia di atas atau di bawah garisan pertama?'));
  if(S.stage===5){tell.push(...ask(2,()=>{keep('days',S.right,3,S.again);S.again=true;draw(true)}));if(S.said[2]!==null){tell.push(verdict(2),el('p','mill-say',`Your predictions: ${S.right} of 3 right. Saved in your learning record.|Ramalan anda: ${S.right} daripada 3 betul. Disimpan dalam rekod pembelajaran anda.`));nav.append(press('primary','Explore freely|Teroka bebas',()=>{S.stage=6;draw(true)}))}}
  if(S.stage===6){tell.push(el('p','mill-say','Choose any treatment and move the days. Which river would you want beside your home?|Pilih mana-mana rawatan dan gerakkan hari. Sungai manakah yang anda mahu di sebelah rumah anda?'),choices([]));nav.append(press('back','Start again|Mula semula',restart))}
  const h=el('h3','',title);h.tabIndex=-1;const more=S.stage>1||S.said[0]!==null,held=card.contains(document.activeElement);
  body.append(...tell);if(more)body.append(chart());body.append(el('p','mill-note',NOTE),legend());card.replaceChildren(h,body);if(nav.children.length)card.append(nav);
  redraw();if(focus||held)(card.querySelector('.rt-verdict')||h).focus({preventScroll:true});if(focus){body.scrollTop=0;
   // On a phone the reason would be below the answers: bring all of it into view.
   const v=card.querySelector('.rt-verdict');if(v)body.scrollTop=Math.max(0,v.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom+8)}
 }
 const legend=()=>{const u=el('ul','rt-legend');for(const [c,t] of [['oxygen','Oxygen|Oksigen'],['waste','Waste|Sisa'],['bacteria','Bacteria|Bakteria']]){const li=el('li','',t);li.dataset.k=c;u.append(li)}return u};
 function restart(){Object.assign(S,{stage:0,way:null,ways:[],day:0,limit:0,said:[null,null,null],right:0,playing:false,next:null,again:true});apply(true);draw(true)}
 function redraw(){
  readings();trace();const locked=S.limit===0;range.disabled=play.disabled=locked;play.textContent=pick(S.playing?'Pause|Jeda':!locked&&S.day>=S.limit-.01?'Play again|Main semula':'Play|Main');strip.classList.toggle('locked',locked);strip.setAttribute('aria-label',pick('Time|Masa'));box.setAttribute('aria-label',pick('The river now|Sungai sekarang'));range.setAttribute('aria-label',pick('Day|Hari'));
  marks.replaceChildren(...[[0,'Day 0|Hari 0'],[START,'3: treatment starts|3: rawatan bermula'],[DAYS,'14|14']].map(([d,t])=>{const m=el('span','',t);m.style.setProperty('--d',d/DAYS);if(d===START)m.className='rt-mark-start';return m}));for(const n of NAMES)n.e.textContent=pick(shape()===TALL?n.short:n.text)
 }
 /* ---------- camera ---------- */
 const WIDE={at:[.2,-.75,0],wide:16.4,high:6.3,yaw:-.05,pitch:.115},TALL={at:[-1.2,-.7,0],wide:9.2,high:6.2,yaw:-.05,pitch:.13};let W=1,H=1,yaw=WIDE.yaw,pitch=WIDE.pitch,dist=14,near=14,sy=yaw,sp=pitch,sd=dist;const goal=new T.Vector3(...WIDE.at),look=goal.clone();
 const shape=()=>W<H*1.25?TALL:WIDE,centre=s=>goal.set(s.at[0],s.at[1]+(guest?.lift??0),s.at[2]),aim=()=>{const s=shape();centre(s);yaw=s.yaw;pitch=s.pitch;dist=near=reach(s,camera.fov,W/Math.max(1,H))};
 const orbit=(dx,dy)=>{yaw=Math.max(-.55,Math.min(.55,yaw-dx));pitch=Math.max(-.02,Math.min(.62,pitch+dy))},zoom=d=>{dist=Math.max(near*.45,Math.min(near*1.12,dist+d))};
 let gap=0,drag=null;const touches=new Map();
 canvas.addEventListener('pointerdown',e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];gap=0;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size>1){const [a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(dist*(gap/Math.max(20,d)-1));gap=d}else orbit((e.clientX-drag[0])*.004,(e.clientY-drag[1])*.003);drag=[e.clientX,e.clientY]});
 const lifted=e=>{touches.delete(e.pointerId);if(!touches.size)drag=null;gap=0};canvas.addEventListener('pointerup',lifted);canvas.addEventListener('pointercancel',lifted);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(dist*(e.deltaY>0?.08:-.08))},{passive:false});
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:()=>orbit(-.08,0),ArrowRight:()=>orbit(.08,0),ArrowUp:()=>orbit(0,.06),ArrowDown:()=>orbit(0,-.06),'+':()=>zoom(-dist*.1),'=':()=>zoom(-dist*.1),'-':()=>zoom(dist*.1)}[e.key];if(k){k();e.preventDefault()}});
 /* ---------- drawing ---------- */
 let reduced=tierName==='lite',heavy=0,light=0,open=false,loop=0,last=0,time=0,shown=0;const auto=savedChoice()==='auto';
 const budget=frameBudget(renderer,(f,stats)=>{api.stats={f,...stats};if(!auto)return;const k=stats.pace,cost=Math.max(stats.cpuMs,stats.gpuMs??0)/k;heavy=f*k<58&&cost>11?heavy+1:0;light=f*k>=59&&cost<9?light+1:0;if(heavy>=2&&!reduced){reduced=true;budget.flight(true,false)}if(light>=12&&tierName!=='lite'&&reduced){reduced=false;budget.flight(false,false)}},{cap:tier.pixels});if(auto&&reduced)budget.flight(true,false);
 function size(){W=canvas.clientWidth;H=canvas.clientHeight;if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio())){renderer.setSize(W,H,false);camera.aspect=W/Math.max(1,H);camera.updateProjectionMatrix();const was=near,s=shape();near=reach(s,camera.fov,camera.aspect);centre(s);dist*=near/Math.max(.1,was)}}
 function names(){let taken=[];const tall=shape()===TALL,roof=tall?(box.offsetHeight||view.querySelector('.mr-now')?.offsetHeight||0)+34:104;if(tall!==names.tall){names.tall=tall;for(const n of NAMES){n.w=undefined;n.e.textContent=pick(tall?n.short:n.text)}}for(const n of NAMES){spot.copy(tall?n.tall:n.wide).project(camera);const w=n.w??=n.e.offsetWidth,ax=(spot.x+1)/2*W,x=Math.max(w/2+8,Math.min(W-w/2-8,ax)),yy=(1-spot.y)/2*H,on=spot.z<1&&ax>10&&ax<W-10&&yy>roof&&yy<H-(guest?.lift?20:tall?82:96)&&!taken.some(t=>Math.abs(t[0]-x)<(t[2]+w)/2+6&&Math.abs(t[1]-yy)<34);n.e.style.visibility=on?'visible':'hidden';if(on){taken.push([x,yy,w]);n.e.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(yy-30).toFixed(1)}px)`}}}
 function frame(t){
  if(!open)return;loop=requestAnimationFrame(frame);if(document.hidden){budget.idle();last=t;return}
  if(budget.tick(t)){last=t;return}const dt=Math.min(.08,(t-last)/1000);last=t;time+=dt;size();
  if(S.playing){S.day=Math.min(S.to,S.day+dt*speed());apply();if(S.day>=S.to){S.playing=false;finish()}else if(time-shown>.07){shown=time;readings();trace()}}
  if(!still){wind.value=time;liquidClock.value=time}atmosphere.update(time);world.step(dt,still?0:time,still);if(guest?.tick?.(dt,still?0:time,still))budget.refreshShadows();world.grove?.(camera);
  const k=still?1:1-Math.exp(-dt*3.4);sy+=(yaw-sy)*k;sp+=(pitch-sp)*k;sd+=(dist-sd)*k;look.lerp(goal,k);camera.position.set(look.x+sd*Math.cos(sp)*Math.sin(sy),Math.max(.12,look.y+sd*Math.sin(sp)),look.z+sd*Math.cos(sp)*Math.cos(sy));camera.lookAt(look);camera.updateMatrixWorld();names();
  drawSmooth(renderer,()=>renderer.render(scene,camera));budget.end()
 }
 await uploadMaps(renderer,scene);await linkInParts(renderer,scene,camera);await drawInParts(renderer,scene,camera);
 addEventListener('pome-lang',()=>{for(const n of NAMES)n.w=undefined;draw()});
 const api={S,get lesson(){return guest},
  guest(make){if(make===maker)return;guest?.leave();maker=make;guest=null;Object.assign(S,{stage:0,way:null,ways:[],day:0,limit:0,said:[null,null,null],right:0,playing:false,next:null,again:tried('days')});if(make)guest=make({S,card,view,el,press,go,apply,redraw,focusAt,refresh:apply,stage,lookTo,photo})},
  show(){open=true;size();aim();sy=yaw;sp=pitch;sd=dist;look.copy(goal);apply(true);draw(true);for(const n of NAMES)n.w=undefined;budget.refreshShadows();last=performance.now();cancelAnimationFrame(loop);/* one loop, also when it is opened twice */loop=requestAnimationFrame(frame)},hide(){open=false;halt()},
  // What a guest brought into the scene is made ready before it is seen.
  async ready(){const all=(stage.gifts?1:0)+(stage.bottle?2:0);if(all===warm)return;warm=all;const b=stage.bottle,seen=b?.root.visible;if(b)b.root.visible=true;await uploadMaps(renderer,scene);await linkInParts(renderer,scene,camera);await drawInParts(renderer,scene,camera);if(b)b.root.visible=seen},
  // To look at one day without the questions: used by the tests and for pictures.
  look(way,day){S.way=way;S.ways=[way];S.stage=6;S.limit=DAYS;S.playing=false;S.day=day;apply(true);draw()}};
 canvas.addEventListener('webglcontextlost',()=>{open=false;close('lost')});
 if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__river=Object.assign(Object.create(api),{world,renderer,scene,camera,budget,aimAt(x,y,z,d,a,b){goal.set(x,y,z);dist=d;yaw=a;pitch=b}}),Object.defineProperty(window.__river,'stats',{get:()=>api.stats});
 return api
}
