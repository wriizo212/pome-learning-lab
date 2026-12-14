import {Vector3,MathUtils} from './three.module.min.js';
import {classifyHand,HoldGate} from '../gesture/gesture-math.mjs';
const {clamp,damp}=MathUtils;
const rad=Math.PI/180;
const dead=v=>Math.sign(v)*clamp((Math.abs(v)-.085)/.28,0,1);
const toward=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

// Flight commands expire even if the media stream stalls with a palm in view.
export class HandPilot{
 constructor(){this.gate=new HoldGate(670);this.reset()}
 reset(){this.gate.reset();this.at=-Infinity;this.pending=null;this.pose='idle';this.x=this.y=0;this.thrust=0;this.progress=0}
 sample(points,now){
  const h=classifyHand(points);
  if(!h){this.reset();return}
  let pose=h.count===0?'brake':h.pinchRatio<.27?'lock':h.count===5?'thrust':h.count===4?'reverse':h.count===3?'boost':h.count===2?'view':'turn';
  // A single miscount of the thumb must not reverse the ship or fire a boost.
  // Confirm changes between thrust modes on the next sample. Braking, aiming
  // and missing landmarks always bypass this filter.
  if(this.thrust&&pose!==this.pose&&['boost','thrust','reverse'].includes(pose)&&now-this.at<210&&this.pending!==pose){
   this.pending=pose;pose=this.pose
  }else this.pending=null;
  const k=now-this.at>350?1:1-Math.exp(-(now-this.at)/83);
  this.x+=(dead(.5-h.palm.x)-this.x)*k;this.y+=(dead(.53-h.palm.y)-this.y)*k;
  this.at=now;this.pose=pose;
  this.thrust=pose==='thrust'||pose==='boost'?1:pose==='reverse'?-.6:0;
  const hold=this.gate.update(pose==='view'||pose==='lock'?pose:null,now);
  this.progress=hold.progress;if(hold.fire)return pose
 }
 expire(now){if(this.pose!=='idle'&&now-this.at>420)this.reset()}
}

