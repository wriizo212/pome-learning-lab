import {classifyHand} from '../gesture/gesture-math.mjs';

export function gestures(button,video,status,act,handFrame,monitor){
 let generation=0,stream,worker,detector,timer,deadline,last=-1,held='',since=0,fired=false,loading=false;
 let interval=80,lastSubmit=0,inFlight=false,frameToken=0,transferVideo=false;
 // Smoothed cost of each part in ms: sending a frame, copying and detecting in the
 // worker, waiting for the answer, making the preview tile and painting it.
 const stats={frames:0,send:0,copy:0,detect:0,wait:0,tile:0,paint:0,tiles:0};
 const note=(k,v)=>{stats[k]=stats[k]?stats[k]*.85+v*.15:v};
 const base=new URL('../gesture/',import.meta.url);
 const say=message=>{if(status.said!==message)status.textContent=status.said=message};
 function stop(message='Camera off'){
  if(frameToken)video.cancelVideoFrameCallback?.(frameToken);frameToken=0;
  generation++;loading=false;clearTimeout(timer);clearTimeout(deadline);worker?.terminate();worker=null;
  stream?.getTracks().forEach(track=>track.stop());stream=null;detector?.close();detector=null;
  video.srcObject=null;video.hidden=true;held='';fired=false;last=-1;inFlight=false;act('clear');act('hideAim');
  handFrame?.(null,performance.now());Object.assign(stats,{frames:0,send:0,copy:0,detect:0,wait:0,tile:0,paint:0,tiles:0});
  button.dataset.state='';button.textContent='Start gesture camera';button.setAttribute('aria-pressed','false');say(message);
 }
 let blank=0,misses=0;
 function interpret(points,now){
  const hand=classifyHand(points);
  // One or two missed frames stop any movement but keep the hold, so a finished
  // action cannot fire again when the same hand comes back.
  if(!hand&&held&&held!=='clear'&&(!blank||now-blank<280)){blank||=now;misses++;act('clear');act('hideAim');return}
  if(blank){if(hand){if(misses>1&&now-blank>420||now-blank>900)held=null;else since+=now-blank}blank=misses=0}
  const command=!hand?'clear':hand.pinchRatio<.28?'inspect':hand.count===5?'move':hand.count===4?'role':hand.count===3?'cut':hand.count===2?'view':hand.count===1?'look':'clear';
  if(points)act('aim',1-points[8].x,points[8].y);else act('hideAim');
  if(command!==held){held=command;since=now;fired=false}
  if(command==='move'||command==='look')act(command,1-hand.palm.x,hand.palm.y);
  else{act('clear');if(!fired&&now-since>750&&command!=='clear'){act(command,1-points[8].x,points[8].y);fired=true}}
  say(({clear:hand?'Stopped':'Show a hand',move:'Walking / approaching',look:'Looking',inspect:'Pinch · inspect',cut:'Three fingers · cutaway',view:'Two fingers · camera view',role:'Four fingers · change worker'})[command]);
 }
 function schedule(id){
  if(id!==generation)return;
  if(handFrame&&video.requestVideoFrameCallback&&video.cancelVideoFrameCallback){
   frameToken=video.requestVideoFrameCallback((now,meta)=>{
    if(id!==generation)return;
    clearTimeout(timer);frameToken=0;
    // Use the decoded timestamp. A hidden video's currentTime can lag behind
    // the frame delivered here, incorrectly discarding every second sample.
    if(inFlight||performance.now()-lastSubmit<interval-10)schedule(id);
    else sample(id,meta.mediaTime)
   });
   timer=setTimeout(()=>{
    if(id!==generation)return;
    video.cancelVideoFrameCallback(frameToken);frameToken=0;
    if(inFlight)schedule(id);else sample(id)
   },Math.max(290,interval*2))
  }else timer=setTimeout(()=>sample(id),Math.max(10,lastSubmit+interval-performance.now()))
 }
 function result(id,points,taken=lastSubmit){
  if(id!==generation)return;
  clearTimeout(deadline);inFlight=false;const now=performance.now(),cost=now-lastSubmit;stats.frames++;note('wait',cost);
  const active=handFrame&&worker&&(points||monitor?.active());
  let minimum=worker?65:120;
  if(handFrame){
   minimum=worker?105:160;
   if(active)minimum=monitor?.busy()?92:51
  }
  // At 15 Hz a 55 ms detection can still consume the next frame. Avoid
  // rounding that case up to two frame periods. Never queue a second job.
  const spacing=active?Math.min(cost*1.04,66):cost*(worker?1.55:3);
  interval=Math.min(230,Math.max(minimum,interval*.45+spacing*.55));
  if(handFrame)handFrame(points,now,taken);else interpret(points,now);
  if(!frameToken)schedule(id);
 }
 async function sample(id,time=video.currentTime){
  if(id!==generation||inFlight)return;
  if(stream?.getVideoTracks()[0]?.readyState!=='live'){stop('Camera disconnected');return}
  if(video.readyState<2||time===last){timer=setTimeout(()=>sample(id),48);return}
  last=time;lastSubmit=performance.now();inFlight=true;
  try{
   if(worker){
    // Transfer the decoded frame handle directly where WebCodecs is available.
    // Keep pixel conversion away from the same thread that steers the craft.
    let sent=false;
    if(transferVideo){
     let frame;
     try{
      frame=new VideoFrame(video,{timestamp:Math.round(lastSubmit*1000)});
      worker.postMessage({type:'frame',hands:true,frame,preview:!!monitor?.active(),time:lastSubmit},[frame]);
      sent=true
     }catch{frame?.close();transferVideo=false}
    }
    if(!sent){
     const bitmap=await createImageBitmap(video);if(id!==generation){bitmap.close();return}
     worker.postMessage({type:'frame',hands:true,bitmap,preview:!!monitor?.active(),time:lastSubmit},[bitmap])
    }
    note('send',performance.now()-lastSubmit);
    if(handFrame&&video.requestVideoFrameCallback&&video.cancelVideoFrameCallback)schedule(id);
    deadline=setTimeout(()=>{if(id===generation)stop('Tracking interrupted. Restart camera to retry.')},8000);
   }else{if(monitor?.active())monitor.draw(null);result(id,detector.detectForVideo(video,lastSubmit).landmarks[0])}
  }catch{if(id===generation)stop('Tracking interrupted. Restart camera to retry.')}
 }
 function ready(id){if(id!==generation)return;loading=false;button.dataset.state='';button.textContent='Stop gesture camera';button.setAttribute('aria-pressed','true');schedule(id)}
 async function fallback(id){
  if(id!==generation)return;worker?.terminate();worker=null;clearTimeout(deadline);inFlight=false;
  try{
   const lib=await import('../gesture/vendor/vision_bundle.mjs');
   const files=await lib.FilesetResolver.forVisionTasks(new URL('vendor/',base).href);
   if(id!==generation)return;
   const model=await lib.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('vendor/hand_landmarker.task',base).href},runningMode:'VIDEO',numHands:1});
   if(id!==generation){model.close();return}detector=model;interval=150;ready(id);
  }catch{if(id===generation)stop('Tracking unavailable. Try another browser or use the movement controls.')}
 }
 button.onclick=async()=>{
  if(stream||loading){stop();return}const id=++generation;loading=true;
  button.dataset.state='busy';button.textContent='Cancel camera';say('Requesting camera…');
  try{
   let s;
   try{
    s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:320,max:handFrame?400:640},height:{ideal:240,max:handFrame?300:480},frameRate:{ideal:15,max:handFrame?15:20}}})
   }catch(error){
    if(id!==generation)return;
    if(error.name!=='OverconstrainedError')throw error;
    s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:320},height:{ideal:240},frameRate:{ideal:15}}})
   }
   if(id!==generation){s.getTracks().forEach(t=>t.stop());return}
   stream=s;
   const track=s.getVideoTracks()[0];
   if(!track||track.readyState!=='live'){stop('Camera disconnected');return}
   track.onended=()=>{if(id===generation)stop('Camera disconnected')};
   video.srcObject=s;await video.play();if(id!==generation)return;
   if(track.readyState!=='live'){stop('Camera disconnected');return}
   video.hidden=false;say('Loading hand tracking…');
   if(!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas){await fallback(id);return}
   try{worker=new Worker(new URL('camera-worker.js?v=lab57',base))}catch{await fallback(id);return}
   let started=false;
   const fail=()=>{if(id!==generation||!worker)return;if(!started)fallback(id);else stop('Tracking interrupted. Restart camera to retry.')};
   worker.onerror=fail;worker.onmessage=({data})=>{
    if(id!==generation)return;
    if(data.type==='ready'){
     transferVideo=!!(handFrame&&window.VideoFrame&&data.videoFrame);
     clearTimeout(deadline);started=true;interval=80;ready(id)
    }
    else if(data.type==='useBitmap'){transferVideo=false;clearTimeout(deadline);inFlight=false;if(!frameToken)schedule(id)}
    else if(data.type==='tile'){
     note('tile',data.cost);stats.tiles++;
     if(monitor?.active()){const t=performance.now();monitor.draw(data.tile);note('paint',performance.now()-t)}
    }
    else if(data.type==='result'){note('copy',data.copy);note('detect',data.detect);result(id,data.hands?.[0],data.time)}
    else if(data.type==='error')fail();
   };
   deadline=setTimeout(fail,30000);
   worker.postMessage({type:'init',base:new URL('./',base).href,hands:true,numHands:1,pilot:!!handFrame});
  }catch(e){if(id===generation)stop(e.name==='NotAllowedError'?'Camera permission was declined. You can use the movement controls.':'Camera unavailable. Check the device and try again.')}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',()=>stop());
 stop.stats=stats;return stop;
}
