/*
 An activity that a teacher puts together: questions, cards and missions of the site and questions
 of the teacher. All of it travels inside the link, after the #, so no server ever sees it.
 A learner is a number. The result comes back as a short code. Text of the site is
 'English|Bahasa Melayu'; text that a teacher typed is the same in both languages.
*/
import {ASKS,RELAYS,MILLS} from './team-bank.mjs?v=lab124';
import {random,mix,clash} from './team-game.mjs?v=lab127';
import {WAYS} from './think-state.mjs?v=lab116';
import {activities,read as proof} from './proof.mjs?v=lab104';
import {passed} from './goal-model.mjs?v=lab107';
import {FACES,MOST,classCode} from './class-card.mjs?v=lab123';
export const KEY='pome-activities',RUNS='pome-runs',ON='pome-play-on',PARTS=12,KEEP=40;
export const GOALS=['harm','systems','choose'],TIMES=[0,10,15,20,30,40];
export const LEVELS=[
 ['Easy|Mudah','Three answers at most, and a second try|Paling banyak tiga jawapan, dan boleh cuba sekali lagi'],
 ['Medium|Sederhana','All the answers, and a second try|Semua jawapan, dan boleh cuba sekali lagi'],
 ['Hard|Mencabar','All the answers and more cards, one try|Semua jawapan dan lebih banyak kad, satu cubaan']];
// Pictures from the site's own 3D models that a teacher can put beside a question.
export const PHOTOS=[
 ['process/my-river/2','Clean river|Sungai bersih'],['process/think/waste','POME enters the river|POME masuk ke sungai'],['process/think/gasp','Fish at the surface|Ikan di permukaan'],['process/think/eat','Bacteria and waste|Bakteria dan sisa'],['process/think/low','Little oxygen|Kurang oksigen'],
 ['story-farm','Lorry with palm fruit|Lori buah sawit'],['mill-first','Palm oil mill|Kilang sawit'],['process/think/ponds','Three ponds|Tiga kolam'],['process/think/trap','Oil trap|Perangkap minyak'],['process/think/deep','Deep pond|Kolam dalam'],['process/think/air','Pond with air|Kolam berudara'],['process/think/test','Outlet to the river|Saluran keluar'],
 ['process/think/plant','Treatment plant|Loji rawatan'],['process/think/inlet','Inlet of the plant|Saluran masuk loji'],['process/think/tank','Closed tank|Tangki tertutup'],['process/think/aerate','Tank with air|Tangki berudara'],['process/think/sample','Clear water tank|Tangki air jernih'],['process/games/biogas','Biogas gauges|Tolok biogas'],['compare-full','Integrated recovery|Pemulihan bersepadu'],['meet-engineer','Engineer|Jurutera']];
// Sharper pictures for the questions that borrow a small one.
const SHARP={'act/river':'story-river','act/versus':'compare-uasb','act/lab':'compare-ponds'};
export const photo=p=>{p=SHARP[p]||p;return './'+(p.includes('/')&&!p.startsWith('process/')?'process/':'')+p+'.webp'};
// Missions that keep one result for each time they are done.
export const missions=activities.filter(a=>!a.tasks&&!a.read);
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,time=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
export const plain=(v,n)=>typeof v==='string'?v.replace(/\|/g,'/').replace(/\s+/g,' ').trim().slice(0,n):'';
export const newId=()=>[...crypto.getRandomValues(new Uint8Array(4))].map(b=>b.toString(16).padStart(2,'0')).join('');
const BANK={ask:ASKS,cards:RELAYS,mill:MILLS,mission:missions},LET={ask:'a',cards:'c',mill:'m',mission:'g'};
export const LONG={title:50,note:160,ask:180,answer:90,why:140,step:80};

