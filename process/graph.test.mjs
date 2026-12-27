import assert from 'node:assert/strict';
import {columns,verdict,pairs,judge,evidence,provable,words,readGraph,keepGraph,ASK,CLAIMS,BARS,KEY} from './graph-model.mjs';
import {outcome,WAYS} from './compare-model.mjs';
const two=s=>{assert.equal(s.split('|').length,2,s);assert.ok(s.split('|').every(t=>t.trim())&&!/undefined|NaN/.test(s),s)};
const run=(way,cod=50000,flow=300)=>{const o=outcome(way,flow,{cod,capture:90,reuse:50});return{scenario:'medium',pathway:WAYS[way].name.split('|')[0],flow,cod,capture:90,reuse:50,residual:o.residual,gas:o.gas,water:o.water}};
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
BARS.forEach(b=>[b.name,b.best].forEach(two));CLAIMS.forEach(c=>two(c.text));Object.values(ASK).forEach(a=>{two(a.q);two(a.then);a.a.forEach(x=>two(x[1]))});
const a=run(1),b=run(1,80000),c=run(2,80000),all=[a,b,c];
assert.deepEqual(columns(all).map(x=>[x.n,x.label.split('|')[0],x.mixed]),[[1,'start',false],[2,'COD',false],[3,'treatment',false]]);
assert.deepEqual(columns([a,...all]).map(x=>x.n),[2,3,4],'the last three, with their own numbers');
// Predictions: agreed, not agreed, and runs that cannot tell.
assert.equal(verdict(2,'up',all),'ok');assert.equal(verdict(2,'same',all),'no');assert.equal(verdict(2,'up',[a,run(1,20000)]),'ok','cleaner in, cleaner out agrees with the same rule');assert.equal(verdict(2,'up',[a,run(2,80000)]),null);
assert.equal(verdict(3,'full',all),'ok');assert.equal(verdict(3,'uasb',all),'no');assert.equal(verdict(3,'ponds',all),null,'ponds were not tried');assert.equal(verdict(3,'full',[a,b]),null);
// The conclusion: only a fair pair that fits the claim is accepted.
assert.deepEqual(pairs(all),[[1,2],[1,3],[2,3]]);
assert.equal(judge('cod',[1,2],all).ok,true);assert.equal(judge('way',[2,3],all).ok,true);assert.equal(judge('cod',[2,3],all).ok,false);assert.equal(judge('cod',[1,3],all).ok,false);
assert.equal(judge('flow',[1,2],[a,run(1,50000,500)]).ok,false,'more POME does not change a litre in this model');assert.equal(judge('cod',[1,2],[a,a]).ok,false);assert.equal(judge('x',[1,2],all),null);assert.equal(judge('cod',null,all),null);
for(const k of CLAIMS)for(const p of pairs(all))two(judge(k.id,p,all).why);two(evidence([1,2],all));assert.ok(/2,500 mg\/L/.test(evidence([1,2],all)));
assert.equal(provable(all),true);assert.equal(provable([a,c]),false);assert.equal(provable([a]),false);
assert.equal(words(' Bacteria eat – the waste. '),4);assert.equal(words('... !'),0);
// Kept work comes back the same; broken, unfair or strange records are ignored.
{const s=mem();assert.equal(readGraph(s),null);keepGraph(s,{runs:all,pair:[1,2],claim:'cod',because:'<b>x</b>'});const g=readGraph(s);assert.deepEqual(g.pair,[1,2]);assert.equal(g.runs.length,3);assert.equal(g.because,'<b>x</b>');
 const bad=f=>{const v=JSON.parse(s.getItem(KEY));f(v);const m=mem();m.setItem(KEY,JSON.stringify(v));assert.equal(readGraph(m),null)};
 bad(v=>v.pair=[1,9]);bad(v=>v.pair=[1,3]);bad(v=>v.claim='z');bad(v=>v.runs[0].cod='<img>');bad(v=>v.runs=[]);const m=mem();m.setItem(KEY,'{x');assert.equal(readGraph(m),null)}
console.log('PASS: graph columns, predictions, fair evidence and the kept conclusion');
