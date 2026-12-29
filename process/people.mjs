import * as T from './three.module.min.js';
import {loadModel,packMaps,finish} from './asset.mjs?v=lab114';
import {BALL} from './gait.mjs?v=lab52';

/*
 The crew's clothes, boots, helmets, heads and gear, modelled in Blender (cloth draped by its cloth
 solver) and worn by the same skeleton as before, so gait, hands and faces work as they did.
 One picture serves everyone. Each worker's own colours are painted on the points; the metal
 channel, which clothes do not need, marks what keeps its painted colour: tape, zip, boots, dirt.
 A lighter figure takes over further away. loadPeople() gives null when a file is missing, and the
 older clothes are then used.
*/
const step=T.MathUtils.smoothstep,FAR=6.5;
export const loadPeople=(sharp,how)=>loadModel('crew1',['p'],sharp,how).catch(e=>{console.warn('Crew model skipped',e);return null});
export async function peopleKit(renderer,loading){
 const made=await loading;if(!made)return null;
 // Without a graphics card yet, the clothes are filled later, by paint().
 if(!renderer)return Object.assign(kitOf(made),{paint:r=>packMaps(r,made.maps)});
 await packMaps(renderer,made.maps);return kitOf(made)
}

// Which points follow which joint, from the place of each point in the rest pose (pelvis frame).
// Every rule gives [joint name, share] pairs; left and right are found from the side of the point.
const hem=y=>1-step(y,-.065,.03),bend=y=>1-step(y,-.228,-.165);
const RULE={
 trousers(x,y){const t=hem(y),r=step(x,-.016,.016),k=bend(y);return [['pelvis',1-t],['hipL',t*(1-r)*(1-k)],['hipR',t*r*(1-k)],['kneeL',t*(1-r)*k],['kneeR',t*r*k]]},
 vest(x,y){const c=step(y,.04,.12),t=.4*(1-step(y,-.035,.035)),r=step(x,-.05,.05);return [['pelvis',(1-c)*(1-t)],['chest',c],['hipL',(1-c)*t*(1-r)],['hipR',(1-c)*t*r]]},
 sleeve(x,y,z,s){const e=1-step(y,.134,.196),a=Math.max(step(Math.abs(x),.108,.148),1-step(y,.22,.27));return [['chest',(1-e)*(1-a)],['arm'+s,(1-e)*a],['elbow'+s,e]]},
 boot(x,y,z,s){const f=1-step(y,-.353,-.306);return [['knee'+s,1-f],['foot'+s,f]]},
 chest:()=>[['chest',1]],head:()=>[['head',1]]
};
// part: [rule, colour it takes, also on the left side]
const PART={trousers:['trousers','cloth'],vest:['vest','vest'],pouch:['vest'],shirt:['chest','cloth'],collar:['chest','cloth'],neck:['chest','skin'],radio:['chest'],badge:['chest'],
 sleeve:['sleeve','cloth',true],boot:['boot',null,true],sole:['boot',null,true],laces:['boot',null,true],
 ears:['head','skin'],hair:['head','hair'],helmet:['head','hat'],liner:['head'],muffs:['head','cups'],hat:['head','hat']};

