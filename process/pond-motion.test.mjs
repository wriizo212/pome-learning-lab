import assert from 'node:assert/strict';
import {Group,Vector3} from './three.module.min.js';
import {roundRoute,rememberPath,returnToShift} from './pond-motion.mjs';

const segs=[{from:0,l:2,a:[0,0,0],b:[0,2,0]},{from:2,l:1,a:[0,2,0],b:[1,2,0]}];
const point=d=>roundRoute({segs},d,d<2?[0,d,0]:[d-2,2,0]);
assert.deepEqual(point(0),[0,0,0]);assert.deepEqual(point(3),[1,2,0]);
const before=point(1.999),at=point(2),after=point(2.001);
for(let i=0;i<2;i++)assert.ok(Math.abs(before[i]+after[i]-2*at[i])<1e-5);
for(const fps of [24,60,120]){
 const route=[],g=new Group(),actor={route,g,heading:0};
 for(let n=0;n<=3*fps;n++){
  const p=point(n/fps);g.position.set(p[0],0,p[1]);rememberPath(route,g.position)
 }
 let n=0;
 while(route.length&&++n<6*fps){
  const origin=g.position.clone();returnToShift(actor,1/fps,()=>0);
  assert.ok(origin.distanceTo(g.position)<=.78/fps+.00001);
  assert.ok(g.position.x<.16||g.position.z>1.84)
 }
 assert.ok(g.position.distanceTo(new Vector3())<.004);
}
console.log('PASS: corner tangents and return route at 24, 60 and 120 Hz');
