import * as T from './three.module.min.js';
import {hides} from './depth-first.mjs?v=lab77';
import {damp} from './surface.mjs?v=lab70';
/*
 While nothing moves the camera, the ground, the walls and the tanks give the same pixels in every
 frame. They are most of the work of a full-screen picture. So they are drawn once into a picture of
 their own, colour and depth, and each frame starts from a copy of it; water, people, molecules, trees
 and signs are drawn on top as always. The result is the same picture.

 Before each frame everything that picture depends on is compared: camera, size, lights, shadows, haze,
 each part's place, visibility and material. One change, and the whole scene is drawn the usual way
 again. Rain (wet surfaces with rings) always does that. The kept picture is also renewed now and then.
*/
const LAYER=10,RENEW=300,SETTLE=2,REST=150;
// Joined building and ground parts of the plant; the ones that turn are left out.
export const fixedParts=scene=>{const out=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&/-[A-D]$/.test(o.name)&&!/^(rotor|acfan|impeller)/.test(o.name)&&o.material.isMeshStandardMaterial)out.push(o)});return out};
// Every solid part whose shader has no clock of its own, also the ones placed many times (stones, posts).
// Used with `watch`: which of them rest is found out while the scene runs.
export const solidParts=scene=>{const plain=T.Material.prototype.customProgramCacheKey,out=[];scene.traverse(o=>{const m=o.material;if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.morphTargetInfluences||o.onBeforeRender!==T.Object3D.prototype.onBeforeRender||Array.isArray(m)||m.isShaderMaterial||!hides(o,m))return;const key=m.customProgramCacheKey;if(key===plain?m.onBeforeCompile===T.Material.prototype.onBeforeCompile:/^(grain\w*|onBeforeCompile\(\)\s*\{\s*\})?(\|aged\d+.*)?$/.test(key.call(m)))out.push(o)});return out};
/*
 watch: a part that moves, or changes in any way, is drawn live for the next few seconds and joins
 the kept picture again when it has come to rest. So a truck may drive and park as it likes.
*/
export function stillScenery(renderer,scene,meshes,full,{watch=false}={}){
 const gl=renderer.getContext(),list=meshes.map(m=>[m,m.material]),now=new Float64Array(64+list.length*34+32*12),was=new Float64Array(now.length),place=new T.Vector3();
 let n=0,kept=null,quiet=0,moving=0,age=0,turn=0,lights=[],count=0;
 const put=v=>{now[n++]=v},all=a=>{for(let i=0;i<a.length;i++)now[n++]=a[i]},colour=c=>{put(c.r);put(c.g);put(c.b)};
 const shown=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const still=[],seen=watch?new Float64Array(list.length*18).fill(NaN):null,busy=new Int32Array(list.length);
 // True while part j is on the move. The first look only learns where everything stands.
 function moves(j,m){
  const a=m.matrixWorld.elements,k=j*18,first=seen[k]!==seen[k];let d=false;
  for(let i=0;i<16;i++)if(seen[k+i]!==a[i]){d=true;seen[k+i]=a[i]}
  const v=m.isInstancedMesh?m.instanceMatrix.version+m.count*4096:0,s=shown(m)?1:0;if(seen[k+16]!==v){d=true;seen[k+16]=v}if(seen[k+17]!==s){d=true;seen[k+17]=s}
  if(d&&!first)busy[j]=turn+REST;return busy[j]>turn
 }
 function same(camera,target){
  if(turn++%90===0){lights=[];scene.traverse(o=>{if(o.isLight){o.layers.enable(LAYER);lights.push(o)}});lights.length=Math.min(lights.length,32)}
  n=0;still.length=0;
  all(camera.matrixWorld.elements);all(camera.projectionMatrix.elements);put(target.width);put(target.height);put(renderer.toneMappingExposure);
  put(scene.environment?.id??-1);put(scene.environmentIntensity);put(scene.background?.id??(scene.background?.isColor?scene.background.getHex():-1));put(scene.backgroundIntensity);
  if(scene.fog){colour(scene.fog.color);put(scene.fog.near??scene.fog.density);put(scene.fog.far??0)}
  for(let j=0;j<list.length;j++){
   const [m,own]=list[j],on=!(watch&&moves(j,m))&&m.layers.mask&1&&hides(m,own)&&shown(m)?1:0;put(on);if(!on)continue;still.push(m);
   const a=m.material;all(m.matrixWorld.elements);put(a.version);put(a.map?.id??-1);colour(a.color);if(a.emissive){colour(a.emissive);put(a.emissiveIntensity)}put(a.roughness??0);put(a.metalness??0);
   if(m.isInstancedMesh){put(m.count);put(m.instanceMatrix.version);put(m.instanceColor?.version??-1)}if(watch&&a.map){put(a.map.offset.x);put(a.map.offset.y)}
  }
  put(lights.length);for(const l of lights){put(shown(l)?l.intensity:0);colour(l.color);if(l.groundColor)colour(l.groundColor);all(place.setFromMatrixPosition(l.matrixWorld).toArray())}
  let far=0;for(let i=0;i<32;i++)far=Math.max(far,Math.abs(now[i]-was[i]));moving=far>.0012?moving+1:0;
  let equal=n===count;for(let i=0;equal&&i<n;i++)equal=now[i]===was[i];
  was.set(now);count=n;return equal
 }
 // The kept picture has the size and the kind of the picture it is copied into.
 function store(target){
  if(kept&&(kept.width!==target.width||kept.height!==target.height)){kept.dispose();kept=null}
  if(kept)return;kept=target.clone();kept.isXRRenderTarget=true;kept.viewport.set(0,0,target.width,target.height);kept.scissorTest=false;age=RENEW
 }
 const frame=t=>renderer.properties.get(t).__webglFramebuffer;
 function copy(target){
  renderer.setRenderTarget(target);const w=target.width,h=target.height;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frame(kept));gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frame(target))
 }
 return {
  get active(){return quiet>SETTLE},/* frames in a row with a camera that really travels */get moving(){return moving},get parts(){return still.length},
  drop(){kept?.dispose();kept=null;quiet=0},
  draw(camera){
   const target=renderer.getRenderTarget();
   if(!target||scene.overrideMaterial||damp.value>.001||renderer.shadowMap.needsUpdate){quiet=0;if(!target&&kept)this.drop();full(camera);return}
   quiet=same(camera,target)&&still.length?quiet+1:0;
   if(quiet<=SETTLE){age=RENEW;full(camera);return}
   store(target);
   const auto=scene.matrixWorldAutoUpdate,back=scene.background,mask=camera.layers.mask,masks=still.map(m=>m.layers.mask);
   try{
    if(++age>RENEW){
     age=0;for(const m of still)m.layers.enable(LAYER);camera.layers.set(LAYER);
     renderer.setRenderTarget(kept);renderer.render(scene,camera);renderer.info.render.frame--;scene.matrixWorldAutoUpdate=false
    }
    copy(target);
    camera.layers.mask=mask;for(const m of still)m.layers.mask=0;scene.background=null;renderer.autoClear=false;
    renderer.render(scene,camera)
   }finally{camera.layers.mask=mask;still.forEach((m,i)=>{m.layers.mask=masks[i]});scene.background=back;scene.matrixWorldAutoUpdate=auto;renderer.autoClear=true}
  }
 }
}
