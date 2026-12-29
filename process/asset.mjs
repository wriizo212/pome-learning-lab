import * as T from './three.module.min.js';

/*
 Loads a model made in Blender: one .glb with the shapes and a few .webp maps. Only what our
 own exporter writes is supported (16-bit positions and UVs, 8-bit normals, no compression),
 so no extra library is needed. A packed model (tools/pack-models.cjs) keeps the same numbers as
 differences, low and high bytes apart, because that shrinks five times better on the way. Everything here may fail quietly: the caller then builds the
 plain shapes it had before.
*/
const COUNT={SCALAR:1,VEC2:2,VEC3:3},TYPES={5120:Int8Array,5123:Uint16Array,5125:Uint32Array},LIMIT={5120:127,5123:65535};

export function readGlb(buffer){
 const head=new DataView(buffer);
 if(head.getUint32(0,true)!==0x46546C67)throw Error('not a glb');
 const size=head.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size))),start=28+size;
 const read=(i,plain)=>{
  const a=json.accessors[i],v=json.bufferViews[a.bufferView],Type=TYPES[a.componentType],n=COUNT[a.type],at=start+(v.byteOffset||0)+(a.byteOffset||0);
  if(json.extras?.packed)return unpack(new Uint8Array(buffer,at,v.byteLength),a.count,n,Type,plain?0:1/LIMIT[a.componentType]);
  const step=(v.byteStride||n*Type.BYTES_PER_ELEMENT)/Type.BYTES_PER_ELEMENT,from=new Type(buffer,at,(a.count-1)*step+n);
  if(plain)return from.slice();
  const out=new Float32Array(a.count*n),k=1/LIMIT[a.componentType];
  for(let j=0;j<a.count;j++)for(let c=0;c<n;c++)out[j*n+c]=Math.max(-1,from[j*step+c]*k);
  return out
 };
 return json.nodes.map(node=>{
  const part=json.meshes[node.mesh].primitives[0],position=read(part.attributes.POSITION),t=node.translation||[0,0,0],s=node.scale||[1,1,1];
  for(let j=0;j<position.length;j++)position[j]=position[j]*s[j%3]+t[j%3];
  return {name:node.name,position,normal:read(part.attributes.NORMAL),uv:read(part.attributes.TEXCOORD_0),index:read(part.indices,true)}
 })
}

function unpack(from,count,n,Type,k){
 const out=k?new Float32Array(count*n):new Type(count*n),w=Type.BYTES_PER_ELEMENT,one=new Type(1);
 for(let c=0;c<n;c++){
  let last=0,at=c*w*count;
  for(let j=0;j<count;j++,at++){
   const z=w===1?from[at]:w===2?from[at]|from[at+count]<<8:(from[at]|from[at+count]<<8|from[at+2*count]<<16|from[at+3*count]<<24)>>>0;
   one[0]=last+(z>>>1^-(z&1));last=one[0];out[j*n+c]=k?Math.max(-1,last*k):last
  }
 }
 return out
}

async function get(url){const r=await fetch(url);if(!r.ok)throw Error(r.status+' '+url);return r}
// Decoded away from the main thread, and the right way up for glTF UVs. here: called when the file has
// arrived. Decoding comes after that, and waits until the graphics card is awake.
export async function picture(url,here){const file=await(await get(url)).blob();here?.();return createImageBitmap(file,{colorSpaceConversion:'none',premultiplyAlpha:'none'})}
async function map(names,srgb,here){
 let image;for(const name of names)try{image=await picture(name,here);break}catch(e){if(name===names.at(-1))throw e}
 const t=new T.Texture(image);t.flipY=false;t.anisotropy=4;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t
}

/*
 base: the file name in process/models, with a number that goes up when the model changes, so
 that no browser mixes an old model with new code. sets: the map sets to load, for example ['a','b'].
 sharp: use the 2048 maps; the 1024 ones are the fallback and serve the lighter tiers.
 soon: hand out the shapes as soon as they are here, with maps that are still empty; packMaps() waits
 for the pictures and fills them. wait: the pictures are asked for after this. The promise that comes
 back has .here, which ends when every file has arrived.
*/
export function loadModel(base,sets,sharp,{soon=false,wait=null}={}){let here;const files=new Promise(go=>here=go),job=load(base,sets,sharp,soon,wait,here);job.catch(()=>here());job.here=files;return job}
async function load(base,sets,sharp,soon,wait,here){
 wait=myTurnAt(wait);
 const url=(name,ext)=>new URL(`./models/${base}${name}.${ext}`,import.meta.url).href;
 const files=(set,kind)=>(sharp?['-2k','']:['']).map(s=>url(`-${set}-${kind}${s}`,'webp'));
 let left=sets.length*3;const one=()=>{if(!--left)here()};
 const shape=get(url('p','glb')).then(r=>r.arrayBuffer()).then(readGlb),coming=sets.map(async s=>{await wait;const [color,normal,rm]=await Promise.all([map(files(s,'col'),true,one),map(files(s,'nor'),false,one),map(files(s,'rm'),false,one)]);return {color,normal,rm}});
 for(const c of coming)c.catch(()=>here());
 const parts=await shape,maps=soon?coming.map(c=>{const set={};plan(set,sharp?2048:1024,4);set.coming=wait?wait.then(()=>inTime(c,45e3)):inTime(c,45e3);set.coming.catch(()=>{});return set}):await Promise.all(coming);
 const shapes={};
 for(const p of parts){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p.position,3));g.setAttribute('normal',new T.BufferAttribute(p.normal,3));
  g.setAttribute('uv',new T.BufferAttribute(p.uv,2));g.setIndex(new T.BufferAttribute(p.index,1));g.computeBoundingSphere();shapes[p.name]=g
 }
 return {shapes,maps:Object.fromEntries(sets.map((s,i)=>[s,maps[i]]))}
}

