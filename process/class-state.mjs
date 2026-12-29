/*
 The class in one table: each learner's quiz and checks under the three goals. Rows come from
 the learners saved on this computer and from learning records saved on other computers. Only
 numbers are read from a file: no name, no written text. What is missing stays missing.
*/
import {goals} from './align.mjs?v=lab116';
import {activities} from './proof.mjs?v=lab104';
import {learnerReport} from './report.mjs?v=lab117';
import {SKILLS} from './think-state.mjs?v=lab116';
import {HELP} from './think-change.mjs?v=lab117';
import {cell} from './skills.mjs?v=lab75';
// Which of the six tasks were answered wrong and sure. Anything else in a file is not used.
const six=l=>Array.isArray(l)&&l.length===6&&l.every(v=>typeof v==='boolean')?l:null;
const whole=(v,top)=>Number.isInteger(v)&&v>=0&&v<=top?v:null;
export function row(report,label){
 const done=new Map();
 for(const a of activities){const r=(Array.isArray(report?.proof)?report.proof:[]).find(p=>p?.id===a.id)?.result;if(!r)continue;const of=whole(r.of,20),first=whole(r.first,of??0),last=whole(r.last,of??0);if(of&&first!==null&&last!==null)done.set(a.id,{first,last,of})}
 const quiz=Array.isArray(report?.goals)?report.goals:[];
 const out={label,done,mill:{before:whole(report?.mill?.before,3),after:whole(report?.mill?.after,3)},sure:{before:six(report?.sure?.before),after:six(report?.sure?.after)},decision:done.get('decision')||null,goals:goals.map((g,i)=>{
  const mine=activities.filter(a=>a.goal===g.id&&!a.read&&done.has(a.id)).map(a=>done.get(a.id)),q=quiz[i]||{},of=g.quiz.length;
  return {before:of?whole(q.before,of):null,after:of?whole(q.after,of):null,quiz:of,tried:mine.length,first:mine.reduce((n,x)=>n+x.first,0),of:mine.reduce((n,x)=>n+x.of,0)}})};
 out.any=done.size>0||out.mill.before!==null||out.mill.after!==null||out.goals.some(g=>g.before!==null||g.after!==null);return out
}
export const fromStore=(store,label)=>row(learnerReport(store),label);
export function fromFile(raw,n){
 let v;try{v=JSON.parse(raw)}catch{return {error:'This is not a learning record.|Ini bukan rekod pembelajaran.'}}
 if(v?.title!=='POME Lab learning record')return {error:/^pome-trial/.test(v?.kind)?'This is a trial file. Open it on the trial page.|Ini fail percubaan. Buka di halaman percubaan.':'This is not a learning record.|Ini bukan rekod pembelajaran.'};
 if(!Array.isArray(v.report?.proof))return {error:'This record is from an older version. Save it again.|Rekod ini daripada versi lama. Simpan semula.'};
 const slot=/^Learner ([1-4])$/.exec(v.learner)?.[1],r=row(v.report,`File ${n}${slot?` · Learner ${slot}`:''}|Fail ${n}${slot?` · Pelajar ${slot}`:''}`);
 return r.any?{row:r}:{error:'This record is still empty.|Rekod ini masih kosong.'}
}
// Activities where fewer than half of the first answers were right, hardest first.
export function again(rows){
 return activities.filter(a=>!a.read).map(a=>{const l=rows.map(r=>r.done.get(a.id)).filter(Boolean);return {id:a.id,name:a.name,learners:l.length,first:l.reduce((n,x)=>n+x.first,0),of:l.reduce((n,x)=>n+x.of,0)}}).filter(x=>x.of&&x.first/x.of<.5).sort((a,b)=>a.first/a.of-b.first/b.of||b.of-a.of).slice(0,3)
}
// Ideas that learners are sure of and that are still wrong after the lesson, most common first.
export function toCorrect(rows){
 const l=rows.map(r=>r.sure?.after).filter(Boolean);
 return SKILLS.map((k,i)=>({name:k.name,help:HELP[i],learners:l.filter(a=>a[i]).length,of:l.length})).filter(x=>x.learners).sort((a,b)=>b.learners-a.learners)
}
export function classCSV(rows,say=t=>t.split('|')[0]){
 const out=[['learner','goal','quiz_before','quiz_after','quiz_questions','activities_tried','right_first_time','answers','decision_parts_of_4','mill_before_of_3','mill_after_of_3','sure_but_wrong_after']];
 for(const r of rows)r.goals.forEach((g,i)=>out.push([say(r.label),say(goals[i].goal),g.before??'',g.after??'',g.quiz||'',g.tried,g.tried?g.first:'',g.tried?g.of:'',goals[i].id==='choose'?r.decision?.last??'':'',goals[i].id==='systems'?r.mill.before??'':'',goals[i].id==='systems'?r.mill.after??'':'',r.sure.after?goals[i].quiz.filter(q=>r.sure.after[q]).length:'']));
 return '\ufeff'+out.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n'
}
