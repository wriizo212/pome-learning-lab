import assert from 'node:assert/strict';
import {tankView} from './tank-view.mjs';
import {plantVisibility} from './reactor-visibility.mjs';
import * as T from './three.module.min.js';
const wall=tankView();wall.add(0,0,2,2,2);
const ball=(x,y,z,r=.05)=>({center:{x,y,z},radius:r});
wall.set({x:0,y:1,z:4},false);
assert.ok(wall.hidden(ball(0,1,0)));
assert.ok(!wall.hidden(ball(0,1,1.4)));
assert.ok(!wall.hidden(ball(0,1,1.03,.075)));
assert.ok(!wall.hidden(ball(0,2.29,0,.19)));
wall.set({x:0,y:1,z:4},true);
assert.ok(!wall.hidden(ball(0,1,0)));
assert.ok(wall.hidden(ball(0,1,-2)));
wall.set({x:0,y:1,z:0},true);
assert.ok(!wall.hidden(ball(0,1,3)));
assert.ok(!wall.hidden(ball(.45,1,.8)));
assert.ok(wall.hidden(ball(2.8,1,0)));
let rays=0;
// Every test sphere with a point seen through the exposed front must survive.
for(const x of [-.95,0,.95])for(const y of [.12,1,1.89])for(const z of [2,4,9]){
 wall.set({x,y,z},true);
 for(let k=0;k<20;k++){
  const t=k/19;
  const outline=ball(-.98+1.96*t,1.955-.2*t,0,.12);
  assert.ok(!wall.hidden(outline));rays++
 }
}
const camera=new T.PerspectiveCamera(50,1,.1,100);
camera.position.set(0,1,4);camera.lookAt(0,1,0);
const mesh=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial(),4);
const poses=[0,2,3,2.3],matrix=new T.Matrix4();
function restore(){
 mesh.count=poses.length;
 poses.forEach((z,i)=>mesh.setMatrixAt(i,matrix.makeScale(.02,.02,.02).setPosition(0,1,z)))
}
let cut=false;
const vis=plantVisibility({chem:{root:{visible:true},pools:{h2o:{mesh}}}},[],null,wall,()=>cut);
restore();vis.update(camera);assert.equal(mesh.count,3);
mesh.getMatrixAt(0,matrix);assert.equal(matrix.elements[14],2);
cut=true;restore();vis.update(camera);assert.equal(mesh.count,4);
console.log('PASS: '+rays+' exposed sightlines, partial spheres, opaque concrete and immediate cutaway recovery');
