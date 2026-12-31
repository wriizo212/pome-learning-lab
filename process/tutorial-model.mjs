/*
 The 3D practice of the tutorial: one otter on a river stone with a number on its back. It turns
 and comes closer in the same way as the models of the lesson. It draws only when something
 moves, and gives the graphics card back when the learner leaves. otter.bin is written by
 tools/tutorial/export.py: shapes in 16 bits and one colour for each part.
*/
import * as T from './three.module.min.js';
import {TIERS,resolveTier} from './quality.mjs?v=lab59';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {pinch} from './pinch.mjs?v=lab128';
import {turned,CLOSE} from './tutorial-state.mjs?v=lab129';
export function shapes(buffer){
 const n=new DataView(buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));let at=4+n;
 const p=new Uint16Array(buffer,at,h.count*4);at+=h.count*8;const q=new Int8Array(buffer,at,h.count*4);at+=h.count*4;return {...h,position:p,normal:q,index:new Uint16Array(buffer,at,h.index)}
}
// A soft sky, a bright window of sun and the green of the bank, for the reflections.
function surroundings(R){
 const s=new T.Scene(),ball=new T.Mesh(new T.SphereGeometry(20,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.62,.80,.86),vec3(.20,.42,.62),smoothstep(0.,.8,n.y));c=mix(vec3(.05,.13,.10),c,smoothstep(-.12,.14,n.y+.05*sin(n.x*14.)*cos(n.z*11.)));c+=vec3(9.,7.6,5.4)*smoothstep(.955,.985,dot(n,normalize(vec3(-3.4,5.2,4.4))));c+=vec3(1.3,1.5,1.6)*smoothstep(.86,.95,dot(n,normalize(vec3(4.,3.,-2.))));gl_FragColor=vec4(c,1.);}'}));s.add(ball);
 const pm=new T.PMREMGenerator(R),rt=pm.fromScene(s,.02);pm.dispose();ball.geometry.dispose();ball.material.dispose();return rt
}
export async function otter({canvas,number,see,lost}){
 const r=await fetch(new URL('./tutorial/otter.bin?v=lab128',import.meta.url));if(!r.ok)throw Error('model '+r.status);const S=shapes(await r.arrayBuffer());
 const tier=TIERS[resolveTier()],hi=tier.detail>=.65,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;deepShadow(R);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1.5,.1,60);const light=surroundings(R);scene.environment=light.texture;scene.environmentIntensity=.8;
 const sun=new T.DirectionalLight(0xffe9c6,2.9);sun.position.set(-3.4,5.2,4.4);sun.castShadow=true;sun.shadow.mapSize.set(hi?2048:1024,hi?2048:1024);Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.8,bottom:-1.6,near:1,far:14});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;const back=new T.DirectionalLight(0xbfe6ff,1.5);back.position.set(3,3,-5);scene.add(sun,back,new T.HemisphereLight(0xe8f4ff,0x3d5a44,.9));
 // Blender has z up; here y is up and the otter looks at the visitor.
 const body=new T.Group(),model=new T.Group(),trash=[];model.rotation.x=-Math.PI/2;model.position.set(S.lo[0],S.lo[2],-S.lo[1]);model.scale.setScalar(S.size);const pos=new T.BufferAttribute(S.position,4,true),nor=new T.BufferAttribute(S.normal,4,true);
 const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<65536;i++){const v=118+Math.random()*74|0;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();trash.push(grain);
 for(const p of S.parts){const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setIndex(new T.BufferAttribute(S.index.subarray(p.start,p.start+p.count),1));const stone=p.name==='stone',m=new T.MeshPhysicalMaterial({color:new T.Color().setRGB(...p.color,T.LinearSRGBColorSpace),roughness:p.rough,clearcoat:stone?.7:.35,clearcoatRoughness:stone?.25:.3});
  if(stone){m.onBeforeCompile=s=>{s.uniforms.grain={value:grain};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRock;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRock=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRock;uniform sampler2D grain;').replace('#include <color_fragment>','#include <color_fragment>\nfloat rk=texture2D(grain,vRock.xy*1.3).r*.6+texture2D(grain,vRock.xz*4.).r*.5+texture2D(grain,vRock.xy*.23).r*.9;diffuseColor.rgb*=.16+rk*.62;')}}
  const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;model.add(o);trash.push(g,m)}
 body.add(model);
 // The sign: a rounded wooden plate that hangs on the back.
 const c=document.createElement('canvas');c.width=c.height=512;{const g=c.getContext('2d');g.fillStyle='#f3f0df';g.fillRect(0,0,512,512);g.strokeStyle='#14342b';g.lineWidth=14;g.beginPath();g.roundRect(26,26,460,460,60);g.stroke();g.fillStyle='#14342b';g.textAlign='center';g.textBaseline='middle';g.font='800 150px "Segoe UI",system-ui,sans-serif';g.fillText(String(number),256,262)}
 const face=new T.CanvasTexture(c);face.colorSpace=T.SRGBColorSpace;face.anisotropy=8;const sh=new T.Shape(),w=.25,k=.05;sh.moveTo(-w+k,-w);sh.lineTo(w-k,-w);sh.quadraticCurveTo(w,-w,w,-w+k);sh.lineTo(w,w-k);sh.quadraticCurveTo(w,w,w-k,w);sh.lineTo(-w+k,w);sh.quadraticCurveTo(-w,w,-w,w-k);sh.lineTo(-w,-w+k);sh.quadraticCurveTo(-w,-w,-w+k,-w);
 const plate=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:4,curveSegments:10}),new T.MeshStandardMaterial({color:0x8a5a30,roughness:.62})),paint=new T.Mesh(new T.PlaneGeometry(.46,.46),new T.MeshStandardMaterial({map:face,roughness:.5}));paint.position.z=.049;plate.add(paint);
 const cord=new T.Mesh(new T.TorusGeometry(.3,.013,8,48),new T.MeshStandardMaterial({color:0xd9c08a,roughness:.9}));plate.castShadow=true;const sign=new T.Group();sign.add(plate);sign.position.set(0,.86,-.60);sign.rotation.set(.12,Math.PI,0);cord.position.set(0,1.1,-.08);cord.scale.set(1.48,.9,1);cord.rotation.x=1.35;cord.castShadow=true;body.add(sign,cord);trash.push(face,plate.geometry,plate.material,paint.geometry,paint.material,cord.geometry,cord.material);scene.add(body);
 // Water round the stone.
 const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},sky:{value:new T.Color(0x9fd3cf)},deep:{value:new T.Color(0x0d4a44)}},vertexShader:'varying vec2 p;varying vec3 w;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec2 p;varying vec3 w;uniform float t;uniform vec3 sky,deep;
  float h(vec2 q){return sin(q.x*2.3+t*.9)*.5+sin(q.y*3.1-t*1.1+q.x)*.35+sin((q.x+q.y)*5.3+t*1.7)*.16+sin(length(q*vec2(.88,1.))*13.-t*2.6)*.30*exp(-max(0.,length(q*vec2(.88,1.))-1.2)*1.7);}
  void main(){float e=.02,a=h(p);vec3 n=normalize(vec3((a-h(p+vec2(e,0.)))*.055/e,1.,(a-h(p+vec2(0.,e)))*.055/e)),v=normalize(cameraPosition-w);float f=pow(1.-max(0.,dot(n,v)),3.),g=pow(max(0.,dot(reflect(-normalize(vec3(-3.4,5.2,4.4)),n),v)),90.);float d=length(p);vec3 c=mix(deep,sky,.16+.8*f)+g*vec3(1.,.93,.75)+.10*smoothstep(1.55,1.15,length(p*vec2(.86,1.)));gl_FragColor=vec4(c,.94*smoothstep(4.1,2.3,d));
  #include <colorspace_fragment>
  }`}),water=new T.Mesh(new T.CircleGeometry(4.2,72),wm);water.rotation.x=-Math.PI/2;water.position.y=-.34;water.receiveShadow=false;scene.add(water);trash.push(water.geometry,wm);
 let yaw=-.35,pitch=.24,dist=6.6,Y=yaw,P=pitch,D=dist,raf=0,end=false,drag=null,before=0,told={turned:false,close:false},shown=true;
 const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio,hi?2:1.5));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();wake()};
 function frame(now){
  raf=0;if(end)return;const dt=Math.min(.05,(now-before)/1000||.016);before=now;const k=1-Math.exp(-dt*11);Y+=(yaw-Y)*k;P+=(pitch-P)*k;D+=(dist-D)*k;wm.uniforms.t.value+=dt;body.scale.y=1+(still?0:Math.sin(now/900)*.006);
  const near=Math.max(0,Math.min(1,(6.6-D)/3.8)),fit=Math.max(1,1.25/cam.aspect);cam.position.set(Math.sin(Y)*Math.cos(P)*D*fit,.62+.12*near+Math.sin(P)*D*fit,Math.cos(Y)*Math.cos(P)*D*fit);cam.lookAt(0,.62+.16*near,0);R.render(scene,cam);
  const s={turned:turned(Y),close:D<=CLOSE&&turned(Y)};if(s.turned!==told.turned||s.close!==told.close){told=s;see(s)}
  // Moving water keeps it alive; a learner who asked for less movement gets a still picture between touches.
  if(shown&&(!still||Math.abs(yaw-Y)+Math.abs(pitch-P)+Math.abs(dist-D)>.001))raf=requestAnimationFrame(frame)}
 const wake=()=>{if(!raf&&!end&&shown){before=performance.now();raf=requestAnimationFrame(frame)}},turn=a=>{yaw+=a;wake()},near=f=>{dist=Math.max(2.5,Math.min(8,dist*f));wake()};
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})});canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.009;pitch=Math.max(-.05,Math.min(1.1,pitch+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};wake()});for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>drag=null);pinch(canvas,s=>near(1/s));
 canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas)return;e.preventDefault();near(e.deltaY>0?1.12:.89)},{passive:false});
 canvas.addEventListener('keydown',e=>{const a={ArrowLeft:()=>turn(-.25),ArrowRight:()=>turn(.25),ArrowUp:()=>{pitch=Math.min(1.1,pitch+.12);wake()},ArrowDown:()=>{pitch=Math.max(-.05,pitch-.12);wake()},'+':()=>near(.85),'=':()=>near(.85),'-':()=>near(1.18)}[e.key];if(a){e.preventDefault();a()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!end){close();lost?.()}});
 const ro=new ResizeObserver(size);ro.observe(canvas);const io=new IntersectionObserver(l=>{shown=l.at(-1).isIntersecting&&!document.hidden;wake()});io.observe(canvas);const vis=()=>{shown=!document.hidden;wake()};document.addEventListener('visibilitychange',vis);
 function close(){if(end)return;end=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',vis);for(const x of trash)x.dispose();light.dispose();R.dispose();R.forceContextLoss?.()}
 size();return {turn,near,close,get at(){return {yaw:Y,dist:D}}}
}
