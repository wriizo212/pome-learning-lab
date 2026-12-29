import {pick} from './words.mjs?v=lab101';
import {demo,store,DEMO} from './learner.mjs?v=lab118';
import {evidenceBook} from './evidence.mjs?v=lab55';
import {parts,plans,lengths,lesson,links,outcome,pairs} from './demo-plan.mjs?v=lab92';
import {checkPanel,cueCard,backup,pictureFor,showPicture,closePicture,webgl} from './demo-ready.mjs?v=lab101';
import {KEY as MILL} from './mill-check.mjs?v=lab92';
import {printPage} from './print.mjs?v=lab118';

/*
 The lecturer demonstration. A bar at the top gives the talking notes, the time and one
 button for each part, and opens the right place in the site. It never moves on by itself.
 PageDown and PageUp work too, so a presentation remote can drive it.
*/
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const act=(text,fn,name)=>{const b=el('button',text);b.type='button';b.dataset.demo=name;b.onclick=fn;return b};
const clock=s=>(s<0?'−':'')+Math.floor(Math.abs(s)/60)+':'+String(Math.abs(s)%60).padStart(2,'0');
const page=n=>{const u=new URL('index.html',location.href);if(n)u.searchParams.set('demo',n);if(new URLSearchParams(location.search).has('debug'))u.searchParams.set('debug','1');return u.href};
function wipe(){try{for(const k of Object.keys(sessionStorage))if(k.startsWith(DEMO))sessionStorage.removeItem(k)}catch{}}

/* ---------- choosing a length ---------- */
let dlg=null;
export function chooseDemo(from){
 if(!dlg){dlg=el('dialog',null,'demo-dialog');dlg.dataset.noi18n='';document.body.append(dlg);dlg.onclose=()=>from?.isConnected&&from.focus({preventScroll:true})}
 const row=el('div',null,'demo-lengths');
 for(const n of lengths){const b=act(null,()=>{wipe();location.href=page(n)},'start'+n);b.append(el('b',pick(`${n} minutes|${n} minit`)),el('span',plans[n].map(([id])=>pick(parts[id].title)).join(' · ')));row.append(b)}
 const head=el('header');head.append(el('h2',pick('Lecturer demonstration|Demo untuk pensyarah')),act(pick('Close|Tutup'),()=>dlg.close(),'shut'));
 dlg.replaceChildren(head,el('p',pick('Choose a length. The bar shows what to say, what to click and the time left.|Pilih tempoh. Bar di atas menunjukkan apa yang perlu disebut, apa yang perlu diklik dan baki masa.')),row,
  el('p',pick('The assignment asks for 5 to 8 minutes. A demo uses example work and never changes saved progress or scores.|Tugasan meminta 5 hingga 8 minit. Demo menggunakan kerja contoh dan tidak mengubah kemajuan atau markah yang disimpan.'),'demo-note'));
 const cards=el('div',null,'demo-cards');cards.append(el('span',pick('Print a cue card:|Cetak kad demo:')));for(const n of lengths)cards.append(act(pick(`${n} minutes|${n} minit`),()=>printPage(cueCard(n)),'print'+n));
 const help=el('details',null,'demo-help'),dl=el('dl');help.append(el('summary',pick('If something goes wrong|Jika ada masalah')));for(const [a,b] of backup)dl.append(el('dt',pick(a)),el('dd',pick(b)));help.append(dl);
 const ready=checkPanel();ready.append(cards,help);dlg.append(ready);
 dlg.showModal()
}

