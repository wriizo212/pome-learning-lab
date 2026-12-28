import * as T from './three.module.min.js';
import {grime} from './surface.mjs?v=lab70';
import {liquidClock} from './molecules.mjs?v=lab102';
/*
 A river that runs along x: the bed shows through at the edge, the middle is deep and runs faster,
 foam gathers along the banks and behind anything that stands in the water, and small waves carry
 the sky. `murk` goes from 0 (clean) to 1 (polluted), `pour` from 0 to 1 for rain.
*/
export function river(mat,{middle=0,half=1,pace=.35,scale=1,posts=[],clean=0x3c6a58,deep=0x1d4640,foul=0x5a3f1e,mud=0x4a3722,waves=1}={}){
 const u={uGrime:{value:grime()},uT:liquidClock,uRun:{value:new T.Vector4(middle,half,pace,scale)},uPost:{value:Array.from({length:6},(_,i)=>new T.Vector3(...(posts[i]||[999,999,.1])))},uClean:{value:new T.Color(clean)},uDeep:{value:new T.Color(deep)},uFoul:{value:new T.Color(foul)},uMud:{value:new T.Color(mud)},uMurk:{value:0},uRain:{value:0},uWave:{value:waves}};
 mat.normalMap=null;mat.bumpMap=null;mat.color.set(0xffffff);mat.roughness=.1;mat.metalness=0;mat.userData.river=u;
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vPlace;uniform float uT;uniform float uWave;uniform vec4 uRun;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vPlace=(modelMatrix*vec4(position,1.)).xyz;
   transformed.y+=uWave*.011*(sin(vPlace.x*3.1/uRun.w-uT*2.)+.6*cos(vPlace.z*7./uRun.w+vPlace.x*1.7-uT*1.4));`);
  s.fragmentShader=`varying vec3 vPlace;uniform sampler2D uGrime;uniform float uT,uMurk,uRain;uniform vec4 uRun;uniform vec3 uPost[6];uniform vec3 uClean,uDeep,uFoul,uMud;float shore=0.,froth=0.;vec3 lift=vec3(0.,1.,0.);\n`+s.fragmentShader.replace('#include <map_fragment>',`
   {
    vec2 p=vPlace.xz/uRun.w;float half_=uRun.y/uRun.w,mid=(vPlace.z-uRun.x)/uRun.w;
    vec4 rough=texture2D(uGrime,vec2(p.x*.11,p.y*.23));
    // The bank is not a ruler line.
    float edge=half_-abs(mid)-.20*rough.r-.07*rough.g;
    shore=smoothstep(.10,.0,edge);
    float swift=.35+.65*smoothstep(0.,.7*half_,edge),t=uT*uRun.z*1.6;
    // Two phases carry the pattern along without stretching it.
    float a=fract(t*.35),b=fract(a+.5),m=abs(1.-2.*a);
    vec2 bend=vec2(0.,.05*sin(p.x*1.1)),pa=p-vec2(swift*(a-.5)*2.6,0.)+bend,pb=p-vec2(swift*(b-.5)*2.6,0.)+bend+3.7;
    vec4 n1=mix(texture2D(uGrime,pa*vec2(.34,.62)),texture2D(uGrime,pb*vec2(.34,.62)),m),n2=mix(texture2D(uGrime,pa*vec2(1.05,1.7)+.21),texture2D(uGrime,pb*vec2(1.05,1.7)+.63),m);
    vec4 n1x=mix(texture2D(uGrime,pa*vec2(.34,.62)+vec2(.016,0.)),texture2D(uGrime,pb*vec2(.34,.62)+vec2(.016,0.)),m),n1z=mix(texture2D(uGrime,pa*vec2(.34,.62)+vec2(0.,.016)),texture2D(uGrime,pb*vec2(.34,.62)+vec2(0.,.016)),m);
    vec2 slope=vec2(n1.g-n1x.g,n1.g-n1z.g)*.62+vec2(n1.b-n1x.b,n1.b-n1z.b)*.7+(vec2(n2.g,n2.b)-.5)*.07;
    float deepness=smoothstep(.02,.62*half_,edge);
    vec3 body=mix(mix(uClean*1.25,uFoul*1.3,uMurk),mix(uDeep,uFoul*.72,uMurk),deepness);
    body*=.86+.34*n1.r;
    // The bed shows through near the bank.
    vec3 bed=uMud*(.65+.8*n2.a*.4+.5*rough.a);
    body=mix(bed*1.1,body,smoothstep(-.02,.24,edge));
    // Foam: along the bank, in lines on the current, behind posts; thicker and browner when polluted.
    float lace=n2.g*.55+n1.b*.45,drift=texture2D(uGrime,vec2(p.x*.045-t*.03,p.y*.30)).b,lines=smoothstep(.62,.80,drift+.10*(n1.g-.5));
    froth=smoothstep(.16,.03,abs(edge-.07))*smoothstep(.45,.66,lace)*.62+lines*smoothstep(.42,.72,lace)*(.10+.42*uMurk)*deepness;
    for(int i=0;i<6;i++){vec2 d=(vPlace.xz-uPost[i].xy)/uPost[i].z;float r=length(d);if(r<14.){froth=max(froth,smoothstep(1.9,1.05,r)*smoothstep(.3,.6,lace));float wake=smoothstep(.9,.0,abs(abs(d.y)-.55*max(0.,d.x)*.42-.6))*smoothstep(12.,1.,d.x)*step(0.,d.x);froth=max(froth,wake*smoothstep(.42,.70,lace)*.8);slope+=vec2(0.,sign(d.y)*wake*.05);}}
    // Foam is made of bubbles: fine cells, bright rims.
    float cells=texture2D(uGrime,pa*4.1).a;
    vec3 foamy=mix(vec3(.80,.85,.80),vec3(.55,.43,.27),uMurk)*(.68+.5*cells);froth=clamp(froth*(.55+.75*cells),0.,.95)*(1.-shore);
    if(uRain>.01){vec2 cell=vPlace.xz*4.6/uRun.w,own=fract(floor(cell)*vec2(.1031,.11369));own+=dot(own,own.yx+19.19);float ph=fract(uT*1.7+fract(own.x*own.y));vec2 dv=fract(cell)-.5;float d=length(dv),ring=(1.-smoothstep(0.,.06,abs(d-.45*ph)))*(1.-ph)*uRain;slope+=dv/(d+.01)*ring*.22;body+=ring*.05;}
    slope*=1.-.8*froth;
    lift=normalize(vec3(-slope.x*(1.+uRain*.5),.5,-slope.y*(1.+uRain*.5)));lift=normalize(mix(lift,vec3(0.,1.,0.),shore));
    diffuseColor.rgb=mix(mix(body,foamy,froth),bed,shore);
   }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.8,froth),.55,shore);').replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*lift);')};
 mat.customProgramCacheKey=()=>'river';
 return {set murk(v){u.uMurk.value=v},set rain(v){u.uRain.value=v},uniforms:u}
}
// Broken water behind stones that stand in the river: one flat piece per stone, drawn together.
export function wakes(scene,list,stream){
 const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m=new T.MeshLambertMaterial({color:0xdde6df,transparent:true,depthWrite:false}),o=new T.Object3D(),u={uGrime:{value:grime()},uT:liquidClock,uMurk:stream.uniforms.uMurk};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec2 vAt;varying vec2 vSeed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position.xz+vec2(.5,0.);vSeed=instanceMatrix[3].xz;');
  s.fragmentShader='varying vec2 vAt;varying vec2 vSeed;uniform sampler2D uGrime;uniform float uT,uMurk;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   float x=vAt.x*5.-1.,z=vAt.y*3.2,r=length(vec2(x,z));
   vec4 n=texture2D(uGrime,vec2(vAt.x*.35-uT*.16,vAt.y*.3)+vSeed);float grain=texture2D(uGrime,vec2(vAt.x*1.3-uT*.5,vAt.y*.9)+vSeed*1.7).a;
   float collar=smoothstep(.52,.72,r)*smoothstep(1.15,.75,r)*(x<.4?1.:.55),tail=exp(-pow((abs(z)-.55-.10*x)*4.2,2.))*smoothstep(3.9,.4,x)*step(.1,x);
   diffuseColor.a=clamp((collar*.95+tail*.75)*smoothstep(.34,.62,n.g*.5+grain*.5),0.,.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.43,.27),uMurk);`)};
 m.customProgramCacheKey=()=>'river-wakes';
 const mesh=new T.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,r],i)=>{o.position.set(x+r*1.5,y,z);o.scale.set(r*5,1,r*3.2);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});mesh.renderOrder=3;mesh.frustumCulled=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh
}
