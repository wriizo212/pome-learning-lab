import assert from 'node:assert/strict';
import {Group,Vector3} from './three.module.min.js';
import {plantedFeet,strideAngle,fitStride,stanceShare,liftCurve,swingCurve,clearHeight,BALL} from './gait.mjs';

// Curves start and end where the boot stands.
for(const run of [0,.5,1]){
 assert.equal(swingCurve(0,run),0);assert.equal(swingCurve(1,run),1);
 for(let u=0;u<=1;u+=.05)assert.ok(liftCurve(u)>=0&&liftCurve(u)<=1.0001)
}
assert.ok(stanceShare(.58)>.5&&stanceShare(1.15)<.5,'a walk overlaps its steps and a sprint does not');
for(const metres of [.4,1.94,5,9])assert.ok(Math.abs(fitStride(metres,.58)/.58-1)<=.41);
for(let r=-.9;r<=.5;r+=.05)assert.ok(clearHeight(r,Math.max(0,-r))>=.0589*Math.cos(r)-1e-6);

const THIGH=.196,SHIN=.171,HIP=.069;
function body(){
 const g=new Group(),pelvis=new Group(),legs=[],boots=[],toes=[];
 g.add(pelvis);pelvis.position.y=.416;
 for(const side of [-1,1]){
  const hip=new Group(),knee=new Group(),boot=new Group(),toe=new Group();
  hip.position.x=side*HIP;knee.position.y=-THIGH;boot.position.y=-SHIN;toe.position.set(0,-.052,BALL);
  pelvis.add(hip);hip.add(knee);knee.add(boot);boot.add(toe);legs.push([hip,knee]);boots.push(boot);toes.push(toe)
 }
 return {g,pelvis,legs,boots,toes,place:plantedFeet({g,pelvis,legs,boots,toes})}
}
const at=(o,x,y,z)=>o.localToWorld(new Vector3(x,y,z));
for(const fps of [24,60,120,144])for(const [top,stride] of [[.62,.58],[1.5,.72],[3.1,1.15]]){
 const b=body(),run=top>2?1:0,dt=1/fps;let d=0,v=0,prev=null,slid=0,worstKnee=0,bend=[9,-9];
 for(let n=0;n<fps*6;n++){
  // Stand, set off, walk, brake and stand again.
  const t=n*dt,goal=t>.5&&t<4?top:0;v+=(goal-v)*(1-Math.exp(-dt*9));if(v<.02)v=0;d+=v*dt;
  b.g.position.z=-d;b.pelvis.position.y=.416;b.pelvis.rotation.set(0,.05*Math.sin(d*8),0);
  for(const [h,k] of b.legs){h.rotation.set(0,0,0);k.rotation.set(0,0,0)}
  b.place({phase:strideAngle(d,stride),weight:Math.min(1,v/top),run,dt,stride});
  b.g.updateMatrixWorld(true);
  const sole=b.boots.map((o,i)=>[at(o,0,-.059,.058),at(o,0,-.059,BALL),at(b.toes[i],0,-.007,-.05)]);
  sole.forEach((points,i)=>{
   // The toe hinge sits 7 mm above the sole, so a fully bent toe dips by 1.6 mm.
   for(const p of points)assert.ok(p.y>-.002,fps+' Hz: boot below the floor '+p.y);
   assert.ok((i?1:-1)*points[1].x>0,'legs crossed');
   if(prev){
    let least=1;points.forEach((p,j)=>{const q=prev[i][j];if(p.y<.002&&q.y<.002)least=Math.min(least,Math.hypot(p.x-q.x,p.z-q.z))});
    if(least<1)slid+=least
   }
   const k=-b.legs[i][1].rotation.x;assert.ok(k>=-1e-6&&k<2.3,'knee bends the wrong way');bend=[Math.min(bend[0],k),Math.max(bend[1],k)];
   assert.ok(Number.isFinite(b.legs[i][0].quaternion.length())&&Number.isFinite(b.boots[i].quaternion.length()))
  });
  prev=sole
 }
 assert.ok(d>1.5);
 assert.ok(slid/d<.04,fps+' Hz at '+top+' m/s: planted boots slid '+(100*slid/d).toFixed(1)+'% of the way');
 assert.ok(bend[1]>.5,'the swinging leg folds');
 // At rest both boots are flat and under the hips.
 for(const points of prev)for(const p of points){assert.ok(p.y<.002);assert.ok(Math.abs(p.z+d)<.17)}
}
// Turning round on the spot: boots follow in steps and never cross.
for(const fps of [24,144]){
 const b=body(),dt=1/fps;
 for(let n=0;n<fps*3;n++){
  b.g.rotation.y=Math.min(Math.PI,n*dt*3);b.pelvis.position.y=.416;b.place({phase:0,weight:0,dt});b.g.updateMatrixWorld(true)
 }
 b.boots.forEach((o,i)=>{const p=b.g.worldToLocal(at(o,0,0,0));assert.ok(Math.abs(p.x-(i?HIP:-HIP))<.045&&Math.abs(p.z)<.045)})
}
console.log('PASS: planted boots, knees and stops at 24, 60, 120 and 144 Hz');
