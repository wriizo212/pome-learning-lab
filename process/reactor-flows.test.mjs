import assert from 'node:assert/strict';
import {Scene,MeshBasicMaterial,Object3D} from './three.module.min.js';
import {reactorProcess} from './reactor-flows.mjs';

// Only the drying bed texture uses the DOM. Exercise the real instance matrices.
const noop=()=>{};
globalThis.document={createElement:()=>({getContext:()=>({
 fillRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop
})})};
const m=new MeshBasicMaterial();
const flow=reactorProcess(new Scene(),{
 x:-1.4,steel:m,brass:m,dark:m,teal:m,cement:m,world:{activity:noop},isCut:()=>true
});
// Compare every matrix component with the original Three.js transform.
flow.chem.setDensity(1);flow.chem.begin();
const reference=new Object3D();
for(let i=0;i<20;i++){
 const spin=i*.13,tilt=1-i*.07;
 flow.chem.put('o2',i,.5,2,.1,spin,tilt);
 reference.position.set(i,.5,2);reference.rotation.set(tilt+spin*.7,spin,spin*.4);
 const raw=flow.chem.pools.o2.mesh.instanceMatrix.array;
 reference.scale.setScalar(Math.hypot(...raw.subarray(i*16,i*16+3)));reference.updateMatrix();
 reference.matrix.elements.forEach((a,j)=>assert.ok(Math.abs(a-raw[16*i+j])<1e-6,'instance transform'))
}
flow.chem.end();
function outlet(t){
 flow.update(t);
 const points=[];
 for(const key of ['h2o','cod','no3']){
  const {mesh}=flow.chem.pools[key],a=mesh.instanceMatrix.array;
  for(let i=12;i<mesh.count*16;i+=16){
   if(a[i]>4&&a[i+2]>0)points.push([a[i],a[i+1],a[i+2]])
  }
 }
 return points
}
for(const density of [.42,.52,1]){
 flow.chem.setDensity(density);
 let prev=outlet(0);
 for(let frame=1;frame<=720;frame++){
  const next=outlet(frame/60);
  assert.ok(next.length>5);
  for(const [x,y,z] of prev){
   if(y<.44)continue; // discharged at the base of the tank
   assert.ok(next.some(([u,v,w])=>Math.hypot(x-u,y-v,z-w)<.025),
    'A treated-water molecule jumped or disappeared at '+frame+' / '+density)
  }
  prev=next
 }
}
console.log('PASS: outlet continuity through three full cycles at three particle densities');