/* ---------- one part ---------- */
// own: a question with 2 to 4 answers, the right one first. steps: 3 to 6 steps in the right order.
export function part(v){
 if(BANK[v?.k])return BANK[v.k].some(x=>x.id===v.id)?{k:v.k,id:v.id}:null;
 if(v?.k!=='own'&&v?.k!=='steps')return null;
 const own=v.k==='own',ask=plain(v.ask,LONG.ask),list=(Array.isArray(v.list)?v.list:[]).map(x=>[plain(x?.[0],own?LONG.answer:LONG.step),plain(x?.[1],LONG.why)]).filter(x=>x[0]).slice(0,own?4:6);
 if(!ask||list.length<(own?2:3)||new Set(list.map(x=>x[0].toLowerCase())).size!==list.length)return null;
 return {k:v.k,goal:GOALS.includes(v.goal)?v.goal:'harm',pic:PHOTOS.some(p=>p[0]===v.pic)?v.pic:PHOTOS[0][0],ask,list}
}
const twin=t=>t+'|'+t,seen=new WeakMap();
// The same shape for every kind: what the learner's page, the teacher's page and the game show.
export function look(p){
 if(seen.has(p))return seen.get(p);let x;
 if(p.k==='own')x={kind:'ask',own:true,goal:p.goal,pic:p.pic,ask:twin(p.ask),answers:p.list.map(([t,w],i)=>({i,text:twin(t),why:w?twin(w):''})),right:0};
 else if(p.k==='steps')x={kind:'order',own:true,goal:p.goal,pic:p.pic,ask:twin(p.ask),cards:p.list.map(([t,w])=>[twin(t),w?twin(w):''])};
 else{const b=BANK[p.k].find(b=>b.id===p.id);
  if(p.k==='ask')x={kind:'ask',goal:b.goal,pic:b.pic,ask:b.ask,answers:b.answers.map(([text,why],i)=>({i,text,why})),right:0};
  else if(p.k==='cards')x={kind:b.kind,goal:b.goal,pic:b.pic,ask:b.ask,bins:b.bins,cards:b.cards};
  else if(p.k==='mill')x={kind:'mill',goal:b.goal,pic:'compare-full',ask:b.name.split('|').map((n,i)=>n+(i?': sistem manakah paling sesuai?':': which system suits it best?')).join('|'),name:b.name,facts:b.facts,answers:WAYS.map((w,i)=>({i,text:w.name,pic:w.pic.replace('.webp',''),why:i===b.right?'It fits the land, money, staff and needs of this mill.|Sesuai dengan tanah, wang, pekerja dan keperluan kilang ini.':clash(b.mill,i)[0]||''})),right:b.right};
  else x={kind:'mission',goal:b.goal,ask:b.name,id:b.id,check:b.check?.q||b.ask}}
 seen.set(p,x);return x
}
// Minutes that a part may take. An estimate, not a measurement.
export const minutesOf=p=>({ask:1,own:1,cards:2,steps:2,mill:2,mission:5})[p.k];
export const estimate=a=>a.parts.reduce((n,p)=>n+minutesOf(p),0);
export const KINDS={ask:'Question|Soalan',sort:'Sort cards|Asingkan kad',order:'Put in order|Susun turutan',mill:'Mill decision|Keputusan kilang',mission:'3D mission|Misi 3D'};
export const cover=a=>{const x=a.parts.map(look).find(x=>x.kind!=='mission');return x?photo(x.pic):null};

