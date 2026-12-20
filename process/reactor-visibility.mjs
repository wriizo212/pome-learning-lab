import {doorView} from './door-view.mjs?v=lab43';
import * as T from './three.module.min.js';
import {visibleMolecules} from './flight-world.mjs?v=shift35';

// Match the draw list to the final camera (including walking head bob).
// No distance threshold, detail changes or thinning. All reactions keep evolving.
export function plantVisibility(flows,instances){
 const frustum=new T.Frustum(),combined=new T.Matrix4(),ball=new T.Sphere();
 const pools=Object.values(flows.chem.pools);
 const batches=instances.filter(Boolean).map(mesh=>{
  const source=mesh.instanceMatrix.array.slice(),full=mesh.count;
  if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
  const matrix=new T.Matrix4(),bounds=[];
  for(let i=0;i<full;i++){
   matrix.fromArray(source,i*16);
   const sphere=mesh.geometry.boundingSphere.clone().applyMatrix4(matrix);
   sphere.radius+=.48; // allowance for wind at frond tips
   bounds.push(sphere)
  }
  // Keep the complete bound for picking even after a change of camera.
  mesh.computeBoundingSphere();
  return {source,full,bounds,mesh,prior:new Int32Array(full).fill(-1)}
 });
 let active=false;
 function restore(){
  if(!active)return;
  for(const {mesh,source,full,prior} of batches){
   mesh.instanceMatrix.array.set(source);mesh.count=full;mesh.instanceMatrix.needsUpdate=true;prior.fill(-1)
  }
  active=false
 }
 const aperture=doorView(),throughDoor={intersectsSphere:b=>aperture.intersectsSphere(b)&&frustum.intersectsSphere(b)};
 function update(camera,shadowPass=false,gap=-1){
  const region=!shadowPass&&aperture.set(camera.position,gap)?throughDoor:frustum;
  active=true;camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(flows.chem.root.visible)visibleMolecules(pools,region,ball);
  for(const {mesh,source,full,bounds,prior} of batches){
   let n=0,dirty=false;
   for(let i=0;i<full;i++){
    if(!(shadowPass&&mesh.castShadow)&&!region.intersectsSphere(bounds[i]))continue;
    if(prior[n]!==i){mesh.instanceMatrix.array.set(source.subarray(i*16,i*16+16),16*n);prior[n]=i;dirty=true}
    n++
   }
   mesh.count=n;if(dirty)mesh.instanceMatrix.needsUpdate=true
  }
 }
 return {update,restore}
}

// Link the programs while the audio device and textures are prepared. Upload
// each map once, including the close-up nameplates, before the first walk.
export async function preparePlant(renderer,scene,camera,flows,tier){
 flows.chem.setDetail(2);
 flows.chem.setDetail(tier.detail);
 const hidden=[],pending=new Set();
 scene.traverse(o=>{
  if(!o.visible){hidden.push(o);o.visible=true}
  for(const texture of [o.material?.map,o.material?.normalMap,o.material?.emissiveMap]){
   if(texture?.image&&!texture.isRenderTargetTexture)pending.add(texture)
  }
 });
 let linked;
 try{
  if(renderer.compileAsync)linked=renderer.compileAsync(scene,camera).catch(e=>console.warn('Plant shaders',e));
  else renderer.compile(scene,camera)
 }finally{for(const o of hidden)o.visible=false}
 const yieldUI=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
 await yieldUI();
 let limit=performance.now()+5;
 for(const map of pending){
  if(!renderer.domElement.isConnected||renderer.getContext().isContextLost())return;
  renderer.initTexture(map);
  if(performance.now()>limit){await yieldUI();limit=performance.now()+5}
 }
 await linked
}
