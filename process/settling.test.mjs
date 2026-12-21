import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import * as T from './three.module.min.js';
import {volume,verdict,lines,scenarios,pairCase} from './settling-state.mjs';
import gloves from './glove-mesh.mjs';
import {level} from './settling-model.mjs';
import {doorwayDrawList} from './reactor-visibility.mjs';
import {X,Y,Z} from './lab-plan.mjs';

for(const [positions,triangles] of Object.values(gloves)){
 const pos=Buffer.from(positions,'base64'),ix=Buffer.from(triangles,'base64');
 assert.equal(pos.length%6,0);assert.equal(ix.length%6,0);
 for(let j=0;j<ix.length;j+=2)assert.ok(ix.readUInt16LE(j)<pos.length/6)
}
const pairs=new Set();
for(let i=0;i<6;i++){
 const {left,right,correct,gap,slot,options}=pairCase(i);
 pairs.add([left.name,right.name].sort().join(''));
 assert.equal(correct,left.end<right.end?0:1);
 assert.equal(Math.abs(volume(left,30)-volume(right,30)),gap);
 assert.equal(options[slot],gap);assert.equal(new Set(options).size,3);
 assert.deepEqual(pairCase(i+6),pairCase(i))
}
assert.equal(pairs.size,6);
for(const s of scenarios){
 assert.equal(volume(s,0),1000);assert.equal(volume(s,30),s.end);
 let prev=1000;
 for(let k=1;k<=300;k++){
  const next=volume(s,k/10);
  assert.ok(next<prev&&next>=s.end);
  assert.ok(level(next)<level(prev));prev=next
 }
 for(let mark=0;mark<=1000;mark+=50){
  assert.equal(verdict(s,29.9,mark),'wait');
  assert.equal(verdict(s,30,mark),mark===s.end?'ok':mark<s.end?'raise':'lower')
 }
}
for(const i of lines.keys())assert.ok(statSync(new URL('./cast/settle-'+i+'.mp3',import.meta.url)).size>8000);

const scene=new T.Scene(),eye=new T.PerspectiveCamera(),lab={isolated:false,open:.1,aperture:.08};
const renderer={shadowMap:{enabled:true,needsUpdate:false}};
const geo=new T.SphereGeometry(.1,12,6),mat=new T.MeshStandardMaterial();
const objects=[];
for(let i=-10;i<=10;i++){
 const o=new T.Mesh(geo,mat);o.position.set(X+i,Y+1,Z-3);scene.add(o);objects.push(o)
}
scene.updateMatrixWorld();doorwayDrawList(scene,eye,lab);
const test=()=>scene.onBeforeRender(renderer,scene,eye);
const restore=()=>scene.onAfterRender(renderer,scene,eye);
eye.position.set(X,Y+1,Z+1.5);
objects[0].visible=false;objects[1].castShadow=true;
test();
assert.equal(objects[10].visible,true);assert.equal(objects[1].visible,false);restore();
assert.equal(objects[0].visible,false);assert.ok(objects.slice(1).every(o=>o.visible));
renderer.shadowMap.needsUpdate=true;test();
assert.ok(objects[1].visible);assert.equal(objects[2].visible,false);restore();
renderer.shadowMap.needsUpdate=false;
for(let i=0;i<=20;i++){
 lab.aperture=i/20;
 for(const dx of [-1.5,0,1.5]){
  eye.position.x=X+dx;test();
  for(let j=-10;j<=10;j++){
   const xAtDoor=(2*dx+j)/3;
   if(Math.abs(xAtDoor)<=lab.aperture*.97)assert.ok(objects[j+10].visible)
  }
  restore()
 }
}
eye.position.z=Z-.5;test();assert.ok(objects.slice(1).every(o=>o.visible));restore();
console.log('PASS: glove mesh, six pairs, four settling curves, marker feedback, audio, door sight lines, shadow passes and scene restoration');