/* ---------- one activity ---------- */
export const fresh=()=>({id:newId(),title:'',note:'',level:1,minutes:0,parts:[]});
export function repair(v){
 if(!v||!/^[0-9a-f]{8}$/.test(v.id))return null;const used=new Set();
 return {id:v.id,title:plain(v.title,LONG.title),note:plain(v.note,LONG.note),level:whole(v.level,0,2)?v.level:1,minutes:TIMES.includes(v.minutes)?v.minutes:0,
  parts:(Array.isArray(v.parts)?v.parts:[]).map(part).filter(p=>{if(!p)return false;const k=p.id?p.k+p.id:JSON.stringify(p);return !used.has(k)&&used.add(k)}).slice(0,PARTS)}
}
export const has=(a,p)=>a.parts.some(q=>q.k===p.k&&q.id===p.id&&!!p.id);
const crc=b=>{let c=0xffff;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=c&0x8000?((c<<1)^0x1021)&0xffff:(c<<1)&0xffff}return c};
const flat=a=>[1,a.id,a.title,a.note,a.level,a.minutes,...a.parts.map(p=>p.id?LET[p.k]+p.id:[p.k==='own'?0:1,GOALS.indexOf(p.goal),PHOTOS.findIndex(x=>x[0]===p.pic),p.ask,...p.list.map(([t,w])=>w?[t,w]:[t])])];
function unflat(l){
 if(!Array.isArray(l)||l[0]!==1)return null;const kinds=Object.fromEntries(Object.entries(LET).map(([k,c])=>[c,k]));
 return repair({id:l[1],title:l[2],note:l[3],level:l[4],minutes:l[5],parts:l.slice(6,6+PARTS).map(p=>typeof p==='string'?{k:kinds[p[0]],id:p.slice(1)}:Array.isArray(p)?{k:p[0]?'steps':'own',goal:GOALS[p[1]],pic:PHOTOS[p[2]]?.[0],ask:p[3],list:p.slice(4)}:null)})
}
// Two activities with the same questions have the same number, so a result finds its own questions.
export const sum=a=>crc(new TextEncoder().encode(JSON.stringify(flat(a))));
const to64=b=>{let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')},from64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
async function squeeze(b,C,most=2e5){const s=new Blob([b]).stream().pipeThrough(new C('deflate-raw')),r=s.getReader(),out=[];let n=0;for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>most){r.cancel();throw Error('too long')}out.push(value)}const all=new Uint8Array(n);let i=0;for(const x of out){all.set(x,i);i+=x.length}return all}
export async function pack(a){const raw=new TextEncoder().encode(JSON.stringify(flat(a)));if(globalThis.CompressionStream)try{const z=await squeeze(raw,CompressionStream);if(z.length<raw.length)return '2'+to64(z)}catch{}return '1'+to64(raw)}
export async function unpack(s){
 s=String(s||'').trim();if(!/^[12][\w-]{8,12000}$/.test(s))return {error:'This link is not complete. Copy all of it.|Pautan ini tidak lengkap. Salin semuanya.'};
 if(s[0]==='2'&&!globalThis.DecompressionStream)return {error:'This browser is too old for this activity. Update it, or use another device.|Pelayar ini terlalu lama untuk aktiviti ini. Kemas kini pelayar, atau guna peranti lain.'};
 try{let b=from64(s.slice(1));if(s[0]==='2')b=await squeeze(b,DecompressionStream);const a=unflat(JSON.parse(new TextDecoder().decode(b)));if(a?.parts.length)return {act:a}}catch{}
 return {error:'This link is damaged. Ask your teacher for it again.|Pautan ini rosak. Minta sekali lagi daripada guru anda.'}
}
// #a=…&k=1234&n=2 Amanah
export async function linkOf(a,base,room){const h=new URLSearchParams({a:await pack(a)});if(room?.code){h.set('k',room.code);if(room.name)h.set('n',room.name)}return base+'#'+h}
export function fromLink(text){const t=String(text||'').trim(),h=new URLSearchParams(t.includes('#')?t.slice(t.indexOf('#')+1):t);return {a:h.get('a')||(/^[12][\w-]+$/.test(t)?t:''),code:classCode(h.get('k')),cls:plain(h.get('n'),24)}}

