import * as T from './three.module.min.js';
import {river} from './river.mjs?v=lab102';
import {texture,grass,gravel,canvas} from './life.mjs?v=lab102';
import {outerGrove} from './pond-grove.mjs?v=lab102';
import {seeds} from './molecules.mjs?v=lab102';
import {shoal} from './river-fish.mjs?v=lab101';
/*
 A piece of river cut open along its length, so the water can be looked into from the side. The
 stream runs from left to right; the mill's outlet joins on the far bank, and only the water after
 it changes. Everything under water shares one rule: the further away it is through the water, the
 more it takes the colour of the water.
*/
export const CUT=2.2,OUTLET=[-5.6,-4.35],BANK=-5.2,DEEP=-2.55;
const STREAM=`
#ifndef DIRTY_AT
#define DIRTY_AT
float dirtyAt(float x,float z,float all){return all*smoothstep(-.9,2.4,x-(${OUTLET[0].toFixed(1)})-.42*(z-(${OUTLET[1].toFixed(2)})));}
#endif
`;
export function riverWorld({scene,nature:N,tier,sharp,hi}){
 const water={uMurkAll:{value:0},uClear:{value:new T.Color(0x3f7f73)},uBrown:{value:new T.Color(0x6b4522)},uClock:{value:0}};
 function sunk(m){const before=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=(s,r)=>{before?.call(m,s,r);Object.assign(s.uniforms,water);
   s.vertexShader='varying vec3 vSunk;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    {vec4 at=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     at=instanceMatrix*at;
    #endif
    vSunk=(modelMatrix*at).xyz;}`);
   s.fragmentShader='varying vec3 vSunk;uniform float uMurkAll,uClock;uniform vec3 uClear,uBrown;\n'+STREAM+'\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
    if(vSunk.y<.0){
     float dirty=dirtyAt(vSunk.x,vSunk.z,uMurkAll),through=max(0.,${CUT.toFixed(2)}-vSunk.z)+.30*max(0.,-vSunk.y),hide=1.-exp(-through*mix(.15,1.05,dirty));
     // Bright lines that the small waves throw on the bed and on the fish.
     vec2 q=vSunk.xz*1.7+vec2(-uClock*.35,uClock*.12);float net=abs(sin(q.x+1.7*sin(q.y*1.3+uClock*.7)))*abs(sin(q.y*1.2+1.5*sin(q.x*.9-uClock*.6)));
     gl_FragColor.rgb*=mix(vec3(.80,.97,.95),vec3(.78,.62,.42),dirty)*(1.+.85*pow(1.-net,7.)*(1.-dirty)*exp(vSunk.y*.45));
     vec3 body=mix(uClear,uBrown,dirty)*(1.+.22*vSunk.y);
     gl_FragColor.rgb=mix(gl_FragColor.rgb,max(body,vec3(.012)),hide);
    }
    #include <tonemapping_fragment>`)};
  m.customProgramCacheKey=()=>key+'|sunk';return m}
 const put=(g,m,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o};
 const hum=(x,z)=>.5*Math.sin(x*.9+1.3*Math.sin(z*.8))+.3*Math.sin(x*2.3+z*1.7)+.2*Math.sin(x*4.1-z*3.1);
 const soft=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 const bed=(x,z)=>{const t=(CUT-z)/(CUT-BANK);return DEEP+.13*hum(x,z)*(1-.6*t)+(2.70+.05*Math.sin(x*1.3))*soft(.50,1.02,t)};
 /* ---- the bed, and the soil under it where the river is cut ---- */
 const W=24,NX=hi?190:120,NZ=hi?54:36,pos=[],uv=[],idx=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=-W+2*W*i/NX,z=CUT+(BANK-CUT)*j/NZ;pos.push(x,bed(x,z),z);uv.push(x/2.2,z/2.2)}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const pebble=N?N.ground('gravel',1.1,1.1,1):texture(gravel(tier.texture,'#8d8168'));pebble.anisotropy=8;
 const mud={uMud:{value:0}},bottom=new T.MeshStandardMaterial({map:pebble,color:0xe6d9bb,roughness:.93});
 // Waste that sinks covers the pebbles with a dark layer.
 bottom.onBeforeCompile=s=>{Object.assign(s.uniforms,mud);s.vertexShader='varying vec2 vBed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBed=position.xz;');s.fragmentShader='varying vec2 vBed;uniform float uMud;\n'+STREAM+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float d=dirtyAt(vBed.x,vBed.y,uMud),patchy=.5+.5*sin(vBed.x*1.9+2.*sin(vBed.y*1.4))*sin(vBed.y*2.3+vBed.x*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.043,.032),d*smoothstep(.02,.5,patchy+d*.55)*.93);}`)};
 bottom.customProgramCacheKey=()=>'river-bed';const floor=put(g,sunk(bottom),0,0,0,false);floor.name='bed';
 const strip=[],suv=[],si=[],F=NX;for(let i=0;i<=F;i++){const x=-W+2*W*i/F;strip.push(x,bed(x,CUT),CUT,x,DEEP-5.5,CUT);suv.push(x/2.4,(bed(x,CUT)-DEEP)/2.4,x/2.4,-5.5/2.4);if(i<F){const a=i*2;si.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(strip,3));sg.setAttribute('uv',new T.Float32BufferAttribute(suv,2));sg.setIndex(si);sg.computeVertexNormals();
 const clay=new T.MeshStandardMaterial({map:N?N.ground('laterite',2.4,2.4,1):texture(gravel(tier.texture,'#7d5b3c')),color:0x8d8674,roughness:1});clay.onBeforeCompile=s=>{s.vertexShader='varying vec3 vClay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvClay=position;');s.fragmentShader='varying vec3 vClay;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {float w=.10*sin(vClay.x*.8)+.05*sin(vClay.x*2.9),l=vClay.y+w;diffuseColor.rgb*=mix(vec3(.62,.60,.58),vec3(1.05,.92,.78),smoothstep(-3.35,-3.05,l));diffuseColor.rgb*=mix(1.,.58,smoothstep(-2.86,-2.62,l));diffuseColor.rgb*=.86+.14*smoothstep(-.02,.02,sin(l*21.));}`)};clay.customProgramCacheKey=()=>'river-clay';put(sg,clay,0,0,0,false).name='soil';
 /* ---- the surface ---- */
 const top=new T.MeshStandardMaterial(),stream=river(top,{middle:CUT+.4,half:CUT+.4-BANK+.12,pace:.42,scale:1.5,clean:0x4b8374,deep:0x2a5d55,foul:0x5a3a1c,mud:0x57442c}),flow=top.onBeforeCompile;
 top.onBeforeCompile=(s,r)=>{flow(s,r);s.fragmentShader=STREAM+'\n'+s.fragmentShader.replaceAll('uMurk','murkHere').replace('uT,murkHere,uRain','uT,uMurk,uRain').replace('float shore=0.','float murkHere=0.;float shore=0.').replace('vec2 p=vPlace.xz/uRun.w;','murkHere=dirtyAt(vPlace.x,vPlace.z,uMurk);vec2 p=vPlace.xz/uRun.w;')};top.customProgramCacheKey=()=>'river-cut';
 const surface=put(new T.PlaneGeometry(2*W,CUT-BANK+.7,150,30).rotateX(-Math.PI/2),top,0,0,(CUT+BANK-.7)/2,false);surface.name='surface';
 // The edge of the water where it is cut: a bright line, and light that falls in.
 const rim=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...water},vertexShader:'varying vec3 vAt;void main(){vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 vAt;uniform float uMurkAll,uClock;\n'+STREAM+`
  void main(){float d=dirtyAt(vAt.x,${CUT.toFixed(1)},uMurkAll),wave=.022*sin(vAt.x*3.1-uClock*2.)+.012*sin(vAt.x*7.3+uClock*1.3),y=vAt.y-wave,line=smoothstep(.030,.0,abs(y+.012)),under=smoothstep(.0,-.02,y);
   float s=vAt.x+vAt.y*.42,ray=smoothstep(.35,1.,.5+.5*sin(s*1.35+.8*sin(s*.47+uClock*.16)))*.6+smoothstep(.55,1.,.5+.5*sin(s*3.3-uClock*.22))*.3;ray*=exp(vAt.y*.62)*under*(1.-.92*d);
   vec3 c=mix(vec3(.86,1.,.97),vec3(.80,.66,.44),d);float a=max(line*.62,ray*.17)+under*.055;gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
  }`});const glass=put(new T.PlaneGeometry(2*W,3.1,1,1).translate(0,-1.45,0),rim,0,0,CUT+.01,false);glass.receiveShadow=false;glass.renderOrder=6;glass.name='cut';
 /* ---- banks ---- */
 const rnd=seeds(420,5,29);let at=0;const next=()=>rnd[at++%420];
 const turf=N?N.ground('turf',9,9,1):texture(grass(tier.texture),{repeat:[4,4]});turf.anisotropy=8;
 const land=[],lu=[],li=[],LX=80,LZ=16,rise=(x,z)=>z>BANK-.35?bed(x,Math.max(BANK,z))+.02:.20+.42*soft(BANK-.3,BANK-2.6,z)*1+.05*hum(x*.6,z*.6);for(let j=0;j<=LZ;j++)for(let i=0;i<=LX;i++){const x=-70+140*i/LX,f=j/LZ,z=BANK+.05-(f*3.2+f*f*f*66);land.push(x,rise(x,z),z);lu.push(x/9,z/9);if(i<LX&&j<LZ){const a=j*(LX+1)+i,b=a+LX+1;li.push(a,a+1,b,b,a+1,b+1)}}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(land,3));lg.setAttribute('uv',new T.Float32BufferAttribute(lu,2));lg.setIndex(li);lg.computeVertexNormals();put(lg,new T.MeshLambertMaterial({map:turf,color:N?N.tint.turf:0xdfe8c4}),0,0,0,false).name='bank';
 const stones=[],weeds=[],reeds=[],cats=[],tufts=[],ferns=[],free=x=>Math.abs(x-OUTLET[0])>1.15;
 for(let i=0;i<54;i++){const [a,b,c]=next(),x=-W+4+a*(2*W-8),z=CUT-.25-b*5.4;stones.push([x,bed(x,z)+.02,z,.13+.30*c*c,.10+.18*c,.13+.26*c])}
 for(let i=0;i<30;i++){const [a,b]=next(),x=-W+2+a*(2*W-4);if(free(x))stones.push([x,.03,BANK+.30-b*.5,.16+.2*b])}
 for(let i=0;i<46;i++){const [a,b,c]=next(),x=-W+4+a*(2*W-8),z=CUT-.5-b*4.4;weeds.push([x,bed(x,z),z,.75+.75*c])}
 for(let i=0;i<120;i++){const [a,b,c,d]=next(),x=-20+a*40;if(free(x))(d<.3?cats:reeds).push([x,.10-.15*b,BANK+.42-.75*b,.85+.55*c])}
 for(let i=0;i<150;i++){const [a,b,c,d]=next(),x=-24+a*48,z=BANK-.55-b*b*9;(d<.16?ferns:tufts).push([x,rise(x,z),z,.8+.7*c])}
 let weed=null;
 if(N){for(const m of N.stones(scene,stones,true)){m.material=sunk(m.material.clone());}
  const list=weeds,o=new T.Object3D(),leaf=N.foliage({strength:.16,base:0,tone:.9}).clone();leaf.onBeforeCompile=N.foliage({strength:.16,base:0,tone:.9}).onBeforeCompile;leaf.customProgramCacheKey=()=>'river-weed';
  weed=new T.InstancedMesh(N.clump('grass',.62,.78,3),sunk(leaf),list.length);list.forEach(([x,y,z,s],i)=>{o.position.set(x,y-.03,z);o.rotation.set(0,i*2.4,0);o.scale.set(s*.8,s,s*.8);o.updateMatrix();weed.setMatrixAt(i,o.matrix)});weed.name='weed';scene.add(weed);
  N.sow(scene,'reed',.52,1.06,reeds,3);N.sow(scene,'cat',.52,1.12,cats,3);N.sow(scene,'grass',.62,.40,tufts,2);N.sow(scene,'fern',.7,.62,ferns,2);
  const wall=N.view(88,-.6,0xb3c5bd);scene.add(wall)}
 const palms=[];for(let i=0;i<15;i++){const [a,b]=next();palms.push([-31+i*4.5+a*1.6,-10.2-b*2.0-(i%2)*1.6])}for(let r=0;r<4;r++)for(let i=0;i<17;i++){const [a,b]=next();palms.push([-44+i*5.4+(r%2)*2.6+a,-17-r*4.4-b])}
 const o=new T.Object3D(),grove=outerGrove(scene,palms.map(([x,z],i)=>{const k=1.05+.35*((i*7)%5)/5;o.position.set(x,.5,z);o.rotation.set(0,i*2.4,0);o.scale.setScalar(k);o.updateMatrix();return o.matrix.clone()}),N);
 let egret=null;if(N){const solid=N.solid;egret=new T.Group();for(const [n,x,y] of [['egret',0,0],['egretneck',.062,.245]]){const m=new T.Mesh(N.shape(n),solid);m.position.set(x,y,0);m.rotation.y=-Math.PI/2;m.castShadow=true;egret.add(m)}egret.position.set(4.1,-.03,BANK+.72);egret.rotation.y=.6;egret.scale.setScalar(1.75);egret.name='egret';scene.add(egret)}
 /* ---- the outlet ---- */
 const cement=new T.MeshStandardMaterial({color:0xa9a08c,roughness:.9,map:texture(canvas(256,(g,s)=>{g.fillStyle='#d6d0c2';g.fillRect(0,0,s,s);for(let i=0;i<1500;i++){const v=150+Math.random()*90|0;g.fillStyle=`rgba(${v},${v-6},${v-18},.28)`;g.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3)}for(let i=0;i<16;i++){const x=Math.random()*s,l=s*(.25+Math.random()*.7),q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(60,50,34,.30)');q.addColorStop(1,'rgba(60,50,34,0)');g.fillStyle=q;g.fillRect(x,0,3+Math.random()*9,l)}}))}),dark=new T.MeshStandardMaterial({color:0x14110d,roughness:1});
 const [ox,oz]=OUTLET;put(new T.BoxGeometry(2.0,1.35,.26),cement,ox,.42,BANK-.22);put(new T.BoxGeometry(2.2,.10,.42),cement,ox,1.13,BANK-.22);for(const s of [-1,1]){const w=put(new T.BoxGeometry(.18,1.0,1.0),cement,ox+s*1.0,.28,BANK+.26);w.rotation.y=s*.32}
 const pipe=put(new T.LatheGeometry([[.27,-.6],[.27,.42],[.34,.42],[.34,.28],[.36,.28],[.36,.12],[.33,.12],[.33,-.6]].map(p=>new T.Vector2(...p)),40).rotateX(Math.PI/2),cement,ox,.56,BANK+.02);pipe.name='outlet';put(new T.CircleGeometry(.27,32),dark,ox,.56,BANK-.05,false);
 const PX=.42,pts=[];for(let i=0;i<=18;i++){const t=i/18;pts.push(new T.Vector3(0,.40-.62*t*t*1.06,PX+t*.62))}
 const pour=new T.MeshStandardMaterial({color:0x5a3a1c,roughness:.16,metalness:0,transparent:true,opacity:.92}),jet=new T.BufferGeometry(),jp=[],ju=[],ji=[];pts.forEach((p,i)=>{for(let k=0;k<=10;k++){const a=(k/10-.5)*Math.PI*.98,w=.225*(1-.25*i/18);jp.push(p.x+Math.sin(a)*w,p.y+(Math.cos(a)*.10+.012*Math.sin(k*2.7+i))*(1-.3*i/18),p.z+Math.cos(a)*.05);ju.push(k/10,i/18)}if(i<18)for(let k=0;k<10;k++){const a=i*11+k;ji.push(a,a+11,a+1,a+1,a+11,a+12)}});jet.setAttribute('position',new T.Float32BufferAttribute(jp,3));jet.setAttribute('uv',new T.Float32BufferAttribute(ju,2));jet.setIndex(ji);jet.computeVertexNormals();
 pour.side=T.DoubleSide;pour.onBeforeCompile=s=>{s.uniforms.uClock=water.uClock;s.vertexShader='varying vec2 vJet;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJet=uv;');s.fragmentShader='varying vec2 vJet;uniform float uClock;\n'+s.fragmentShader.replace('#include <map_fragment>',`float a_=sin(vJet.x*31.+2.*sin(vJet.y*5.-uClock*9.))*.5+.5,b_=sin(vJet.y*24.-uClock*16.+vJet.x*9.)*.5+.5;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.6+.16,pow(a_*b_,2.2)*.8);diffuseColor.a*=.80+.2*a_;`)};pour.customProgramCacheKey=()=>'river-jet';
 const fall=put(jet,pour,ox,.16,BANK+.02,false);fall.name='jet';
 const ringMap=texture(canvas(128,(g,s)=>{const q=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.35,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,s,s);g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.beginPath();g.arc(Math.random()*s,Math.random()*s,1+Math.random()*4,0,7);g.fillStyle='rgba(0,0,0,.45)';g.fill()}}));
 const foam=new T.MeshLambertMaterial({map:ringMap,transparent:true,depthWrite:false}),splash=[0,1,2].map(i=>{const m=put(new T.PlaneGeometry(1.3,1.0).rotateX(-Math.PI/2),foam.clone(),ox+.1,.035+.004*i,BANK+1.12,false);m.renderOrder=3;return m});
 /* ---- what is in the water: oxygen, waste and the bacteria that eat it ---- */
 const kinds=[];function drift(name,geo,mat,n,[lo,hi_],spin,ride=1){const m=new T.InstancedMesh(geo,sunk(mat),n);m.name=name;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);const s=seeds(n,7,name.length*37+n);kinds.push({m,s,n,lo,hi:hi_,spin,ride,k:0,want:0})}
 const two=(()=>{const a=new T.SphereGeometry(.034,14,10),n=a.attributes.position.count,p=[],q=[],i=[];for(const s of [-1,1]){const o=p.length/3;for(let k=0;k<n;k++){p.push(a.attributes.position.getX(k)+s*.027,a.attributes.position.getY(k),a.attributes.position.getZ(k));q.push(a.attributes.normal.getX(k),a.attributes.normal.getY(k),a.attributes.normal.getZ(k))}for(const k of a.index.array)i.push(k+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(i);return g})();
 const crumb=new T.IcosahedronGeometry(.045,2);{const p=crumb.attributes.position;for(let i=0;i<p.count;i++){const k=1+.28*hum(p.getX(i)*60,p.getY(i)*60+p.getZ(i)*40);p.setXYZ(i,p.getX(i)*k*1.25,p.getY(i)*k*.8,p.getZ(i)*k)}crumb.computeVertexNormals()}
 drift('oxygen',two,new T.MeshStandardMaterial({color:0xff5a49,emissive:0x8c1d12,roughness:.3}),84,[-9,9],1.2);
 drift('waste',crumb,new T.MeshStandardMaterial({color:0x9a6430,emissive:0x2c1706,roughness:.8}),110,[OUTLET[0]+1,9],.6);
 drift('bacteria',new T.CapsuleGeometry(.021,.062,5,12),new T.MeshStandardMaterial({color:0xb9dc62,emissive:0x36480c,roughness:.45}),96,[OUTLET[0]+1.6,9],2.2);
 const fish=shoal(scene,{sharp,sunk,seeds}),now={murk:0,level:0,oxygen:1,share:1,jet:0},want={...now},pure=new T.Color(0xbfd8cf),raw=new T.Color(0x4a2a12),tint=new T.Color(),q=new T.Object3D();
 // Pictures that cast a shadow once: the fish move under water, where a shadow would hardly be seen.
 return {water,fish,kinds,egret,surface,grove,sunk,
  // state: river-days.river(); outlet: COD of what leaves the mill (0: nothing). hard: after a jump.
  set(state,outlet,hard){Object.assign(want,{murk:state.murk,oxygen:state.oxygen/7.5,share:state.share,jet:outlet?Math.min(1,Math.log10(outlet/250)/2.3):0});if(hard)Object.assign(now,want);fish.set(state.fish,Math.min(1,state.oxygen/5.2),hard)},
  step(dt,time,still){
   const k=1-Math.exp(-dt*3);for(const n in now)now[n]+=(want[n]-now[n])*k;water.uClock.value=time;water.uMurkAll.value=now.murk;stream.murk=now.murk;mud.uMud.value=now.murk;
   tint.copy(pure).lerp(raw,Math.pow(now.jet,.6));pour.color.copy(tint);pour.opacity=.62+.32*now.jet;splash.forEach((m,i)=>{const f=still?.5:(time*.8+i/3)%1;m.scale.setScalar(.45+1.0*f);m.position.x=ox+.1+.55*f;m.position.z=BANK+1.12+.3*f;m.material.opacity=(1-f)*Math.min(1,f*5)*.85;m.material.color.copy(tint).lerp(q.white??=new T.Color(1,1,1),.55)});
   for(const d of kinds){const share=d.m.name==='oxygen'?now.oxygen:Math.min(1,now.murk*(d.m.name==='waste'?1.02:.96)),n=Math.round(d.n*Math.max(0,share-.02)),len=d.hi-d.lo;
    d.s.forEach(([a,b,c,e,f,g_,h],i)=>{const x=d.lo+((a*len+time*(.20+.16*b))%len),on=i<n||d.m.name==='oxygen'&&x<OUTLET[0]+.9?1:0,s=d.size??=new Float32Array(d.n);s[i]+=(on-s[i])*(still?1:Math.min(1,dt*2.2));if(s[i]<.01){q.scale.setScalar(0)}else{const z=CUT-.12-c*c*2.7,edge=Math.min(1,(x-d.lo)*1.6,(d.hi-x)*1.6);q.position.set(x,-.22-(1.95*e)+.05*Math.sin(time*(.7+f)+i),z);q.rotation.set(time*d.spin*(f-.5)+i,time*d.spin*(g_-.5),i);q.scale.setScalar(s[i]*Math.max(.001,edge)*(.8+.5*h))}q.updateMatrix();d.m.setMatrixAt(i,q.matrix)});d.m.instanceMatrix.needsUpdate=true}
   fish.step(dt,time);if(egret){const here=now.share>.35;egret.visible=here;egret.children[1].rotation.z=(time*.4)%4<.5?-.8*Math.sin((time*.4)%4/.5*Math.PI):.08*Math.sin(time*2)}
  }}
}
