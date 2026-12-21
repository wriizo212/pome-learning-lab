import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import parts from './light-mesh.mjs';
import {pairCase} from './settling-state.mjs';
import {lightCase,reference,nextReading,railPose,narration} from './light-state.mjs';
import {carriage,lampX,pitch} from './light-model.mjs';

for(let i=0;i<6;i++){
 const {left,right}=pairCase(i);
 for(const [a,b] of [[left,right],[right,left]]){
  const task=lightCase(a,b);
  assert.deepEqual(task.samples.map(s=>s.end),[a.end,b.end]);
  const high=task.samples[task.high];
  assert.equal(task.answer,100*high.signal/reference);
  assert.equal(high.signal,Math.max(...task.samples.map(s=>s.signal)));
  assert.equal(new Set(task.options).size,3);
  assert.ok(task.options.includes(task.answer))
 }
}
assert.throws(()=>lightCase({name:'A'},{name:'A'}));
assert.equal(nextReading(0,2),'reference');assert.equal(nextReading(0,1),'reference');
assert.equal(nextReading(0,3),'invalid');
for(const order of [[0,1,2],[0,2,1]]){
 let mask=0,last=lampX;
 for(const slot of order){
  assert.equal(nextReading(mask,slot),'scan');
  const dest=carriage(slot);
  for(const fps of [24,30,60,90,120,144]){
   let prev=last;
   for(let frame=0;frame<fps*2.5;frame++){
    const t=frame/fps,pose=railPose(t,last,dest);
    if(Math.abs(pose.position-prev)>.000001)assert.ok(pose.grip>.999);
    if(pose.power>0)assert.ok(Math.abs(pose.position+pitch*(slot-1)-lampX)<1e-6);
    assert.ok(pose.grip>=0&&pose.grip<=1);prev=pose.position
   }
  }
  const end=railPose(2.5,last,dest);
  assert.equal(end.power,0);assert.equal(end.grip,0);assert.ok(end.done);
  last=dest;mask|=1<<slot;
  assert.equal(nextReading(mask,slot),'repeat')
 }
 assert.equal(mask,7)
}
for(const [pos,ix] of Object.values(parts)){
 const p=Buffer.from(pos,'base64'),f=Buffer.from(ix,'base64');
 assert.equal(p.length%12,0);assert.equal(f.length%6,0);
 for(let i=0;i<f.length;i+=2)assert.ok(f.readUInt16LE(i)<p.length/12)
}
for(const n of narration.keys())assert.ok(statSync(new URL('./cast/light-'+n+'.mp3',import.meta.url)).size>8000);
console.log('PASS: 6 paired light cases in both orders, reference lock, grip and sensor timing at 24–144 Hz, audio and mesh');
