/* Inference runs off the UI thread; each input bitmap is closed after use. */
let hand,face,vision,lib,numHands=1,preview;
function thumbnail(bitmap){
 // Keep video conversion on the worker. Return only a small mirrored RGBA tile.
 if(!preview){
  const tile=new OffscreenCanvas(160,120);
  preview=tile.getContext('2d',{alpha:false,willReadFrequently:true});
  preview.setTransform(-1,0,0,1,160,0)
 }
 preview.drawImage(bitmap,0,0,160,120);
 return preview.getImageData(0,0,160,120)
}
self.onmessage=async ({data:d})=>{
 try{
  if(d.type==='init'){
   lib||=await import('./vendor/vision_bundle.mjs');vision||=await lib.FilesetResolver.forVisionTasks(d.base+'vendor/');
   if(d.hands&&!hand){numHands=d.numHands||1;hand=await lib.HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:d.base+'vendor/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands,minHandDetectionConfidence:d.pilot?.5:.6,minHandPresenceConfidence:d.pilot?.55:.6,minTrackingConfidence:.6})}if(d.hands&&hand&&numHands!==(d.numHands||1)){numHands=d.numHands||1;await hand.setOptions({numHands})}
   if(d.face&&!face)face=await lib.FaceLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:d.base+'vendor/face_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true,minFaceDetectionConfidence:.6,minFacePresenceConfidence:.6,minTrackingConfidence:.6});
   self.postMessage({type:'ready',hands:!!hand,face:!!face,numHands,videoFrame:typeof VideoFrame!=='undefined'&&typeof createImageBitmap==='function'});return;
  }
  if(d.type==='frame'){
   if(d.frame){
    const t=performance.now();
    try{d.bitmap=await createImageBitmap(d.frame);d.copy=performance.now()-t}
    catch{self.postMessage({type:'useBitmap'});return}
    finally{d.frame.close()}
   }
   try{
    // Send the picture before inference, so the preview never waits for the tracker.
    if(d.preview){try{const t=performance.now(),tile=thumbnail(d.bitmap);self.postMessage({type:'tile',tile,cost:performance.now()-t},[tile.data.buffer])}catch{/* Tracking can still run if conversion is unavailable. */}}
    const began=performance.now(),h=d.hands&&hand?hand.detectForVideo(d.bitmap,d.time):null;const f=d.face&&face?face.detectForVideo(d.bitmap,d.time):null;
    self.postMessage({type:'result',time:d.time,copy:d.copy||0,detect:performance.now()-began,hands:h?.landmarks||[],face:f?.faceLandmarks?.[0]||null,blendshapes:f?.faceBlendshapes?.[0]?.categories||[],handedness:h?.handedness||[]})}finally{d.bitmap.close()}
  }
 }catch(e){self.postMessage({type:'error',message:e.message||'Inference failed'})}
};
