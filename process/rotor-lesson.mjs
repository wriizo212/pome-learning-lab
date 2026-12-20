// Educational equal-mass rotor. Playback time and separation are illustrative.
export const slotAngle=i=>i*Math.PI/4;
export const balanced=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<8&&b<8&&Math.abs(a-b)===4;
const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);
// Integrate a smooth ramp analytically so the rotor lands at its original
// registration mark after exactly eight revolutions, even on a slow display.
function integral(t){return t<=0?0:t>=1?t-.5:t*t*t*(1-.5*t)}
export function rotationAt(t){
 const u=Math.min(5,Math.max(0,t));
 return {angle:Math.PI*4*(integral(u)-integral(u-4)),settled:smooth((u-.7)/3.8),finished:u>=5}
}
export function lesson(){
 let a=0,b=-1,phase='load',elapsed=0;
 return {
  get phase(){return phase},get sample(){return a},get weight(){return b},
  reset(next=false){if(next)a=(a+3)%8;b=-1;elapsed=0;phase='load'},
  place(i){
   if(phase==='run'||phase==='result'||!Number.isInteger(i)||i<0||i>7||i===a)return;
   b=i;phase=balanced(a,b)?'ready':'uneven'
  },
  start(){if(phase!=='ready')return false;phase='run';return true},
  step(dt){
   if(phase!=='run')return;
   elapsed+=Math.max(0,dt);
   const r=rotationAt(elapsed);if(r.finished)phase='result';return r
  }
 }
}