function kitOf({shapes,maps}){
 const material=finish(maps.p,{repeat:23,metalness:0,marks:false}),before=material.onBeforeCompile,key=material.customProgramCacheKey(),packed=!maps.p.rm;
 material.vertexColors=true;material.side=T.DoubleSide; // cuffs, sleeves and hems show their inside
 material.onBeforeCompile=s=>{before(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`diffuseColor.rgb*=mix(vColor,vec3(1.),${packed?'second.a':'texture2D(metalnessMap,vMetalnessMapUv).b'});`)};
 material.customProgramCacheKey=()=>'crew'+key;
 const middle=n=>{const u=shapes[n].attributes.uv,a=[0,0];for(let i=0;i<u.count;i++){a[0]+=u.getX(i)/u.count;a[1]+=u.getY(i)/u.count}return a};
 const plain=middle('plain');
 // A leather patch: where a point of a glove, measured from its own joint, finds its picture.
 const leather=(()=>{const g=shapes.swatch,p=g.attributes.position,u=g.attributes.uv,find=(x,y)=>{let b=0,d=9;for(let i=0;i<p.count;i++){const e=Math.hypot(p.getX(i)-.4-x,p.getY(i)-y);if(e<d){d=e;b=i}}return [u.getX(b),u.getY(b)]};
  const o=find(0,0),a=find(.16,0),b=find(0,.16),wrap=v=>.5+.46*Math.sin(v*17);
  return (x,y,z)=>{const s=wrap(x+z),t=wrap(y+.4*x);return [o[0]+(a[0]-o[0])*s+(b[0]-o[0])*t,o[1]+(a[1]-o[1])*s+(b[1]-o[1])*t]}})();
 // Shapes placed on the resting skeleton with their joint shares. Same for every worker, so made once.
 const ready=new Map();
 function placed(name,far,left,joints,places){
  const id=name+(far?'~':'')+(left?'-':'');if(ready.has(id))return ready.get(id);
  const g=shapes[(far?'far-':'')+name];if(!g)return null;
  const [rule]=PART[name],P=g.attributes.position.array.slice(),N=g.attributes.normal.array.slice(),count=P.length/3,index=g.index.array.slice(),joint=new Uint16Array(count*4),weight=new Float32Array(count*4);
  const m=rule==='head'?places.head:places.pelvis,v=new T.Vector3(),turn=new T.Matrix3().getNormalMatrix(m),side=left?'L':'R';
  if(left){for(let i=0;i<P.length;i+=3){P[i]*=-1;N[i]*=-1}for(let i=0;i<index.length;i+=3){const a=index[i+1];index[i+1]=index[i+2];index[i+2]=a}}
  for(let i=0;i<count;i++){
   const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let share=RULE[rule](x,y,z,side).filter(q=>q[1]>.003);
   // The boot bends across the ball of the foot, sole and laces included.
   const foot=share.find(q=>q[0]==='foot'+side);
   if(foot&&foot[1]>.98){const t=step(BALL+.014-(z-places.foot),0,.028);share=[['foot'+side,1-t],['toe'+side,t]].filter(q=>q[1]>.003)}
   share.sort((a,b)=>b[1]-a[1]);share.length=Math.min(4,share.length);const sum=share.reduce((s,q)=>s+q[1],0);
   share.forEach(([n,w],k)=>{joint[i*4+k]=joints[n];weight[i*4+k]=w/sum});
   v.set(x,y,z).applyMatrix4(m).toArray(P,i*3);v.fromArray(N,i*3).applyMatrix3(turn).normalize().toArray(N,i*3)
  }
  const out={P,N,U:g.attributes.uv.array,J:joint,W:weight,I:index};ready.set(id,out);return out
 }
 function joined(pieces){
  const n=pieces.reduce((s,q)=>s+q.P.length/3,0),size=pieces.reduce((s,q)=>s+q.I.length,0),g=new T.BufferGeometry();
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2),J=new Uint16Array(n*4),W=new Float32Array(n*4),I=n>65535?new Uint32Array(size):new Uint16Array(size);let v=0,f=0;
  for(const q of pieces){
   P.set(q.P,v*3);N.set(q.N,v*3);U.set(q.U,v*2);J.set(q.J,v*4);W.set(q.W,v*4);const c=q.P.length/3;
   if(q.C)C.set(q.C,v*3);else for(let i=0;i<c;i++)C.set(q.tint,(v+i)*3);
   for(let i=0;i<q.I.length;i++)I[f+i]=q.I[i]+v;v+=c;f+=q.I.length
  }
  for(const [name,a,k] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2],['skinWeight',W,4],['skinIndex',J,4]])g.setAttribute(name,new T.BufferAttribute(a,k));
  g.setIndex(new T.BufferAttribute(I,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.54,0),.94);return g
 }
 // Meshes still hanging on a joint (gloves, a bun of hair), moved into the figure.
 function loose(joint,at,source,inverse){
  const out=[];
  for(const o of joint.children.filter(o=>o.isMesh)){
   o.updateMatrix();const own=o.matrix,m=new T.Matrix4().multiplyMatrices(inverse,joint.matrixWorld).multiply(own),g=o.geometry,p=g.attributes.position,q=g.attributes.normal,n=p.count,v=new T.Vector3(),turn=new T.Matrix3().getNormalMatrix(m);
   const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),J=new Uint16Array(n*4),W=new Float32Array(n*4);
   for(let i=0;i<n;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(own);U.set(o.userData.leather?leather(v.x,v.y,v.z):plain,i*2);
    v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,i*3);v.fromBufferAttribute(q,i).applyMatrix3(turn).normalize().toArray(N,i*3);J[i*4]=at;W[i*4]=1
   }
   out.push({P,N,U,J,W,I:g.index?g.index.array:Uint16Array.from({length:n},(_,i)=>i),tint:o.material.color.toArray(),only:o.userData.level})
  }
  for(const o of joint.children.filter(o=>o.isMesh))joint.remove(o);
  return out
 }
 // Face parts from face.mjs: points, colours and shares on the face's own joints.
 function features(parts,list,m){
  const v=new T.Vector3(),turn=new T.Matrix3().getNormalMatrix(m);
  return parts.map(({p,n,c,w,f,u})=>{
   const k=p.length/3,P=new Float32Array(k*3),N=new Float32Array(k*3),U=new Float32Array(k*2),J=new Uint16Array(k*4),W=new Float32Array(k*4);
   for(let i=0;i<k;i++){
    v.fromArray(p,i*3).applyMatrix4(m).toArray(P,i*3);v.fromArray(n,i*3).applyMatrix3(turn).normalize().toArray(N,i*3);
    U.set(u?[u[i*2],u[i*2+1]]:plain,i*2);
    const q=w[i].filter(x=>x[1]>.002).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=q.reduce((s,x)=>s+x[1],0);q.forEach((x,j)=>{J[i*4+j]=list.indexOf(x[0]);W[i*4+j]=x[1]/sum})
   }
   return {P,N,U,J,W,C:Float32Array.from(c),I:f}
  })
 }
 /*
  One worker, two levels of detail on one skeleton. rig: the joints by name. list: every joint, in
  skeleton order. wear: the parts worn. tint: their colours. faces: the near and the far face.
 */
 function dress(root,list,rig,{wear,tint,faces}){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),at=j=>new T.Matrix4().multiplyMatrices(inverse,j.matrixWorld),joints={};
  for(const n in rig)joints[n]=list.indexOf(rig[n]);
  const places={pelvis:at(rig.pelvis),head:at(rig.head),foot:rig.footR.getWorldPosition(new T.Vector3()).z-rig.pelvis.getWorldPosition(new T.Vector3()).z};
  const extra=list.flatMap((j,i)=>loose(j,i,j,inverse)),skeleton=new T.Skeleton(list),lod=new T.LOD();lod.name='person';
  for(const far of [false,true]){
   const pieces=[];
   for(const name of wear)for(const left of PART[name][2]?[false,true]:[false]){const q=placed(name,far,left,joints,places);if(q)pieces.push({...q,tint:tint[PART[name][1]]||[1,1,1]})}
   pieces.push(...extra.filter(q=>q.only===undefined||q.only===(far?'far':'near')),...features(faces[far?1:0],list,places.head));
   const body=new T.SkinnedMesh(joined(pieces),material);body.name=far?'person-far':'person-near';body.receiveShadow=true;body.boundingSphere=body.geometry.boundingSphere;

   lod.addLevel(body,far?FAR:0,far?.06:0)
  }
  lod.userData.joints=joints;lod.userData.tint=tint;lod.raycast=()=>{};root.add(lod);lod.updateMatrixWorld(true);
  for(const {object} of lod.levels)object.bind(skeleton,object.matrixWorld);
  return lod
 }
 return {dress,material,face:far=>shapes[far?'far-head':'head']}
}
