import {createSound} from './sound.mjs?v=lab101';
import {pick} from './words.mjs?v=lab101';
import {pressure,lorry} from './mill-model.mjs?v=lab99';
/*
 What the mill sounds like, station by station, and a voice that reads the card.
 Every sound follows the machine that makes it: bunches thud only while the lorry tips, the hiss
 comes when the steam is let out, and the drum thumps at the speed it turns.
 The English lines are recorded (process/cast/mill-0 to mill-8). In Bahasa Melayu only a Malay or
 Indonesian voice stored on the device is used; if there is none, the English clip is offered by name.
*/
const LOOPS=[['hum',-7.5,0,{gain:.10,freq:52,radius:8}],['hum',-2.4,0,{gain:.10,freq:74,radius:7}],['hum',4.5,.6,{gain:.07,freq:138,radius:5}],['hum',8.5,0,{gain:.08,freq:96,radius:6}],['roar',13.6,-.6,{gain:.34,radius:9}],['hum',16.4,1,{gain:.10,freq:120,radius:7}],['water',21,0,{gain:.24,radius:8}],['hum',24.8,0,{gain:.06,freq:88,radius:5}],['water',9.75,-.5,{gain:.10,radius:4}],['roar',-14.2,0,{gain:.10,radius:5}]];
// every: seconds between two sounds. when: only while this is true.
export const BEATS=[
 {fx:'tumble',x:-21.4,z:0,every:.42,when:w=>{const l=lorry(w.yard);return l.here&&l.bed>.55&&l.load>.05}},
 {fx:'thud',x:-7.5,z:0,every:1.05,when:w=>w.job.drum>.74&&w.job.drum<1.32},
 {fx:'squelch',x:-2.2,z:.2,every:1.35},
 {fx:'plop',x:2.4,z:0,every:2.6},
 {fx:'crack',x:8.4,z:0,every:.27},
 {fx:'crackle',x:13.6,z:-.8,every:.19},
 {fx:'plop',x:21,z:0,every:1.7}
];
export function millSound({works,where}){
 let sound=null,on=false,hiss=0;const next=BEATS.map((b,i)=>i*.13);
 const make=()=>{if(sound)return sound;sound=createSound(true);for(const [kind,x,z,o] of LOOPS)sound.ambient(kind,{x,z},o);return sound};
 /* ---------- reading the card ---------- */
 const IDLE=-9;let reading=IDLE,token=0,tell=()=>{};globalThis.speechSynthesis?.addEventListener?.('voiceschanged',()=>tell());const ms=()=>pick('0|1')==='1';
 const own=()=>ms()?make().deviceVoice('ms','id'):null;
 return {
  get on(){return on},get busy(){return reading!==IDLE},
  set(value,open){on=value;if(on)make();sound?.enable(open&&(on||reading!==IDLE))},
  close(){this.quiet();sound?.enable(false)},
  step(e){if(on)sound?.fx.step(e)},
  // What the button may promise in this language on this device.
  voice:()=>!ms()?'clip':own()?'device':'english',
  onread(f){tell=f},
  read(i,text){
   if(reading===i){this.quiet();return}
   const mine=++token,s=make();s.enable(true);reading=i;tell();const done=()=>{if(mine!==token)return;reading=IDLE;if(!on)s.enable(false);tell()},how=this.voice();
   if(how==='device')s.say(pick(text),{using:own(),onend:done});
   else{let begun=false;s.narrate(`./process/cast/mill-${i+1}.mp3`,v=>{if(v)begun=true;else if(begun)done()},done)}
  },
  quiet(){if(reading===IDLE)return;token++;reading=IDLE;sound?.hush();if(!on)sound?.enable(false);tell()},
  frame(dt,x,z,heading,look){
   if(!sound||!on)return;sound.listen(x,z,heading,dt);const p=pressure(works.yard);if(hiss>.9&&p<.9&&Math.abs(look+14)<9)sound.fx.hiss();hiss=p;
   BEATS.forEach((b,i)=>{next[i]-=dt;if(next[i]>0)return;next[i]=b.every*(.75+.5*Math.random());if(Math.abs(b.x-x)<8&&(!b.when||b.when(works)))sound.at(b.fx,b.x,b.z,8)})
  }
 }
}
