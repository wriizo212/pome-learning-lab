/*
 A learner in a class: the card they fill in, the five parts of the lesson and the result they
 hand to the teacher as a file or as a short code. A learner is a number, never a name. Nothing
 here is sent anywhere. What is missing stays missing. Text is 'English|Bahasa Melayu'.
*/
import {repair as round,marks,sures,read as readThink,TASKS,SKILLS} from './think-state.mjs?v=lab116';
import {activities,shown} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {passed,CORE} from './goal-model.mjs?v=lab107';
import {read as millCheck} from './mill-check.mjs?v=lab92';
export const KEY='pome-class',VERSION=1,MOST=60;
export const FACES=[['fish','Fish|Ikan'],['frog','Frog|Katak'],['turtle','Turtle|Kura-kura'],['bird','Kingfisher|Raja udang'],['crab','Crab|Ketam'],['snail','Snail|Siput'],['otter','Otter|Memerang'],['dragonfly','Dragonfly|Pepatung']];
export const STAGES=['pre','mission','post','reflect','done'];
export const PARTS=['Before|Sebelum','Missions|Misi','After|Selepas','Look back|Imbas','Result|Keputusan'];
// How ready the learner feels to explain it to a friend.
export const TEACH=['Not yet|Belum boleh','With help|Dengan bantuan','Yes, by myself|Ya, sendiri'];
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
const time=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
const face=v=>FACES.some(f=>f[0]===v)?v:'fish';
export const classCode=v=>/^\d{4}$/.test(String(v??'').trim())?String(v).trim():'';
export const label=no=>'M'+String(no).padStart(2,'0');
const newId=()=>[...crypto.getRandomValues(new Uint8Array(4))].map(b=>b.toString(16).padStart(2,'0')).join('');
const said=v=>({idea:whole(v?.idea,0,TASKS-1)?v.idea:null,teach:whole(v?.teach,0,2)?v.teach:null,ask:text(v?.ask,200)});
const times=v=>{const at={};for(const k of ['start',...STAGES]){const t=time(v?.[k]);if(t)at[k]=t}return at};

/* ---------- the card ---------- */
export const fresh=({no,cls='',code='',look='fish'},now=new Date().toISOString())=>({v:VERSION,id:newId(),no,cls:text(cls,24),code:classCode(code),face:face(look),at:{start:now},stage:'pre',said:said()});
export function repair(v){
 if(v?.v!==VERSION||!whole(v.no,1,MOST)||!/^[0-9a-f]{8}$/.test(v.id))return null;
 return {v:VERSION,id:v.id,no:v.no,cls:text(v.cls,24),code:classCode(v.code),face:face(v.face),at:times(v.at),stage:STAGES.includes(v.stage)?v.stage:'pre',said:said(v.said)}
}
// A part opens only when the answers before it are really there.
export function read(store){
 let v=null;try{v=repair(JSON.parse(store.getItem(KEY)))}catch{}if(!v)return null;
 const {pre,post}=readThink(store),top=!pre?0:!post?2:4;v.stage=STAGES[Math.min(top,STAGES.indexOf(v.stage))];return v
}
export const write=(store,card)=>{try{store.setItem(KEY,JSON.stringify(card));return true}catch{return false}};
export const reached=(store,card)=>{const {pre,post}=readThink(store);return !pre?0:!post?2:card.at.reflect?4:3};

/* ---------- six answers, one letter each ----------
   a right and sure, b right but guessing, x not right, z not right but sure, n "I do not know yet" */
export const cells=r=>{const m=marks(r),s=sures(r);return r?r.items.map((it,i)=>it.a===null?'n':m[i]?s[i]===1?'b':'a':s[i]===3?'z':'x').join(''):null};
export const right=c=>c==='a'||c==='b';
export const score=l=>l?[...l].filter(right).length:null;
const six=v=>typeof v==='string'&&/^[abxzn]{6}$/.test(v)?v:null;

