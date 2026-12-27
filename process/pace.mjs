/*
 Browsers hold every page at about 30 frames a second while they save battery (Chrome does this
 below 20 %). The graphics chip is then idle half the time, so a lighter or softer picture would
 gain nothing. paceProbe() tells such a limit from a scene that is really too heavy: it skips the
 drawing for a few frames, about a fifth of a second. If the page is still called only 30 times a
 second with nothing to draw, the browser is setting the pace.
*/
import {pick} from './words.mjs?v=lab101';
const SLOW=24,AGAIN=180000,FRAMES=7;
let limited=false,nextLook=0;
export const paceLimited=()=>limited;
function say(on){if(limited===on)return;limited=on;globalThis.window?.dispatchEvent?.(new CustomEvent('pome-pace',{detail:on}))}
export function paceProbe(){
 let gaps=null,all=0,even=0,last=0;
 return {
  // One call per frame. True means: do not draw this one.
  frame(now){
   const gap=now-last;last=now;
   if(gaps){gaps.push(gap);if(gaps.length<FRAMES)return true;const rest=gaps.slice(2).sort((a,b)=>a-b);gaps=null;all=even=0;say(rest[rest.length>>1]>=SLOW);return false}
   all++;if(gap>=SLOW)even++;
   return false
  },
  // Once a second, with the frame rate of that second. Under a limit hardly any frame comes early, though
  // some may come late.
  second(now,fps){
   const steady=all>15&&even>=all*.85;all=even=0;
   if(limited){if(fps>48)say(false);return}
   if(steady&&now>nextLook){nextLook=now+AGAIN;gaps=[]}
  },
  stop(){gaps=null;all=even=0}
 }
}
// One line under the 3D view, only while the limit lasts. Closing it keeps it closed for this visit.
export function paceTip(){
 const tip=document.createElement('p'),text=document.createElement('span'),close=document.createElement('button'),KEY='pome-pace-tip';
 tip.className='pace-tip';tip.dataset.noi18n='';tip.hidden=true;tip.setAttribute('role','status');close.type='button';close.textContent='×';tip.append(text,close);
 const shut=()=>{try{return sessionStorage.getItem(KEY)==='1'}catch{return false}};
 const show=()=>{
  text.textContent=limited?pick('Your browser is saving battery, so movement is held at about 30 FPS. Plug in the charger for smoother movement.|Pelayar anda sedang menjimatkan bateri, jadi pergerakan dihadkan kepada kira-kira 30 FPS. Sambung pengecas supaya lebih lancar.'):'';
  close.setAttribute('aria-label',pick('Close|Tutup'));tip.hidden=!limited||shut()
 };
 close.onclick=()=>{try{sessionStorage.setItem(KEY,'1')}catch{}document.querySelectorAll('.pace-tip').forEach(t=>t.hidden=true)};
 addEventListener('pome-pace',show);addEventListener('pome-lang',show);show();
 return tip
}
