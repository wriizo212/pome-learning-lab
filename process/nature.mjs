import * as T from './three.module.min.js';
import {windify} from './life.mjs?v=lab102';
import {readGlb,picture,inTime,myTurnAt,plain} from './asset.mjs?v=lab114';

/*
 Living things and ground, modelled and rendered in Blender, shared by the ponds, the UASB plant
 and the Arcade: oil palms, grass, reeds, stones, cattle, birds, soil and the hills all round.
 One picture holds every leaf and one holds bark, fruit, stone and hide, so a pixel needs one read.
 loadNature() gives null when a file is missing; every caller then keeps its older shapes.
*/
const at=name=>new URL(`./models/nature1${name}`,import.meta.url).href;
const first=async(names,here)=>{for(const n of names)try{return await picture(at(n),here)}catch(e){if(n===names.at(-1))throw e}};
const texture=(image,{srgb=true,wrap=false,flip=false}={})=>{const t=new T.Texture(image);t.flipY=flip;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;if(image)t.needsUpdate=true;return t};
const GROUND={turf:1.5,estate:2.2,laterite:2,gravel:1.1}; // metres shown by one picture
// When a picture does not come: leaves and far hills are left out, the rest gets one quiet colour.
const PLAIN={'-leaf':'rgba(0,0,0,0)','-view':'rgba(0,0,0,0)','-n-nor':'rgb(128,128,255)','-n-col':'#6f6350','-turf':'#5c6b3f','-estate':'#5f6640','-laterite':'#a0623c','-gravel':'#8b8880',soil:'#7b6a50'};
const kits=new Map();

// soon: the shapes at once; the pictures are asked for after wait and are all there when .painted ends.
export function loadNature(sharp,{soon=false,wait=null}={}){
 if(!kits.has(sharp))kits.set(sharp,load(sharp,wait).catch(e=>{console.warn('Nature models skipped',e);kits.delete(sharp);return null}));
 return soon?kits.get(sharp):kits.get(sharp).then(async k=>{await k?.painted;return k})
}
async function load(sharp,wait){
 wait=myTurnAt(wait);let left=8,here;const arrived=new Promise(go=>here=go),one=()=>{if(!--left)here()},jobs=[],two=(n,o)=>{const t=texture(null,o);jobs.push((async()=>{await wait;t.image=await inTime(first(sharp?[n+'-2k.webp',n+'.webp']:[n+'.webp'],one),45e3).catch(e=>{one();console.warn('Nature picture skipped',n,e);return plain(PLAIN[n]||PLAIN.soil)});t.needsUpdate=true})());return t},names=Object.keys(GROUND);
 const [parts,leaf,colour,slope,view,...soils]=[await fetch(at('p.glb')).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(readGlb),
  two('-leaf'),two('-n-col'),two('-n-nor',{srgb:false}),two('-view'),...names.map(n=>two('-'+n,{wrap:true}))];
 const shapes={};for(const p of parts)shapes[p.name.split('-')[0]]=p;
 return Object.assign(kit({shapes,leaf,colour,slope,view,soil:Object.fromEntries(names.map((n,i)=>[n,soils[i]])),sharp}),{here:arrived,painted:Promise.all(jobs)})
}

// Joins pieces into one shape. Each piece: {p,n,u,c?,i,g} with g = the material slot it uses.
function join(pieces){
 const slots=[...new Set(pieces.map(q=>q.g))].sort(),order=slots.flatMap(s=>pieces.filter(q=>q.g===s)),count=order.reduce((a,q)=>a+q.p.length,0)/3;
 const P=new Float32Array(count*3),N=new Float32Array(count*3),U=new Float32Array(count*2),C=new Float32Array(count*3).fill(1),I=[],g=new T.BufferGeometry();let v=0,slot=-1,from=0;
 for(const q of order){
  if(q.g!==slot){if(slot>=0)g.addGroup(from,I.length-from,slot);slot=q.g;from=I.length}
  P.set(q.p,v*3);N.set(q.n,v*3);U.set(q.u,v*2);if(q.c)C.set(q.c,v*3);for(const k of q.i)I.push(k+v);v+=q.p.length/3
 }
 g.addGroup(from,I.length-from,slot);if(slots.length===1)g.clearGroups();
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));
 g.setIndex(count>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));g.computeBoundingSphere();return g
}
const placed=(shape,m,g,tint)=>{const p=shape.position.slice(),n=shape.normal.slice(),v=new T.Vector3(),k=new T.Matrix3().getNormalMatrix(m),c=tint&&new Float32Array(p.length);
 for(let i=0;i<p.length;i+=3){v.fromArray(p,i).applyMatrix4(m).toArray(p,i);v.fromArray(n,i).applyMatrix3(k).normalize().toArray(n,i);if(c)c.set(tint,i)}
 return {p,n,u:shape.uv,i:shape.index,c,g}};