/* ---------- one learner working ---------- */
export const begin=(act,{no,face,cls='',code='',tries=1},now=new Date().toISOString(),seed=crypto.getRandomValues(new Uint32Array(1))[0])=>({v:1,act,no,face,cls:plain(cls,24),code:classCode(code),tries,seed,at:{start:now},i:0,got:act.parts.map(()=>null),open:null});
export const keyOf=r=>r.act.id+':'+r.no+':'+r.face;
// The same places every time the page is opened again.
export function dealt(run,i){
 const x=look(run.act.parts[i]),rnd=random(run.seed+i*7919),L=run.act.level;
 if(x.kind==='mill')return [0,1,2];if(x.kind==='mission')return [];
 if(x.kind==='ask'){const wrong=mix(x.answers.map(a=>a.i).filter(a=>a!==x.right),rnd).slice(0,L===0?2:9);return mix([x.right,...wrong],rnd)}
 const all=mix(x.cards.map((_,k)=>k),rnd);
 if(x.kind==='sort'){const n=Math.min(all.length,[4,6,8][L]),first=x.bins.map((_,b)=>all.find(k=>x.cards[k][1]===b));return mix([...first,...all.filter(k=>!first.includes(k)).slice(0,n-first.length)],rnd)}
 // On the easy level the first step is there already.
 const list=L===0?all.filter(k=>k):all;while(list.length>1&&list.every((k,n)=>!n||list[n-1]<k))list.push(list.shift());return list
}
export const again=run=>run.act.level<2;
export const complete=(run,i)=>{const g=run.got[i],x=look(run.act.parts[i]);return !g?false:x.kind==='mission'?true:'ok' in g?g.ok.length===dealt(run,i).length:g.end===true};
export const over=run=>!!run.at.end||run.i>=run.act.parts.length;
export const left=(run,now=Date.now())=>run.act.minutes?Math.max(0,Math.ceil((Date.parse(run.at.start)+run.act.minutes*60000-now)/1000)):null;
// First answer: a place in the list or null for "I do not know yet". The first answer is the one that counts.
export function answer(run,i,a,sure=false){
 const x=look(run.act.parts[i]);if(run.got[i]||!['ask','mill'].includes(x.kind)||a!==null&&!dealt(run,i).includes(a))return false;
 run.got[i]={a,s:a!==null&&!!sure,end:a===null||a===x.right||!again(run)};return true}
export function second(run,i,a){const g=run.got[i];if(!g||g.end!==false||a===g.a||!dealt(run,i).includes(a))return false;g.b=a;g.end=true;return true}
// A card into a box, or the next step. Returns whether it was right and what is right.
export function put(run,i,card,to){
 const x=look(run.act.parts[i]),list=dealt(run,i),g=run.got[i]??={ok:[],done:[]};if(!x.cards||!list.includes(card)||g.done.includes(card))return null;
 if(x.kind==='sort'){if(!x.bins[to])return null;const right=x.cards[card][1]===to;g.ok.push(right);g.done.push(card);return {right,card,at:x.cards[card][1],why:x.cards[card][2]}}
 const want=Math.min(...list.filter(k=>!g.done.includes(k))),right=want===card;g.ok.push(right);g.done.push(want);return {right,card:want,at:want,why:x.cards[want][1]}
}
/* A mission counts when it was done after it was opened from here. */
export const runsOf=(store,id)=>proof(store)[id]?.runs||0;
export function setOut(run,i,store){const id=look(run.act.parts[i]).id;if(run.open?.i!==i)run.open={i,runs:runsOf(store,id)};return id}
export function back(run,store){const o=run.open,p=o&&run.act.parts[o.i];if(!p||p.k!=='mission')return null;const r=proof(store)[p.id];if(!r||r.runs<=o.runs)return null;run.got[o.i]={last:r.last,of:r.of};return run.got[o.i]}
export const skip=(run,i)=>{if(look(run.act.parts[i]).kind==='mission'&&!run.got[i])run.got[i]={last:0,of:0}};
export const close=(run,now=new Date().toISOString())=>{run.at.end??=now;run.i=run.act.parts.length};

/* ---------- counting ---------- */
// a right and sure, b right but guessing, x not right, z sure but not right, n "I do not know yet", null not reached
export const letter=(x,g)=>!g||!('a' in g)?null:g.a===null?'n':g.a===x.right?g.s?'a':'b':g.s?'z':'x';
export function marks(act,got){
 let right=0,of=0,reached=0,done=0,missionsOf=0;
 const parts=act.parts.map((p,i)=>{const x=look(p),g=got[i];if(g)reached++;
  if(x.kind==='mission'){missionsOf++;const ok=!!g&&passed(g);if(ok)done++;return {kind:x.kind,x,g,ok}}
  if(x.cards){const n=g?g.ok.filter(Boolean).length:0,all=g?g.ok.length:0;right+=n;of+=all||(x.kind==='sort'?Math.min(x.cards.length,[4,6,8][act.level]):x.cards.length-(act.level===0?1:0));return {kind:x.kind,x,g,right:n,of:all,ok:all>0&&n===all}}
  const l=letter(x,g);of++;if(l==='a'||l==='b')right++;return {kind:x.kind,x,g,letter:l,ok:l==='a'||l==='b'}});
 return {right,of,reached,all:act.parts.length,missions:done,missionsOf,parts}
}

