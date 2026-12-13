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
 hand.sample(pose(n),n*120);assert.equal(hand.pose,name)
}
assert.equal(hand.thrust,1);hand.expire(1050);assert.equal(hand.thrust,0);
hand.sample(pose(2),1100);assert.equal(hand.sample(pose(2),1800),'view');
assert.equal(hand.sample(pose(2),2600),undefined);
const pinch=pose(3);pinch[4]=pinch[8];
hand.sample(pinch,3000);assert.equal(hand.sample(pinch,3700),'lock');
hand.sample(null,3800);assert.equal(hand.pose,'idle');
const ship=new Flight();
ship.begin(new Vector3(0,3,5),[[0,3,0]],true);
ship.hand.sample(pose(5,-.21),100);
ship.step(.05,110);assert.ok(ship.speed>0&&ship.yaw>0);
ship.hand.sample(pose(0),160);ship.step(.05,165);assert.ok(ship.speed<.17);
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
console.log('PASS: hand input, signal loss, braking, boundaries and all 8 flight legs at three simulation rates.');
