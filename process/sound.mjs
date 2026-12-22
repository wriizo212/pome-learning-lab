import {voiceURL} from './voice-index.mjs?v=lab56';
/*
 Procedural sound for the plant: procedural effects and prerecorded neural narration.
 One-shot effects, positional ambient loops (gain and stereo pan follow the listener)
 and locally hosted dialogue with speech synthesis for custom lines. Nothing plays until enabled
 from a user gesture.
*/
export function createSound(){
 let ctx=null,master=null,enabled=false,noiseBuf=null,scale=1,panAt=0,lx=0,lz=0,lyaw=0;const loops=[];
 function init(standby=false){
  if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC({latencyHint:'interactive'});if(standby)ctx.suspend().catch(()=>{});master=ctx.createGain();master.gain.value=standby?0:.7;master.connect(ctx.destination);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.6+b*3}
  for(const l of loops)start(l);
 }
 const now=()=>ctx.currentTime;
 function noise(dur,{type='bandpass',freq=1000,q=1,gain=.3,attack=.005,decay,to,pan=0,rate=1}={}){
  if(!enabled||!ctx)return;const src=ctx.createBufferSource();src.buffer=noiseBuf;src.playbackRate.value=rate;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
  if(to)f.frequency.exponentialRampToValueAtTime(to,now()+dur);const g=ctx.createGain(),p=ctx.createStereoPanner();p.pan.value=pan;
  g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(gain*scale,now()+attack);g.gain.exponentialRampToValueAtTime(.0008,now()+(decay??dur));p.pan.value=Math.max(-1,Math.min(1,pan+panAt));
  src.connect(f).connect(g).connect(p).connect(master);src.start(now(),Math.random()*1.5);src.stop(now()+dur+.05);
 }
 function tone(freq,dur,{type='sine',gain=.2,to,attack=.005,pan=0}={}){
  if(!enabled||!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner();o.type=type;o.frequency.setValueAtTime(freq,now());if(to)o.frequency.exponentialRampToValueAtTime(to,now()+dur);
  p.pan.value=Math.max(-1,Math.min(1,pan+panAt));g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(gain*scale,now()+attack);g.gain.exponentialRampToValueAtTime(.0008,now()+dur);o.connect(g).connect(p).connect(master);o.start();o.stop(now()+dur+.05);
 }
 const fx={
  ratchet(){tone(1050,.04,{gain:.045,to:680});noise(.11,{freq:3600,q:2,gain:.11})},
  paddle(){noise(.28,{freq:1320,to:510,q:.7,gain:.12});tone(190,.09,{gain:.025,to:86})},
  pour(){noise(.46,{freq:850,to:1700,q:1,gain:.085});tone(440,.12,{gain:.02,to:720})},
  step(surface='gravel',run=false){const v=run?1.4:1;if(surface==='grass')noise(.12,{freq:900,q:.7,gain:.09*v,decay:.1});else if(surface==='metal'){tone(240+Math.random()*40,.12,{type:'triangle',gain:.06*v});noise(.08,{freq:3000,q:2,gain:.05*v})}else{noise(.14,{freq:1500+Math.random()*700,q:.9,gain:.14*v,decay:.12});noise(.06,{freq:4200,q:1.5,gain:.05*v})}},
  jump(){noise(.18,{freq:600,q:.6,gain:.1})},
  land(power=1){noise(.22,{type:'lowpass',freq:420,gain:.22*Math.min(1.5,power)});noise(.12,{freq:1800,q:.8,gain:.1*power})},
  pickup(){tone(520,.09,{type:'triangle',gain:.12});setTimeout(()=>tone(780,.11,{type:'triangle',gain:.1}),70)},
  drop(){noise(.2,{type:'lowpass',freq:500,gain:.2});tone(150,.14,{type:'triangle',gain:.08})},
  splash(){noise(.6,{freq:900,to:2600,q:.6,gain:.25,decay:.55});setTimeout(()=>noise(.35,{freq:2200,q:1.2,gain:.12}),180)},
  scrape(){noise(.5,{freq:2400,to:1200,q:3,gain:.12,decay:.45});tone(90,.3,{type:'sawtooth',gain:.03})},
  shovel(){noise(.25,{freq:700,q:.8,gain:.22});setTimeout(()=>noise(.3,{type:'lowpass',freq:380,gain:.18}),220)},
  squeak(){tone(900,.35,{type:'sawtooth',gain:.035,to:1250});tone(1310,.25,{type:'square',gain:.012,to:1050})},
  beep(level=0){tone(1800+level*900,.07,{type:'square',gain:.05})},
  alarm(){for(let i=0;i<3;i++)setTimeout(()=>tone(2600,.1,{type:'square',gain:.06}),i*140)},
  spray(){noise(1.6,{type:'highpass',freq:1800,gain:.18,attack:.05,decay:1.5})},
  hiss(){noise(.5,{type:'highpass',freq:3000,gain:.08,decay:.45})},
  ui(){tone(660,.06,{type:'triangle',gain:.08})},
  success(){[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.18,{type:'triangle',gain:.1}),i*90))},
  click(){tone(1200,.03,{type:'square',gain:.05})},
  horn(){tone(310,.5,{type:'sawtooth',gain:.05});tone(392,.5,{type:'sawtooth',gain:.04})},
  moo(){tone(150,1.3,{type:'sawtooth',gain:.07,to:112,attack:.25});tone(300,1.2,{type:'triangle',gain:.03,to:220,attack:.3});noise(1.2,{freq:500,to:350,q:4,gain:.04,attack:.3})},
  chop(){noise(.08,{freq:2800,q:2,gain:.2});tone(420,.06,{type:'square',gain:.05})},
  thud(){noise(.25,{type:'lowpass',freq:260,gain:.35});tone(70,.2,{type:'sine',gain:.15})},
  reel(){for(let i=0;i<8;i++)setTimeout(()=>tone(2400,.015,{type:'square',gain:.03}),i*45)},
  boost(){noise(.7,{freq:500,to:2300,q:.8,gain:.12,attack:.06,decay:.65});tone(90,.5,{gain:.05,to:190,attack:.05})},
  knock(force=1){noise(.2,{type:'lowpass',freq:340,gain:Math.min(.34,.12+force*.07)});tone(96,.22,{gain:.1,to:54});tone(410,.07,{type:'triangle',gain:.025})},
  plop(){tone(700,.12,{type:'sine',gain:.08,to:300});noise(.18,{freq:1400,q:1,gain:.08})}
 };
 // Ambient loops: kind = hum | roar | water | bubbles | birds.
 function ambient(kind,pos,{gain=.2,freq=110,radius=7,line=null}={}){const l={kind,pos,gain,freq,radius,line,node:null,out:null,panner:null,on:true};loops.push(l);if(ctx)start(l);return l}
 function start(l){
  const out=ctx.createGain();out.gain.value=0;const pan=ctx.createStereoPanner();out.connect(pan).connect(master);l.out=out;l.panner=pan;
  if(l.kind==='hum'){const o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=l.freq;o2.type='square';o2.frequency.value=l.freq*2.01;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=l.freq*5;g.gain.value=.4;
   const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=l.freq/9;lg.gain.value=.15;lfo.connect(lg).connect(g.gain);o.connect(f);o2.connect(f);f.connect(g).connect(out);o.start();o2.start();lfo.start()}
  else{const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;const f=ctx.createBiquadFilter();
   if(l.kind==='roar'){f.type='lowpass';f.frequency.value=320}else if(l.kind==='water'){f.type='bandpass';f.frequency.value=1100;f.Q.value=.5}else{f.type='bandpass';f.frequency.value=l.freq;f.Q.value=2}
   const g=ctx.createGain();g.gain.value=1;if(l.kind==='bubbles'){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.type='square';lfo.frequency.value=7;lg.gain.value=.8;lfo.connect(lg).connect(g.gain);lfo.start()}
   src.connect(f).connect(g).connect(out);src.start()}
 }
 let birdTimer=0;
 function listen(x,z,yaw,dt=0){
  lx=x;lz=z;lyaw=yaw;if(!enabled||!ctx)return;
  for(const l of loops){if(!l.out)continue;let px=l.pos.x,pz=l.pos.z;if(l.line){px=Math.max(l.line[0],Math.min(l.line[1],x))}
   const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz),g=l.on?l.gain*Math.max(0,1-d/l.radius)**2:0;l.out.gain.setTargetAtTime(g,now(),.15);
   const ang=Math.atan2(dx,-dz)+yaw;l.panner.pan.setTargetAtTime(Math.max(-.9,Math.min(.9,Math.sin(ang))),now(),.15)}
  birdTimer-=dt;if(birdTimer<=0){birdTimer=2+Math.random()*5;const f=2600+Math.random()*1800,pan=Math.random()*1.6-.8;for(let i=0;i<2+Math.random()*3;i++)setTimeout(()=>tone(f*(1+.1*Math.random()),.08,{type:'sine',gain:.03,to:f*1.35,pan}),i*110)}
 }
 // Fixed lines share the same local audio path as the guide. Only custom
 // descriptions and offline cache misses need a browser voice.
 // Only a voice stored on this device, so no caption is sent to a speech service.
 function deviceVoice(...tags){
  if(!('speechSynthesis' in window))return null;const list=speechSynthesis.getVoices().filter(v=>v.localService);
  for(const t of tags){const v=list.find(v=>v.lang.toLowerCase().startsWith(t));if(v)return v}return null
 }
 function say(text,{voice=0,using=null,onstart,onend}={}){
  hush();
  if(!enabled){onend?.();return}
  const url=using?null:voiceURL(text);
  const fallback=()=>{
   if(!('speechSynthesis' in window)){onend?.();return}
   const u=new SpeechSynthesisUtterance(text);
   const list=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
   const premium=list.filter(v=>/natural|neural|premium|enhanced|google/i.test(v.name));
   const pool=premium.length?premium:list;
   u.voice=using||pool[voice%pool.length]||null;u.lang=u.voice?.lang||'en-GB';
   utter=u;u.onstart=()=>{if(utter===u)onstart?.()};
   u.stopped=()=>onend?.();u.onend=u.onerror=()=>{if(utter===u){utter=null;onend?.()}};
   speechSynthesis.speak(u)
  };
  if(url)narrate(url,active=>active?onstart?.():onend?.(),fallback);
  else fallback()
 }
 // One-shot sound placed in the world: quieter with distance, panned by direction.
 function at(name,x,z,radius=12){if(!enabled||!fx[name])return;const dx=x-lx,dz=z-lz,d=Math.hypot(dx,dz);if(d>radius)return;scale=Math.max(.05,(1-d/radius)**1.5);panAt=Math.max(-.9,Math.min(.9,Math.sin(Math.atan2(dx,-dz)+lyaw)));fx[name]();scale=1;panAt=0}
 let motor=null;
 // Spool, thrust and hull tone. `inside` closes the cabin around the sound and
 // `lean` moves it across the stereo field while the craft turns.
 function engine(power,{boost=false,inside=0,lean=0}={}){
  if(!enabled||!ctx||power===null){
   if(motor){const {gain,rotors,jet}=motor;gain.gain.setTargetAtTime(0,now(),.035);[...rotors,jet].forEach(o=>o.stop(now()+.16));motor=null}
   return
  }
  if(!motor){
   const gain=ctx.createGain(),hull=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();gain.gain.value=0;hull.type='lowpass';hull.frequency.value=4200;gain.connect(hull).connect(pan).connect(master);
   const rotors=['sine','triangle','sine'].map(type=>{const o=ctx.createOscillator();o.type=type;o.connect(gain);o.start();return o});
   const jet=ctx.createBufferSource(),air=ctx.createBiquadFilter(),blow=ctx.createGain();jet.buffer=noiseBuf;jet.loop=true;air.type='bandpass';air.Q.value=.7;blow.gain.value=0;jet.connect(air).connect(blow).connect(gain);jet.start();
   motor={gain,rotors,jet,air,blow,hull,pan}
  }
  const base=68+power*86;
  motor.rotors.forEach((o,i)=>o.frequency.setTargetAtTime(i===0?base:i===1?base*2.02:base*3+.8,now(),.075));
  motor.gain.gain.setTargetAtTime(.014+power*.024,now(),.09);
  motor.air.frequency.setTargetAtTime(420+power*1500+(boost?500:0),now(),.12);motor.blow.gain.setTargetAtTime(.25+power*1.5+(boost?1.1:0),now(),boost?.06:.18);
  motor.hull.frequency.setTargetAtTime(inside>.5?1050:4200,now(),.12);motor.pan.pan.setTargetAtTime(Math.max(-.45,Math.min(.45,lean)),now(),.1)
 }
 // Use the existing audio context so a guide clip can start on automatic
 // arrival, including mobile browsers that require a gesture to unlock audio.
 // Share pending decodes and keep at most eight recent clips. Audio is
 // predecoded off the render loop, including the next likely line.
 const cache=new Map();
 let playing=null,utter=null,epoch=0,meter=null;
 const wave=new Uint8Array(1024);let bands=null;
 function bufferFor(url){
  const key=url.href;
  if(cache.has(key)){
   const data=cache.get(key);cache.delete(key);cache.set(key,data);return data
  }
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),4200);
  const data=fetch(url,{signal:ctrl.signal}).then(res=>{
   if(!res.ok)throw Error('Audio unavailable');
   return res.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).catch(e=>{
   if(cache.get(key)===data)cache.delete(key);throw e
  }).finally(()=>clearTimeout(timeout));
  cache.set(key,data);if(cache.size>8)cache.delete(cache.keys().next().value);
  return data
 }
 function warm(url){
  if(!enabled||!ctx||!url||navigator.connection?.saveData)return;
  bufferFor(url).catch(()=>{})
 }
 function hush(){
  epoch++;
  if(utter){const u=utter;utter=null;u.onend=u.onerror=null;speechSynthesis.cancel();u.stopped?.()}
  if(playing){
   const {src,fade,onVoice}=playing;playing=null;
   fade.gain.setTargetAtTime(0,now(),.005);src.stop(now()+.035);onVoice(false)
  }
  if(master)master.gain.setTargetAtTime(.7,now(),.06);
 }
 async function narrate(url,onVoice,fallback){
  if(!enabled||!ctx){fallback();return}
  const id=++epoch;
  try{
   let buffer;
   try{buffer=await bufferFor(url)}
   catch{
    // Retry once on a cold decode or a service worker handover. Never
    // bring an earlier line back after the player has changed station.
    if(id!==epoch||!enabled)return;
    buffer=await bufferFor(url)
   }
   if(id!==epoch||!enabled)return;
   if(!meter){meter=ctx.createAnalyser();meter.fftSize=wave.length;meter.smoothingTimeConstant=.35;meter.connect(ctx.destination)}
   const src=ctx.createBufferSource(),fade=ctx.createGain();
   src.buffer=buffer;src.connect(fade).connect(meter);
   master.gain.setTargetAtTime(.28,now(),.05);
   src.onended=()=>{
    src.disconnect();fade.disconnect();
    if(id!==epoch)return;
    playing=null;master.gain.setTargetAtTime(.7,now(),.12);onVoice(false)
   };
   playing={src,fade,onVoice};src.start();onVoice(true)
  }catch{
   if(id===epoch){playing=null;master.gain.setTargetAtTime(.7,now(),.1);fallback()}
  }
 }
 function amplitude(){
  if(!playing||!meter)return 0;
  meter.getByteTimeDomainData(wave);
  let sum=0;for(let i=0;i<wave.length;i+=2){const d=wave[i]-128;sum+=d*d}
  return Math.min(1,Math.sqrt(sum/(wave.length/2))/17)
 }
 // Lip shape: +1 for a bright spread vowel such as "ee", -1 for a dark round one.
 function colour(){
  if(!playing||!meter)return 0;
  bands||=new Float32Array(meter.frequencyBinCount);meter.getFloatFrequencyData(bands);
  const hz=ctx.sampleRate/meter.fftSize,power=(a,b)=>{let s=0;for(let i=Math.round(a/hz);i<b/hz;i++)s+=10**(bands[i]/10);return s};
  const dark=power(250,850),bright=power(1700,3600);
  return dark+bright>1e-9?Math.max(-1,Math.min(1,(10*Math.log10((bright+1e-12)/(dark+1e-12))+15)/11)):0
 }
 // Every speaker follows the same meter. A browser voice has no waveform: null.
 function voice(actor,on=true){
  const live=on&&enabled&&!!(playing||utter)&&ctx?.state==='running';
  actor.voiceLevel=live?playing?amplitude():null:0;actor.voiceTone=live&&playing?colour():0
 }
 return {
  at,engine,
  get enabled(){return enabled},
  get speaking(){return !!(playing||utter)},
  // Negotiate the output device during plant loading. Stay silent and suspended
  // until an explicit play or sound gesture resumes the same context.
  prime(){if(!ctx){try{init(true)}catch{ctx=null}}},
  enable(on=true){enabled=on;if(on){init();if(master)master.gain.value=.7;ctx?.resume()}else{hush();ctx?.suspend()}},
  pause(value){if(enabled){if(value)ctx?.suspend();else ctx?.resume()}},
  fx,ambient,listen,say,deviceVoice,hush,narrate,warm,amplitude,voice,
  prepareLine(text){warm(voiceURL(text))}
 };
}
