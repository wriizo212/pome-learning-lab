import * as T from './three.module.min.js';
/*
 Age and weather for concrete, steel, paint and soil, worked out in the shader from the place of
 each point, so it needs no download and no extra picture per object:
  - mud splashed up from the ground, dark runs under edges, rust that eats paint, moss in the damp
  - rain: `damp` goes from 0 (dry) to 1 (soaked). Surfaces turn darker and glossier and shallow
    pools form on flat ground, with rings where drops land.
 aged(material, amounts) adds it to a finished material and returns the same material.
*/
export const damp={value:0};
const clock={value:0};
let picture=null;
// Four soft noises in one small picture that tiles: r broad, g runs, b patches, a fine grain.
export function grime(size=128){
 if(picture)return picture;
 let seed=77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),data=new Uint8Array(size*size*4);
 const layer=cells=>{const g=Float32Array.from({length:cells*cells},rnd),f=t=>t*t*(3-2*t);return (x,y)=>{const u=x/size*cells,v=y/size*cells,i=u|0,j=v|0,a=f(u-i),b=f(v-j),q=(p,r)=>g[(r%cells)*cells+p%cells];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}};
 [[[4,.55],[8,.3],[16,.15]],[[16,.5],[32,.3],[8,.2]],[[8,.45],[16,.35],[32,.2]],[[32,.4],[64,.6]]].forEach((mix,c)=>{const parts=mix.map(([n,k])=>[layer(n),k]);for(let y=0;y<size;y++)for(let x=0;x<size;x++){let v=0;for(const [p,k] of parts)v+=p(x,y)*k;data[(y*size+x)*4+c]=Math.max(0,Math.min(255,(.5+(v-.5)*1.7)*255))}});
 const t=picture=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t
}
// A page sets how wet its own world is; it soaks quickly and dries slowly.
export function weather(dt,rain){const k=Math.max(0,Math.min(1,rain));damp.value+=(k-damp.value)*(1-Math.exp(-dt*(k>damp.value?.9:.16)));clock.value+=dt}
export function aged(mat,{dirt=.5,rust=0,moss=.3,runs=.5,floor=0,pools=0,ruts=0}={}){
 if(!mat||mat.userData.aged)return mat;mat.userData.aged=true;
 const before=mat.onBeforeCompile,key=mat.customProgramCacheKey(),shiny=!!mat.isMeshStandardMaterial,u={uGrime:{value:grime()},uDamp:damp,uPour:clock,uAge:{value:new T.Vector4(dirt,rust,moss,runs)},uLow:{value:new T.Vector2(floor,pools)}};
 mat.onBeforeCompile=(s,r)=>{before.call(mat,s,r);Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vPlace;varying vec3 vFace;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 agedAt=vec4(transformed,1.);vec3 agedN=normal;
   #ifdef USE_INSTANCING
    agedAt=instanceMatrix*agedAt;agedN=mat3(instanceMatrix)*agedN;
   #endif
   vPlace=(modelMatrix*agedAt).xyz;vFace=mat3(modelMatrix)*agedN;`);
  s.fragmentShader=`${shiny?'#define SHINY\n':''}${ruts?'#define RUTS\n':''}varying vec3 vPlace;varying vec3 vFace;uniform sampler2D uGrime;uniform float uDamp;uniform float uPour;uniform vec4 uAge;uniform vec2 uLow;float pool=0.;\n`+s.fragmentShader.replace('#include <normal_fragment_begin>',`
   {
    vec3 face=normalize(vFace);float top=clamp(face.y,0.,1.),wall=1.-abs(face.y),high=vPlace.y-uLow.x;
    vec2 at=abs(face.y)>.7?vPlace.xz*.17:vec2(abs(face.x)>abs(face.z)?vPlace.z:vPlace.x,vPlace.y)*vec2(.62,.10);
    vec4 broad=texture2D(uGrime,at),fine=texture2D(uGrime,at*vec2(3.7,4.3)+.37);
    // Rain runs: darker lines that start under an edge.
    float line=smoothstep(.52,.86,broad.g*.62+fine.g*.38)*wall;
    diffuseColor.rgb*=1.-uAge.w*.42*line-.10*uAge.w*(fine.a-.5);
    // Mud: splashed up a wall, trodden over a floor.
    float splash=smoothstep(.30+.42*fine.r,0.,high)*wall+.26*smoothstep(.5,.9,broad.r*.7+fine.g*.3)*top;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.225,.148,.082)*(.62+.7*fine.g),clamp(uAge.x*.72*splash,0.,.8));
    // Moss likes the foot of a wall and the shade.
    float green=smoothstep(.55,.82,fine.b*.6+broad.r*.4)*(smoothstep(.85,.05,high)*wall*.8+.3*top);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.150,.045)*(.7+.7*fine.a),clamp(uAge.z*green,0.,.7));
    #ifdef SHINY
     // Rust starts in small spots and runs down.
     float bite=uAge.y*smoothstep(.70,.82,broad.b*.5+fine.b*.42+.16*smoothstep(.7,0.,high)+.08*line);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.105,.032),vec3(.13,.055,.028),fine.a),bite*.86);
     roughnessFactor=mix(roughnessFactor,.93,max(bite,clamp(uAge.x*splash*.8,0.,.7)));metalnessFactor*=1.-bite;
    #endif
    float low=broad.r*.8+fine.r*.2;
    #ifdef RUTS
     // Two wheel tracks worn into the road; water stays in them longest.
     float across=fract(vMapUv.y),track=exp(-pow((across-.29+.03*(broad.g-.5))*13.,2.))+exp(-pow((across-.71+.03*(broad.b-.5))*13.,2.));
     float bank=exp(-pow((across-.5)*8.,2.));
     diffuseColor.rgb*=1.-.36*track*(.6+.6*fine.g)+.10*bank;
     low=low-.30*track+.10;
    #endif
    // Rain: porous surfaces drink it and darken, all of them shine.
    float soak=uDamp*(.55+.45*max(top,.35));
    diffuseColor.rgb*=1.-soak*.42;
    float deep_=low-.23+(1.-uLow.y)*.3-.15*uDamp;pool=uLow.y*smoothstep(.05,-.02,deep_)*step(.7,top);
    // Damp soil rings a pool.
    diffuseColor.rgb*=1.-.34*uLow.y*smoothstep(.16,.02,deep_)*step(.7,top)-.36*pool;
    #ifdef SHINY
     roughnessFactor=mix(mix(roughnessFactor,min(roughnessFactor,.36),soak),.05,pool);
    #endif
   }
   #include <normal_fragment_begin>`).replace('#include <clearcoat_normal_fragment_begin>',`
   if(pool>.01){
    vec3 still=vec3(0.,1.,0.);
    if(uDamp>.05){vec2 cell=vPlace.xz*5.,own=fract(floor(cell)*vec2(.1031,.11369));own+=dot(own,own.yx+19.19);float ph=fract(uPour*1.7+fract(own.x*own.y));vec2 dv=fract(cell)-.5;float d=length(dv);still.xz+=dv/(d+.01)*(1.-smoothstep(0.,.07,abs(d-.45*ph)))*(1.-ph)*uDamp*.8;}
    normal=normalize(mix(normal,mat3(viewMatrix)*still,pool));
   }
   #include <clearcoat_normal_fragment_begin>`).replace('#include <opaque_fragment>',shiny?'#include <opaque_fragment>':`
   // Soil has no shine of its own: a pool shows the sky.
   if(pool>.01){vec3 wn=inverseTransformDirection(normalize(normal),viewMatrix),eye=normalize(cameraPosition-vPlace);float f=pow(1.-clamp(dot(wn,eye),0.,1.),3.);vec3 up=reflect(-eye,wn);outgoingLight=mix(outgoingLight,mix(vec3(.55,.62,.58),vec3(.17,.29,.38),clamp(up.y*1.2,0.,1.))*(1.-.45*uDamp),pool*(.10+.85*f));}
   #include <opaque_fragment>`)};
 mat.customProgramCacheKey=()=>key+'|aged'+(shiny?1:0)+(ruts?1:0);mat.needsUpdate=true;return mat
}
