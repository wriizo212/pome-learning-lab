import assert from 'node:assert';
import * as G from './team-game.mjs';
import {ASKS,RELAYS,MILLS} from './team-bank.mjs';
import {SETS,fits} from './think-state.mjs';
const two=t=>typeof t==='string'&&t.split('|').length===2&&t.split('|').every(x=>x.trim());
// the bank
for(const l of [ASKS,RELAYS,MILLS])assert.equal(new Set(l.map(x=>x.id)).size,l.length);
for(const a of ASKS){assert(two(a.ask),a.id);assert.equal(a.answers.length,4);for(const [t,w] of a.answers)assert(two(t)&&two(w),a.id+' '+t)}
for(const g of ['harm','systems','choose'])assert.equal(ASKS.filter(a=>a.goal===g).length,6);
for(const r of RELAYS){assert(two(r.ask));for(const c of r.cards)assert(c.filter(x=>typeof x==='string').every(two),r.id);if(r.kind==='sort')assert(r.bins.every((b,i)=>two(b)&&r.cards.filter(c=>c[1]===i).length>=2))}
for(const m of MILLS){assert.equal(fits(m.mill).length,1,m.id+' '+fits(m.mill));assert(m.facts.every(f=>two(f[0])&&two(f[1])));for(const s of ['a','b'])assert.notDeepEqual(SETS[s][4].mill,m.mill)}
for(const m of MILLS)for(const w of [0,1,2])assert.equal(G.clash(m.mill,w).length===0,w===m.right,m.id+w);
assert.deepEqual(new Set(MILLS.map(m=>m.right)),new Set([0,1,2]));
const asked=[...SETS.a,...SETS.b].map(t=>t.ask);assert(!ASKS.some(a=>asked.includes(a.ask)));
// whole games, every size
const mem=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v},removeItem:k=>{delete m[k]}}};
for(let n=2;n<=6;n++)for(const length of ['short','full'])for(let s=1;s<40;s++){
 const g=G.fresh({faces:['fish','frog','turtle','bird','crab','snail'].slice(0,n),length,seed:s*977}),rnd=G.random(s);const store=mem();
 while(!G.over(g)){const r=G.now(g);if(r.kind==='relay'){const x=G.find(r);if(x.kind==='sort')assert(x.bins.every((_,b)=>r.order.some(i=>x.cards[i][1]===b)));while(!G.finished(g)){const l=G.left(g),c=l[rnd()*l.length|0],t=G.turn(g),m=G.move(g,c,rnd()*2|0);assert.equal(m.team,t);assert(two(m.why))}assert.equal(G.move(g,0,0),null)}
  else{assert(!G.next(g));assert(G.answer(g,g.teams.map(()=>({a:rnd()<.1?null:rnd()*3|0,s:rnd()<.5}))));assert(!G.answer(g,[]))}
  G.write(store,g);assert.deepEqual(G.read(store),JSON.parse(JSON.stringify(g)));assert(G.next(g))}
 const u=G.summary(g);assert(u.drops.every(d=>d>=0)&&g.plan.reduce((n,_,i)=>n+G.gains(g,i).reduce((a,b)=>a+b),0)===u.total);assert(u.share>=0&&u.share<=1&&u.titles.every(two)&&two(u.ending));assert.equal(new Set(u.titles.filter(t=>!t.startsWith('Together'))).size,u.titles.filter(t=>!t.startsWith('Together')).length);
 assert(G.keep(store,g)&&G.past(store).length===1&&G.keep(store,g)&&G.past(store).length===1);
 const again=G.fresh({faces:['fish','frog'],length:'short',seed:s,seen:G.seen(store)});assert(again.plan.filter(r=>r.kind==='ask').every(r=>!g.plan.some(q=>q.id===r.id)),'new questions next time')}
// every question, relay and mill comes up, a relay that sorts before one that makes a chain
{const met=new Set();for(let s=1;s<300;s++){const g=G.fresh({faces:['fish','frog'],length:'full',seed:s*31}),k=g.plan.filter(r=>r.kind==='relay').map(r=>G.find(r).kind);assert.deepEqual(k,['sort','order']);g.plan.forEach(r=>met.add(r.id))}assert.equal(met.size,ASKS.length+RELAYS.length+MILLS.length)}
// all right and sure gives the whole river, all wrong and sure gives none
for(const good of [true,false]){const g=G.fresh({faces:['fish','frog','crab'],length:'full',seed:5});while(!G.over(g)){const r=G.now(g),x=G.find(r);if(r.kind==='relay')while(!G.finished(g)){const c=x.kind==='order'?(good?g.log[g.i]?.moves.length||0:G.left(g).at(-1)):G.left(g)[0];G.move(g,c,x.kind==='sort'?(good?x.cards[c][1]:(x.cards[c][1]+1)%x.bins.length):0)}else G.answer(g,g.teams.map(()=>({a:good?(r.kind==='mill'?x.right:0):(r.kind==='mill'?(x.right+1)%3:1),s:true})));G.next(g)}
 const v=G.share(g);assert(good?v===1:v<.05,String(v));assert.equal(G.chosen(g,8).ways.length,1)}
assert.equal(G.worth({kind:'ask',id:'air'},{a:0,s:false}),1);assert.equal(G.worth({kind:'ask',id:'air'},{a:2,s:true}),-1);assert.equal(G.worth({kind:'ask',id:'air'},{a:null,s:true}),0);
for(const bad of [null,{},{v:1},{v:1,at:'x'}])assert.equal(G.repair(bad),null);
const t=G.deal(Array.from({length:23},(_,i)=>({no:i+1,mark:i%7})),5,G.random(3));assert.equal(t.flat().length,23);assert(Math.max(...t.map(x=>x.length))-Math.min(...t.map(x=>x.length))<=1);
console.log('team game ok');
