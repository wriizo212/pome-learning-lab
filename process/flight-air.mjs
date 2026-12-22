import * as T from './three.module.min.js';

// Air you can read speed from: fine dust that wraps around the camera, and two
// short exhaust ribbons that trace the last half second of the flight path.
const count=300,box=7,tail=22,life=.55;
export function flightAir(scene){
 const seeds=new Float32Array(count*6),ends=new Float32Array(count*2);
 let seed=7;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<count;i++){
  const p=[rand(),rand(),rand()];seeds.set(p,i*6);seeds.set(p,i*6+3);ends[i*2+1]=1
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(seeds,3));geo.setAttribute('end',new T.BufferAttribute(ends,1));
 const uniforms={eye:{value:new T.Vector3()},flow:{value:new T.Vector3()},drift:{value:0},power:{value:0}};
 const dust=new T.LineSegments(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`attribute float end;uniform vec3 eye,flow;uniform float drift,power;varying float a;
   void main(){
    vec3 at=position*${box}.;at.y+=drift*(.5+position.x);at.x+=.12*sin(drift*2.+position.y*30.);
    vec3 p=mod(at-eye,${box}.)-${(box/2).toFixed(1)}+eye;
    float d=length(p-eye);a=smoothstep(.35,.9,d)*(1.-smoothstep(2.1,3.4,d))*(.25+.5*position.z+power*.35);
    p-=(flow*.05+vec3(0.,.008,0.))*end;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.98,1.,.93,a*.62);}`}));
 dust.frustumCulled=false;dust.visible=false;dust.renderOrder=3;
 const total=2*tail,points=new Float32Array(total*2*3),fade=new Float32Array(total*2),index=[];
 for(let e=0;e<2;e++)for(let i=1;i<tail;i++){const k=(e*tail+i)*2;index.push(k-2,k-1,k,k,k-1,k+1)}
 const strip=new T.BufferGeometry();
 strip.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 strip.setAttribute('fade',new T.BufferAttribute(fade,1).setUsage(T.DynamicDrawUsage));strip.setIndex(index);
 const glow=new T.Mesh(strip,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'attribute float fade;varying float f;void main(){f=fade;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float f;void main(){gl_FragColor=vec4(mix(vec3(.05,.55,.75),vec3(.6,1.,1.),f),f*.45);}'}));
 glow.frustumCulled=false;glow.visible=false;glow.renderOrder=4;
 scene.add(dust,glow);
 const pose=new T.Quaternion(),roll=new T.Quaternion(),euler=new T.Euler(),forward=new T.Vector3(0,0,1);
 const a=new T.Vector3(),b=new T.Vector3(),side=new T.Vector3(),along=new T.Vector3(),trail=[[],[]];
 let clock=0,shown=false;
 function reset(){trail[0].length=trail[1].length=0;strip.setDrawRange(0,0)}
 function hide(){dust.visible=glow.visible=shown=false;reset()}
 function update(dt,craft,camera,mix,reduce){
  if(!craft||reduce){if(shown)hide();return}
  if(!shown){shown=true;reset()}
  dust.visible=true;clock+=dt;
  uniforms.eye.value.copy(camera.position);uniforms.flow.value.copy(craft.v);uniforms.drift.value=clock*.09;uniforms.power.value=Math.min(1,craft.speed/4.3);
  // Ribbons hang in the air where the engines were, so they bend with the turn.
  glow.visible=mix<.6;
  euler.set(craft.pitch,-craft.yaw,0,'YXZ');pose.setFromEuler(euler).multiply(roll.setFromAxisAngle(forward,craft.bank));
  const strength=Math.min(1,craft.rpm*.55+craft.speed/4.3*.75)*(craft.speed>.12?1:craft.speed/.12);
  for(let e=0;e<2;e++){
   const list=trail[e];
   a.set((e?1:-1)*.162,.004,.152).applyQuaternion(pose).add(craft.p);
   const head=list[0];
   if(!head||clock-head.t>=life/(tail-2)){
    const n=list.length>=tail?list.pop():{p:new T.Vector3()};
    n.p.copy(a);n.t=clock;n.s=strength;list.unshift(n)
   }else{head.p.copy(a);head.s=strength}
   for(let i=0;i<tail;i++){
    const n=list[Math.min(i,list.length-1)],next=list[Math.min(i+1,list.length-1)],prev=list[Math.max(0,Math.min(i,list.length-1)-1)];
    along.subVectors(prev.p,next.p);b.subVectors(camera.position,n.p);side.crossVectors(along,b);
    const age=Math.min(1,(clock-n.t)/life),w=side.lengthSq()>1e-12?.016*(1-age*.75):0;side.normalize().multiplyScalar(w);
    const k=(e*tail+i)*2;
    for(const [j,s] of [[0,1],[1,-1]]){points[(k+j)*3]=n.p.x+side.x*s;points[(k+j)*3+1]=n.p.y+side.y*s;points[(k+j)*3+2]=n.p.z+side.z*s;fade[k+j]=i>=list.length-1?0:n.s*(1-age)**1.6*(i?1:.0)}
   }
  }
  strip.attributes.position.needsUpdate=strip.attributes.fade.needsUpdate=true;strip.setDrawRange(0,Infinity)
 }
 function prepare(renderer,camera){
  dust.visible=glow.visible=true;
  const job=Promise.all([dust,glow].map(o=>renderer.compileAsync(o,camera,scene)));
  if(!shown)dust.visible=glow.visible=false;
  return job
 }
 return {update,hide,prepare}
}
