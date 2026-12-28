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
const LAYER=10,RENEW=300,SETTLE=2;
// Joined building and ground parts of the plant; the ones that turn are left out.
export const fixedParts=scene=>{const out=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&/-[A-D]$/.test(o.name)&&!/^(rotor|acfan|impeller)/.test(o.name)&&o.material.isMeshStandardMaterial)out.push(o)});return out};
export function stillScenery(renderer,scene,meshes,full){
 const gl=renderer.getContext(),list=meshes.map(m=>[m,m.material]),now=new Float64Array(64+list.length*28+32*12),was=new Float64Array(now.length),place=new T.Vector3();
 let n=0,kept=null,quiet=0,moving=0,age=0,turn=0,lights=[],count=0;
 const put=v=>{now[n++]=v},all=a=>{for(let i=0;i<a.length;i++)now[n++]=a[i]},colour=c=>{put(c.r);put(c.g);put(c.b)};
 const shown=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
 const still=[];
 function same(camera,target){
  if(turn++%90===0){lights=[];scene.traverse(o=>{if(o.isLight){o.layers.enable(LAYER);lights.push(o)}});lights.length=Math.min(lights.length,32)}
  n=0;still.length=0;
  all(camera.matrixWorld.elements);all(camera.projectionMatrix.elements);put(target.width);put(target.height);put(renderer.toneMappingExposure);
  put(scene.environment?.id??-1);put(scene.environmentIntensity);put(scene.background?.id??(scene.background?.isColor?scene.background.getHex():-1));put(scene.backgroundIntensity);
  if(scene.fog){colour(scene.fog.color);put(scene.fog.near??scene.fog.density);put(scene.fog.far??0)}
  for(const [m,own] of list){
   const on=m.layers.mask&1&&hides(m,own)&&shown(m)?1:0;put(on);if(!on)continue;still.push(m);
   const a=m.material;all(m.matrixWorld.elements);put(a.version);put(a.map?.id??-1);colour(a.color);colour(a.emissive);put(a.emissiveIntensity);put(a.roughness);put(a.metalness)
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
