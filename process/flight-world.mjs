import * as T from './three.module.min.js';
import {blobShadow} from './life.mjs?v=lab102';

// The far plantation is a set of crossed, alpha-tested fronds. The nearest palms
// keep their individual 3D leaves. Each atlas tile is drawn once, never per frame.
function plantation(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d',{willReadFrequently:true});
 let seed=83;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let v=0;v<2;v++){
  g.save();g.translate(256+512*v,0);
  const trunk=g.createLinearGradient(-17,0,17,0);
  trunk.addColorStop(0,'#413823');trunk.addColorStop(.6,'#796540');trunk.addColorStop(1,'#413c27');
  g.fillStyle=trunk;g.beginPath();g.moveTo(-20,512);g.lineTo(-9,162);g.lineTo(11,162);g.lineTo(20,512);g.fill();
  for(let i=1;i<30;i++){g.fillStyle=i%2?'#433e28':'#66573c';g.fillRect(-12-i*.23,165+i*11,24+i*.5,4)}
  for(let j=0;j<28;j++){
   const a=j*2.399,w=Math.cos(a)*(179+rand()*60),down=60+rand()*118,rise=80+rand()*103;
   const l=g.createLinearGradient(0,155,w,155-rise*.53);
   l.addColorStop(0,'#273e21');l.addColorStop(1,['#879847','#597838','#446934','#799345','#607934'][j%5]);
   g.strokeStyle=l;g.fillStyle=l;g.lineWidth=4;
   g.beginPath();g.moveTo(0,174);
   for(let i=1;i<26;i++){
    const u=i/25,x=u*w,y=174+down*u*u-rise*Math.sin(u*2.38);
    const h=(18+rand()*44)*Math.sin(u*Math.PI);
    for(const s of [-1,1]){
     const dx=Math.sign(w)*12+s*h*.34;
     g.beginPath();g.moveTo(x-4,y);g.quadraticCurveTo(x+dx,y+12,x+dx,y+h);
     g.lineTo(x+4,y+2);g.fill()
    }
   }
   g.beginPath();g.moveTo(0,174);
   for(let i=1;i<=25;i++){const u=i/25;g.lineTo(w*u,174+down*u*u-rise*Math.sin(u*2.38))}g.stroke()
  }
  g.restore()
 }
 const atlas=new T.CanvasTexture(c);atlas.colorSpace=T.SRGBColorSpace;
 const vertices=[],uv=[],idx=[];
 for(let i=0;i<2;i++){
  const a=i*Math.PI/2,x=2.4*Math.cos(a),z=2.4*Math.sin(a),s=i*4;
  vertices.push(-x,0,-z,x,0,z,x,4.85,z,-x,4.85,-z);
  uv.push(i*.5,0,i*.5+.5,0,i*.5+.5,1,i*.5,1);
  idx.push(s,s+1,s+2,s,s+2,s+3)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);
 return {geometry,material:new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.38})}
}

// Ridgelines in the distance hide the edge of the ground plane and give the pilot
// a stable horizon. Vertex colours provide atmospheric perspective without a post pass.
function ridges(){
 const layers=new T.Group();
 for(let k=0;k<3;k++){
  const p=[],colors=[],idx=[],base=new T.Color([0x426963,0x698884,0x94aca7][k]);
  for(let i=0;i<=192;i++){
   const a=i*Math.PI/96,r=47+10*k;
   const y=3.4+k*2.32+1.8*Math.sin(a*5+4*k)+1.21*Math.cos(a*10+k)+.86*Math.cos(19*a)+.37*Math.sin(37*a+k);
   for(let j=0;j<2;j++){
    p.push(Math.sin(a)*r,j?y:-1,Math.cos(a)*r);
    const v=j?1.1+.14*Math.sin(a*13+k):.65;colors.push(base.r*v,base.g*v,base.b*v)
   }
   const s=2*i;if(i)idx.push(s-2,s-1,s,s,s-1,s+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);
  layers.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 }
 return layers
}

// Draw moving rigid pieces together while the lab is in flight mode. Keep each
// joint's actual world matrix so walking, tool motions and task animations survive.
function dynamicBatches(scene){
 const pools=new Map(),flat=new Map(),all=[];
 scene.traverse(o=>{
  const m=o.material;
  if(!o.isMesh||o.isInstancedMesh||!m?.isMeshStandardMaterial||m.transparent||m.map||m.vertexColors||m.emissive.getHex()!==0||o.children.length||o.geometry.attributes.position.count>420)return;
  const id=o.geometry.uuid+':'+Math.round(m.metalness*2)+':'+Math.round(m.roughness*2)+':'+m.side;
  if(!pools.has(id))pools.set(id,[]);
  pools.get(id).push(o)
 });
 for(const [key,list] of pools){
  if(list.length<7)continue;
  const paint=key.slice(key.indexOf(':'));
  if(!flat.has(paint)){
   const mat=list[0].material.clone();mat.color.set(0xffffff);flat.set(paint,mat)
  }
  const batch=new T.InstancedMesh(list[0].geometry,flat.get(paint),list.length);batch.visible=false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;batch.receiveShadow=true;
  scene.add(batch);
  all.push({list,batch})
 }
 const sphere=new T.Sphere(),frustum=new T.Frustum(),pv=new T.Matrix4();
 return {
  all,
  active(on){
   for(const {list,batch} of all){
    for(const m of list){if(on){m.userData.prevLayers=m.layers.mask;m.layers.disableAll()}else m.layers.mask=m.userData.prevLayers}
    batch.visible=on
   }
  },
  update(camera){
   camera.updateMatrixWorld();frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorld));
   scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false;
   for(const {list,batch} of all){
    let n=0;
    for(const o of list){
     let root=o;
     while(root&&root.visible)root=root.parent;
     if(root)continue;
     if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
     sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
     if(!frustum.intersectsSphere(sphere)||sphere.radius*sphere.radius*476100<camera.position.distanceToSquared(sphere.center))continue;
     batch.setMatrixAt(n,o.matrixWorld);batch.setColorAt(n++,o.material.color)
    }
    batch.count=n;
    if(n){
     batch.instanceMatrix.needsUpdate=true;
     if(batch.instanceColor)batch.instanceColor.needsUpdate=true
    }
   }
   return frustum
  }
 }
}

