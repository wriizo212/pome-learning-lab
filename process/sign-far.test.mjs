import test from 'node:test';import assert from 'node:assert/strict';import {rows,wantsFull,NEAR,BACK} from './sign-far.mjs';
test('two words stand in two rows, one word in one',()=>{assert.deepEqual(rows('TITIK SAMPEL'),['TITIK','SAMPEL']);assert.deepEqual(rows('BAHAYA'),['BAHAYA']);assert.deepEqual(rows('RUANG TERKURUNG SEMPIT'),['RUANG TERKURUNG','SEMPIT'])});
test('the board does not flicker between its two pictures',()=>{assert.ok(BACK<NEAR);assert.equal(wantsFull(NEAR-1,false),false);assert.equal(wantsFull(NEAR-1,true),true);assert.equal(wantsFull(BACK-1,true),false)});
