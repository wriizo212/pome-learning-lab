import assert from 'node:assert/strict';
import {STEPS,FISH,GIFTS,WATER,ABOUT,NOTE,lookAt,water,myRiver,still} from './my-river-state.mjs';
import {ORDER} from './goal-model.mjs';
import {goals} from './align.mjs';
import {activities} from './proof.mjs';
// Every step helps, none goes back, and the first and last are the dirty and the clean river.
for(let i=0;i<STEPS;i++){const a=lookAt(i),b=lookAt(i+1);assert.ok(b.murk<a.murk&&b.oxygen>a.oxygen&&b.fish>=a.fish&&b.outlet<a.outlet,'step '+i);const h=lookAt(i+.5);assert.ok(h.murk<a.murk&&h.murk>b.murk)}
assert.deepEqual([lookAt(0).fish,lookAt(0).murk,lookAt(9).fish,lookAt(9).murk],[0,1,FISH,0]);assert.equal(lookAt(-3).fish,0);assert.equal(lookAt(99).fish,FISH);
// The order of the lessons: water first, fish last.
assert.ok(lookAt(3).murk<.6&&lookAt(3).fish<=1);assert.ok(lookAt(4).fish<FISH/3&&lookAt(4).murk<.5);
const list=ids=>activities.map(a=>({...a,result:ids.includes(a.id)?{last:3,of:3}:null}));
assert.equal(myRiver(list([]),goals).level,0);
// More than three in one goal do not stand in for another goal.
const five=myRiver(list(ORDER.harm.slice(0,5)),goals);assert.equal(five.level,3);assert.deepEqual(five.goals.filter(g=>g.done).map(g=>g.id),['harm']);
const all=myRiver(list(Object.values(ORDER).flatMap(v=>v.slice(0,3))),goals);assert.equal(all.level,STEPS);assert.ok(all.goals.every(g=>g.done&&g.gift));
// An activity that was tried and not passed does not count.
assert.equal(myRiver(activities.map(a=>({...a,result:{last:0,of:3}})),goals).level,0);
assert.deepEqual([0,2,3,5,6,8,9].map(still),[0,0,1,1,2,2,3]);assert.equal(water(0),WATER[0][1]);assert.equal(water(9),WATER.at(-1)[1]);
for(const t of [ABOUT,NOTE,...WATER.map(w=>w[1]),...Object.values(GIFTS).map(g=>g.name)])assert.equal(t.split('|').length,2,t);
assert.match(NOTE,/not a forecast/);assert.match(NOTE,/bukan ramalan/);
console.log('my river ok');
