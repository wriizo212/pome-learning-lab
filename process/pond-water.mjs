import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=shift26';

// Blend a second, counter-moving normal field with local paddle wakes and storm rings.
// All ripples share a simulation clock. No per-frame texture painting.
export function pondWater({scene,ponds,trapTop,riverMat,hi,mat,box,add,pipe,steel,yellow,dark,stat,extraInfo}){
 const clock={value:0},rain={value:0};
 function current(m,stage){
  m.transparent=true;m.depthWrite=false;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{pondT:clock,rainStrength:rain,reach:{value:stage}});
   s.vertexShader='varying vec2 site;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nsite=(modelMatrix*vec4(transformed,1.)).xz;');
   s.fragmentShader=`varying vec2 site;
    uniform float pondT,rainStrength,reach;
    float wake(vec2 p){float d=length(p*vec2(.78,1.25));return exp(-2.75*d)*(.73+.27*cos(d*34.-pondT*12.));}
   `+s.fragmentShader.replace('#include <map_fragment>',`
    float t=pondT;
    vec2 p=site;
    vec2 drift=.012*vec2(sin(p.y*5.+t*.65)+sin(p.x*2.5-t*.4),cos(p.x*5.-t*.5));
    vec2 flowUV=vNormalMapUv*1.63+vec2(-t*.052,t*.067)+drift;
    vec2 flow=(texture2D(normalMap,flowUV).rg-.5)*3.8;
    float grain=fract(52.982*fract(dot(floor(280.*(p+drift)),vec2(.06711,.00584))));
    float turbulence=0.;
    float jet=0.;
    if(reach<4.){
      float inlet=reach==1.?-5.88:reach==2.?-.29:5.22;
      vec2 offset=p-vec2(inlet,.8);
      jet=wake(offset+flow*.084);
      // Keep discharge wakes asymmetric, including trailing foam.
      jet+=.22*exp(-length(offset*vec2(2.,6.)))*smoothstep(-.22,.20,offset.x);
    }
    if(reach==3.){
      turbulence=wake(p-vec2(5.6,-.52)+flow*.18)+wake(p-vec2(7.2,1.38)+flow*.18);
    }else if(reach==4.){turbulence=wake(p-vec2(9.86,1.6)+flow*.25);}
    #ifdef USE_MAP
      vec2 uvP=vMapUv+drift*(reach==1.?.21:1.)+flow*.04;
      diffuseColor*=texture2D(map,uvP);
      diffuseColor.rgb*=.85+.19*smoothstep(-.25,.25,flow.x);
    #endif
    if(reach==4.){
      float downstream=1.6-p.y;
      float centre=9.77+clamp(downstream*.24,0.,1.7)+.21*sin(downstream*2.1-t*.6);
      float edge=abs(p.x-centre+flow.x*.48);
      float plume=(1.-smoothstep(.08,.52+max(0.,downstream)*.12,edge))*smoothstep(-.38,.16,downstream);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.112,.034),plume*smoothstep(.64,1.,rainStrength));
    }
    if(reach==0.){
      jet=wake(p-vec2(-9.68,-.2)+flow*.045);
      float film=.5+.5*sin(40.*p.y+12.*p.x+flow.x*6.-t*.7);
      diffuseColor.rgb+=film*vec3(.049,.023,.009);
    }
    if(reach==4.){
      float edgeWet=smoothstep(1.28,1.82,abs(p.x-11.4)+flow.x*.18);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.103,.051),edgeWet*.58);
      float crest=smoothstep(.16,.4,flow.x+flow.y+.08*sin(p.y*19.+t*4.));
      diffuseColor.rgb+=crest*vec3(.069,.12,.14);
    }
    turbulence+=jet;
    float foam=smoothstep(.15,.52,turbulence*(.34+grain+flow.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.89,.78),foam);
    vec2 cell=p*3.6;
    float ring=0.;
    if(rainStrength>.001){
     vec2 seed=fract(floor(cell)*vec2(.1031,.11369));
     seed+=dot(seed,seed.yx+19.19);
     float phase=fract(t*1.7+fract(seed.x*seed.y));
     float d=length(fract(cell)-.5);
     ring=(1.-smoothstep(.0,.05,abs(d-.45*phase)))*(1.-phase)*rainStrength;
     diffuseColor.rgb+=ring*.09;
    }
    diffuseColor.rgb+=vec3(.28,.42,.46)*smoothstep(.21,.51,flow.x+flow.y+drift.y)*.31;
   `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    normal=normalize(normal+mat3(viewMatrix)*vec3(flow.x,0.,flow.y)*(.24+foam+rainStrength*.27)
      +mat3(viewMatrix)*vec3(fract(cell).x-.5,0.,fract(cell).y-.5)*ring);
    float facing=clamp(1.-dot(normalize(vViewPosition),normal),.0,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.6,.66),facing*facing*facing*.49);`);
  };
  m.customProgramCacheKey=()=>'pond-current-2';
 }
 for(const [i,p] of ponds.entries()){current(p.surf.material,i+1);p.surf.renderOrder=1}
 current(riverMat,4);current(trapTop.material,0);
 const offwhite=mat(0xe1e6d7,.42,.1),marine=mat(0x147071,.42,.32),float=mat(0x204753,.36,.14);
 const aerators=[[5.6,-.9],[7.2,1]].map(([x,z])=>{
  const g=new T.Group(),rot=new T.Group();scene.add(g);g.position.set(x,.58,z);g.add(rot);rot.position.y=.092;
  for(const s of [-1,1]){
   box(s*.42,-.072,0,.165,.145,.83,float,g);
   for(const dz of [-.41,.41])add(new T.SphereGeometry(.081,10,7),float,s*.42,.002,dz,g);
   for(const dz of [-.25,.25])box(s*.42,.073,dz,.176,.025,.055,yellow,g);
   box(0,.094,s*.24,1.02,.04,.044,steel,g);
   box(s*.42,.08,0,.09,.11,.13,steel,g);
   pipe([s*.09,0,0],[s*.394,0,0],.032,dark,rot);
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4,y=Math.sin(a),z=Math.cos(a);
    pipe([s*.25,0,0],[s*.25,y*.185,z*.185],.011,steel,rot);
    box(s*.25,y*.186-.04,z*.186,.216,.08,.019,marine,rot).rotation.x=Math.PI*.5-a+.18;
    box(s*.25,y*.222-.009,z*.222,.224,.018,.022,offwhite,rot).rotation.x=Math.PI*.5-a;
   }
  }
  box(0,.056,0,.17,.22,.34,yellow,g);box(0,.28,0,.19,.04,.36,offwhite,g);
  for(let j=-3;j<=3;j++)box(0,.32,j*.037,.15,.012,.012,dark,g);
  mergeStatic(rot);mergeStatic(g);
  g.traverse(o=>{if(o.isMesh)o.userData.info='ponds:aerator'});
  return {g,rot}
 });
 // Readable reference marks along the banks, flanged transfers and moving discharge.
 for(const p of ponds){
  const x=p.cx-p.w*.28,z=1.88;
  box(x,.22,z,.087,.82,.055,offwhite);
  for(let k=0;k<16;k++)box(x-(k%2?.019:0),.26+k*.046,z+.03,k%2?.045:.086,.018,.007,k>=10?yellow:dark);
  box(x,1.04,z,.108,.03,.076,yellow);
  extraInfo.push(['ponds:gauge',[x,.75,z],[.16,.75,.12]])
 }
 const transfers=[[-6.2,.8],[-.61,.8],[4.89,.8]];
 for(const [x,z] of transfers){
  pipe([x-.36,.82,z],[x,.82,z],.089,steel);
  for(const u of [x-.29,x-.1])pipe([u,.82,z],[u+.04,.82,z],.115,marine);
  pipe([x,.82,z],[x+.05,.76,z],.086,steel);
  extraInfo.push(['ponds:transfer',[x-.38,.79,z],[1.15,.45,.5]])
 }
 // Three continuous falling streams. Reuse one curved profile and a single draw.
 const streamGeo=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,0,0),new T.Vector3(.145,.014,0),new T.Vector3(.29,-.209,0)),12,.046,8,false);
 const jetsMat=mat(0xdbede2,.14,.03,{transparent:true,opacity:.67,vertexColors:false,depthWrite:false});
 const sheets=new T.InstancedMesh(streamGeo,jetsMat,3);
 const jetTransform=new T.Object3D();
 for(const [j,c] of [0x966137,0x8b783e,0x60957a].entries())sheets.setColorAt(j,new T.Color(c));
 sheets.frustumCulled=false;scene.add(sheets);
 const ribbon=mat(0x83c8bc,.18,.18,{transparent:true,opacity:.78,side:T.DoubleSide});
 for(let i=0;i<4;i++){
  const x=9.11+i*.22,h=.64-i*.17;
  box(x,h-(i===3?.1:.17),1.6,.04,i===3?.1:.17,i?.38:.075,ribbon)
 }
 extraInfo.push(['ponds:weir',[9.34,.47,1.6],[.93,.82,.58]]);
 const count=hi?252:126,drop=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xd9f9ee,roughness:.16}),count);
 const tmp=new T.Object3D();drop.frustumCulled=false;scene.add(drop);
 const jets=Array.from({length:count},(_,i)=>[i*.618034%1,i*.32471%1,i*.76312%1]);
 let beat=0,trimUntil=0;
 function step(t,storm,sound){
  clock.value=t;rain.value=storm;
  for(let j=0;j<3;j++){
   const [x,z]=transfers[j];
   jetTransform.position.set(x+.05,.762,z);
   jetTransform.scale.set(j===0&&t<trimUntil?.5:1,1-.52*storm,1+.081*Math.sin(t*11+j));
   jetTransform.updateMatrix();sheets.setMatrixAt(j,jetTransform.matrix)
  }
  sheets.instanceMatrix.needsUpdate=true;
  aerators.forEach(({g,rot},i)=>{rot.rotation.x=-t*(4.3+i*.22);g.position.y=ponds[2].surf.position.y+.01+.009*Math.sin(t*3+i);g.rotation.z=.018*Math.sin(t*2+i)});
  if(t>beat){const a=aerators[Math.floor(t*3)%2].g.position;sound.at('paddle',a.x,a.z,3.2);beat=t+.32}
  for(let i=0;i<count;i++){
   const [a,b,c]=jets[i],f=(t*(1.45+b*.7)+a)%1;
   if(i%3){
    const p=aerators[i%2].g.position;
    tmp.position.set(p.x+(i%4<2?1:-1)*(.14+.22*b)+(b-.5)*.18*f,p.y+.04+(1.03+c*.76)*f*(1-f),p.z+.14+(.29+.42*c)*f);
    tmp.rotation.x=Math.atan2(.29+.42*c,(1.03+c*.76)*(1-2*f));
   }else if(i%6===0){
    const [x,z]=transfers[i/6%3];
    tmp.position.set(x+.06+f*(x< -5&&t<trimUntil?.145:.29),.76-.21*f*f+storm*.115*f,z+(b-.5)*.14);tmp.rotation.x=0
   }else{
    const j=Math.floor(a*4);
    tmp.position.set(9.1+j*.22+f*.19,.651-j*.17-.17*f*f,1.6+(b-.5)*(j?.37:.055));tmp.rotation.x=0
   }
   const s=.006+.011*c;tmp.scale.set(s,s*(1.2+b),s);tmp.updateMatrix();drop.setMatrixAt(i,tmp.matrix)
  }
  drop.instanceMatrix.needsUpdate=true
 }
 return {step,aerators,trim(){trimUntil=clock.value+14}}
}
