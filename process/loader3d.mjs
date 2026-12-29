/*
 Loads each 3D scene only when it is needed, so the page opens fast on school computers:
  - the UASB / integrated plant when the process model scrolls near the screen (or a
    recovery pathway is chosen);
  - the conventional ponds only when that pathway is chosen.
 While a scene loads, the flat diagram stays visible with a progress bar.
 The first time a 3D view appears, a short how-to card explains the controls.
*/
const V='lab112';
import {stopped} from './keep.mjs?v=lab112';
import {progressCard} from './progress.mjs?v=lab101';
import {order} from './build-steps.mjs?v=lab101';
import {near} from './near.mjs?v=lab112';
import {firstLook} from './first-look.mjs?v=lab110';
import {wakeGraphics} from './swift-start.mjs?v=lab94';
const stage=document.querySelector('.stage'),opt=i=>document.querySelector(`[data-option="${i}"]`);
const T=(en,ms)=>window.pomeLang?.()==='en'?en:ms;
const progress=progressCard(),home=document.createComment('3D loading card');
stage?.querySelector(':scope>svg:not(.ico)')?.before(home);home.after(progress.card);
// Once the empty 3D view replaces the flat diagram, the card moves into it.
addEventListener('pome-build',({detail:d})=>{
 if(!d.stage||progress.card.hidden||progress.card.parentElement!==stage&&!progress.card.parentElement?.matches('.stage>.first-look'))return;
 stage.querySelector('.reactor-view[aria-busy]:not([hidden])>.reactor-frame')?.append(progress.card)
});
let reactor=null,ponds=null;
const loading=new Set(),lost=new Set();
const first=firstLook(stage,{way:()=>opt(0)?.classList.contains('active')?0:opt(2)?.classList.contains('active')?2:1,failed:kind=>lost.has(kind)});first.sync();
function busy(kind,on){
 if(on)loading.add(kind);else if(kind)loading.delete(kind);
 first.sync();const box=first.box();if(box){if(progress.card.parentElement!==box)box.append(progress.card)}else if(progress.card.parentElement!==stage)home.after(progress.card);
 // Only the view the student is looking at gets a card, and it is built first.
 const now=wanted();order.front=now;order.busy=loading;if(!loading.has(now))progress.stop();else if(progress.card.hidden||progress.kind!==now)progress.start(now)
}
function fail(kind,e){
 lost.add(kind);
 // A view that stopped half way was perhaps already in sight: take it away and bring the diagram back.
 for(const v of stage?.querySelectorAll('.reactor-view')||[])if(v.classList.contains('ponds-view')===(kind==='ponds')&&v.querySelector('.early-pad')){v.remove();if(!stage.querySelector('.reactor-view:not([hidden])'))stage.querySelector(':scope>svg:not(.ico)').style.display=''}
 console.info('3D view not loaded.',e?.message);if(stage)stopped(stage,'load',{0:'#ponds',2:'#recovery'}[document.querySelector('[data-option].active')?.dataset.option]||'#uasb')}
// A browser without 3D ends here with no view: the flat diagram is what it can show.
function done(kind,q){if(!stage?.querySelector(':scope>'+q))lost.add(kind)}
function load(kind){
 if(kind==='reactor'&&!reactor){busy(kind,true);reactor=import(`./reactor.mjs?v=${V}`).catch(e=>fail(kind,e)).finally(()=>{done(kind,'.reactor-view:not(.ponds-view)');busy(kind,false);tips()})}
 if(kind==='ponds'&&!ponds){near('ponds');busy(kind,true);ponds=import(`./ponds3d.mjs?v=${V}`).catch(e=>fail(kind,e)).finally(()=>{done(kind,'.ponds-view');busy(kind,false);tips()})}
 return kind==='reactor'?reactor:ponds;
}
// Other parts of the page (the comparison, the demo) may need a view that is not on screen.
window.pomeLoad3D=kind=>{order.asked.add(kind);return load(kind)};if(stage)wakeGraphics();
const wanted=()=>opt(0)?.classList.contains('active')?'ponds':'reactor';
if(stage){
 new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))load(wanted())},{rootMargin:innerWidth<800?'250px':'700px'}).observe(stage);
 for(const [i,kind] of ['ponds','reactor','reactor'].entries())opt(i)?.addEventListener('click',()=>{load(kind);busy();setTimeout(busy)});
 opt(0)?.addEventListener('pointerenter',()=>near('ponds'),{once:true});
 // A choice made while the page was still loading would otherwise be lost.
 if(window.pomePick&&!location.hash&&!opt(window.pomePick)?.classList.contains('active'))opt(window.pomePick)?.click();
 // Jump to the mission, keeping its first sound behind a deliberate launch tap.
 if(['#uasb','#recovery'].includes(location.hash)){
  opt(location.hash==='#recovery'?2:1)?.click();
  load('reactor').then(()=>document.querySelector('.reactor-view:not(.ponds-view) .reactor-frame')?.scrollIntoView({block:'center'}))
 }
 if(location.hash==='#ponds'){
  opt(0)?.click();
  load('ponds').then(()=>document.querySelector('.ponds-view .reactor-frame')?.scrollIntoView({block:'center'}))
 }
 if(location.hash==='#lab'){
  opt(1)?.click();
  load('reactor').then(()=>document.querySelector('.lab-visit')?.click())
 }
 if(location.hash==='#shift'){
  opt(1)?.click();
  load('reactor').then(()=>{document.querySelector('.reactor-view:not(.ponds-view) .tips3d button')?.click();document.querySelector('.shift-launch')?.click()})
 }
 if(location.hash==='#adventure'){
  opt(1)?.click();
  load('reactor').then(()=>document.getElementById('adventure')?.scrollIntoView({block:'center'}))
 }
}

/* ---------- first-time 3D tips ---------- */
const SEEN='pome-3d-tips';
function tips(){
 let seen=false;try{seen=localStorage.getItem(SEEN)==='1'}catch{}
 if(seen)return;
 const frame=[...document.querySelectorAll('.reactor-view:not([hidden]) .reactor-frame')][0];if(!frame||frame.querySelector('.tips3d'))return;
 const card=document.createElement('div');card.className='tips3d';card.setAttribute('role','dialog');card.setAttribute('aria-label',T('How to use the 3D view','Cara guna paparan 3D'));
 card.innerHTML=`<h4>${T('How to explore','Cara meneroka')}</h4><ol>
  <li><b>🖱️ ${T('Drag','Seret')}</b> ${T('to turn the plant, scroll to zoom.','untuk memusing loji, skrol untuk zum.')}</li>
  <li><b>👆 ${T('Click a label','Klik label')}</b> ${T('to learn what each part does.','untuk tahu fungsi setiap bahagian.')}</li>
  <li><b>▶ ${T('Play as a worker','Main sebagai pekerja')}</b> ${T('to walk around: W A S D to move, Shift to run, E to talk.','untuk berjalan: W A S D untuk bergerak, Shift untuk lari, E untuk bercakap.')}</li>
  <li><b>🧪 ${T('Molecules','Molekul')}</b> ${T('shows what happens inside the water.','menunjukkan apa yang berlaku di dalam air.')}</li></ol>
  <button type="button">${T('Got it!','Faham!')}</button>`;
 card.querySelector('button').onclick=()=>{card.remove();try{localStorage.setItem(SEEN,'1')}catch{}};
 frame.append(card);
}
