import assert from 'node:assert/strict';
import {FlightCheck} from './flight-check.mjs';
import {visibleMolecules} from './flight-world.mjs';
import {Sphere,Matrix4,Frustum,InstancedMesh,BoxGeometry,MeshBasicMaterial} from './three.module.min.js';

const check=new FlightCheck();
check.arm();
check.frame(900);
check.sample({pose:'idle',x:0},999);
assert.equal(check.state,'waiting');
for(let i=0;i<=1520;i++){
 const hand={pose:i<500?'thrust':i<1000?'turn':'brake',x:i<750?-.4:.4};
 if(i%10===0)check.sample(hand,1000+i*10);
 if(i>0&&(i<300||i>310))check.frame(1000+i*10)
}
assert.equal(check.state,'complete');
assert.equal(check.passed,3);
assert.equal(check.longest,120);
assert.equal(check.smooth,15);
assert.match(check.label(17000,t=>t.split('|')[0]),/15\/15 s/);
assert.ok(check.minimum<100);
check.arm();check.cancel();check.sample({pose:'thrust'},20000);
assert.equal(check.state,'off');
assert.equal(check.passed,0);

const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),4);
for(const [i,x] of [-5,0,1.1,8].entries()){
 mesh.setMatrixAt(i,new Matrix4().makeScale(.05,.05,.05).setPosition(x,0,0))
}
visibleMolecules([{mesh}],new Frustum().setFromProjectionMatrix(new Matrix4()),new Sphere());
assert.equal(mesh.count,2);
assert.equal(mesh.instanceMatrix.array[12],0);
assert.ok(mesh.instanceMatrix.array[28]>1);
console.log('PASS: guided gesture test, slow frames, cancellation and camera-edge molecules');
