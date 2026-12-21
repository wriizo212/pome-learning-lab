import glove from './glove-mesh.mjs?v=lab47';
import * as T from './three.module.min.js';
import parts from './helmet-mesh.mjs?v=lab47';

const geometry=new Map();
function decode(raw){
 const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
 return new Int16Array(bytes.buffer)
}
export function fitHelmet(head,palette){
 for(const [id,[positions,triangles]] of Object.entries(parts)){
  if(!geometry.has(id)){
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.BufferAttribute(Float32Array.from(decode(positions),x=>x*.00001),3));
   mesh.setIndex(new T.BufferAttribute(Uint16Array.from(decode(triangles)),1));
   mesh.computeVertexNormals();geometry.set(id,mesh)
  }
  head.add(new T.Mesh(geometry.get(id),palette[id]))
 }
}

// Reuse the same glove geometry across crew members and mirror the winding
// before skinning the left hand. Each phalanx follows its actual pivot.
export function fitGlove(parent,id,side,material,x=0,y=0,z=0){
 const key=id+side;
 if(!geometry.has(key)){
  const [p,f]=glove[id],mesh=new T.BufferGeometry();
  const xyz=Float32Array.from(decode(p),v=>v*.00001);
  const index=Uint16Array.from(decode(f));
  if(side<0){
   for(let k=0;k<xyz.length;k+=3)xyz[k]*=-1;
   for(let k=0;k<index.length;k+=3){const a=index[k];index[k]=index[k+2];index[k+2]=a}
  }
  mesh.setAttribute('position',new T.BufferAttribute(xyz,3));mesh.setIndex(new T.BufferAttribute(index,1));
  mesh.computeVertexNormals();geometry.set(key,mesh)
 }
 const m=new T.Mesh(geometry.get(key),material);m.position.set(x*side,y,z);parent.add(m)
}
