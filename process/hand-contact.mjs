import * as T from './three.module.min.js';

// Glove dimensions in metres, in the palm joint's own frame. "Depth" runs out of
// the palm, "along" runs from the wrist to the fingertips.
export const glove={
 along:.024,length:[.023,.026,.023,.018],tip:.0125,radius:.0085,pad:.0075,
 palm:.021,thumb:{depth:.018,along:-.005,length:.035,radius:.0105},across:j=>-.024+.016*j
};
const clamp=T.MathUtils.clamp;

// Close every finger until its surface meets a round handle. The handle runs
// across the palm; its centre is given as depth and distance along the hand.
export function wrapFingers(depth,along,radius){
 const tangent=(x,y,gap)=>{
  const m=Math.hypot(x,y);return Math.atan2(x,y)-Math.asin(Math.min(1,gap/m))
 };
 const bases=[],tips=[];
 for(const length of glove.length){
  const y=along-glove.along,a=clamp(tangent(depth,y,radius+glove.radius),-.12,1.4);
  const b=tangent(depth-length*Math.sin(a),y-length*Math.cos(a),radius+glove.pad);
  bases.push(a);tips.push(clamp(b-a,0,1.45))
 }
 // The thumb goes round the other side of the same handle.
 const {thumb}=glove,x=depth-thumb.depth,y=along-thumb.along;
 const swing=Math.atan2(x,y)+Math.asin(Math.min(1,(radius+thumb.radius)/Math.hypot(x,y)));
 return {bases,tips,thumb:[0,0,Math.min(swing,1.95)]}
}

// Two-bone arm solved from the point where the glove meets the object. Working in
// the torso's frame keeps the result exact for characters scaled to their height.
export function touchArms({arms,hands,grips}){
 const down=new T.Vector3(0,-1,0),inverse=new T.Matrix4(),basis=new T.Matrix4();
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),anchor=new T.Vector3(),step=new T.Vector3();
 const axis=new T.Vector3(),elbow=new T.Vector3(),current=new T.Vector3(),pole=new T.Vector3(),wrist=new T.Vector3();
 const q=new T.Quaternion(),upper=new T.Quaternion(),turn=new T.Quaternion();
 const goals=[0,1].map(()=>({at:new T.Vector3(),turn:new T.Quaternion(),pole:new T.Vector3()}));
 const result={miss:0,bend:0};
 // Fingertip centre with the finger's present curl.
 function fingertip(i){
  const base=grips[i].bases[0],tip=grips[i].tips[0];
  return anchor.set(0,-glove.tip,0).applyQuaternion(tip.quaternion).add(tip.position)
   .applyQuaternion(base.quaternion).add(base.position)
 }
 function resolve(i,spec,goal){
  const side=i?1:-1;
  y.copy(spec.finger).transformDirection(inverse).negate();
  x.copy(spec.face).transformDirection(inverse).multiplyScalar(-side);
  x.addScaledVector(y,-x.dot(y)).normalize();z.crossVectors(x,y);
  goal.turn.setFromRotationMatrix(basis.makeBasis(x,y,z));
  if(spec.anchor==='tip')fingertip(i);
  else anchor.set(-side*spec.anchor[0],-spec.anchor[1],spec.anchor[2]);
  goal.at.copy(spec.at).applyMatrix4(inverse).sub(anchor.applyQuaternion(goal.turn));
  goal.pole.set(side*spec.pole[0],spec.pole[1],spec.pole[2])
 }
 // Hold `from`, move to `to` by share w, and let the pose keep 1-weight of the arm.
 return function touch(i,from,to,w=0,weight=1,arc=null){
  result.miss=result.bend=0;
  if(!(weight>0))return result;
  const [shoulder,forearm]=arms[i],hand=hands[i],torso=shoulder.parent;
  torso.updateWorldMatrix(true,false);inverse.copy(torso.matrixWorld).invert();
  const [a,b]=goals;
  resolve(i,from,a);
  if(to&&w>0){
   resolve(i,to,b);a.at.lerp(b.at,w);a.turn.slerp(b.turn,w);a.pole.lerp(b.pole,w);
   if(arc){
    // Swing out, up and back between the two so the hand clears what it leaves.
    const k=4*w*(1-w);a.at.x+=(i?1:-1)*arc[0]*k;a.at.y+=arc[1]*k;a.at.z+=arc[2]*k
   }
  }
  upper.copy(shoulder.quaternion);current.copy(forearm.position).applyQuaternion(upper);
  q.copy(upper).multiply(forearm.quaternion);
  if(weight<1){
   wrist.copy(hand.position).applyQuaternion(q).add(current).add(shoulder.position);
   a.at.lerpVectors(wrist,a.at,weight);
   a.turn.copy(turn.copy(q).multiply(hand.quaternion).slerp(a.turn,weight))
  }
  axis.copy(a.at).sub(shoulder.position);
  const l=forearm.position.length(),m=hand.position.length(),full=axis.length(),d=clamp(full,.05,l+m-.0015);
  result.miss=full-d;axis.divideScalar(full);
  // Let the elbow swing from the posed side of the arm to the preferred side.
  step.copy(current).addScaledVector(axis,-current.dot(axis)).normalize();
  pole.copy(a.pole).addScaledVector(axis,-a.pole.dot(axis)).normalize();
  pole.lerpVectors(step,pole,weight).addScaledVector(axis,-pole.dot(axis)).normalize();
  const s=(l*l-m*m+d*d)/(2*d);
  elbow.copy(axis).multiplyScalar(s).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-s*s)));
  shoulder.quaternion.premultiply(turn.setFromUnitVectors(current.normalize(),step.copy(elbow).normalize()));
  q.copy(shoulder.quaternion).invert();
  step.copy(axis).multiplyScalar(d).sub(elbow).normalize().applyQuaternion(q);
  current.copy(down).applyQuaternion(forearm.quaternion);
  forearm.quaternion.premultiply(turn.setFromUnitVectors(current,step));
  q.copy(shoulder.quaternion).multiply(forearm.quaternion).invert();
  hand.quaternion.copy(q.multiply(a.turn));
  result.bend=Math.acos(clamp(-current.copy(down).applyQuaternion(hand.quaternion).y,-1,1));
  return result
 }
}

