// When Mira should offer help, and how she looks at each moment. No rendering here.

// A pilot is lost when the distance to the beacon stops improving, or keeps growing.
export class LostWatch{
 constructor(patience=11){this.patience=patience;this.reset()}
 reset(){this.best=Infinity;this.wait=0;this.lost=false}
 // Returns 'lost' once when help is due and 'found' once when the pilot is back on course.
 update(dt,distance){
  if(this.best===Infinity)this.best=distance;
  if(distance<this.best-.22){
   this.best=distance;this.wait=0;
   if(this.lost){this.lost=false;return 'found'}
   return null
  }
  this.wait+=dt*(distance>this.best+2.5?1.8:1);
  if(!this.lost&&this.wait>this.patience){this.lost=true;this.best=distance;return 'lost'}
  return null
 }
 // Keep flying after an offer: measure progress from here and wait longer next time.
 dismiss(distance){this.best=distance;this.wait=-this.patience*.6;this.lost=false}
}

// The mood Mira settles into for each step. Short reactions are laid over it.
export function moodFor(state,{wrong=false,ok=null,score=null,lost=false,talking=false}={}){
 if(state==='pre'||state==='post')return 'listen';
 if(state==='told')return ok?'happy':'think';
 if(state==='ask')return 'think';
 if(state==='scan'||state==='find')return wrong?'think':'listen';
 if(state==='correct'||state==='found')return 'happy';
 if(state==='explain')return wrong?'think':'listen';
 if(state==='done'||state==='report')return score===null||score>=1?'happy':'think';
 if(state==='fly'&&lost)return 'think';
 return talking?'calm':'listen'
}

// One reaction at a time. A new one replaces the old one, so they never pile up.
export class Reaction{
 constructor(){this.face=null;this.left=0;this.hop=0}
 set(face,seconds=1.2,hop=false){this.face=face;this.left=seconds;this.hop=hop?1:0}
 clear(){this.face=null;this.left=this.hop=0}
 step(dt){
  this.left=Math.max(0,this.left-dt);this.hop=Math.max(0,this.hop-dt*1.1);
  if(!this.left)this.face=null;return this.face
 }
}
