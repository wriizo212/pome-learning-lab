import {ASKS,RELAYS,MILLS} from './team-bank.mjs?v=lab124';
import {NEEDS} from './compare-needs.mjs?v=lab107';
import {FACES,MOST,classCode} from './class-card.mjs?v=lab123';
/*
 "Clean the river": one class, two to six teams, one river. The teams answer together with cards in
 the air; the teacher taps what they show. Right answers give clean drops to the river of the whole
 class. Speed gives nothing. How sure a team is counts: sure and right 2 drops, right 1, sure but
 wrong takes 1 away. Everything is worked out from the log, and nothing leaves this device.
*/
export const KEY='pome-team-game',PAST='pome-games',KEEP=20,LENGTHS={short:['ask','ask','relay','ask','mill'],full:['ask','ask','relay','ask','ask','relay','ask','ask','mill']},THINK=[30,60,90];
export const NEED={ask:2,mill:2,relay:1};
const ALL={ask:ASKS,relay:RELAYS,mill:MILLS},GOALS=['harm','systems','choose'];
// A question that a teacher wrote travels inside its round as x; a finished game keeps only what it asked.
export const find=r=>r.x||ALL[r.kind].find(x=>x.id===r.id)||{id:r.id,goal:'harm',ask:r.say||''};
const line=(v,n)=>typeof v==='string'?v.slice(0,n):'',theirs=(x,kind)=>{if(!x||!/^own-[0-9a-f]{8}-\d{1,2}$/.test(x.id))return null;const l=x[kind==='ask'?'answers':'cards'];if(!Array.isArray(l)||l.length<(kind==='ask'?2:3)||l.length>(kind==='ask'?4:6)||!l.every(a=>line(a?.[0],400)))return null;
 const y={id:x.id,goal:GOALS.includes(x.goal)?x.goal:'harm',pic:/^[\w/-]{3,40}$/.test(x.pic)?x.pic:'story-river',ask:line(x.ask,400)},list=l.map(a=>[line(a[0],400),line(a[1],400)]);return kind==='ask'?{...y,answers:list}:{...y,kind:'order',cards:list}};
