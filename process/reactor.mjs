import {stopped} from './keep.mjs?v=lab123';
import {stillScenery,fixedParts} from './still-scenery.mjs?v=lab119';
import {smoothEdges,edgesOf,drawSmooth} from './smooth-edges.mjs?v=lab105';
import {tankView} from './tank-view.mjs?v=lab49';
import {laboratory} from './laboratory.mjs?v=lab123';
import {labModelInSteps} from './lab-model.mjs?v=lab114';
import {shiftWeather} from './shift-weather.mjs?v=lab82';
import {fieldShift} from './field-shift.mjs?v=lab123';
import {createAdventure} from './adventure.mjs?v=lab123';
import {frameBudget} from './frame-budget.mjs?v=lab101';
import {processDetail} from './reactor-detail.mjs?v=lab102';
import {plantVisibility,preparePlant,rehearsePlant,doorwayDrawList} from './reactor-visibility.mjs?v=lab101';
import {warmShaders} from './warmup.mjs?v=lab59';
import {rehearsePaint} from './paint-rehearsal.mjs?v=lab74';
import {TIERS,resolveTier,savedChoice,saveChoice} from './quality.mjs?v=lab59';
import {plantShade} from './plant-shade.mjs?v=lab102';
import {sized} from './sized-detail.mjs?v=lab102';
import {windify,concrete,texture,environment,premiumSurfaces,ahead} from './life.mjs?v=lab102';
import {roomLight,contacts,damp} from './surfaces.mjs?v=lab58';
import {loadNature} from './nature.mjs?v=lab114';
import {loadPeople,peopleKit} from './people.mjs?v=lab114';
import {signs} from './signs.mjs?v=lab106';
import {aged,damp as soaked} from './surface.mjs?v=lab70';
import {crownLOD} from './pond-grove.mjs?v=lab102';
import {reactorSceneryInSteps} from './reactor-scenery.mjs?v=lab106';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {depthFirst} from './depth-first.mjs?v=lab77';
import {loadModel,packMaps,modelKit,inTime,finish as baked,clearPanel} from './asset.mjs?v=lab114';
import {hdZoom,hardware} from './hd.mjs?v=lab82';
import {reactorPlay} from './play.mjs?v=lab123';
import * as T from './three.module.min.js';
import {plaque,repaint} from './board.mjs?v=lab78';
import {builder} from './build-steps.mjs?v=lab101';
import './words-lab.mjs?v=lab84';
import './words-crew.mjs?v=lab106';

