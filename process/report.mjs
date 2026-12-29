import {repair,KEY,steps,units} from './evidence.mjs?v=lab55';
import {cases,clean,SURE,endings} from './route-cases.mjs?v=lab58';
import {progress,skills,tasks} from './skills.mjs?v=lab75';
import {shown,places} from './proof.mjs?v=lab104';
import {goals,byGoal} from './align.mjs?v=lab116';
import {scores,SKILLS,TASKS} from './think-state.mjs?v=lab116';
import {sureWrong} from './think-change.mjs?v=lab117';
import {read as millCheck} from './mill-check.mjs?v=lab92';
import {standing,advise,passed,NEED,SHORT} from './goal-model.mjs?v=lab107';
/*
 The learner's report: what was tried, what was found, in which unit, and what the
 simulation cannot say. Everything is read from saved work. Nothing is estimated.
*/
const json=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch{return null}};
const stationOf={settle:'08',light:'09',cod:'10'},bench={tune:'11',check:'12',flow:'13',viva:'14'};
export const benchName={tune:'Check the instrument|Semak alat',check:'Check the records|Semak rekod',flow:'Before and after treatment|Sebelum dan selepas rawatan',viva:'Explain to Nadia|Terangkan kepada Nadia'};
const whatName={settle:'Settled solids|Mendapan',light:'Light passed|Cahaya menembusi',cod:'COD|COD'};
export function learnerReport(store,quiz=scores(store)){
 const book=repair(json(store,KEY)).data,route=clean(json(store,'pome.route-case.v1')).runs,p=progress(store),lab=[];
 for(const x of book.pairs)for(const s of steps){const it=x.items[s];if(!it?.done)continue;
  lab.push({record:x.id,station:stationOf[s],test:whatName[s],unit:units[s],samples:x.names,values:it.values,prediction:it.prediction==='none'?null:it.prediction,wrong:it.tries})}
 return {
  goals:goals.map(g=>({id:g.id,goal:g.goal,of:g.quiz.length,before:byGoal(quiz.preA,g.quiz),after:byGoal(quiz.postA,g.quiz)})),
  proof:shown(store),mill:millCheck(store),sure:sureWrong(store),
  lab,
  tickets:book.tickets.map(t=>({station:'07',id:t.id,answer:t.answer,wrong:t.tries})),
  benches:book.benches.map(b=>({station:bench[b.kind],name:benchName[b.kind],result:b.result,wrong:b.tries})),
  incidents:Object.entries(route).filter(([,r])=>r.got.length||r.ending||r.runs).map(([id,r])=>({title:cases[id].title,evidence:r.got.length,of:3,ending:r.ending?endings[r.ending]:r.best?endings[r.best]:null,sure:r.ending||r.best?SURE[1]:null,wrong:Object.values(r.slips).reduce((a,b)=>a+b,0)+r.guesses})),
  skills:Object.keys(skills).map(k=>({name:skills[k].name,shown:p.count[k],of:tasks.filter(t=>t.skill===k).length})),points:p.points,rank:p.name
 }
}
export const limits=[
 'All values are invented for class. They are not measurements from a plant.|Semua nilai direka untuk kelas. Ini bukan ukuran daripada loji.',
 'COD, light and settled solids are three different tests. One cannot replace another.|COD, cahaya dan mendapan ialah tiga ujian berbeza. Satu ujian tidak boleh menggantikan ujian lain.',
 'This report cannot show that water is safe to release, or that a mill follows the law.|Laporan ini tidak boleh menunjukkan bahawa air selamat dilepaskan atau kilang mematuhi undang-undang.',
 'A higher final score shows that the answers changed. It does not prove that the lesson was the cause.|Skor akhir yang lebih tinggi menunjukkan jawapan berubah. Ia tidak membuktikan bahawa pelajaran ini puncanya.'
];
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const table=(cls,head,rows)=>`<table class="${cls}"><thead><tr>${head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
// Activities that were tried, under their goal, and one that was not as the next step.
function proofHTML(r,say){
 const row=(tag,cells,cls='')=>`<tr${cls&&` class="${cls}"`}>${cells.map(c=>`<${tag}>${esc(c)}</${tag}>`).join('')}</tr>`;
 return `<table class="rp-proof"><thead><tr><th scope="col">${esc(say('Activity|Aktiviti'))}</th><th scope="col">${esc(say('Right first time|Betul kali pertama'))}</th><th scope="col">${esc(say('Latest|Terkini'))}</th></tr></thead>${r.goals.map(g=>{
  const all=r.proof.filter(p=>p.goal===g.id),done=all.filter(p=>p.result),next=all.find(p=>!p.result);
  return `<tbody><tr><th scope="rowgroup" colspan="3">${esc(say(g.goal))}</th></tr>${done.map(p=>row('td',[say(p.name),p.teacher?say('Teacher reads it|Guru membacanya'):`${p.result.first} / ${p.result.of}`,`${p.result.last} / ${p.result.of}`+(p.teacher?say(' parts| bahagian'):'')])).join('')}${done.length?'':`<tr class="rp-gap"><td colspan="3">${esc(say('Nothing tried yet for this goal.|Belum ada yang dicuba untuk matlamat ini.'))}</td></tr>`}${next?`<tr class="rp-next"><td colspan="3">${esc(say('Try next: |Cuba seterusnya: ')+say(next.name)+' ('+say(places[next.place])+')')}</td></tr>`:''}</tbody>`}).join('')}</table>`
}
// The three questions asked in the mill, before the visit and after it.
export const millLine=m=>!m||m.before==null&&m.after==null?'':`${m.before??'–'} → ${m.after??'–'} / 3`;
// The first thing a teacher reads: three goals, three numbers, the decision and the next step.
export function summaryHTML(r,say,{choice='',reason='',pre=null,post=null}={}){
 const list=standing(r.proof,goals),did=r.proof.filter(p=>p.result&&!p.teacher),n=k=>did.reduce((a,p)=>a+p.result[k],0),next=advise(r.proof,goals),t=v=>esc(say(v));
 const fact=(name,v)=>`<div><dt>${t(name)}</dt><dd>${esc(v)}</dd></div>`;
 return `<section class="rp-sum"><h3>${t('Summary|Ringkasan')}</h3><div class="rp-row">${list.map(g=>`<div class="rp-goal${g.done?' done':''}"><b>${t(SHORT[g.id])}</b><span class="rp-pips" aria-hidden="true">${Array.from({length:NEED},(_,i)=>`<i${i<g.have?' class="on"':''}></i>`).join('')}</span><small>${g.done?t('Reached|Tercapai'):t(`${g.have} of ${NEED} activities|${g.have} daripada ${NEED} aktiviti`)}</small></div>`).join('')}</div>
  <dl class="rp-facts">${fact('Activities passed|Aktiviti lulus',r.proof.filter(p=>passed(p.result)).length+' / '+r.proof.length)}${fact('Right first time|Betul kali pertama',did.length?n('first')+' / '+n('of'):'–')}${fact('What do you think, before and after|Apa anda fikir, sebelum dan selepas',pre==null&&post==null?say('Not done yet|Belum dibuat'):(pre??'–')+' → '+(post??'–')+' / '+TASKS)}${fact('Where POME starts, before and after|Punca POME, sebelum dan selepas',millLine(r.mill)||say('Not done yet|Belum dibuat'))}</dl>
  ${choice||reason.trim()?`<div class="rp-say"><b>${t('My decision|Keputusan saya')}${choice?': '+esc(choice):''}</b>${esc(reason.trim())}</div>`:''}
  ${r.sure?.after?.some(Boolean)?`<p class="rp-then"><b>${t('Sure, but not right yet|Yakin, tetapi belum betul')}:</b> ${SKILLS.filter((_,i)=>r.sure.after[i]).map(k=>t(k.name)).join(', ')}</p>`:''}
  ${next?`<p class="rp-then"><b>${t('Next step|Langkah seterusnya')}:</b> ${t(next.name)}</p>`:''}</section>`
}
export const teacherHTML=say=>`<section class="rp-teacher"><h3>${esc(say('Teacher feedback|Maklum balas guru'))}</h3><i></i><i></i><i></i><p><span>${esc(say('Signature|Tandatangan'))}: ______________________</span><span>${esc(say('Date|Tarikh'))}: ________________</span></p></section>`;
export function reportHTML(r,say){
 const dash='–',none=t=>`<p class="rp-none">${esc(say(t))}</p>`,h=t=>`<h3>${esc(say(t))}</h3>`,part=(t,body)=>`<section class="rp-part${body.startsWith('<p class="rp-none')?' empty':''}">${h(t)}${body}</section>`;
 const score=(n,of)=>of?n==null?dash:`${n} / ${of}`:say('Teacher reads the decision|Guru membaca keputusan');
 return part('Goals, before and after|Matlamat, sebelum dan selepas',table('rp-goals',[say('Goal|Matlamat'),say('Before|Sebelum'),say('After|Selepas')],r.goals.map(g=>[say(g.goal),score(g.before,g.of),g.of?score(g.after,g.of):''])))
 +part('Evidence for each goal|Bukti bagi setiap matlamat',proofHTML(r,say))
 +part('Lab results|Keputusan makmal',r.lab.length?table('rp-lab',[say('Station|Stesen'),say('Test|Ujian'),say('Prediction|Ramalan'),say('Result|Keputusan'),say('Unit|Unit'),say('Wrong tries|Cubaan salah')],r.lab.map(l=>[l.station,say(l.test),l.prediction??dash,l.samples.map((n,i)=>`${n} ${l.values[i]}`).join(' · '),l.unit,l.wrong])):none('No lab result saved yet. Try stations 08 to 10.|Belum ada keputusan makmal. Cuba stesen 08 hingga 10.'))
 +(r.tickets.length+r.benches.length?part('Other stations|Stesen lain',table('rp-other',[say('Station|Stesen'),say('Task|Tugasan'),say('Result|Keputusan'),say('Wrong tries|Cubaan salah')],[...r.tickets.map(t=>['07',say('Match a ticket|Padankan tiket')+' '+t.id,t.answer,t.wrong]),...r.benches.map(b=>[b.station,say(b.name),b.result,b.wrong])])):'')
 +part('Incidents|Kejadian',r.incidents.length?table('rp-cases',[say('Incident|Kejadian'),say('Evidence|Bukti'),say('Ending|Pengakhiran'),say('How sure|Sejauh mana pasti'),say('Wrong tries|Cubaan salah')],r.incidents.map(c=>[say(c.title),`${c.evidence} / ${c.of}`,c.ending?say(c.ending):say('Not finished|Belum selesai'),c.sure?say(c.sure):dash,c.wrong])):none('No incident investigated yet.|Belum ada kejadian yang disiasat.'))
 +part('Skills shown|Kemahiran yang ditunjukkan',table('rp-skills',[say('Skill|Kemahiran'),say('Tasks|Tugasan')],r.skills.map(s=>[say(s.name),`${s.shown} / ${s.of}`])))
 +part('Limits of this simulation|Had simulasi ini',`<ul class="rp-limits">${limits.map(l=>`<li>${esc(say(l))}</li>`).join('')}</ul>`)
}
