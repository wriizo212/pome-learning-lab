import {workwear} from './workwear.mjs?v=lab47';
import * as T from './three.module.min.js';
const clamp=T.MathUtils.clamp, TAU=Math.PI*2;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};

// Quadratic fillets keep the scheduled arrival times and keep feet on the track.
// The start and end anchors stay exact, including close approaches to equipment.
export function roundRoute(step,d,point){
 const segs=step.segs;
 for(let i=1;i<segs.length;i++){
  const a=segs[i-1],b=segs[i],radius=Math.min(.34,a.l*.32,b.l*.32);
  if(!radius||Math.abs(d-b.from)>=radius)continue;
  const u=.5+.5*(d-b.from)/radius;
  for(let j=0;j<3;j++)point[j]=b.a[j]+radius*((1-u)**2*(a.a[j]-b.a[j])/a.l+u*u*(b.b[j]-b.a[j])/b.l);
  break
 }
 return point
}

// Ankle path in body space. In stance the boot travels backwards by the
// distance the worker advances. The recovery arc clears the floor on swing.
export function footCycle(phase,weight,run,uphill,out){
 const f=(phase/TAU%1+1)%1,stance=.48-.16*run,land=(.72+.43*run)*stance*.5/.89;
 const swing=clamp((f-stance)/(1-stance),0,1);
 const reach=f<stance?1-2*f/stance:2*smooth(swing)-1;
 const rise=Math.sin(Math.PI*swing)**2;
 out.forward=weight*reach*land;
 out.up=weight*rise*(.063+.055*run)+out.forward*uphill;
 // Heel strike, flat stance, toe-off, then a relaxed ankle through swing.
 const heel=.16*(1-smooth(f/.105))+.16*smooth((f-.91)/.09);
 const toe=smooth((f-stance+.115)/.115)*(1-smooth(swing/.5));
 out.roll=weight*(heel-(.22+.18*run)*toe-.18*rise);
 return out
}

export function bootsOnGround({legs,boots,pelvis,torso}){
 const feet=[{},{}];
 let amount=0;
 return function place(phase,weight,run,slope,dt,job){
  const active=!job&&weight>0;
  amount+=(Number(active)-amount)*(1-Math.exp(-dt*20));
  if(job==='air')amount=0;
  if(!active&&amount<.001)return;
  const a=.196,b=.171;
  if(active)for(let i=0;i<2;i++)footCycle(phase+i*Math.PI,weight,run,slope,feet[i]);
  let hipY=.421-weight*(.024+.009*Math.cos(phase*2-.2));
  for(const foot of feet){
   if(foot.up===undefined)continue;
   // Keep both leg targets inside the reach of the two-link chain.
   hipY=Math.min(hipY,.058+foot.up+Math.sqrt(Math.max(0,(a+b-.001)**2-foot.forward**2)))
  }
  const adjust=(hipY-pelvis.position.y)*amount;
  pelvis.position.y+=adjust;
  // The torso inherits the pelvis. Counter-translating it here lifted the jacket off the belt.
  for(let i=0;i<2;i++){
   const [hip,knee]=legs[i],foot=feet[i],boot=boots[i];
   const rollLift=Math.max(0,Math.sin(foot.roll)*(foot.roll>0?.045:-.12));
   const height=hipY-.058-foot.up-rollLift+(i?1:-1)*.069*Math.sin(pelvis.rotation.z);
   const r=clamp(Math.hypot(foot.forward,height),.095,a+b-.00001);
   const bend=Math.acos(clamp((r*r-a*a-b*b)/(2*a*b),-1,1));
   const lift=Math.atan2(foot.forward,height)+Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend));
   hip.rotation.x+=(lift-hip.rotation.x)*amount;knee.rotation.x+=(-bend-knee.rotation.x)*amount;
   boot.rotation.x=(bend-lift+foot.roll)*amount
  }
 }
}

