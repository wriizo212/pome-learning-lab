import assert from 'node:assert/strict';
import {classifyHand} from '../gesture/gesture-math.mjs';
import {HandPilot,Flight} from './flight.mjs';
import {Vector3} from './three.module.min.js';

// A synthetic tracker: 21 landmarks with capture times. No camera, video or person is involved.
const mcp=[[.28,-.92],[.06,-1],[-.16,-.94],[-.36,-.82]],lean=[.12,.02,-.08,-.2];
function shape(pose){
 const up={fist:0,aim:1,view:2,three:3,four:4,open:4,pinch:3}[pose],p=[[0,0]];
 if(pose==='open')p.push([.26,-.2],[.5,-.45],[.72,-.62],[.92,-.76]);
 else p.push([.24,-.2],[.4,-.42],[.34,-.6],[.12,-.68]);
 mcp.forEach(([x,y],i)=>{
  const long=[.4,.45,.41,.32][i];
  if(i<up){let q=[x,y];p.push(q);for(const k of [1,.62,.5]){q=[q[0]+Math.sin(lean[i])*long*k,q[1]-Math.cos(lean[i])*long*k];p.push(q)}}
  else p.push([x,y],[x*.95,y-.24],[x*.9,y-.02],[x*.85,y+.22])
 });
 if(pose==='pinch'){p[3]=[.5,-1.2];p[4]=[p[8][0]+.05,p[8][1]+.04]}
 return p
}
let seed=5;const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5);
export function hand(pose,{left=false,turn=0,size=.17,x=.5,y=.53,shake=0}={}){
 const c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180);
 const pts=shape(pose).map(([a,b])=>{if(left)a=-a;b+=.68;return {x:x+(a*c-b*s)*size+noise()*shake,y:y+(a*s+b*c)*size+noise()*shake,z:0}});
 return pts
}
// Samples at a steady rate with late, repeated and missing results mixed in.
export function trace(script,{rate=15,latency=60,...common}={}){
 const list=[];let t=0;
 for(const [seconds,pose,extra={}] of script){
  const n=Math.round(seconds*rate);
  for(let i=0;i<n;i++){t+=1000/rate;const u=i/Math.max(1,n-1),o={...common,...extra};for(const k of ['x','y','turn'])if(Array.isArray(o[k]))o[k]=o[k][0]+(o[k][1]-o[k][0])*u;list.push({taken:t,seen:t+latency,points:pose?hand(pose,o):null})}
 }
 return list
}
const wants={fist:0,aim:1,view:2,three:3,four:4,open:5};
let checked=0;
for(const left of [false,true])for(let turn=-40;turn<=40;turn+=10)for(const size of [.1,.17,.24])for(const [pose,count] of Object.entries(wants))for(let k=0;k<3;k++){
 const h=classifyHand(hand(pose,{left,turn,size,shake:size*.035}));assert.equal(h.count,count,pose+(left?' left':' right')+' turned '+turn+' size '+size);checked++
}
for(const left of [false,true])for(const turn of [-30,0,30])assert.ok(classifyHand(hand('pinch',{left,turn})).pinchRatio<.27,'pinch');
const play=(list,pilot=new HandPilot())=>{const fired=[];for(const s of list){const f=pilot.sample(s.points,s.seen,s.taken);if(f)fired.push(f)}return {pilot,fired}};
for(const left of [false,true])for(const rate of [8,15,20]){
 const o={left,rate,shake:.004};
 // One hold is one action, even when the tracker drops a frame in the middle or just after it.
 assert.deepEqual(play(trace([[.4,'fist'],[2.4,'view']],o)).fired,['view']);
 const gap=trace([[.4,'fist'],[.45,'view'],[1/rate,null],[.6,'view'],[1/rate,null],[1,'view']],o);
 if(1000/rate<170)assert.deepEqual(play(gap).fired,['view'],'a dropped frame neither cancels nor repeats the action at '+rate);
 if(1000/rate<170)assert.deepEqual(play(trace([[.95,'view'],[1/rate,null],[1.2,'view']],o)).fired,['view'],'a dropped frame after the action does not repeat it at '+rate);
 assert.deepEqual(play(trace([[1,'view'],[.6,null],[1,'view']],o)).fired,['view','view'],'a hand that left and returned may act again');
 assert.deepEqual(play(trace([[.5,'view'],[.3,'fist'],[.5,'view']],o)).fired,[],'the hold time is not shortened');
 // Hand still: trembling does not steer. Small deliberate moves do, smoothly.
 let pilot=new HandPilot(),worst=0;for(const s of trace([[2,'aim']],o)){pilot.sample(s.points,s.seen,s.taken);worst=Math.max(worst,Math.abs(pilot.x),Math.abs(pilot.y))}
 assert.ok(worst<.02,'tremor steers by '+worst.toFixed(3));
 pilot=new HandPilot();let last=0,jump=0;for(const s of trace([[.6,'aim'],[1.2,'aim',{x:[.5,.34]}],[.6,'aim',{x:.34}]],o)){pilot.sample(s.points,s.seen,s.taken);jump=Math.max(jump,Math.abs(pilot.x-last));last=pilot.x}
 assert.ok(last>.2&&last<.34,'small move steers '+last.toFixed(2));assert.ok(jump<.14,'without a jump '+jump.toFixed(2));
 // Loss of signal stops thrust at once and lets the craft coast, then control returns.
 const f=new Flight();f.begin(new Vector3(0,5,7),[[0,5,0]],true);let clock=0;const speeds=[];
 const list=trace([[1.5,'open'],[.8,null],[1,'open']],o);let i=0;
 while(clock<list.at(-1).seen){clock+=1000/60;while(i<list.length&&list[i].seen<=clock){f.hand.sample(list[i].points,list[i].seen,list[i].taken);i++}f.step(1/60,clock);speeds.push(f.speed)}
 const at=ms=>speeds[Math.min(speeds.length-1,Math.floor(ms*.06))];
 assert.ok(at(1450)>1.7,'flying');assert.ok(at(2300)<at(1450)*.35,'coasts down without a signal');assert.ok(at(3300)>1.5,'control returns');
 for(let k=1;k<speeds.length;k++)assert.ok(Math.abs(speeds[k]-speeds[k-1])<.16,'no jolt when the signal drops or returns')
}
// Late, repeated and out-of-order results are ignored. A stalled stream stops the craft.
const p=new HandPilot();p.sample(hand('open'),1000,950);p.sample(hand('open'),1030,1010);assert.equal(p.thrust,1);
p.sample(hand('four'),1060,960);p.sample(hand('four'),1070,970);assert.equal(p.pose,'thrust','older frames cannot reverse the craft');
p.sample(hand('open'),2000,1200);assert.equal(p.thrust,0,'a result that arrives 0.8 s late does not steer');
p.sample(hand('open'),2100,2050);p.sample(hand('open'),2160,2110);assert.equal(p.thrust,1);p.expire(2600);assert.equal(p.thrust,0);
console.log('PASS: '+checked+' synthetic hands (left, right, turned ±40°, three sizes), dropped, late and repeated samples, one action per hold.');
