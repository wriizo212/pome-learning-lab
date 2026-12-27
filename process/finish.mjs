import {gainOf} from './sound-levels.mjs?v=lab101';
/*
 One finish for the whole site: the same soft press sound on both pages, and a short fade when a
 section opens. The sound follows the sound button and the "action" slider; it stays quiet when a
 scene has just made its own sound. The fade is skipped when the device asks for less motion.
*/
let on=false,ctx=null;
addEventListener('pome-sound',e=>{on=!!e.detail;if(on){ctx||=window.AudioContext?new AudioContext():null;ctx?.resume?.().then(press,()=>{})}});
function press(){
 if(!on||ctx?.state!=='running'||performance.now()-(window.pomeFx??-1e9)<70)return;
 window.pomeFx=performance.now();const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(720,t);o.frequency.exponentialRampToValueAtTime(540,t+.045);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045*gainOf('action'),t+.004);g.gain.exponentialRampToValueAtTime(.0006,t+.06);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.07);window.pomePresses=(window.pomePresses||0)+1
}
document.addEventListener('click',e=>{if(e.target.closest?.('button,summary,select'))setTimeout(press,28)},true);
const calm=matchMedia('(prefers-reduced-motion:reduce)'),open=window.tab;
if(typeof open==='function')window.tab=id=>{const v=document.getElementById(id),shut=v?.classList.contains('hidden');open(id);if(shut&&!calm.matches)v.animate?.([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'})};