import {batchStations} from './batch.mjs';
import {populateInSteps} from './crew.mjs?v=lab106';
import {explore} from './explore.mjs?v=lab99';
import {reactorProcess} from './reactor-flows.mjs?v=lab102';
import {lines as plantLines} from './plant-route.mjs?v=lab56';
import {trails,partGlow,viewShift} from './guide-kit.mjs?v=lab58';
import {stageTour} from './stage-tour.mjs?v=lab123';
import {recoveryTrail} from './recovery-trail.mjs?v=lab123';
import {routeShift} from './route-shift.mjs?v=lab123';
import {skillsButton} from './skills-panel.mjs?v=lab123';
import {learnTools,lookTools,tidyTools} from './toolbar.mjs?v=lab103';
import {openReactor,SINK} from './open-reactor.mjs?v=lab101';
import {dropletRide} from './droplet-ride.mjs?v=lab101';
import {pinch} from './pinch.mjs?v=lab128';
import {sideBySide} from './side-by-side.mjs?v=lab123';
import {legend} from './molecules.mjs?v=lab102';
import {liveDrive} from './live-drive.mjs?v=lab83';
import {methanePlume} from './live-plume.mjs?v=lab83';
import {earlyLook} from './early-look.mjs?v=lab114';
import {dayLight,lightTools,saved as savedLight} from './daylight.mjs?v=lab102';
import {millLink} from './mill-link.mjs?v=lab106';
import {openingShot} from './opening.mjs?v=lab101';
import {awake,graphicsAwake,trustShaders,shaderReport} from './swift-start.mjs?v=lab94';
const panel=document.querySelector('.stage'), diagram=panel.querySelector(':scope>svg:not(.ico)');
const view=document.createElement('section');
view.className='reactor-view';view.hidden=true;/* shown when there is something to see; until then the still picture stands here (first-look.mjs) */
view.innerHTML='<div class="reactor-frame"><canvas tabindex="0" aria-label="UASB reactor cutaway and aerobic basin. Drag to orbit or use arrow keys."></canvas><span class="reactor-caption">UASB section · aerobic basin</span></div><div class="reactor-controls"><label>Inspect <select aria-label="Inspect treatment stage"><option value="">Plant overview</option></select></label><button data-command="section" aria-pressed="true">Cutaway</button><button data-command="motion">Pause flow</button><button data-command="molecules" aria-pressed="true">Molecules</button><button data-command="out" aria-label="Zoom out">−</button><button data-command="in" aria-label="Zoom in">+</button><button data-command="home">Reset view</button><label class="quality">Quality <select data-quality aria-label="Rendering quality"><option value="auto">Auto</option><option value="high">High</option><option value="balanced">Balanced</option><option value="lite">Lite</option></select></label></div>';
diagram.before(view);
const canvas=view.querySelector('canvas'), select=view.querySelector('select'), toggle=view.querySelector('[data-command=section]'), motion=view.querySelector('[data-command=motion]');
const units=[...diagram.querySelectorAll('[data-stage]')];
// English names: the page may already be in Malay, and i18n.mjs needs the English to change back.
const unitNames=['Pretreatment','Anaerobic treatment','Aerobic polishing','Biogas energy','Sludge management','Water destination'];
units.forEach((u,i)=>select.add(new Option(unitNames[u.dataset.stage]??u.getAttribute('aria-label'),i)));
let renderer,tierName=resolveTier(),tier=TIERS[tierName];
// The models come first: they arrive and are unpacked while the graphics card is still waking up.
const sharp=tierName==='high',soon=true,plantFile=loadModel('plant1',['c','d'],sharp,{soon}),reactorFile=loadModel('uasb1',['a','b'],sharp,{soon});
// The shapes are small. On a slow line the many pictures at once would all be late: those of the plant
// and the reactor go first, those of the people, the trees and the lab follow when they have arrived.
const wait=Promise.all([plantFile.here,reactorFile.here]),crewFile=loadPeople(sharp,{soon,wait}),natureFile=loadNature(sharp,{soon,wait}),labFile=inTime(loadModel('lab1',['l'],sharp,{soon,wait:Promise.all([wait,natureFile.then(n=>n?.here),crewFile.here])}),45e3).catch(e=>{console.warn('Laboratory front skipped',e);return null});for(const f of [plantFile,crewFile,natureFile,reactorFile])f.catch(()=>{});
// A worker is waking the card. Asking for it before it is awake would hold the whole page.
// Meanwhile everything that needs no card is put together: see build().
let up=false;const card=awake().then(()=>{up=true});
function begin(){
 try{renderer=trustShaders(new T.WebGLRenderer({canvas,antialias:tierName==='high',powerPreference:'high-performance'}));graphicsAwake();if(tierName!=='lite')smoothEdges(renderer)}catch{view.remove();return false}
 return true
}
// The reactor itself is a Blender model. It downloads while the rest is built; without it the
// plain shapes below stand in.
// The units around it, the yard and the recovery units come as a second model.
const plantModel=inTime(plantFile,45e3).catch(e=>{console.warn('Plant model skipped',e);return null});
const crewModel=inTime(crewFile,45e3).catch(()=>null);
const natureModel=inTime(natureFile,45e3).catch(()=>null);
const reactorModel=reactorFile.catch(e=>{console.warn('Reactor model skipped',e);return null});
await build();
async function build(){
 const step=builder('reactor',493);view.hidden=true;await step('renderer');
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(37,1,.1,170);scene.userData.build='reactor';
 scene.background=new T.Color(0x203535);scene.fog=new T.FogExp2(0x203535,.028);
 scene.add(new T.HemisphereLight(0xe4f0ff,0x8f8a6c,1.55));
 const sun=new T.DirectionalLight(0xffe3b5,3.85);sun.position.set(-6,11,8);sun.castShadow=true;sun.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);
 Object.assign(sun.shadow.camera,{left:-12.5,right:12.5,top:10,bottom:-10,near:.5,far:40});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;scene.add(sun);
 const rim=new T.DirectionalLight(0x9adbe9,2);rim.position.set(5,4,-8);scene.add(rim);
 let seed=47;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function finish(base,metal,rough,grain){
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
  for(let i=0;i<8500;i++){ctx.fillStyle=rand()>.48?'rgba(245,244,220,.13)':'rgba(37,29,21,.16)';ctx.fillRect(rand()*256,rand()*256,grain?1+rand()*22:1+rand()*3,grain?.65:1.6)}
  if(grain){
   for(let i=0;i<45;i++){const x=rand()*256,y=rand()*256;ctx.fillStyle='rgba(39,48,41,.17)';ctx.fillRect(x,y,rand()*9+.4,.7)}
   ctx.fillStyle='rgba(40,43,39,.22)';ctx.fillRect(0,251,256,2);
   for(const x of [8,120,246]){ctx.fillStyle='#515c56';ctx.fillRect(x,245,3,3);ctx.fillStyle='#d4dcd2';ctx.fillRect(x,245,2,1)}
  }else{for(let k=0;k<20;k++){const px=rand()*256,py=rand()*256;const g=ctx.createRadialGradient(px,py,0,px,py,22);g.addColorStop(0,'rgba(58,50,30,.10)');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(px-22,py-22,44,44)}}
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);tex.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:grain?.012:.04,metalness:metal,roughness:rough,side:T.DoubleSide});
 }
 await step('light');
 const cementTex=texture(concrete(tier.texture,{base:'#b4aea0'}),{repeat:[1.5,1.5]});
 const steel=finish('#adbcbe',.65,.36,true), shell=finish('#65958b',.53,.4,true), cement=new T.MeshStandardMaterial({map:cementTex,bumpMap:cementTex,bumpScale:.025,roughness:.88,metalness:.03,side:T.DoubleSide}), base=finish('#53615d',.1,.8), sludge=finish('#614437',0,.98), brass=finish('#d99a45',.42,.45,true);
 await step('finishes');
 const color=(c,m=0,r=.55)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:T.DoubleSide});
 const dark=color(0x263c40,.45), teal=color(0x429997,.33), water=color(0x498f84,.25,.19), foam=color(0xacddd2,.08,.23), amber=color(0xeebb65,.2), brown=color(0x88694c);
 let group=scene;
 let liveHeld=()=>false;const live=liveDrive({values:()=>window.values?.(),way:()=>mode.integrated?2:1,hold:()=>liveHeld()});
 const pickables=[], dynamic=[], solids=[], movers=new Set();
 const groups=units.map((u,i)=>{const g=new T.Group();g.userData.id=i;scene.add(g);return g});
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 function mesh(geo,material,x,y,z){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);if(group!==scene)pickables.push(m);return m}
 const cube=new T.BoxGeometry(1,1,1);
 function box(x,y,z,w,h,d,mat){const m=mesh(cube,mat,x,y,z);m.scale.set(w,h,d);return m}
 function cyl(x,y,z,r,h,mat,r2=r){return mesh(new T.CylinderGeometry(r,r2,h,48),mat,x,y,z)}
 const pipeSegs=[];
 function pipe(a,b,r,mat){pipeSegs.push([a,b,r]);const start=v(...a),end=v(...b),dir=end.clone().sub(start);const m=mesh(new T.CylinderGeometry(r,r,dir.length(),12),mat,...start.lerp(end,.5).toArray());m.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return m}
 function run(points,r,mat){points.slice(1).forEach((p,i)=>pipe(points[i],p,r,mat))}
 const occluders=tankView();
 function tank(x,z,w,d,h,liquid){occluders.add(x,z,w,d,h);if(kit)return;box(x,.16,z,w,.32,d,cement);for(const s of [-1,1]){box(x+s*w/2,h/2,z,.1,h,d,cement);const wall=box(x,h/2,z+s*d/2,w,h,.1,cement);if(s===1)solids.push(wall)}if(liquid===sludge)solids.push(box(x,h-.13,z,w-.1,.07,d-.1,liquid));box(x,.34,z,w-.14,.1,d-.14,liquid===water?cement:liquid)}
 function label(text,x,y,z,w){
  const c=document.createElement('canvas');c.width=1024;c.height=192;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.scale(2,2);
  let sprite,fit=1;const draw=()=>{fit=plaque(ctx,text);if(sprite)sprite.userData.fit=fit};draw();
  const tex=repaint(new T.CanvasTexture(c),draw);tex.colorSpace=T.SRGBColorSpace;
  sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false}));sprite.renderOrder=3;sprite.userData.fit=fit;sprite.position.set(x,y,z);sprite.scale.set(w,w*96/512,1);sprite.userData.info=text.toLowerCase();group.add(sprite);
 }
 // Pipe runs carry tapered bands of light that point the way the contents move.
 const parcels=[];
 function stream(points,r,tint,n,only=0,kind='water'){
  let length=0;const legs=points.slice(1).map((p,i)=>{const a=v(...points[i]),d=v(...p).sub(a),l=d.length(),at=length;length+=l;return {a,d:d.divideScalar(l||1),l,at,q:new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d))}});
  n??=Math.max(3,Math.round(length*1.25));for(let k=0;k<n;k++)parcels.push({legs,length,r,tint:new T.Color(tint),k:k/n,speed:.5/Math.max(1,length),only,kind,rank:(k*.618034+.2)%1})
 }
 function route(points,mat,r,tint=0xacddd2,only=0,kind){run(points,r,mat);stream(points,r,tint,undefined,only,kind)}
 const plantParts=await plantModel;const kit=plantParts&&modelKit(plantParts);
 const plainGround=box(0,-.41,0,200,.24,200,base);plainGround.renderOrder=85;box(0,-.12,0,kit?12.24:12.4,.42,kit?6.34:6.5,cement).renderOrder=12;box(0,.08,2.94,12,.03,.12,brass);
 group=groups[0];tank(-4.55,.9,2.2,1.7,1,brown);if(!kit)for(let i=0;i<14;i++)box(-5.38+i*.13,1.02,.68,.04,.09,1.02,steel).rotation.x=-.17;
 label('INLET',-4.55,1.5,1,1.3);
 await step('inlet');
 group=groups[1];const x=-1.4,made=await reactorModel;
 const start=Math.PI*.45,arc=Math.PI*1.26;
 function jacket(y,r,h,angle,sweep,mat){return mesh(new T.CylinderGeometry(r,r,h,80,1,true,angle,sweep),mat,x,y,0)}
 if(!made){
 cyl(x,.22,0,1.52,.3,cement);
 jacket(2.01,1.25,3.45,start,arc,shell);
 const closed=jacket(2.01,1.25,3.45,start+arc,2*Math.PI-arc,shell);solids.push(closed);
 for(const y of [.43,1.5,2.6,3.68]){jacket(y,1.28,.065,start,arc,steel);solids.push(jacket(y,1.28,.065,start+arc,2*Math.PI-arc,steel))}
 cyl(x,3.85,0,.43,.35,shell,1.27);cyl(x,4.08,0,.44,.12,steel);
 cyl(x,.65,0,1.19,.49,sludge)
 }
 const grain=made?granules(x):new T.InstancedMesh(new T.IcosahedronGeometry(1,0),sludge,360);if(!made){const transform=new T.Object3D();
 for(let i=0;i<360;i++){const a=rand()*6.28,r=Math.sqrt(rand())*1.12;transform.position.set(x+r*Math.cos(a),.86+rand()*.19,r*Math.sin(a));transform.scale.setScalar(.048+rand()*.06);transform.updateMatrix();grain.setMatrixAt(i,transform.matrix)}}group.add(grain);
 if(!made){
 for(const offset of [-.55,0,.55]){const hood=cyl(x+offset,2.82,.05,.1,.46,steel,.33);hood.scale.z=2;pipe([x+offset,3.06,.05],[x+offset,3.35,.05],.06,brass)}
 for(const s of [-1,1])pipe([x-1.27,.4,.24+s*.17],[x-1.27,3.97,.24+s*.17],.031,steel);
 for(let i=0;i<15;i++)pipe([x-1.27,.49+i*.23,.07],[x-1.27,.49+i*.23,.41],.026,brass)
 }
 label('UASB',x,4.56,0,1.5);
 await step('uasb');
 group=groups[2];tank(1.8,.5,2.65,2.3,1.05,water);
 if(!kit)for(const z of [-.42,.46,1.35]){pipe([.64,1.07,z],[2.95,1.07,z],.042,steel);for(let j=0;j<6;j++)cyl(.85+j*.36,1.04,z,.095,.055,dark)}
 if(!kit)for(const xx of [.51,3.09]){for(const z of [-.7,.5,1.7])pipe([xx,1.05,z],[xx,1.52,z],.027,brass);pipe([xx,1.51,-.7],[xx,1.51,1.7],.027,brass)}
 label('AERATION',1.8,2.12,.5,1.85);
 await step('aeration');
 group=groups[3];let rotor,axle;if(!kit){box(-.4,.14,-2.18,1.86,.18,.94,dark);box(-.4,.54,-2.63,1.86,.83,.07,shell);solids.push(box(-.4,.98,-2.18,1.86,.08,.94,shell),box(-.4,.55,-1.73,1.86,.82,.07,shell));for(let j=0;j<13;j++)solids.push(box(-1.19+j*.13,.58,-1.67,.057,.52,.045,steel));
 axle=pipe([-1.14,.48,-2.16],[.31,.48,-2.16],.08,steel);for(let j=0;j<4;j++){cyl(-1+j*.2,.55,-2.2,.105,.43,teal);cyl(-1+j*.2,.79,-2.2,.113,.06,steel)}
 rotor=cyl(.1,.5,-2.19,.25,.46,brass);rotor.rotation.z=Math.PI/2;for(let j=0;j<8;j++){const a=j*Math.PI/4;pipe([-.14,.50+Math.cos(a)*.24,-2.19+Math.sin(a)*.24],[.32,.50+Math.cos(a)*.24,-2.19+Math.sin(a)*.24],.024,dark)}
 movers.add(rotor);movers.add(axle)}
 else{rotor=kit.turn('rotor-D',groups[3],[-.165,.5,-2.19]);rotor.position.set(-.165,.5,-2.19);axle=rotor;movers.add(rotor)}
 dynamic.push(()=>{rotor.rotation.x=axle.rotation.x=live.clock.gas*2});
 (made?stream(plantLines.gas.path,.077,0xffc94a,undefined,1,'gas'):route(plantLines.gas.path,brass,.077,0xffc94a,1,'gas'));label('BIOGAS ENGINE',-.4,1.62,-2.18,1.9);
 group=groups[4];tank(3.2,-1.95,2,1.03,.58,sludge);label('DRYING BED',3.2,1.1,-1.95,1.6);if(!kit)run([[2.95,.5,-.5],[3.1,.5,-.98],[3.1,.7,-1.95]],.07,dark);
 group=groups[5];if(!kit){mesh(new T.CylinderGeometry(.74,.74,1,60,1,true,start,arc),cement,4.75,.58,.7);solids.push(mesh(new T.CylinderGeometry(.74,.74,1,60,1,true,start+arc,2*Math.PI-arc),cement,4.75,.58,.7));cyl(4.75,.22,.7,.69,.16,cement);pipe([4.74,.39,.7],[4.74,.94,.7],.085,teal);for(let j=0;j<6;j++)cyl(4.74,.43+j*.074,.7,.12,.026,steel);route(plantLines.toOutlet.path,teal,.095,0x9fe3d6)}else stream(plantLines.toOutlet.path,.085,0x9fe3d6);label('OUTLET',4.75,1.7,.7,1.1);
 group=groups[0];made?stream(plantLines.feed.path,.085,0x9a6a38):route(plantLines.feed.path,teal,.085,0x9a6a38);
 group=groups[1];made?stream(plantLines.overflow.path,.105,0x8f9a58):route(plantLines.overflow.path,teal,.105,0x8f9a58);
 group=groups[0];
 if(!kit)for(let j=0;j<11;j++){const bar=box(-5.33+j*.153,.66,1.07,.043,.69,.045,steel);bar.rotation.x=-.32}
 group=groups[2];if(!kit)for(let j=0;j<3;j++){const z=-.28+j*.68;pipe([.69,.47,z],[2.94,.47,z],.048,teal);for(let k=0;k<7;k++)cyl(.85+k*.31,.52,z,.073,.055,dark)}
 group=groups[4];if(!kit)for(let j=0;j<3;j++)box(3.2,.24+j*.087,-1.95,1.9,.075,.96,[base,cement,sludge][j]);
 if(!kit)pipe([2.32,.17,-1.64],[4.18,.17,-1.64],.051,teal);
 await step('units');
 batchStations(groups,pickables,solids,movers);
 const opened=[];if(made)fitReactor();if(kit)fitPlant();
 // The merged station shells never change local transforms. Rotors remain live.
 scene.matrixAutoUpdate=false;
 for(const group of groups){
  group.updateMatrix();group.matrixAutoUpdate=false;
  for(const mesh of group.children)if(!movers.has(mesh)&&mesh.isMesh){
   mesh.updateMatrix();mesh.matrixAutoUpdate=false
  }
 }
 await step('batch');
 const oldSurfaces={floor:-.28,dirt:.42,moss:.3,runs:.55};if(kit)kit.finishes.forEach(m=>aged(m,{...oldSurfaces,rust:.42,pools:.3}));aged(cement,{...oldSurfaces,pools:.3});aged(steel,{...oldSurfaces,rust:.6});aged(shell,{...oldSurfaces,rust:.5});
 solids.forEach(m=>m.visible=false);const core=new Set(scene.children);let skyTurn,early;
 const chosen=o=>document.querySelector(`[data-option="${o}"]`).classList.contains('active');
 // Where the camera rests. On a wide screen the tanks and the board at the right edge are whole.
 const REST=innerWidth<760?{x:0,dist:14}:{x:.5,dist:14.8};
 // As soon as the card is awake: the maps, the sky light and the finishes, so that what is shown
 // early already looks as it will; then the plant itself. What else is being built waits for it.
 let sight=null;const unveil=()=>sight??=(async()=>{
 await card;if(!begin())return false;
 renderer.shadowMap.enabled=tier.shadows;renderer.shadowMap.type=T.PCFSoftShadowMap;deepShadow(renderer);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 if(plantParts)await packMaps(renderer,plantParts.maps);if(made)await packMaps(renderer,made.maps);await step('packed');
 skyTurn=ahead(()=>environment(renderer,scene,{intensity:.62}));
 for(const o of scene.children)if(o.isLight)core.add(o); // the light of the sky is part of every shader
 premiumSurfaces({traverse:f=>core.forEach(o=>o.traverse(f))},tier,renderer);await step('early');
 early=earlyLook({renderer,scene,camera,view,canvas,active:()=>chosen(1)||chosen(2),flat:diagram,at:[REST.x,1.25,0],far:a=>REST.dist*Math.max(1,1.52/a),yaw:innerWidth<760?-.14:.18,pitch:.45,pixels:tier.pixels});
 early.add(o=>o===plainGround||!core.has(o));return true
 })();
 const aside=async name=>{await step(name);if(up)await unveil()};if(up&&!await unveil())return;
 // Loose granules on the bed: dark, wet and slightly different from each other.
 function granules(cx){
  const o=new T.Object3D(),tint=new T.Color(),count=tier.detail>=.9?620:360;
  const lump=detail=>{const shape=new T.IcosahedronGeometry(1,detail),p=shape.attributes.position,n=shape.attributes.normal,q=new T.Vector3();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).normalize();const k=1+.13*Math.sin(q.x*4.1+q.y*2.7)+.1*Math.cos(q.z*5.3-q.x*3.1);p.setXYZ(i,q.x*k,q.y*k*.86,q.z*k);n.setXYZ(i,q.x,q.y,q.z)}return shape},near=lump(1),far=lump(0);
  const m=new T.InstancedMesh(near,new T.MeshStandardMaterial({roughness:.42}),count);
  for(let i=0;i<count;i++){const a=rand()*6.283,r=Math.sqrt(rand())*1.15;o.position.set(cx+r*Math.cos(a),.885+rand()*rand()*.17,r*Math.sin(a));o.rotation.set(rand()*6,rand()*6,rand()*6);o.scale.setScalar(.026+rand()*rand()*.055);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tint.setHSL(.06+rand()*.03,.34+rand()*.2,.022+rand()*rand()*.085))}
  m.castShadow=m.receiveShadow=true;return sized(m,level=>level==='s'||level==='l'?far:near,{radius:1.1})
 }
 function fitReactor(){
  const a=baked(made.maps.a,{repeat:22}),b=baked(made.maps.b,{repeat:24}),glass=clearPanel(),of={A:a,B:b,glass};
  // POME enters below the sludge: the pipes that spread it stand on the floor of the reactor.
  {const p=made.shapes['shell-B'].attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.5&&p.getY(i)<1.1&&Math.hypot(p.getX(i),p.getZ(i))<1.1)p.setY(i,p.getY(i)-SINK)}
  for(const [name,unit] of [['shell-A',1],['shell-B',1],['front-A',1],['front-B',1],['glassrail-B',1],['glass-glass',1],['feed-B',0],['gas-B',3]]){
   const m=new T.Mesh(made.shapes[name],of[name.split('-')[1]]);m.name=name;m.position.x=x;m.castShadow=m.receiveShadow=name!=='glass-glass';
   groups[unit].add(m);if(name.startsWith('front'))solids.push(m);if(name.startsWith('glass'))opened.push(m);
   if(name==='glass-glass')m.renderOrder=3;else pickables.push(m)
  }
 }
 // The walls that come off, the red cut edges and the clear panels follow the section button.
 function fitPlant(){
  for(const [name,unit] of [['u0-C',0],['u0-D',0],['u2-C',2],['u2-D',2],['u3-C',3],['u3-D',3],['u4-C',4],['u4-D',4],['u5-C',5],['u5-D',5],['f0-C',0],['f2-C',2],['f3-C',3],['f3-D',3],['f4-C',4],['f5-C',5],['f5-D',5]]){
   const m=kit.part(name,groups[unit]);pickables.push(m);if(name[0]==='f')solids.push(m)
  }
  for(const n of ['cut-C','cut-D'])opened.push(kit.part(n,scene));const g=kit.part('glass-glass',scene);g.castShadow=g.receiveShadow=false;g.renderOrder=3;opened.push(g)
 }
 group=scene;const leaf=windify(new T.MeshStandardMaterial({color:0x506a43,roughness:.78}),{strength:.006,base:1.6});
 const nature=await natureModel;
 const people=await peopleKit(renderer,crewModel),world=await populateInSteps(aside,scene,{steel,brass,cement,dark,base,leaf,nature,people});dynamic.push(world.animate);
 await aside('crew');
 dynamic.push(t=>live.step(t));
 const flows=reactorProcess(scene,{bare:!made,plain:!kit,x,steel,brass,dark,teal,cement,world,isCut:()=>cut,tier,live});dynamic.push(flows.update);
 const plume=methanePlume(scene,{sites:[[x+1,4.35,-.1,.2],[x+1.25,4.3,.15,.2],[x+1.1,4.4,-.35,.2]]});dynamic.push(t=>plume.step(t,Math.min(1,live.now.escape/1.25)));
 await aside('flows');
 const scenery=await reactorSceneryInSteps(aside,scene,{steel,brass,dark,cement,teal,tier,kit,nature,emit:e=>world.emit(e)});dynamic.push(scenery.update);
 await step('scenery');if(!await unveil())return;
 // The pictures of the trees and the people may still be on their way. The rest does not wait for them.
 const painted=(async()=>{await nature?.painted;await people?.paint?.(renderer)})();
 const weather=shiftWeather(scene,sun,rim,scenery,flows);dynamic.push(weather.update);
 await step('weather');
 dynamic.push(processDetail(scene,scenery.recovery,world,{bare:!made,plain:!kit,steel,brass,dark,teal}));

 await step('detail');
 skyTurn();await step('sky');
 // Premium finish: normal-mapped relief, sharper texture filtering, contact shadows under equipment.
 premiumSurfaces(scene,tier,renderer);
 await step('surfaces');
 contacts(scene,[[-4.55,.094,.9,2.9,2.4],[-1.4,.094,0,3.6,3.6],[1.8,.094,.5,3.3,3],[-.4,.094,-2.18,2.6,1.6],[3.2,.094,-1.95,2.7,1.7],[4.75,.094,.7,2.1,2.1],
  [-8.55,-.27,-.4,3.4,2],[7.55,-.27,-1.75,2.9,2.2],[8.45,-.27,1.75,2.4,2.4]],.42);
 // Splashes around the screen, the sampling points and the outlet mirror the sky.
 if(tier.detail>=.7)damp(scene,[[-4.7,.096,2.25,1.5,.7,.1],[-3.35,.096,1.9,.9,.6,-.4],[1.5,.096,2.42,1.9,.6,.05],[4.75,.096,2.15,1.2,.7,.2],[-.3,.096,2.05,.8,.5,.5]],.55);
 await step('contacts');
 // Fine hardware that appears only when zoomed in: bolt rings, pipe flanges, name plates.
 const flanges=[];for(const [a,b,r] of pipeSegs){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=Math.hypot(...d);if(len<.45||r<.04)continue;const axis=Math.abs(d[1])>Math.abs(d[0])&&Math.abs(d[1])>Math.abs(d[2])?'y':Math.abs(d[0])>Math.abs(d[2])?'x':'z';for(const k of [.08,.92])flanges.push([a[0]+d[0]*k,a[1]+d[1]*k,a[2]+d[2]*k,r*1.45,axis])}
 const details=hardware(scene,{
  rings:[...(made?[]:[.43,1.5,2.6,3.68].map(y=>({x,y,z:0,r:1.3,n:56,a0:start,sweep:arc})).concat({x,y:4.15,z:0,r:.42,n:16,vertical:true,s:.014},{x,y:.38,z:0,r:1.5,n:40,vertical:true,s:.018})),...(kit?[]:[{x:4.75,y:1.09,z:.7,r:.75,n:26,a0:start,sweep:arc,vertical:true,s:.013}])],
  flanges,
  plates:[{title:'R-101 UASB',sub:'1,200 m³ · 35 °C',at:[-1.4,.3,1.535],w:.34},{title:'T-201 AERATION',sub:'DO 2 mg/L',at:[3.185,.62,.5],ry:Math.PI/2,w:.34},{title:'T-001 INLET',sub:'POME 80 °C',at:[-5.715,.62,.9],ry:-Math.PI/2,w:.34},{title:'G-401 GENSET',sub:'biogas · 400 V',at:kit?[.2,.15,-1.757]:[.36,.25,-1.7],w:.3},{title:'P-501 OUTLET',sub:'to reuse / drain',at:[5.5,kit?.66:.45,.7],ry:Math.PI/2,w:.3}]});
 await step('hardware');
 const harvestLOD=nature&&crownLOD(scene,world.harvestPalms,nature.palm(1,{height:2.6,seed:5}),nature.palmMaterial(1,{tone:.78}),true);
 // The palms are read before the view starts to leave out the ones behind the camera.
 const shade=plantShade(scene,{palms:[...scenery.palms,...world.backdropTrees,world.harvestPalms],lamps:[-18,-12,-6,0,6,12,18].map(x=>[x,7]),sun:sun.position.clone().sub(sun.target.position).normalize()});
 const visibility=plantVisibility(flows,[...scenery.palms,...details.children.filter(o=>o.isInstancedMesh),nature?null:world.harvestPalms,...world.backdropTrees],sun,occluders,()=>cut);
 await step('visibility');
 for(const obj of scene.children)if(obj.material?.uniforms?.zen)obj.renderOrder=99;
 stream(scenery.airMain,.055,0xe9f6ff,undefined,0,'air');stream(plantLines.out.path,.07,0x9fe3d6,undefined,0,'left');
 for(const [k,c] of [['hotFeed',0xffa36a],['coolFeed',0xc98a55],['gasStore',0xffc94a],['gasClean',0xffc94a],['gasEngine',0xffe27a],['gasFuel',0xffe27a],['oil',0xffb040],['polish',0x9fe3d6],['permeate',0xbfeaff],['reject',0xa7b79a]])stream(plantLines[k].path,plantLines[k].r,c,undefined,2,/^gas/.test(k)?'gas':k==='permeate'?'reuse':'water');
 const parcelMesh=new T.InstancedMesh(new T.CylinderGeometry(1.03,1.3,1,18,1,true),new T.MeshStandardMaterial({color:0xffffff,emissive:0x3c3c3c,roughness:.32,side:T.DoubleSide}),parcels.length);
 parcels.forEach((p,i)=>parcelMesh.setColorAt(i,p.tint));parcelMesh.castShadow=false;parcelMesh.frustumCulled=false;scene.add(parcelMesh);
 const pv=new T.Vector3(),pm=new T.Matrix4(),ps=new T.Vector3(),matrices=parcelMesh.instanceMatrix;
 matrices.setUsage(T.DynamicDrawUsage);
 dynamic.push(t=>{
  // Gas rings follow the methane that is caught; the last pipes follow how much water is used again.
  const share={water:1,air:1,gas:live.now.caught/.9,reuse:live.now.reuse/.5,left:mode.integrated?(1-live.now.reuse)/.5:1};
  for(let i=0;i<parcels.length;i++){
   const p=parcels[i],here=(!p.only||p.only===(mode.integrated?2:1))&&p.rank<share[p.kind],d=(((p.kind==='air'?t:p.kind==='gas'?live.clock.gas:live.clock.water)*p.speed+p.k)%1)*p.length;
   let j=p.legs.length-1;while(j&&p.legs[j].at>d)j--;
   const leg=p.legs[j],u=d-leg.at,end=Math.min(1,u/.07,(leg.l-u)/.07);
   pv.copy(leg.a).addScaledVector(leg.d,u);const s=here?p.r*Math.max(.001,end):.0001;
   pm.copy(leg.q).scale(ps.set(s,s*1.7,s)).setPosition(pv).toArray(matrices.array,i*16)
  }
  matrices.needsUpdate=true
 });
 await step('pipes');
 const molecules=view.querySelector('[data-command=molecules]');legend(view.querySelector('.reactor-frame'),{open:false});
 const descriptions=[
  'Inlet and bar screen · Hot raw POME (about 80 °C, COD typically around 50,000 mg/L) pours in from the mill. The bars catch fibre and shell, and the operator rakes them into the skip. Oil floats as droplets, while water, dissolved organics (COD) and ammonium flow on to the reactor.',
  'UASB reactor · Feed rises through a bed of microbial granules. Organic matter is broken down to acetate, and methanogens turn the acetate into CH₄ + CO₂ with a trace of H₂S. The bubbles lift some granules; the hoods separate the gas, and partly treated water overflows the top weir.',
  'Aeration basin · Floor diffusers release fine air bubbles. With the dissolved O₂, bacterial flocs oxidise the remaining organics to CO₂ + H₂O and nitrify ammonium (NH₄⁺) to nitrate (NO₃⁻). The bubbles also keep the flocs circulating.',
  'Biogas engine · Captured biogas burns with air: CH₄ + 2O₂ → CO₂ + 2H₂O. The crankshaft turns the generator, which sends electricity along the cable to the mill grid. The exhaust leaves through the stack.',
  'Sludge drying bed · Waste sludge is spread over sand and gravel. Water drains to the underdrain or evaporates, and the cracked cake is shovelled out for composting. Check sludge quality before any land use.',
  'Outlet chamber · Treated water spirals towards the draw-off strainer while the last flocs settle out. Whether it can be discharged or reused depends on verified effluent quality (BOD, COD and suspended solids).'];
 const caption=view.querySelector('.reactor-caption');
 const mode={integrated:false},homeCaption=()=>mode.integrated?'Integrated recovery · UASB, aeration and resource recovery':'UASB section · aerobic basin';
 const targets=[[-4.55,.85,.9],[x,1.96,0],[1.8,.91,.5],[-.4,.7,-2.18],[3.2,.55,-1.95],[4.75,.76,.7]];
 const front=()=>innerWidth<760?-.14:.18;/* on a phone the laboratory roof would fill a corner */
 let yaw=front(),pitch=.45,dist=REST.dist,cy=yaw,cp=.45,cd=dist,goal=v(REST.x,1.25,0),focus=goal.clone(),cut=true,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,drag=null,vis=false,last=0,t=0;
 const ray=new T.Raycaster();
 function home(){visitor.setMode('orbit');caption.textContent=homeCaption();select.value='';goal.set(REST.x,1.25,0);dist=REST.dist;yaw=front();pitch=.45}
 // Each inspection frames the actual machinery without selecting another process stage.
 const recoveryViews=[
  ['Heat exchanger & cooling tower',[-7.58,.5,2.35],3.92,-.45,'Heat recovery · Follow the orange feed through the exchanger plates and the cooling circuit to the guarded fan.'],
  ['Technical CPO',[-5,.52,-1.25],3.72,-.75,'Technical CPO · Recovered oil collects in the orange tank. Read its graduated level strip.'],
  ['Gas holder & scrubber',[-3.36,.97,-3.9],5.92,-.44,'Biogas conditioning · The holder buffers production. The scrubber removes hydrogen sulphide before gas utilisation.'],
  ['BioCNG cylinders',[3.89,.12,-3.95],3.81,.16,'BioCNG · The compressor sends upgraded gas to the cylinder rack. Green indicators show the filling sequence.'],
  ['Membrane skid',[6.87,.18,.18],3.45,-.135,'Water polishing · Follow the membrane headers and pressure gauge. Reuse depends on the measured water quality.'],
  ['Screw press & co-compost',[6.73,.12,-3.8],4.8,3.02,'Solids recovery · The screw press separates water from solids. The turner mixes cake with empty fruit bunches for composting.'],
  ['Reuse tank',[8.45,.84,1.75],4.65,.56,'Reuse tank · The sight glass indicates stored polished water available for suitable mill uses.']
 ];
 function inspect(i){view.querySelector('.chem-legend').open=false;if(i===''){home();return}
  if(i>=units.length){
   const item=recoveryViews[i-units.length];if(!mode.integrated||!item)return;
   visitor.setMode('orbit');select.value=String(i);goal.set(...item[1]);dist=item[2];yaw=item[3];pitch=[.76,.79,.92,1.04,.65,1.18,.44][i-units.length];caption.textContent=item[4];return
  }
  yaw=.18;pitch=.45;visitor.setMode('orbit');select.value=String(i);caption.textContent=descriptions[i];goal.set(...targets[i]);dist=i===1?7.2:6;units[i].dispatchEvent(new Event('click'))}
 select.onchange=()=>inspect(select.value===''?'':Number(select.value));
 function zoom(delta){dist=T.MathUtils.clamp(dist+delta,3.4,34)}
 function updateMotion(){motion.textContent=paused?'Resume flow':'Pause flow'}
 function pick(u,v){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const hit=ray.intersectObjects(pickables,false).find(h=>h.object.visible);if(hit)inspect(hit.object.parent.userData.id)}
 const orbit=(dx,dy)=>{yaw-=dx;pitch=T.MathUtils.clamp(pitch+dy,.11,1.4)};
 const visitor=explore(view,canvas,camera,world,orbit,pick,()=>toggle.click(),zoom);
 await step('controls');
 // Play as a worker: tools, talking crew, clickable labels, sound.
 const play=reactorPlay({scene,camera,canvas,viewport:view.querySelector('.reactor-frame'),world,visitor,flows,scenery,isIntegrated:()=>mode.integrated});
 await step('play');
 const UNIT_INFO=['inlet','uasb','aeration','biogas engine','drying bed','outlet'];
 updateMotion();view.querySelector('.reactor-controls').onclick=e=>{switch(e.target.dataset.command){case 'home':home();break;case 'in':zoom(-1);break;case 'out':zoom(1);break;case 'motion':paused=!paused;updateMotion();break;case 'molecules':{const on=molecules.getAttribute('aria-pressed')!=='true';molecules.setAttribute('aria-pressed',String(on));flows.chem.show(on);view.querySelector('.chem-legend').hidden=!on;break}case 'section':budget.refreshShadows();cut=!cut;solids.forEach(m=>m.visible=!cut);opened.forEach(m=>m.visible=cut);toggle.setAttribute('aria-pressed',String(cut));break}};
 solids.forEach(m=>m.visible=false);
 const trail=trails(scene,camera),glow=partGlow(scene),shiftView=viewShift(camera);
 await step('glow');
 // Signs keep a readable size: larger from far away, smaller up close, never on top of each other.
 let pins=()=>[];const board=signs({scene,camera,blocks:[new T.Box3(v(-2.65,.3,-1.25),v(-.15,4.1,1.25))],keep:()=>pins()});let signsOn=true;const readSigns=(dt,walking)=>board.update(dt,{w,h,on:signsOn&&!first.on,walking});
 await step('signs');
 dynamic.forEach(fn=>fn(0));harvestLOD?.(camera,false);early.add(undefined,painted);
 const adventure=createAdventure({view,canvas,scene,camera,renderer,visitor,play,integrated:()=>mode.integrated,toggle,molecules,environment:()=>({day,sun,rim,flows,scenery,budget,details,getTier:()=>tier})});
 await step('adventure');
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:0}};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);if(visitor.isWalking())visitor.look(dx*.009,dy*.007);else orbit(dx*.009,dy*.007);drag.x=e.clientX;drag.y=e.clientY};
 canvas.onpointercancel=()=>drag=null;canvas.onpointerup=e=>{if(drag&&drag.moved<6&&document.pointerLockElement!==canvas){const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
  if(incident.active){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);incident.tap(ray)}
  else if(peel.active){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);peel.tap(ray)}
  else if(ride.active){}
  else if(tour.active||recovery.active){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const hit=ray.intersectObjects(pickables,false).find(h=>h.object.visible);if(hit)(tour.active?tour:recovery).tap(hit.object.parent.userData.id)}
  else if(!play.handleClick(u,v)){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const hit=ray.intersectObjects(pickables,false).find(h=>h.object.visible);if(hit){const id=hit.object.parent.userData.id;if(visitor.isWalking())play.showInfo(UNIT_INFO[id]);else inspect(id)}}}drag=null};
 // The wheel scrolls the page until the model has been selected, so nobody gets stuck on it.
 canvas.onwheel=e=>{if(document.activeElement!==canvas&&!document.fullscreenElement)return;e.preventDefault();zoom(Math.sign(e.deltaY)*.6)};
 pinch(canvas,k=>{if(!visitor.isWalking())dist=T.MathUtils.clamp(dist/k,3.4,34)});
 canvas.onkeydown=e=>{const actions={ArrowLeft:()=>yaw-=.13,ArrowRight:()=>yaw+=.13,ArrowUp:()=>pitch=Math.min(1.4,pitch+.1),ArrowDown:()=>pitch=Math.max(.11,pitch-.1),'+':()=>zoom(-1),'-':()=>zoom(1),Home:home};if(actions[e.key]){e.preventDefault();actions[e.key]()}};
 // One 3D plant serves both recovery pathways; the integrated one adds the poster's resource-recovery units.
 const shift=fieldShift({view,canvas,world,scene,visitor,weather,play,adventure,mode,camera});
 await step('shift');
 const tour=stageTour({view,trail,glow,visitor,play,chem:flows.chem,integrated:()=>mode.integrated,home,labels:on=>{signsOn=on;board.soon()},isPaused:()=>paused,setPaused(v){paused=v;updateMotion()},camera(s){goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch}});
 await step('tour');
 const recovery=recoveryTrail({view,trail,glow,visitor,play,home,integrated:()=>mode.integrated,values:()=>window.values(),labels:on=>{signsOn=on;board.soon()},camera(s){goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch}});
 await step('recovery');
 const incident=routeShift({view,scene,world,visitor,play,home,route:()=>mode.integrated?'recovery':'uasb',labels:on=>{signsOn=on;board.soon()},camera(s){goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch}});
 await step('incident');
 const aimAt=s=>{goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch};
 // A prediction beside the sliders shows the place where the answer can be seen.
 const LOOKS={flow:{at:[-3.1,1.2,.5],dist:7.6,yaw:.1,pitch:.42},cod:{at:[-3.6,1.1,.6],dist:6.6,yaw:.05,pitch:.52},out:{at:[2.9,.8,.6],dist:6.9,yaw:.12,pitch:.72},capture:{at:[-.95,2.5,-.8],dist:9,yaw:.32,pitch:.3}};
 addEventListener('pome-look',e=>{if(view.hidden||visitor.isWalking()||liveHeld())return;const s=LOOKS[e.detail];if(s){visitor.setMode('orbit');aimAt(s)}else home()});
 const peel=openReactor({view,scene,trail,made,grain,root:groups[1],visitor,play,home,chem:flows.chem,camera:aimAt,labels:on=>{world.tags(on&&view.querySelector('.tags')?.getAttribute('aria-pressed')!=='false');signsOn=on;board.soon()},setOpen:flows.setOpen,ensureCut:()=>{if(cut)return null;toggle.click();return()=>toggle.click()},refresh:()=>budget.refreshShadows()});
 const ride=dropletRide({view,scene,world,eye:camera,visitor,play,home,setPaused(v){paused=v;updateMotion()},isPaused:()=>paused,ensureCut:()=>{if(cut)return null;toggle.click();return()=>toggle.click()},camera:aimAt,labels:on=>{world.tags(on&&view.querySelector('.tags')?.getAttribute('aria-pressed')!=='false');signsOn=on;board.soon()}});
 const versus=sideBySide({view,canvas,renderer,main:scene,made,kit,nature,tier:()=>tier,sound:play.sound,visitor});
 liveHeld=()=>incident.active||adventure.active||versus.active||shift.open;
 lookTools(view,[peel.button,ride.button,versus.button]);lightTools(view,id=>day.set(id));await step('look');
 learnTools(view.querySelector('.reactor-controls'),[tour.button,recovery.button,incident.button,skillsButton()]);incident.prepare(['uasb','recovery']);glow.prepare([...tour.glowList,...recovery.glowList]);
 await step('glow2');
 const lit=roomLight(renderer);await step('light');const labFront=await labFile;const doorMaps=labFront&&packMaps(renderer,labFront.maps);const lab=laboratory({model:await labModelInSteps(step,scene,lit,labFront),scene,world,view,canvas,camera,visitor,play,shift,adventure});
 await step('lab');
 function sync(){const is=o=>document.querySelector(`[data-option="${o}"]`).classList.contains('active'),integrated=is(2),active=is(1)||integrated;if(!active||mode.integrated!==integrated){tour.refresh();peel.refresh();ride.close(false)}if(!active)versus.close(false);recovery.sync(active&&integrated);if(!active)incident.close(false);if(!active||mode.integrated!==integrated)adventure.close();if(!active)visitor.stop();view.hidden=!active;shift.sync(active);diagram.style.display=active||panel.dataset.ponds3d?'none':'';
  if(mode.integrated!==integrated){mode.integrated=integrated;
   if(integrated)recoveryViews.forEach(([title],j)=>select.add(new Option(title,units.length+j)));
   else{
    if(select.value!==''&&Number(select.value)>=units.length)home();
    while(select.options.length>units.length+1)select.remove(select.options.length-1)
   }
   incident.sync();scenery.setIntegrated(integrated);world.setIntegrated(integrated);budget.refreshShadows?.()}if(!select.value)caption.textContent=homeCaption()}
 for(const o of [1,2])new MutationObserver(sync).observe(document.querySelector(`[data-option="${o}"]`),{attributes:true,attributeFilter:['class']});
 new IntersectionObserver(es=>{vis=es.at(-1).isIntersecting;if(!vis&&!view.getBoundingClientRect().height)visitor.stop()}).observe(canvas);
 let w=0,h=0;
 const meter=document.createElement('small');meter.style.cssText='display:inline-block;min-width:8ch;font-variant-numeric:tabular-nums';meter.title='Rendered frames per second';view.querySelector('.reactor-controls').append(meter);tidyTools(view,visitor);
 await step('sync');
 const qualitySelect=view.querySelector('[data-quality]');qualitySelect.value=savedChoice();
 function applyTier(name){tierName=name;tier=TIERS[name];const shadowType=tier.cheapShadows?T.PCFShadowMap:T.PCFSoftShadowMap,recompile=renderer.shadowMap.enabled!==tier.shadows||renderer.shadowMap.type!==shadowType;renderer.shadowMap.enabled=tier.shadows;renderer.shadowMap.type=shadowType;sun.castShadow=tier.shadows;flows.chem.setDensity(tier.molecules);budget.setCap(tier.pixels);budget.refreshShadows();
  if(recompile){scene.traverse(m=>{if(m.material)m.material.needsUpdate=true});if(ready)warmShaders(renderer,scene,camera)}qualitySelect.options[0].textContent=savedChoice()==='auto'?'Auto ('+tier.label+')':'Auto'}
 let ready=false;
 // Keep the selected tier, full particle paths and native pixel budget during play.
 const budget=frameBudget(renderer,fps=>{const value=fps+' FPS';if(meter.textContent!==value)meter.textContent=value},{cap:tier.pixels});
 qualitySelect.onchange=()=>{saveChoice(qualitySelect.value);applyTier(resolveTier(qualitySelect.value));hd.refresh()};applyTier(tierName);
 await step('tier');
 const hdBadge=document.createElement('span');hdBadge.className='hd-badge';hdBadge.textContent='HD';hdBadge.hidden=true;view.querySelector('.reactor-frame').append(hdBadge);
 const hd=hdZoom({refit:2.5,budget,chem:flows.chem,sun,flows,details,getTier:()=>tier,near:8.2,far:10.5,onChange:on=>{hdBadge.hidden=!on}});
 await step('hd');
 // The lamps along the road, at the places where reactor-scenery.mjs puts them.
 const day=dayLight({scene,sun,hemi:scene.children.find(o=>o.isHemisphereLight),sky:scenery.atmosphere,write:v=>{weather.light(v);shade.low(v.low)},turn:d=>{hd.turn(d);shade.turn(d)},lamps:[-18,-12,-6,0,6,12,18].map(x=>[x,2.12,7.48])});day.set(savedLight(),true);
 const first=openingShot({kind:'plant',frame:view.querySelector('.reactor-frame'),canvas,shot:{yaw:-.85,pitch:-.14,far:.42},allowed:tierName!=='lite'});
 // A cold #recovery entry requests shadow invalidation on the first sync.
 sync();
 // Prepare HD geometry and hidden unit shaders ahead of the first walk.
 function fitCanvas(){
  const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;if(w!==width||h!==height){w=width;h=height;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  return true
 }
 function orbitCamera(){
  const dd=cd*Math.max(1,1.52/camera.aspect);
  camera.position.set(focus.x+dd*Math.cos(cp)*Math.sin(cy),focus.y+dd*Math.sin(cp),focus.z+dd*Math.cos(cp)*Math.cos(cy));camera.lookAt(focus)
 }
 const link=millLink({view,camera,door:[-10.5,1.0,-7.6],from:{at:[-9.9,1.9,-6.2],yaw:.30,pitch:.20,dist:9.6},ways:[1,2]});pins=()=>link.boxes();
 const big=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&/^(yard|shell|u\d|f\d|front|cut)\b.*-[A-D]$/.test(o.name))big.push(o)});const show=depthFirst(renderer,scene,big),still=stillScenery(renderer,scene,fixedParts(scene),show);
 // While the camera travels over a large picture, slightly fewer pixels if a whole frame would be late. At rest every pixel is there.
 const edges=edgesOf(renderer);let ease=1,turns=0;
 function swift(){
  if(!edges)return;const on=still.moving>2,ms=budget.stats.gpuMs;
  if(on&&ms&&++turns%12===0)ease=ms>14.1?Math.max(.82,ease-.03):ms<12?Math.min(1,ease+.01):ease;
  edges.scale=on?ease:1
 }
 view.setAttribute('aria-busy','true');early.settle();early.refresh();await painted;await doorMaps;
 try{
  dynamic.forEach(fn=>fn(0));
  const frame=view.querySelector('.reactor-frame');
  // Panels link while the plant’s shaders do: neither needs the other.
  let painted;
  await preparePlant(renderer,scene,camera,flows,tier,()=>{setTimeout(()=>play.sound.prime());/* opening the sound card takes a moment too: do it while the shaders link */painted=rehearsePaint(frame,['.play-hud','.learn-hud','.lab-hud','.lab-chat','.handover','.rotor-stage','.optics','.stage-tour','.open-reactor','.droplet-ride','.side-by-side','.recovery-trail','.route-case'].map(q=>frame.querySelector(q)).concat(shift.preview()),lab.scope).catch(e=>console.warn('Panel rehearsal skipped',e))});
  // Submit the actual overview and its shadow map before enabling movement.
  if(view.isConnected&&!view.hidden&&fitCanvas()){
   orbitCamera();await rehearsePlant(renderer,scene,camera).catch(e=>console.warn('Plant rehearsal skipped',e));
   await adventure.warm().catch(e=>console.warn('Flight rehearsal skipped',e));
   await painted;
   visibility.update(camera,true);show(camera);
   await new Promise(resolve=>setTimeout(resolve,0))
  }
 }finally{const melt=first.start({yaw,pitch,dist}),turned=early.end(melt);w=0;/* the early picture may have resized the canvas */if(turned){first.end();yaw=cy=turned.yaw;pitch=cp=turned.pitch}view.removeAttribute('aria-busy')}
 // A second render list shares the actual models, light sources, shadow maps
 // and environment. Keep all transforms parented to the main scene. Reuse the
 // complete scene for shadow refreshes or whenever the yard is visible.
 const indoor=new T.Scene();
 indoor.environment=scene.environment;indoor.environmentIntensity=scene.environmentIntensity;
 indoor.environmentRotation.copy(scene.environmentRotation);
 indoor.background=scene.background;indoor.fog=scene.fog;
 const actors=new Set(world.roles.map(r=>r.actor.g));
 indoor.children.push(...scene.children.filter(o=>o.isLight||o===lab.root||actors.has(o)));
 doorwayDrawList(scene,camera,lab);
 // Close-up cameras look at a solid interior wall. Keep the actual lab,
 // lighting and environment, skipping the outdoor workers' skeletons.
 const counter=new T.Scene();
 counter.matrixWorldAutoUpdate=false;
 counter.environment=indoor.environment;counter.environmentIntensity=indoor.environmentIntensity;
 counter.environmentRotation.copy(indoor.environmentRotation);
 counter.background=indoor.background;counter.fog=indoor.fog;
 counter.children.push(...indoor.children.filter(o=>o.isLight||o===lab.root));
 const roomScene=()=>renderer.shadowMap.needsUpdate?scene:indoor;
 ready=true;last=performance.now();
 function frame(now){requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.07,(now-last)/1000));last=now;
 if(lab.intake.active&&(adventure.active||view.hidden||shift.open||!visitor.isWalking()))lab.intake.close();
 if(lab.machine.active&&(adventure.active||view.hidden||shift.open||!visitor.isWalking()))lab.machine.close();
 if(lab.scope.active&&(adventure.active||view.hidden||shift.open))lab.scope.close();
 if(!vis||lab.scope.active||view.hidden||document.hidden||window.pomeAway||shift.open){budget.idle();return}
 if(!fitCanvas())return;
 if(budget.tick(now))return;
 if(lab.intake.active){
  lab.inspectTicket(dt);
  const vp=lab.intake.viewport;
  if(vp.z>0&&vp.w>0){
   renderer.setViewport(vp);renderer.setScissor(vp);renderer.setScissorTest(true);
   try{renderer.render(renderer.shadowMap.needsUpdate?scene:counter,lab.intake.cam)}
   finally{renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)}
  }
  budget.end();return
 }
 if(lab.machine.active){
  lab.inspectRotor(dt);drawSmooth(renderer,()=>renderer.render(roomScene(),lab.machine.cam));budget.end();return
 }
 link.begin();if(versus.active){versus.render(dt,w,h);budget.end();return}
 if(adventure.active?!adventure.paused:!paused)t+=dt;const hiddenPlant=!adventure.active&&lab.isolated;
 for(const step of dynamic){
  if(step===flows.update)step(t,hiddenPlant);else step(t)
 }
 if(adventure.active){tour.refresh();peel.refresh();ride.close(false);versus.close(false);recovery.close(false);incident.close(false);if(camera.view?.enabled)camera.clearViewOffset();lab.resetGaze();visibility.restore();world.takeEvents();adventure.render(dt,w,h);budget.end();return}
 if(ride.active)ride.step(dt);focus.lerp(goal,1-Math.exp(-dt*(ride.active?5:9)));const d=dist*Math.max(1,1.52/camera.aspect);
 // Orbit glides toward the requested angle and distance (inertia) instead of snapping.
 const ck=1-Math.exp(-dt*7);cy+=(yaw-cy)*ck;cp+=(pitch-cp)*ck;cd+=(dist-cd)*ck;if(Math.abs(yaw-cy)+Math.abs(pitch-cp)+Math.abs(dist-cd)<6e-5&&focus.distanceToSquared(goal)<1e-9){cy=yaw;cp=pitch;cd=dist;focus.copy(goal)}const film=first.step(dt,{yaw,pitch,dist},visitor.isWalking()||ride.active||peel.active||tour.cover||recovery.cover||incident.cover||lab.isolated||link.arriving);if(film){cy=film.yaw;cp=film.pitch;cd=film.dist}const taken=visitor.isWalking()||ride.active||peel.active||tour.cover||recovery.cover||incident.cover||lab.isolated,came=link.step(dt,{at:goal,yaw,pitch,dist},!!taken);if(came){focus.copy(came.at);cy=came.yaw;cp=came.pitch;cd=came.dist}day.step(dt);
 const walking=visitor.frame(dt);play.update(dt);if(!walking)orbitCamera();shiftView(walking?null:tour.cover||recovery.cover||incident.cover||peel.cover||ride.cover,w,h,dt);if(peel.active)peel.step(dt,camera,w,h);incident.step(t,camera);if(!lab.isolated)readSigns(dt,walking);soaked.value=0;trail.step(t);glow.step(now/1000);lab.update(dt,walking);shift.update(dt);
 if(hiddenPlant&&!lab.isolated)flows.update(t);
 camera.updateMatrixWorld();link.place(w,h,!taken&&!walking&&!first.on);
 hd.update(walking?0:d,walking?visitor.position:focus);
 if(!lab.isolated||renderer.shadowMap.needsUpdate)visibility.update(camera,renderer.shadowMap.needsUpdate,walking?lab.aperture:-1);
 if(harvestLOD&&!lab.isolated)harvestLOD(camera,false);
 const place=lab.isolated?roomScene():scene;swift();drawSmooth(renderer,()=>{if(place===scene)still.draw(camera);else renderer.render(place,camera)});budget.end()}
 canvas.addEventListener('webglcontextlost',()=>{adventure.close();visitor.stop();view.remove();diagram.style.display='';panel.classList.add('reactor-fallback');vis=false;stopped(panel,'lost',document.querySelector('[data-option="2"]')?.classList.contains('active')?'#recovery':'#uasb')});requestAnimationFrame(frame);
 window.pomeStage={station:lab.station};window.pomeCompare=versus.open;
 if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__pome={live,still,plume,day,first,show,peel,ride,versus,adventure,tour,recovery,incident,trail,glow,shade,signs:board.all,lab,shift,weather,renderer,scene,camera,play,visitor,world,hd,flows,details,sun,budget,scenery,mode,frame:()=>{dynamic.forEach(fn=>fn(t));renderer.render(scene,camera)},setT:v=>{t=v}};
}
