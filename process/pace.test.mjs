import assert from 'node:assert/strict';
const said=[];globalThis.window={devicePixelRatio:1,dispatchEvent:e=>said.push(e.detail)};globalThis.document={hidden:false};
const {paceProbe,paceLimited}=await import('./pace.mjs');
let t=1000;
// Runs one second of frames; idle is the gap while nothing is drawn.
function second(p,gap,idle=gap){let n=0,skipped=0;const from=t;while(t-from<1000){const skip=skipped>0&&skipped<7;t+=skip?idle:gap;n++;skipped=p.frame(t)?skipped+1:0}p.second(t,n*1000/(t-from))}
const p=paceProbe();
second(p,16.7);second(p,16.7);assert.equal(paceLimited(),false);
// Heavy scene: 33 ms while drawing, 16.7 ms as soon as it rests. Not a browser limit.
for(let i=0;i<4;i++)second(p,33.3,16.7);
assert.equal(paceLimited(),false,'a heavy scene is not a browser limit');assert.deepEqual(said,[]);
// Uneven frames are never tested.
t+=181000;p.stop();let skips=0;for(let i=0;i<200;i++){t+=i%2?20:50;if(p.frame(t))skips++;if(i%28===27)p.second(t,28)}
assert.equal(skips,0,'an uneven scene is not paused');
// Browser limit: 33 ms even at rest.
t+=181000;for(let i=0;i<4;i++)second(p,33.3);
assert.equal(paceLimited(),true);assert.deepEqual(said,[true]);
// While it lasts the picture is not paused again.
skips=0;for(let i=0;i<3000;i++){t+=33.3;if(p.frame(t))skips++;if(i%30===29)p.second(t,30)}
assert.equal(skips,0);
// Charger plugged in.
second(p,16.7);second(p,16.7);assert.equal(paceLimited(),false);assert.deepEqual(said,[true,false]);
console.log('pace ok');
