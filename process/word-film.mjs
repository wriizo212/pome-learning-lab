import {T,build} from './word-scenes.mjs?v=lab111';
import {calm,lights,rig,finishesInParts} from './game-kit.mjs?v=lab102';
import {environment} from './life.mjs?v=lab102';
import {resolveTier,TIERS} from './quality.mjs?v=lab59';
import {trustShaders} from './swift-start.mjs?v=lab94';
import {deepShadow} from './light-cost.mjs?v=lab64';
/*
 The small stage behind the key words: one canvas that moves from card to card. It draws only while
 its card can be seen, and rests while the mill or the river is open over the page.
*/
// Where the camera stands: what it looks at, and how much of it must fit.
const LOOK={pome:{target:[-.3,1,0],wide:3.35,tall:2.5,pitch:.3},bunch:{target:[.14,.8,0],wide:3.5,tall:2.55,pitch:.2},steriliser:{target:[0,1.02,0],wide:3.7,tall:2.4},settle:{target:[0,.98,0],wide:2.7,tall:2.35},bod:{target:[.05,.92,0],wide:3.15,tall:2.25},cod:{target:[.06,.98,0],wide:3.15,tall:2.3,pitch:.2},anaerobic:{target:[.12,1.08,0],wide:2.9,tall:2.95},aerobic:{target:[-.1,.76,0],wide:3.8,tall:2.2,pitch:.36},biogas:{target:[.05,1.05,0],wide:3.9,tall:2.6,pitch:.24},methane:{target:[0,1.16,0],wide:3,tall:2.45,pitch:.12},sludge:{target:[.1,.86,0],wide:3.95,tall:2.25}},STILL={pome:3,bunch:.6,steriliser:6.4,settle:4,bod:4.6,cod:4.4,anaerobic:3,aerobic:3,biogas:2,methane:1.4,sludge:7};
let made=null;
export function stage(){
 if(made)return made;
 const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.className='wc-canvas';canvas.setAttribute('role','img');
 const tier=TIERS[resolveTier()],renderer=trustShaders(new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'}));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=tier.shadows;renderer.shadowMap.type=T.PCFSoftShadowMap;deepShadow(renderer);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,4/3,.5,40);environment(renderer,scene,{intensity:.6});scene.background=new T.Color(0x17332b);lights(scene,tier,{sun:[-3.5,7,5],power:3.1,span:3.2,fill:1.35});
 const back=new T.Mesh(new T.SphereGeometry(16,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float k=smoothstep(-.35,.55,p.y);vec3 c=mix(vec3(.035,.095,.075),vec3(.16,.36,.29),k);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));back.renderOrder=-9;scene.add(back);
 const parts=new Map(),at=new T.Vector3();let now=null,view=null,running=false,seen=false,t0=0,last=0,time=0,drag=null,dirty=true;
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;const r=Math.min(2,devicePixelRatio||1),W=Math.round(w*r),H=Math.round(h*r);if(canvas.width!==W||canvas.height!==H){renderer.setPixelRatio(r);renderer.setSize(w,h,false);dirty=true}return w/h}
 async function get(id){
  if(!parts.has(id)){let from=performance.now();await finishesInParts(async()=>{if(performance.now()-from<8)return;await new Promise(requestAnimationFrame);from=performance.now()});const p=build(id);p.words=[];p.root.traverse(o=>{if(o.isSprite)p.words.push([o,o.scale.clone(),o.position.clone()])});p.rig=rig(camera,{target:[0,1.0,0],yaw:0,pitch:.26,wide:3.6,tall:2.5,swing:3.1,tilt:[.02,1.2],...LOOK[id]});parts.set(id,p)}
  return parts.get(id)
 }
 // Words on a small screen are drawn larger, so that they can still be read.
 function draw(dt,aspect){const k=Math.min(1.75,Math.max(1,520/(canvas.clientWidth||520)));now.tick(time);now.rig.frame(dt,aspect);
  // A word near the edge moves in until all of it can be read.
  const tall=Math.tan(camera.fov*Math.PI/360);for(const [o,s,home] of now.words){o.scale.set(s.x*k,s.y*k,1);const d=at.copy(home).applyMatrix4(camera.matrixWorldInverse).z*-tall,x=Math.max(.02,.97-s.x*k/2/(d*aspect)),y=Math.max(.02,.97-s.y*k/2/d);at.copy(home).project(camera);at.x=Math.min(x,Math.max(-x,at.x));at.y=Math.min(y,Math.max(-y,at.y));o.position.copy(at.unproject(camera))}renderer.render(scene,camera)}
 function frame(ms){
  if(!running)return;requestAnimationFrame(frame);if(!seen||document.hidden||window.pomeAway||!canvas.isConnected){last=ms;return}
  const aspect=size();if(!aspect)return;const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!calm())time+=dt;else if(!dirty&&!drag)return;draw(dt,aspect);dirty=false
 }
 const look=new IntersectionObserver(l=>{seen=l.at(-1).isIntersecting;dirty=true});look.observe(canvas);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};canvas.onpointermove=e=>{if(!drag||!view)return;view.look((e.clientX-drag[0])*.008,(e.clientY-drag[1])*.006);drag=[e.clientX,e.clientY];dirty=true};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onkeydown=e=>{const k={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!k||!view)return;e.preventDefault();view.look(...k);dirty=true};
 function show(p){if(now)scene.remove(now.root);now=p;view=p.rig;scene.add(p.root);view.reset()}
 return made={
  async play(id,box,name){
   const p=await get(id);if(!box.isConnected)return;show(p);canvas.setAttribute('aria-label',name);canvas.classList.remove('ready');box.append(canvas);time=calm()?STILL[id]:0;last=performance.now();seen=true;dirty=true;
   if(renderer.compileAsync)await Promise.race([renderer.compileAsync(scene,camera),new Promise(go=>setTimeout(go,2500))]);if(!box.isConnected||now!==p)return;const a=size();if(a)draw(1,a);canvas.classList.add('ready');if(!running){running=true;requestAnimationFrame(frame)}
  },
  stop(){running=false;canvas.remove()},
  get playing(){return running&&canvas.isConnected},
  // One still picture without words, for the files in process/words.
  async still(id,w,h){const p=await get(id);show(p);renderer.setPixelRatio(1);renderer.setSize(w,h,false);const hidden=[];p.root.traverse(o=>{if(o.isSprite){o.visible=false;hidden.push(o)}});for(let i=0;i<3;i++){p.tick(STILL[id]);p.rig.frame(1,w/h);renderer.render(scene,camera)}const url=canvas.toDataURL('image/webp',.86);hidden.forEach(o=>o.visible=true);return url}
 }
}