// Solve the elbow in the plane defined by the shoulder, grip and outward pole.
// Hand targets are on the tool shaft itself rather than in a second animation.
export function handContacts(arms,tools){
 const axisTmp=new T.Vector3(),axis=new T.Vector3(),pole=new T.Vector3(),elbow=new T.Vector3(),target=new T.Vector3();
 const q=new T.Quaternion(),local=new T.Vector3(),down=new T.Vector3(0,-1,0);
 let grip=0;
 return function align(job,t,dt,carry,press,lift){
  const kind=({rake:'rake',dump:'rake',dip:'dipper',shovel:'shovel',harvest:'pole',fish:'rod'})[job]||carry;
  const tool=tools[kind];
  if(!press&&job!=='valve'&&(!tool?.shaft||!tool.g.visible)){grip=0;return}
  grip=lift??(press?smooth(t/.46)*(1-smooth((t-1.05)/.61)):grip+(1-grip)*(1-Math.exp(-dt*14)));
  for(let i=0;i<2;i++){
   const [shoulder,forearm]=arms[i],side=i?1:-1;
   const reach=kind==='pole'?.26:kind==='rod'?.15:.17;
   if(press){
    if(i===0)continue;
    target.copy(press);shoulder.parent.worldToLocal(target);
    if(lift==null)target.z+=.019+.017*(1-Math.sin(smooth((t-.3)/.85)*Math.PI));
    target.sub(shoulder.position)
   }else if(job==='valve'){
    // Both hands follow the rim for the power stroke and slide back to regrip.
    const f=t%1,angle=.56-1.12*(smooth(f/.72)-smooth((f-.72)/.28));
    target.set(side*.13*Math.cos(angle),.36+side*.13*Math.sin(angle),-.196+.034*Math.sin(Math.max(0,f-.72)*Math.PI/.28)).sub(shoulder.position)
   }else target.set(0,0,i?.018:-reach).applyQuaternion(tool.shaft.quaternion)
    .add(tool.shaft.position).applyQuaternion(tool.g.quaternion).add(tool.g.position).sub(shoulder.position);
   const a=forearm.position.length(),b=.13,d=clamp(target.length(),.049,a+b-.001);
   axis.copy(target).normalize();pole.set(side*.9,-1,.32).addScaledVector(axis,-pole.dot(axis)).normalize();
   const x=(a*a-b*b+d*d)/(2*d);
   elbow.copy(axis).multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-x*x)));
   local.copy(forearm.position).normalize();
   q.setFromUnitVectors(local,axisTmp.copy(elbow).normalize());
   shoulder.quaternion.slerp(q,grip);
   local.copy(axis).multiplyScalar(d).sub(elbow).normalize().applyQuaternion(q.copy(shoulder.quaternion).invert());
   forearm.quaternion.slerp(q.setFromUnitVectors(down,local),grip)
  }
 }
}

// One draw per articulated body. Existing joint objects drive the palette;
// tools, tags and facial expressions remain independently animated.
export function bindUniform(root,joints,material,outfit){
 root.updateMatrixWorld(true);
 const positions=[],normals=[],colours=[],uv=[],indices=[],weights=[],faces=[];
 const inv=root.matrixWorld.clone().invert(),matrix=new T.Matrix4();
 for(const [i,joint] of joints.entries()){
  const part=joint.children.find(o=>o.isMesh&&o.material===material);
  if(!part)continue;
  matrix.multiplyMatrices(inv,part.matrixWorld);
  const geo=part.geometry.applyMatrix4(matrix),attrs=geo.attributes;
  const offset=positions.length/3;
  if(geo.index)for(const j of geo.index.array)faces.push(j+offset);
  else for(let j=0;j<attrs.position.count;j++)faces.push(j+offset);
  positions.push(...attrs.position.array);normals.push(...attrs.normal.array);
  colours.push(...attrs.color.array);uv.push(...attrs.uv.array);
  for(let j=0;j<attrs.position.count;j++){indices.push(i,0,0,0);weights.push(1,0,0,0)}
  joint.remove(part);geo.dispose()
 }
 if(outfit)workwear({positions,normals,colours,uv,indices,weights,faces},joints,outfit);
 const geometry=new T.BufferGeometry();geometry.setIndex(faces);
 for(const [name,values,n] of [['position',positions,3],['normal',normals,3],['color',colours,3],['uv',uv,2],['skinWeight',weights,4]])
  geometry.setAttribute(name,new T.Float32BufferAttribute(values,n));
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 const body=new T.SkinnedMesh(geometry,material);
 root.add(body);body.bind(new T.Skeleton(joints));
 body.boundingSphere=new T.Sphere(new T.Vector3(0,.54,0),.94);body.receiveShadow=true;
 return body
}

// Remember the path actually taken by the player. Reversing a walked route keeps
// a released NPC out of the ponds without inventing a straight-line shortcut.
export function rememberPath(path,p){
 const last=path.at(-1);
 if(last&&Math.hypot(p.x-last.x,p.z-last.z)<.115)return;
 for(let i=path.length-2;i>=Math.max(0,path.length-30);i--){
  if(Math.hypot(p.x-path[i].x,p.z-path[i].z)<.082){path.length=i+1;return}
 }
 if(path.length>1){
  const a=path.at(-2),dx=p.x-a.x,dz=p.z-a.z;
  const len=Math.hypot(dx,dz),dot=dx*(p.x-last.x)+dz*(p.z-last.z);
  if(dot>0&&len<1.2&&Math.abs(dx*(last.z-a.z)-dz*(last.x-a.x))<len*.012)path.pop()
 }
 path.push({x:p.x,z:p.z})
}
export function returnToShift(a,dt,ground){
 const path=a.route,p=a.g.position;
 let left=dt*.78,walked=0;
 while(path.length&&left>0){
  const q=path.at(-1),dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
  if(len<.002){path.pop();continue}
  const turn=Math.atan2(-dx,-dz)-a.heading;
  a.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*10));
  const move=Math.min(left,len);
  p.x+=dx/len*move;p.z+=dz/len*move;
  if(move===len)path.pop();
  left-=move;walked+=move
 }
 p.y+=(ground(p.x,p.z,p.y)-p.y)*(1-Math.exp(-dt*16));a.g.rotation.y=a.heading;
 a.returnPhase=(a.returnPhase||0)+walked*TAU/.72
}
