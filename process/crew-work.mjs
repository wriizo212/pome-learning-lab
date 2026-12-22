/*
 How the crew works, without any drawing. Each tool job gains the steps around it: walk up,
 look, use the tool, write it down, hand over, go back to the route. Everything here counts
 a piece of work once per visit, so a chat or a player taking over can pause a task but
 never repeats it.
*/
const LOOK={
 operator:{rake:[2.2,'Looking for blocked bars before raking'],valve:[1.8,'Watching the flow before turning the valve']},
 sampler:{dip:[1.8,'Checking the water surface before sampling'],test:[1.6,'Checking the label on the bottle']},
 tech:{tablet:[1.6,'Looking at the gauge first'],kneel:[2,'Listening for a strange noise']},
 handler:{shovel:[1.8,'Finding the dry part of the cake']},
 officer:{detector:[1.7,'Checking the wind direction']},
 harvester:{harvest:[1.7,'Looking for loose fruit under the palm']}
};
const AFTER={sampler:{dip:[2.4,'hold','Closing and labelling the bottle']},handler:{tip:[1.6,'watch','Checking that the heap is steady']}};
// Returns [{task,key}]. A key stays the same for the same piece of work in every version of a round.
export function workOrder(plan,kit,extra=[],at=0){
 const rows=plan.map((task,i)=>({task,key:String(i)}));
 rows.splice(at,0,...extra.map(task=>({task,key:null})));
 return rows.flatMap(({task,key})=>{
  const [kind,job,,face]=task;if(kind!=='do')return [{task,key}];
  const look=LOOK[kit]?.[job],after=AFTER[kit]?.[job],out=[];
  if(look)out.push({task:['do','watch',look[0],face,look[1]],key:key&&key+'.look'});
  out.push({task,key});
  if(after)out.push({task:['do',after[1],after[0],face,after[2]],key:key&&key+'.after'});
  return out
 })
}

// Each arrival at a step is one visit. once() answers true a single time per visit and name.
export function visits(){
 let step=null,n=0;const done=new Set();
 return {
  at(s){if(s!==step){step=s;n++;done.clear()}return n},
  once(name){if(done.has(name))return false;done.add(name);return true},
  get number(){return n}
 }
}

// Places where two workers' jobs would put them on the same spot.
export function sharedSpots(plans,gap=.62){
 const spots=[];
 plans.forEach((plan,who)=>{for(const step of plan)if(step.kind==='do'){
  let spot=spots.find(s=>Math.hypot(s.x-step.at[0],s.z-step.at[1])<gap);
  if(!spot)spots.push(spot={x:step.at[0],z:step.at[1],who:new Set(),steps:[]});
  spot.who.add(who);spot.steps.push(step)
 }});
 const shared=spots.filter(s=>s.who.size>1);
 for(const s of shared)for(const step of s.steps)step.spot=s;
 return shared
}
export const APPROACH=1.15,LEAVE=.55;
// One worker at a time, and one spot per worker, so nobody can wait in a circle.
export function turnTaking(){
 const held=new Map();
 const release=who=>{for(const [spot,w] of held)if(w===who)held.delete(spot)};
 return {
  release,holder:spot=>held.get(spot),
  // left: metres still to walk. gone: metres walked away from the last spot.
  ask(who,step,next,left,gone){
   const spot=step.kind==='do'?step.spot:left<APPROACH?next?.spot:null;
   if(!spot){if(step.kind==='do'||gone>LEAVE)release(who);return true}
   const by=held.get(spot);
   if(by!==undefined&&by!==who)return false;
   if(by===undefined){release(who);held.set(spot,who)}
   return true
  }
 }
}

// The shift board: a note left for a colleague waits in a pocket until that colleague comes.
export function shiftBoard(people){
 const slot=new Map(people.map((p,i)=>[p,{to:p,note:null,index:i}])),log=[];
 return {
  people,log,
  post(from,to,text){const s=slot.get(to);if(!s)return false;s.note={from,to,text};log.push({kind:'post',from,to,text});if(log.length>12)log.shift();return true},
  take(who){const s=slot.get(who),n=s?.note;if(!n)return null;s.note=null;log.push({kind:'take',from:n.from,to:who,text:n.text});if(log.length>12)log.shift();return n},
  waiting:()=>people.map(p=>slot.get(p).note)
 }
}

// Too close to pass: the later name on the list stops and lets the other one through.
// In the same direction, the person behind waits.
export function givesWay(me,other){
 if(!other.walking)return false;
 const dx=other.x-me.x,dz=other.z-me.z,d=Math.hypot(dx,dz);
 const fx=-Math.sin(me.heading),fz=-Math.cos(me.heading),ahead=dx*fx+dz*fz;
 const same=-Math.sin(other.heading)*fx-Math.cos(other.heading)*fz>.35;
 if(same?ahead<=.05:me.order<other.order)return false;
 return ahead>d*.1&&(d<.48||d<1.05&&Math.abs(dx*fz-dz*fx)<.4)
}
/*
 Walking past people: how far to leave the lane, + is my left. Each person is given by where my
 lane comes closest to them: `along` metres ahead of me and `side` metres to my left of the lane.
 Both walkers read where the other really is, so if one has no room, the other makes the space.
*/
export const ROOM=.46;
const near=p=>p.along>-.2&&p.along<1.9;
export function passing(people,aside=0){
 const seen=people.filter(near);if(!seen.length)return 0;
 const first=Math.min(...seen.map(p=>Math.max(0,p.along)));
 let best=0,low=Infinity;
 for(let n=-5;n<=5;n++){
  const s=n*.1;let cost=Math.abs(s)*.35+Math.abs(s-aside)*.22;
  for(const p of seen){
   // The nearest person counts most. The lane can still change before the next one.
   const weight=Math.max(.12,1-(Math.max(0,p.along)-first)*1.5);
   cost+=Math.max(0,ROOM-Math.abs(s-p.side))*4*weight;
   // Meeting: both keep left. Same direction: the earlier name on the list keeps left.
   if(p.walking&&Math.abs(p.side)<.3)cost+=(p.same&&!p.first?s>0:s<0)?.25:0
  }
  if(cost<low-1e-9){low=cost;best=s}
 }
 return best
}