/* ---------- the result as a code: numbers only ---------- */
const HEAD='POMEA-',DAY0=Date.UTC(2026,0,1),none=0xffff;
export function encode(run){
 const b=[],n=(v,k)=>{for(let i=k-1;i>=0;i--)b.push(v>>>8*i&255)};
 for(const i of [0,2,4,6])b.push(parseInt(run.act.id.slice(i,i+2),16));n(sum(run.act),2);b.push(run.no,Math.max(0,FACES.findIndex(f=>f[0]===run.face))|Math.min(31,run.tries)<<3);n(run.code?+run.code+1:0,2);
 const end=Date.parse(run.at.end||new Date().toISOString());n(Math.max(0,Math.min(0xffffff,Math.round((end-DAY0)/60000))),3);b.push(Math.max(1,Math.min(255,Math.round((end-Date.parse(run.at.start))/60000))));
 run.got.forEach((g,i)=>{const x=look(run.act.parts[i]);n(!g?none:x.kind==='mission'?g.last<<5|g.of:'ok' in g?g.ok.length<<8|g.ok.reduce((m,o,k)=>m|(o?1<<k:0),0):(g.a===null?7:g.a)<<4|('b' in g?g.b:7)<<1|(g.s?1:0),2)});
 n(crc(b),2);return HEAD+to64(b)
}
export function decode(s){
 let b;try{b=[...from64(String(s).trim().replace(HEAD,''))]}catch{return null}
 if(b.length<18||b.length%2||b.length>16+2*PARTS||crc(b.slice(0,-2))!==(b.at(-2)<<8|b.at(-1)))return null;
 let i=0;const n=k=>{let v=0;while(k--)v=v*256+b[i++];return v},id=[n(1),n(1),n(1),n(1)].map(x=>x.toString(16).padStart(2,'0')).join(''),mark=n(2),no=n(1),f=n(1),code=n(2),at=n(3),took=n(1),raw=[];while(i<b.length-2)raw.push(n(2));
 return whole(no,1,MOST)?{id,sum:mark,no,face:FACES[f&7][0],tries:f>>3||1,code:code?String(code-1).padStart(4,'0'):'',at:new Date(DAY0+at*60000).toISOString(),took,raw}:null
}
export const findCodes=t=>[...new Set(String(t).match(/POMEA-[\w-]{20,64}/g)||[])];
// The numbers of a code, read with the questions they belong to.
export function gotOf(act,raw){
 if(!Array.isArray(raw)||raw.length!==act.parts.length)return null;
 return act.parts.map((p,i)=>{const v=raw[i],x=look(p);if(!whole(v,0,none)||v===none)return null;
  if(x.kind==='mission'){const of=v&31,last=v>>5;return last<=of?{last,of}:null}
  if(x.cards){const n=v>>8;return n&&n<=x.cards.length?{ok:Array.from({length:n},(_,k)=>!!(v>>k&1))}:null}
  const a=v>>4,s=v>>1&7;return a===7?{a:null,s:false,end:true}:x.answers[a]?{a,s:!!(v&1),end:true,...(x.answers[s]?{b:s}:{})}:null})
}

