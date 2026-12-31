/*
 Two fingers on a 3D model bring it closer or move it away. One finger still turns the model.
 scale: called with how much wider the fingers are than a moment ago (1.05 is a little closer).
*/
export function pinch(canvas,scale){
 const at=new Map(),o={capture:true};let far=0;
 const gap=()=>{const [a,b]=[...at.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;at.set(e.pointerId,{x:e.clientX,y:e.clientY});if(at.size<2)return;
  // The first finger was turning the model: that ends here, so it does not jump or count as a tap.
  if(at.size===2){far=gap();canvas.dispatchEvent(new PointerEvent('pointercancel',{pointerId:-1}))}e.stopImmediatePropagation()},o);
 canvas.addEventListener('pointermove',e=>{
  if(!at.has(e.pointerId))return;at.set(e.pointerId,{x:e.clientX,y:e.clientY});if(at.size<2)return;
  e.stopImmediatePropagation();if(at.size===2){const now=gap();if(far>20&&now>20)scale(now/far);far=now}},o);
 const off=e=>{at.delete(e.pointerId);far=at.size===2?gap():0};
 // Two fingers move the model, not the page behind it.
 for(const n of ['touchstart','touchmove'])canvas.addEventListener(n,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,off,o)
}