/* ---------- the result ---------- */
export function result(store,card){
 const {pre,post}=readThink(store);
 return {id:card.id,no:card.no,cls:card.cls,code:card.code,face:card.face,at:card.at,saved:new Date().toISOString(),stage:card.stage,said:card.said,
  pre:cells(pre),post:cells(post),rounds:{pre,post},mill:millCheck(store),
  proof:shown(store).filter(p=>p.result).map(p=>({id:p.id,first:p.result.first,last:p.result.last,of:p.result.of}))}
}
// Whatever comes from a file, a code or this computer goes through here before it is used.
export function repairResult(v){
 if(!v||typeof v!=='object'||!whole(v.no,1,MOST)||!/^[0-9a-f]{8}$/.test(v.id))return null;
 const pick=(k,set)=>{const r=round(v.rounds?.[k]);return r?.set===set?r:null},pre=pick('pre','a'),post=pick('post','b'),m=k=>whole(v.mill?.[k],0,3)?v.mill[k]:null,seen=new Set();
 return {id:v.id,no:v.no,cls:text(v.cls,24),code:classCode(v.code),face:face(v.face),at:times(v.at),saved:time(v.saved),stage:STAGES.includes(v.stage)?v.stage:'pre',said:said(v.said),
  pre:pre?cells(pre):six(v.pre),post:post?cells(post):six(v.post),rounds:{pre,post},mill:{before:m('before'),after:m('after')},
  proof:(Array.isArray(v.proof)?v.proof:[]).filter(p=>p&&activities.some(a=>a.id===p.id)&&!seen.has(p.id)&&whole(p.of,1,20)&&whole(p.first,0,p.of)&&whole(p.last,0,p.of)&&seen.add(p.id)).map(({id,first,last,of})=>({id,first,last,of}))}
}
export const file=r=>({kind:'pome-class-result',version:VERSION,...r});
export const fileName=r=>`POME-${r.cls?r.cls.replace(/[^\p{L}\p{N}]+/gu,'')+'-':''}${label(r.no)}.json`;
export function readFile(raw){
 let v;try{v=JSON.parse(raw)}catch{return {error:'This is not a result file.|Ini bukan fail keputusan.'}}
 if(v?.kind!=='pome-class-result')return {error:v?.title==='POME Lab learning record'?'This is a learning record. Ask for the file from the class page.|Ini rekod pembelajaran. Minta fail daripada halaman kelas.':'This is not a result file.|Ini bukan fail keputusan.'};
 const r=v.version===VERSION?repairResult(v):null;return r?{result:r}:{error:'This file is damaged or from another version.|Fail ini rosak atau daripada versi lain.'}
}

