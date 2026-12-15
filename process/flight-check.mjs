// Optional flight test. Retain counters only, never video or coordinates.
export class FlightCheck{
 constructor(){this.cancel()}
 cancel(){this.state='off'}
 arm(){
  this.state='waiting';this.palm=this.brake=this.left=this.right=0;
  this.windows=0;this.smooth=0;this.frames=0;this.minimum=Infinity;this.longest=0
 }
 sample(hand,now){
  if(this.state==='waiting'&&hand.pose!=='idle'){
   this.state='running';this.start=this.tick=this.previous=now
  }
  if(this.state!=='running')return;
  const elapsed=now-this.start;
  if(elapsed<5000&&hand.pose==='thrust')this.palm++;
  if(elapsed>=5000&&elapsed<10000&&(hand.pose==='turn'||hand.pose==='thrust')){
   if(hand.x<-.1)this.left++;
   if(hand.x>.1)this.right++
  }
  if(elapsed>=10000&&hand.pose==='brake')this.brake++
 }
 frame(now){
  if(this.state!=='running')return;
  this.longest=Math.max(this.longest,now-this.previous);this.previous=now;this.frames++;
  if(now-this.tick>=1000){
   const fps=Math.round(1000*this.frames/(now-this.tick));
   if(fps>=60)this.smooth++;
   this.minimum=Math.min(this.minimum,fps);
   this.frames=0;this.tick=now;this.windows++;
   if(this.windows>=15)this.state='complete'
  }
 }
 get passed(){return Number(this.palm>=2)+Number(this.left>=2&&this.right>=2)+Number(this.brake>=2)}
 label(now,tr){
  if(this.state==='waiting')return tr('Show your palm to start|Tunjuk tapak tangan untuk mula');
  if(this.state==='complete')return tr('Gestures|Gerakan')+' '+this.passed+'/3\n≥60 FPS · '+this.smooth+'/'+this.windows+' s\nMin '+this.minimum+' FPS\n'+tr('Max gap|Sela maks.')+' '+Math.round(this.longest)+' ms';
  if(this.state!=='running')return '';
  const elapsed=now-this.start,index=Math.min(2,Math.floor(elapsed/5000));
  const action=['Open palm|Buka tapak tangan','Move left and right|Gerak kiri dan kanan','Make a fist|Genggam tangan'][index];
  return (index+1)+'/3 · '+tr(action)+' · '+Math.max(0,5-Math.floor((elapsed-index*5000)/1000))+' s'
 }
}
