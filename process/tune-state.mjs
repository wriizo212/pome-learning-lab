// Station 11. An invented demonstration meter with one trim knob. The numbers and
// the ±2 band are game rules, not a laboratory procedure. REF 80 at station 09 is
// a different instrument and is never touched from here.
import {rotate} from './bag.mjs?v=lab55';
export const tolerance=2,scale=[-20,100],trimLimit=20,detent=12;
const faults=[8,-7,1,-12,11,-5,0,14];
const labels=[[60,30],[50,80],[40,70],[70,40],[30,60],[80,50],[60,20],[40,60]];
export const count=faults.length;
export function tuneCase(i){
 const error=faults[i],[control,second]=labels[i];
 return Object.freeze({id:'T-'+String(i+1).padStart(2,'0'),error,control,second,direction:direction(error)})
}
export const direction=error=>Math.abs(error)<=tolerance?'inside':error>0?'high':'low';
export const clampTrim=v=>Math.max(-trimLimit,Math.min(trimLimit,Math.round(v)));
// Blocked beam: the needle rests on the error itself.
export const reading=(task,load,trim)=>(load==='control'?task.control:load==='second'?task.second:0)+task.error+trim;
export const within=(task,trim)=>Math.abs(task.error+trim)<=tolerance;
export function judge(task,trim){
 const left=task.error+trim;
 return Math.abs(left)<=tolerance?'ok':left>0?'lower':'raise'
}
export function gapOptions(task,trim){
 const gap=Math.abs(task.error+trim);return rotate([gap,gap+3,gap+6],(task.control/10+gap)%3)
}
// Critically damped needle, solved exactly so the frame rate cannot change it.
export function needle(state,target,dt,rate=9){
 const x=state.value-target,k=Math.exp(-rate*dt),b=state.speed+rate*x;
 state.value=target+(x+b*dt)*k;state.speed=(state.speed-rate*b*dt)*k;return state.value
}
// The knob follows the pointer round its centre and never jumps at ±180°.
export function turn(from,to){let d=to-from;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d*180/Math.PI/detent}
