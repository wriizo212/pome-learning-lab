import * as T from './three.module.min.js';
/*
 Two steps for a frame: first only the depth of the big models, then the picture. A pixel that ends
 up behind a tank or a wall is then never lit. The picture is the same to the last pixel; only the
 hidden work goes. Three.js sorts by material before distance, so without this the ground and the
 yard are often lit first and painted over later.
*/
const LAYER=9;
export const hides=(mesh,own)=>{const m=mesh.material;return m===own&&!m.transparent&&!m.alphaTest&&!m.alphaHash&&m.visible&&m.depthWrite&&m.side===T.FrontSide&&!m.clippingPlanes?.length};
export function depthFirst(renderer,scene,meshes){
 const paint=new T.MeshBasicMaterial({colorWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),list=meshes.map(m=>[m,m.material]);
 let turn=0;
 // The lights take part in both steps. If they came and went, every material would be checked again each time.
 const lights=()=>scene.traverse(o=>{if(o.isLight)o.layers.enable(LAYER)});
 return camera=>{
  if(turn++%90===0)lights();
  let any=false;for(const [mesh,own] of list){const on=hides(mesh,own);if(on){mesh.layers.enable(LAYER);any=true}else mesh.layers.disable(LAYER)}
  if(!any||scene.overrideMaterial){renderer.render(scene,camera);return}
  const mask=camera.layers.mask,back=scene.background,shadow=renderer.shadowMap.needsUpdate,auto=scene.matrixWorldAutoUpdate;
  camera.layers.set(LAYER);scene.overrideMaterial=paint;scene.background=null;renderer.shadowMap.needsUpdate=false;
  try{renderer.render(scene,camera);renderer.info.render.frame--}
  finally{camera.layers.mask=mask;scene.overrideMaterial=null;scene.background=back;renderer.shadowMap.needsUpdate=shadow}
  scene.matrixWorldAutoUpdate=false;renderer.autoClearDepth=false;
  try{renderer.render(scene,camera)}finally{scene.matrixWorldAutoUpdate=auto;renderer.autoClearDepth=true}
 }
}