/* ---------- the demonstration itself ---------- */
const studio=document.getElementById('studio');
function ribbon(){const r=el('p',null,'demo-ribbon');r.dataset.noi18n='';r.setAttribute('role','note');const t=()=>r.textContent=pick('DEMO · scores are not saved|DEMO · markah tidak disimpan');t();addEventListener('pome-lang',t);document.body.append(r)}
function begin(){
 const plan=plans[demo],KEY='demo:state',total=plan.reduce((n,p)=>n+p[1],0);
 let S=null;try{S=JSON.parse(sessionStorage.getItem(KEY))}catch{}
 if(!S||S.demo!==demo||!Number.isInteger(S.at)||!plan[S.at])S={demo,at:0,used:plan.map(()=>0),run:false,pair:0,notes:innerWidth>700};
 const keep=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 // Finished example work, so the evidence book and the skills have something to show.
 const book=evidenceBook({storage:store});book.open();
 if(!book.data.pairs.length)for(const [i,names] of pairs.entries()){
  const {rows}=lesson(i);book.begin(names);
  for(const [step,key] of [['settle','settle'],['light','light'],['cod','cod']]){const v=rows.map(r=>r[key]);book.predict(step,names[1]);if(step==='cod'&&!i)book.miss(step);book.finish(step,{names,values:v,answer:Math.abs(v[0]-v[1]),comment:''})}
  book.leave()}
 // The three questions of the mill are taken as asked, so its first card shows the streams at once.
 if(!store.getItem(MILL))store.setItem(MILL,'{"before":1}');
 const bar=el('section',null,'demo-bar');bar.dataset.noi18n='';document.querySelector('.lesson-bar')?.remove();document.querySelector('header')?.after(bar);
 const now=()=>parts[plan[S.at][0]],left=()=>plan[S.at][1]-Math.floor(S.used[S.at]),all=()=>Math.floor(S.used.reduce((a,b)=>a+b,0));
 let time=null,run=null,turn=0;
 function table(){
  const {rows,text}=lesson(S.pair),box=el('div',null,'demo-pair'),pickers=el('div',null,'demo-swap');pickers.setAttribute('role','group');pickers.setAttribute('aria-label',pick('Example samples|Sampel contoh'));
  pairs.forEach((p,i)=>{const b=act(pick(`Samples ${p.join(' and ')}|Sampel ${p.join(' dan ')}`),()=>{if(S.pair===i)return;S.pair=i;keep();draw();open();bar.querySelector(`[data-demo=pair${i}]`)?.focus({preventScroll:true})},'pair'+i);b.setAttribute('aria-pressed',String(i===S.pair));pickers.append(b)});
  const t=el('table'),head=el('tr');for(const h of ['Sample|Sampel','Settled (mL)|Mendapan (mL)','Light passed (%)|Cahaya menembusi (%)','COD (mg O₂/L)|COD (mg O₂/L)'])head.append(el('th',pick(h)));t.append(head);
  for(const r of rows){const tr=el('tr');for(const v of [r.name,r.settle,r.light,r.cod])tr.append(el('td',v));t.append(tr)}
  box.append(pickers,t,el('p',pick(text)));return box
 }
 function draw(){
  const p=now(),steps=el('ol',null,'demo-steps');
  plan.forEach(([id,s],i)=>{const li=el('li'),b=act(null,()=>go(i),'step'+i);b.append(el('span',i+1),el('em',pick(parts[id].title)));b.title=pick(parts[id].title)+' · '+clock(s);if(i===S.at)b.setAttribute('aria-current','step');li.append(b);steps.append(li)});
  const head=el('div',null,'demo-head');time=el('span',null,'demo-time');run=act('',()=>{S.run=!S.run;keep();tell()},'run');
  head.append(el('b','DEMO','demo-tag'),steps,time,run,act(pick('Back|Kembali'),()=>go(S.at-1),'back'),S.at<plan.length-1?act(pick('Next|Seterusnya'),()=>go(S.at+1),'next'):act(pick('Start again|Mula semula'),()=>{wipe();location.href=page(demo)},'again'),act(pick('End demo|Tamat demo'),()=>{wipe();location.href=page(0)},'end'));
  head.querySelector('[data-demo=back]').disabled=!S.at;head.querySelector('[data-demo=next],[data-demo=again]').className='primary';
  const notes=el('div',null,'demo-notes');notes.hidden=!S.notes;
  const say=el('p');say.append(el('b',pick('Say|Sebut')),pick(p.say));const show=el('p');show.append(el('b',pick('Do|Buat')),pick(p.show));notes.append(say,show);
  const still=pictureFor[plan[S.at][0]]&&act(pick('Backup picture|Gambar sandaran'),()=>showPicture(plan[S.at][0]),'picture');
  const tools=el('div',null,'demo-tools'),n=act(S.notes?pick('Hide notes|Sembunyi nota'):pick('Show notes|Papar nota'),()=>{S.notes=!S.notes;keep();draw();bar.querySelector('[data-demo=notes]').focus({preventScroll:true})},'notes');n.setAttribute('aria-expanded',String(S.notes));
  tools.append(el('strong',`${S.at+1}. ${pick(p.title)}`),act(pick('Show this place again|Papar tempat ini semula'),()=>open(),'open'),...(still?[still]:[]),n);
  bar.replaceChildren(head,tools,notes);if(p.pair&&S.notes)bar.append(table());bar.setAttribute('role','region');bar.setAttribute('aria-label',pick('Lecturer demonstration|Demo untuk pensyarah'));tell()
 }
 function tell(){
  const l=left(),a=all();time.textContent=`${clock(l)}  ·  ${clock(a)} / ${clock(total)}`;time.classList.toggle('over',l<0||a>total);
  time.setAttribute('aria-label',pick(`${clock(l)} left in this part, ${clock(a)} used of ${clock(total)}|Baki ${clock(l)} untuk bahagian ini, ${clock(a)} digunakan daripada ${clock(total)}`));
  run.textContent=S.run?pick('Pause|Jeda'):a?pick('Resume|Sambung'):pick('Start time|Mula masa');run.setAttribute('aria-pressed',String(S.run))
 }
 // Real time, so a slow page or a hidden tab does not stretch the talk.
 let last=performance.now();setInterval(()=>{const t=performance.now(),dt=(t-last)/1000;last=t;if(!S.run)return;S.used[S.at]+=dt;tell();if(++turn%5===0)keep()},500);
 function go(i){if(i<0||i>=plan.length||i===S.at)return;if(!S.run&&!all())S.run=true;S.at=i;keep();draw();bar.querySelector('[aria-current=step]')?.scrollIntoView({block:'nearest',inline:'center'});open();(bar.querySelector('[data-demo=next],[data-demo=again]')).focus({preventScroll:true})}

 /* ---------- opening the right place ---------- */
 const q=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async(f,ms=40000)=>{const t=performance.now();while(performance.now()-t<ms){const v=f();if(v)return v;await wait(80)}return null};
 const view=kind=>q(kind==='ponds'?'.ponds-view:not([hidden])':'.reactor-view:not(.ponds-view):not([hidden])');
 let job=0,able;
 const can=()=>able??=!!webgl();
 // Leave whatever is open, the same way a person would.
 // The mill fills the screen, so the bar goes along inside it.
 function carry(box){const f=document.activeElement?.dataset?.demo,had=bar.contains(document.activeElement);if(box)box.prepend(bar);else if(bar.closest('dialog'))document.querySelector('body>header').after(bar);if(had)bar.querySelector(`[data-demo="${f}"]`)?.focus({preventScroll:true})}
 function tidy(){
  carry(null);closePicture();for(const d of document.querySelectorAll('dialog[open]'))d.close();
  for(const v of document.querySelectorAll('.reactor-view')){
   v.querySelector('.handover:not([hidden]) .ho-close')?.click();
   for(const s of ['.stage-tour','.route-case','.recovery-trail','.pond-clues'])v.querySelector(`${s}:not([hidden]) [data-close]`)?.click();
  }
 }
 const put=e=>{if(!e)return;const top=e.getBoundingClientRect().top+scrollY-bar.offsetHeight-10;window.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 async function model(kind,option,mine){
  if(!can()){showPicture(plan[S.at][0],true);return null}
  window.tab?.('studio');if(!q(`[data-option="${option}"]`)?.classList.contains('active'))q(`[data-option="${option}"]`)?.click();
  try{await window.pomeLoad3D?.(kind==='ponds'?'ponds':'reactor')}catch{}
  // loader3d.mjs puts this note on the page when a view could not be built.
  if(mine===job&&!view(kind)&&q('.g3-stop')){showPicture(plan[S.at][0],true);return null}
  const v=await until(()=>mine===job?view(kind)&&!view(kind).hasAttribute('aria-busy')&&view(kind).querySelector('.reactor-controls [data-skills]')&&view(kind):view(kind)||true);
  if(mine!==job||v===true)return null;v?.querySelector('.tips3d button')?.click();return v
 }
 const orbit=v=>{const s=[...v.querySelectorAll('select')].find(s=>[...s.options].some(o=>o.value==='orbit'));if(s&&s.value!=='orbit'){s.value='orbit';s.dispatchEvent(new Event('change',{bubbles:true}))}};
 const places={
  async learners(){window.tab?.('studio');briefing(0)},async predict(){window.tab?.('studio');briefing(1)},
  async mill(m){
   if(!can()){showPicture('mill',true);return}window.tab?.('studio');const world=window.pomeMill?.(null),box=q('.mill-dialog');
   if(box){carry(box);if(!box.dataset.demo){box.dataset.demo='1';box.addEventListener('close',()=>carry(null))}}
   if(!await world&&m===job){box?.close();showPicture('mill',true)}},
  async ponds(m){const v=await model('ponds',0,m);if(v){orbit(v);put(v.querySelector('.reactor-frame'))}},
  async incident(m){const v=await model('ponds',0,m);if(v){orbit(v);put(v.querySelector('.reactor-frame'));v.querySelector('[data-route]')?.click()}},
  async uasb(m){const v=await model('plant',1,m);if(v){orbit(v);put(v.querySelector('.reactor-frame'));v.querySelector('[data-tour]')?.click()}},
  async recovery(m){const v=await model('plant',2,m);if(v){orbit(v);put(v.querySelector('.reactor-frame'));await wait(300);if(m===job)v.querySelector('[data-recovery]')?.click()}},
  async lab(m){await bench(m,'cod')},async book(m){await bench(m,'book')},
  async decide(){window.tab?.('challenge');document.dispatchEvent(new CustomEvent('decide-step',{detail:1}));await wait(60);put(q('#prediction-recall')?.textContent?q('#prediction-recall'):q('#challenge .grid'))},
  async close(){summary()}
 };
 async function bench(m,kind){const v=await model('plant',1,m);if(!v)return;const s=await until(()=>window.pomeStage);if(m!==job||!s)return;await wait(60);s.station(kind,pairs[S.pair]);put(v.querySelector('.reactor-frame'))}
 function briefing(step){const b=q('.brief');if(!b)return;if(b.classList.contains('folded'))b.querySelector('.brief-fold')?.click();b.querySelector(`[data-step="${step}"]`)?.click();setTimeout(()=>put(q('.brief')),80)}
 async function open(){const mine=++job;tidy();bar.dataset.busy='';try{await places[plan[S.at][0]](mine);
  // A card may have moved the page while it opened. Bring the model back below the bar.
  const f=q('.reactor-view:not([hidden]) .reactor-frame');if(mine===job&&['ponds','incident','uasb','recovery','lab','book'].includes(plan[S.at][0])){await wait(500);if(mine===job&&f&&Math.abs(f.getBoundingClientRect().top-bar.offsetHeight-10)>24)put(f)}}finally{if(mine===job)delete bar.dataset.busy}}
 let sum=null;
 function summary(){
  if(!sum){sum=el('dialog',null,'demo-dialog');sum.dataset.noi18n='';document.body.append(sum)}
  const head=el('header');head.append(el('h2',pick('Summary|Rumusan')),act(pick('Close|Tutup'),()=>sum.close(),'shut'));
  const list=el('dl');for(const [goal,how] of links)list.append(el('dt',pick(goal)),el('dd',pick(how)));
  const both=el('div',null,'demo-both');pairs.forEach((p,i)=>{const {rows,text}=lesson(i),d=el('div');d.append(el('b',rows.map(r=>`${r.name} ${r.cod}`).join(' · ')+' mg O₂/L'),el('p',pick(text)));both.append(d)});
  sum.replaceChildren(head,el('p',pick(outcome),'demo-goal'),el('h3',pick('How the lab results support each goal|Cara keputusan makmal menyokong setiap matlamat')),list,el('h3',pick('Two examples|Dua contoh')),both,
   el('p',pick('All values are invented for class. They are not plant measurements and cannot show that water is safe to release.|Semua nilai direka untuk kelas. Ini bukan ukuran loji dan tidak boleh menunjukkan bahawa air selamat dilepaskan.'),'demo-note'));
  if(!sum.open)sum.showModal();sum.scrollTop=0
 }
 addEventListener('keydown',e=>{if(e.code!=='PageDown'&&e.code!=='PageUp'||e.ctrlKey||e.altKey||e.metaKey||/^(TEXTAREA|SELECT)$/.test(e.target.tagName))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)go(S.at+(e.code==='PageDown'?1:-1))},true);
 addEventListener('pome-lang',()=>{draw();if(sum?.open)summary()});
 draw();if(document.readyState==='complete')open();else addEventListener('load',open,{once:true})
}
if(demo){if(studio)begin();else ribbon()}