export function random(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export const mix=(l,rnd)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=rnd()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
export const cardsFor=n=>({4:8,5:5})[n]||6;
const lay=(kind,x,teams,rnd)=>{
 if(kind==='ask')return {kind,id:x.id,order:mix(x.answers.map((_,i)=>i),rnd)};if(kind==='mill')return {kind,id:x.id};
 if(x.kind==='order'){const right=x.cards.map((_,i)=>i);let o=mix(right,rnd);while(o.every((v,i)=>v===i))o=mix(right,rnd);return {kind,id:x.id,order:o}}
 // Every box gets at least one card.
 const n=cardsFor(teams),all=mix(x.cards.map((_,i)=>i),rnd),first=x.bins.map((_,b)=>all.find(i=>x.cards[i][1]===b)),order=mix([...first,...all.filter(i=>!first.includes(i)).slice(0,n-first.length)],rnd);return {kind,id:x.id,order}};
// The rounds of an activity that a teacher made, see activity.mjs.
const chosenPlan=(rounds,teams,rnd)=>rounds.slice(0,12).map(r=>({...lay(r.kind,find(r),teams,rnd),...(r.x?{x:r.x}:{})}));
// Rounds of one game. What the class saw lately comes last.
export function plan(kinds,teams,rnd,seen=[]){
 const age=id=>{const i=seen.lastIndexOf(id);return i<0?-1:i},pickFrom=(list,taken)=>mix(list.filter(x=>!taken.has(x.id)),rnd).sort((a,b)=>age(a.id)-age(b.id))[0];
 const taken=new Set(),turn=mix(GOALS,rnd);let g=0,sorts=0;
 return kinds.map(kind=>{
  let x;if(kind==='ask'){const goal=turn[g++%3];x=pickFrom(ASKS.filter(a=>a.goal===goal),taken)}
  // One relay sorts, the next one makes a chain.
  else if(kind==='relay'){const want=sorts++%2?'order':'sort';x=pickFrom(RELAYS.filter(r=>r.kind===want),taken)}else x=pickFrom(MILLS,taken);
  taken.add(x.id);return lay(kind,x,teams,rnd)})
}
export function fresh({faces,length='short',think=60,cls='',code='',who=[],seed,seen=[],rounds=null},now=new Date().toISOString()){
 seed??=crypto.getRandomValues(new Uint32Array(1))[0];
 return {v:1,at:now,seed,cls:String(cls).trim().slice(0,24),code:classCode(code),think,teams:faces.map((face,i)=>({face,who:who[i]||[]})),plan:rounds?chosenPlan(rounds,faces.length,random(seed)):plan(LENGTHS[length],faces.length,random(seed),seen),i:0,log:[]}
}
/* ---------- playing ---------- */
export const now=G=>G.i<G.plan.length?G.plan[G.i]:null;
export const over=G=>G.i>=G.plan.length;
// got: for each team {a,s}. a: place of the answer in the bank (0 is right), null: no card. s: sure.
export function answer(G,got){const r=now(G);if(!r||r.kind==='relay'||G.log[G.i]||got.length!==G.teams.length)return false;const top=r.kind==='ask'?r.order.length:3;G.log[G.i]={got:got.map(x=>Number.isInteger(x?.a)&&x.a>=0&&x.a<top?{a:x.a,s:!!x.s}:{a:null,s:false})};return true}
// Whose turn it is goes on from one relay to the next, so that all teams get their share.
export const turns=G=>G.log.reduce((n,l)=>n+(l?.moves?.length||0),0);
export const turn=G=>turns(G)%G.teams.length;
export const left=G=>{const r=now(G),done=(G.log[G.i]?.moves||[]).map(m=>m.card);return r.order.filter(i=>!done.includes(i))};
export function move(G,card,to){
 const r=now(G);if(r?.kind!=='relay'||!left(G).includes(card))return null;const x=find(r),team=turn(G),l=G.log[G.i]??={moves:[]};
 if(x.kind==='sort'){if(!(to>=0&&to<x.bins.length))return null;const right=x.cards[card][1]===to;l.moves.push({team,card,right});return {right,at:x.cards[card][1],why:x.cards[card][2],team}}
 // In a chain the next step is always the first that is missing.
 const want=l.moves.length,right=card===want;l.moves.push({team,card:want,right});return {right,at:want,why:x.cards[want][1],team}
}
export const finished=G=>{const r=now(G),l=G.log[G.i];return !!r&&!!l&&(r.kind!=='relay'||l.moves.length===r.order.length)};
export const next=G=>{if(!finished(G))return false;G.i++;return true};
/* ---------- counting ---------- */
export const isRight=(r,x)=>x.a!==null&&x.a===(r.kind==='mill'?find(r).right:0);
export const worth=(r,x)=>x.a===null?0:isRight(r,x)?x.s?2:1:x.s?-1:0;
const raw=(G,i)=>{const r=G.plan[i],l=G.log[i],n=G.teams.map(()=>0);if(!l)return n;if(l.moves)for(const m of l.moves)n[m.team]+=m.right?1:0;else l.got.forEach((x,t)=>{n[t]=worth(r,x)});return n};
// Drops after round i. A team never goes below nothing.
const upTo=(G,i)=>{const n=G.teams.map(()=>0);for(let k=0;k<=i;k++)raw(G,k).forEach((v,t)=>{n[t]=Math.max(0,n[t]+v)});return n};
export const gains=(G,i)=>{const a=upTo(G,i-1);return upTo(G,i).map((v,t)=>v-a[t])};
export const top=G=>G.plan.reduce((n,r)=>n+(r.kind==='relay'?r.order.length:NEED[r.kind]*G.teams.length),0);
export const drops=G=>upTo(G,G.plan.length-1);
export const total=G=>drops(G).reduce((a,b)=>a+b,0);
export const share=G=>total(G)/top(G);
// Why a system does not suit a mill; empty for the one that does.
const CLASH={cost:'It costs more than this mill has|Kosnya melebihi wang kilang ini',land:'It needs more land than this mill has|Ia memerlukan tanah yang lebih luas',staff:'It needs more trained staff than this mill has|Ia memerlukan lebih ramai pekerja terlatih',energy:'Its methane escapes, but this mill wants electricity|Metananya terlepas, sedangkan kilang ini mahukan elektrik',water:'It gives no water to use again|Ia tidak menghasilkan air guna semula'};
export const clash=(m,way)=>NEEDS.filter(n=>n.less?n.level[way]>m[n.id]:m[n.id]&&n.level[way]<3).map(n=>CLASH[n.id]);
// What most teams chose; a tie is for the class to settle.
export function chosen(G,i=G.i){const l=G.log[i]?.got;if(!l)return null;const n=[0,0,0];for(const x of l)if(x.a!==null)n[x.a]++;const m=Math.max(...n);return m?{ways:n.map((v,w)=>v===m?w:-1).filter(w=>w>=0),n}:null}
export const ENDS=[[.75,'The river is clear again|Sungai jernih semula'],[.5,'The fish are coming back|Ikan mula kembali'],[.25,'The river has started to recover|Sungai mula pulih'],[0,'The river still needs your help|Sungai masih memerlukan bantuan anda']];
export const ending=v=>ENDS.find(e=>v>=e[0])[1];
const TITLES=[['sure','Sure and right|Yakin dan tepat'],['relay','Relay without a mistake|Giliran tanpa silap'],['harm','Guardians of the river|Penjaga sungai'],['systems','Masters of the systems|Pakar sistem'],['choose','Judges of the evidence|Hakim bukti'],['rise','Stronger at the end|Semakin kuat di akhir']];
export function summary(G){
 const d=drops(G),T=G.teams.length,half=G.plan.length/2,stat=G.teams.map(()=>({right:0,of:0,sure:0,sureWrong:0,relay:0,relayOf:0,goal:{harm:0,systems:0,choose:0},first:0,last:0}));
 const rounds=G.plan.map((r,i)=>{const l=G.log[i],x=find(r),g=gains(G,i);let right=0,of=0;if(l?.moves)for(const m of l.moves){of++;const s=stat[m.team];s.relayOf++;if(m.right){right++;s.relay++;s.goal[x.goal]++}}else if(l)l.got.forEach((a,t)=>{of++;const ok=isRight(r,a),s=stat[t];s.of++;if(ok){right++;s.right++;s.goal[x.goal]++;if(a.s)s.sure++}else if(a.s)s.sureWrong++});g.forEach((v,t)=>{stat[t][i<half?'first':'last']+=v});return {i,kind:r.kind,id:r.id,goal:x.goal,name:x.name||x.ask,right,of,sureWrong:l?.got?.filter(a=>a.s&&!isRight(r,a)).length||0}});
 // Each team gets one true title. The strongest team for a title takes it.
 const score={sure:s=>s.sureWrong?0:s.sure,relay:s=>s.relayOf&&s.relay===s.relayOf?s.relay:0,harm:s=>s.goal.harm,systems:s=>s.goal.systems,choose:s=>s.goal.choose,rise:s=>s.last-s.first},titles=Array(T).fill(null);
 for(const [k,name] of TITLES){const best=stat.map((s,t)=>[score[k](s),t]).filter(([v,t])=>v>0&&!titles[t]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])[0];if(best)titles[best[1]]=name}
 return {drops:d,total:total(G),top:top(G),share:share(G),ending:ending(share(G)),titles:titles.map(t=>t||'Together to the end|Bersama hingga akhir'),stat,rounds,again:rounds.filter(r=>r.of&&r.right/r.of<.6).sort((a,b)=>a.right/a.of-b.right/b.of||b.sureWrong-a.sureWrong).slice(0,3)}
}
/* ---------- keeping ---------- */
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
export function repair(v){try{
 if(v?.v!==1||!Number.isFinite(Date.parse(v.at))||!Array.isArray(v.teams)||!whole(v.teams.length,2,6)||!Array.isArray(v.plan)||!whole(v.plan.length,1,12)||!whole(v.i,0,v.plan.length))return null;const T=v.teams.length;
 const teams=v.teams.map(t=>({face:FACES.some(f=>f[0]===t.face)?t.face:FACES[0][0],who:Array.isArray(t.who)?t.who.filter(n=>whole(n,1,MOST)):[]}));if(new Set(teams.map(t=>t.face)).size!==T)return null;
 const plan=v.plan.map(r=>{const own=r.x?theirs(r.x,r.kind):null,x=own?.id===r.id?own:ALL[r.kind]?.find(y=>y.id===r.id);if(!x)throw 0;if(r.kind==='mill')return {kind:'mill',id:r.id};const n=(x.answers||x.cards).length;if(!Array.isArray(r.order)||!r.order.every(i=>whole(i,0,n-1))||new Set(r.order).size!==r.order.length||r.order.length<Math.min(3,n))throw 0;return {kind:r.kind,id:r.id,order:r.order.slice(),...(own?{x:own}:{})}});
 const G={v:1,at:v.at,seed:v.seed>>>0,cls:String(v.cls??'').slice(0,24),code:classCode(v.code),think:THINK.includes(v.think)?v.think:60,teams,plan,i:v.i,log:[]};
 for(let i=0;i<=Math.min(v.i,plan.length-1);i++){const l=v.log?.[i],r=plan[i];if(!l){if(i<v.i)return null;continue}
  if(r.kind==='relay'){if(!Array.isArray(l.moves)||l.moves.length>r.order.length)return null;G.log[i]={moves:l.moves.map(m=>{if(!whole(m.team,0,T-1)||!r.order.includes(m.card))throw 0;return {team:m.team,card:m.card,right:!!m.right}})};if(i<v.i&&l.moves.length!==r.order.length)return null}
  else{if(!Array.isArray(l.got)||l.got.length!==T)return null;G.log[i]={got:l.got.map(x=>whole(x?.a,0,3)?{a:x.a,s:!!x.s}:{a:null,s:false})}}}
 return G}catch{return null}}
