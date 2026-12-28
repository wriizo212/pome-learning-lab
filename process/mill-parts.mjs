import * as T from './three.module.min.js';
import {canvas} from './life.mjs?v=lab102';
/*
 Small tools for the mill: many alike pieces in one draw (fruit, nuts, bunches), a path to move them
 along, and one draw for all steam, smoke and dust.
*/
const GOLD=2.39996;
export const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
export const mod=(a,n)=>((a%n)+n)%n;
// One mesh for many pieces. set() places one; anything not placed stays away.
export function pieces(scene,geo,material,count,{shadow=false,colour=false,receive=true}={}){
 const m=new T.InstancedMesh(geo,material,count),a=m.instanceMatrix.array,q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),k=new T.Matrix4();
 a.fill(0);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=receive;if(colour)m.setColorAt(0,new T.Color(1,1,1));scene.add(m);
 return {mesh:m,count,
  set(i,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){k.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s.set(sx,sy,sz));k.toArray(a,i*16)},
  put(i,m4){m4.toArray(a,i*16)},
  hide(i){a.fill(0,i*16,i*16+16)},
  tint(i,c){m.setColorAt(i,c)},
  done(c){m.instanceMatrix.needsUpdate=true;if(c&&m.instanceColor)m.instanceColor.needsUpdate=true},
  // Pieces that never move get a true size, so they are left out when they are not in the picture.
  rest(){m.instanceMatrix.setUsage(T.StaticDrawUsage);m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.frustumCulled=true;return this}}
}
// A path through points; at(d) with d from 0 to 1 writes into out.
export function path(points){
 const v=points.map(p=>new T.Vector3(...p)),at=[0];for(let i=1;i<v.length;i++)at.push(at[i-1]+v[i].distanceTo(v[i-1]));const full=at.at(-1);
 return {length:full,at(d,out){const s=Math.min(1,Math.max(0,d))*full;let i=1;while(i<v.length-1&&at[i]<s)i++;return out.copy(v[i-1]).lerp(v[i],(s-at[i-1])/Math.max(1e-6,at[i]-at[i-1]))}}
}
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3),k=new T.Color();for(let i=0;i<p.count;i++){f(k,p.getX(i),p.getY(i),p.getZ(i),i);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}g.setAttribute('color',new T.BufferAttribute(c,3));return g};
export const SHAPE={
 // An oil palm fruit: orange at the stem, dark at the tip.
 fruit(r=.034){const g=new T.SphereGeometry(r,9,7);g.scale(1,1.28,1);return paint(g,(k,x,y)=>k.set(0xc8501a).lerp(new T.Color(0x2c0c08),T.MathUtils.smoothstep(y/r,.05,1.1)))},
 nut(r=.022){const g=new T.IcosahedronGeometry(r,1);g.scale(1,1.2,1);g.computeVertexNormals();return paint(g,(k,x,y,z,i)=>k.set(0x4a2d1b).multiplyScalar(.8+.5*hash(i)))},
 kernel(r=.017){const g=new T.IcosahedronGeometry(r,1);g.scale(1,1.25,1);return paint(g,(k,x,y,z,i)=>k.set(0x8a6844).multiplyScalar(.75+.5*hash(i)))},
 shell(r=.024){const g=new T.SphereGeometry(r,6,3,0,Math.PI*1.1,0,Math.PI*.42);g.translate(0,-r*.6,0);return paint(g,(k,x,y,z,i)=>k.set(0x2b1c14).multiplyScalar(.8+.7*hash(i)))},
 // A loose tuft of fibre: thin strips that cross.
 tuft(r=.05,n=26){const pos=[],nor=[],idx=[],a=new T.Vector3(),b=new T.Vector3(),w=new T.Vector3();for(let i=0;i<n;i++){const u=i*GOLD,v=Math.acos(1-2*(i+.5)/n);a.set(Math.sin(v)*Math.cos(u),Math.cos(v)*.7,Math.sin(v)*Math.sin(u));b.set(-a.z,.3+hash(i)*.8,a.x).normalize();w.copy(b).multiplyScalar(r*.034);const o=pos.length/3,s=r*(.7+.6*hash(i));
   const c0=(hash(i+5)-.5)*r*.7,c1=(hash(i+8)-.5)*r*.7;for(const [k,e] of [[-.8,-1],[-.8,1],[.8,-1],[.8,1]]){pos.push(a.x*s*k+w.x*e+c0,a.y*s*k*.7+w.y*e,a.z*s*k+w.z*e+c1);nor.push(a.x*.5,.8,a.z*.5)}idx.push(o,o+1,o+3,o,o+3,o+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return paint(g,(k,x,y,z,i)=>k.set(0xa8703a).multiplyScalar(.6+.65*hash(i>>2)))},
 lump(r=.06){const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const s=.78+.44*hash(Math.round(p.getX(i)*999)+Math.round(p.getY(i)*777)*3+Math.round(p.getZ(i)*555)*7);p.setXYZ(i,p.getX(i)*s*1.2,p.getY(i)*s*.7,p.getZ(i)*s)}g.computeVertexNormals();return paint(g,(k,x,y,z,i)=>k.set(0x8f5426).multiplyScalar(.66+.66*hash(i)))},
 // An empty bunch: a stalk with many short brown spikes where the fruit sat.
 empty(r=.12,n=120){const pos=[],nor=[],idx=[],col=[],c=new T.Color(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
  const core=new T.SphereGeometry(r*.62,10,7);core.scale(1.12,1.4,1.12);const P=core.attributes.position,N=core.attributes.normal;for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));c.set(0x4a3319);col.push(c.r,c.g,c.b)}idx.push(...core.index.array);
  for(let i=0;i<n;i++){const u=i*GOLD,y=1-2*(i+.5)/n,s=Math.sqrt(1-y*y);a.set(s*Math.cos(u),y*1.2,s*Math.sin(u)).normalize();b.set(-a.z,0,a.x).normalize();d.crossVectors(a,b);const o=pos.length/3,w=r*.10,l=r*(.90+.22*hash(i));
   for(let j=0;j<3;j++){const t=j*2.094,X=Math.cos(t)*w,Y=Math.sin(t)*w;pos.push(a.x*r*.5+b.x*X+d.x*Y,a.y*r*.62+b.y*X+d.y*Y,a.z*r*.5+b.z*X+d.z*Y);nor.push(b.x*Math.cos(t)+d.x*Math.sin(t),b.y*Math.cos(t)+d.y*Math.sin(t),b.z*Math.cos(t)+d.z*Math.sin(t));c.set(0x6b4a24).multiplyScalar(.8+.3*hash(i));col.push(c.r,c.g,c.b)}
   pos.push(a.x*l,a.y*l*1.2,a.z*l);nor.push(a.x,a.y,a.z);c.set(0x8c6a36).multiplyScalar(.75+.4*hash(i+3));col.push(c.r,c.g,c.b);idx.push(o,o+1,o+3,o+1,o+2,o+3,o+2,o,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g},
 // Stands in for the modelled bunch when the nature model did not load.
 bunch(r=.13){const parts=[];const g=new T.IcosahedronGeometry(r*.8,2);g.scale(1,1.2,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const s=1+.22*hash(Math.round(p.getX(i)*500)+7*Math.round(p.getY(i)*500)+13*Math.round(p.getZ(i)*500));p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return paint(g,(k,x,y,z,i)=>k.set(hash(i>>1)>.35?0xb8461c:0x2e100b))}
};
// A low mound that fills a bin or a hopper; bump sets how rough its top is.
export function mound(w,d,h,{round=.6,bump=.03,nx=16,nz=12}={}){
 const g=new T.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/w*2,z=p.getZ(i)/d*2;p.setY(i,h*(1-round*Math.min(1,x*x*.55+z*z*.55))+bump*(hash(i)-.5))}
 g.computeVertexNormals();return g
}
/*
 Steam, smoke and dust: soft cards that always face the viewer, all in one draw. An emitter is a place,
 a wind and a life; each puff is worked out from the clock, so nothing has to be remembered.
*/
export function puffs(scene,capacity=160){
 const picture=new T.CanvasTexture(canvas(128,(g,s)=>{for(let i=0;i<26;i++){const a=i*GOLD,r=s*.23*Math.sqrt(i/26),x=s/2+Math.cos(a)*r,y=s/2+Math.sin(a)*r,q=s*(.13+.09*hash(i)),c=g.createRadialGradient(x,y,0,x,y,q);c.addColorStop(0,'rgba(255,255,255,.26)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(0,0,s,s)}}));
 const quad=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();geo.index=quad.index;geo.attributes.position=quad.attributes.position;geo.attributes.uv=quad.attributes.uv;
 const at=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4),look=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);at.setUsage(T.DynamicDrawUsage);look.setUsage(T.DynamicDrawUsage);geo.setAttribute('at',at);geo.setAttribute('look',look);geo.instanceCount=0;
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:picture},light:{value:new T.Color(1,1,1)}},
  vertexShader:'attribute vec4 at;attribute vec4 look;varying vec2 vUv;varying vec4 vLook;void main(){vLook=look;float a=at.x*3.+at.z*5.;float c=cos(a),s=sin(a);vUv=uv;vec4 q=modelViewMatrix*vec4(at.xyz,1.);q.xy+=mat2(c,s,-s,c)*position.xy*at.w;gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform sampler2D map;uniform vec3 light;varying vec2 vUv;varying vec4 vLook;void main(){float a=texture2D(map,vUv).a*vLook.a;if(a<.004)discard;gl_FragColor=vec4(vLook.rgb*light,a);\n#include <colorspace_fragment>\n}'});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=8;mesh.name='puffs';scene.add(mesh);
 const list=[],tint=new T.Color();
 return {mesh,light:mat.uniforms.light.value,
  // n puffs; rise: units a second; from, to: size; wide: how far they spread; on(): how strong now, 0 to 1.
  add(o){const c=new T.Color(o.tint??0xffffff);list.push({n:8,life:3,rise:.5,wind:[.1,0,0],from:.2,to:1,wide:.1,alpha:.4,on:()=>1,...o,rgb:[c.r,c.g,c.b]})},
  step(t,eye){
   let k=0;const A=at.array,L=look.array;
   for(const [j,o] of list.entries()){
    const on=o.on();if(on<.01)continue;const [x,y,z]=typeof o.at==='function'?o.at():o.at;if(eye&&(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2>(o.far??60)**2)continue;
    for(let i=0;i<o.n&&k<capacity;i++){
     const f=mod(t/o.life+i/o.n+hash(j*17+i)*.4/o.n,1),h=hash(i+j*31),g=hash(i*3+j*7),e=f*o.life;
     A[k*4]=x+(h-.5)*o.wide*2*(.3+f)+o.wind[0]*e;A[k*4+1]=y+o.rise*e*(1-.25*f)+(o.wind[1]||0)*e;A[k*4+2]=z+(g-.5)*o.wide*2*(.3+f)+o.wind[2]*e;A[k*4+3]=o.from+(o.to-o.from)*Math.sqrt(f);
     L[k*4]=o.rgb[0];L[k*4+1]=o.rgb[1];L[k*4+2]=o.rgb[2];L[k*4+3]=o.alpha*on*Math.min(1,f*7)*(1-f)**1.3;k++
    }
   }
   geo.instanceCount=k;at.needsUpdate=look.needsUpdate=true;at.clearUpdateRanges();look.clearUpdateRanges();at.addUpdateRange(0,k*4);look.addUpdateRange(0,k*4)
  }}
}
// Fire behind a furnace door: tongues that climb, brightest at the bed of fuel.
export function flame(){
 const u={time:{value:0},heat:{value:1}};
 return {u,material:new T.ShaderMaterial({uniforms:u,toneMapped:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time,heat;varying vec2 vUv;
  float h(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vec2(vUv.x*4.,vUv.y*2.6-time*1.9);float f=n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3)*.15;float v=clamp((f*1.35+.42-vUv.y*(1.15-.35*heat))*heat,0.,1.);
   vec3 c=mix(vec3(.09,.012,.004),vec3(.95,.18,.02),smoothstep(.12,.45,v));c=mix(c,vec3(1.,.62,.12),smoothstep(.42,.72,v));c=mix(c,vec3(1.,.95,.62),smoothstep(.74,1.,v));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})}
}
