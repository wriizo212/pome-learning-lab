// The river over two weeks: what falls first, what comes back last, and which treatment helps most.
import assert from 'node:assert/strict';import {DAYS,START,WAYS,FISH,FULL,river,inRiver,back,ASK,NOTE,LEVEL} from './river-days.mjs';
const at=(id,d)=>river(id,d);
assert.deepEqual([at('uasb',0).oxygen,at('uasb',0).fish,at('uasb',0).level],[FULL,FISH,'good']);
for(const w of WAYS)for(const d of [.5,1,2,3])assert.deepEqual(at(w.id,d),at('none',d),'the same river until the treatment starts');
// Water, then oxygen, then fish.
const day=f=>{for(let d=0;d<=START;d+=.05)if(f(at('none',d)))return d;return 99};assert.ok(day(r=>r.cod>400)<day(r=>r.oxygen<5)&&day(r=>r.oxygen<5)<day(r=>r.fish<=FISH*.6));
assert.equal(at('none',3).level,'bad');assert.ok(at('none',3).fish<=1,String(at('none',3).fish));assert.equal(at('none',14).fish,0);
for(const id of ['uasb','integrated']){assert.ok(back(id,'oxygen')<back(id,'fish')||back(id,'fish')===null,id);assert.ok(back(id,'oxygen')>START)}
const end=WAYS.map(w=>at(w.id,DAYS));for(let i=1;i<4;i++){assert.ok(end[i].oxygen>end[i-1].oxygen&&end[i].fish>=end[i-1].fish&&inRiver(WAYS[i])<inRiver(WAYS[i-1]))}
assert.equal(end[1].level,'low');assert.ok(end[1].fish>0&&end[1].fish<=6,'ponds '+end[1].fish);assert.equal(end[2].level,'good');assert.ok(end[3].fish>=10,'integrated '+end[3].fish);assert.ok(end[2].fish<end[3].fish);
for(const w of WAYS)for(let d=-1;d<=16;d+=.1){const r=at(w.id,d);assert.ok(r.oxygen>=0&&r.oxygen<=FULL&&r.fish>=0&&r.fish<=FISH&&r.murk>=0&&r.murk<=1&&LEVEL[r.level])}
for(const t of [NOTE,...Object.values(LEVEL),...WAYS.map(w=>w.name),...ASK.flatMap(q=>[q.q,...q.a,q.why])])assert.equal(t.split('|').length,2,t);assert.ok(ASK.every(q=>q.a.length===3));
console.log('PASS: oxygen falls before fish and returns before them; '+end.map((r,i)=>WAYS[i].id+' '+r.oxygen+' mg/L '+r.fish+' fish').join(', '));
