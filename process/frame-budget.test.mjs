import assert from 'node:assert/strict';
import {frameBudget} from './frame-budget.mjs';

globalThis.window={devicePixelRatio:1};
globalThis.document={hidden:false};
let ratio=0;
const budget=frameBudget({
 shadowMap:{},
 domElement:{clientWidth:1000,clientHeight:600},
 getContext:()=>({}),
 setPixelRatio:value=>{ratio=value}
});
let t=Math.ceil(performance.now())+5000;
function frame(ms){t+=ms;budget.tick(t);budget.end()}
function smooth(){for(let i=0;i<60;i++)frame(i%3===0?16:17)}
function uneven(){
 // Still 60 frames per second, but five intervals miss a refresh.
 for(let i=0;i<5;i++){frame(35);for(let j=0;j<11;j++)frame(15)}
}
budget.flight(true,false);
frame(0);smooth();
budget.flight(true,true);
assert.equal(ratio,1);
frame(100);for(let i=0;i<50;i++)frame(18);
assert.equal(ratio,1,'one startup delay should not resize the buffer');
uneven();
assert.equal(ratio,.92,'repeated missed refreshes while tracking should lower 3D load');
for(let i=0;i<9;i++)smooth();
assert.equal(ratio,.92);
smooth();
assert.equal(ratio,.98,'restore detail gradually after sustained smooth rendering');
budget.flight(false,false);
assert.equal(ratio,1,'restore the normal process model');
const gl={
 QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,getExtension:()=>({}),
 createQuery:()=>({}),beginQuery(){},endQuery(){},deleteQuery(){},
 getParameter:()=>false,getQueryParameter:(_,key)=>key===1?true:24000000
};
const sizes=[];
const busy=frameBudget({
 shadowMap:{},domElement:{clientWidth:1000,clientHeight:600},
 getContext:()=>gl,setPixelRatio:r=>sizes.push(r)
});
busy.flight(true,false);
function tick(ms){t+=ms;busy.tick(t);busy.end()}
for(let i=0;i<18;i++)tick(17);
assert.deepEqual(sizes,[1],'GPU time alone is insufficient to cut resolution');
for(let i=0;i<5;i++)tick(31);
assert.equal(sizes.length,2,'respond in less than a second to repeat GPU overload');
for(let i=0;i<25;i++)tick(30);
assert.equal(sizes.length,2,'avoid repeated buffer allocations during the cooldown');
busy.flight(false,false);
assert.equal(sizes.at(-1),1);
console.log('Adventure frame pacing OK');
