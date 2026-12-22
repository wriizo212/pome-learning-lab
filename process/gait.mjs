import * as T from './three.module.min.js';
/*
 Planted feet. A boot in stance keeps its place on the floor while the body passes over
 it, so it cannot slide when a worker starts, turns, brakes or stops. A boot leaves the
 floor only to take a step, and lands where the body will need it.
 Positions are in the space of the worker's parent; heights and joints are in body units.
*/
const TAU=Math.PI*2,THIGH=.196,SHIN=.171,ANKLE=.059,HEEL=.058,SPREAD=.069;
export const BALL=-.07;
const REACH=THIGH+SHIN-.0015,LEAD=.3;
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Only these poses place the legs themselves: in the air, on one knee, or squatting.
const BRACED=new Set(['air','kneel','fish']);
// Working stances: how far the left and right boots stand in front of the hips.
const STANCE={spray:[.06,-.05],rake:[.074,-.066],dip:[.057,0],shovel:[.075,-.08],detector:[.055,0],harvest:[.09,-.073],tip:[.105,-.073]},LEVEL=[0,0];

// Walking keeps both boots down for a fifth of each cycle; a sprint leaves the ground.
export const stanceShare=stride=>clamp(.6-.456*(stride-.58),.34,.62);
// Metres walked → gait angle. A walk begins with one boot under the body and the other free.
export const strideAngle=(metres,stride)=>(metres/stride+LEAD)*TAU;
// Adjust the stride so that a walk of known length ends on a touchdown, not in mid-step.
export const fitStride=(metres,stride)=>{
 const halves=Math.max(1,Math.round((metres/stride+LEAD-.06)*2));
 return clamp(metres/(halves/2+.06-LEAD),stride*.6,stride*1.2)
};
// Lift of a boot above the floor through the swing: early heel rise, low arrival.
export const liftCurve=u=>u<=0||u>=1?0:Math.sin(Math.PI*u**.85)**1.15;
// Travel of a boot through the swing. It leaves with the body, so the leg behind never
// stretches, and in a run it is already being drawn back as it lands.
export const swingCurve=(u,run)=>{
 const a=.62+.45*run,b=.06+.34*run;
 return u<=0?0:u>=1?1:(((a+b-2)*u+3-2*a-b)*u+a)*u
};
// Ankle offset [forward, up] when the boot pitches about its heel (+) or its ball (-).
export function pivot(roll,out){
 const z=roll>0?HEEL:BALL,c=Math.cos(roll),s=Math.sin(roll);
 out[0]=-(z*(1-c)+ANKLE*s);out[1]=ANKLE*(c-1)+z*s;
 return out
}

// Lowest ankle height that keeps heel, ball and toe tip out of the floor.
export function clearHeight(roll,flex){
 // A point at depth ANKLE and distance z behind the ankle hangs ANKLE·cos + z·sin below it.
 const c=Math.cos(roll),s=Math.sin(roll),ball=ANKLE*c+BALL*s;
 return Math.max(ANKLE*c+HEEL*s,ball,ball-.056*Math.sin(roll+flex))
}

