import assert from 'node:assert/strict';
import {JOBS,BUNCHES,PIECES,codOf,CLEAN,MOST,total,worst,off,boilerNew,boilerStep} from './mill-work.mjs';
const two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0].trim()&&p[1].trim(),t)},J=Object.fromEntries(JOBS.map(j=>[j.id,j]));
for(const j of JOBS){two(j.name);two(j.ask);if(j.set)two(j.set);if(j.go)two(j.go);for(const e of j.ends||[])two(e)}
assert.deepEqual(JOBS.map(j=>j.at),[0,1,2,3,4,5,6]);assert.ok(new Set(JOBS.map(j=>j.kind)).size>=6);
const good={grade:BUNCHES.flatMap((b,i)=>b.gone?[]:[i]),steam:80,drum:50,press:5,skim:44,sort:8,fire:1},poor={grade:[],steam:130,drum:100,press:1,skim:100,sort:2,fire:.1};
const run=v=>Object.fromEntries(JOBS.map(j=>{const r=j.judge(v[j.id]);two(r.say);assert.ok(r.lost>=0&&r.pome>=0);return [j.id,r]}));
const a=total(run(good)),b=total(run(poor));assert.equal(a.right,7);assert.equal(a.cod,CLEAN);assert.equal(a.oil,5);assert.equal(worst(run(good)),null);
assert.equal(b.right,0);assert.ok(b.cod>90000&&b.cod<=MOST,b.cod);assert.ok(b.oil>2&&b.oil<4.5,b.oil);assert.equal(worst(run(poor)).id,'skim');
// 0.1 kg of oil in 15 litres: 6.67 g/L x 2.9.
assert.equal(codOf(.1),69000);assert.equal(codOf(9),MOST);
// Every setting judged; both sides of a band say something else, and the start is never right by luck.
for(const id of ['steam','drum','press','skim']){const j=J[id],[lo,hi]=j.range;const s=[j.judge(lo).say,j.judge((j.band[0]+j.band[1])/2).say,j.judge(hi).say];assert.equal(new Set(s).size,3);if(j.start!==undefined)assert.ok(!j.judge(j.start).right)}
assert.equal(off(80,[75,90],[0,130]),0);for(let v=2;v<=10;v++){assert.ok(J.press.left(v)<=J.press.left(v-1));assert.ok(J.press.broken(v)>=J.press.broken(v-1))}
assert.equal(PIECES.filter(p=>p==='shell').length,PIECES.length/2);assert.equal(BUNCHES.filter(b=>!b.gone).length,2);
// The boiler can be kept in the green by feeding it when it drops, not by leaving it alone or by hammering.
const play=(want)=>{const s=boilerNew();while(s.t<15){if(want(s))s.fuel+=11;boilerStep(s,1/60)}return s.good/15};
assert.ok(play(s=>s.p<54&&s.fuel<1)>.9);assert.ok(play(()=>false)<.4);assert.ok(play(s=>Math.floor(s.t*60)%12===0)<.4);
console.log('mill work ok');