// Where each plant sits in the leaf picture, in its 2048 pixels.
const CELL={fresh:[0,0,760,2048],old:[760,0,640,2048],grass:[1400,0,648,448],reed:[1400,448,324,640],cat:[1724,448,324,640],fern:[1400,1088,324,448],weed:[1724,1088,324,448],shrub:[1724,1536,324,512]};
const TRUNK=[1406,1538,312,508],TALL=2.7,GOLDEN=2.39996;

/*
 An oil palm. level 0: modelled trunk and fruit, each frond folded along its rib with a second row
 of leaflets across it. level 1: a round trunk that carries a picture of the modelled one. level 2:
 fewer, flatter fronds for the far rows. Leaves are lit as part of a round crown, not as flat cards.
*/
function palm(shapes,level,{height=TALL,seed=3,bunches=4}={}){
 let s=seed*7919;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296),pieces=[],k=height/TALL;
 const [fronds,steps,cross]=[[36,8,true],[25,5,false],[17,4,false]][level],p=[],n=[],u=[],c=[],i=[];
 const heart=new T.Vector3(0,height+.05,0),v=new T.Vector3(),w=new T.Vector3();
 const row=(points,vv,shade,us)=>{const from=p.length/3;points.forEach((q,j)=>{p.push(q.x,q.y,q.z);v.copy(q).sub(heart);v.y=v.y*.8+.75;w.copy(up).multiplyScalar(.55).add(v.normalize()).normalize();n.push(w.x,w.y,w.z);u.push(us[j],vv);c.push(...shade)});return from};
 const strip=(a,b,m)=>{for(let j=0;j<m-1;j++)i.push(a+j,b+j,b+j+1,a+j,b+j+1,a+j+1)};
 let up=new T.Vector3(0,1,0);
 for(let f=0;f<fronds;f++){
  const age=f/fronds,a=f*GOLDEN+rnd()*.22,out=new T.Vector3(Math.cos(a),0,Math.sin(a)),side=new T.Vector3(-out.z,0,out.x),old=level<2&&age>.86,cell=CELL[old?'old':'fresh'],L=(2.12+.32*rnd())*(old?.9:1)*(level===2?1.04:1),W=L*(old?.32:.375)*(level===2?1.12:1);
  const start=T.MathUtils.degToRad(84-88*Math.pow(age,.85)+(rnd()-.5)*9),bend=T.MathUtils.degToRad(44+34*age+rnd()*10),lean=(rnd()-.5)*(level?.9:.6),q=new T.Vector3(out.x*.1,height-.10-.10*age,out.z*.1);
  const u0=(cell[0]+7)/2048,u1=(cell[0]+cell[2]-7)/2048,um=(u0+u1)/2;let last=null,last2=null;
  for(let j=0;j<=steps;j++){
   const t=j/steps,e=start-bend*Math.pow(t,1.45);up=new T.Vector3(-out.x*Math.sin(e),Math.cos(e),-out.z*Math.sin(e));
   const across=side.clone().multiplyScalar(Math.cos(lean)).addScaledVector(up,Math.sin(lean)),lift=up.clone().multiplyScalar(W*(level===2?.05:.34)),vv=(2046-2036*t)/2048;
   // Deep in the crown less sky reaches a leaf; older fronds are duller.
   const deep=(.46+.54*Math.min(1,t*1.7))*(1.10-.34*age),shade=[deep*(1+.10*age),deep,deep*(.96-.14*age)];
   const r=level===2?row([q.clone().addScaledVector(across,-W),q.clone().addScaledVector(across,W)],vv,shade,[u0,u1]):row([q.clone().addScaledVector(across,-W).add(lift),q.clone(),q.clone().addScaledVector(across,W).add(lift)],vv,shade,[u0,um,u1]);
   if(last!==null)strip(last,r,level===2?2:3);last=r;
   if(cross){const d=up.clone().multiplyScalar(Math.cos(lean)).addScaledVector(side,-Math.sin(lean)),z=row([q.clone().addScaledVector(d,-W*.82),q.clone().addScaledVector(d,W*.62)],vv,shade,[u0,u1]);if(last2!==null)strip(last2,z,2);last2=z}
   q.addScaledVector(out,Math.cos(e)*L/steps);q.y+=Math.sin(e)*L/steps
  }
 }
 if(level){ // the trunk, on the same picture as the leaves
  const m=level===1?12:7,y0=(TRUNK[1]+TRUNK[3]-3)/2048,y1=(TRUNK[1]+3)/2048;up=new T.Vector3(0,.001,0);
  const ring=(y,r,vv,sh)=>{const from=p.length/3;for(let j=0;j<=m;j++){const a=j*2*Math.PI/m;p.push(Math.sin(a)*r,y,Math.cos(a)*r);n.push(Math.sin(a),.1,Math.cos(a));u.push((TRUNK[0]+3+(TRUNK[2]-6)*j/m)/2048,vv);c.push(sh,sh,sh)}return from};
  const A=ring(0,.24,y0,.8),B=ring(height*.45,.245,(y0+y1)/2,1),D=ring(height,.27,y1,.72);const E=ring(height+.02,.2,y1+.02,.62),F=ring(height+.34,.02,y1+.10,.8);for(const [a,b] of [[A,B],[B,D],[D,E],[E,F]])for(let j=0;j<m;j++)i.push(a+j,a+j+1,b+j+1,a+j,b+j+1,b+j)
 }
 pieces.push({p,n,u,c,i,g:0});
 if(!level){
  const m=new T.Matrix4(),e=new T.Euler();pieces.push(placed(shapes.trunk,m.makeScale(1,k,1),1));
  for(let b=0;b<bunches;b++){const a=b*2*Math.PI/bunches+.5,z=1.12+rnd()*.3;m.compose(new T.Vector3(Math.sin(a)*.27,height-.17-rnd()*.05,Math.cos(a)*.27),new T.Quaternion().setFromEuler(e.set(.5*Math.cos(a),rnd()*6,-.5*Math.sin(a))),new T.Vector3(z,z,z));pieces.push(placed(shapes[b%3===1?'unripe':'ripe'],m,2,[.9,.9,.9]))}
 }
 const made=join(pieces);made.boundingSphere.radius+=1.9;/* room for the tall ones */return made
}