/* ---------- the teacher's list ---------- */
const result=v=>v&&whole(v.no,1,MOST)&&Array.isArray(v.raw)&&v.raw.every(x=>whole(x,0,none))&&time(v.at)?{no:v.no,face:FACES.some(f=>f[0]===v.face)?v.face:'fish',code:classCode(v.code),tries:whole(v.tries,1,31)?v.tries:1,at:time(v.at),took:whole(v.took,1,255)?v.took:1,raw:v.raw.slice(0,PARTS)}:null;
export function readAll(local){
 let v=null;try{v=JSON.parse(local.getItem(KEY))}catch{}const ids=new Set();
 return (Array.isArray(v?.list)?v.list:[]).map(e=>{const act=repair(e?.act);if(!act||ids.has(act.id))return null;ids.add(act.id);return {act,made:time(e.made)||new Date().toISOString(),results:(Array.isArray(e.results)?e.results:[]).map(result).filter(r=>r&&r.raw.length===act.parts.length)}}).filter(Boolean).slice(0,KEEP)
}
export const writeAll=(local,list)=>{try{local.setItem(KEY,JSON.stringify({v:1,list}));return true}catch{return false}};
/* What happens to a result that comes in. Two learners with the same number but another animal both
   stay, so no work is lost. */
export function take(list,r){
 const e=r&&list.find(e=>e.act.id===r.id);if(!e)return 'unknown';if(sum(e.act)!==r.sum||r.raw.length!==e.act.parts.length)return 'old';
 const i=e.results.findIndex(o=>o.no===r.no&&o.face===r.face&&o.code===r.code),n=result(r);if(i<0){e.results.push(n);return 'new'}
 const o=e.results[i];if(o.at===n.at&&JSON.stringify(o.raw)===JSON.stringify(n.raw)||Date.parse(o.at)>Date.parse(n.at))return 'same';e.results[i]=n;return 'newer'
}
export const readRuns=local=>{try{const v=JSON.parse(local.getItem(RUNS));return (Array.isArray(v?.runs)?v.runs:[]).map(mend).filter(Boolean)}catch{return []}};
function mend(v){
 const act=repair(v?.act);if(v?.v!==1||!act?.parts.length||!whole(v.no,1,MOST)||!time(v.at?.start)||!Array.isArray(v.got)||v.got.length!==act.parts.length||!whole(v.i,0,act.parts.length))return null;
 const run={...begin(act,{no:v.no,face:FACES.some(f=>f[0]===v.face)?v.face:'fish',cls:v.cls,code:v.code,tries:whole(v.tries,1,31)?v.tries:1},time(v.at.start),v.seed>>>0),i:v.i};if(time(v.at.end))run.at.end=time(v.at.end);
 run.open=whole(v.open?.i,0,act.parts.length-1)&&whole(v.open.runs,0,1e6)?{i:v.open.i,runs:v.open.runs}:null;
 run.got=v.got.map((g,i)=>{const x=look(act.parts[i]);if(!g||typeof g!=='object')return null;if(x.kind==='mission')return whole(g.of,0,31)&&whole(g.last,0,g.of)?{last:g.last,of:g.of}:null;
  const list=dealt(run,i);if(x.cards)return Array.isArray(g.ok)&&Array.isArray(g.done)&&g.ok.length===g.done.length&&new Set(g.done).size===g.done.length&&g.done.every(k=>list.includes(k))?{ok:g.ok.map(Boolean),done:g.done.slice()}:null;
  return g.a===null||list.includes(g.a)?{a:g.a,s:!!g.s,end:g.end===true,...(list.includes(g.b)?{b:g.b}:{})}:null});return run
}
export function writeRun(local,run){const rest=readRuns(local).filter(r=>keyOf(r)!==keyOf(run));try{local.setItem(RUNS,JSON.stringify({v:1,runs:[...rest,run].slice(-KEEP)}));return true}catch{return false}}
export const dropRuns=(local,id,code=null)=>{try{local.setItem(RUNS,JSON.stringify({v:1,runs:readRuns(local).filter(r=>r.act.id!==id||code!==null&&r.code!==code)}))}catch{}};

