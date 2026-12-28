/*
 As much shape as the screen can show. A molecule that is 12 pixels high needs a few triangles per
 atom; the same molecule in front of the eyes needs round ones. The size is measured from the
 camera that draws, a few times a second, and the shape changes only well past a limit, so nothing
 flickers between two shapes.
*/
export const LIMITS={s:0,m:20,h:36,x:80};
const ORDER=['s','l','m','h','x'];
// px: height on the screen of the largest copy. now: the level in use. most: the best level allowed.
export function levelFor(px,now,most='x'){
 let want='s';for(const k of ['m','h','x'])if(px>=LIMITS[k]*(ORDER.indexOf(k)>ORDER.indexOf(now)?1:.85))want=k;
 return ORDER.indexOf(want)>ORDER.indexOf(most)?most:want
}
// Height in pixels of the largest copy of an instanced mesh. matrices: 16 numbers a copy.
export function largest(matrices,count,radius,world,camera,height){
 const w=world.elements,c=camera.matrixWorld.elements,x=c[12],y=c[13],z=c[14],grow=Math.hypot(w[0],w[1],w[2]),k=radius*2*height*camera.projectionMatrix.elements[5]/2;let best=0;
 for(let i=0;i<count;i++){const o=i*16,mx=matrices[o+12],my=matrices[o+13],mz=matrices[o+14];
  const dx=w[0]*mx+w[4]*my+w[8]*mz+w[12]-x,dy=w[1]*mx+w[5]*my+w[9]*mz+w[13]-y,dz=w[2]*mx+w[6]*my+w[10]*mz+w[14]-z;
  const s=Math.max(matrices[o]**2+matrices[o+1]**2+matrices[o+2]**2,matrices[o+4]**2+matrices[o+5]**2+matrices[o+6]**2,matrices[o+8]**2+matrices[o+9]**2+matrices[o+10]**2),v=s/Math.max(1e-6,dx*dx+dy*dy+dz*dz);if(v>best)best=v}
 return Math.sqrt(best)*grow*k
}
// Lets a mesh choose its own shape when it is drawn. shape(level) gives the geometry of a level.
let turn=0;
export function sized(mesh,shape,{most=()=>'x',radius}={}){
 let level=null,wait=turn++%8;const r=radius??((mesh.geometry.boundingSphere||(mesh.geometry.computeBoundingSphere(),mesh.geometry.boundingSphere)).radius);
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  if(!camera.isPerspectiveCamera||level&&wait-->0)return;wait=8;
  const target=renderer.getRenderTarget(),height=target?target.height:renderer.domElement.height,next=levelFor(largest(mesh.instanceMatrix.array,mesh.count,r,mesh.matrixWorld,camera,height),level||'s',most());
  if(next!==level){level=next;const g=shape(next);if(g)mesh.geometry=g}
 };
 mesh.userData.level=()=>level;return mesh
}
