import assert from 'node:assert/strict';
import {clues,places,clueRun} from './pond-clues.mjs';
import {basins} from './pond-route.mjs';
assert.deepEqual(Object.keys(places),basins.map(b=>b.key),'answers follow the order of the water');
for(const c of clues){
 assert.equal(c.tests.filter(t=>t[1]===true).length,1,'one test settles it');
 for(const t of [c.clue,c.end,c.data.title,...c.tests.flat().filter(x=>x!==true)]){assert.equal(t.split('|').length,2,t);assert.ok(t.split('|').every(Boolean))}
 const rows=c.data.rows;
 if(c.at in rows&&c.at!=='facultative'){const top=Math.max(...Object.values(rows).flat());assert.ok([rows[c.at]].flat().includes(top),c.at+' data supports the clue')}
}
const f=clues.find(c=>c.at==='facultative').data.rows;
assert.deepEqual(Object.keys(f).filter(k=>f[k][0]>0&&f[k][1]===0),['facultative']);
// A wrong turn can be corrected, is not counted as a clean answer and never skips a step.
const r=clueRun();
assert.equal(r.find('aerobic'),false);assert.equal(r.step,'find');assert.equal(r.test(0),null);
assert.equal(r.find('trap'),true);assert.equal(r.next(),false);assert.equal(r.test(1),false);assert.equal(r.test(0),true);assert.equal(r.test(0),null);
assert.equal(r.first,0);r.next();
while(r.step!=='done'){if(r.step==='find')r.find(r.clue.at);r.test(r.clue.tests.findIndex(t=>t[1]===true));r.next()}
assert.equal(r.first,clues.length-1);assert.equal(r.next(),false);
console.log('Water clues: '+clues.length+' clues, correction and replay rules OK');