/*
 A plant drawn on upright cards that cross. w,h: its size. The cards lean on the ground picture, so
 their normals point up and they take the light of the ground they grow from.
*/
function clump(name,w,h,cards=2){
 const [x,y,cw,ch]=CELL[name],p=[],n=[],u=[],c=[],i=[];
 for(let k=0;k<cards;k++){const a=k*Math.PI/cards,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2,s=p.length/3;
  for(const [t,vv,sh] of [[0,y+ch-8,.52],[1,y+4,1.08]])for(const e of [-1,1]){p.push(dx*e,t*h,dz*e);n.push(dx*e*.35/w,1,dz*e*.35/w);u.push((x+cw/2+e*(cw/2-6))/2048,vv/2048);c.push(sh,sh,sh)}
  i.push(s,s+1,s+3,s,s+3,s+2)}
 return join([{p,n,u,c,i,g:0}])
}

// Leaves: the edge of a small copy is rescued by raising its cover with the mip level; light from
// behind shines through; ground light replaces the reflections a leaf hardly shows.
/*
 No two palms alike, at no cost: the vertex shader reads where a palm stands and from that gives it a
 height (young, grown or old), a slightly different crown and its own green. Works for every level
 of detail and for the shadow picture. TALL is the height the shape was modelled at.
*/
const GROW=`
 #ifdef USE_INSTANCING
 {
  float who=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453),other=fract(who*17.31+.37);
  float more=who<.17?-1.72+.5*other:who>.80?.75+1.05*other:-.32+.85*other;
  float crown=who<.17?.80:who>.80?.94+.1*other:.9+.18*other,ends=max(smoothstep(0.,1.55,position.y),smoothstep(.42,.6,length(position.xz)));
  transformed.xz*=mix(1.,crown,smoothstep(.42,.9,length(position.xz)));
  transformed.y=max(.03,transformed.y+more*ends);
 }
 #endif`;
