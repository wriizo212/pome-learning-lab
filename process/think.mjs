import {pick} from './words.mjs?v=lab101';
import {SETS,TASKS,LEVELS,SURE,WAYS,clean} from './think-state.mjs?v=lab116';
/*
 The six tasks on the screen, one at a time. The picture always shows what the learner thinks, never
 what is right: their own number of fish, their own gas. The tasks, the answers and what is
 kept are in think-state.mjs. The lesson opens it in a dialog; the trial puts it on its page.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const button=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
const pic=(name,w,h,cls)=>{const i=el('img',cls);i.src='./process/think/'+name+'.webp';i.width=w;i.height=h;i.alt='';i.decoding='async';i.draggable=false;return i};
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOW=['None|Tiada','Very little|Sangat sedikit','A little|Sedikit','Some|Sederhana','A lot|Banyak','More|Lebih banyak','Very much|Sangat banyak'],MANY=n=>`${n*2} fish|${n*2} ekor`;
// Where each fish swims: across, down (parts of the picture), its size and its own time.
const SHOAL=[[.46,.6],[.7,.68],[.58,.8],[.86,.58],[.38,.74],[.78,.82],[.52,.5],[.92,.73],[.33,.62],[.65,.56],[.82,.46],[.44,.86]];

/* ---------- the five kinds of task: each draws itself and says when it has an answer ---------- */
function levels(t,box,now,set){
 const v=now?{...now}:{oxygen:t.start,fish:t.start},moved={oxygen:!!now,fish:!!now},view=el('div','th-river'),brown=pic('river-b',1600,600,'th-brown');view.append(pic('river-a',1600,600),brown);
 const bubbles=el('div','th-air');for(let i=0;i<30;i++){const b=el('i');b.style.cssText=`left:${32+(i*37)%66}%;top:${47+(i*23)%42}%;animation-delay:${-(i*.7)%6}s`;bubbles.append(b)}
 const school=el('div','th-school');SHOAL.forEach(([x,y],i)=>{const f=el('span'),p=pic('fish-'+i%3,360,146);f.style.cssText=`left:${x*100}%;top:${y*100}%;--s:${.78+.3*((i*5)%7)/7};--t:${5+i%4}s;--w:${-i*.9}s;--d:${i*40}ms`;f.append(p);school.append(f)});
 view.append(bubbles,school);view.setAttribute('role','img');
 // The water clears and darkens with the oxygen that the learner has chosen.
 const draw=()=>{brown.style.opacity=Math.max(0,Math.min(1,(4-v.oxygen)/2));[...school.children].forEach((f,i)=>f.classList.toggle('gone',i>=v.fish*2));[...bubbles.children].forEach((b,i)=>b.classList.toggle('gone',i>=v.oxygen*5));view.setAttribute('aria-label',pick('The river as you think it will be|Sungai seperti yang anda fikirkan'))};
 const rows=el('div','th-levels');
 for(const [k,name,say] of [['oxygen','Oxygen|Oksigen',n=>HOW[n]],['fish','Fish|Ikan',MANY]]){
  const row=el('div','th-level'),id='th-'+k,label=el('label','',name),out=el('output'),r=el('input');label.htmlFor=id;r.type='range';r.id=id;r.min=0;r.max=LEVELS;r.step=1;r.value=v[k];r.style.setProperty('--now',t.start/LEVELS);
  const same=button('th-same','No change|Tidak berubah',()=>{r.value=t.start;take()});
  const show=()=>{out.textContent=pick(say(+r.value));r.setAttribute('aria-valuetext',out.textContent);r.style.setProperty('--at',r.value/LEVELS);row.classList.toggle('set',moved[k]);same.setAttribute('aria-pressed',String(moved[k]&&+r.value===t.start))};
  const take=()=>{v[k]=+r.value;moved[k]=true;show();draw();set(moved.oxygen&&moved.fish?{...v}:null)};r.oninput=take;show();row.append(label,out,same,r);rows.append(row)}
 box.append(view,el('p','th-hint','The white line shows the river now. Move both sliders.|Garis putih menunjukkan keadaan sekarang. Gerakkan kedua-dua gelangsar.'),rows);draw()}

