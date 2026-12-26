import * as T from './three.module.min.js';

// All the falling drops share a draw and a clock. Their buffer is immutable.
export function shiftWeather(scene,sun,rim,scenery,flows){
 const sky=scenery.atmosphere.dome.material.uniforms;
 const hemi=scene.children.find(o=>o.isHemisphereLight);
 const daylight=[sky.zen.value.clone(),sky.hor.value.clone(),scene.fog.color.clone()];
 const dusk=[0x5779a1,0xffc8a0,0xc99b80].map(c=>new T.Color(c));
 const wet=[0x243e57,0x6d838d,0x68808a].map(c=>new T.Color(c));
 const targets=[sky.zen.value,sky.hor.value,scene.fog.color];
 // This scene's own haze: the space flight puts another one in its place for a while.
 const fog=scene.fog,density=fog.density,noon=[sun.intensity,hemi.intensity,rim.intensity],brightness=[sun.intensity,hemi.intensity,rim.intensity];
 const water=[];
 scene.traverse(o=>{if(o.material?.uniforms?.weather)water.push(o.material.uniforms.weather.value)});
 const pts=new Float32Array(1600*6);
 for(let j=0;j<pts.length;j+=6){
  const x=Math.random()*31-15.5,y=Math.random()*12,z=Math.random()*22-11;
  pts.set([x,y,z,x,y,z],j)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},amount:{value:0}},
 vertexShader:`uniform float time; varying float fade;
 void main(){
 float end=mod(float(gl_VertexID),2.);
 float h=mod(position.y-time*8.,12.);
 vec3 p=position+vec3(-h*.13,h-position.y,h*.05)+end*vec3(.041,-.31,-.014);
 fade=(.7-.44*end)*smoothstep(.15,.6,h);
 if(abs(p.x-7.55)<3.84&&p.z>8.8&&p.z<15.85&&p.y<2.42)fade=0.;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float amount; varying float fade;
 void main(){gl_FragColor=vec4(.74,.88,.98,fade*amount);}`});
 const rain=new T.LineSegments(geo,mat);rain.visible=false;rain.frustumCulled=false;scene.add(rain);
 const lamp=new T.Mesh(new T.SphereGeometry(.073,12,8),new T.MeshBasicMaterial({color:0xff8836}));
 lamp.position.set(1.6,1.85,1.52);lamp.visible=false;scene.add(lamp);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let storm=0,evening=0,fault=false,alarm=false,mode='day',previous=0,haze=1,low=0;
 function update(t){
  const dt=Math.min(.1,Math.max(0,t-previous));previous=t;
  if(!storm&&!evening&&!alarm&&!fault&&mode==='day')return;
  const k=reduce.matches?1:1-Math.exp(-dt*2.9);
  storm+=((mode==='rain'?1:0)-storm)*k;
  evening+=((mode==='dusk'?1:0)-evening)*k;
  if(storm<.001&&mode!=='rain')storm=0;
  if(evening<.001&&mode!=='dusk')evening=0;
  rain.visible=storm>.01;mat.uniforms.time.value=t;mat.uniforms.amount.value=storm;
  lamp.visible=alarm;lamp.material.color.setRGB(1,.18+(reduce.matches?.2:.16*Math.sin(t*4)),.025);
  paint()
 }
 function paint(){
  // At dusk there is less daylight left for a task's own evening to take away.
  const evening_=evening*(1-.8*low);
  for(let i=0;i<3;i++)targets[i].copy(daylight[i]).lerp(dusk[i],evening_).lerp(wet[i],storm);
  fog.density=density*haze*(1+1.7*storm+.32*evening_);
  sun.intensity=brightness[0]*(1-.68*storm-.57*evening_);
  hemi.intensity=brightness[1]*(1-.29*storm-.3*evening_);
  rim.intensity=brightness[2]*(1-.5*storm+.14*evening_);
  for(const w of water)w.set(storm,Math.max(evening,.7*low),+fault)
 }
 return {update,get mode(){return mode},
 // The light of the day that weather and tasks work on.
 light(v){[v.zen,v.hor,v.fog].forEach((c,i)=>daylight[i].copy(c));[v.key,v.fill,v.rim].forEach((k,i)=>{brightness[i]=noon[i]*k});haze=v.haze;low=v.low;paint()},
 set(value,alert=false,lowAir=false){
  mode=value;alarm=alert;fault=lowAir;lamp.visible=alert;flows.setAirFault(fault);
  for(const w of water)w.z=+fault;
  if(reduce.matches)update(previous)
 }}
}
