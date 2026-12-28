import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=lab102';
import {basins} from './pond-route.mjs?v=lab56';

// Water for each stage: a route-bound current, local rings, a wet shoreline and foam.
// All surfaces share a simulation clock. No per-frame texture painting.
// The currents come first, so the ponds can be shown while the rest is still being built.
export function pondCurrents({ponds,riverMat}){
 const clock={value:0},rain={value:0};
 // Every surface reads the same route table: water spreads from the inlet that really
 // feeds this basin and gathers at the outlet that really drains it.
 function current(m,stage){
  const b=basins[stage],river=!b;
  m.transparent=true;m.depthWrite=false;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{pondT:clock,rainStrength:rain,
    ports:{value:b?new T.Vector4(...b.in,...b.out):new T.Vector4(9.9,1.6,11.4,-60)},
    bank:{value:b?new T.Vector4(b.cx,b.cz,b.w/2-b.r,b.d/2-b.r):new T.Vector4(11.4,0,1.8,99)},
    corner:{value:b?b.r:0},pace:{value:b?b.pace:.95}});
   s.vertexShader='varying vec2 site;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nsite=(modelMatrix*vec4(transformed,1.)).xz;');
   s.fragmentShader='#define REACH '+stage+'\n'+`varying vec2 site;
    uniform float pondT,rainStrength,corner,pace;
    uniform vec4 ports,bank;
    float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    // Value noise with its slope, so waves need no texture and never show a repeat.
    vec3 ns(vec2 p){
     vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
     float a=hs(i),b=hs(i+vec2(1,0)),c=hs(i+vec2(0,1)),k=a-b-c+hs(i+1.);
     return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,du*(vec2(b-a,c-a)+k*u.yx));
    }
    vec2 chop(vec2 p,float t,float px){
     const mat2 m=mat2(.8,-.6,.6,.8);
     vec2 g=ns(p*2.3+vec2(t*.31,-t*.22)).yz*.9;
     p=m*p;g+=ns(p*5.7+vec2(-t*.62,t*.41)).yz*m*1.05*(1.-smoothstep(.12,.42,px*5.7));
     p=m*p;g+=ns(p*13.1+vec2(t*.9,t*.77)).yz*m*m*.95*(1.-smoothstep(.12,.42,px*13.1));
     return g;
    }
    // Rings that really start where something hits the water.
    vec2 ringsFrom(vec2 p,vec2 at,float reach,float f){
     vec2 d=p-at;float l=length(d)+1e-4;
     return d/l*cos(l*f-pondT*9.)*exp(-l*reach);
    }
   `+s.fragmentShader.replace('#include <map_fragment>',`
    float t=pondT;
    vec2 p=site;
    float px=length(fwidth(p));
    #if REACH==4
     vec2 vel=vec2(.09*sin(p.y*1.3),-1.);
     // The water has cut its own edge: bays, points and small bites.
     float side=sign(p.x-bank.x)*3.1;
     float sd=abs(p.x-bank.x)-bank.z+.05+.42*ns(vec2(side,p.y*.55)).x+.16*ns(vec2(side+5.,p.y*1.9)).x+.05*ns(p*7.).x;
    #else
     vec2 a=p-ports.xy,b=p-ports.zw;
     vec2 vel=a/(dot(a,a)+.06)-b/(dot(b,b)+.06);
     vel/=max(1.,length(vel)*1.1);
     vec2 q=abs(p-bank.xy)-bank.zw;
     // The bank slopes, so the waterline lies inside the crest.
     float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-corner+(REACH==0?0.:.165);
    #endif
    // Two overlapping phases carry the pattern along the current without stretching it.
    float ph=fract(t*.16),ph2=fract(ph+.5),mixer=abs(1.-2.*ph);
    vec2 run=vel*pace*1.7;
    vec2 pa=p-run*(ph-.5),pb=p-run*(ph2-.5)+7.31;
    vec2 slope=mix(chop(pa,t,px),chop(pb,t,px),mixer);
    vec3 na=ns(pa*9.),nb=ns(pb*9.);
    float speck=mix(ns(pa*31.).x,ns(pb*31.).x,mixer);
    float patchy=mix(na.x,nb.x,mixer);
    float wobble=.05*(patchy-.5);
    float shallow=smoothstep(-.62,-.02,sd+wobble*2.);
    float lap=.012*sin(t*1.3+p.x*2.1+p.y*1.7);
    float line=1.-smoothstep(.0,.055+.05*patchy,abs(sd+.045+lap+wobble));
    float turbulence=0.,glare=.5;
    vec2 local=vec2(0.);
    #if REACH==4
     float jet=0.;
     vec2 w=p-vec2(9.95,1.6);
     turbulence=1.25*exp(-2.1*length(w*vec2(.9,1.1)))+.55*exp(-abs(w.x-.25+.18*w.y)*3.6)*smoothstep(.25,-.2,w.y)*exp(w.y*.62);
     local=ringsFrom(p,vec2(9.95,1.6),2.4,24.)*.9;
     float roughen=.62;
    #else
     float jet=1.15*exp(-3.1*length(a*vec2(.85,1.15)))+.3*exp(-abs(a.y+slope.x*.03)*7.)*smoothstep(-.1,.25,a.x)*exp(-a.x*1.5);
     local=ringsFrom(p,ports.xy,1.9,27.)*(REACH==0?.25:.8);
    #endif
    #if REACH==0
     float roughen=.12;
    #elif REACH==1
     float roughen=.17;
    #elif REACH==2
     float roughen=.3;
    #elif REACH==3
     float roughen=.56;
     for(int i=0;i<2;i++){
      vec2 c=i==0?vec2(5.6,-.72):vec2(7.2,1.18);
      vec2 e=p-c;
      turbulence+=1.2*exp(-2.5*length(e*vec2(1.15,1.)))+.5*exp(-abs(e.x)*3.4)*smoothstep(-.1,.3,e.y)*exp(-e.y*1.4);
      local+=ringsFrom(p,c,1.25,22.)*.8;
     }
    #endif
    #ifdef USE_MAP
      vec2 k=(vMapUv-floor(vMapUv));
      #if REACH==4
       vec4 skin=texture2D(map,vMapUv);
      #else
       vec2 size=2.*(bank.zw+corner);
       vec2 toUV=vec2(1.3,1.1)/size;
       vec4 skin=mix(texture2D(map,vMapUv+(pa-p)*toUV+slope*.0016),texture2D(map,vMapUv+(pb-p-7.31)*toUV+slope*.0016+.37),mixer);
      #endif
      diffuseColor*=skin;
      float film=smoothstep(.12,.42,dot(skin.rgb,vec3(.4,.45,.15)));
    #else
      float film=0.;
    #endif
    #if REACH==0
     float sheen=.5+.5*sin(26.*p.y+9.*p.x+slope.x*2.6-t*.5);
     diffuseColor.rgb+=sheen*vec3(.058,.027,.010);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.19,.055),smoothstep(.52,.74,patchy)*.5);
     vec3 mud=vec3(.11,.066,.03),froth=vec3(.62,.44,.24);float edging=.75;
    #elif REACH==1
     vec3 mud=vec3(.083,.052,.026),froth=vec3(.52,.40,.25);float edging=.95;
    #elif REACH==2
     vec3 mud=vec3(.17,.15,.06),froth=vec3(.66,.68,.45);float edging=.55;
    #elif REACH==3
     vec3 mud=vec3(.15,.2,.1),froth=vec3(.83,.9,.8);float edging=.75;
    #else
     vec3 mud=vec3(.17,.15,.085),froth=vec3(.82,.9,.88);float edging=.4;
     float downstream=1.6-p.y;
     float centre=9.77+clamp(downstream*.24,0.,1.7)+.21*sin(downstream*2.1-t*.6);
     float plume=(1.-smoothstep(.08,.52+max(0.,downstream)*.12,abs(p.x-centre+slope.x*.05)))*smoothstep(-.38,.16,downstream);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.112,.034),plume*smoothstep(.64,1.,rainStrength));
     // Faster water in the middle carries long, pale streaks downstream.
     float streak=ns(vec2(p.x*9.+.3*sin(p.y),p.y*.7+t*.62)).x;
     diffuseColor.rgb*=.8+.42*streak*(1.-shallow*.7);
    #endif
    diffuseColor.rgb=mix(diffuseColor.rgb,mud,shallow*.78);
    // Scum is pushed along the current and collects on the bank near the outlet.
    float gather=.45+.55*smoothstep(ports.x,ports.z,p.x);
    float shoreFoam=line*edging*gather*smoothstep(.34,.62,speck*.55+patchy*.55);
    turbulence+=jet;
    float cells=.55*speck+.45*patchy;
    float foam=smoothstep(.5,.78,turbulence*.5+cells*.72-.07)*min(1.,turbulence*2.2);
    foam=max(foam,shoreFoam*.86);
    diffuseColor.rgb=mix(diffuseColor.rgb,froth*(.6+.5*speck),foam*.88);
    #if REACH==4
     // Above the waterline lies wet mud with grit in it.
     float dry=smoothstep(-.05,.03,sd);
     vec3 beach=mix(vec3(.105,.066,.036),vec3(.21,.135,.078),smoothstep(.02,.34,sd))*(.72+.5*ns(p*23.).x);
     diffuseColor.rgb=mix(diffuseColor.rgb,beach,dry);diffuseColor.a=mix(diffuseColor.a,1.,dry);foam*=1.-dry;
    #else
     const float dry=0.;
    #endif
    // Foam close up is made of bubbles: bright rims, thin middles.
    if(foam>.04&&px<.03){vec2 bp=(mixer<.5?pa:pb)*17.,bi=floor(bp),bf=fract(bp);float near=9.,next=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),c=o+.5+.42*sin(6.283*vec2(hs(bi+o),hs(bi+o+9.7)))-bf;float r=dot(c,c);if(r<near){next=near;near=r;}else next=min(next,r);}
     float rim=1.-smoothstep(.02,.20,sqrt(next)-sqrt(near));diffuseColor.rgb*=mix(1.,.80+.42*rim,foam*(1.-smoothstep(.015,.03,px)));}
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
    vec2 tilt=slope*(roughen*(1.-.55*film*(REACH==1?1.:.5))+turbulence*.35+rainStrength*.3)*.17+local*.13;
    tilt*=(1.-.75*foam)*(1.-dry);
   `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor+(REACH==1?.38:.12)*film,.86,max(max(foam,shallow*.35),dry*.62));
   `).replace('#include <normal_fragment_maps>',`
    vec3 up=normalize(vec3(-tilt.x,1.,-tilt.y)+vec3(fract(cell).x-.5,0.,fract(cell).y-.5)*ring);
    normal=normalize(mat3(viewMatrix)*up);
    float facing=clamp(1.-dot(normalize(vViewPosition),normal),.0,1.);
    float skyward=facing*facing*facing;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.57,.64),skyward*(REACH==1?.26:.5)*(1.-foam)*(1.-dry)*(1.-.5*shallow));`);
  };
  m.customProgramCacheKey=()=>'pond-current-4-'+stage;
 }
 for(const [i,p] of ponds.entries()){current(p.surf.material,i+1);p.surf.renderOrder=1}
 current(riverMat,4);
 return {clock,rain,current}
}
export function pondWater({scene,kit,ponds,trapTop,flow:{clock,rain,current},hi,mat,box,add,pipe,steel,yellow,dark,stat,extraInfo}){
 current(trapTop.material,0);
 const offwhite=mat(0xe1e6d7,.42,.1),marine=mat(0x147071,.42,.32),float=mat(0x204753,.36,.14);
 const aerators=[[5.6,-.9],[7.2,1]].map(([x,z])=>{
  const g=new T.Group(),rot=new T.Group();scene.add(g);g.position.set(x,.58,z);g.add(rot);rot.position.y=.092;if(kit){kit.part('aer-D',g).userData.info=kit.part('wheel-D',rot).userData.info='ponds:aerator';return {g,rot}}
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
  if(!kit){box(x,.22,z,.087,.82,.055,offwhite);
  for(let k=0;k<16;k++)box(x-(k%2?.019:0),.26+k*.046,z+.03,k%2?.045:.086,.018,.007,k>=10?yellow:dark);
  box(x,1.04,z,.108,.03,.076,yellow)}
  extraInfo.push(['ponds:gauge',[x,.75,z],[.16,.75,.12]])
 }
 const transfers=[[-6.2,.8],[-.61,.8],[4.89,.8]];
 for(const [x,z] of transfers){
  if(!kit){pipe([x-.36,.82,z],[x,.82,z],.089,steel);
  for(const u of [x-.29,x-.1])pipe([u,.82,z],[u+.04,.82,z],.115,marine);
  pipe([x,.82,z],[x+.05,.76,z],.086,steel)}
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
 let beat=0,trimUntil=0,now=0;
 function step(t,storm,sound,wt=t){
  clock.value=wt;now=t;rain.value=storm;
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
   const [a,b,c]=jets[i],f=((i%3?t:wt)*(1.45+b*.7)+a)%1;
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
 return {step,aerators,trim(){trimUntil=now+14}}
}
