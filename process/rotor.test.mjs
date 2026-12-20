import assert from 'node:assert/strict';
import {balanced,lesson,rotationAt,slotAngle} from './rotor-lesson.mjs';
const test=lesson();
for(let turn=0;turn<8;turn++){
 const a=test.sample;
 for(let b=0;b<8;b++){
  const net=Math.hypot(Math.cos(slotAngle(a))+Math.cos(slotAngle(b)),Math.sin(slotAngle(a))+Math.sin(slotAngle(b)));
  assert.equal(balanced(a,b),net<1e-9);
  if(net>.01){test.place(b);assert.equal(test.start(),false)}
 }
 test.place((a+4)%8);assert.equal(test.start(),true);
 test.place((a+3)%8);assert.ok(balanced(test.sample,test.weight));
 for(let i=0;i<610;i++)test.step(1/120);
 assert.equal(test.phase,'result');test.reset(true)
}
for(const fps of [24,60,90,144]){
 let last=0;
 for(let i=0;i<=fps*5;i++){
  const r=rotationAt(i/fps);assert.ok(r.angle>=last);last=r.angle;
  assert.ok(r.settled>=0&&r.settled<=1)
 }
 assert.ok(Math.abs(last-16*Math.PI)<1e-9)
}
console.log('PASS: all 64 rotor positions, interlock and frame-independent acceleration, settling and stop');
