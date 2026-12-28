import assert from 'node:assert/strict';
import {levelFor,largest,LIMITS} from './sized-detail.mjs';
// The size on the screen picks the shape, and the best level allowed is never passed.
assert.equal(levelFor(12,'s'),'s');assert.equal(levelFor(25,'s'),'m');assert.equal(levelFor(40,'s'),'h');assert.equal(levelFor(200,'s'),'x');
assert.equal(levelFor(200,'s','h'),'h');assert.equal(levelFor(200,'x','l'),'l');
// Near a limit the level stays what it was.
for(const k of ['m','h','x']){const at=LIMITS[k];assert.equal(levelFor(at*.93,k),k);assert.notEqual(levelFor(at*.8,k),k);assert.notEqual(levelFor(at*.93,'s'),k)}
// A ball of radius 1 at distance 10, 90 degrees high view, 1000 pixels: 2/20 of the height.
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],at=(x,y,z,s=1)=>[s,0,0,0,0,s,0,0,0,0,s,0,x,y,z,1],camera={matrixWorld:{elements:I},projectionMatrix:{elements:[1,0,0,0,0,1]}},world={elements:I};
assert.ok(Math.abs(largest(at(0,0,-10),1,1,world,camera,1000)-100)<1e-6);
assert.ok(Math.abs(largest([...at(0,0,-40),...at(0,0,-10,.5)],2,1,world,camera,1000)-50)<1e-6);
assert.equal(largest(at(0,0,-10),0,1,world,camera,1000),0);
console.log('PASS: detail follows the size on the screen, holds near a limit and keeps to the level allowed');
