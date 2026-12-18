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
console.log('PASS: six shifts, recovery inspections, return to work and full camera reversal');