/*
 Every pixel of a model reads its maps, and on a small graphics chip each read counts. The colour
 map has a free fourth channel and a slope needs only two, so three maps fit in two without losing
 a value: colour + roughness, and slope + shading + metal. The graphics chip copies them once while
 the scene is built. If that fails, the three maps stay as they are.
 plan() makes the two maps before a graphics card is there, still empty, so that shapes and
 materials can be made in the meantime; packMaps() fills them.
*/
// A small sheet of one colour, for a picture that does not come.
export const plain=colour=>{const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle=colour;g.fillRect(0,0,4,4);return c};
const plans=new WeakMap();
function plan(set,size,anisotropy){
 const made=[false,true].map(slope=>new T.WebGLRenderTarget(size,size,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:slope?1:anisotropy,colorSpace:slope?T.NoColorSpace:T.SRGBColorSpace}));
 plans.set(set,made);return Object.assign(set,{color:made[0].texture,normal:made[1].texture,rm:null})
}
export async function packMaps(renderer,maps){
 const draw=new T.ShaderMaterial({glslVersion:T.GLSL3,blending:T.NoBlending,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a:{value:null},b:{value:null},slope:{value:false}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D a,b;uniform bool slope;out vec4 to;void main(){ivec2 at=ivec2(gl_FragCoord.xy);vec4 p=texelFetch(a,at,0),q=texelFetch(b,at,0);to=slope?vec4(p.rg,q.r,q.b):vec4(p.rgb,q.g);}'});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),draw),camera=new T.Camera(),pause=()=>new Promise(r=>setTimeout(r));quad.frustumCulled=false;
 for(const set of Object.values(maps)){
  let made=plans.get(set),from;
  if(made){
   plans.delete(set);const late=await set.coming.catch(e=>{console.warn('Maps skipped',e);return null});from=late&&[late.color,late.normal,late.rm];
   // The right shape in plain paint is better than a black one.
   if(!from||from.some(t=>t.image.width!==from[0].image.width||t.image.height!==from[0].image.height))from=['#b4bab2','rgb(128,128,255)','rgb(255,176,0)'].map((c,i)=>{const t=new T.CanvasTexture(plain(c));t.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace;return t})
  }else{
   if(!set.rm)continue;from=[set.color,set.normal,set.rm];if(from.some(t=>t.image.width!==from[0].image.width||t.image.height!==from[0].image.height))continue;
   const kept={...set};plan(set,from[0].image.width,set.color.anisotropy);made=plans.get(set);plans.delete(set);set.back=()=>Object.assign(set,kept)
  }
  const {width:w,height:h}=from[0].image;for(const t of made)t.setSize(w,h);
  try{
   for(const t of from){t.generateMipmaps=false;t.minFilter=T.LinearFilter;renderer.initTexture(t);await pause()}
   for(const slope of [false,true]){
    const target=made[+slope];
    draw.uniforms.a.value=from[+slope];draw.uniforms.b.value=from[2];draw.uniforms.slope.value=slope;
    const before=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(quad,camera);renderer.setRenderTarget(before);await pause()
   }
   for(const t of from){t.dispose();t.image.close?.()}
  }catch(e){
   console.warn('Maps kept apart',e);made.forEach(t=>t.dispose());
   for(const t of from){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true}
   set.back?.()
  }
 }
 quad.geometry.dispose();draw.dispose()
}

// Gives up on a model that takes too long, so a slow connection still gets a plant.
// What waits in line does not wait for ever: a file that hangs must not hold up the others.
export const myTurnAt=line=>line&&Promise.race([line,new Promise(go=>setTimeout(go,45e3))]);
export const inTime=(work,ms)=>Promise.race([work,new Promise((_,no)=>setTimeout(()=>no(Error('too slow')),ms))]);

// Hands out the parts of the plant model. part: a mesh where it stands. turn: the same for a
// part that moves, with its shape measured from the point it moves about.
export function modelKit({shapes,maps}){
 const of={C:finish(maps.c,{repeat:37}),D:finish(maps.d,{repeat:31}),glass:clearPanel()};
 function part(name,parent){
  const m=new T.Mesh(shapes[name],of[name.split('-')[1]]);m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function turn(name,parent,[x,y,z]){
  const g=shapes[name];if(!g.userData.moved){g.translate(-x,-y,-z);g.computeBoundingSphere();g.userData.moved=true}
  return part(name,parent)
 }
 return {part,turn,finishes:[of.C,of.D]}
}

// Fine grain that repeats across a surface, so paint and steel stay crisp when the camera is
// closer than the maps are sharp. rg: slope, b: roughness, a: brightness.
// marks: the fine scratches that paint and steel collect; cloth and skin have none.
const grains={};
export function grainMap(size=256,marks=true){
 if(grains[marks])return grains[marks];
 let seed=9;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),h=new Float32Array(size*size);
 const layer=(cells,amp)=>{const g=Float32Array.from({length:cells*cells},rnd),f=t=>t*t*(3-2*t);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*cells,v=y/size*cells,i=u|0,j=v|0,a=f(u-i),b=f(v-j),q=(p,r)=>g[(r%cells)*cells+p%cells];
   h[y*size+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}};
 layer(16,.3);layer(32,.3);layer(64,.24);layer(128,.16);
 if(marks)for(let k=0;k<70;k++){let x=rnd()*size,y=rnd()*size;const a=rnd()*6.28,n=6+rnd()*34;for(let i=0;i<n;i++){h[((y|0)+size)%size*size+((x|0)+size)%size]-=.12;x+=Math.cos(a);y+=Math.sin(a)}}
 const data=new Uint8Array(size*size*4),at=(x,y)=>h[(y+size)%size*size+(x+size)%size];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4;data[i]=128+(at(x-1,y)-at(x+1,y))*330;data[i+1]=128+(at(x,y-1)-at(x,y+1))*330;data[i+2]=at(x,y)*255;data[i+3]=at(x+7,y+3)*255}
 const grain=grains[marks]=new T.DataTexture(data,size,size);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.anisotropy=8;grain.needsUpdate=true;return grain
}

// A finish that uses one map set. Steel is kept partly matt: the sky alone lights it, and pure
// metal would turn nearly black wherever it reflects the ground. The grain fades out with distance, where it would only shimmer.
// Shading, roughness and metal share one picture, so it is read once and not three times.
const once=f=>f.replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*texelRoughness.b;')
 .replace('#include <aomap_fragment>',T.ShaderChunk.aomap_fragment.replace('texture2D( aoMap, vAoMapUv ).r','texelRoughness.r'));
const packed=f=>f.replace('#include <map_fragment>','#include <map_fragment>\nvec4 second=texture2D(normalMap,vNormalMapUv);')
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*sampledDiffuseColor.a;')
 .replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*second.a;')
 .replace('#include <normal_fragment_maps>','vec2 slope=second.xy*2.-1.;normal=normalize(tbn*vec3(slope,sqrt(max(0.,1.-dot(slope,slope)))));')
 .replace('#include <aomap_fragment>',T.ShaderChunk.aomap_fragment.replace('USE_AOMAP','USE_MAP').replace(/float ambientOcclusion = [^;]+;/,'float ambientOcclusion = second.b;'));
export function finish(maps,{fine=true,repeat=26,metalness=.55,marks=true}={}){
 const two=!maps.rm,read=two?packed:once;
 const m=new T.MeshStandardMaterial({map:maps.color,normalMap:maps.normal,...two?{}:{roughnessMap:maps.rm,metalnessMap:maps.rm,aoMap:maps.rm},roughness:1,metalness});
 m.onBeforeCompile=s=>{s.fragmentShader=read(s.fragmentShader)};m.customProgramCacheKey=()=>two?'packed':'once';
 if(fine){
  const tile={value:grainMap(256,marks)};
  m.onBeforeCompile=s=>{
   s.uniforms.grainMap=tile;
   s.fragmentShader=read(s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D grainMap;')
    .replace('#include <map_fragment>',`#include <map_fragment>
     vec2 fine=vMapUv*${repeat.toFixed(1)},fineX=dFdx(fine),fineY=dFdy(fine);float close=1.-smoothstep(3.,8.5,length(vViewPosition));
     vec4 grain=vec4(0.);if(close>0.)grain=(textureGrad(grainMap,fine,fineX,fineY)*2.-1.)*close;
     diffuseColor.rgb*=1.+grain.a*.16;`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+grain.b*.12,.04,1.);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     normal=normalize(normal+tbn*vec3(grain.rg*.2,0.));`))
  };
  m.customProgramCacheKey=()=>'grain'+repeat+(two?'packed':'')
 }
 return m
}

// Clear panel: nearly invisible face on, brighter towards its edges, with the sky's highlights kept.
export function clearPanel(){
 const m=new T.MeshStandardMaterial({color:0xcfe9e2,roughness:.05,metalness:0,transparent:true,opacity:.06,depthWrite:false,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float rimGlass=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
  diffuseColor.a=clamp(diffuseColor.a+rimGlass*.34+max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b)*.05,0.,.7);
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'clear-panel';return m
}
