import {rehearsePaint} from './process/paint-rehearsal.mjs?v=lab74';
import {stopped} from './process/keep.mjs?v=lab115';
import {populateInSteps} from './process/crew.mjs?v=lab106';
import {explore} from './process/explore.mjs?v=lab99';
import {tidyTools} from './process/toolbar.mjs?v=lab103';
import {graphicsAwake,trustShaders,shaderReport} from './process/swift-start.mjs?v=lab94';
import {arcadeProcess} from './process/arcade-flows.mjs?v=lab102';
import {legend} from './process/molecules.mjs?v=lab102';
import {arcadeScenery,arcadeExtras,arcadeDetails,arcadeWorld} from './process/arcade-scenery.mjs?v=lab106';
import {TIERS,resolveTier,savedChoice,saveChoice,lower,canRaise} from './process/quality.mjs?v=lab59';
import {windify,texture,concrete as concreteCanvas,grass,oilPalm,palmMaterial,environment,rippleNormal,premiumSurfaces,contactShadow} from './process/life.mjs?v=lab102';
import {loadNature} from './process/nature.mjs?v=lab114';
import {loadPeople,peopleKit} from './process/people.mjs?v=lab114';
import {crownLOD} from './process/pond-grove.mjs?v=lab102';
import {inTime} from './process/asset.mjs?v=lab114';
import {deepShadow} from './process/light-cost.mjs?v=lab64';
import {arcadePlay} from './process/play.mjs?v=lab115';
import {river,wakes} from './process/river.mjs?v=lab102';
import {signs} from './process/signs.mjs?v=lab106';
import {aged,weather} from './process/surface.mjs?v=lab70';
import {addWaves} from './process/molecules.mjs?v=lab102';
import {hdZoom,hardware} from './process/hd.mjs?v=lab82';
import {frameBudget} from './process/frame-budget.mjs?v=lab101';
import {smoothEdges,drawSmooth} from './process/smooth-edges.mjs?v=lab105';
import {linkInParts,drawInParts,uploadMaps} from './process/rehearse.mjs?v=lab101';
import {builder} from './process/build-steps.mjs?v=lab101';
import {warmShaders,densityKnob} from './process/warmup.mjs?v=lab59';
import {roleView} from './process/role-view.mjs?v=lab60';
import {gameView} from './process/game-view.mjs?v=lab109';
import {arcadeWeather} from './process/arcade-weather.mjs?v=lab59';
/* GPU mill diorama. Dimensions share a single model-space scale. */
export async function mount(T, host, onPick) {
 const step=builder('arcade',246);
  let tierName=resolveTier(),tier=TIERS[tierName];const growing=inTime(loadNature(tierName==='high'),45e3).catch(()=>null),coming=inTime(loadPeople(tierName==='high'),45e3).catch(()=>null);
  const renderer = trustShaders(new T.WebGLRenderer({antialias:tierName!=='lite',alpha:false,powerPreference:'high-performance'}));graphicsAwake();if(tierName!=='lite')smoothEdges(renderer);
  const canvas = renderer.domElement;
  await step(4);
  renderer.shadowMap.enabled=tier.shadows;
  await step(5);
  renderer.shadowMap.type=T.PCFSoftShadowMap;deepShadow(renderer);
  await step(6);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  await step(7);
  renderer.toneMappingExposure=1.12;
  await step(8);
  canvas.tabIndex=0;
  await step(9);
  canvas.setAttribute('aria-label','Interactive 3D treatment plant');
  await step(10);
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  await step(11);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,190);scene.userData.build='arcade';
  await step(12);
  scene.background=new T.Color(0x243833);
  await step(13);
  scene.fog=new T.FogExp2(0x44574a,.021);
  await step(14);
  const hemi=new T.HemisphereLight(0xddeeff,0x91856c,2.05);scene.add(hemi);
  await step(15);
  const sun=new T.DirectionalLight(0xffdda6,3.15);
  await step(16);
  sun.position.set(-8,12,5);sun.castShadow=true;sun.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);
  await step(17);
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:12,bottom:-12,near:.2,far:38});
  await step(18);
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018;scene.add(sun);
  await step(19);
  const rim=new T.DirectionalLight(0xb4e8ec,1.2);rim.position.set(8,5,-7);scene.add(rim);
  await step(20);
  let seed=1849;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function finish(color,roughness,metalness,kind){
    const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle=color;g.fillRect(0,0,256,256);
    for(let i=0;i<10000;i++){const light=random()>.46;g.fillStyle=light?'rgba(255,249,218,.13)':'rgba(19,27,24,.19)';
      const w=kind==='metal'?1+random()*29:1+random()*3;
      g.fillRect(random()*256,random()*256,w,kind==='metal'?.7:1+random()*2);}
    if(kind==='panel'){for(let i=0;i<256;i+=64){g.fillStyle='#26372e69';g.fillRect(i,0,2,256);g.fillRect(0,i,256,1);g.fillStyle='#d7dfd2';g.fillRect(i+4,5,2,2);}}
    const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,2);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return new T.MeshStandardMaterial({map,roughness,metalness,bumpMap:map,bumpScale:kind==='soil'?.055:.012});
  }
  await step(32);
  const steel=finish('#a4ada9',.35,.66,'metal'), dark=finish('#34463d',.54,.42,'panel'), concrete=finish('#a49e89',.88,.02,'stone'),
    soil=finish('#777d56',.96,0,'soil'),gravel=finish('#908574',.95,0,'soil'), roof=finish('#647b6a',.5,.4,'panel'),
    bark=finish('#78684a',.92,0,'soil'), compost=finish('#7d5c3b',.98,0,'soil');
  await step(35);const N=await growing;
  {const ct=texture(concreteCanvas(tier.texture,{base:'#a49e89'}),{repeat:[2,2]});concrete.map=ct;concrete.bumpMap=ct;concrete.bumpScale=.02;const gt=N?N.ground('turf',16,12):texture(grass(tier.texture),{repeat:[10,8]});soil.map=gt;soil.bumpMap=N?null:gt;if(N)soil.color.copy(N.tint.turf);else soil.color.set(0xd9dcc8);}
  await step(36);
  const solid=(color,roughness=.52,metalness=.2)=>new T.MeshStandardMaterial({color,roughness,metalness});
  await step(37);
  const brass=solid(0xd8a24e), teal=solid(0x50857c), red=solid(0xb85035), leaf=windify(solid(0x466938,.85,0),{strength:.02,base:1.1});leaf.side=T.DoubleSide;
  await step(38);
  const units={}, targets={}, movers=[],waters=[],covers=new Set();let cut=false;
  await step(39);
  let currentUnit='', parent=scene;
  function unit(id,x,y,z){currentUnit=id;parent=new T.Group();scene.add(parent);units[id]=parent;targets[id]=new T.Vector3(x,y,z);}
  function mesh(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData.unit=currentUnit;parent.add(m);return m;}
  await step(42);
  const boxGeo=new T.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,mat){const m=mesh(boxGeo,mat,x,y+h/2,z);m.scale.set(w,h,d);return m;}
  function cyl(x,y,z,rt,rb,h,mat,n=36){return mesh(new T.CylinderGeometry(rt,rb,h,n),mat,x,y+h/2,z);}
  await step(45);
  const pipeSegs=[];
  function pipe(a,b,r,mat){pipeSegs.push([a,b,r]);const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);const m=mesh(new T.CylinderGeometry(r,r,d.length(),10),mat,...v.addScaledVector(d,.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
  function line(points,r,mat){points.slice(1).forEach((p,i)=>pipe(points[i],p,r,mat));}
  function ring(x,y,z,r,t,mat,horizontal=true){const m=mesh(new T.TorusGeometry(r,t,6,48),mat,x,y,z);if(horizontal)m.rotation.x=Math.PI/2;return m;}
  function palm(x,z,h){
    pipe([x,0,z],[x+.18,h,z],.085,bark);
    for(let j=0;j<9;j++){const a=j*.698+random()*.16,L=1.05+random()*.55,verts=[];
      function point(t,side,drop){return [x+.18+Math.cos(a)*L*t-Math.sin(a)*side,h+Math.sin(Math.PI*t)*.32-t*t*.48-drop,z+Math.sin(a)*L*t+Math.cos(a)*side];}
      for(let i=1;i<=12;i++){const t=i/14,w=.19*Math.sin(Math.PI*t)+.04;for(const s of [-1,1])verts.push(...point(t,0,0),...point(t+.06,0,0),...point(t+.15,s*w,.09));}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();mesh(geo,leaf,0,0,0);
      line([point(0,0,0),point(.45,0,0),point(1,0,0)],.016,leaf);}
  }
  await step(57);
  box(0,-.65,0,16,.65,12,soil);box(0,.009,1.25,15,.024,.86,gravel);box(-5.7,.009,-1,.8,.026,5.4,gravel);
  // Realistic oil palms along the back of the board (instanced, sway in the wind).
  await step(59);
  const palmRow=N?new T.InstancedMesh(N.palm(0,{height:3,seed:5}),N.palmMaterial(0,{tone:.8,vary:true}),13):new T.InstancedMesh(oilPalm({fronds:30,leaflets:22,height:2.3,seed:5,bunches:3}),palmMaterial(.022),13),pr=new T.Object3D();
  await step(60);
  for(let i=0;i<13;i++){pr.position.set(-7+i*1.16,0,-5.1+random()*.45);pr.rotation.set((random()-.5)*.05,random()*6.28,(random()-.5)*.05);pr.scale.setScalar((.85+random()*.35)*(N?.72:1));pr.updateMatrix();palmRow.setMatrixAt(i,pr.matrix)}
  await step(61);
  palmRow.castShadow=palmRow.receiveShadow=true;palmRow.userData.info='palm';scene.add(palmRow);
  function water(x,y,z,w,d,color){const geo=new T.PlaneGeometry(w,d,32,16);geo.rotateX(-Math.PI/2);const m=mesh(geo,solid(color,.22,.24),x,y,z);m.castShadow=false;waters.push(m);return m;}
  function basin(x,z,w,d,color){box(x,.02,z,w,.08,d,concrete);covers.add(water(x,.38,z,w-.14,d-.14,color));for(const s of [-1,1]){const wall=box(x,.09,z+s*d/2,w,.41,.09,concrete);if(s===1)covers.add(wall);box(x+s*w/2,.09,z,.09,.41,d,concrete);}}
  await step(64);
  unit('intake',-4,.5,-.7);basin(-4,-.7,2,2,0x664d30);for(let i=0;i<12;i++)pipe([-4.85+i*.14,.53,-1.6],[-4.85+i*.14,.58,-1],.023,steel);
  await step(65);
  unit('digester',-.9,1.9,-1.65);const digester=parent;
  await step(66);
  cyl(-.9,.02,-1.65,1.52,1.52,.15,concrete);steel.side=T.DoubleSide;mesh(new T.CylinderGeometry(1.38,1.38,1.65,64,1,true,1.25,3.84),steel,-.9,.995,-1.65);
  await step(67);
  covers.add(mesh(new T.CylinderGeometry(1.38,1.38,1.65,64,1,true,5.09,Math.PI*2-3.84),steel,-.9,.995,-1.65));
  await step(68);
  cyl(-.9,.18,-1.65,1.31,1.31,.44,compost);
  await step(69);
  for(const dx of [-.58,0,.58]){cyl(-.9+dx,1.16,-1.65,.09,.36,.38,dark);pipe([-.9+dx,1.54,-1.65],[-.9+dx,1.78,-1.65],.06,brass)}
  await step(70);
  const dome=mesh(new T.SphereGeometry(1.4,48,20,0,Math.PI*2,0,Math.PI/2),roof,-.9,1.82,-1.65);dome.scale.y=.43;covers.add(dome);
  await step(71);
  for(const y of [.28,.72,1.18,1.78])ring(-.9,y,-1.65,1.39,.025,dark);
  await step(72);
  for(let i=0;i<18;i++){const a=i*Math.PI/9;pipe([-.9+1.38*Math.cos(a),.2,-1.65+1.38*Math.sin(a)],[-.9+1.38*Math.cos(a),1.8,-1.65+1.38*Math.sin(a)],.012,steel);}
  await step(73);
  for(const x of [-1.11,-.76])pipe([x,.1,-.23],[x,2.1,-.23],.024,brass);
  await step(74);
  for(let i=0;i<10;i++)pipe([-1.11,.2+i*.18,-.23],[-.76,.2+i*.18,-.23],.018,steel);
  await step(75);
  ring(-.9,1.99,-1.65,1.48,.021,brass);
  await step(76);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;const x=-.9+1.48*Math.cos(a),z=-1.65+1.48*Math.sin(a);pipe([x,1.66,z],[x,1.99,z],.017,brass);}
  await step(77);
  line([[-.9,2.41,-1.65],[-.9,2.7,-1.65],[-.9,2.7,-3.6],[2.1,2.7,-3.6],[2.1,.55,-3.6]],.075,brass);
  await step(78);
  parent=new T.Group();scene.add(parent);const pond=parent;pond.visible=false;basin(-.9,-1.65,2.9,2.6,0x65684b);
  await step(79);
  unit('gas',3,1.3,-3);box(3.1,0,-3.1,2.5,.16,1.75,concrete);box(3.1,.16,-3.81,2.25,1.17,.08,dark);covers.add(box(3.1,.16,-2.39,2.25,1.17,.08,dark));for(const dx of [-1,1])box(3.1+dx,.18,-3.1,.09,1.14,1.45,dark);for(let j=0;j<4;j++){cyl(2.35+j*.23,.29,-3.1,.12,.12,.43,teal);cyl(2.35+j*.23,.72,-3.1,.15,.15,.065,steel)}pipe([2.19,.4,-3.1],[3.95,.4,-3.1],.1,steel);pipe([3.45,.51,-3.1],[3.93,.51,-3.1],.26,brass);
  await step(80);
  for(let i=0;i<20;i++)covers.add(box(2.02+i*.115,.17,-2.33,.023,1.14,.04,steel));
  await step(81);
  covers.add(box(3.1,1.33,-3.1,2.48,.1,1.72,roof));cyl(3.9,1.42,-3.55,.11,.13,.9,steel);cyl(3.9,2.3,-3.55,.16,.16,.055,dark);
  await step(82);
  const fan=new T.Group();fan.position.set(2.7,1.49,-3.12);parent.add(fan);const engine=parent;parent=fan;
  await step(83);
  for(let i=0;i<5;i++){const a=i*1.2566;const m=box(.21*Math.cos(a),0,.21*Math.sin(a),.4,.035,.10,steel);m.rotation.y=-a;}parent=engine;movers.push(fan);ring(2.7,1.52,-3.12,.46,.035,steel);
  await step(84);
  unit('polish',3,.8,-.35);basin(3,-.35,3,2.1,0x447d71);
  await step(85);
  for(const z of [-.91,-.35,.19]){pipe([1.71,.16,z],[4.31,.16,z],.042,teal);for(let j=0;j<6;j++)cyl(1.92+j*.43,.19,z,.09,.09,.04,dark)}
  await step(86);
  for(const z of [-1.45,.74]){pipe([1.45,.94,z],[4.55,.94,z],.022,brass);for(let i=0;i<6;i++)pipe([1.45+i*.62,.42,z],[1.45+i*.62,.95,z],.019,brass);}
  await step(87);
  box(3,.52,-.35,.32,.06,2.26,steel);cyl(3,.58,-.34,.16,.18,.19,teal);
  await step(88);
  for(const z of [-.72,.05]){box(.99,.03,z,.65,.13,.48,concrete);pipe([.77,.4,z],[1.21,.4,z],.14,teal);for(let i=0;i<5;i++)pipe([.78+i*.055,.4,z],[.8+i*.055,.4,z],.16,steel);}
  await step(89);
  line([[-3,.36,-.8],[-2.5,.36,-.8],[-2.5,.36,-1.65]],.08,steel);line([[.46,.38,-1.65],[.99,.38,-1.65],[.99,.38,-.35],[1.6,.38,-.35]],.08,teal);
  await step(90);
  pipe([.99,.38,-1.07],[.99,.73,-1.07],.04,steel);ring(.99,.75,-1.07,.14,.026,red);
  await step(91);
  unit('sludge',-2.6,.65,2.5);box(-2.6,0,2.55,3.5,.14,1.4,concrete);
  await step(92);
  box(-2.6,.14,2.55,3.45,.09,1.38,gravel);box(-2.6,.23,2.55,3.45,.09,1.38,soil);pipe([-4.15,.20,3.27],[-1.05,.20,3.27],.065,teal);
  await step(93);
  for(let i=0;i<4;i++){const m=mesh(new T.SphereGeometry(.45,16,9),compost,-3.8+i*.8,.22,2.55);m.scale.set(1,.64,1.3);}
  await step(94);
  const stones=[];unit('river',2,.24,4.75);covers.add(water(0,.09,4.75,15.9,1.9,0x436e64));box(0,.024,4.75,15.9,.034,1.86,gravel);for(let i=0;i<23;i++){const rock=cyl(-7+i*.64,.048,4.38+random()*.8,.1,.15,.07,concrete,7);rock.rotation.y=random()*6;stones.push([rock.position.x,.104,rock.position.z,.155])}
  await step(95);
  line([[4.52,.39,-.35],[5.2,.39,-.35],[5.2,.39,4.05],[5.2,.19,4.05]],.09,steel);
  // Finite shadow-catching ground beneath the landscaped exhibit.
  await step(97);
  currentUnit='';parent=scene;box(0,-.77,0,100,.1,100,solid(0x293c33,.99,0)).renderOrder=90;
  await step(98);
  const marker=cyl(0,0,0,.11,0,.22,brass,8);
  // Batch fixed pieces by material so individual palm leaflets, pipe joints and rails
  // do not each require a draw call. Keep moving surfaces and pickable units separate.
  await step(101);
  for(const group of [scene,...Object.values(units),pond]){
    const batches=new Map();
    for(const part of [...group.children]){
      if(!part.isMesh || waters.includes(part) || part===marker)continue;
      const batchId=part.material.uuid+'-'+part.userData.unit+'-'+covers.has(part);
      if(!batches.has(batchId))batches.set(batchId,[]);
      batches.get(batchId).push(part);
    }
    for(const parts of batches.values()){
      if(parts.length<2)continue;
      const positions=[],normals=[],uvs=[];
      for(const part of parts){
        part.updateMatrix();
        const geometry=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
        geometry.applyMatrix4(part.matrix);
        positions.push(...geometry.attributes.position.array);
        normals.push(...geometry.attributes.normal.array);
        if(geometry.attributes.uv)uvs.push(...geometry.attributes.uv.array);
        else for(let i=0;i<geometry.attributes.position.count;i++)uvs.push(0,0);
        group.remove(part);geometry.dispose();
      }
      const g=new T.BufferGeometry();
      for(const [name,values,n] of [['position',positions,3],['normal',normals,3],['uv',uvs,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,n));
      const m=new T.Mesh(g,parts[0].material);m.userData.unit=parts[0].userData.unit;m.castShadow=m.receiveShadow=true;if(covers.has(parts[0])){for(const p of parts)covers.delete(p);covers.add(m)}group.add(m);
    }
  }
  await step(127);
  let stage='intake',yaw=.52,pitch=.65,distance=17,sy=.52,sp=.65,sd=17,spin=false,paused=false,frame,previous=0,time=0,drag;
  await step(128);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reset(){visitor.setMode('orbit');yaw=.52;pitch=.65;distance=17;spin=false;}
  function zoom(delta){distance=Math.max(6,Math.min(40,distance-delta*9));}
  await step(131);
  const ray=new T.Raycaster();let games=null;/* the games' own places, made when the plant is ready */
  const place=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  await step(132);
  canvas.onpointerdown=e=>{if(games?.down(...place(e),e.clientX,e.clientY)){canvas.setPointerCapture(e.pointerId);return}drag={x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId);};
  await step(133);
  canvas.onpointermove=e=>{if(games?.move(...place(e),e.clientX,e.clientY)||!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(visitor.isWalking())visitor.look(dx*.008,dy*.006);else orbit(dx*.008,dy*.006);};
  await step(134);
  canvas.onpointercancel=()=>{drag=null;games?.cancel()};
  await step(135);
  canvas.onpointerup=e=>{if(games?.up(...place(e))){drag=null;return}if(drag&&drag.moved<5&&document.pointerLockElement!==canvas){const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;const mark=!visitor.isWalking()&&roles.hit(u,v);if(mark)onPick('spot:'+mark);else if(!play.handleClick(u,v))pick(u,v);}drag=null;};
  await step(136);
  canvas.onwheel=e=>{e.preventDefault();if(games?.active){games.zoom(e.deltaY<0?.08:-.08);return}zoom(e.deltaY<0?.12:-.12);};
  await step(137);
  canvas.onkeydown=e=>{const actions={ArrowLeft:()=>yaw-=.15,ArrowRight:()=>yaw+=.15,ArrowUp:()=>pitch=Math.min(1.33,pitch+.1),ArrowDown:()=>pitch=Math.max(.2,pitch-.1),'+':()=>zoom(.12),'=':()=>zoom(.12),'-':()=>zoom(-.12),Home:reset};if(games?.active&&actions[e.key]){e.preventDefault();({ArrowLeft:()=>games.rotate(-.2,0),ArrowRight:()=>games.rotate(.2,0),ArrowUp:()=>games.rotate(0,.2),ArrowDown:()=>games.rotate(0,-.2),'+':()=>games.zoom(.1),'=':()=>games.zoom(.1),'-':()=>games.zoom(-.1),Home:()=>games.reset()})[e.key]();return}if(actions[e.key]){e.preventDefault();actions[e.key]();}};
  await step(138);
  const wrapper=document.createElement('div');wrapper.className='mill-gpu';wrapper.style.cssText='width:100%';
  await step(139);
  const viewport=document.createElement('div');viewport.className='reactor-frame';viewport.style.cssText='height:clamp(360px,54vh,650px);position:relative';viewport.append(canvas);wrapper.append(viewport);
  await step(140);
  const section=document.createElement('button');section.textContent='Cutaway';section.setAttribute('aria-pressed','false');wrapper.append(section);
  await step(141);
  const switchSection=()=>{cut=!cut;for(const m of covers)m.visible=!cut;section.setAttribute('aria-pressed',String(cut));budget.refreshShadows()};section.onclick=switchSection;
  await step(142);
  const world=await populateInSteps(step,scene,{steel,brass,cement:concrete,dark,base:gravel,nature:N,people:await peopleKit(renderer,coming)},true);
  const groves=N?[crownLOD(scene,palmRow,N.palm(1,{height:3,seed:5}),N.palmMaterial(1,{tone:.8,vary:true}),true),...(world.harvestPalms?[crownLOD(scene,world.harvestPalms,N.palm(1,{height:2.6,seed:5}),N.palmMaterial(1,{tone:.78}),true)]:[])]:[];
  await step(143);
  let polluted=false,foul=0;
  await step(144);
  const flows=arcadeProcess(scene,{world,isCut:()=>cut,isPond:()=>pond.visible,isPolluted:()=>polluted,tier});
  await step(145);
  const scenery=arcadeScenery(scene,{steel,brass,dark,concrete,teal,roof},{isPond:()=>pond.visible,isPolluted:()=>polluted});flows.hook(scenery.hook);
  await step(146);
  const extras=arcadeExtras(scene,{steel,brass,dark,concrete,teal,nature:N},tier);
  await step(147);
  const siteDetail=arcadeDetails(scene,{steel,dark,concrete,nature:N},tier,{isPolluted:()=>polluted});flows.hook(siteDetail.hook);
  // The landscape beyond the board: river, kampung, palms, road, animals.
  await step(149);
  const outer=arcadeWorld(scene,{steel,dark,concrete,riverMat:waters.at(-1).material,nature:N},tier,{emit:e=>world.emit(e)});world.setRiverHealth(()=>!polluted);
  // Sky reflections on water, glass and steel; moving ripple normals on all water.
  await step(151);
  environment(renderer,scene,{intensity:.5,horizon:0xb0c3b6,sunDir:new T.Vector3(-8,12,5)});
  // Premium finish: normal-mapped relief, sharper filtering, contact shadows under equipment.
  await step(153);
  premiumSurfaces(scene,tier,renderer);
  await step(154);
  for(const [cx,cz,w,d] of [[-4,-.7,2.6,2.6],[-.9,-1.65,3.6,3.6],[3.1,-3.1,3,2.3],[3,-.35,3.6,2.7],[-2.6,2.55,4.1,2],[-6.7,-2.6,2.2,2],[7,2.4,1.8,1.3],[6.95,-.55,1.5,1.3],[-7.2,.6,1.2,2.6]])contactShadow(scene,cx,.014,cz,w,d,.4);
  await step(155);
  const ripples=rippleNormal(256);ripples.repeat.set(4,4);
  await step(156);
  for(const m of waters){m.material.normalMap=ripples;m.material.normalScale=new T.Vector2(.35,.35);m.material.roughness=.08;m.material.metalness=.05;m.material.needsUpdate=true}
  const stream=river(waters.at(-1).material,{middle:4.75,half:.95,pace:.42,scale:.62,posts:[[-3.38,4.2,.07],[-2.62,4.2,.07],[-3.38,5.3,.07],[-2.62,5.3,.07]]});wakes(scene,stones,stream);
  {const old={dirt:.55,moss:.35,runs:.6};aged(concrete,{...old,pools:.6});aged(steel,{...old,rust:.75});aged(teal,{...old,rust:.7});aged(roof,{...old,rust:.9,floor:1});aged(gravel,{dirt:.3,moss:.2,runs:0,pools:.8})}
  // Water ripples run on the GPU (no per-frame CPU work).
  await step(158);
  waters.slice(0,-1).forEach((m,i)=>addWaves(m.material,i===0?{spot:[-4.85,-.1,.6,1],calm:.2}:Math.abs(m.position.x-3)<.1?{calm:.5,rows:[-.91,-.35,.19]}:{calm:.3}));
  await step(159);
  const flanges=[];for(const [a,b,r] of pipeSegs){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=Math.hypot(...d);if(len<.45||r<.04)continue;const axis=Math.abs(d[1])>Math.abs(d[0])&&Math.abs(d[1])>Math.abs(d[2])?'y':Math.abs(d[0])>Math.abs(d[2])?'x':'z';for(const k of [.1,.9])flanges.push([a[0]+d[0]*k,a[1]+d[1]*k,a[2]+d[2]*k,r*1.45,axis])}
  await step(160);
  const details=hardware(scene,{rings:[...[.28,.72,1.18,1.78].map(y=>({x:-.9,y,z:-1.65,r:1.41,n:60,a0:1.25,sweep:3.84})),{x:-.9,y:.18,z:-1.65,r:1.48,n:44,vertical:true,s:.016}],flanges,
   plates:[{title:'D-101 DIGESTER',sub:'covered · 35 °C',at:[-.9,.1,-.11],w:.36},{title:'T-301 POLISHING',sub:'DO 2 mg/L',at:[4.555,.3,-.35],ry:Math.PI/2,w:.34},{title:'G-401 GENSET',sub:'biogas · 400 V',at:[4.37,.65,-3.1],ry:Math.PI/2,w:.3},{title:'T-001 INTAKE',sub:'POME 80 °C',at:[-5.055,.3,-.7],ry:-Math.PI/2,w:.3}]});
  await step(162);
  const molecules=document.createElement('button');molecules.textContent='Molecules';molecules.setAttribute('aria-pressed','true');wrapper.append(molecules);
  await step(163);
  const qualityLabel=document.createElement('label');qualityLabel.className='quality';qualityLabel.innerHTML='Quality <select aria-label="Rendering quality"><option value="auto">Auto</option><option value="high">High</option><option value="balanced">Balanced</option><option value="lite">Lite</option></select>';wrapper.append(qualityLabel);
  await step(164);
  const qualitySelect=qualityLabel.querySelector('select');qualitySelect.value=savedChoice();
  await step(165);
  const hdBadge=document.createElement('span');hdBadge.className='hd-badge';hdBadge.textContent='HD';hdBadge.hidden=true;viewport.append(hdBadge);
  function applyTier(name){tierName=name;tier=TIERS[name];const shadowType=tier.cheapShadows?T.PCFShadowMap:T.PCFSoftShadowMap,recompile=renderer.shadowMap.enabled!==tier.shadows||renderer.shadowMap.type!==shadowType;renderer.shadowMap.enabled=tier.shadows;renderer.shadowMap.type=shadowType;sun.castShadow=tier.shadows;flows.chem.setDensity(tier.molecules);budget.setCap(tier.pixels);budget.refreshShadows();if(recompile){scene.traverse(m=>{if(m.material)m.material.needsUpdate=true});if(knob)warmShaders(renderer,scene,camera)}qualitySelect.options[0].textContent=savedChoice()==='auto'?'Auto ('+tier.label+')':'Auto'}
  await step(167);
  const fpsMeter=document.createElement('small');fpsMeter.className='fps-meter';fpsMeter.title='Rendered frames per second';qualityLabel.after(fpsMeter);
  await step(168);
  let knob=null;
  await step(169);
  const budget=frameBudget(renderer,fps=>{fpsMeter.textContent=fps+' FPS'},{cap:tier.pixels,onStruggle(){if(knob&&knob.level>.6){knob.set(knob.level-.2);return true}const next=savedChoice()==='auto'&&lower(tierName);if(next){applyTier(next);return true}return false},onRecover(){if(knob&&knob.level<1){knob.set(knob.level+.2);return true}const up=canRaise(tierName);if(up){applyTier(up);return true}return false}});
  await step(170);
  const hd=hdZoom({budget,chem:flows.chem,sun,flows,details,getTier:()=>tier,near:9.5,far:11.5,onChange:on=>{hdBadge.hidden=!on}});
  await step(171);
  qualitySelect.onchange=()=>{saveChoice(qualitySelect.value);applyTier(resolveTier(qualitySelect.value));hd.refresh()};applyTier(tierName);
  await step(172);
  const key=legend(viewport,{open:false});molecules.onclick=()=>{const on=molecules.getAttribute('aria-pressed')!=='true';molecules.setAttribute('aria-pressed',String(on));flows.chem.show(on);key.hidden=!on};
  await step(173);
  const orbit=(dx,dy)=>{yaw-=dx;pitch=Math.max(.2,Math.min(1.33,pitch+dy))};
  function pick(u,v){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const id=ray.intersectObjects([...Object.values(units),pond],true).find(hit=>hit.object.visible&&hit.object.userData.unit&&hit.object.parent.visible)?.object.userData.unit;if(id){onPick(id);play?.showInfo(id)}}
  await step(175);
  const visitor=explore(wrapper,canvas,camera,world,orbit,pick,switchSection,delta=>zoom(-delta*.16),true);
  await step(176);
  const play=arcadePlay({scene,camera,canvas,viewport,wrapper,world,visitor,flows,outer,isPond:()=>pond.visible,isPolluted:()=>polluted});
  await step(177);
  if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__arcade={visitor,world,play,renderer,scene,camera,flows,scenery,extras,budget,hd};
  // Game events shown on the plant: storm, alarm beacons, fireworks.
  await step(179);
  const weatherFx=arcadeWeather(scene,{sun,hemi,fogColor:0x44574a,engine:targets.gas?.clone()||new T.Vector3(1.6,0,-3.2)});
  // Live plant status card: river oxygen, captured biogas, power and weather follow the pathway and the games (illustrative values).
  await step(181);
  const hud=document.createElement('div');hud.className='plant-hud';viewport.append(hud);let hudT=1;
  function hudUpdate(dt,t){if((hudT+=dt)<.5)return;hudT=0;const open=pond.visible,storm=weatherFx.storm,alarmOn=weatherFx.alarm;
   const DO=polluted?2.1+.3*Math.sin(t):6.9-1.6*storm+.2*Math.sin(t*.7),gas=open?0:alarmOn?165+25*Math.sin(t*3):330+12*Math.sin(t*.9),kw=gas*2;
   const row=(icon,name,value,tone)=>'<div data-tone="'+tone+'"><span>'+icon+' '+name+'</span><b>'+value+'</b></div>';
   hud.innerHTML='<h4>Plant status <small>live · illustrative</small></h4>'+row('🐟','River oxygen',DO.toFixed(1)+' mg/L',DO<4?'bad':DO<5.5?'warn':'good')+row('🔥','Biogas',open?'escaping to air':Math.round(gas)+' m³/h',open?'bad':alarmOn?'warn':'good')+row('⚡','Power',open?'0 kW':Math.round(kw)+' kW',open?'bad':alarmOn?'warn':'good')+row(storm>.5?'⛈️':storm>.05?'🌧️':'☀️','Weather',storm>.5?'Storm':storm>.05?'Rain':'Clear sky',storm>.5?'warn':'good')+(alarmOn?row('🚨','Alarm','digester upset','bad'):'');}
  await step(186);
  const roles=roleView(T,scene,camera,{viewport,targets});
  await step(187);
  canvas.addEventListener('pointermove',e=>{if(games?.active||!roles.active||e.buttons||visitor.isWalking())return;const r=canvas.getBoundingClientRect(),id=roles.hit((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);roles.hover(id);if(id)canvas.style.cursor='pointer'});
  await step(188);
  games=gameView({nature:N,folk:()=>{const all=[];scene.traverse(o=>{if(o.name==='person'&&o.levels)all.push(o)});return all},renderer,scene,canvas,viewport,tier:()=>tier,emit:word=>{if(word==='ready'){if(visitor.isWalking())visitor.stop();wrapper.classList.add('in-world');wrapper.closest('.world')?.classList.add('own-place')}onPick('spot:'+word)},back(){wrapper.classList.remove('in-world');wrapper.closest('.world')?.classList.remove('own-place');budget.refreshShadows();renderer.shadowMap.needsUpdate=true}});
  if(window.__arcade)Object.assign(window.__arcade,{roles,games});
  // Compile every shader now (hidden units too) so nothing stalls when it first appears.
  await step(190);
  await uploadMaps(renderer,scene);await linkInParts(renderer,scene,camera);await drawInParts(renderer,scene,camera);knob=densityKnob(scene);
  await step(191);
  tidyTools(wrapper,visitor);wrapper.querySelector('.tools-more').before(fpsMeter);
  // One sound button for the plant and the games.
  const gameSound=document.getElementById('sound'),plantSound=wrapper.querySelector('.play-sound');
  new MutationObserver(()=>{if(gameSound.getAttribute('aria-pressed')!==plantSound.getAttribute('aria-pressed'))gameSound.click()}).observe(plantSound,{attributes:true,attributeFilter:['aria-pressed']});
  wrapper.querySelector('.hand-start').addEventListener('click',()=>window.stopCamera?.(true),true);
  await step(192);
  window.addEventListener('pome-quiz-camera',()=>visitor.stop());
  let held=[],heldAt='';const cards=()=>{const at=viewport.clientWidth+'x'+viewport.clientHeight;if(at!==heldAt){heldAt=at;held=[...viewport.querySelectorAll('.plant-hud,.arcade-hud,.chem-legend')].filter(e=>e.offsetWidth).map(e=>[e.offsetLeft-4,e.offsetTop-4,e.offsetLeft+e.offsetWidth+4,e.offsetTop+e.offsetHeight+4])}return held};
  const board=signs({scene,camera,limit:3.4,tall:21,blocks:[new T.Box3().setFromObject(digester)],keep:cards});let visible=false;const center=new T.Vector3(0,.5,0);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});observer.observe(wrapper);
  function draw(now){
    frame=requestAnimationFrame(draw);if(document.hidden||!visible||window.pomeAway||!wrapper.clientWidth){budget.idle();return}if(budget.tick(now)){previous=now;return}
    const dt=Math.min(.08,(now-previous)/1000);previous=now;
    if(games.active){const w=viewport.clientWidth,h=viewport.clientHeight;if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);if(spin)games.rotate(dt*.1,0);games.frame(dt,w/h,paused);budget.end();return}
    if(!paused&&!reduced){time+=dt;if(spin)yaw+=dt*.18;fan.rotation.y+=dt*4;}
    const w=viewport.clientWidth,h=viewport.clientHeight;world.animate(time);weatherFx.update(dt,time);hudUpdate(dt,time);scenery.update(time);extras.update(time);siteDetail.update(time);outer.update(time);roles.update(dt);flows.update(time);weather(dt,weatherFx.storm);foul+=((polluted?1:0)-foul)*(1-Math.exp(-dt*1.6));stream.murk=foul;stream.rain=weatherFx.storm;play.update(dt);ripples.offset.set(time*.03,time*.05);
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();const radius=distance*Math.max(1,1.25/camera.aspect);
    const ck=1-Math.exp(-dt*7);sy+=(yaw-sy)*ck;sp+=(pitch-sp)*ck;sd+=(distance-sd)*ck;const rr=sd*Math.max(1,1.25/camera.aspect);
    const walking=visitor.frame(dt);if(!walking){const o=roles.offset,rz=rr*roles.zoom;camera.position.set(o.x+rz*Math.cos(sp)*Math.sin(sy),.6+o.y+rz*Math.sin(sp),o.z+rz*Math.cos(sp)*Math.cos(sy));camera.lookAt(o.x,.5+o.y,o.z)}
    hd.update(walking?0:distance,walking?camera.position:center);
    marker.visible=Boolean(targets[stage])&&!roles.active;if(marker.visible){marker.position.copy(targets[stage]);marker.position.y+=.53+Math.sin(time*2)*.045;}
    if(groves.length){camera.updateMatrixWorld();for(const g of groves)g(camera,false)}
    board.update(dt,{w,h,walking,on:!roles.active});drawSmooth(renderer,()=>renderer.render(scene,camera));budget.end();
  }
  renderer.setSize(96,64,false);camera.aspect=1.5;camera.updateProjectionMatrix();camera.position.set(9,11,13);camera.lookAt(0,.5,0);camera.updateMatrixWorld();roles.rehearse(()=>{
    // Draw everything once, very small: hidden units and those outside the view too. The first
    // real draw of a unit used to stop the picture for about 0.4 s when a game opened it.
    const off=[],culled=[];scene.traverse(o=>{if(!o.visible&&!o.isLight){off.push(o);o.visible=true}if(o.frustumCulled){culled.push(o);o.frustumCulled=false}});
    renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);for(const o of off)o.visible=false;for(const o of culled)o.frustumCulled=true});renderer.shadowMap.needsUpdate=true;
  host.replaceWith(wrapper);frame=requestAnimationFrame(draw);
  // Paint one copy of each special surface used in the games (dials, timers, the train board),
  // or the browser stops for about 0.4 s when a game shows it for the first time.
  const swatch=document.createElement('div');swatch.innerHTML='<div class="g-hud rescue-hud"><div class="g-clock">90</div><div class="g-rain">1</div></div><div class="g-meters">'+[0,1.3,43.7,100].map((w,i)=>'<div class="g-meter"'+(i===1?' data-tone="bad"':'')+'><span>1</span><div class="g-bar"><i style="width:'+w+'%"></i></div><b>1</b></div>').join('')+'</div><div class="g-tools"><button class="g-tool"><kbd>1</kbd><span class="g-tool-icon">1</span><b>1</b><small>1</small></button></div><div class="rescue-card"><span class="rescue-icon">!</span><b>POME</b><i class="rescue-timer" style="--p:.7"></i></div><div class="train-board" style="width:320px"><div class="train-slot"><button class="train-tile picked"><span>1</span>POME</button></div></div><div class="gauge"><div class="gauge-dial" style="--lo:.3;--hi:.7;width:92px"></div></div><button class="mgr-card locked"><b>POME</b></button>';
  swatch.style.cssText='display:grid;gap:8px;width:360px';
  document.fonts?.ready.then(()=>rehearsePaint(wrapper,[swatch,swatch])).catch(()=>{});
  canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);canvas.style.visibility='hidden';visitor.stop();stopped(wrapper,'lost','#arcade')});
  return {update(s){weatherFx.set(s);if('role'in s)roles.set(s.role);if('play3d'in s)games.set(s.play3d);if('stage'in s)stage=s.stage;if('paused'in s)paused=s.paused;if(s.pathway!==undefined){renderer.shadowMap.needsUpdate=true;const open=['pond','ponds','conventional','0'].includes(String(s.pathway));digester.visible=!open;pond.visible=open;fan.visible=!open;}if('success'in s){polluted=s.success===false;}},reset(){games.active?games.reset():reset()},zoom(d){games.active?games.zoom(d):zoom(d)},spin(s){spin=s;},rotate(delta,tilt=0){if(games.active){games.rotate(delta,tilt);return}yaw+=delta;pitch=Math.max(0.2,Math.min(1.33,pitch+tilt));},destroy(){visitor.stop();observer.disconnect();cancelAnimationFrame(frame);renderer.dispose();}};
}