/* ---------- the short code: numbers only, no written text ---------- */
// A place in this list is a number inside codes that learners have already sent: only add at the end.
export const PLACE=['clues','days','lab','trust','incident','courier','rescue','leak','tour','recovery','millshift','bunch','trail-ponds','trail-reactor','trail-arcade','treated','shift','adventure','flow','train','biogas','sorter','arena','versus','live','runs','case','conclude','evidence','manager','viva','river','meeting','decision'];
const LETTERS='abxzn',DAY0=Date.UTC(2026,0,1),HEAD='POME1-';
const check=b=>{let c=0xffff;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=c&0x8000?((c<<1)^0x1021)&0xffff:(c<<1)&0xffff}return c};
const to64=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''),from64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const minute=t=>t?Math.max(0,Math.min(0xffffff,Math.round((Date.parse(t)-DAY0)/60000))):0,back=n=>n?new Date(DAY0+n*60000).toISOString():null;
export function encode(r){
 const b=[r.no,FACES.findIndex(f=>f[0]===r.face)|STAGES.indexOf(r.stage)<<3,...[0,2,4,6].map(i=>parseInt(r.id.slice(i,i+2),16))],n=(v,k)=>{for(let i=k-1;i>=0;i--)b.push(v>>>8*i&255)};
 n(r.code?+r.code+1:0,2);n(minute(r.saved),3);const from=minute(r.at.start),till=minute(r.at.reflect||r.at.post);b.push(from&&till?Math.min(255,Math.max(1,till-from)):0);
 for(const l of [r.pre,r.post])n(l?[...l].reduce((a,c)=>a<<3|LETTERS.indexOf(c),0):0x3ffff,3);
 b.push((r.mill.before??7)<<3|(r.mill.after??7),(r.said.idea??7)<<3|(r.said.teach??7));
 for(const p of r.proof){const i=PLACE.indexOf(p.id);if(i>=0)n(i<<15|p.first<<10|p.last<<5|p.of,3)}
 n(check(b),2);return HEAD+to64(b)
}
export function decode(s){
 let b;try{b=[...from64(String(s).trim().replace(HEAD,''))]}catch{return null}
 if(b.length<22||(b.length-22)%3||check(b.slice(0,-2))!==(b.at(-2)<<8|b.at(-1)))return null;
 let i=0;const n=k=>{let v=0;while(k--)v=v*256+b[i++];return v},no=n(1),f=n(1),id=[n(1),n(1),n(1),n(1)].map(x=>x.toString(16).padStart(2,'0')).join(''),code=n(2),saved=n(3),took=n(1);
 const list=()=>{const v=n(3);return v===0x3ffff?null:[15,12,9,6,3,0].map(k=>LETTERS[v>>k&7]??'?').join('')},pre=list(),post=list(),m=n(1),t=n(1),proof=[],or=(v,top)=>v<=top?v:null;
 while(i<b.length-2){const v=n(3);proof.push({id:PLACE[v>>15],first:v>>10&31,last:v>>5&31,of:v&31})}
 const end=back(saved),r=repairResult({id,no,code:code?String(code-1).padStart(4,'0'):'',face:FACES[f&7]?.[0],stage:STAGES[f>>3],saved:end,at:took&&end?{start:new Date(Date.parse(end)-took*60000).toISOString(),reflect:end}:{},pre,post,mill:{before:or(m>>3,3),after:or(m&7,3)},said:{idea:or(t>>3,5),teach:or(t&7,2)},proof});
 return r&&{...r,short:true}
}
// Every code inside a pasted text, so a whole column of a spreadsheet can be pasted at once.
export const findCodes=s=>[...new Set(String(s).match(/POME1-[\w-]{4,460}/g)||[])];

/* ---------- what the result shows ---------- */
export const minutes=r=>{const a=r.at.start,z=r.at.reflect||r.at.post;return a&&z?Math.max(1,Math.round((Date.parse(z)-Date.parse(a))/60000)):null};
/* An objective is reached when both of its tasks are right after the lesson. Missions are practice:
   they are counted, and shown next to it, but they do not decide it. */
export function outcome(r){
 const done=new Map(r.proof.map(p=>[p.id,p])),ok=id=>passed(done.get(id)),half=(l,q)=>l?q.filter(i=>right(l[i])).length:null;
 return {before:score(r.pre),after:score(r.post),gain:r.pre&&r.post?score(r.post)-score(r.pre):null,
  goals:goals.map(g=>{const before=half(r.pre,g.quiz),after=half(r.post,g.quiz),of=g.quiz.length;
   return {id:g.id,goal:g.goal,quiz:g.quiz,of,before,after,reached:after===null?null:after===of,sure:after===of&&g.quiz.every(i=>r.post[i]==='a'),missions:r.proof.filter(p=>passed(p)&&activities.find(a=>a.id===p.id).goal===g.id).length,core:CORE[g.id].map(id=>({id,done:ok(id),tried:done.has(id)}))}}),
  missions:r.proof.filter(passed).length,first:r.proof.reduce((n,p)=>n+p.first,0),of:r.proof.reduce((n,p)=>n+p.of,0),
  fix:r.post?[...r.post].map((c,i)=>c==='z'?i:-1).filter(i=>i>=0):[]}
}
export const goalOf=i=>SKILLS[i].goal;