const TINT=`
 #ifdef USE_INSTANCING
 {float who=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453),hue=fract(who*31.7);vColor.rgb*=mix(vec3(1.13,1.03,.80),vec3(.84,.98,1.03),hue)*(.90+.18*fract(who*7.3));}
 #endif`;
const differ=(m,leaves)=>{const before=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+GROW);if(leaves)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>'+TINT)};m.customProgramCacheKey=()=>key+'|differ';return m};
// The same change for the shadow: only leaves are cut out, a trunk is solid.
function shade(map){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.42,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.vertexShader='varying float trunk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrunk=step(length(position.xz),.42)*step(position.y,2.2);'+GROW);s.fragmentShader='varying float trunk;\n'+s.fragmentShader.replace('#include <map_fragment>','if(trunk<.5){\n#include <map_fragment>\n}')};m.customProgramCacheKey=()=>'palm-shade';return m}
function leafMaterial(map,{strength=.02,base=1.2,cut=.42,tone=1,vary=false}={}){
 const m=windify(new T.MeshLambertMaterial({map,color:new T.Color(tone,tone,tone),side:T.DoubleSide,alphaTest:cut,vertexColors:true}),{strength,base}),sway=m.onBeforeCompile;
 m.onBeforeCompile=s=>{sway(s);
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec4 leafColor=texture2D(map,vMapUv);
   vec2 px=dFdx(vMapUv)*float(textureSize(map,0).x),py=dFdy(vMapUv)*float(textureSize(map,0).x);
   leafColor.a*=1.+.28*max(0.,.5*log2(max(dot(px,px),dot(py,py))));diffuseColor*=leafColor;`)
  // Both sides of a leaf use the crown's own direction.
  .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
  .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin)
  .replace('#include <opaque_fragment>',`#if NUM_DIR_LIGHTS>0
   float behind=max(0.,-dot(normalize(vViewPosition),directionalLights[0].direction));
   outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.12,.135,.045)*(.35+behind);
  #endif
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'leaf'+strength+'_'+base;if(vary){differ(m,true);m.userData.depth=shade(map)}return m
}

