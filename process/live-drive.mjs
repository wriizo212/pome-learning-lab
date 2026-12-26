/*
 What the four sliders do to the 3D pictures. The simulator's own teaching model gives the
 numbers (window.values()); this file only turns them into speeds, colours and shares.
 With the start settings every value is the neutral one, so the pictures look as they always did.
*/
export const START={flow:300,cod:50000,capture:90,reuse:50};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// v: the page's values(); way: 0 ponds, 1 UASB, 2 integrated recovery.
export function drives(v,way){
 const dirt=v.cod/START.cod,left=v.flow*v.residual/1000,start=[1500,750,300][way],load=dirt*v.flow/START.flow;
 return{
  pace:(v.flow/START.flow)**.6,                 // how fast water moves in pipes and ponds
  dirt:clamp((dirt-1)/(dirt>1?1:.7),-1,1),      // -1 much cleaner feed, 0 usual, 1 twice as dirty
  murk:clamp(way===0?Math.log2(Math.max(.05,left/start))/1.6:(dirt-1)/(dirt>1?1:.7),-1,1), // the water that leaves
  caught:way?v.capture/100:0,                   // share of the methane that reaches the engine
  escape:clamp((way?1-v.capture/100:1)*Math.sqrt(load),0,1.8), // methane going into the air
  engine:way?clamp(Math.sqrt(load)*v.capture/START.capture,0,1.8):0,
  reuse:way===2?v.reuse/100:0
 }
}
export const NEUTRAL=way=>drives({...START,residual:START.cod*(1-[.9,.95,.98][way])},way);
/*
 Eases towards the sliders and keeps its own clocks. A clock whose speed changes must add up,
 otherwise every molecule would jump when a slider moves.
*/
export function liveDrive({values,way,hold=()=>false}){
 const now={...NEUTRAL(1)},clock={water:0,gas:0};let last=0,first=true;
 return{now,clock,
  step(t){
   const d=t-last,small=d>=0&&d<.25;last=t;
   const v=hold()?null:values?.(),to=v?drives(v,way()):NEUTRAL(way()),k=first||!small?1:1-Math.exp(-d*2.4);first=false;
   for(const n in to)now[n]+=(to[n]-now[n])*k;
   // A jump in time (a test, a new scene) is taken as it is.
   clock.water+=d*(small?now.pace:1);clock.gas+=d*(small?now.engine:1)
  }}
}
