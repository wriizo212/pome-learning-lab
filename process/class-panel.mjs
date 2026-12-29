import {pick} from './words.mjs?v=lab101';
import {learner,demo,SLOTS} from './learner.mjs?v=lab116';
import {goals,rubric,kssm} from './align.mjs?v=lab116';
import {activities,places,question} from './proof.mjs?v=lab104';
import {SKILLS} from './think-state.mjs?v=lab116';
import {limits,millLine} from './report.mjs?v=lab117';
import {fromStore,fromFile,again,toCorrect,classCSV} from './class-state.mjs?v=lab117';
/* The teacher's summary: Rubric B with the evidence to show, the goals with their activities
   and checks, and the results of this class. The printed page is made from the same parts. */
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),p=t=>esc(pick(t));
const table=(cls,head,rows)=>`<div class="guide-scroll"><table class="guide-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${p(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-h="${p(head[i])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const h=t=>`<h3>${p(t)}</h3>`;
const shows={map:'Go to the table|Pergi ke jadual',lab:'Open the sliders|Buka gelangsar',easy:'Open the four steps|Buka empat langkah',offline:'Offline list|Senarai luar talian',demo:'Open the demo|Buka demo'};
const files=[];let said='';
export const rows=()=>[...(demo?[fromStore(learner.store,'Demo example|Contoh demo')]:Array.from({length:SLOTS},(_,i)=>fromStore(learner.peek(i+1),`Learner ${i+1}|Pelajar ${i+1}`))).filter(r=>r.any),...files.map(f=>f.row)];
const rubricTable=button=>table('fit-rubric',['Criterion|Kriteria','Marks|Markah','In this activity|Dalam aktiviti ini','Evidence to show|Bukti untuk ditunjukkan'],rubric.map(([n,m,d,e,go])=>[p(n),m,p(d),p(e)+(button?` <button type="button" data-show="${go}">${p(shows[go])}</button>`:'')]));
const goalTable=()=>table('fit-goals',['Goal|Matlamat','Form 2 Science|Sains Tingkatan 2','Tasks|Tugasan','What shows it|Bukti','Task before and after|Tugasan sebelum dan selepas'],goals.map(g=>[p(g.goal),g.kssm.map(k=>`<b>${k}</b> ${p(kssm[k])}`).join('<br>'),p(g.tasks),p(g.shows),g.quiz.length?g.quiz.map(i=>`${i+1}. ${p(SKILLS[i].name)}`).join('<br>'):p('No quiz question. The written decision is the check.|Tiada soalan kuiz. Keputusan bertulis ialah semakannya.')]));
const kssmNote='Numbers are from the KSSM Form 2 Science DSKP (English edition, 2016), in our own short words. Check them against the DSKP your school uses.|Nombor daripada DSKP Sains KSSM Tingkatan 2 (edisi Bahasa Inggeris, 2016), dengan ayat ringkas kami sendiri. Semak dengan DSKP yang digunakan di sekolah anda.';
const activityTables=answers=>goals.map(g=>`<h4>${p(g.goal)}</h4>`+table('fit-acts',['Activity|Aktiviti','Where|Tempat','Check|Semakan'],activities.filter(a=>a.goal===g.id).map(a=>[p(a.name),p(places[a.place]),p(question(a))+(answers&&a.check?`<br><small>${p('Answer: |Jawapan: ')}${p(a.check.a[0][0])}</small>`:'')]))).join('');
const score=g=>[g.before!==null||g.after!==null?pick('Tasks |Tugasan ')+`${g.before??'–'} → ${g.after??'–'} / ${g.quiz}`.replaceAll(' ','\u00a0'):'',g.tried?pick('First time |Kali pertama ')+`${g.first} / ${g.of}`.replaceAll(' ','\u00a0'):''].filter(Boolean).map(esc).join('<br>')||'–';
function classTable(list){
 if(!list.length)return `<p class="fit-empty">${p('No results yet. They appear here after a learner on this computer finishes an activity or a quiz.|Belum ada keputusan. Ia muncul di sini selepas pelajar pada komputer ini menyiapkan satu aktiviti atau kuiz.')}</p>`;
 const weak=again(list),fix=toCorrect(list),named=id=>activities.find(a=>a.id===id).name;
 return table('fit-class',['Learner|Pelajar',...goals.map(g=>g.goal),'Where POME starts, before and after|Punca POME, sebelum dan selepas','Written decision|Keputusan bertulis'],list.map(r=>[p(r.label.replace(/ (\d)/g,'\u00a0$1')),...r.goals.map(score),esc(millLine(r.mill)).replaceAll(' ','\u00a0')||'–',r.decision?`${r.decision.last} / 4 ${p('parts|bahagian')}`:'–']))
  +`<p class="muted">${p('“First time” counts answers that were right on the first try. The written decision shows which parts are there. Please read the reasons yourself.|“Kali pertama” mengira jawapan yang betul pada cubaan pertama. Keputusan bertulis menunjukkan bahagian yang ada. Sila baca sebabnya sendiri.')}</p>`
  +(fix.length?h('Sure, but not right yet after the lesson|Yakin, tetapi belum betul selepas pelajaran')+`<ul>${fix.map(f=>`<li>${p(f.name)}: ${p(`${f.learners} of ${f.of} learners|${f.learners} daripada ${f.of} pelajar`)}. ${p('Activity that helps: |Aktiviti yang membantu: ')}${p(named(f.help))}</li>`).join('')}</ul>`:'')
  +(weak.length?h('Worth going over again|Elok diulang bersama kelas')+`<ul>${weak.map(w=>`<li>${p(w.name)}: ${p(`${w.first} of ${w.of} answers right first time, ${w.learners} ${w.learners===1?'learner':'learners'}|${w.first} daripada ${w.of} jawapan betul pada kali pertama, ${w.learners} pelajar`)}</li>`).join('')}</ul>`:'')
}
const limitList=()=>`<ul>${limits.map(l=>`<li>${p(l)}</li>`).join('')}</ul>`;
export function classPanels({actions,print}){
 const fit=document.createElement('div'),results=document.createElement('div');for(const d of [fit,results]){d.className='panel section';d.dataset.noi18n=''}results.dataset.class='';
 function drawFit(){
  const open=!!fit.querySelector('details')?.open;
  fit.innerHTML=`<h2>${p('Summary for Rubric B|Ringkasan untuk Rubrik B')}</h2><p>${p('Criteria and marks are from the SBV60104 brief. The other columns are our own description, not a mark.|Kriteria dan markah daripada taklimat SBV60104. Lajur lain ialah huraian kami, bukan markah.')}</p>${rubricTable(true)}<button type="button" class="primary" data-print>${p('Print this summary|Cetak ringkasan ini')}</button>
   <h3 id="fitGoals" tabindex="-1">${p('From goal to evidence|Daripada matlamat kepada bukti')}</h3><p>${p('Six tasks before and six after, two for each goal. The second set asks for the same skills about another river and another mill.|Enam tugasan sebelum dan enam selepas, dua bagi setiap matlamat. Set kedua menguji kemahiran yang sama dengan sungai dan kilang yang lain.')}</p>${goalTable()}<p class="muted">${p(kssmNote)}</p>
   <details><summary>${p(`All ${activities.length} activities: one goal and one check each|Semua ${activities.length} aktiviti: satu matlamat dan satu semakan setiap satu`)}</summary>${activityTables(true)}</details>
   ${h('What the results cannot show|Perkara yang tidak boleh ditunjukkan')}${limitList()}`;
  fit.querySelector('details').open=open;
  fit.querySelector('[data-print]').onclick=()=>print(sheet());
  for(const b of fit.querySelectorAll('[data-show]'))b.onclick=()=>b.dataset.show==='map'?fit.querySelector('#fitGoals').scrollIntoView({block:'start'}):actions[b.dataset.show](b)
 }
 function drawClass(){
  const list=rows(),had=results.contains(document.activeElement);
  results.innerHTML=`<h2>${p('Results of this class|Keputusan kelas ini')}</h2><p>${p('From the learners on this computer. Add learning records (JSON) saved on other computers. Files stay on this page only, and no name is read.|Daripada pelajar pada komputer ini. Tambah rekod pembelajaran (JSON) yang disimpan pada komputer lain. Fail kekal di halaman ini sahaja dan nama tidak dibaca.')}</p>${classTable(list)}<div class="fit-row"><label class="fit-file"><span>${p('Add learning records|Tambah rekod pembelajaran')}</span><input type="file" multiple accept=".json,application/json"></label>${list.length?`<button type="button" data-csv>${p('Save as a table (CSV)|Simpan sebagai jadual (CSV)')}</button>`:''}</div><p role="status">${p(said)}</p>`;
  const input=results.querySelector('input');input.onchange=()=>add([...input.files]);
  const csv=results.querySelector('[data-csv]');if(csv)csv.onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([classCSV(rows(),pick)],{type:'text/csv;charset=utf-8'}));a.href=u;a.download='POME-kelas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
  if(had)input.focus({preventScroll:true})
 }
 async function add(chosen){
  const out=[];let ok=0;
  for(const f of chosen){let raw='';try{if(f.size<2e6)raw=await f.text()}catch{}
   if(files.some(x=>x.raw===raw&&raw)){out.push('One file was already here.|Satu fail memang sudah ada.');continue}
   const r=fromFile(raw,files.length+1);if(r.error)out.push(r.error);else{files.push({raw,row:r.row});ok++}}
  const all=[ok?`${ok} added.|${ok} ditambah.`:'',...new Set(out)].filter(Boolean);said=[0,1].map(i=>all.map(t=>t.split('|')[i]).join(' ')).join('|');drawClass()
 }
 // Two pages of A4: the rubric and goals, then the class. The answers to the checks stay off the paper.
 const sheet=()=>`<header><h1>POME Lab · ${p('Summary for Rubric B|Ringkasan untuk Rubrik B')}</h1><p>${esc(new Date().toLocaleDateString(pick('en-GB|ms-MY')))} · SBV60104</p></header><h3>${p('Rubric B|Rubrik B')}</h3>${rubricTable(false)}${h('From goal to evidence|Daripada matlamat kepada bukti')}${goalTable()}<p>${p(kssmNote)}</p>${h('Results of this class|Keputusan kelas ini')}${classTable(rows())}${h('Activities and checks|Aktiviti dan semakan')}${activityTables(false)}${h('What the results cannot show|Perkara yang tidak boleh ditunjukkan')}${limitList()}`;
 const draw=()=>{drawFit();drawClass()};draw();addEventListener('pome-lang',draw);addEventListener('pome-proof',drawClass);
 return {fit,results,refresh:drawClass}
}