export function plantedFeet({g,pelvis,legs,boots,toes}){
 const feet=[0,1].map(i=>({side:i?1:-1,x:0,y:0,z:0,yaw:0,roll:0,heel:0,flex:0,air:false,timed:false,
  ax:0,ah:0,az:0,ay:0,sx:0,sh:0,sz:0,sy:0,syaw:0,sroll:0,c0:0,c1:0,t:0,span:1,bump:1,sflex:0,load:1}));
 for(const [hip] of legs)hip.rotation.order='ZXY';
 const inv=new T.Quaternion(),turn=new T.Quaternion(),aim=new T.Vector3(),hipAt=[new T.Vector3(),new T.Vector3()];
 const flat=new T.Quaternion(),euler=new T.Euler(0,0,0,'YXZ'),still=new T.Quaternion(),off=[0,0];
 let ready=false,flying=false,known=false,px=0,pz=0,dx=0,dz=-1,amount=0,pace=0,sink=0,last=0,moving=false;

 // Neutral place for a boot below the hips, with the toes turned out slightly.
 const home=(foot,yaw,narrow,out,ahead=0)=>{
  const side=foot.side*SPREAD*narrow*g.scale.x;ahead*=g.scale.z;
  out.x=g.position.x+Math.cos(yaw)*side-Math.sin(yaw)*ahead;out.z=g.position.z-Math.sin(yaw)*side-Math.cos(yaw)*ahead;return out
 };
 const spot={x:0,z:0},toe=foot=>-foot.side*.09;
 function reset(yaw){
  for(const f of feet){
   home(f,yaw,1,spot);f.x=f.ax=spot.x;f.z=f.az=spot.z;f.y=f.ay=g.position.y;
   f.yaw=yaw+toe(f);f.roll=f.heel=f.flex=0;f.ah=ANKLE;f.air=false
  }
 }
 function lift(f,timed,c,span){
  f.air=true;f.timed=timed;f.sx=f.ax;f.sz=f.az;f.sh=f.ah-clearHeight(f.roll,f.flex);f.sflex=f.flex;f.sy=f.ay;f.syaw=f.yaw;f.sroll=f.roll;
  f.c0=c;f.c1=Math.floor(c)+1;f.t=0;f.span=span;
  // A boot redirected in mid-air keeps its height instead of rising a second time.
  f.bump=clamp(1-f.sh/.05,0,1)
 }
 // Remember where a job or a jump leaves each boot.
 function record(yaw){
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  for(const [i,f] of feet.entries()){
   aim.set(0,-SHIN,0).applyQuaternion(legs[i][1].quaternion);aim.y-=THIGH;
   aim.applyQuaternion(legs[i][0].quaternion);aim.x+=f.side*SPREAD;
   aim.applyQuaternion(pelvis.quaternion).add(pelvis.position);
   f.bx=aim.x;f.by=aim.y;f.bz=aim.z;
   const x=aim.x*g.scale.x,z=aim.z*g.scale.z;
   f.x=f.ax=g.position.x+cy*x+sy*z;f.z=f.az=g.position.z-sy*x+cy*z;f.y=g.position.y;
   turn.copy(pelvis.quaternion).multiply(legs[i][0].quaternion).multiply(legs[i][1].quaternion).multiply(boots[i].quaternion);
   euler.setFromQuaternion(turn);
   f.yaw=yaw+clamp(euler.y,-.6,.6);f.roll=clamp(euler.x,-.9,.5);f.heel=f.flex=0;f.air=false;
   f.ah=aim.y
  }
 }
 // Take over from there. A boot that is off the floor comes down as a short step
 // instead of appearing under the body.
 function adopt(falling){
  for(const f of feet){
   const high=f.ah+(f.y-g.position.y)/g.scale.y;
   f.y=f.ay=g.position.y;f.ah=Math.max(high,clearHeight(f.roll,0));
   if(falling||high>ANKLE+.012||Math.abs(f.roll)>.06)lift(f,true,0,falling?.07:.2)
  }
 }
 // Place the ankle of a planted boot from its fixed heel or ball.
 function stand(f){
  pivot(f.roll,off);
  f.ax=f.x-Math.sin(f.yaw)*off[0]*g.scale.z;f.az=f.z-Math.cos(f.yaw)*off[0]*g.scale.z;
  f.ah=ANKLE+off[1];f.ay=f.y;f.flex=Math.max(0,-f.roll);f.load=1
 }
 function land(f,x,z,y){
  f.air=false;f.roll=f.heel;pivot(f.roll,off);
  f.x=x;f.z=z;f.y=y;stand(f)
 }

 // Two-link leg from the hip to the ankle target, then the boot at its own pitch and turn.
 function solve(i,reach,share,yaw,slope){
  const f=feet[i],[thigh,knee]=legs[i],boot=boots[i],h=hipAt[i];
  aim.set(f.bx-pelvis.position.x-h.x,f.by-pelvis.position.y-h.y,f.bz-pelvis.position.z-h.z).applyQuaternion(inv);
  const down=Math.hypot(aim.x,aim.y),side=Math.atan2(aim.x,-aim.y);
  const r=clamp(Math.hypot(down,aim.z),.095,f.air?reach:THIGH+SHIN-.0004);
  const bend=Math.acos(clamp((r*r-THIGH*THIGH-SHIN*SHIN)/(2*THIGH*SHIN),-1,1));
  const swing=Math.atan2(-aim.z,down)+Math.atan2(SHIN*Math.sin(bend),THIGH+SHIN*Math.cos(bend));
  const a=thigh.rotation,b=knee.rotation;
  a.set(mix(a.x,swing,share),mix(a.y,0,share),mix(a.z,side,share));
  b.set(mix(b.x,-bend,share),mix(b.y,0,share),mix(b.z,0,share));
  // Keep the sole level with the ground whatever the leg and hips do above it.
  euler.set(f.roll+(f.air?0:Math.atan(slope)),clamp(wrap(f.yaw-yaw),-.75,.75),0);
  turn.copy(pelvis.quaternion).multiply(thigh.quaternion).multiply(knee.quaternion).invert();
  // The toe cap stays flat on the floor while the heel peels up, then springs back.
  toes[i].rotation.x=f.flex*share;
  boot.quaternion.slerpQuaternions(still,turn.multiply(flat.setFromEuler(euler)),share)
 }

 return function place({phase=0,weight=0,run=0,grade=0,dt,job='',stride=.72+.43*run,left=Infinity,landing=0,up=0}){
  const p=g.position,yaw=g.rotation.y,braced=BRACED.has(job);
  const mx=p.x-px,mz=p.z-pz,moved=Math.hypot(mx,mz);px=p.x;pz=p.z;
  if(braced)amount=job==='air'?0:amount*Math.exp(-dt*20);
  if(job==='air')flying=true;
  if(braced&&amount<.001){
   record(yaw);known=true;ready=false;
   // Close to the ground, fold the legs instead of pushing the boots through it.
   if(flying&&up<.2){
    inv.copy(pelvis.quaternion).invert();
    for(let i=0;i<2;i++){
     const f=feet[i],low=clearHeight(f.roll,0)-up/g.scale.y;
     if(f.ah>=low)continue;
     f.by=f.ah=low;hipAt[i].set(f.side*SPREAD,0,0).applyQuaternion(pelvis.quaternion);solve(i,REACH,1,yaw,0)
    }
   }
   return
  }
  if(!ready||moved>.4){
   if(moved>.4||!known)reset(yaw);else adopt(flying);
   ready=true;known=flying=false;amount=1;last=pelvis.position.y;dx=-Math.sin(yaw);dz=-Math.cos(yaw)
  }
  else if(moved>1e-5){dx=mx/moved;dz=mz/moved}
  if(!braced)amount+=(1-amount)*(1-Math.exp(-dt*20));
  const stance=STANCE[job]||LEVEL,walking=!braced&&!job&&weight>.02,share=stanceShare(stride),half=stride*share/2;
  pace+=((walking?1:0)-pace)*(1-Math.exp(-dt*11));
  sink+=(landing-sink)*(1-Math.exp(-dt*26));

  for(let i=0;i<2;i++){
   const f=feet[i],other=feet[1-i],c=phase/TAU+i*.5,part=c-Math.floor(c);
   if(walking){
    const swing=part>=share;
    // Phase restarts at every leg of a route. Continue from wherever the boot is now.
    if(f.air&&(f.timed?swing:c<f.c0-.01||c>f.c1+.4))lift(f,!swing,c,.2);
    if(!f.air){
     const ahead=(f.x-p.x)*dx+(f.z-p.z)*dz;
     if(swing?1-part>.1:ahead<-half*1.35&&!other.air)lift(f,false,c,1);
     else{
      // Roll down from the heel, stay flat, then peel off over the ball of the foot.
      f.heel*=Math.exp(-dt*(9+14*run)*Math.max(.6,weight));
      const peel=smooth((part-share+.23)/.23)*clamp(-ahead/half,0,1.15);
      f.roll=f.heel-(.7-.04*run)*peel
     }
    }
   }else if(f.air&&!f.timed)lift(f,true,c,.24);
   else if(!f.air&&!braced){
    // Standing: settle the boots under the hips one at a time.
    f.heel*=Math.exp(-dt*14);f.roll+=(f.heel-f.roll)*(1-Math.exp(-dt*16));
    home(f,yaw,1,spot,stance[i]);
    const gap=Math.hypot(spot.x-f.x,spot.z-f.z),twist=Math.abs(wrap(yaw+toe(f)-f.yaw));
    home(other,yaw,1,spot,stance[1-i]);
    const need=gap/.04+twist/.32,theirs=Math.hypot(spot.x-other.x,spot.z-other.z)/.04+Math.abs(wrap(yaw+toe(other)-other.yaw))/.32;
    if(!other.air&&need>1&&need>=theirs)lift(f,true,c,need>4?.2:.3)
   }
   if(f.air){
    // Where the body will be at touchdown, plus half a stance ahead of it.
    let u,along=0,narrow=1;
    if(f.timed){f.t+=dt;u=f.t/f.span;if(walking){along=half*.6;narrow=.84}}
    else{
     u=(c-f.c0)/Math.max(.001,f.c1-f.c0);
     along=(f.c1-c)*stride+half;narrow=.84
    }
    along=Math.min(along,left);
    home(f,yaw,narrow,spot,walking?0:stance[i]);
    let x=spot.x+dx*along,z=spot.z+dz*along;
    // Setting off sideways must not cross the legs: keep each boot on its own side.
    const inner=.034*g.scale.x-f.side*((x-p.x)*Math.cos(yaw)-(z-p.z)*Math.sin(yaw));
    if(inner>0){x+=f.side*inner*Math.cos(yaw);z-=f.side*inner*Math.sin(yaw)}
    const y=p.y+grade*along;
    const strike=(.24+.02*run)*clamp(along/half,0,1)*(walking?1:0),goal=yaw+toe(f)*(walking?.6:1);
    f.heel=strike;
    if(u>=1){f.yaw=goal;land(f,x,z,y);continue}
    const s=f.timed&&!walking?smooth((u-.05)/.9):swingCurve(u,run);
    f.load=Math.max(1-smooth(u/.3),smooth((u-.55)/.45));pivot(strike,off);
    const ex=x-Math.sin(goal)*off[0]*g.scale.z,ez=z-Math.cos(goal)*off[0]*g.scale.z;
    f.ax=mix(f.sx,ex,s);f.az=mix(f.sz,ez,s);f.ay=mix(f.sy,y,s);
    const size=clamp(Math.hypot(ex-f.sx,ez-f.sz)/(half*2),.42,1);
    f.yaw=f.syaw+wrap(goal-f.syaw)*s;
    f.roll=f.sroll*(1-smooth(u/.6))+strike*smooth((u-.5)/.5)-.3*run*Math.sin(Math.PI*u)**2;
    f.flex=f.sflex*(1-smooth(u/.4));
    f.ah=clearHeight(f.roll,f.flex)+f.sh*(1-s)+liftCurve(u)*f.bump*size*(.034+.058*run)
   }else{
    // When the body turns far over a planted boot, spin on the ball of the foot.
    const over=wrap(f.yaw-yaw),held=clamp(over,-.75,.75);
    if(over!==held&&!braced){
     const ball=BALL*g.scale.z;
     f.x+=Math.sin(f.yaw)*ball;f.z+=Math.cos(f.yaw)*ball;f.yaw=yaw+held;
     f.x-=Math.sin(f.yaw)*ball;f.z-=Math.cos(f.yaw)*ball
    }
    // Follow a slope, a kerb or the edge of a slab under the boot.
    const ahead=(f.x-p.x)*-Math.sin(yaw)+(f.z-p.z)*-Math.cos(yaw);
    f.y+=(p.y+grade*ahead-f.y)*(1-Math.exp(-dt*(grade?16:12)));stand(f)
   }
  }

  // Hips ride highest over a straight leg in a walk and lowest over a bent one in a run.
  const cos=Math.cos(2*phase-TAU*share),free=pelvis.position.y;
  // A runner lands on a flexed knee.
  const reach=REACH-.0095*run*pace;
  let hip=mix(free,mix(.408+.006*cos,.392-.011*cos,run),pace)-.075*sink;
  inv.copy(pelvis.quaternion).invert();
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  for(let i=0;i<2;i++){
   const f=feet[i],h=hipAt[i].set(f.side*SPREAD,0,0).applyQuaternion(pelvis.quaternion);
   const wx=f.ax-p.x,wz=f.az-p.z;
   f.bx=(cy*wx-sy*wz)/g.scale.x;f.bz=(sy*wx+cy*wz)/g.scale.z;f.by=(f.ay-p.y)/g.scale.y+f.ah;
   const r=Math.hypot(f.bx-pelvis.position.x-h.x,f.bz-pelvis.position.z-h.z);
   const top=f.by+Math.sqrt(Math.max(.0676,reach*reach-r*r))-h.y
    // A boot in the air follows the hips; only a loaded leg may hold them down.
    +(1-f.load)*.09;
   // Smooth minimum: approach a straight leg without a visible corner.
   const k=.012,e=Math.max(k-Math.abs(hip-top),0)/k;
   hip=Math.min(hip,top)-e*e*k/4
  }
  // Hips may drop at once to keep a boot down, but they are pushed back up by the legs.
  hip=last=Math.min(hip,last+dt*(sink>.02?1.1:.5));
  pelvis.position.y+=(hip-pelvis.position.y)*amount;

  for(let i=0;i<2;i++)solve(i,reach,amount,yaw,grade);
  moving=walking;
  return moving
 }
}
