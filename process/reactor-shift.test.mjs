import assert from 'node:assert/strict';
import * as T from './three.module.min.js';
import {populate} from './crew.mjs';
import {plantVisibility} from './reactor-visibility.mjs';

// Text and paint are covered in the browser. Exercise production rigs and routes here.
const noop=()=>{};
const ctx={beginPath:noop,fill:noop,fillRect:noop,clearRect:noop,fillText:noop,roundRect:noop,stroke:noop,
 moveTo:noop,lineTo:noop,measureText:()=>({width:1}),createRadialGradient:()=>({addColorStop:noop})};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),mat=new T.MeshStandardMaterial();
const crew=populate(scene,{steel:mat,brass:mat,cement:mat,dark:mat,base:mat,leaf:mat});
assert.equal(crew.roles.length,6);
// Verify a single connected strip across each waist, including the running pose.
for(const {actor} of crew.roles){
 const body=actor.g.children.find(o=>o.isSkinnedMesh);
 const {index,attributes:{position,skinIndex,skinWeight}}=body.geometry;
 assert.ok(index&&index.count>position.count);
 let seam=-1;
 for(let v=0;v<position.count;v++){
  assert.ok(Math.abs(skinWeight.getX(v)+skinWeight.getY(v)+skinWeight.getZ(v)+skinWeight.getW(v)-1)<1e-5);
  if(seam===-1&&skinIndex.getX(v)===0&&skinIndex.getY(v)===1&&skinWeight.getY(v)>.1)seam=v
 }
 // 28 columns, and a last one on top of the first where the weave meets.
 const ring=29,a0=new T.Vector3(),b0=new T.Vector3();
 assert.ok(seam>=ring);
 assert.ok(a0.fromBufferAttribute(position,seam).distanceTo(b0.fromBufferAttribute(position,seam+ring-1))<1e-6,'jacket back seam');
 const edges=new Set();
 for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
  const a=index.getX(i+j),b=index.getX(i+(j+1)%3);
  if(Math.abs(a-b)===ring)edges.add(Math.min(a,b))
 }
 for(let v=seam-ring;v<seam+3*ring;v++)assert.ok(edges.has(v),'open jacket seam');
 const p=new T.Vector3(),q=new T.Vector3();
 for(let n=0;n<50;n++){
  actor.pose(n/60,1,'',n/60,{phase:n*.34,pace:1,run:true});
  actor.g.updateMatrixWorld(true);
  for(let v=seam-ring;v<seam+3*ring;v+=3){
   body.getVertexPosition(v,p);body.getVertexPosition(v+ring,q);
   assert.ok(p.distanceTo(q)<.062,'waist stretched open')
  }
 }
}
const seen=crew.roles.map(()=>new Set()),positions=crew.roles.map(r=>r.actor.g.position.clone());
let t=0;
for(let n=0;n<2400;n++){
 if(n%730===0)crew.setIntegrated(true);
 if(n%730===575)crew.setIntegrated(false);
 crew.animate(t+=1/12);
 crew.roles.forEach(({actor,state},i)=>{
  assert.ok(positions[i].distanceTo(actor.g.position)<.057,'unexpected jump in '+actor.spec.person);
  positions[i].copy(actor.g.position);seen[i].add(state.job);
  if(state.step?.round)seen[i].add('inspection');
  if(n%40===0)actor.g.traverse(o=>assert.ok(Number.isFinite(o.quaternion.length())))
 })
}
for(const [i,jobs] of [['rake','dump','valve','inspection'],['dip','test','inspection'],['kneel','tablet','inspection'],['shovel','tip'],['signal','look'],['harvest','gather','load']].entries()){
 for(const job of jobs)assert.ok(seen[i].has(job),i+' missing '+job)
}
const a=crew.roles[0].actor,home=a.g.position.clone();
crew.control(a);
for(let n=0;n<15;n++){a.g.position.x+=.05;crew.setPlayer(a.g.position);crew.animate(t+=1/60)}
crew.control(null);crew.setPlayer(null);
for(let n=0;n<60;n++)crew.animate(t+=1/60);
assert.ok(home.distanceTo(a.g.position)<.04);
const mesh=new T.InstancedMesh(new T.SphereGeometry(.1),mat,2);
for(const [i,z] of [-10,10].entries())mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,z));
const camera=new T.PerspectiveCamera(60,1,.01,100);
const visibility=plantVisibility({chem:{pools:{},root:{visible:true}}},[mesh]);
visibility.update(camera);assert.equal(mesh.count,1);assert.equal(mesh.instanceMatrix.array[14],-10);
camera.rotation.y=Math.PI;visibility.update(camera);assert.equal(mesh.instanceMatrix.array[14],10);
visibility.restore();assert.equal(mesh.count,2);assert.equal(mesh.instanceMatrix.array[14],-10);
console.log('PASS: continuous skinned waist, six shifts, recovery inspections, return to work and full camera reversal');
