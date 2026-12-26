import test from 'node:test';import assert from 'node:assert/strict';
import {dip,ease,TIMES,NAMES} from './daylight.mjs';import {pose,settle,TIME} from './opening.mjs';
test('the sun is out of sight at the moment it moves, and full at both ends',()=>{assert.equal(dip(0),1);assert.equal(dip(1),1);assert.equal(dip(.5),0);assert.equal(ease(0),0);assert.equal(ease(1),1)});
test('every time of day has a name in two languages',()=>{for(const id of TIMES)assert.match(NAMES[id],/^[^|]+\|[^|]+$/)});
test('the opening ends exactly at the usual view and never jumps',()=>{const to={yaw:.2,pitch:.45,dist:14},shot={yaw:.8,pitch:-.2,far:.4};assert.deepEqual(pose(TIME,to,shot),to);let last=pose(0,to,shot);assert.ok(Math.abs(last.dist-19.6)<1e-9);for(let t=0;t<=TIME;t+=1/60){const p=pose(t,to,shot);assert.ok(Math.abs(p.yaw-last.yaw)<.02&&p.dist<=last.dist+1e-9);last=p}assert.equal(settle(0),1);assert.equal(settle(1),0)});
