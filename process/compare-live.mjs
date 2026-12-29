import {pick} from './words.mjs?v=lab101';
import {flowMap} from './flow-map.mjs?v=lab101';
import {NEEDS,best,wordOf} from './compare-needs.mjs?v=lab107';
import {MILLS,WAYS,MEASURES,RUN_MEASURES,START,outcome,changes,wayOf} from './compare-model.mjs?v=lab98';
/*
 Compare: a picture of each plant from its own 3D model, the way of the waste through each pathway,
 and bars that grow with the mill.
 Your decision: the learner's last three runs stand beside the answer box, ready to use as evidence.
 One colour belongs to one way of treating POME everywhere on these two pages.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const fmt=n=>Math.round(n).toLocaleString('en');
const $=id=>document.getElementById(id);
const PHOTO={ponds:'Open ponds beside the mill, seen from above|Kolam terbuka di sebelah kilang, dilihat dari atas',uasb:'A tall closed tank with an aerated basin beside it|Tangki tinggi tertutup dengan kolam berudara di sebelahnya',full:'The same closed tank, with a large tank in front that stores water to use again|Tangki tertutup yang sama, dengan tangki besar di hadapan yang menyimpan air untuk diguna semula'};
const small=matchMedia('(max-width:700px)');
let mill=1;const cards=[...document.querySelectorAll('#compare .cards>.panel')];
if(cards.length===3)build();
function build(){
 // 1. the pictures
 cards.forEach((card,i)=>{
  const w=WAYS[i],fig=el('button','cmp-photo'),img=document.createElement('img');fig.type='button';fig.dataset.noi18n='';img.src=`compare-${w.key}.webp`;img.width=960;img.height=540;img.loading='lazy';img.decoding='async';
  const go=el('span');fig.append(img,go);card.prepend(fig);card.classList.add('cmp-card');card.dataset.way=w.key;needs(card,i);
  fig.onclick=()=>{document.querySelector(`[data-option="${i}"]`)?.click();document.querySelector('[data-tab=studio]')?.click();requestAnimationFrame(()=>document.querySelector('.stage')?.scrollIntoView({block:'start'}))};
  fig.say=()=>{img.alt=pick(PHOTO[w.key]);go.textContent=pick('Open this 3D model|Buka model 3D ini')}
 });
 const chooser=el('section','cmp-need'),askNeed=el('h2'),choice=el('div','cmp-needs'),told=el('p','cmp-answer');chooser.dataset.noi18n='';told.setAttribute('role','status');choice.setAttribute('role','group');const general=el('small','cmp-general');chooser.append(askNeed,choice,told,general);document.querySelector('#compare .cards').before(chooser);let want=null;
 function ask(){
  general.textContent=pick('A general comparison in three steps, not measurements.|Perbandingan umum dalam tiga tahap, bukan ukuran.');askNeed.textContent=pick('What matters most to your mill?|Apa yang paling penting untuk kilang anda?');choice.setAttribute('aria-label',askNeed.textContent);
  const held=choice.contains(document.activeElement)?[...choice.children].indexOf(document.activeElement):-1;
  choice.replaceChildren(...NEEDS.map(n=>{const b=el('button','',n.ask);b.type='button';b.setAttribute('aria-pressed',String(want===n.id));b.onclick=()=>{want=want===n.id?null:n.id;ask()};return b}));if(held>=0)choice.children[held].focus();
  const n=NEEDS.find(x=>x.id===want),top=n?best(n):[];told.textContent=pick(n?n.tell:'Press one need. The pathways that answer it best are marked below.|Tekan satu keperluan. Laluan yang paling sesuai ditanda di bawah.');
  cards.forEach((c,i)=>{c.classList.toggle('fits',top.includes(i));c.classList.toggle('rests',!!n&&!top.includes(i));c.querySelectorAll('.cmp-row5').forEach(r=>r.classList.toggle('on',r.dataset.need===want));c.querySelector('.cmp-fit').textContent=pick(top.includes(i)?'Answers this best|Paling sesuai':'')})
 }
 // 2. the bars
 const board=el('section','panel cmp-board');board.dataset.noi18n='';document.querySelector('#compare .cards').after(board);
 const head=el('h2'),map=flowMap(),mapSay=el('p','fm-say'),numbers=el('h3','fm-more'),pickMill=el('div','cmp-mills'),charts=el('div','cmp-charts'),more=el('details','cmp-more'),foot=el('p','cmp-foot');
 pickMill.setAttribute('role','radiogroup');board.append(head,pickMill,mapSay,map.box,numbers,charts,foot,more);
 MILLS.forEach((m,i)=>{const b=el('button');b.type='button';b.setAttribute('role','radio');b.onclick=()=>{mill=i;paint()};
  b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();mill=(mill+d+3)%3;paint();pickMill.children[mill].focus()};pickMill.append(b)});
 const plots=MEASURES.map(q=>{const p=plot(q,WAYS.map(w=>({key:w.key,name:w.name})));charts.append(p.box);return p});
 function paint(){
  const m=MILLS[mill];head.textContent=pick('Same mill, three ways|Kilang sama, tiga cara');pickMill.setAttribute('aria-label',pick('Mill size|Saiz kilang'));
  [...pickMill.children].forEach((b,i)=>{b.textContent=pick(MILLS[i].name);const s=el('small');s.textContent=MILLS[i].flow+pick(' m³ of POME a day| m³ POME sehari');b.append(s);b.setAttribute('aria-checked',String(i===mill));b.tabIndex=i===mill?0:-1});
  mapSay.textContent=pick('Follow the waste from left to right. A thicker pipe carries more waste.|Ikut sisa dari kiri ke kanan. Paip yang lebih tebal membawa lebih banyak sisa.');numbers.textContent=pick('The same numbers side by side|Nombor yang sama, sebelah-menyebelah');map.set(m.flow);
  plots.forEach((p,k)=>p.set(WAYS.map(w=>outcome(w.id,m.flow)[MEASURES[k].id]),MEASURES[k].max));
  foot.textContent=pick('Teaching model, not measurements from a real mill. Cost, land and trained staff also matter: see the cards above.|Model pengajaran, bukan ukuran kilang sebenar. Kos, tanah dan pekerja terlatih juga penting: lihat kad di atas.');
  const sum=el('summary','','See the numbers and how they are made|Lihat nombor dan cara ia dikira');
  // On a phone the bars repeat the picture above, so they wait with the numbers.
  if(!small.matches)foot.before(numbers,charts);more.replaceChildren(sum,...(small.matches?[numbers,charts]:[]),table(),el('p','',`Each way starts with POME at ${fmt(START.cod)} mg/L COD. Methane capture is ${START.capture}% and water reuse is ${START.reuse}% where the way has them. The ways remove 90%, 95% and 98% of the COD.|Setiap cara bermula dengan POME pada ${fmt(START.cod)} mg/L COD. Tangkapan metana ${START.capture}% dan guna semula air ${START.reuse}% jika cara itu memilikinya. Cara ini membuang 90%, 95% dan 98% COD.`))
 }
 function table(){const m=MILLS[mill],t=el('table'),h=t.createTHead().insertRow(),b=t.createTBody();h.append(el('th','',m.name),...MEASURES.map(q=>{const c=el('th','',q.name);c.append(el('small','',q.unit));return c}));WAYS.forEach(w=>{const r=b.insertRow(),n=el('th','',w.name),o=outcome(w.id,m.flow);n.scope='row';r.append(n,...MEASURES.map(q=>{const c=el('td');c.textContent=fmt(o[q.id]);return c}))});return t}
 // 3. the learner's own runs, on both pages
 const mine=runsBoard(false),evidence=runsBoard(true),list=$('runs');
 list.closest('.scroll').before(mine.box);const pane=$('reason').parentElement,two=el('div','dec-two'),answer=el('div','dec-answer'),intro=pane.querySelector('p');while(intro.nextSibling)answer.append(intro.nextSibling);const side=el('div','dec-side');side.append(evidence.box);two.append(answer,side);intro.after(two);
 // Without a saved run the table has nothing to show, so it stays away.
 const page=$('compare');list.closest('.scroll').previousElementSibling?.previousElementSibling?.matches?.('h2')&&list.closest('.scroll').previousElementSibling.previousElementSibling.classList.add('runs-title');
 const empty=()=>page.classList.toggle('no-runs',!list.children.length);
 const all=()=>{empty();cards.forEach(c=>{c.querySelector('.cmp-photo').say();c.say5()});ask();paint();mine.paint();evidence.paint()};
 new MutationObserver(()=>{empty();mine.paint();evidence.paint()}).observe(list,{childList:true});
 addEventListener('pome-lang',all);small.addEventListener('change',paint);all()
}
// Five rows with the same names on every card, so the eye can go across. The words carry the meaning, the blocks only support it.
function needs(card,way){
 const title=card.querySelector('h2'),list=el('dl','cmp-five'),fit=el('b','cmp-fit'),read=el('details','cmp-read'),sum=el('summary');read.name='cmp-read';list.dataset.noi18n=fit.dataset.noi18n=sum.dataset.noi18n='';
 const said=el('div','cmp-told');read.append(sum,said);while(title.nextSibling)said.append(title.nextSibling);read.addEventListener('toggle',()=>card.classList.toggle('telling',read.open));card.querySelector('.cmp-photo').append(fit);card.append(list,read);
 card.say5=()=>{sum.textContent=pick('Read more|Baca lagi');list.replaceChildren(...NEEDS.map(n=>{const r=el('div','cmp-row5'),b=el('dd'),m=el('span','cmp-blocks');r.dataset.need=n.id;m.setAttribute('aria-hidden','true');for(let k=1;k<4;k++){const c=el('i');if(k<=n.level[way])c.className='on';m.append(c)}b.append(el('b','',wordOf(n,way)),m);r.append(el('dt','',n.row),b);return r}))}
}
// A set of bars that starts at zero. The name, the bar and the number share one row.
function plot(q,rows){
 const box=el('figure','cmp-plot'),cap=el('figcaption'),body=el('div','cmp-rows');box.append(cap,body);
 const lines=rows.map(r=>{const row=el('div','cmp-row'),name=el('span','cmp-name'),track=el('span','cmp-track'),bar=el('i'),num=el('b');row.dataset.way=r.key;track.append(bar);row.append(name,track,num);body.append(row);return{r,row,name,bar,num}});
 return{box,set(values,max){
  cap.replaceChildren(el('b','',q.name),el('small','',q.unit),el('small','cmp-best',q.best));
  lines.forEach((l,i)=>{const v=values[i];l.name.textContent=pick(l.r.name);l.bar.style.transform=`scaleX(${max?Math.max(v?.008:0,v/max):0})`;l.num.textContent=v?fmt(v):pick('none|tiada');l.row.classList.toggle('zero',!v)})}}
}
function runsBoard(evidence){
 const box=el('section','cmp-runs'+(evidence?' cmp-evidence':''));box.dataset.noi18n='';
 function paint(){
  const saved=typeof runs==='undefined'?[]:runs,last=saved.slice(-3),first=saved.length-last.length;box.replaceChildren(el(evidence?'h4':'h3','',evidence?'Your evidence|Bukti anda':'Your runs side by side|Percubaan anda sebelah-menyebelah'));
  if(!last.length){
   box.append(el('p','',evidence?'Save up to three runs in the simulator. They appear here so you can use the numbers in your answer.|Simpan hingga tiga percubaan di simulator. Ia muncul di sini supaya anda boleh guna nombornya dalam jawapan.':'Save three runs in the simulator. Each one becomes a bar here.|Simpan tiga percubaan di simulator. Setiap satu menjadi bar di sini.'));return}
  const rows=last.map((v,i)=>({key:WAYS[wayOf(v.pathway)].key,name:pick('Run |Percubaan ')+(first+i+1)})),charts=el('div','cmp-charts');
  for(const q of RUN_MEASURES){const vals=last.map(v=>({residual:v.residual,gas:v.gas,water:v.water})[q.id]),p=plot(q,rows);p.set(vals,Math.max(...vals));charts.append(p.box)}
  const list=el('ol','cmp-list');last.forEach((v,i)=>{const w=WAYS[wayOf(v.pathway)],li=el('li'),what=changes(saved[first+i-1],v),t=el('span'),dot=el('i','cmp-dot');li.dataset.way=w.key;
   t.append(Object.assign(el('b'),{textContent:pick('Run |Percubaan ')+(first+i+1)+': '+pick(w.name)}),el('small','',first+i===0?'Starting point|Titik permulaan':!what.length?'Nothing changed|Tiada perubahan':what.length===1?'Changed: '+what[0].split('|')[0]+'|Diubah: '+what[0].split('|')[1]:`Changed ${what.length} things, so the cause is not clear|${what.length} perkara diubah, jadi puncanya tidak jelas`));li.append(dot,t);
   if(evidence){const b=el('button','','Use in my answer|Guna dalam jawapan');b.type='button';b.onclick=()=>use(v,first+i+1,w);li.append(b)}list.append(li)});
  box.append(charts,list)
 }
 return{box,paint}
}
function use(v,n,w){
 const [en,ms]=w.name.split('|'),got=[[v.gas,`${fmt(v.gas)} m³ of methane was caught a day`,`${fmt(v.gas)} m³ metana ditangkap sehari`],[v.water,`${fmt(v.water)} m³ of water was used again a day`,`${fmt(v.water)} m³ air diguna semula sehari`]].filter(g=>g[0]);
 const join=(k,and)=>got.map(g=>g[k]).join(and);
 const line=pick(`In run ${n}, ${en} left ${fmt(v.residual)} mg/L COD in the water${got.length?', and '+join(1,' and '):''}.|Dalam percubaan ${n}, ${ms} meninggalkan ${fmt(v.residual)} mg/L COD dalam air${got.length?', dan '+join(2,' dan '):''}.`);
 const t=$('reason'),before=t.value.trimEnd();t.value=before+(before?' ':'')+line+' ';t.dispatchEvent(new Event('input',{bubbles:true}));t.focus();t.setSelectionRange(t.value.length,t.value.length)
}
