import * as T from './three.module.min.js';
import parts from './helmet-mesh.mjs?v=shift41';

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
