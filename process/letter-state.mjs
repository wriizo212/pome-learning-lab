import {SETS,SKILLS,SURE,isRight,inWords,read} from './think-state.mjs?v=lab116';
import {changes,start} from './think-change.mjs?v=lab117';
import {shown} from './proof.mjs?v=lab104';
import {passed} from './goal-model.mjs?v=lab107';
import {learnerReport} from './report.mjs?v=lab117';
/*
 "Letter in a bottle": the learner looks back at up to three real moments of their own work, writes
 what they thought, what they know now and why, and sends it down their river. On a later visit it
 comes back and asks whether they still agree. The site gives no mark for the words; the teacher
 reads them. No drawing here, so it can be tested on its own. Text is 'English|Bahasa Melayu';
 the learner's own words are plain text and never split.
*/
export const KEY='pome-letter',SENT='pome-letter-sent',LONG=300,MIN=3,MOST=2;
export const PARTS=[['then','I used to think|Dahulu saya fikir'],['now','Now I know|Sekarang saya tahu'],['because','because|kerana']];
const two=f=>[0,1].map(f).join('|'),line=v=>typeof v==='string'?v.slice(0,LONG):'',when=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?v:null;
const proof=l=>(Array.isArray(l)?l:[]).filter(e=>typeof e?.id==='string'&&typeof e.text==='string'&&e.text.length<240).slice(0,MOST).map(e=>({id:e.id.slice(0,60),text:e.text}));
/* ---------- moments: only what really happened ---------- */
// The first idea that was not right yet: a sure one before a guess. If all six were right, the first one.
const early=r=>{const l=r.items.map((x,i)=>({i,...x,right:isRight(SETS[r.set][i],x.a)})),bad=l.filter(x=>!x.right&&x.a!==null).sort((a,b)=>b.s-a.s||a.i-b.i);return bad[0]??l.find(x=>x.a===null)??l[0]};
export function moments(store){
 const out=[],{pre}=read(store),now=changes(store),list=shown(store).filter(a=>a.result&&!a.teacher);
 if(pre){const x=early(pre),t=SETS[pre.set][x.i];out.push({id:'before',skill:x.i,task:t,a:x.a,right:x.right,said:inWords(t,x.a),name:'Before the lesson|Sebelum pelajaran',head:SKILLS[x.i].name,text:x.a===null?'You said that you did not know yet.|Anda berkata anda belum tahu.':two(i=>(i?'Anda fikir: “':'You thought: “')+inWords(t,x.a).split('|')[i]+'”. ('+SURE[x.s].split('|')[i]+')')})}
 // The activity where the answers changed most between the first try and the last one.
 const grew=list.filter(a=>a.result.last>a.result.first).sort((a,b)=>(b.result.last-b.result.first)/b.result.of-(a.result.last-a.result.first)/a.result.of)[0],did=grew??list.filter(a=>passed(a.result))[0]??list[0];
 if(did){const r=did.result;out.push({id:'work',activity:did.id,name:'During the lesson|Semasa belajar',head:did.name,text:grew?`First try: ${r.first} of ${r.of} right. Later: ${r.last} of ${r.of}.|Cubaan pertama: ${r.first} daripada ${r.of} betul. Kemudian: ${r.last} daripada ${r.of}.`:`You got ${r.last} of ${r.of} right.|Anda betul ${r.last} daripada ${r.of}.`})}
 if(now){const x=now.find(y=>y.kind==='changed')??now[start(now)];out.push({id:'after',skill:x.i,task:x.now.task,a:x.now.a,right:x.now.right,said:x.was?.said??null,name:'After the lesson|Selepas pelajaran',head:x.name,text:two(i=>[(i?'Kini anda fikir: “':'Now you think: “')+x.now.said.split('|')[i]+'”.',x.title.split('|')[i]+'.'].join(' '))})}
 return out
}
// How far the river has come at each stop: brown at the first, and as it is today at the last.
export const levels=(n,level)=>n<2?[level]:Array.from({length:n},(_,i)=>Math.round(level*i/(n-1)*100)/100);
/* ---------- evidence: the learner's own results ---------- */
export function evidence(store,skill=null){
 const goal=SKILLS[skill]?.goal,out=[],r=learnerReport(store),now=changes(store);
 for(const l of r.lab.slice(-2))out.push({id:'lab:'+l.record+':'+l.station,text:two(i=>`${i?'Stesen':'Station'} ${l.station}, ${l.test.split('|')[i]}: ${l.samples.map((n,k)=>`${n} ${l.values[k]}`).join(', ')} ${l.unit}`),goal:'harm'});
 for(const a of r.proof)if(passed(a.result)&&!a.teacher)out.push({id:'act:'+a.id,text:two(i=>`${a.name.split('|')[i]}: ${a.result.last} / ${a.result.of}`),goal:a.goal});
 if(now)for(const x of now)if(x.now.right)out.push({id:'task:'+x.i,text:two(i=>`${i?'Tugasan akhir':'Last tasks'}, ${x.name.split('|')[i]}: ${x.now.said.split('|')[i]}`),goal:x.goal});
 return out.map((e,i)=>[e,i]).sort((a,b)=>(b[0].goal===goal)-(a[0].goal===goal)||a[1]-b[1]).slice(0,7).map(([{id,text}])=>({id,text}))
}
/* ---------- the letter ---------- */
export const blank=()=>({moment:null,then:'',now:'',because:'',evidence:[]});
const body=v=>({moment:typeof v?.moment==='string'?v.moment.slice(0,20):null,then:line(v?.then),now:line(v?.now),because:line(v?.because),evidence:proof(v?.evidence)});
export const lacking=(d,choice)=>[...PARTS.map(p=>p[0]).filter(k=>d[k].trim().length<MIN),...(choice&&!d.evidence.length?['evidence']:[])];
// {v,draft,letter:{…,at},old:[…],state:'afloat'|'kept',agreed:[dates]}
export function open(store){
 let v=null;try{v=JSON.parse(store.getItem(KEY))}catch{}if(v?.v!==1)v={};
 const letter=v.letter&&when(v.letter.at)?{...body(v.letter),at:v.letter.at}:null;
 return {v:1,draft:v.draft?body(v.draft):blank(),letter:letter&&!lacking(letter,false).length?letter:null,old:(Array.isArray(v.old)?v.old:[]).filter(o=>when(o?.at)).slice(-3).map(o=>({...body(o),at:o.at})),state:v.state==='kept'?'kept':'afloat',agreed:(Array.isArray(v.agreed)?v.agreed:[]).filter(when).slice(-5)}
}
const save=(store,v)=>{try{store.setItem(KEY,JSON.stringify(v));return true}catch{return false}};
export const keepDraft=(store,d)=>save(store,{...open(store),draft:body(d)});
// What was sent before is kept, so the learner and the teacher can see how the idea moved.
export function send(store,visit,d,at=new Date().toISOString()){const v=open(store),old=v.letter?[...v.old,v.letter].slice(-3):v.old,letter={...body(d),at};if(lacking(letter,false).length)return false;const ok=save(store,{v:1,draft:blank(),letter,old,state:'afloat',agreed:[]});try{visit?.setItem(SENT,at)}catch{}return ok}
export function agree(store,at=new Date().toISOString()){const v=open(store);if(!v.letter)return false;return save(store,{...v,state:'kept',agreed:[...v.agreed,at].slice(-5)})}
// The bottle comes back on a later visit: a visit is one browser tab session.
export function isBack(store,visit){const v=open(store);if(!v.letter||v.state!=='afloat')return false;let s=null;try{s=visit?.getItem(SENT)}catch{}return s!==v.letter.at}
export function days(at,now=Date.now()){return Math.max(0,Math.floor((now-Date.parse(at))/864e5))}
