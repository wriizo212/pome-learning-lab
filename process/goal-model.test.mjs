import assert from 'node:assert/strict';
import {goals} from './align.mjs';
import {activities} from './proof.mjs';
import {NEED,SHORT,UNTIL,ORDER,standing,advise,passed,FINALE} from './goal-model.mjs';
const two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0]&&p[1]&&p[0]!==p[1],t)};
// Every activity says when it is done and can be suggested exactly once, under its own goal.
assert.deepEqual(Object.keys(UNTIL).sort(),activities.map(a=>a.id).sort());Object.values(UNTIL).forEach(two);Object.values(SHORT).forEach(two);
assert.deepEqual(Object.keys(SHORT),goals.map(g=>g.id));
for(const g of goals)assert.deepEqual([...ORDER[g.id]].sort(),activities.filter(a=>a.goal===g.id).map(a=>a.id).sort());
const list=done=>activities.map(a=>({id:a.id,goal:a.goal,name:a.name,place:a.place,result:done[a.id]||null})),r=(last,of)=>({first:0,last,of,runs:1});
// A new learner starts with the first goal; then the weakest goal decides.
assert.equal(advise(list({}),goals).id,ORDER.harm[0]);
assert.equal(advise(list({clues:r(5,5)}),goals).id,ORDER.systems[0]);
assert.equal(advise(list({clues:r(5,5),live:r(3,3)}),goals).id,ORDER.choose[0]);
// Tried but not passed: something new first, never counted.
assert.equal(passed(r(1,3)),false);assert.equal(passed(r(2,3)),true);assert.equal(passed(null),false);
const st=standing(list({clues:r(1,5)}),goals)[0];assert.equal(st.have,0);assert.equal(advise(list({clues:r(1,5)}),goals).id,ORDER.harm[1]);
// More than three passed still shows three; all three goals reached means no advice.
const all=Object.fromEntries(goals.flatMap(g=>ORDER[g.id].slice(0,4).map(id=>[id,r(1,1)])));for(const g of standing(list(all),goals)){assert.equal(g.have,NEED);assert.ok(g.done)}assert.equal(advise(list(all),goals).id,FINALE);assert.equal(advise(list({...all,[FINALE]:r(7,7)}),goals),null);
// Only failed ones left: try again.
const h=Object.fromEntries(ORDER.harm.map(id=>[id,r(0,3)]));h.clues=r(5,5);h.courier=r(1,1);for(const g of ['systems','choose'])for(const id of ORDER[g].slice(0,3))h[id]=r(1,1);assert.equal(advise(list(h),goals).id,ORDER.harm.find(id=>!['clues','courier'].includes(id)));
console.log('goal-model.test.mjs ok');