// Contact points for the reception trolley. Positions use the trolley's frame:
// +x towards the operator's left, +y up and +z away from the operator.
export const deck=.595;
const scale=.855;
const grip=(depth,along,radius,across,angles)=>({anchor:[depth,along,across],fit:wrapFingers(depth,along,radius),...angles});
// Hand angles in radians: yaw across the trolley, pitch up from level, roll about
// the finger. The pole is the side to which the elbow swings: out, up, back.
export const holds={
 cap:grip(.067,.044,.0425/scale,-.011,{yaw:-.3,pitch:.1,pole:[.8,-.3,.6]}),
 knob:grip(.0485,.02,.0225/scale,-.006,{yaw:.25,pitch:-.05,pole:[.8,-.2,.6]}),
 key:{anchor:'tip',yaw:-.3,pitch:-.72,roll:0,pole:[.8,-.25,.5],pad:.0079},
 glass:{anchor:'tip',pad:.005,pole:[.8,-.6,-.2]}
};
export function deskHands(operator,{X,Y,Z}){
 const spec=pole=>({at:new T.Vector3(),finger:new T.Vector3(),face:new T.Vector3(),anchor:'tip',pole});
 const place=(v,x,y,z)=>v.set(X-2.12+z,Y+y,Z+2.75-x),aim=(v,x,y,z)=>v.set(z,y,-x).normalize();
 const rests=[spec(),spec()],low=[.75,0,.6],high=[.8,.4,.5],tool=spec([.8,-.8,.3]);

 // Travel first, then close: the hand is in place at four fifths of the reach.
 const travel=g=>T.MathUtils.smoothstep(g,0,.8),close=g=>T.MathUtils.smoothstep(g,.7,1),open=g=>T.MathUtils.smoothstep(g,.05,.5);
 const wristAnchor=[0,0,0];rests.forEach(r=>r.anchor=wristAnchor);
 // Palm down with the heel and fingertips on the surface.
 function rest(i,x,top=deck,lift=0,z=-.12){
  const r=rests[i],turn=i?.12:-.12;
  place(r.at,x,top+.033+lift,z);aim(r.finger,turn,-.36,1);aim(r.face,0,-1,-.36);
  // On top of an instrument the elbow comes up so the forearm clears its edge.
  r.pole=top>deck?high:low;return r
 }
 const hold=(name,x,y,z)=>{
  const {anchor,yaw,pitch,pole}=holds[name];tool.anchor=anchor;tool.pole=pole;place(tool.at,x,y,z);
  aim(tool.finger,-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  aim(tool.face,Math.cos(yaw),0,Math.sin(yaw));return tool
 };
 const fingertip=(name,x,y,z,nx,ny,nz)=>{
  tool.anchor='tip';tool.pole=holds[name].pole;const r=holds[name].pad;place(tool.at,x+nx*r,y+ny*r,z+nz*r)
 };
 return {
  rest,travel,close,open,
  cap:(x,y,z)=>hold('cap',x,y,z),
  knob:(x,y,z)=>hold('knob',x,y,z),
  // Index pad on the glass, just in front of the clamp bar.
  glass(x,y,radius=.0669,depth=0){
   const c=Math.cos(.2),s=Math.sin(.2);fingertip('glass',x+radius*c,y,depth+radius*s,c,0,s);
   aim(tool.finger,-.85,-.05,.53);aim(tool.face,.25,-.9,.4);return tool
  },
  key(x,y,z){
   const {yaw,pitch,roll}=holds.key,s=Math.sin(pitch),c=Math.cos(pitch),u=Math.sin(roll),v=Math.cos(roll);
   fingertip('key',x,y,z,0,1,0);
   aim(tool.finger,-Math.sin(yaw)*c,s,Math.cos(yaw)*c);
   aim(tool.face,-Math.sin(yaw)*s*v+Math.cos(yaw)*u,-c*v,Math.cos(yaw)*s*v+Math.sin(yaw)*u);return tool
  },
  // An open hand above the counter while the analyst explains.
  explain(x,t){
   tool.anchor=wristAnchor;tool.pole=low;place(tool.at,x+.012*Math.sin(t*1.7),.765+.016*Math.sin(t*3.4),-.125);
   aim(tool.finger,.3,.42+.1*Math.sin(t*3.4+.6),.8);aim(tool.face,.7,.62,-.2);return tool
  },
  touch:operator.touch
 }
}
