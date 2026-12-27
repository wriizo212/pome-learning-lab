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
import {turn,myTurn} from './build-steps.mjs?v=lab101';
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
async function batches(items,renderer,done,run,kind,calm){
 let size=6;const hold=calm?5:HOLD;
 for(let i=0;i<items.length;){
  if(gone(renderer))return false;
  const part=items.slice(i,i+size),from=performance.now();i+=part.length;run(part);
  const took=performance.now()-from;
  done?.(i/items.length);
  size=took>hold?Math.max(1,size>>1):took<hold/3?Math.min(calm?40:64,size*2):size;
  if(calm)await nextFrame();else{await turn();await myTurn(kind)}
 }
 return !gone(renderer)
}

// The end of the next picture. Hidden pages get no pictures, so a timer stands in.
export const nextFrame=()=>new Promise(go=>{let done=false;const end=()=>{if(!done){done=true;setTimeout(go)}};requestAnimationFrame(end);setTimeout(end,250)});

export async function uploadMaps(renderer,scene,calm){
 const maps=new Set();
 for(const {material:m} of list(scene))for(const map of [m.map,m.normalMap,m.roughnessMap,m.emissiveMap])if(map?.image&&!map.isRenderTargetTexture)maps.add(map);
 await caughtUp(renderer);
 let from=performance.now(),n=0;
 for(const map of maps){
  if(gone(renderer))return;
  renderer.initTexture(map);tell(scene,'maps',++n/maps.size);
  if(performance.now()-from>(calm?3:HOLD/2)){await (calm?nextFrame():turn());from=performance.now()}
 }
}

export async function linkInParts(renderer,scene,camera,calm){
 const waiting=[],all=list(scene);let ready=0;
 await batches(all,renderer,null,part=>{
  // Only these two methods are used by compile() on the object it is given.
  const group={traverse:fn=>part.forEach(fn),traverseVisible(){}};
  if(renderer.compileAsync)waiting.push(renderer.compileAsync(group,camera,scene).catch(e=>console.warn('Shader link',e)).then(()=>tell(scene,'link',(ready+=part.length)/all.length)));
  else renderer.compile(group,camera,scene)
 },scene.userData.build,calm);
 if(!gone(renderer))waiting.push(linkShadows(renderer,scene,camera),linkSky(renderer,scene,camera));
 await Promise.all(waiting)
}

// Three.js makes the shader of a flat picture behind the scene only when it first shows it. This
// stand-in is described in the same way, so it gets the same shader, early.
async function linkSky(renderer,scene,camera){
 const back=scene.background,sky=T.ShaderLib.background;
 if(!back?.isTexture||back.isCubeTexture||back.isRenderTargetTexture||back.mapping===T.CubeUVReflectionMapping||back.mapping===T.EquirectangularReflectionMapping||!renderer.compileAsync)return;
 const geometry=new T.PlaneGeometry(2,2),material=new T.ShaderMaterial({name:'BackgroundMaterial',uniforms:T.UniformsUtils.clone(sky.uniforms),vertexShader:sky.vertexShader,fragmentShader:sky.fragmentShader,side:T.FrontSide,depthTest:false,depthWrite:false,fog:false});
 geometry.deleteAttribute('normal');material.uniforms.t2D.value=back;Object.defineProperty(material,'map',{get(){return this.uniforms.t2D.value}});
 material.toneMapped=T.ColorManagement.getTransfer(back.colorSpace)!==T.SRGBTransfer;
 const mesh=new T.Mesh(geometry,material);
 await renderer.compileAsync({traverse:fn=>fn(mesh),traverseVisible(){}},camera,scene).catch(e=>console.warn('Sky link',e));geometry.dispose()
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
 // Shadows are drawn without haze, and that is part of a shader's key too.
 const kept=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(1,1),haze=scene.fog;let ready;scene.fog=null;
 renderer.setRenderTarget(target);/* the key also holds where the picture goes */
 try{ready=renderer.compileAsync({traverse:fn=>kinds.forEach(fn),traverseVisible(){}},camera,scene)}finally{renderer.setRenderTarget(kept);scene.fog=haze}
 await ready.catch(e=>console.warn('Shadow link',e));target.dispose()
}

export async function drawInParts(renderer,scene,camera,calm){
 const everything=[];scene.traverse(o=>everything.push(o));
 const draw=(part,shadows)=>{
  const again=calm&&renderer.shadowMap.needsUpdate,chosen=new Set(part),kept=everything.map(o=>[o.layers.mask,o.visible,o.frustumCulled]);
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
   // A second scene has a sun of its own, so the shadow of the view in use is still right.
   renderer.shadowMap.needsUpdate=calm?again:true
  }
 };
 // Three.js draws shadows before it registers the lights. Register them once first, or
 // the first shadow shaders are keyed to an unlit scene and get built twice.
 draw([],false);
 return batches(list(scene),renderer,n=>tell(scene,'draw',n),part=>draw(part,true),scene.userData.build,calm)
}

// Gets a second scene ready while another view is in use: a little after each picture, so the
// view keeps its pace. The first look at the new scene then has nothing left to prepare.
export async function readyBeside(renderer,scene,camera){
 await uploadMaps(renderer,scene,true);await linkInParts(renderer,scene,camera,true);await drawInParts(renderer,scene,camera,true)
}
