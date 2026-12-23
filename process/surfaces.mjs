import * as T from './three.module.min.js';

/*
 Light and surface helpers shared by the scenes. Everything is made once while a scene
 loads: a reflection of the room itself, soft contact shadows in one mesh, corner shading
 written into the vertex colours, and glossy damp patches. Nothing here runs per frame.
*/

// What a shiny object inside the laboratory reflects: pale walls, a teal wainscot, the grey
// floor, six ceiling lights and the strip lights under the cupboards.
export function roomLight(renderer){
 const scene=new T.Scene(),box=new T.BoxGeometry(),mats=[];
 const add=(c,k,x,y,z,w,h,d)=>{const m=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide,toneMapped:false});mats.push(m);const o=new T.Mesh(box,m);o.position.set(x,y-1.15,z-2.95);o.scale.set(w,h,d);scene.add(o)};
 add(0xa9b5b1,.62,0,0,2.95,7,.02,5.9);add(0xc9cdbd,.75,0,2.44,2.95,7,.02,5.9);
 for(const s of [-1,1]){
  add(0xdfe6e0,.8,s*3.53,1.6,2.95,.04,1.7,5.9);add(0x146c69,.8,s*3.5,.45,2.95,.04,.95,5.9);
  add(0x14706c,.7,s*3.2,1.98,2.95,.3,.7,4.2);add(0xeefffa,4,s*3.19,1.6,2.95,.16,.03,4.1);
  for(let i=0;i<3;i++)add(0xf5fff9,9,s*1.48,2.38,1+i*1.93,1.48,.02,.4)
 }
 add(0x146c69,.8,0,1.2,.1,7,2.4,.05);add(0xc4d8d5,.75,0,1.2,5.74,7,2.4,.05);add(0xfaffec,4,0,1.48,5.55,6.7,.03,.1);
 const maker=new T.PMREMGenerator(renderer),target=maker.fromScene(scene,.012,.05,12);
 maker.dispose();box.dispose();mats.forEach(m=>m.dispose());return target.texture;
}

// The sun and the yard lights do not reach through a closed roof. Indoors they only fill, and
// the ceiling lights in the room reflection do the work.
export function underRoof(material,diffuse=.5,shine=.12){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   reflectedLight.directDiffuse*=${diffuse.toFixed(2)};reflectedLight.directSpecular*=${shine.toFixed(2)};`)
 };
 material.customProgramCacheKey=()=>'roof'+diffuse+shine;return material;
}

// Corner shading for the room, from 0 (hidden from the lights) to about 1.15 (beside a strip light).
export function roomShade(x,y,z){
 const near=[3.52-Math.abs(x),z-.1,5.74-z,Math.max(0,y),2.43-y].map(v=>Math.max(0,v)).sort((a,b)=>a-b);
 let k=1-.3*Math.exp(-near[1]/.26)-.16*Math.exp(-near[2]/.3);
 // Under the benches and in the toe kick there is no direct light at all.
 if((Math.abs(x)>2.86||z>5.1)&&y<.53)k*=.74+.26*Math.max(0,y)/.53;
 const strip=Math.min(Math.hypot(Math.abs(x)-3.2,y-1.6),Math.hypot(z-5.57,y-1.48));
 return Math.max(.42,k)+.2*Math.exp(-strip/.24);
}

// A box face needs a few points across it before shading can vary over it.
const boxes=new Map();
export function shadedBox(w,h,d){
 const cut=v=>v>.5?Math.min(22,Math.ceil(v/.26)):1,key=[cut(w),cut(h),cut(d)];
 const id=key.join('.');if(id==='1.1.1')return null;
 if(!boxes.has(id))boxes.set(id,new T.BoxGeometry(1,1,1,...key));
 return boxes.get(id);
}

let soft;
function softDisc(){
 if(soft)return soft;
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});
 const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=r;g.fillRect(0,0,64,64);return soft=new T.CanvasTexture(c);
}
function patches(list){
 const pos=[],uv=[],nor=[],idx=[];
 list.forEach(([x,y,z,w,d,turn=0],i)=>{
  const c=Math.cos(turn),s=Math.sin(turn);
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const a=u*w/2,b=v*d/2;pos.push(x+a*c+b*s,y,z-a*s+b*c);uv.push((u+1)/2,(v+1)/2);nor.push(0,1,0)
  }
  idx.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2)
 });
 const geo=new T.BufferGeometry();geo.setIndex(idx);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 return geo;
}
// All contact shadows of one place in a single draw call. list: [x, y, z, width, depth, turn]
export function contacts(parent,list,opacity=.4){
 const m=new T.Mesh(patches(list),new T.MeshBasicMaterial({color:0x04100f,map:softDisc(),transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
 m.name='contact shadows';m.renderOrder=1;parent.add(m);return m;
}
// Damp ground: darker than the dry surface around it, and it mirrors the sky.
export function damp(parent,list,opacity=.5){
 const m=new T.Mesh(patches(list),new T.MeshStandardMaterial({color:0x232b28,roughness:.09,metalness:0,envMapIntensity:1.6,map:softDisc(),transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 m.name='damp ground';m.receiveShadow=true;m.renderOrder=0;parent.add(m);return m;
}
