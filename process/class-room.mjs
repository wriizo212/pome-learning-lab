/*
 The teacher's side of a class: the list of learners, the results that were handed in and what
 they show. Everything stays on the teacher's device. Names are typed here by the teacher; no
 learner file or code holds one. Counts come only from results that are here: a learner who has
 not answered is left out of a count and never taken as wrong. Text is 'English|Bahasa Melayu'.
*/
import {SETS,SKILLS,TASKS,isRight,inWords} from './think-state.mjs?v=lab116';
import {HELP,wrongIn} from './think-change.mjs?v=lab117';
import {activities} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {cell} from './skills.mjs?v=lab75';
import {MOST,STAGES,KEY as CARD,classCode,label,outcome,right,score,minutes,repairResult,readFile,findCodes,decode,result,read as readCard} from './class-card.mjs?v=lab123';
export const KEY='pome-rooms',ROOMS=12;
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
const newCode=used=>{for(;;){const c=String(1000+crypto.getRandomValues(new Uint16Array(1))[0]%9000);if(!used.includes(c))return c}};
const byNumber=(v,f)=>{const o={};for(const [k,x] of Object.entries(v&&typeof v==='object'?v:{})){const n=+k,y=whole(n,1,MOST)?f(x,n):null;if(y)o[n]=y}return o};
export const freshRoom=(name,size=30,used=[])=>({code:newCode(used),name:text(name,24),size:whole(size,1,MOST)?size:30,names:{},notes:{},results:{},made:new Date().toISOString()});
export function repairRoom(v){
 if(!v||!classCode(v.code))return null;
 return {code:classCode(v.code),name:text(v.name,24),size:whole(v.size,1,MOST)?v.size:30,names:byNumber(v.names,x=>text(x,40)),notes:byNumber(v.notes,x=>typeof x==='string'?x.trim().slice(0,500):''),results:byNumber(v.results,(x,n)=>{const r=repairResult(x);return r?.no===n?{...r,...(x.short===true?{short:true}:{})}:null}),made:Number.isFinite(Date.parse(v.made))?v.made:null}
}
export function read(local){
 let v=null;try{v=JSON.parse(local.getItem(KEY))}catch{}
 const seen=new Set(),rooms=(Array.isArray(v?.rooms)?v.rooms:[]).map(repairRoom).filter(r=>r&&!seen.has(r.code)&&seen.add(r.code)).slice(0,ROOMS);
 return {rooms,now:rooms.some(r=>r.code===v?.now)?v.now:rooms[0]?.code??null}
}
export const write=(local,all)=>{try{local.setItem(KEY,JSON.stringify({v:1,...all}));return true}catch{return false}};

/* ---------- names ---------- */
// One learner on each line: "7 Aina", "7. Aina", a copied spreadsheet, or only names in order.
export function readNames(raw){
 const names={};let next=1,over=0;
 for(const line of String(raw).split(/\r?\n/)){const l=line.replace(/\t/g,' ').trim();if(!l)continue;const m=/^[Mm]?(\d{1,2})(?:[.):,;\-\s]+)(.+)$/.exec(l),n=m?+m[1]:next,name=text(m?m[2]:l,40);if(!whole(n,1,MOST)){over++;continue}names[n]=name;next=n+1}
 return {names,count:Object.keys(names).length,over}
}
export const writeNames=names=>Object.entries(names).map(([n,t])=>n+' '+t).join('\n');