function order(t,box,now,set){
 const got=now?now.slice():[],chain=el('ol','th-chain'),tray=el('div','th-tray'),tell=el('p','th-hint');tell.setAttribute('role','status');
 const cards=new Map(t.first.map(i=>t.cards[i]).map(([id,text])=>{const b=button('th-card',null,()=>move(id));b.dataset.id=id;b.append(pic(id,560,420),el('span','',text));return [id,b]}));
 function lay(){
  chain.replaceChildren(...t.cards.map((_,i)=>{const li=el('li');li.dataset.n=i+1;if(got[i])li.append(cards.get(got[i]));return li}));tray.replaceChildren(...t.first.map(i=>t.cards[i][0]).filter(id=>!got.includes(id)).map(id=>cards.get(id)));tray.hidden=got.length===4;
  for(const [id,b] of cards){const n=got.indexOf(id),text=b.querySelector('span').textContent;b.setAttribute('aria-label',n<0?text:pick(`${n+1}. ${text}. Take it back|${n+1}. ${text}. Ambil semula`))}
  tell.textContent=pick(got.length===4?'Tap a picture to take it back.|Tekan gambar untuk mengambilnya semula.':`Which one is number ${got.length+1}?|Yang manakah nombor ${got.length+1}?`)}
 function move(id){
  const was=new Map([...cards].map(([k,b])=>[k,b.getBoundingClientRect()])),i=got.indexOf(id);if(i<0)got.push(id);else got.splice(i);
  lay();if(!still())for(const [k,b] of cards){const a=was.get(k),z=b.getBoundingClientRect();if(!z.width||Math.abs(a.x-z.x)+Math.abs(a.y-z.y)<2)continue;b.animate([{transformOrigin:'0 0',transform:`translate(${a.x-z.x}px,${a.y-z.y}px) scale(${a.width/z.width},${a.height/z.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.25,1)'})}
  (i<0&&tray.firstElementChild||cards.get(id)).focus({preventScroll:true});set(got.length===4?got.slice():null)}
 lay();box.append(chain,tell,tray)}

function spot(t,box,now,set){
 const view=el('div','th-place'),gas=el('div','th-gas');view.setAttribute('role','group');for(let i=0;i<7;i++)gas.append(el('i'));view.append(pic(t.pic,1600,900),gas);const list=[],names=el('div','th-names');
 const show=id=>{const s=t.spots.find(x=>x[0]===id);gas.hidden=!s;if(s){gas.style.left=s[2]*100+'%';gas.style.top=s[3]*100+'%'}for(const b of list)b.setAttribute('aria-pressed',String(b.dataset.id===id))};
 t.spots.forEach(([id,name,x,y],i)=>{const letter='ABCD'[i],b=button('th-spot',null,()=>{show(id);set(id)}),c=button('th-name',null,b.onclick);b.dataset.id=c.dataset.id=id;b.style.cssText=`left:${x*100}%;top:${y*100}%`;b.append(el('i','',letter),el('span','',name));c.append(el('i','',letter),el('span','',name));list.push(b,c);view.append(b);names.append(c)});
 // On a phone the names stand below the picture, and the picture keeps the letters.
 show(now);box.append(view,names)}

function mill(t,box,now,set){
 const facts=el('dl','th-mill');for(const [a,b] of t.facts){const d=el('div');d.append(el('dt','',a),el('dd','',b));facts.append(d)}
 const list=el('div','th-ways'),all=WAYS.map((w,i)=>{const b=button('th-way',null,()=>{show(i);set(i)}),p=el('img');p.src='./'+w.pic;p.width=960;p.height=540;p.alt='';b.append(p,el('span','',w.name));return b}),show=n=>all.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 list.append(...all);show(now);box.append(facts,list)}

function facts(t,box,now,set){
 const got=now?now.slice():[],way=el('div','th-claim'),p=el('img');p.src='./'+(t.look?.pic||WAYS[t.way].pic);p.width=960;p.height=540;p.alt='';way.append(p,el('b','',t.look?.name||WAYS[t.way].name));
 const tell=el('p','th-hint');tell.setAttribute('role','status');const list=el('div','th-facts'),show=()=>{for(const b of list.children)b.setAttribute('aria-pressed',String(got.includes(b.dataset.id)));tell.textContent=pick(got.length===2?'Tap a fact again to change it.|Tekan fakta sekali lagi untuk menukarnya.':`Choose ${2-got.length} more.|Pilih ${2-got.length} lagi.`)};
 for(const [id,text] of t.facts){const b=button('th-fact',null,()=>{const i=got.indexOf(id);if(i>=0)got.splice(i,1);else{if(got.length===2)got.shift();got.push(id)}show();set(got.length===2?got.slice():null)});b.dataset.id=id;b.append(el('i'),el('span','',text));list.append(b)}
 show();const side=el('div','th-side');side.append(tell,list);box.append(way,side)}
const KINDS={levels,order,spot,mill,facts};
// An answer that was given, as a picture only: nothing to press, and the words stand next to it.
export function own(t,a){const box=el('div','th-own');box.dataset.kind=t.kind;box.inert=true;box.setAttribute('aria-hidden','true');KINDS[t.kind](t,box,a,()=>{});box.querySelectorAll('.th-hint,.th-levels,.th-tray,.th-names,.th-mill,.th-way[aria-pressed=false],.th-fact[aria-pressed=false],.th-claim b,.th-spot[aria-pressed=false]').forEach(e=>e.remove());return box}

/* ---------- one round of six ---------- */
// host: an empty element. when: 'pre' or 'post'. shelf: where an unfinished round waits (sessionStorage), under the name draft.
// own: other tasks than the six, for the practice of the tutorial. say: the words above them.
export function rounds(host,{when,shelf=null,draft='',done,later=null,own=null,say=null}){
 const set=own?'own':when==='pre'?'a':'b',tasks=own||SETS[set],total=tasks.length,items=Array(total).fill(null),root=el('section','th');root.dataset.noi18n='';let n=0,answer=null,shut=false;
 const name=draft&&'pome-think-draft'+draft+':'+when;
 try{const d=JSON.parse(shelf?.getItem(name));if(Array.isArray(d)&&d.length===total)d.forEach((x,i)=>{if(!x)return;const a=clean(tasks[i],x.a);items[i]=a===null?{a:null,s:0}:{a,s:[1,2,3].includes(x.s)?x.s:1}})}catch{}
 n=items.findIndex(x=>!x);if(n<0)n=total-1;
 const store=()=>{try{shelf?.setItem(name,JSON.stringify(items))}catch{}};
 function give(s){
  if(s&&answer===null)return;items[n]={a:s?answer:null,s};store();
  if(n<total-1){n++;draw(true);return}
  const gap=items.findIndex(x=>!x);if(gap>=0){n=gap;draw(true);return}
  try{shelf?.removeItem(name)}catch{}shut=true;removeEventListener('pome-lang',again);done({v:1,set,at:new Date().toISOString(),items:items.map(x=>({...x}))})}
 function draw(move){
  const t=tasks[n],had=items[n];answer=had?.a??null;root.dataset.kind=t.kind;
  const head=el('div','th-head'),dots=el('ol','th-dots');items.forEach((x,i)=>{const d=el('li',i===n?'now':x?'done':'');dots.append(d)});dots.setAttribute('aria-hidden','true');
  head.append(el('b','',say||(when==='pre'?'What do you think?|Apa anda fikir?':'What do you think now?|Apa anda fikir sekarang?')),dots,el('span','th-count',`${n+1} of ${total}|${n+1} daripada ${total}`));if(later)head.append(button('th-later','Later|Nanti',()=>later()));
  const ask=el('h2','th-ask',t.ask);ask.tabIndex=-1;const body=el('div','th-body'),foot=el('div','th-foot'),q=el('p','th-sure'),row=el('div','th-row');
  const sure=[1,2,3].map(s=>{const b=button('th-s th-s'+s,SURE[s],()=>give(s));if(had?.a!=null&&had.s===s)b.classList.add('was');return b});
  const ready=()=>{for(const b of sure)b.disabled=answer===null;q.textContent=pick(answer===null?n===0&&when==='pre'?'This is not an exam. You will see the answers after you have learned.|Ini bukan peperiksaan. Anda akan melihat jawapannya selepas belajar.':'Not sure what to do? You can say that you do not know yet.|Tidak pasti? Anda boleh pilih “Saya belum tahu”.':n===total-1?'How sure are you? This saves your answers.|Sejauh mana anda pasti? Ini menyimpan jawapan anda.':'How sure are you? This takes you to the next one.|Sejauh mana anda pasti? Ini membawa anda ke tugasan seterusnya.')};
  KINDS[t.kind](t,body,answer,a=>{answer=a;ready()});ready();
  row.append(...(n?[button('th-back','Back|Kembali',()=>{n--;draw(true)})]:[]),button('th-none',SURE[0],()=>give(0)),...sure);foot.append(q,row);
  root.replaceChildren(head,ask,body,foot);if(move){ask.focus({preventScroll:true});root.closest('dialog')?.scrollTo(0,0);if(!root.closest('dialog'))scrollTo(0,0)}}
 const again=()=>{if(root.isConnected)draw(false)};addEventListener('pome-lang',again);host.append(root);draw(false);
 // The pictures of the next tasks are fetched while the learner thinks.
 const soon=window.requestIdleCallback||(f=>setTimeout(f,600));soon(()=>{for(const p of new Set(tasks.flatMap(t=>t.kind==='order'?t.cards.map(c=>c[0]):t.kind==='levels'?['river-a','river-b']:t.pic||[])))new Image().src='./process/think/'+p+'.webp'});
 return {root,get at(){return n},close(){if(!shut){shut=true;removeEventListener('pome-lang',again)}root.remove()}}
}
