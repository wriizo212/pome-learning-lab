import {Vector3,MathUtils} from './three.module.min.js';
import {classifyHand,HoldGate} from '../gesture/gesture-math.mjs';
const {clamp,damp}=MathUtils;
const rad=Math.PI/180;
const dead=v=>Math.sign(v)*clamp((Math.abs(v)-.085)/.28,0,1);
const toward=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

// Flight commands expire even if the media stream stalls with a palm in view.
export class HandPilot{
 constructor(){this.gate=new HoldGate(670);this.reset()}
 reset(){this.gate.reset();this.at=this.taken=-Infinity;this.gone=null;this.missed=0;this.every=66;this.pending=null;this.pose='idle';this.x=this.y=0;this.thrust=0;this.progress=0}
 // Thrust and steering stop at once, but a frame or two without a hand neither
 // restarts a hold nor lets a finished one act a second time.
 pause(taken){this.gone??=taken;this.gate.pause(taken);this.pending=null;this.pose='idle';this.thrust=0}
 // `taken` is when the camera saw the hand, `now` when the result arrived.
 // Steering and hold times follow the first, so a slow result cannot stretch them.
 sample(points,now,taken=now){
  if(taken<=this.taken)return;
  if(now-taken>650){this.reset();return}
  // A slow device sends fewer samples, so one lost sample can be a long gap. A
  // single miss is bridged for up to 0.9 s. Two or more in a row count as gone.
  const brief=this.missed>1?clamp(this.every*2.2,170,420):900;
  const h=classifyHand(points);
  if(!h){this.missed++;this.pause(taken);if(this.missed>1&&taken-this.gone>clamp(this.every*2.2,170,420))this.reset();this.taken=taken;return}
  if(this.gone!==null){if(taken-this.gone>brief)this.reset();else this.gate.resume(taken);this.gone=null}
  this.missed=0;
  const gap=taken-this.taken;this.taken=taken;if(gap<900)this.every+=(gap-this.every)*.2;
  let pose=h.count===0?'brake':h.pinchRatio<.27?'lock':h.count===5?'thrust':h.count===4?'reverse':h.count===3?'boost':h.count===2?'view':'turn';
  // A single miscount of the thumb must not reverse the ship or fire a boost.
  // Confirm changes between thrust modes on the next sample. Braking, aiming
  // and missing landmarks always bypass this filter.
  if(this.thrust&&pose!==this.pose&&['boost','thrust','reverse'].includes(pose)&&gap<210&&this.pending!==pose){
   this.pending=pose;pose=this.pose
  }else this.pending=null;
  // Slow drift is smoothed more, a quick move less. Fixed small steps keep the
  // response the same at any camera rate.
  const wx=dead(.5-h.palm.x),wy=dead(.53-h.palm.y);
  if(gap>350){this.x=wx;this.y=wy}
  else for(let left=gap;left>0;left-=4){
   const far=Math.hypot(wx-this.x,wy-this.y),k=1-Math.exp(-Math.min(4,left)/(112-62*Math.min(1,far/.45)));
   this.x+=(wx-this.x)*k;this.y+=(wy-this.y)*k
  }
  this.at=now;this.pose=pose;
  this.thrust=pose==='thrust'||pose==='boost'?1:pose==='reverse'?-.6:0;
  const hold=this.gate.update(pose==='view'||pose==='lock'?pose:null,taken);
  this.progress=hold.progress;if(hold.fire)return pose
 }
 expire(now){if(this.at>-Infinity&&now-this.at>clamp(this.every*2.6,420,900))this.reset()}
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
  this.back=new Vector3();this.shake=new Vector3();this.home=[];
  this.yaw=this.pitch=this.bank=this.turn=0;this.keys=new Set();this.hand=new HandPilot();
  this.stick={x:0,y:0};this.clear()
 }
 clear(){
  this.keys.clear();this.hand.reset();this.stick.x=this.stick.y=0;
  this.v.setScalar(0);this.turn=this.bank=this.speed=this.bump=this.handX=this.handY=0;this.boost=false;
  this.spinX=this.spinY=this.rpm=this.squat=this.edge=this.stuck=0;this.hit=0;
 }
 begin(pos,points,free){
  this.clear();this.free=free;this.p.copy(pos);this.points=points;this.gate=0;
  this.goal.set(...points[0]);this.align();
  // Start with the chase camera already settled, whatever the last flight did.
  this.lag=null;this.mix=null;this.near=false;this.tail=1;this.home.length=0;this.homeAt=0
 }
 // Fly back to the last few points that had clear space around the hull.
 recover(){
  const p=this.home.length?this.home[Math.max(0,this.home.length-3)]:null;
  if(p)this.p.copy(p);else this.p.y=Math.min(8,this.p.y+1.2);
  this.home.length=0;this.v.setScalar(0);this.spinX=this.spinY=this.squat=this.stuck=this.bump=this.rpm=0;this.lag=null;this.align()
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
  // The hull has angular inertia: it leans into a turn and settles out of it.
  // Integrated exactly, so 20 and 120 steps per second trace the same curve.
  const wx=brake?0:yaw*(this.boost?1.32:1.72),wy=brake?0:tilt*1.17,kw=brake?22:8.5,fw=1-Math.exp(-kw*dt);
  const sx=wx*dt+(this.spinX-wx)*fw/kw,sy=wy*dt+(this.spinY-wy)*fw/kw;
  this.spinX+=(wx-this.spinX)*fw;this.spinY+=(wy-this.spinY)*fw;
  if(!brake){
   this.look(sx,sy);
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
  // Drive pushes harder than drag slows: a released craft glides about a metre.
  const driven=target.lengthSq()>1e-6,k=brake?16:driven?(this.boost?2.5:3.4):2.1,f=1-Math.exp(-k*dt);
  const before=this.v.dot(this.dir),move=this.back.copy(target).multiplyScalar(dt).addScaledVector(this.shake.subVectors(this.v,target),f/k);
  this.v.lerp(target,f);
  if(!driven&&this.v.lengthSq()<1e-5)this.v.setScalar(0);
  const push=(this.v.dot(this.dir)-before)/Math.max(dt,.001);
  this.rpm=damp(this.rpm,brake?.12:driven?(this.boost?1:.62):.2,driven?5:2.6,dt);
  this.squat=damp(this.squat,clamp(push*.035,-.24,.2),6,dt);
  this.bank=damp(this.bank,clamp(-slide*.46-(this.spinX*.27+this.turn*.42),-.68,.68),6,dt);
  this.bump=Math.max(0,this.bump-dt);
  this.hit=0;
  // Ease off before the site boundary instead of stopping dead against it.
  this.edge=0;
  for(const [axis,low,high] of [['x',-10,10],['z',-10,10],['y',.41,8.5]]){
   const out=move[axis]>0?high-this.p[axis]:this.p[axis]-low,room=axis==='y'?.5:1.6;
   if(move[axis]&&out<room){
    const ease=clamp(out/room,0,1),cap=2.7*Math.sqrt(ease);
    move[axis]=clamp(move[axis],-cap*dt,cap*dt);this.v[axis]=clamp(this.v[axis],-cap,cap);
    if(axis!=='y'||move[axis]>0)this.edge=Math.max(this.edge,1-ease)
   }
  }
  const steps=Math.max(1,Math.ceil(move.length()/.065));
  let blocked=false;
  for(let i=0;i<steps;i++){
   for(const axis of ['y','x','z']){
    const old=this.p[axis],value=old+move[axis]/steps;
    this.p[axis]=axis==='y'?clamp(value,.41,8.5):clamp(value,-10,10);
    // The boundary has no wall to knock against: stop there without a rebound.
    if(this.p[axis]!==value){this.v[axis]=0;move[axis]=0;blocked=true;continue}
    if(solid(this.p.x,this.p.y,this.p.z)){
     // Rebound a little, slide along the wall, and report how hard it was once.
     this.p[axis]=old;const force=Math.abs(this.v[axis]);
     if(!this.bump)this.hit=Math.max(this.hit,force);
     this.v[axis]*=force>.5?-.2:0;move[axis]=0;this.bump=.36;blocked=true
    }
   }
  }
  // Held against a wall or the boundary: offer a way out after a moment.
  const pushing=driven&&!brake&&(blocked||this.edge>.9);
  this.stuck=pushing?this.stuck+dt:Math.max(0,this.stuck-dt*2);
  this.homeAt-=dt;
  if(this.homeAt<=0&&!this.bump&&this.edge<.2){
   this.homeAt=.5;const last=this.home.at(-1);
   if(!last||last.distanceToSquared(this.p)>.06){this.home.push(this.p.clone());if(this.home.length>12)this.home.shift()}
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
  // The camera trails the hull. Aim always matches the sight, only the boom swings.
  this.lag??=this.dir.clone();
  if(reduce)this.lag.copy(this.dir);else this.lag.lerp(this.dir,1-Math.exp(-6.5*dt)).normalize();
  const boom=.87+(reduce?0:this.speed*.035+this.squat*.5);
  const offset=this.tmp.copy(this.lag).multiplyScalar(-boom);offset.y+=.24;
  // Keep the follow camera from backing through reactor walls or under the ground.
  let clear=1;
  for(let i=1;i<=14;i++){
   const p=this.chase.copy(this.p).addScaledVector(offset,i/14);
   if(solid(p.x,p.y,p.z)||p.y<.27){clear=(i-1)/14;break}
  }
  // Pull in at once, ease back out: a railing must not make the picture pump.
  this.tail=clear<this.tail?clear:damp(this.tail,clear,3.2,dt);
  // Two limits instead of one, so a tight corner cannot flip the view each frame.
  this.near=this.near?this.tail<.66:this.tail<.44;
  const want=first||this.near?1:0;
  if(this.mix===null||reduce)this.mix=want;
  else this.mix=want?Math.min(1,this.mix+dt/.42):Math.max(0,this.mix-dt/.42);
  const m=this.mix*this.mix*(3-2*this.mix);
  camera.position.copy(this.p).addScaledVector(offset,this.tail*(1-m));
  const rattle=reduce?0:this.bump*this.bump*.05;
  camera.rotation.set(this.pitch-.074*(1-m)+rattle*Math.sin(this.bump*95)-(reduce?0:this.squat*.05),-this.yaw+rattle*.7*Math.sin(this.bump*71),reduce?0:this.bank*(.125+.12*m),'YXZ');
  const fov=damp(camera.fov,63+(reduce?0:this.speed*2.8),5,dt);
  if(Math.abs(fov-camera.fov)>.006){camera.fov=fov;camera.updateProjectionMatrix()}
  return this.mix
 }
}