/* ---------- what a class shows ---------- */
export function classOf(entry,code=null){
 const {act}=entry,rows=entry.results.filter(r=>code===null||r.code===code).map(r=>{const got=gotOf(act,r.raw);return got&&{...r,got,m:marks(act,got)}}).filter(Boolean).sort((a,b)=>a.no-b.no||a.at.localeCompare(b.at));
 const parts=act.parts.map((p,i)=>{const x=look(p),seen=rows.filter(r=>r.got[i]);if(x.kind==='mission')return {i,x,of:seen.length,right:rows.filter(r=>r.m.parts[i].ok).length};
  if(x.cards){const all=seen.reduce((n,r)=>n+r.m.parts[i].of,0);return {i,x,of:seen.length,right:seen.reduce((n,r)=>n+r.m.parts[i].right,0),cards:all,share:all?seen.reduce((n,r)=>n+r.m.parts[i].right,0)/all:null}}
  const n={a:0,b:0,n:0,x:0,z:0},wrong=new Map();for(const r of seen){const l=r.m.parts[i].letter;n[l]++;if(l==='x'||l==='z'){const w=wrong.get(r.got[i].a)||{a:x.answers[r.got[i].a],n:0,sure:0};w.n++;if(l==='z')w.sure++;wrong.set(r.got[i].a,w)}}
  return {i,x,of:seen.length,right:n.a+n.b,n,share:seen.length?(n.a+n.b)/seen.length:null,wrong:[...wrong.values()].sort((a,b)=>b.n-a.n)}});
 const full=rows.length?rows.reduce((n,r)=>n+(r.m.of?r.m.right/r.m.of:0),0)/rows.length:null;
 return {rows,parts,average:full,hard:parts.filter(p=>p.share!=null&&p.share<.6).sort((a,b)=>a.share-b.share)}
}
export function csv(entry,code,pick,nameOf=()=>''){
 const c=classOf(entry,code),q=v=>{const s=String(v??'');return '"'+(/^[=+\-@\t]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'},cell=(m,x)=>!m.g?'':x.kind==='mission'?m.ok?1:0:x.cards?`${m.right} / ${m.of}`:m.ok?1:0,names=c.rows.some(r=>nameOf(r));
 const head=[pick('Learner|Murid'),...(names?[pick('Name|Nama')]:[]),pick('Class code|Kod kelas'),pick('Right|Betul'),pick('Of|Daripada'),pick('Minutes|Minit'),...c.parts.map((p,i)=>`${i+1}. ${pick(p.x.ask)}`)];
 return '\ufeff'+[head,...c.rows.map(r=>['M'+String(r.no).padStart(2,'0'),...(names?[nameOf(r)]:[]),r.code,r.m.right,r.m.of,r.took,...r.m.parts.map((m,i)=>cell(m,c.parts[i].x))])].map(l=>l.map(q).join(',')).join('\r\n')
}

/* ---------- the class game with these questions ---------- */
export const rounds=act=>act.parts.map((p,i)=>{const x=look(p);if(x.kind==='mission')return null;if(p.id)return {kind:p.k==='ask'?'ask':p.k==='mill'?'mill':'relay',id:p.id};
 const id='own-'+act.id+'-'+i;return p.k==='own'?{kind:'ask',id,x:{id,goal:x.goal,pic:p.pic.replace(/^process\//,''),ask:x.ask,answers:x.answers.map(a=>[a.text,a.why])}}:{kind:'relay',id,x:{id,kind:'order',goal:x.goal,pic:p.pic.replace(/^process\//,''),ask:x.ask,cards:x.cards}}}).filter(Boolean);

/* ---------- ready to use ---------- */
export const READY=[
 {title:'Why do the fish die?|Mengapa ikan mati?',level:1,minutes:20,parts:['a:air','a:eat','c:oxygen','a:two','g:days','a:back']},
 {title:'Inside the closed tank|Dalam tangki tertutup',level:1,minutes:20,parts:['a:home','a:shut','c:power','a:blow','a:smell','g:tour']},
 {title:'A system for the mill|Sistem untuk kilang',level:1,minutes:20,parts:['a:trade','c:facts','a:fair','m:dry','a:same','g:versus']}];
export const fromReady=(r,pick)=>{const kinds=Object.fromEntries(Object.entries(LET).map(([k,c])=>[c,k]));return repair({...fresh(),title:pick(r.title),level:r.level,minutes:r.minutes,parts:r.parts.map(p=>({k:kinds[p[0]],id:p.slice(2)}))})};