function kit({shapes,leaf,colour,slope,view,soil,sharp}){
 const bake=(rough,extra)=>new T.MeshStandardMaterial({map:colour,normalMap:slope,roughness:rough,metalness:0,...extra});
 const solid=bake(.88,{color:new T.Color(1.22,1.2,1.16)}),fruit=bake(.42,{color:new T.Color(1.25,1.2,1.15)}),plain={},leaves=new Map(),geometry=new Map();
 const foliage=(o={})=>{const k=JSON.stringify(o);if(!leaves.has(k))leaves.set(k,leafMaterial(leaf,o));return leaves.get(k)};
 const shape=name=>{if(!plain[name]){const s=shapes[name],g=plain[name]=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s.position,3));g.setAttribute('normal',new T.BufferAttribute(s.normal,3));g.setAttribute('uv',new T.BufferAttribute(s.uv,2));g.setIndex(new T.BufferAttribute(s.index,1));g.computeBoundingSphere()}return plain[name]};
 const once=(key,make)=>{if(!geometry.has(key))geometry.set(key,make());return geometry.get(key)};
 const own={};return {sharp,shape,solid,leaf,
  palm:(level,o)=>once('palm'+level+JSON.stringify(o||{}),()=>palm(shapes,level,o)),
  palmMaterial:(level,o)=>{if(level)return foliage(o);if(!o?.vary)return [foliage(o),solid,fruit];own.solid??=differ(solid.clone());own.fruit??=differ(fruit.clone());return [foliage(o),own.solid,own.fruit]},
  clump:(name,w,h,cards)=>once([name,w,h,cards].join(),()=>clump(name,w,h,cards)),
  foliage,
  // Sunlit soil is brighter than its picture, which was taken under an even sky.
  tint:{estate:new T.Color(1.75,1.62,1.45),turf:new T.Color(1.55,1.5,1.4),gravel:new T.Color(1.25,1.2,1.1),laterite:new T.Color(1.28,1.42,1.5)},
  // A ground picture for a surface w by d metres; scale stretches it for wide open land.
  ground(name,w,d,scale=1){const t=soil[name].clone();t.repeat.set(w/GROUND[name]/scale,d/GROUND[name]/scale);t.needsUpdate=true;return t},
  soil,
  // Stems of cut fronds laid in rows: list of [x,y,z,turned].
  stems(scene,rows){const o=new T.Object3D(),m=new T.InstancedMesh(shape('stalk'),solid,rows.length*6);rows.forEach(([x,y,z,turn],k)=>{for(let j=0;j<6;j++){const a=(k*6+j)*GOLDEN,off=(j-2.5)*.13;o.position.set(x+(turn?off:.25*Math.sin(a)),y+.03+.035*(j%2),z+(turn?.25*Math.sin(a):off));o.rotation.set(0,(turn?Math.PI/2:0)+.22*Math.sin(a*2),0);o.scale.setScalar(1.05+.2*Math.cos(a));o.updateMatrix();m.setMatrixAt(k*6+j,o.matrix)}});m.receiveShadow=true;m.userData.info='frond stack';scene.add(m);return m},
  // Plants scattered over open ground: list of [x,y,z,size].
  sow(scene,name,w,h,list,cards=2,tone=1){if(!list.length)return null;const o=new T.Object3D(),m=new T.InstancedMesh(this.clump(name,w,h,cards),foliage({strength:.09,base:0,tone}),list.length);
   list.forEach(([x,y,z,s=1],i)=>{const a=i*GOLDEN;o.position.set(x,y-.02,z);o.rotation.set(0,a,0);o.scale.set(s,s*(1.02+.17*Math.sin(a*3)),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;scene.add(m);return m},
  stones(scene,list,shadow=false){return ['rockA','rockB','rockC'].map((name,k)=>{const own=list.filter((_,i)=>i%3===k),o=new T.Object3D();if(!own.length)return null;const m=new T.InstancedMesh(shape(name),solid,own.length);
   own.forEach(([x,y,z,a,b=a,c=a],i)=>{o.position.set(x,y,z);o.rotation.set(.35*Math.sin(i*5),i*GOLDEN,.35*Math.cos(i*3));o.scale.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}).filter(Boolean)},
  // Palms and hills all round, drawn on a wall that stands behind the last real palm.
  view(r=78,y=-.55,noon=null){
   const p=[],u=[],i=[],n=48,h=r*(Math.tan(.298)+Math.tan(.0454));
   for(let half=0;half<2;half++)for(let j=0;j<=n;j++){const a=(half+j/n)*Math.PI,b=p.length/3;for(const e of [0,1]){p.push(-Math.sin(a)*r,y+e*h,Math.cos(a)*r);u.push((j/n)*(1-2/4096)+1/4096,(half+(e?.006:.994))/2)}if(j<n)i.push(b,b+1,b+3,b,b+3,b+2)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:view,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}));m.renderOrder=1;m.frustumCulled=false;m.name='view';
   // It takes on the haze: darker at dusk and in a storm, as the fog in front of it is.
   let day=noon&&new T.Color(noon);m.onBeforeRender=(_,scene)=>{const c=scene.fog?.color;if(!c)return;day??=c.clone();m.material.color.setRGB(Math.min(1.1,c.r/day.r),Math.min(1.1,c.g/day.g),Math.min(1.1,c.b/day.b))};return m}
 }
}