// The flow simulation regenerates the full pools every tick. Compact only the
// draw list, after camera placement, so turning never restarts a reaction.
export function visibleMolecules(pools,frustum,ball){
 for(const {mesh} of pools){
  const matrix=mesh.instanceMatrix.array;
  let count=0;
  for(let i=0;i<mesh.count;i++){
   const off=i*16;
   ball.center.fromArray(matrix,off+12);
   // All chemical instances use uniform scale. Include the full length of
   // the longest model and a margin so bonds cannot pop at screen edges.
   ball.radius=4*Math.sqrt(matrix[off]**2+matrix[off+1]**2+matrix[off+2]**2);
   if(!frustum.intersectsSphere(ball))continue;
   if(i!==count)matrix.copyWithin(count*16,off,off+16);
   count++
  }
  mesh.count=count
 }
}

export function flightWorld(scene,renderer,{sun,rim,flows,scenery,budget,details,getTier,day}){
 const chemicals=Object.values(flows.chem.pools),ball=new T.Sphere();
 const sky=scene.children.find(m=>m.material?.uniforms?.zen)?.material.uniforms;
 const hemi=scene.children.find(m=>m.isHemisphereLight);
 const far=scenery.farPalms,trees=plantation(),peaks=ridges(),pool=dynamicBatches(scene);
 const shadow=blobShadow(.31,.5),old={};scene.add(peaks,shadow);peaks.visible=shadow.visible=false;
 let close=false,tracking=false;
 function density(){
  const tier=getTier();
  flows.chem.setDensity(close?tier.molecules:Math.min(tier.molecules,tracking?.42:.52));
  flows.chem.setDetail(close?tier.detail:.45);
  flows.setHD(close&&tier.detail>.85);
  details.visible=close
 }
 function enter(){
  day?.hold(true);
  Object.assign(old,{hemi:hemi.intensity,key:sun.intensity,rim:rim.intensity,sky:sky?.zen.value.clone(),hor:sky?.hor.value.clone(),exposure:renderer.toneMappingExposure,details:details.visible,world:scene.matrixWorldAutoUpdate});
  if(far){old.geo=far.geometry;old.mat=far.material;far.geometry=trees.geometry;far.material=trees.material}
  if(sky){sky.zen.value.setHex(0x72b9e3).convertSRGBToLinear();sky.hor.value.setHex(0xe2eeeb).convertSRGBToLinear()}
  hemi.intensity=1.54;sun.intensity=3.75;rim.intensity=1.19;renderer.toneMappingExposure=1.07;
  peaks.visible=true;pool.active(true);close=tracking=false;
  budget.flight(true,false);density()
 }
 function leave(){
  if(far){far.geometry=old.geo;far.material=old.mat}
  if(sky){sky.zen.value.copy(old.sky);sky.hor.value.copy(old.hor)}
  scene.matrixWorldAutoUpdate=old.world;pool.active(false);peaks.visible=shadow.visible=false;
  hemi.intensity=old.hemi;sun.intensity=old.key;rim.intensity=old.rim;renderer.toneMappingExposure=old.exposure;
  budget.flight(false,false);
  const tier=getTier();
  details.visible=old.details;flows.setHD(old.details);flows.chem.setDetail(old.details?2:tier.detail);flows.chem.setDensity(old.details?1:tier.molecules);day?.hold(false)
 }
 function prepare(camera,on,craft){
  const near=camera.position.y<3.8&&Math.abs(camera.position.z)<3.2;
  if(near!==close||tracking!==on){close=near;tracking=on;budget.flight(true,on);density()}
  shadow.visible=!!craft;
  if(craft){
   const {x,y,z}=craft.p;
   const floor=Math.abs(x)<6.2&&Math.abs(z)<3.25?.101:-.263;
   shadow.position.set(x+.04*y,floor,z-.056*y);
   shadow.scale.set(1+y*.27,.68+y*.19,1);shadow.material.opacity=.47/(1+y*.58)
  }
  const frustum=pool.update(camera);
  if(craft||close)visibleMolecules(chemicals,frustum,ball)
 }
 // The batched figures and far trees are only drawn in flight. Link them early.
 function compile(camera){
  if(!renderer.compileAsync)return Promise.resolve();
  const trial=new T.Group();
  for(const {batch} of pool.all){if(!batch.instanceColor)batch.setColorAt(0,batch.material.color)}
  if(far){const m=new T.InstancedMesh(trees.geometry,trees.material,1);if(far.instanceColor)m.setColorAt(0,new T.Color());trial.add(m)}
  return Promise.all([peaks,shadow,trial,...pool.all.map(v=>v.batch)].map(o=>renderer.compileAsync(o,camera,scene)))
 }
 return {enter,leave,prepare,compile}
}
