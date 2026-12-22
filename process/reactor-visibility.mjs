import {doorView} from './door-view.mjs?v=lab43';
import * as T from './three.module.min.js';


// Match the draw list to the final camera (including walking head bob).
// No distance threshold, detail changes or thinning. All reactions keep evolving.
export function plantVisibility(flows,instances,sun,tanks,cut){
 const frustum=new T.Frustum(),combined=new T.Matrix4(),ball=new T.Sphere();
 const pools=Object.values(flows.chem.pools);
 const radii=new WeakMap();
 // Plant molecules are rigid uniform-scale instances. Use a conservative
 // origin-centred bound per geometry, including every atom and bond.
 function compact(mesh,region){
  const g=mesh.geometry,attr=mesh.instanceMatrix,a=attr.array;
  let r=radii.get(g);
  if(r===undefined){
   if(!g.boundingSphere)g.computeBoundingSphere();
   r=g.boundingSphere.center.length()+g.boundingSphere.radius+.001;
   radii.set(g,r)
  }
  let n=0;
  for(let j=0;j<mesh.count;j++){
   const k=j*16;
   ball.center.fromArray(a,k+12);
   ball.radius=r*Math.sqrt(a[k]*a[k]+a[k+1]*a[k+1]+a[k+2]*a[k+2]);
   if(!region.intersectsSphere(ball)||tanks?.hidden(ball))continue;
   if(j!==n)a.copyWithin(n*16,k,k+16);
   n++
  }
  if(n>0&&n<mesh.count){attr.clearUpdateRanges();attr.addUpdateRange(0,n*16)}
  mesh.count=n
 }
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
  // On a shadow refit, submit the union of the light and camera volumes.
  // Never discard a caster outside the main camera if it can affect the map.
  let lit=null;
  if(shadowPass&&sun?.castShadow){
   sun.updateWorldMatrix(true,false);sun.target.updateWorldMatrix(true,false);
   sun.shadow.updateMatrices(sun);lit=sun.shadow.getFrustum()
  }
  const region=aperture.set(camera.position,gap)?throughDoor:frustum;
  active=true;camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(flows.chem.root.visible){
   tanks?.set(camera.position,cut?.());
   for(const pool of pools)compact(pool.mesh,region)
  }
  for(const {mesh,source,full,bounds,prior} of batches){
   let n=0,dirty=false;
   for(let i=0;i<full;i++){
    if(!region.intersectsSphere(bounds[i])&&!(shadowPass&&mesh.castShadow&&(!lit||lit.intersectsSphere(bounds[i]))))continue;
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

// Three.js shares one depth material between all shadow casters, so which variant it
// links depends on the order they happen to be drawn in. Link every variant up front:
// each side, plain and instanced. Programs are cached by key, so the renderer's own
// depth material picks these up. Keep the materials: disposing them frees the programs.
let depthKit;
function shadowVariants(renderer,scene,camera){
 if(!depthKit){
  const kit=new T.Scene(),shape=new T.PlaneGeometry(.01,.01);
  for(const side of [T.FrontSide,T.BackSide,T.DoubleSide]){
   const material=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side});
   kit.add(new T.Mesh(shape,material));
   kit.add(new T.InstancedMesh(shape,material.clone(),1))
  }
  depthKit={kit,target:new T.WebGLRenderTarget(1,1)}
 }
 // Match the real shadow pass, which is part of the key: a linear target and no fog.
 const previous=renderer.getRenderTarget(),fog=scene.fog;
 renderer.setRenderTarget(depthKit.target);scene.fog=null;
 try{
  if(renderer.compileAsync)return renderer.compileAsync(depthKit.kit,camera,scene);
  renderer.compile(depthKit.kit,camera,scene)
 }finally{renderer.setRenderTarget(previous);scene.fog=fog}
}

// Linking a program is only half of its first-use cost. The driver also resolves
// uniforms and attributes, and builds its own variant, on the first real draw. The
// shadow pass has programs of its own that compile() never sees. Do all of that behind
// the loading state, so the first step and the lab door do not pay for it.
export async function rehearsePlant(renderer,scene,camera){
 await shadowVariants(renderer,scene,camera);
 const yieldUI=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
 const lost=()=>!renderer.domElement.isConnected||renderer.getContext().isContextLost();
 let limit=performance.now()+5;
 for(const program of [...renderer.info.programs]){
  if(lost())return;
  program.getUniforms();program.getAttributes();
  if(performance.now()>limit){await yieldUI();limit=performance.now()+5}
 }
 if(lost())return;
 // One complete draw into an 8 x 8 corner: every object, hidden units and shadow
 // casters included, at almost no fill cost. The caller redraws the real view next,
 // in the same task, so this is never presented.
 const hidden=[],culled=[];
 try{
  renderer.setScissor(0,0,8,8);renderer.setScissorTest(true);
  // Three.js draws shadows before it registers the lights, so shadow programs made on
  // the very first render are keyed to an unlit scene and built again on the second.
  // Register the lights once without shadows, then rehearse with the lasting key.
  renderer.shadowMap.needsUpdate=false;renderer.render(scene,camera);
  scene.traverse(o=>{
   if(!o.visible){hidden.push(o);o.visible=true}
   if(o.frustumCulled){culled.push(o);o.frustumCulled=false}
  });
  renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,camera)
 }finally{
  renderer.setScissorTest(false);
  for(const o of hidden)o.visible=false;
  for(const o of culled)o.frustumCulled=true;
  // The shadow map now holds hidden casters: rebuild it with the real view.
  renderer.shadowMap.needsUpdate=true
 }
}

// WebGLRenderer invokes the scene hook after world matrices update, before it
// builds the render list. Only reject bounded objects outside the entire door
// cone. Leave instancing to plantVisibility and all shadow passes untouched.
export function doorwayDrawList(scene,eye,lab){
 const cone=doorView(),bound=new T.Sphere(),yard=[],hidden=[];
 let shadow=false;
 scene.traverse(o=>{
  if(!o.isMesh||o.children.length||o.isInstancedMesh||o.isBatchedMesh||!o.frustumCulled||
    o.material?.isShaderMaterial||o.material?.displacementMap||o.morphTargetInfluences)return;
  const owner=o.isSkinnedMesh?o:o.geometry;
  if(!owner.boundingSphere)owner.computeBoundingSphere();
  if(owner.boundingSphere)yard.push({o,owner})
 });
 function restore(){
  for(let i=0;i<hidden.length;i++)hidden[i].visible=true;
  hidden.length=0
 }
 scene.onBeforeRender=(renderer,world,camera)=>{
  if(camera!==eye||lab.isolated||!lab.open||!cone.set(eye.position,lab.aperture))return;
  shadow=renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate;
  for(let i=0;i<yard.length;i++){
   const {o,owner}=yard[i];
   if(!o.visible||shadow&&o.castShadow||!owner.boundingSphere)continue;
   bound.copy(owner.boundingSphere).applyMatrix4(o.matrixWorld);
   // Margin covers small vertex offsets on animated materials.
   bound.radius+=.055;
   if(cone.intersectsSphere(bound))continue;
   o.visible=false;hidden.push(o)
  }
 };
 scene.onAfterRender=restore;
 return restore
}
