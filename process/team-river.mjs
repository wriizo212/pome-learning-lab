import * as T from './three.module.min.js';
import {smoothEdges,drawSmooth} from './smooth-edges.mjs?v=lab105';
import {sky,environment,premiumSurfaces,wind} from './life.mjs?v=lab102';
import {loadNature} from './nature.mjs?v=lab114';
import {inTime} from './asset.mjs?v=lab114';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {TIERS,resolveTier,savedChoice} from './quality.mjs?v=lab59';
import {frameBudget} from './frame-budget.mjs?v=lab101';
import {linkInParts,drawInParts,uploadMaps} from './rehearse.mjs?v=lab101';
import {graphicsAwake,trustShaders,shaderReport} from './swift-start.mjs?v=lab94';
import {liquidClock} from './molecules.mjs?v=lab102';
import {reach} from './mill-model.mjs?v=lab99';
import {riverWorld,OUTLET} from './river-world.mjs?v=lab115';
import {river} from './river-days.mjs?v=lab104';
/*
 The river of the class game: the same 3D river as "The river over 14 days", with a raft for each
 team. How clean it is follows the drops of the class. It is a game picture, not a measurement.
*/
const soft=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},mixed=(a,b,k)=>a+(b-a)*k;
export const state=v=>({murk:1-soft(v/.9),oxygen:7.5*soft(.06+v),fish:Math.round(12*soft((v-.12)/.75)),share:v});
const OUT=v=>v>=.97?0:Math.round(50000*Math.pow(1-v,2.2));
export async function teamRiver({canvas,labels,lost}){
 const tierName=resolveTier(),tier=TIERS[tierName],hi=tier.detail>=.65,sharp=tierName==='high',N=await inTime(loadNature(sharp),45e3).catch(()=>null);
 const renderer=trustShaders(new T.WebGLRenderer({canvas,antialias:sharp,powerPreference:'high-performance'}));graphicsAwake();if(sharp)smoothEdges(renderer);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=true;renderer.shadowMap.type=tierName==='lite'?T.BasicShadowMap:T.PCFSoftShadowMap;deepShadow(renderer);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,2,.1,240);scene.userData.build='river';scene.fog=new T.FogExp2(0xb3c5bd,.0052);
 const atmosphere=sky(scene,{sunDir:new T.Vector3(-6,11,8),horizon:0xd9ebe9,zenith:0x6ba1d0});environment(renderer,scene,{intensity:.62});
 const hemi=new T.HemisphereLight(0xeaf2f8,0x8f9a72,1.25),sun=new T.DirectionalLight(0xfff1d6,2.6);sun.position.set(-8,13,12);sun.target.position.set(0,0,-3);sun.castShadow=true;sun.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-15,right:15,top:9,bottom:-9,near:1,far:45});scene.add(hemi,sun,sun.target);
 const world=riverWorld({scene,nature:N,tier,sharp,hi}),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 /* ---------- rafts ---------- */
 const log=new T.CylinderGeometry(.105,.105,1.5,hi?14:8).rotateZ(Math.PI/2),rope=new T.CylinderGeometry(.115,.115,.05,hi?14:8).rotateZ(Math.PI/2),bark=new T.MeshStandardMaterial({color:0x9a7443,roughness:.86}),cord=new T.MeshStandardMaterial({color:0xe6d6ae,roughness:.9});
 const paint=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const glow=paint(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,62);r.addColorStop(0,'rgba(255,226,150,1)');r.addColorStop(.25,'rgba(255,190,90,.55)');r.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
 const bead=(a,b)=>paint(96,128,g=>{const r=g.createRadialGradient(36,74,4,48,82,52);r.addColorStop(0,'#fff');r.addColorStop(.3,a);r.addColorStop(1,b);g.fillStyle=r;g.beginPath();g.moveTo(48,4);g.bezierCurveTo(56,34,88,58,88,84);g.bezierCurveTo(88,108,70,124,48,124);g.bezierCurveTo(26,124,8,108,8,84);g.bezierCurveTo(8,58,40,34,48,4);g.fill()});
 const good=bead('#a9e6ff','#2b9fd8'),bad=bead('#b98a55','#5a3513'),loader=new T.TextureLoader(),maps=new Map();
 const face=id=>{if(!maps.has(id))maps.set(id,loader.loadAsync(new URL(`./class/${id}.webp`,import.meta.url).href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}));return maps.get(id)};
 let rafts=[],serial=0;const spot=new T.Vector3();
 async function crew(faces){
  const mine=++serial,textures=await Promise.all(faces.map(face));if(mine!==serial)return;for(const r of rafts){scene.remove(r.g);r.label.remove();r.sprite.material.dispose();r.lamp.material.dispose()}rafts=[];const n=faces.length;
  faces.forEach((id,i)=>{const g=new T.Group();for(const z of [-.32,-.11,.1,.31]){const m=new T.Mesh(log,bark);m.position.set(0,.05,z);m.castShadow=m.receiveShadow=true;g.add(m)}for(const x of [-.5,.5])for(const z of [-.32,-.11,.1,.31]){const m=new T.Mesh(rope,cord);m.position.set(x,.05,z);g.add(m)}
   const sprite=new T.Sprite(new T.SpriteMaterial({map:textures[i],transparent:true,alphaTest:.02}));sprite.center.set(.5,.06);sprite.position.set(0,.13,.02);sprite.scale.setScalar(1.36);g.add(sprite);
   const lamp=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));lamp.position.set(.62,.34,.2);lamp.scale.setScalar(1.1);g.add(lamp);scene.add(g);
   const label=document.createElement('div');label.className='tr-name';labels.append(label);rafts.push({g,sprite,lamp,label,i,n,phase:i*1.7,hop:0,pick:0})});place();budget?.refreshShadows()}
 const seat=(i,n,tall)=>tall?[mixed(-3.7,1.4,n>1?(n>3?(i%3)/2:i/(n-1)):.5),n>3&&i>2?-1.5:.7]:[mixed(-5.5,5.7,n>1?i/(n-1):.5),(i%2?.25:1.05)];
 function place(){const tall=shape()===TALL;for(const r of rafts)[r.x,r.z]=seat(r.i,r.n,tall)}
 /* ---------- drops that go from a raft into the river ---------- */
 const POOL=Array.from({length:26},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:good,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=6;scene.add(s);return {s,t:-1}}),ringMap=paint(128,128,g=>{g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5;g.beginPath();g.arc(64,64,54,0,7);g.stroke()}),RINGS=Array.from({length:12},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:ringMap,transparent:true,depthWrite:false}));m.visible=false;m.renderOrder=5;scene.add(m);return {m,t:-1}});
 function give(team,n){const r=rafts[team];if(!r||!n)return;r.hop=n>0?1:0;for(let k=0;k<Math.abs(n);k++){const p=POOL.find(p=>p.t<0);if(!p)return;p.t=-.18*k-.001;p.live=true;p.from=[r.x+(k-.5*(Math.abs(n)-1))*.4,1.35,r.z];p.to=[r.x+.9+k*.35,.04,r.z+.75];p.s.material.map=n>0?good:bad;p.s.material.needsUpdate=true}}
 function fall(dt){for(const p of POOL){if(!p.live)continue;p.t+=dt;const u=p.t/1.05;if(p.t<0)continue;if(u>=1){p.live=false;p.t=-1;p.s.visible=false;const q=RINGS.find(q=>q.t<0);if(q){q.t=0;q.m.position.set(p.to[0],.05,p.to[2]);q.m.visible=true}continue}p.s.visible=true;p.s.position.set(mixed(p.from[0],p.to[0],u),mixed(p.from[1],p.to[1],u)+2.0*u*(1-u)*1.7,mixed(p.from[2],p.to[2],u));p.s.scale.set(.42,.56,1)}
  for(const q of RINGS){if(q.t<0)continue;q.t+=dt;const u=q.t/1.1;if(u>=1){q.t=-1;q.m.visible=false;continue}q.m.scale.setScalar(.2+1.7*u);q.m.material.opacity=(1-u)*.9}}
 /* ---------- the closing: evening light, lamps on the rafts and petals ---------- */
 const petals=(()=>{const n=tierName==='lite'?70:150,g=new T.PlaneGeometry(.13,.09),m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide,emissive:0x332a1c}),n),c=new T.Color(),o=new T.Object3D(),s=Array.from({length:n},(_,i)=>{const f=k=>{const v=Math.sin(i*k+1.3)*43758.5453;return v-Math.floor(v)};m.setColorAt(i,c.set(['#d7f88e','#ffd98a','#8fd8ff','#ffb3a0','#ffffff'][i%5]));return [f(12.9),f(78.2),f(37.7),f(5.1)]});m.visible=false;m.frustumCulled=false;scene.add(m);
  return {m,step(time){s.forEach(([a,b,c_,d],i)=>{const y=5.4-((b*5.4+time*(.45+.4*c_))%5.4);o.position.set(-8+16*a+.5*Math.sin(time*(.6+d)+i),y,-1.6+3.4*d);o.rotation.set(time*(1+a)+i,time*(.8+b),i);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}}})();
 let evening=0,eveningTo=0;const day={sun:new T.Color(0xfff1d6),hemi:new T.Color(0xeaf2f8),fog:new T.Color(0xb3c5bd),hor:new T.Color(0xd9ebe9),zen:new T.Color(0x6ba1d0)},dusk={sun:new T.Color(0xffa45c),hemi:new T.Color(0xf0b98e),fog:new T.Color(0xd7a987),hor:new T.Color(0xffc48a),zen:new T.Color(0x6a7fb5)};
 function light(){const k=soft(evening);sun.color.lerpColors(day.sun,dusk.sun,k);sun.intensity=mixed(2.6,2.35,k);hemi.color.lerpColors(day.hemi,dusk.hemi,k);hemi.intensity=mixed(1.25,.95,k);scene.fog.color.lerpColors(day.fog,dusk.fog,k);const u=atmosphere.dome.material.uniforms;u.hor.value.lerpColors(day.hor,dusk.hor,k);u.zen.value.lerpColors(day.zen,dusk.zen,k)}
 /* ---------- camera ---------- */
 const WIDE={at:[.2,-.55,0],wide:15.6,high:5.4,yaw:-.03,pitch:.135},TALL={at:[-1.2,-.5,0],wide:7.4,high:6,yaw:-.03,pitch:.17},SMALL={at:[.1,.35,0],wide:13.8,high:4,yaw:-.02,pitch:.15};const top=new T.Vector3(),flatView=new T.Matrix4();let W=1,H=1,lift=0,liftTo=0,near=14,dist=14;
 const shape=()=>W<H*1.05?TALL:W<=760?SMALL:WIDE;
 let reduced=tierName==='lite',heavy=0,easy=0,open=true,last=0,time=0,V=0,Vto=0,run=null;const auto=savedChoice()==='auto',budget=frameBudget(renderer,(f,stats)=>{api.stats={f,...stats};if(!auto)return;const k=stats.pace,cost=Math.max(stats.cpuMs,stats.gpuMs??0)/k;heavy=f*k<58&&cost>11?heavy+1:0;easy=f*k>=59&&cost<9?easy+1:0;if(heavy>=2&&!reduced){reduced=true;budget.flight(true,false)}if(easy>=12&&tierName!=='lite'&&reduced){reduced=false;budget.flight(false,false)}},{cap:tier.pixels});if(auto&&reduced)budget.flight(true,false);
 // Where things stand on the screen before the river is moved down.
 function view(){const s=shape();camera.position.set(s.at[0],s.at[1]+near*Math.sin(s.pitch),near*Math.cos(s.pitch));camera.lookAt(...s.at);camera.clearViewOffset();camera.updateMatrixWorld();flatView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)}
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const was=W>1&&shape();W=w;H=h;if(canvas.width!==Math.floor(W*renderer.getPixelRatio())||canvas.height!==Math.floor(H*renderer.getPixelRatio())){renderer.setSize(W,H,false);camera.aspect=W/Math.max(1,H);const first=near===14;near=reach(shape(),camera.fov,camera.aspect);if(first)dist=near;camera.updateProjectionMatrix();view()}if(was!==shape())place()}
 function names(){for(const r of rafts){spot.set(r.g.position.x,-.12,r.g.position.z+.4).project(camera);const x=(spot.x+1)/2*W,y=(1-spot.y)/2*H;r.label.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`}}
 const show=hard=>world.set(state(V),OUT(V),hard);
 function frame(t){
  if(!open)return;requestAnimationFrame(frame);if(document.hidden){budget.idle();last=t;return}if(budget.tick(t)){last=t;return}
  const dt=Math.min(.08,(t-last)/1000);last=t;time+=dt;size();if(!still){wind.value=time;liquidClock.value=time}atmosphere.update(time);
  if(run){run.day=Math.min(14,run.day+dt*(run.day<3?1.1:1.9));const s=river(run.way,run.day);world.set(s,run.day<3?50000:s.cod>400?s.cod*18:900,false);run.tick?.(s);if(run.day>=14){const d=run.done;run=null;d?.()}}
  else if(Math.abs(Vto-V)>.0005){V+=Math.max(-dt*.12,Math.min(dt*.12,Vto-V));show(false)}
  world.step(dt,still?0:time,still);world.grove?.(camera);fall(dt);const k=still?1:1-Math.exp(-dt*3.2);lift+=(liftTo-lift)*k;dist+=(near-dist)*k;evening+=Math.max(-dt*.5,Math.min(dt*.28,eveningTo-evening));light();petals.m.visible=evening>.45&&!still;if(petals.m.visible)petals.step(time);
  for(const r of rafts){const b=still?0:Math.sin(time*1.1+r.phase);r.hop=Math.max(0,r.hop-dt*1.3);r.pick+=((r.on?1:0)-r.pick)*k;r.g.position.set(r.x,.045*b+(r.hop?.34*Math.abs(Math.sin(r.hop*Math.PI*2))*r.hop:0),r.z);r.g.rotation.set(.02*b,.05*Math.sin(time*.5+r.phase),.03*Math.sin(time*.9+r.phase));r.sprite.scale.setScalar(1.36*(1+.2*r.pick));r.lamp.material.opacity=soft(evening)*(.8+.15*Math.sin(time*5+r.phase*3))}
  const s=shape(),p=s.pitch,y=s.yaw+(still?0:.02*Math.sin(time*.12)),look=s.at;camera.position.set(look[0]+dist*Math.cos(p)*Math.sin(y),look[1]+dist*Math.sin(p),look[2]+dist*Math.cos(p)*Math.cos(y));camera.lookAt(...look);
  // The river moves down on the screen to make room for the question above it.
  camera.setViewOffset(W,H,0,-lift*H,W,H);camera.updateMatrixWorld();names();drawSmooth(renderer,()=>renderer.render(scene,camera));budget.end()}
 size();show(true);await uploadMaps(renderer,scene);await linkInParts(renderer,scene,camera);petals.m.visible=true;for(const p of [...POOL.slice(0,1)])p.s.visible=true;RINGS[0].m.visible=true;await drawInParts(renderer,scene,camera);petals.m.visible=RINGS[0].m.visible=POOL[0].s.visible=false;
 canvas.addEventListener('webglcontextlost',()=>{open=false;lost?.()});
 const api={stats:null,crew,give,get rafts(){return rafts},
  names(list){list.forEach((t,i)=>{if(rafts[i])rafts[i].label.replaceChildren(...t)})},
  turn(i){for(const r of rafts)r.on=r.i===i;rafts.forEach(r=>r.label.classList.toggle('on',r.i===i))},
  set(v,hard){run=null;Vto=v;if(hard||still){V=v;show(true)}},// px: how far down the board reaches. The heads of the animals stay below it, as far as the river allows.
  under(px,hard){if(px===null)liftTo=W<=760?0:.12;else{size();const y=(1-top.set(0,1.42,.8).applyMatrix4(flatView).y)/2;liftTo=Math.max(0,Math.min(.37,px/H+.015-y))}if(hard||still)lift=liftTo},evening(on){eveningTo=on?1:0;if(still)evening=eveningTo},
  // Two weeks with one system, in about eight seconds.
  days(way,tick,done){if(still){const s=river(way,14);world.set(s,900,true);tick?.(s);done?.();return}run={way,day:0,tick,done};world.set(river(way,0),50000,true)},stopDays(){run=null;show(false)},
  start(){last=performance.now();budget.refreshShadows();requestAnimationFrame(frame)}};
 if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__team3d=Object.assign(Object.create(api),{world,renderer,scene,camera,budget,OUTLET}),Object.defineProperty(window.__team3d,'stats',{get:()=>api.stats});
 return api}
