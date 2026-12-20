import assert from 'node:assert/strict';
import {doorView} from './door-view.mjs';
import {X,Y,Z} from './lab-plan.mjs';
import {focusAt,slideField} from './optical-bench.mjs';
const region=doorView();
assert.equal(region.set({x:X,y:1,z:Z-1},1),false);
assert.equal(region.set({x:X,y:1,z:Z+1},-1),false);
let n=0;
for(const gap of [.01,.12,.5,.83,1])for(const offset of [-2,0,2]){
 const eye={x:X+offset,y:Y+1.25,z:Z+1.25};
 assert.ok(region.set(eye,gap));
 for(const d of [1.1,3,15])for(const u of [-.94,0,.94])for(const h of [.001,.95,1.91]){
  const center={x:eye.x+d*(X+u*gap-eye.x),y:eye.y+d*(Y+h-eye.y),z:eye.z+d*(Z-eye.z)};
  assert.ok(region.intersectsSphere({center,radius:0}));
  center.x+=.48;
  assert.ok(region.intersectsSphere({center,radius:.49}));n++
 }
}
region.set({x:X,y:Y+1,z:Z+1},.1);
assert.equal(region.intersectsSphere({center:{x:X+3,y:Y+1,z:Z-2},radius:.1}),false);
assert.ok(region.intersectsSphere({center:{x:X+.2,y:Y+1,z:Z-1},radius:.15}));
assert.deepEqual(slideField(0),slideField(0));
for(const hi of [0,1]){
 const within=i=>slideField(i).filter(p=>Math.hypot(p.x-400,p.y-400)<(hi?126:310)).length;
 assert.ok(within(0)>within(1));assert.ok(within(1)>0);
 for(const i of [0,1])assert.ok(focusAt(i,hi)>0&&focusAt(i,hi)<100)
}
console.log('PASS: '+n+' door sightlines, boundary particles, comparison slides and focus at both powers');
