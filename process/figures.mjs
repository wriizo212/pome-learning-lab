import * as T from './three.module.min.js';
/*
 The crew of the plant, standing still, for the small game places. A figure is the light version of
 a worker who already walks in the Mill Arcade, bent at the joints given here and turned into one
 plain shape, so it costs one draw and no download. `source` is a person made by people.mjs.
*/
const Q=new T.Quaternion(),E=new T.Euler();
export function figure(source,{bend={},paint={}}={}){
 const mesh=source.levels.at(-1).object,{skeleton,geometry:g}=mesh,names=source.userData.joints,bones=skeleton.bones;
 // Resting place of every joint, then the bent one, from the pelvis outwards.
 const rest=skeleton.boneInverses.map(m=>m.clone().invert()),done=new Map(),turn={};for(const n in bend)turn[names[n]]=bend[n];
 const place=i=>{if(done.has(i))return done.get(i);let p=bones.indexOf(bones[i].parent);const own=new T.Matrix4();if(p<0)own.copy(rest[i]);else own.copy(place(p)).multiply(rest[p].clone().invert().multiply(rest[i]));if(turn[i])own.multiply(new T.Matrix4().makeRotationFromQuaternion(Q.setFromEuler(E.set(...turn[i]))));done.set(i,own);return own};
 const move=bones.map((_,i)=>place(i).clone().multiply(skeleton.boneInverses[i])),home=mesh.bindMatrix.clone().invert(),sum=new T.Matrix4(),v=new T.Vector3(),n3=new T.Matrix3();
 const P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,C=g.attributes.color,count=P.count,p=new Float32Array(count*3),n=new Float32Array(count*3),c=Float32Array.from(C.array);
 const ready=move.map(m=>home.clone().multiply(m).multiply(mesh.bindMatrix));
 for(let i=0;i<count;i++){
  const e=sum.elements;e.fill(0);for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(!w)continue;const m=ready[J.getComponent(i,k)].elements;for(let q=0;q<16;q++)e[q]+=m[q]*w}
  v.fromBufferAttribute(P,i).applyMatrix4(sum).toArray(p,i*3);v.fromBufferAttribute(N,i).applyMatrix3(n3.setFromMatrix4(sum)).normalize().toArray(n,i*3)
 }
 // Other clothes: every point that has one colour of the outfit takes the new one.
 const tint=source.userData.tint;for(const k in paint){const a=tint[k],b=new T.Color(paint[k]).toArray();if(a)for(let i=0;i<count;i++)if(Math.abs(C.getX(i)-a[0])+Math.abs(C.getY(i)-a[1])+Math.abs(C.getZ(i)-a[2])<.004)c.set(b,i*3)}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(p,3));out.setAttribute('normal',new T.BufferAttribute(n,3));out.setAttribute('uv',g.attributes.uv);out.setAttribute('color',new T.BufferAttribute(c,3));out.setIndex(g.index);
 out.computeBoundingBox();out.translate(0,-out.boundingBox.min.y,0);out.computeBoundingSphere();const m=new T.Mesh(out,mesh.material);m.castShadow=m.receiveShadow=true;return m
}
// Everyday poses: joint turns in radians.
export const POSE={
 stand:{armL:[.05,0,-.06],armR:[.05,0,.06],elbowL:[-.25,0,0],elbowR:[-.25,0,0]},
 point:{armR:[-1.35,0,.12],elbowR:[-.15,0,0],elbowL:[-.3,0,0]},
 hold:{armL:[-.45,0,.12],armR:[-.45,0,-.12],elbowL:[-1.25,0,0],elbowR:[-1.25,0,0],head:[.25,0,0]},
 wave:{armR:[-2.7,0,.35],elbowR:[-.45,0,0],elbowL:[-.2,0,0]}
};