/* ---------- results that come in ---------- */
// The answers a file holds are richer than a code, so a code never replaces the same result.
const newer=(a,b)=>(Date.parse(a.saved)||0)-(Date.parse(b.saved)||0);
export function put(room,r,force=false){
 if(r.code&&r.code!==room.code&&!force)return 'other';
 const old=room.results[r.no];
 if(old&&old.id!==r.id&&!force)return 'clash';
 if(old&&old.id===r.id&&!force){const same=old.stage===r.stage&&old.post===r.post&&old.pre===r.pre&&JSON.stringify(old.proof)===JSON.stringify(r.proof);if(same&&(r.short||!old.short&&newer(r,old)<=0))return 'same';if(!same&&newer(r,old)<0)return 'older';
  if(r.short&&!old.short)r={...r,rounds:{pre:old.pre===r.pre?old.rounds.pre:null,post:old.post===r.post?old.rounds.post:null},said:{...r.said,ask:old.said.ask}}}
 room.results[r.no]=r;if(r.no>room.size)room.size=r.no;return old&&old.id===r.id?'newer':old?'replaced':'new'
}
// Files, pasted codes and learners on this computer all end here. Returns what happened to each.
export function take(room,list){
 const out={added:[],newer:[],same:[],older:[],clash:[],other:[]};
 for(const r of list){const how=put(room,r);(out[how==='new'?'added':how]).push(r)}return out
}
export const fromText=raw=>{const file=readFile(raw);if(file.result)return {list:[file.result],bad:0};const codes=findCodes(raw),list=codes.map(decode);return {list:list.filter(Boolean),bad:codes.length?list.filter(r=>!r).length:1,error:codes.length?null:file.error}};
// slots: [{getItem}], the learners who share this computer.
export const onDevice=(slots,code)=>slots.map(s=>{const c=readCard(s);return c&&c.code===code?result(s,c):null}).filter(Boolean);
export {CARD};

/* ---------- what the class shows ---------- */
export const people=room=>Array.from({length:room.size},(_,i)=>{const no=i+1,r=room.results[no]||null;return {no,tag:label(no),name:room.names[no]||'',note:room.notes[no]||'',r,o:r?outcome(r):null}});
const mean=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*10)/10:null;
const spread=l=>{const d=Array(TASKS+1).fill(0);for(const n of l)d[n]++;return d};
export const WEIGHT={z:4,x:3,n:2,b:1,a:0};
export function summary(room){
 const all=people(room),here=all.filter(p=>p.r),pre=here.filter(p=>p.r.pre),post=here.filter(p=>p.r.post),both=here.filter(p=>p.r.pre&&p.r.post);
 return {all,size:room.size,here:here.length,done:post.length,pre:pre.length,both:both.length,
  // The two averages are about the same learners, so they can be compared.
  before:mean(both.map(p=>p.o.before)),after:mean(both.map(p=>p.o.after)),up:both.filter(p=>p.o.gain>0).length,same:both.filter(p=>p.o.gain===0).length,down:both.filter(p=>p.o.gain<0).length,
  dBefore:spread(both.map(p=>p.o.before)),dAfter:spread(both.map(p=>p.o.after)),
  stages:STAGES.map(s=>here.filter(p=>p.r.stage===s)),
  goals:goals.map((g,i)=>({id:g.id,goal:g.goal,before:both.filter(p=>p.o.goals[i].before===p.o.goals[i].of).length,after:both.filter(p=>p.o.goals[i].reached).length,reached:post.filter(p=>p.o.goals[i].reached).length,of:post.length})),
  whole:post.filter(p=>p.o.goals.every(g=>g.reached)).length,
  skills:SKILLS.map((k,i)=>skill(here,k,i)),
  missions:activities.filter(a=>!a.read).map(a=>{const l=here.map(p=>p.r.proof.find(x=>x.id===a.id)).filter(Boolean);return {id:a.id,name:a.name,goal:a.goal,tried:l.length,first:l.reduce((n,x)=>n+x.first,0),of:l.reduce((n,x)=>n+x.of,0)}}).filter(a=>a.tried).sort((a,b)=>a.first/a.of-b.first/b.of||b.tried-a.tried)}
}
// One task: how many learners gave each kind of answer, and the wrong answers they gave.
function skill(here,k,i){
 const count=w=>{const c={a:0,b:0,n:0,x:0,z:0};let of=0;for(const p of here)if(p.r[w]){c[p.r[w][i]]++;of++}return {...c,of,right:c.a+c.b}};
 const wrong=(w,set)=>{const m=new Map(),t=SETS[set][i];for(const p of here){const it=p.r.rounds[w]?.items[i];if(!it||it.a===null||isRight(t,it.a))continue;const say=inWords(t,it.a),e=m.get(say)||{say,why:wrongIn(t,it.a),who:[],sure:0};e.who.push(p);if(it.s===3)e.sure++;m.set(say,e)}return [...m.values()].sort((a,b)=>b.who.length-a.who.length||b.sure-a.sure)};
 return {i,name:k.name,goal:k.goal,help:HELP[i],pre:count('pre'),post:count('post'),wrongPre:wrong('pre','a'),wrongPost:wrong('post','b'),unseen:here.filter(p=>p.r.post&&!p.r.rounds.post).length}
}
// The skill a learner needs first: sure of a wrong idea, then wrong, then not known, then a guess.
const latest=r=>r.post||r.pre;
export function need(r){const l=latest(r);if(!l)return null;let top=null;[...l].forEach((c,i)=>{if(WEIGHT[c]&&(!top||WEIGHT[c]>WEIGHT[top.kind]))top={i,kind:c}});return top}
/* Small groups for the next lesson. Learners with the same need sit together, five at most, and one
   who is sure of that skill can explain it to them. Learners with nothing to correct go further. */
