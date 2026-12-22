import assert from 'node:assert/strict';
import {Flight,HandPilot} from './flight.mjs';
import {launch,route} from './voyage.mjs';
import {Vector3} from './three.module.min.js';

// Synthetic 21-landmark input, including bent fingers. No device or video is required.
function pose(n,shift=0){
 const pt=(x,y)=>({x:x+shift,y});
 const p=[pt(.5,.65),pt(.46,.61),pt(.42,.58),pt(.36,.56),n===5?pt(.29,.54):pt(.51,.56)];
 for(let j=0;j<4;j++){
  const x=.425+.05*j;
  p.push(pt(x,.49),pt(x,.41),pt(x,.35),pt(x,j<n?.26:.54))
 }
 return p
}
const hand=new HandPilot();
for(const [n,name] of ['brake','turn','view','boost','reverse','thrust'].entries()){
 hand.sample(pose(n),n*120);hand.sample(pose(n),n*120+25);assert.equal(hand.pose,name)
}
assert.equal(hand.thrust,1);hand.expire(1050);assert.equal(hand.thrust,0);
const stable=new HandPilot();
for(const [i,count] of [5,4,5,3,5,4].entries()){
 stable.sample(pose(count),i*66);assert.equal(stable.pose,'thrust')
}
stable.sample(pose(4),396);assert.equal(stable.pose,'reverse');
stable.sample(pose(0),462);assert.equal(stable.pose,'brake');
stable.sample(pose(5),528);stable.sample(null,594);assert.equal(stable.thrust,0);
hand.sample(pose(2),1100);assert.equal(hand.sample(pose(2),1800),'view');
assert.equal(hand.sample(pose(2),2600),undefined);
const pinch=pose(3);pinch[4]=pinch[8];
hand.sample(pinch,3000);assert.equal(hand.sample(pinch,3700),'lock');
hand.sample(null,3800);assert.equal(hand.pose,'idle');
const ship=new Flight();
ship.begin(new Vector3(0,3,5),[[0,3,0]],true);
ship.hand.sample(pose(5,-.21),100);
ship.step(.05,110);assert.ok(ship.speed>0&&ship.yaw>0);
assert.ok(ship.handX<ship.hand.x,'render interpolates rather than stepping to a new hand position');
ship.hand.sample(pose(0),160);ship.step(.05,165);assert.ok(ship.speed<.17);
assert.equal(ship.handX,0,'closed fist must also stop steering');
const responses=[8,12,15].map(rate=>{
 const f=new Flight();f.begin(new Vector3(0,3,5),[[0,3,0]],true);
 f.hand.sample(pose(1),0);
 for(let i=1;i<=rate;i++)f.hand.sample(pose(1,-.2),i*500/rate);
 return f.hand.x
});
assert.ok(Math.max(...responses)-Math.min(...responses)<.001,'response is independent of sampling cadence');
ship.hand.sample(pose(5,.28),200);ship.step(.03,205);
ship.step(.03,700);assert.equal(ship.handX,0,'stalled video clears steering');
ship.clear();ship.keys.add('KeyE');
for(let i=0;i<100;i++)ship.step(.05,i*50);
assert.ok(ship.p.y<=8.5&&ship.p.y>8.3);
for(const hz of [20,60,120]){
 let at=launch[0];
 for(const stop of route){
  ship.begin(new Vector3(...at),[...(stop.via||[]),stop.cam],false);ship.keys.add('KeyW');
  let dock=false;
  for(let frame=0;frame<hz*12;frame++){
   if(ship.step(1/hz,frame*1000/hz)==='dock'){dock=true;break}
  }
  assert.ok(dock,'Reach '+stop.title+' at '+hz+' simulation steps per second');at=stop.cam
 }
}
// F65: the same stick movement must trace the same path at every rate.
const rates=[20,60,120];
function fly(hz,plan,free=true,at=[0,5,6]){
 const f=new Flight();f.begin(new Vector3(...at),[[0,5,0]],free);
 let t=0;for(const [seconds,...keys] of plan){f.keys.clear();for(const k of keys)f.keys.add(k);for(let i=0;i<Math.round(seconds*hz);i++)f.step(1/hz,(t+=1/hz)*1000)}
 return f
}
const trip=[[1,'KeyW'],[.6,'KeyW','ArrowRight'],[.5,'KeyW','ShiftLeft'],[.5],[.25,'Space']];
const ends=rates.map(hz=>fly(hz,trip));
for(const f of ends){assert.ok(f.p.distanceTo(ends[2].p)<.12,'path differs by '+f.p.distanceTo(ends[2].p).toFixed(3));assert.ok(Math.abs(f.yaw-ends[2].yaw)<.02);assert.ok(f.speed<.1,'brake stops the craft')}
for(const hz of rates){
 const early=fly(hz,[[.2,'KeyW']]),late=fly(hz,[[1.5,'KeyW']]),glide=fly(hz,[[1.5,'KeyW'],[.5]]),rest=fly(hz,[[1.5,'KeyW'],[4]]),stop=fly(hz,[[1.5,'KeyW'],[.3,'Space']]);
 assert.ok(early.speed>.6&&early.speed<1.4,'builds speed gradually');assert.ok(late.speed>2&&late.speed<=2.15);
 assert.ok(glide.speed>.5&&glide.speed<1.1,'glides after release');assert.ok(rest.speed<.01,'and comes to rest');assert.ok(stop.speed<.05,'brake is quicker');
 const drift=late.p.distanceTo(rest.p);assert.ok(drift>.7&&drift<1.2,'glide of '+drift.toFixed(2));
 // Site boundary: slows, stays inside, asks for help, then recovers into clear air.
 const wall=fly(hz,[[8,'KeyW']],true,[0,5,-2]);
 assert.ok(wall.p.z<=10&&wall.p.z>9.8,'stops at the boundary '+wall.p.z);assert.ok(wall.edge>.9&&wall.stuck>1.4,'boundary is reported');
 const before=wall.p.clone();wall.recover();assert.ok(wall.p.z<before.z-.4,'recovers inside the site');assert.equal(wall.speed>0&&wall.v.length()>0,false);
 wall.keys.clear();wall.step(1/hz,9e6);assert.ok(wall.edge<.2&&!wall.bump);
 // Digester wall: one knock is reported once, and the hull never passes through.
 const f=new Flight();f.begin(new Vector3(-1.4,2,-4),[[-1.4,2,0]],true);f.keys.add('KeyW');let hits=0;
 for(let i=0;i<hz*2.5;i++){f.step(1/hz,i*1000/hz);if(f.hit>.5)hits++}
 assert.ok(f.p.z<-1.3,'stays outside the tank');assert.ok(hits>=1&&hits<=2,'reported '+hits+' hard knocks');assert.ok(f.stuck>.5);
 // View switch takes about 0.4 s, is monotonic, and does not flicker near a wall.
 const camera={position:new Vector3(),rotation:{set(){}},fov:63,updateProjectionMatrix(){}};
 const v=new Flight();v.begin(new Vector3(0,5,6),[[0,5,0]],true);v.step(1/hz,0);assert.equal(v.place(camera,false,1/hz,false),0);
 let last=0,n=0;while(last<1&&n<hz){const m=v.place(camera,true,1/hz,false);assert.ok(m>=last);last=m;n++}
 assert.ok(n/hz>.35&&n/hz<.56,'switch took '+(n/hz).toFixed(2));assert.ok(camera.position.distanceTo(v.p)<.001);
 assert.equal(v.place(camera,false,1/hz,true),0,'reduced motion cuts');
 // Leaving and starting again clears speed, spin, camera and recovery points.
 v.keys.add('KeyW');v.keys.add('ArrowLeft');for(let i=0;i<hz;i++)v.step(1/hz,i*1000/hz);
 v.begin(new Vector3(0,3,5),[[0,3,0]],true);
 assert.deepEqual([v.speed,v.spinX,v.spinY,v.bank,v.rpm,v.stuck,v.home.length,v.mix,v.lag],[0,0,0,0,0,0,0,null,null]);
 v.step(1/hz,1);assert.ok(v.v.length()===0&&Math.abs(v.yaw)<.001)
}
console.log('PASS: same path, glide, brake, boundary, recovery, view switch and re-entry at 20, 60 and 120 steps per second.');
console.log('PASS: hand input, signal loss, braking, boundaries and all 8 flight legs at three simulation rates.');
