import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab118';
import {WAYS} from './compare-model.mjs?v=lab98';
import {BARS,ASK,CLAIMS,ENOUGH,columns,verdict,pairs,judge,evidence,provable,words,readGraph,keepGraph} from './graph-model.mjs?v=lab98';
import {keep} from './proof-card.mjs?v=lab118';
/*
 "My graph" in part 3 of the simulator. Each saved run becomes a bar at once. Before run 2 and
 run 3 the learner predicts; the graph says if the runs agree. After two runs or more the learner
 writes a conclusion: a claim, the two runs that prove it, and a reason in their own words.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const fmt=n=>Math.round(n).toLocaleString('en');
// Where the bars stand close together, only the number is shown.
const run=n=>{const b=el('b');b.append(el('span','mg-word','Run |Larian '),String(n));return b};
export function chart(runs,{lit=null,fresh=0,places=3}={}){
 const cols=columns(runs),box=el('div','mg-charts');
 for(const q of BARS){
  const top=Math.max(1,...cols.map(c=>c.v[q.id])),fig=el('figure','mg-chart'),cap=el('figcaption'),bars=el('div','mg-bars');
  cap.append(el('b','',q.name),el('small','',q.unit),el('small','mg-best',q.best));bars.setAttribute('role','img');
  bars.setAttribute('aria-label',pick(q.name)+': '+cols.map(c=>`${pick('run|larian')} ${c.n}, ${fmt(c.v[q.id])} ${pick(q.unit)}`).join('; '));
  for(const c of cols){const col=el('div','mg-col'),val=el('b','mg-val'),slot=el('span','mg-slot'),bar=el('i'),v=c.v[q.id];col.dataset.way=c.way;col.classList.toggle('dim',!!lit&&!lit.includes(c.n));val.textContent=v?fmt(v):pick('none|tiada');
   bar.style.height=v?`calc((100% - 25px)*${Math.max(.015,v/top).toFixed(4)})`:'0';if(c.n===fresh)bar.className='grow';slot.append(val,bar);const name=el('span','mg-x');name.append(run(c.n),el('small',c.mixed?'mixed':'',c.label));col.append(slot,name);bars.append(col)}
  for(let n=cols.length;n<places;n++){const col=el('div','mg-col empty'),slot=el('span','mg-slot'),name=el('span','mg-x');slot.append(el('i'));name.append(run(n+1));col.append(slot,name);bars.append(col)}
  fig.append(cap,bars);box.append(fig)}
 const used=WAYS.filter(w=>cols.some(c=>c.way===w.key)),key=el('p','mg-key');for(const w of used){const s=el('span');s.dataset.way=w.key;s.append(el('i'),pick(w.name));key.append(s)}box.append(key);return box
}
export const conclusion=g=>{const box=el('div','mg-final');for(const [name,text] of [['Claim|Dakwaan',CLAIMS.find(c=>c.id===g.claim).text],['Evidence|Bukti',evidence(g.pair,g.runs)],['Reason|Sebab',null]]){const p=el('p');p.append(Object.assign(el('b'),{textContent:pick(name)+': '}),text?pick(text):g.because);box.append(p)}return box};
// For the learning record: the same graph and the same words.
export function graphHTML(){const g=readGraph(store);if(!g)return '';const box=el('div','mg-record');box.append(chart(g.runs,{places:0}),conclusion(g));return box.outerHTML}

const list=document.getElementById('runs'),coach=document.querySelector('.sc-out .sc-coach');
if(list&&coach&&typeof runs!=='undefined')build();
function build(){
 const ask=el('div','mg-ask'),graph=el('section','my-graph'),end=el('section','mg-end');for(const e of [ask,graph,end])e.dataset.noi18n='';
 const task=coach.querySelector('.sc-task');task.after(ask);coach.after(graph,end);
 let guess={},had=runs.length,claim=null,pair=null,because='',say=null,tries=0,done=false;
 const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
 function drawAsk(){
  const n=runs.length+1,a=ASK[n];ask.hidden=!a;if(!a){ask.replaceChildren();return}
  const q=el('p','',guess[n]?null:a.q),row=el('div','mg-row');
  if(guess[n]){const g=a.a.find(x=>x[0]===guess[n]);q.append(Object.assign(el('b'),{textContent:pick('Your prediction: |Ramalan anda: ')+pick(g[1])+'. '}),pick(a.then));row.hidden=true}
  else for(const [id,t] of a.a)row.append(press('',t,()=>{guess[n]=id;drawAsk();coach.querySelector('.sc-save').focus({preventScroll:true})}));
  ask.replaceChildren(q,row)
 }
 function drawGraph(fresh=0){
  graph.hidden=!runs.length;if(!runs.length){graph.replaceChildren();return}
  const head=el('h5','','My graph|Graf saya'),said=el('ul','mg-said');
  for(const n of [2,3]){const v=runs.length>=n&&guess[n]?verdict(n,guess[n],runs):undefined;if(v===undefined)continue;const g=pick(ASK[n].a.find(x=>x[0]===guess[n])[1]),li=el('li',v??'');
   li.textContent=(v==='ok'?'✓ ':v==='no'?'✗ ':'– ')+pick(`Run ${n}, you predicted: ${''}|Larian ${n}, anda meramal: ${''}`)+g+'. '+pick(v==='ok'?'The runs agree.|Larian anda menyokongnya.':v==='no'?'The runs show something else. That is how we learn.|Larian anda menunjukkan sesuatu yang lain. Begitulah kita belajar.':'These two runs cannot tell. Change only one thing.|Dua larian ini tidak dapat menjawabnya. Ubah satu perkara sahaja.');said.append(li)}
  graph.replaceChildren(head,chart(runs,{lit:done||pair?pair:null,fresh}),said);said.hidden=!said.children.length
 }
 function drawEnd(focus){
  end.hidden=runs.length<2;if(end.hidden){end.replaceChildren();return}
  const head=el('h5','','Write your conclusion|Tulis kesimpulan anda');head.tabIndex=-1;
  if(done){const row=el('div','mg-row');row.append(press('','My record|Rekod saya',()=>window.pomeRecord?.()),press('','Write another|Tulis satu lagi',()=>{done=false;claim=pair=say=null;because='';tries=0;drawGraph();drawEnd(true)}));end.replaceChildren(head,conclusion({runs,claim,pair,because}),el('p','mg-say ok','Saved in your learning record. Your teacher reads the reason.|Disimpan dalam rekod pembelajaran anda. Guru membaca sebabnya.'),row);if(focus)head.focus({preventScroll:true});return}
  const group=(n,title,items,now,set)=>{const f=el('fieldset'),l=el('legend');l.append(Object.assign(el('span'),{textContent:n}),pick(title));f.append(l);for(const [id,text] of items){const b=press('mg-pick',text,()=>{set(id);say=null;drawGraph();drawEnd();end.querySelector(`[data-k="${n}${id}"]`)?.focus({preventScroll:true})});b.dataset.k=n+id;b.setAttribute('aria-pressed',String(String(now)===String(id)));f.append(b)}return f};
  const three=group(3,'Reason: why does this happen?|Sebab: mengapakah ini berlaku?',[],null),area=el('textarea');area.rows=2;area.maxLength=600;area.value=because;area.setAttribute('aria-label',pick('Your reason|Sebab anda'));area.placeholder=pick('Bacteria take out…, so…|Bakteria membuang…, jadi…');area.oninput=()=>{because=area.value};three.append(area);
  const msg=el('p','mg-say'+(say?.ok===false?' no':''),say?.why);msg.setAttribute('role','status');msg.tabIndex=-1;msg.hidden=!say;
  end.replaceChildren(head,
   group(1,'Claim: what did you find?|Dakwaan: apakah yang anda dapati?',CLAIMS.map(c=>[c.id,c.text]),claim,v=>claim=v),
   group(2,'Evidence: which two runs prove it?|Bukti: dua larian manakah membuktikannya?',pairs(runs).map(p=>[p.join('-'),`Runs ${p.join(' and ')}|Larian ${p.join(' dan ')}`]),pair?.join('-'),v=>pair=v.split('-').map(Number)),
   three,msg,press('primary mg-check','Check my conclusion|Semak kesimpulan saya',check));
  if(!provable(runs)){msg.hidden=false;msg.className='mg-say no';msg.textContent=pick('No two runs differ in one thing yet. Save one more run and change only one thing.|Belum ada dua larian yang berbeza dalam satu perkara sahaja. Simpan satu lagi larian dan ubah satu perkara sahaja.')}
  if(focus)(say?msg:head).focus({preventScroll:true})
 }
 function check(){
  if(!claim||!pair)say={ok:false,why:'Choose a claim and two runs first.|Pilih satu dakwaan dan dua larian dahulu.'};
  else{const r=judge(claim,pair,runs);
   if(!r.ok){say=r;keep('conclude',0,1,tries>0);tries++}
   else if(words(because)<ENOUGH)say={ok:false,why:r.why.split('|').map((t,i)=>t+[' Now say why it happens, in your own words (six words or more).',' Sekarang terangkan sebabnya dengan perkataan anda sendiri (enam perkataan atau lebih).'][i]).join('|')};
   else{keepGraph(store,{runs,pair,claim,because:because.trim()});keep('conclude',1,1,tries>0);done=true;because=because.trim();drawGraph()}}
  drawEnd(true)
 }
 function all(){const n=runs.length;if(!n){guess={};claim=pair=say=null;because='';tries=0;done=false}else if(n!==had){done=false;pair=null;say=null}
  drawAsk();drawGraph(n>had?n:0);drawEnd();had=n}
 new MutationObserver(all).observe(list,{childList:true});addEventListener('pome-lang',()=>{drawAsk();drawGraph();drawEnd()});all();
 window.pomeGraphHTML=graphHTML
}