// Hull clearance against solid tank backs, keeping the cutaway mouths open for entry.
const boxes=[[-5.7,-3.4,-.03,1.86,1.18],[.38,3.22,-.74,1.73,1.2],[2.02,4.39,-2.7,-1.2,.58]];
function solid(x,y,z){
 if(y<4.02){
  const r=Math.hypot(x+1.4,z);
  if(r<1.40&&(y<1.03||y>3.62||(r>1.10&&z<.58)))return true
 }
 if(y<1.22&&Math.hypot(x-4.75,z-.7)<.85&&z<.9)return true;
 for(const [l,r,b,f,h] of boxes){
  if(y<h&&x>l&&x<r&&z>b&&z<f&&(y<.38||x<l+.13||x>r-.13||z<b+.15))return true
 }
 return false
}
export class Flight{
 constructor(){
  this.p=new Vector3();this.v=new Vector3();this.dir=new Vector3();this.goal=new Vector3();
  this.tmp=new Vector3();this.delta=new Vector3();this.chase=new Vector3();
  this.yaw=this.pitch=this.bank=this.turn=0;this.keys=new Set();this.hand=new HandPilot();
  this.stick={x:0,y:0};this.clear()
 }
 clear(){
  this.keys.clear();this.hand.reset();this.stick.x=this.stick.y=0;
  this.v.setScalar(0);this.turn=this.bank=this.speed=this.bump=this.handX=this.handY=0;this.boost=false;
 }
 begin(pos,points,free){
  this.clear();this.free=free;this.p.copy(pos);this.points=points;this.gate=0;
  this.goal.set(...points[0]);this.align()
 }
 align(){
  const d=this.delta.subVectors(this.goal,this.p);
  this.yaw=Math.atan2(d.x,-d.z);this.pitch=clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-1.34,1.34)
 }
 look(dx,dy){this.yaw+=dx;this.pitch=clamp(this.pitch+dy,-1.4,1.4);this.turn=clamp(this.turn+dx*3,-1,1)}
 step(dt,now){
  const h=this.hand;h.expire(now);
  const key=k=>Number(this.keys.has(k)),stick=this.stick;
  const steering=!!h.thrust||h.pose==='turn';
  // Smooth at render frequency, independent of camera cadence. Brake and tracking
  // loss bypass the steering filter so a stale measurement cannot keep turning.
  this.handX=steering?damp(this.handX,h.x,18,dt):0;
  this.handY=steering?damp(this.handY,h.y,18,dt):0;
  const yaw=key('ArrowRight')-key('ArrowLeft')+this.handX;
  const tilt=key('ArrowUp')-key('ArrowDown')+this.handY;
  const advance=clamp(key('KeyW')-key('KeyS')+stick.y+h.thrust,-1,1);
  const slide=clamp(key('KeyD')-key('KeyA')+stick.x,-1,1),lift=key('KeyE')-key('KeyQ');
  const brake=key('Space')||h.pose==='brake';
  this.boost=!!(key('ShiftLeft')||key('ShiftRight')||h.pose==='boost')&&!brake;
  const d=this.delta.subVectors(this.goal,this.p),range=d.length();
  this.turn*=Math.exp(-dt*5);
  if(!brake){
   this.look(yaw*dt*1.68,tilt*dt*1.17);
   // Small approach correction only when a pilot has already pointed into a gate.
   if(!this.free&&advance>0&&!yaw&&!tilt&&!slide&&!lift&&Math.abs(this.turn)<.045){
    const dx=toward(this.yaw,Math.atan2(d.x,-d.z)),dy=Math.atan2(d.y,Math.hypot(d.x,d.z))-this.pitch;
    if(Math.hypot(dx,dy)<.28){const a=1-Math.exp(-6*dt);this.yaw+=dx*a;this.pitch+=dy*a}
   }
  }
  const c=Math.cos(this.yaw),s=Math.sin(this.yaw),cp=Math.cos(this.pitch);
  this.dir.set(s*cp,Math.sin(this.pitch),-c*cp);
  const target=this.tmp.copy(this.dir).multiplyScalar(advance);
  target.x+=slide*c;target.z+=slide*s;target.y+=lift;
  const max=this.boost?4.3:2.15;
  target.clampLength(0,1).multiplyScalar(brake?0:max);
  this.v.lerp(target,1-Math.exp(-dt*(brake?24:target.lengthSq()?5.4:8)));
  this.bank=damp(this.bank,clamp(-slide*.46-this.turn*.53,-.68,.68),6,dt);
  this.bump=Math.max(0,this.bump-dt);
  const steps=Math.max(1,Math.ceil(this.v.length()*dt/.065));
  for(let i=0;i<steps;i++){
   for(const axis of ['y','x','z']){
    const old=this.p[axis],value=old+this.v[axis]*dt/steps;
    this.p[axis]=axis==='y'?clamp(value,.41,8.5):clamp(value,-10,10);
    if(this.p[axis]!==value||solid(this.p.x,this.p.y,this.p.z)){
     this.p[axis]=old;this.v[axis]=0;this.bump=.36
    }
   }
  }
  this.speed=this.v.length();this.distance=this.p.distanceTo(this.goal);
  if(this.free)return;
  const final=this.gate===this.points.length-1;
  if(Math.min(this.distance,range)<(final?.39:.52)){
   if(final)return 'dock';
   this.goal.set(...this.points[++this.gate]);this.align();this.v.multiplyScalar(.27);
   return 'gate'
  }
 }
 place(camera,first,dt,reduce){
  // Keep the follow camera from backing through reactor walls or under the ground.
  const offset=this.tmp.copy(this.dir).multiplyScalar(-.87);offset.y+=.24;
  let fraction=1;
  if(!first)for(let i=1;i<=14;i++){
   const p=this.chase.copy(this.p).addScaledVector(offset,i/14);
   if(solid(p.x,p.y,p.z)||p.y<.27){fraction=(i-1)/14;break}
  }
  const cockpit=first||fraction<.44;
  camera.position.copy(this.p);
  if(!cockpit)camera.position.addScaledVector(offset,fraction);
  camera.rotation.set(this.pitch-(cockpit?0:.074),-this.yaw,reduce?0:this.bank*.125,'YXZ');
  const fov=damp(camera.fov,63+(reduce?0:this.speed*2.8),5,dt);
  if(Math.abs(fov-camera.fov)>.006){camera.fov=fov;camera.updateProjectionMatrix()}
  return cockpit
 }
}