export const read=store=>{try{return repair(JSON.parse(store.getItem(KEY)))}catch{return null}};
export const write=(store,G)=>{try{G?store.setItem(KEY,JSON.stringify(G)):store.removeItem(KEY);return true}catch{return false}};
// Finished games of this device, newest last: only counts, for the teacher's page and to ask something new next time.
export function past(store){try{const l=JSON.parse(store.getItem(PAST));return Array.isArray(l)?l.filter(g=>Number.isFinite(Date.parse(g?.at))&&whole(g.teams,2,6)&&Array.isArray(g.rounds)&&g.rounds.every(r=>(ALL[r?.kind]?.some(x=>x.id===r.id)||/^own-/.test(r?.id)&&!!line(r.say,200))&&whole(r.right,0,20)&&whole(r.of,0,20))&&whole(g.total,0,999)&&whole(g.top,1,999)).slice(-KEEP):[]}catch{return []}}
export const record=G=>{const s=summary(G);return {at:G.at,cls:G.cls,code:G.code,teams:G.teams.length,total:s.total,top:s.top,rounds:s.rounds.map(({kind,id,name,right,of,sureWrong})=>({kind,id,right,of,sureWrong,...(/^own-/.test(id)?{say:name.split('|')[0].slice(0,200)}:{})}))}};
export function keep(store,G){try{store.setItem(PAST,JSON.stringify([...past(store).filter(g=>g.at!==G.at),record(G)].slice(-KEEP)));return true}catch{return false}}
export const seen=store=>past(store).slice(-4).flatMap(g=>g.rounds.map(r=>r.id));
/* ---------- teams from a class ---------- */
// Learners are dealt by their marks, back and forth, so every team is mixed. people: [{no,mark}].
export function deal(people,n,rnd){const l=mix(people,rnd).sort((a,b)=>(b.mark??-1)-(a.mark??-1)),t=Array.from({length:n},()=>[]);l.forEach((p,i)=>{const row=i/n|0,k=i%n;t[row%2?n-1-k:k].push(p.no)});return t.map(x=>x.sort((a,b)=>a-b))}
