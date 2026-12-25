/*
 Gets the graphics card ready for a new scene in small batches, so the page keeps
 answering while it happens.
  - linkInParts(): links the shaders of every object, hidden ones included.
  - drawInParts(): draws every object once into an 8 x 8 corner with its shadow. The
    first real draw is what makes the driver build its own version of a shader and upload
    the shapes, so doing it here keeps the first walk smooth.
 The same scene object is used for every batch: its light list is part of each shader's key.
*/
import * as T from './three.module.min.js';
import {turn,myTurn} from './build-steps.mjs?v=lab72';
const HOLD=9;
// The canvas may not be on the page yet (Mill Arcade adds it when it is ready).
const gone=renderer=>renderer.getContext().isContextLost();
const drawable=o=>(o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material;

// Waits until the graphics card has caught up, without holding the page: the next upload
// would otherwise stop everything until the queue is empty.
export async function caughtUp(renderer,limit=4000){
 const gl=renderer.getContext(),end=performance.now()+limit;if(!gl.fenceSync)return;
 const mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
 while(mark&&!gone(renderer)&&performance.now()<end&&gl.getSyncParameter(mark,gl.SYNC_STATUS)!==gl.SIGNALED)await new Promise(go=>setTimeout(go,8));
 gl.deleteSync(mark)
}
function list(scene){const all=[];scene.traverse(o=>{if(drawable(o))all.push(o)});return all}

// scene.userData.build names the view, so that a loading card follows only its own.
const tell=(scene,stage,part)=>globalThis.window?.dispatchEvent?.(new CustomEvent('pome-build',{detail:{kind:scene.userData.build,stage,part}}));
// Batches grow while they are quick and shrink when one was slow.
async function batches(items,renderer,done,run,kind){
 let size=6;
 for(let i=0;i<items.length;){
  if(gone(renderer))return false;
  const part=items.slice(i,i+size),from=performance.now();i+=part.length;run(part);
  const took=performance.now()-from;
  done?.(i/items.length);
  size=took>HOLD?Math.max(1,size>>1):took<HOLD/3?Math.min(64,size*2):size;
  await turn();await myTurn(kind)
 }
 return !gone(renderer)
}

export async function uploadMaps(renderer,scene){
 const maps=new Set();
 for(const {material:m} of list(scene))for(const map of [m.map,m.normalMap,m.roughnessMap,m.emissiveMap])if(map?.image&&!map.isRenderTargetTexture)maps.add(map);
 await caughtUp(renderer);
 let from=performance.now(),n=0;
 for(const map of maps){
  if(gone(renderer))return;
  renderer.initTexture(map);tell(scene,'maps',++n/maps.size);
  if(performance.now()-from>HOLD/2){await turn();from=performance.now()}
 }
}

export async function linkInParts(renderer,scene,camera){
 const waiting=[],all=list(scene);let ready=0;
 await batches(all,renderer,null,part=>{
  // Only these two methods are used by compile() on the object it is given.
  const group={traverse:fn=>part.forEach(fn),traverseVisible(){}};
  if(renderer.compileAsync)waiting.push(renderer.compileAsync(group,camera,scene).catch(e=>console.warn('Shader link',e)).then(()=>tell(scene,'link',(ready+=part.length)/all.length)));
  else renderer.compile(group,camera,scene)
 },scene.userData.build);
 if(!gone(renderer))waiting.push(linkShadows(renderer,scene,camera));
 await Promise.all(waiting)
}

// Shadows have small shaders of their own, which compile() leaves out. Three.js picks them
// by the side, the cut-out and the kind of mesh, so one stand-in of each kind is enough.
const BACK={[T.FrontSide]:T.BackSide,[T.BackSide]:T.FrontSide,[T.DoubleSide]:T.DoubleSide};
export function shadowKinds(scene){
 const kinds=new Map();
 for(const o of list(scene))if(o.castShadow&&!o.isSprite)for(const m of [].concat(o.material)){
  const cut=m.alphaTest>0,side=m.shadowSide??BACK[m.side],own=o.customDepthMaterial,key=[own?.uuid,!!o.isInstancedMesh,!!o.instanceColor,cut&&!!m.map,cut&&!!m.alphaMap,side,!!o.geometry.attributes.uv,!!o.isSkinnedMesh].join();
  if(!kinds.has(key))kinds.set(key,Object.create(o,{material:{value:own??new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side,...cut&&{alphaTest:m.alphaTest,map:m.map,alphaMap:m.alphaMap}})}}))
 }
 return [...kinds.values()]
}
async function linkShadows(renderer,scene,camera){
 if(!renderer.shadowMap.enabled||!renderer.compileAsync)return;
 const kinds=shadowKinds(scene);if(!kinds.length)return;
 const kept=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(1,1);let ready;
 renderer.setRenderTarget(target);/* the key also holds where the picture goes */
 try{ready=renderer.compileAsync({traverse:fn=>kinds.forEach(fn),traverseVisible(){}},camera,scene)}finally{renderer.setRenderTarget(kept)}
 await ready.catch(e=>console.warn('Shadow link',e));target.dispose()
}

export async function drawInParts(renderer,scene,camera){
 const everything=[];scene.traverse(o=>everything.push(o));
 const draw=(part,shadows)=>{
  const chosen=new Set(part),kept=everything.map(o=>[o.layers.mask,o.visible,o.frustumCulled]);
  try{
   for(const o of everything){
    if(o.isLight)continue;
    o.visible=true;if(chosen.has(o))o.frustumCulled=false;else o.layers.mask=0
   }
   renderer.setScissor(0,0,8,8);renderer.setScissorTest(true);
   renderer.shadowMap.needsUpdate=shadows;renderer.render(scene,camera)
  }finally{
   renderer.setScissorTest(false);
   everything.forEach((o,i)=>{[o.layers.mask,o.visible,o.frustumCulled]=kept[i]});
   // The shadow map now holds only this batch: the real view must rebuild it.
   renderer.shadowMap.needsUpdate=true
  }
 };
 // Three.js draws shadows before it registers the lights. Register them once first, or
 // the first shadow shaders are keyed to an unlit scene and get built twice.
 draw([],false);
 return batches(list(scene),renderer,n=>tell(scene,'draw',n),part=>draw(part,true),scene.userData.build)
}
