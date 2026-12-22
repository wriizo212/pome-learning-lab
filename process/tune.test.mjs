import assert from 'node:assert/strict';
import {count,tuneCase,reading,within,judge,gapOptions,needle,turn,tolerance,scale,trimLimit,clampTrim,direction,detent} from './tune-state.mjs';
import {shuffleBag} from './bag.mjs';
import {reference,lightCase} from './light-state.mjs';
const seen=new Set();
for(let i=0;i<count;i++){
 const c=tuneCase(i);seen.add(c.direction);assert.ok(Object.isFrozen(c));
 assert.equal(reading(c,'',0),c.error);assert.equal(reading(c,'control',0),c.control+c.error);
 // Every case can be solved, and the needle stays on its dial while solving it.
 assert.ok(Math.abs(c.error)<=trimLimit);assert.equal(judge(c,-c.error),'ok');
 for(let t=-trimLimit;t<=trimLimit;t++){
  const ok=Math.abs(c.error+t)<=tolerance;assert.equal(within(c,t),ok);assert.equal(judge(c,t)==='ok',ok);
  if(!ok)assert.equal(judge(c,t),c.error+t>0?'lower':'raise');
  // The same knob position serves both control samples.
  if(ok){assert.ok(Math.abs(reading(c,'second',t)-c.second)<=tolerance);const o=gapOptions(c,t);assert.equal(new Set(o).size,3);assert.ok(o.includes(Math.abs(c.error+t)))}
 }
 assert.ok(c.control+c.error<=scale[1]&&c.second+c.error<=scale[1]&&c.error>=scale[0]);assert.notEqual(c.control,c.second)
}
assert.deepEqual([...seen].sort(),['high','inside','low']);
assert.equal(direction(2),'inside');assert.equal(direction(3),'high');assert.equal(direction(-3),'low');
assert.equal(clampTrim(99),trimLimit);assert.equal(clampTrim(-3.4),-3);
for(const fps of [24,60,144]){
 const n={value:0,speed:0};let top=0;for(let i=0;i<fps*2;i++){needle(n,68,1/fps);top=Math.max(top,n.value)}
 assert.ok(Math.abs(n.value-68)<.01);assert.ok(top<68.01,'no overshoot past the reading')
}
const half={};for(const fps of [30,120]){const n={value:0,speed:0};for(let i=0;i<fps*.2;i++)needle(n,50,1/fps);half[fps]=n.value}
assert.ok(Math.abs(half[30]-half[120])<1e-6);
assert.ok(Math.abs(turn(Math.PI-.05,-Math.PI+.05)-.1*180/Math.PI/detent)<1e-9);
let s=7;const rnd=()=>((s=s*16807%2147483647)/2147483647),next=shuffleBag(count,rnd,0);
let last=-1;for(let b=0;b<30;b++){const got=[];for(let i=0;i<count;i++){const v=next();assert.notEqual(v,last);last=v;got.push(v)}assert.equal(new Set(got).size,count);if(!b)assert.equal(got[0],0)}
assert.equal(reference,80,'station 09 keeps its own reference');
assert.equal(lightCase({name:'A',end:300},{name:'B',end:550}).samples[0].signal,36);
console.log('PASS: calibration cases, tolerance both sides, needle at 24–144 Hz, knob wrap, shuffled bag, REF 80')