export function groups(room,most=5){
 const here=people(room).filter(p=>p.r&&latest(p.r)),tally=Array(TASKS).fill(0);for(const p of here)[...latest(p.r)].forEach((c,i)=>{if(WEIGHT[c]>1)tally[i]++});
 const by=Array.from({length:TASKS},()=>[]),ready=[],check=[];
 for(const p of here){const l=[...latest(p.r)],top=Math.max(...l.map(c=>WEIGHT[c]));if(top===0){ready.push(p);continue}if(top===1){check.push(p);continue}
  // With two needs of the same weight, the one most of the class shares comes first.
  const i=l.map((_,k)=>k).filter(k=>WEIGHT[l[k]]===top).sort((a,b)=>tally[b]-tally[a]||a-b)[0];by[i].push({...p,kind:l[i]})}
 const used=new Set(),out=[];
 by.forEach((list,i)=>{if(!list.length)return;list.sort((a,b)=>WEIGHT[b.kind]-WEIGHT[a.kind]||a.no-b.no);const n=Math.ceil(list.length/most),parts=Array.from({length:n},()=>[]);list.forEach((p,k)=>parts[k%n].push(p));
  for(const members of parts){const guide=[...ready,...check,...here].find(p=>!used.has(p.no)&&latest(p.r)[i]==='a'&&!members.some(m=>m.no===p.no));if(guide)used.add(guide.no);out.push({skill:i,name:SKILLS[i].name,help:HELP[i],members,guide:guide||null})}});
 return {groups:out.sort((a,b)=>b.members.length-a.members.length||a.skill-b.skill),check,ready,waiting:people(room).filter(p=>!p.r||!latest(p.r))}
}
export function csv(room,say=t=>t.split('|')[0],named=false){
 const yes=v=>v===null?'':v?1:0,head=['no',...(named?['name']:[]),'part','before_of_6','after_of_6','after_percent','change',...SKILLS.flatMap((_,i)=>[`before_t${i+1}`,`after_t${i+1}`]),...goals.map((_,i)=>`objective_${i+1}_reached`),'missions_passed','right_first_time','mission_answers','sure_but_wrong_after','minutes','ready_to_explain_0_to_2','question','teacher_note'];
 const rows=people(room).filter(p=>p.r||p.name).map(p=>{const {r,o}=p;if(!r)return [p.tag,...(named?[p.name]:[]),'',...Array(head.length-(named?3:2)).fill('')];
  return [p.tag,...(named?[p.name]:[]),r.stage,o.before??'',o.after??'',o.after===null?'':Math.round(o.after/TASKS*100),o.gain??'',...SKILLS.flatMap((_,i)=>[r.pre?yes(right(r.pre[i])):'',r.post?yes(right(r.post[i])):'']),...o.goals.map(g=>yes(g.reached)),o.missions,o.of?o.first:'',o.of||'',r.post?o.fix.length:'',minutes(r)??'',r.said.teach??'',r.said.ask,p.note]});
 return '\ufeff'+[head,...rows].map(l=>l.map(cell).join(',')).join('\r\n')+'\r\n'
}
// Everything about one class, to move it to another computer. It holds the names, and the page says so.
export const roomFile=room=>({kind:'pome-class-room',version:1,room});
export function readRoom(raw){try{const v=JSON.parse(raw);return v?.kind==='pome-class-room'&&v.version===1?repairRoom(v.room):null}catch{return null}}
export {score};
