import assert from 'node:assert/strict';
import {drives,liveDrive,NEUTRAL,START} from './live-drive.mjs';
import {outcome} from './compare-model.mjs';
const v=(way,o={})=>{const s={...START,...o},r=outcome(way,s.flow,s);return{...s,residual:r.residual}};
// The start settings leave every picture as it was.
for(const way of [0,1,2]){const d=drives(v(way),way);assert.deepEqual(d,NEUTRAL(way));assert.equal(d.pace,1);assert.equal(d.dirt,0);assert.ok(Math.abs(d.murk)<1e-9)}
assert.equal(drives(v(1),1).engine,1);assert.equal(drives(v(0),0).escape,1);
// Each slider moves its own sign the right way, and stays in range at the ends.
for(const way of [0,1,2]){
 assert.ok(drives(v(way,{flow:1000}),way).pace>1.8);assert.ok(drives(v(way,{flow:50}),way).pace<.5);
 const dirty=drives(v(way,{cod:100000}),way),clean=drives(v(way,{cod:15000}),way);assert.equal(dirty.dirt,1);assert.equal(clean.dirt,-1);assert.ok(dirty.murk>.3&&clean.murk<-.3);
 for(const flow of [50,1000])for(const cod of [15000,100000])for(const capture of [0,100])for(const reuse of [0,80]){const d=drives(v(way,{flow,cod,capture,reuse}),way);for(const [k,x] of Object.entries(d))assert.ok(Number.isFinite(x)&&x>=-1&&x<=2.1,way+' '+k+' '+x);if(way&&!capture)assert.equal(d.engine,0);if(way&&capture===100)assert.equal(d.escape,0);if(!way)assert.ok(d.engine===0&&d.escape>0)}
}
// Flow does not make each litre dirtier in a closed plant; in the ponds more waste reaches the river.
assert.equal(drives(v(1,{flow:900}),1).murk,0);assert.ok(drives(v(0,{flow:900}),0).murk>.3);
// Clocks add up: no jump when the speed changes, and with the start settings they equal the time.
let s=v(1),held=false;const L=liveDrive({values:()=>s,way:()=>1,hold:()=>held});for(let t=0;t<2;t+=1/60)L.step(t);assert.ok(Math.abs(L.clock.water-2)<.03);
let was=L.clock.water;s=v(1,{flow:1000});L.step(2+1/60);assert.ok(L.clock.water-was<.06&&L.now.pace>1);for(let t=2;t<6;t+=1/60)L.step(t);assert.ok(Math.abs(L.now.pace-drives(s,1).pace)<.02);
held=true;for(let t=6;t<10;t+=1/60)L.step(t);assert.ok(Math.abs(L.now.pace-1)<.01);
console.log('live-drive.test.mjs ok');
