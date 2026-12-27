/*
 Builds a 3D scene in short pieces. After each piece the page gets a turn, so scrolling,
 buttons and the progress bar keep working while the plant is put together.
*/
const HOLD=9;
// Gives the page a turn. A timer would do, but browsers slow timers to one a second in a
// tab that is not in front, and a build has hundreds of these.
const turns=[],line=globalThis.MessageChannel&&globalThis.document?new MessageChannel():null;
if(line)line.port1.onmessage=()=>turns.shift()?.();
export const turn=()=>new Promise(go=>{if(line){turns.push(go);line.port2.postMessage(0)}else setTimeout(go)});
// When two views load at once, the one on screen is built first. The other waits until it is
// chosen or asked for: building it behind a view in use would make that view stutter.
export const order={front:null,busy:new Set(),asked:new Set()};
// While the mill or the river is open over the page, the 3D pictures of the page wait as well.
const covered=kind=>!!globalThis.window?.pomeAway&&(kind==='reactor'||kind==='ponds');
export async function myTurn(kind){while(covered(kind)||order.front&&order.front!==kind&&order.busy.has(kind)&&(order.busy.has(order.front)||!order.asked.has(kind)))await new Promise(go=>setTimeout(go,60))}
export function builder(kind,total){
 let done=0,since=performance.now(),from=since;const log=[];
 if(globalThis.location&&new URLSearchParams(location.search).has('debug'))(window.__build??={})[kind]=log;
 return async function step(name){
  const now=performance.now();log.push([name,Math.round(now-from)]);done++;
  globalThis.window?.dispatchEvent?.(new CustomEvent('pome-build',{detail:{kind,part:Math.min(1,done/total)}}));
  // Very small pieces run on together.
  if(now-since>HOLD){await turn();await myTurn(kind);since=performance.now()}
  from=performance.now()
 }
}
// A builder written as a generator can be run in one go, or with a pause at each yield.
export function whole(parts){let r;do r=parts.next();while(!r.done);return r.value}
export async function inParts(parts,step,name=''){for(;;){const r=parts.next();if(r.done)return r.value;await step(name+(r.value??''))}}
