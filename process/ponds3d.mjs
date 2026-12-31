import {stopped} from './keep.mjs?v=lab123';
import {pinch} from './pinch.mjs?v=lab128';
import {twoViews} from './sign-far.mjs?v=lab106';
import {smoothEdges,drawSmooth,edgesOf} from './smooth-edges.mjs?v=lab105';
import {stillScenery,solidParts} from './still-scenery.mjs?v=lab119';
import {depthFirst} from './depth-first.mjs?v=lab77';
import * as T from './three.module.min.js';
import {plaque,repaint} from './board.mjs?v=lab78';
import './words-lab.mjs?v=lab84';
import './words-crew.mjs?v=lab106';
import {texture,canvas as drawCanvas,grass,gravel,concrete,corrugated,sign,oilPalm,palmMaterial,environment,rippleNormal,sky,wind,premiumSurfaces,contactShadow,mergeStatic} from './life.mjs?v=lab102';
import {loadNature} from './nature.mjs?v=lab114';
import {loadPeople,peopleKit} from './people.mjs?v=lab114';
import {inTime,loadModel,packMaps,modelKit} from './asset.mjs?v=lab114';
import {deepShadow} from './light-cost.mjs?v=lab64';
import {TIERS,resolveTier,savedChoice} from './quality.mjs?v=lab59';
import {frameBudget} from './frame-budget.mjs?v=lab101';
import {linkInParts,drawInParts,uploadMaps} from './rehearse.mjs?v=lab101';
import {builder} from './build-steps.mjs?v=lab101';
import {populateInSteps} from './crew.mjs?v=lab106';
import {explore} from './explore.mjs?v=lab99';
import {pondsPlay} from './play.mjs?v=lab123';
import {finishPlant} from './pond-detail.mjs?v=lab102';
import {pondSection} from './pond-section.mjs?v=lab105';
import {signs} from './signs.mjs?v=lab106';
import {aged,weather} from './surface.mjs?v=lab70';
import {outerGrove,crownLOD} from './pond-grove.mjs?v=lab102';
import {pondSurface} from './pond-surface.mjs?v=lab102';
import {pondClues} from './pond-clues.mjs?v=lab123';
import {riverRescue} from './river-case.mjs?v=lab123';
import {routeShift} from './route-shift.mjs?v=lab123';
import {skillsButton} from './skills-panel.mjs?v=lab123';
import {learnTools,lookTools,tidyTools} from './toolbar.mjs?v=lab103';
import {earlyLook} from './early-look.mjs?v=lab114';
import {dayLight,lightTools,saved as savedLight} from './daylight.mjs?v=lab102';
import {millLink} from './mill-link.mjs?v=lab106';
import {openingShot} from './opening.mjs?v=lab101';
import {graphicsAwake,trustShaders,shaderReport} from './swift-start.mjs?v=lab94';
import {pick as words} from './words.mjs?v=lab101';
import {pondCurrents,pondWater} from './pond-water.mjs?v=lab102';
import {liveDrive} from './live-drive.mjs?v=lab83';
import {methanePlume} from './live-plume.mjs?v=lab83';
import {fieldWork} from './pond-work.mjs?v=lab102';
import {chemistryLens} from './pond-chemistry.mjs?v=lab102';
import {fieldNotes,pondTalk} from './pond-voices.mjs?v=lab56';

/*
 Conventional ponding system in 3D (shown when "Conventional ponds" is the pathway).
 Hot POME leaves the mill, passes an oil trap, then flows through an uncovered anaerobic
 pond, a facultative pond and an aerobic pond before discharge to the river.

 Built to the same standard as the other plants: embankments swept along a rounded
 outline (grass outer slope, gravel crest track, laterite inner slope with a wet
 waterline band), procedural water for each pond (sludge crust, algae swirls, green
 bloom), rip-rap stones, grass and reeds, fence, safety signs and lifebuoys, transfer
 chambers, a stepped discharge channel with a V-notch weir and sampling point, sludge
 drying beds, an excavator and tipper, and a fuller mill. Shadows tighten when you zoom.

 What learners should notice: the ponds are huge (land), methane bubbles straight into
 the air (no cover), smell drifts away, sludge has to be dug out, and a storm can make
 the ponds overflow into the river ("Storm test").
*/
const panel=document.querySelector('.stage'),diagram=panel?.querySelector(':scope>svg:not(.ico)'),option=document.querySelector('[data-option="0"]');
if(panel&&diagram&&option)await mount();

async function mount(){
 const step=builder('ponds',330);
 const STAGES=[
  {name:'Mill and oil trap',at:[-9.4,.6,-.2],d:9,text:'Mill and oil trap · Hot POME (about 80–90 °C) leaves the mill. In the oil trap the oil floats and is skimmed off, and the POME cools as it flows on to the ponds.'},
  {name:'Anaerobic pond',at:[-4.2,.4,0],d:10,text:'Anaerobic pond · A deep pond with no cover. Bacteria that live without air break the waste down and make biogas, but the methane (CH₄) bubbles straight into the air. The rotten-egg smell (H₂S) drifts towards homes, and sludge builds up until it is dug out.'},
  {name:'Facultative pond',at:[1.4,.4,0],d:10,text:'Facultative pond · The top layer gets oxygen from the air and from algae; the bottom has none. Both kinds of bacteria keep lowering the BOD, but slowly, so the POME stays here for a long time.'},
  {name:'Aerobic pond',at:[6.4,.4,0],d:9,text:'Aerobic pond · Shallow and green with algae. Floating aerators splash in oxygen so bacteria can finish the clean-up before the water leaves.'},
  {name:'River discharge',at:[10.2,.2,1.4],d:8,text:'River discharge · Treated water runs down a stepped channel, over a V-notch weir where it is sampled, and into the river. It must meet the DOE BOD limit. In a heavy storm the ponds can overflow into the river.'},
  {name:'Desludging yard',at:[-2.4,.2,-5.4],d:9,text:'Desludging yard · Sludge settles at the bottom of the anaerobic pond. Every so often an excavator digs it out and spreads it on drying beds. It still needs safe handling before any use.'}
 ];
 await step(9);
 const tierName=resolveTier(),tier=TIERS[tierName],hi=tier.detail>=.65,growing=inTime(loadNature(tierName==='high'),45e3).catch(()=>null),coming=inTime(loadPeople(tierName==='high'),45e3).catch(()=>null),built=inTime(loadModel('ponds1',['c','d'],tierName==='high'),45e3).catch(e=>{console.warn('Pond model skipped',e);return null});
 await step(10);
 const view=document.createElement('div');view.className='reactor-view ponds-view';view.hidden=true;
 await step(11);
 view.innerHTML='<div class="reactor-frame"><canvas tabindex="0" aria-label="Conventional ponding system in 3D. Drag to orbit, scroll to zoom, click a pond to learn about it."></canvas><span class="reactor-caption">Conventional ponds · open to the air</span><span class="ponds-alert" hidden>⚠ Overflow! Untreated POME is reaching the river</span><span class="hd-badge" hidden>HD</span></div><div class="reactor-controls"><label>Inspect <select aria-label="Inspect a pond"><option value="">Pond overview</option></select></label><button data-act="storm" aria-pressed="false">🌧️ Storm test</button><button data-act="gas" aria-pressed="true">CH₄ bubbles</button><button data-act="mol" aria-pressed="false">Molecules</button><button data-act="out" aria-label="Zoom out">−</button><button data-act="in" aria-label="Zoom in">+</button><button data-act="home">Reset view</button><small class="fps-meter"></small></div>';
 await step(12);
 diagram.before(view);
 await step(13);
 const canvasEl=view.querySelector('canvas'),caption=view.querySelector('.reactor-caption'),alert=view.querySelector('.ponds-alert'),select=view.querySelector('select'),fps=view.querySelector('.fps-meter'),hdBadge=view.querySelector('.hd-badge');
 await step(14);
 STAGES.forEach((s,i)=>select.add(new Option(s.name,i)));
 await step(15);
 let renderer;
 await step(16);
 try{renderer=trustShaders(new T.WebGLRenderer({canvas:canvasEl,antialias:tierName==='high',powerPreference:'high-performance'}));graphicsAwake();if(tierName==='high')smoothEdges(renderer)}catch{view.remove();return}
 await step(17);
 panel.dataset.ponds3d='1';
 await step(18);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 await step(19);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=tierName==='lite'?T.BasicShadowMap:T.PCFSoftShadowMap;deepShadow(renderer);
 await step(20);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,2,.1,240);scene.userData.build='ponds';
 await step(21);
 scene.fog=new T.FogExp2(0xb3c5bd,.011);
 await step(22);
 const atmosphere=sky(scene,{sunDir:new T.Vector3(-6,11,8),horizon:0xd9ebe9,zenith:0x6ba1d0});environment(renderer,scene,{intensity:.55});
 await step(23);
 const hemi=new T.HemisphereLight(0xe5f0fa,0x948762,1.02);scene.add(hemi);
 await step(24);
 const sun=new T.DirectionalLight(0xfff1d6,2.2);sun.position.set(-10,16,9);sun.castShadow=true;const SS=tier.shadowSize;sun.shadow.mapSize.set(SS,SS);
 await step(25);
 const WIDE={left:-17,right:17,top:12,bottom:-12};Object.assign(sun.shadow.camera,WIDE,{near:1,far:60});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);
 await step(26);
 let seed=31;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 await step(27);
 const mat=(color,r=.8,m=0,extra={})=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,...extra});
 await step(28);
 const stat=new T.Group();scene.add(stat);
 function add(geo,m,x,y,z,parent=stat,shadow=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o}
 await step(30);
 const box=(x,y,z,w,h,d,m,p)=>add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z,p);
 await step(31);
 const cyl=(x,y,z,r,h,m,p,r2=r,n=16)=>add(new T.CylinderGeometry(r,r2,h,n),m,x,y+h/2,z,p);
 function pipe(a,b,r,m,p){const s=new T.Vector3(...a),e=new T.Vector3(...b),d=e.clone().sub(s);const o=add(new T.CylinderGeometry(r,r,d.length(),14),m,...s.clone().lerp(e,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 await step(33);
 const run=(pts,r,m,p)=>pts.slice(1).forEach((q,i)=>pipe(pts[i],q,r,m,p));
 await step(34);
 const pickables=[],extraInfo=[],labels=[];
 function label(text,x,y,z,w,key,color='#e3ead9'){const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);let s,fit=1;const draw=()=>{fit=plaque(g,text,{color,ground:'#092b2bef',ink:'#f4fff9',badge:true});if(s)s.userData.fit=fit};draw();const t=repaint(new T.CanvasTexture(c),draw);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.position.set(x,y,z);s.renderOrder=3;s.userData.fit=fit;labels.push(s);w*=1.47;s.scale.set(w,w*96/512,1);s.userData.stage=key;s.userData.info='ponds:'+text.toLowerCase();scene.add(s);return s}

 /* ---------- materials and textures ---------- */
 await step(38);
 const TS=tier.texture;
 await step(39);
 const N=await growing; // plants, stones, animals and soil modelled in Blender; null keeps the plain shapes
 const model=await built;if(model)await packMaps(renderer,model.maps);
 const kit=model&&modelKit(model),bare=!kit; // without the Blender model the plain shapes stand in
 if(kit)for(const n of ['site-C','site-D'])kit.part(n,scene);
 const grassTex=N?N.ground('estate',220,220):texture(grass(TS),{repeat:[70,70]});
 await step(40);
 const groundMat=new T.MeshLambertMaterial({color:N?N.tint.estate:0xe9f0cf,map:grassTex,vertexColors:!!N});
 await step(41);
 const bankGrassTex=N?N.ground('turf',4,1.08):texture(grass(TS),{repeat:[18,1.2]}),bankGrass=new T.MeshLambertMaterial({color:N?N.tint.turf:0xe6eebd,map:bankGrassTex});
 await step(42);
 const gravelTex=N?N.ground('gravel',4,.55):texture(gravel(TS,'#9a8f7d'),{repeat:[40,.6]}),earth=(tone,map,side=T.FrontSide)=>new T.MeshLambertMaterial({map,side,color:tone.clone().multiplyScalar(1.16)}),crestMat=N?earth(N.tint.gravel,gravelTex):mat(0xb9ad97,.95,0,{map:gravelTex,bumpMap:gravelTex,bumpScale:.03}); // dry soil has no shine: its picture already holds the light and shade of each stone
 await step(43);
 const steel=mat(0x8f9a98,.4,.6),dark=mat(0x2f3534,.6,.4),yellow=mat(0xe2b03a,.5,.2),cementMat=mat(0xa49e89,.85,0,{map:texture(concrete(TS,{base:'#aaa38f',joints:4}),{repeat:[2,2]})});
 await step(44);
 cementMat.bumpMap=cementMat.map;cementMat.bumpScale=.02;
 // Inner slope: dry laterite above, a dark wet band at the waterline, slimy below.
 await step(46);
 const slopeTex=texture(drawCanvas(N&&hi?1024:256,(g,s)=>{if(N){const im=N.soil.laterite.image;for(let i=0;i<3;i++)g.drawImage(im,i*s/3,0,s/3,s/3),g.drawImage(im,i*s/3,s/3,s/3,s/3),g.drawImage(im,i*s/3,s*2/3,s/3,s/3);g.globalCompositeOperation='multiply'}const gr=g.createLinearGradient(0,0,0,s);if(N){gr.addColorStop(0,'#fff2dc');gr.addColorStop(.15,'#e9d3b4');gr.addColorStop(.2,'#a08a72');gr.addColorStop(.26,'#7d6a57');gr.addColorStop(1,'#5a4c40');g.fillStyle=gr;g.fillRect(0,0,s,s);g.globalCompositeOperation='source-over';for(let i=0;i<90;i++){const x=rnd()*s;const q=g.createLinearGradient(0,s*.02,0,s*.21);q.addColorStop(0,'rgba(60,36,20,0)');q.addColorStop(.4,'rgba(60,36,20,.34)');q.addColorStop(1,'rgba(40,26,16,.1)');g.strokeStyle=q;g.lineWidth=1+rnd()*3;g.beginPath();g.moveTo(x,s*.02);g.quadraticCurveTo(x+(rnd()-.5)*18,s*.1,x+(rnd()-.5)*22,s*.21);g.stroke()}for(let i=0;i<420;i++){g.fillStyle=`rgba(${70+rnd()*40|0},${104+rnd()*36|0},48,.32)`;g.beginPath();g.ellipse(rnd()*s,s*(.175+rnd()*.03),3+rnd()*9,1.5+rnd()*3,0,0,7);g.fill()}return}gr.addColorStop(0,'#b27a4b');gr.addColorStop(.16,'#9d6a40');gr.addColorStop(.2,'#4a3322');gr.addColorStop(.26,'#3a2a1c');gr.addColorStop(1,'#2b2218');g.fillStyle=gr;g.fillRect(0,0,s,s);
  for(let i=0;i<1800;i++){g.fillStyle=rnd()>.5?'rgba(255,230,190,.12)':'rgba(30,20,10,.18)';g.fillRect(rnd()*s,rnd()*s*.2,1+rnd()*2,1+rnd()*2)}
  for(let i=0;i<40;i++){g.strokeStyle='rgba(60,40,25,.35)';g.beginPath();const x=rnd()*s;g.moveTo(x,0);g.lineTo(x+(rnd()-.5)*10,s*.18);g.stroke()}
  g.fillStyle='rgba(90,120,60,.35)';for(let i=0;i<60;i++)g.fillRect(rnd()*s,s*.17+rnd()*6,2+rnd()*4,2)}),{repeat:N?[.66,1]:[14,1]});
 await step(50);
 const slopeMat=N?earth(N.tint.laterite,slopeTex,T.DoubleSide):mat(0xffffff,.92,0,{map:slopeTex,bumpMap:slopeTex,bumpScale:.03,side:T.DoubleSide});
 await step(51);
 const ripple=rippleNormal(256);ripple.repeat.set(5,5);
 // Tileable floating mats, broken scum and suspended algae from five scales of noise.
 function waterTex(base,film,seed){
  return texture(drawCanvas(hi?512:256,(g,s)=>{
   let state=seed;const noise=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
   const field=new Float32Array(s*s);
   for(const n of [4,8,16,32,64,128]){
    const v=Float32Array.from({length:n*n},noise),weight=.93/Math.pow(n,.38);
    for(let y=0;y<s;y++){
     const ty=y/s*n,j=ty|0,h=ty-j,b=h*h*(3-2*h),k=(j+1)%n;
     for(let x=0;x<s;x++){
      const tx=x/s*n,i=tx|0,f=tx-i,a=f*f*(3-2*f),l=(i+1)%n;
      field[y*s+x]+=weight*((v[j*n+i]*(1-a)+v[j*n+l]*a)*(1-b)+(v[k*n+i]*(1-a)+v[k*n+l]*a)*b-.5)
     }
    }
   }
   const img=g.createImageData(s,s);
   for(let i=0;i<field.length;i++){
    const k=T.MathUtils.smoothstep(field[i]+noise()*.061,-.08,.24),grain=(noise()-.5)*(9+22*k);
    for(let j=0;j<3;j++)img.data[i*4+j]=base[j]+(film[j]-base[j])*k+grain;
    img.data[i*4+3]=255
   }
   g.putImageData(img,0,0)
  }))
 }
 await step(76);
 const scumTex=waterTex([54,35,24],[140,103,65],75);
 await step(77);
 const facultTex=waterTex([54,75,49],[146,139,65],63);
 await step(78);
 const aerobicTex=waterTex([23,85,75],[106,154,68],21);
 await step(79);
 const waterMats={
  anaerobic:mat(0xffffff,.42,.05,{map:scumTex,normalMap:ripple,normalScale:new T.Vector2(.12,.12)}),
  facult:mat(0xffffff,.16,.08,{map:facultTex,normalMap:ripple,normalScale:new T.Vector2(.3,.3)}),
  aerobic:mat(0xffffff,.12,.1,{map:aerobicTex,normalMap:ripple,normalScale:new T.Vector2(.4,.4)})
 };

 /* ---------- ground, roads and river ---------- */
 await step(86);
 const land=new T.PlaneGeometry(220,220,N?92:1,N?92:1);
 if(N){const p=land.attributes.position,c=new Float32Array(p.count*3),wave=(x,z)=>Math.sin(x*.31+1.7*Math.sin(z*.13))*Math.sin(z*.27+1.3*Math.sin(x*.17))+.6*Math.sin(x*.83+z*.51)*Math.sin(z*.77-x*.29);
  for(let i=0;i<p.count;i++){const k=wave(p.getX(i),p.getY(i)),t=1.02+.13*k;c.set([t*(1.03-.05*k),t*1.04,t*(.92-.03*k)],i*3)}land.setAttribute('color',new T.BufferAttribute(c,3))}
 const field=add(land,groundMat,0,0,0,scene,false);field.rotation.x=-Math.PI/2;field.renderOrder=85;
 await step(87);
 const roadTex=texture(N?drawCanvas(hi?1024:512,(g,s)=>g.drawImage(N.soil.laterite.image,0,0,s,s)):gravel(TS,'#a0764e'),{repeat:N?[1,1]:[30,1]}),road=N?earth(N.tint.laterite,roadTex):mat(0xb07d52,.95,0,{map:roadTex,bumpMap:roadTex,bumpScale:.03});
 await step(88);
 // One picture covers two metres of road, whichever way it runs.
 const lane=(w,d)=>{const g=new T.PlaneGeometry(w,d);if(N){const u=g.attributes.uv,along=w>d;for(let i=0;i<u.count;i++){const x=u.getX(i),y=u.getY(i);if(along)u.setXY(i,x*w/2,y);else u.setXY(i,y*d/2,x)}}return g};
 add(lane(24,1.3),road,-.3,.012,4.95,stat,false).rotation.x=-Math.PI/2;
 await step(89);
 add(lane(1.3,8),road,-10.3,.013,1.4,stat,false).rotation.x=-Math.PI/2;
 await step(90);
 add(lane(14,1.3),road,-1.6,.012,-7.1,stat,false).rotation.x=-Math.PI/2;
 await step(91);
 const rippleRiver=rippleNormal(256);rippleRiver.repeat.set(4,28);
 await step(92);
 const riverMat=mat(0x4d6c5a,.1,.05,{normalMap:rippleRiver,normalScale:new T.Vector2(.45,.45),transparent:true,opacity:.92});
 await step(93);
 const riverClean=new T.Color(0x4d6c5a),riverDirty=new T.Color(0x6b5a35);
 await step(94);
 add(new T.PlaneGeometry(3.6,70),riverMat,11.4,.03,0,scene,false).rotation.x=-Math.PI/2;
 await step(95);
 const mudTex=N?N.ground('laterite',1.1,70):texture(drawCanvas(256,(g,s)=>{g.fillStyle='#6b5a3c';g.fillRect(0,0,s,s);for(let i=0;i<2000;i++){g.fillStyle=rnd()>.5?'rgba(140,120,80,.4)':'rgba(40,30,20,.4)';g.fillRect(rnd()*s,rnd()*s,2,2)}}),{repeat:[1,30]});
 await step(96);
 for(const sd of [-1,1]){const b=add(new T.PlaneGeometry(1.1,70),mat(N?0x9c8a70:0xffffff,.95,0,{map:mudTex}),11.4+sd*2.3,.02,0,stat,false);b.rotation.x=-Math.PI/2}
 await step(97);
 const riverHit=add(new T.BoxGeometry(3.6,.3,20),new T.MeshBasicMaterial({visible:false}),11.4,.1,2.5,scene,false);riverHit.userData.stage=4;pickables.push(riverHit);
 await step(98);
 label('RIVER',11.4,1.7,-3,1.4,4,'#bfe8f0');
 // River stones and reeds.
 await step(100);
 const stoneGeo=new T.IcosahedronGeometry(1,2),stoneTex=texture(drawCanvas(128,(g,s)=>{g.fillStyle='#cfc9ba';g.fillRect(0,0,s,s);for(let i=0;i<46;i++){const r=9+(i*37%17),x=i*61%s,y=i*97%s;for(const dx of [-s,0,s]){const b=g.createRadialGradient(x+dx,y,0,x+dx,y,r);b.addColorStop(0,['#8f897b4a','#f4efe240','#6f7a5a3a'][i%3]);b.addColorStop(1,'#cfc9ba00');g.fillStyle=b;g.fillRect(x+dx-r,y-r,r*2,r*2)}}}),{repeat:[1,1]}),stoneMat=mat(0xa39c8a,.92,0,{map:stoneTex});
 // Worn boulders: broad flat faces with rounded edges.
 await step(102);
 {const p=stoneGeo.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let r=1;for(const [x,y,z,c] of [[.6,.7,.3,.8],[-.8,.4,.4,.76],[.2,-.5,.84,.82],[-.3,.5,-.8,.78],[.85,-.2,-.48,.8]])r=Math.min(r,c/Math.max(.01,v.x*x+v.y*y+v.z*z));p.setXYZ(i,v.x*r,v.y*r,v.z*r)}
  const n=new T.Vector3(),q=new T.Vector3(),flat=stoneGeo.attributes.normal,sum={};stoneGeo.computeVertexNormals();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(3)).join();(sum[k]??=new T.Vector3()).add(q.fromBufferAttribute(flat,i))}
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(3)).join();n.copy(sum[k]).normalize();flat.setXYZ(i,n.x,n.y,n.z)}}
 await step(105);
 const o=new T.Object3D();
 // Stones of three shapes, lying on their flat side. list: where, how big.
 function stones(list,shadow){['rockA','rockB','rockC'].forEach((name,k)=>{const own=list.filter((_,i)=>i%3===k);if(!own.length)return;const m=new T.InstancedMesh(N.shape(name),N.solid,own.length);own.forEach(([x,y,z,a,b,c],i)=>{o.position.set(x,y,z);o.rotation.set((rnd()-.5)*.7,rnd()*6.28,(rnd()-.5)*.7);o.scale.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=shadow;m.receiveShadow=true;scene.add(m)})}
 if(N)stones(Array.from({length:hi?150:70},(_,i)=>{const s=.05+.17*Math.pow(rnd(),1.8);return [11.4+(i%2?1:-1)*(1.68+rnd()*.42),.02,-30+rnd()*60,s,s*(.8+rnd()*.4),s*(.8+rnd()*.4)]}),false);
 const river=N?null:new T.InstancedMesh(stoneGeo,stoneMat,70);
 await step(106);
 if(river)for(let i=0;i<70;i++){const sd=i%2?1:-1;o.position.set(11.4+sd*(1.75+rnd()*.3),.02,-30+rnd()*60);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(.12+rnd()*.15,.06+rnd()*.06,.1+rnd()*.15);o.updateMatrix();river.setMatrixAt(i,o.matrix)}if(river){river.receiveShadow=true;scene.add(river)}

 /* ---------- grass tufts and reeds (crossed planes, alpha-tested) ---------- */
 await step(109);
 const bladeTex=new T.CanvasTexture(drawCanvas(128,(g,s)=>{for(let i=0;i<26;i++){const x=s*(.2+rnd()*.6),h=s*(.45+rnd()*.55),lean=(rnd()-.5)*s*.3;g.strokeStyle=`rgb(${70+rnd()*60|0},${110+rnd()*60|0},${40+rnd()*30|0})`;g.lineWidth=2+rnd()*2;g.beginPath();g.moveTo(x,s);g.quadraticCurveTo(x+lean*.3,s-h*.6,x+lean,s-h);g.stroke()}}));bladeTex.colorSpace=T.SRGBColorSpace;
 await step(110);
 const tuftGeo=(()=>{const a=new T.PlaneGeometry(.5,.38);a.translate(0,.19,0);const b=a.clone().rotateY(Math.PI/2);const g=new T.BufferGeometry();const merge=[a,b];const pos=[],uv=[],nor=[],idx=[];let base=0;for(const q of merge){pos.push(...q.attributes.position.array);uv.push(...q.attributes.uv.array);nor.push(...q.attributes.normal.array);idx.push(...[...q.index.array].map(i=>i+base));base+=q.attributes.position.count}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g})();
 await step(111);
 const tuftMat=new T.MeshLambertMaterial({map:bladeTex,alphaTest:.45,side:T.DoubleSide});
 await step(112);
 const tufts=[];const reeds=[];

 /* ---------- embanked ponds swept along a rounded outline ---------- */
 await step(115);
 const CREST=.7,FLOOR=.02,WATER=.56;
 function outline(w,d,r,n=10){const pts=[];const hw=w/2-r,hd=d/2-r;const corners=[[hw,hd,0],[-hw,hd,Math.PI/2],[-hw,-hd,Math.PI],[hw,-hd,Math.PI*1.5]];
  for(const [cx,cz,a0] of corners)for(let k=0;k<=n;k++){const a=a0+k/n*Math.PI/2;pts.push({x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r,nx:Math.cos(a),nz:Math.sin(a)})}return pts}
 function sweep(pts,cx,a,b,m,stageKey){const pos=[],uv=[],idx=[];let len=0;const n=pts.length;
  for(let i=0;i<=n;i++){const p=pts[i%n],q=pts[(i+n-1)%n];if(i)len+=Math.hypot(p.x-q.x,p.z-q.z);
   pos.push(cx+p.x+p.nx*a[0],a[1],p.z+p.nz*a[0],cx+p.x+p.nx*b[0],b[1],p.z+p.nz*b[0]);uv.push(len/4,0,len/4,1)}
  for(let i=0;i<n;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mesh=add(g,m,0,0,0,stageKey===undefined?stat:scene);if(stageKey!==undefined){mesh.userData.stage=stageKey;pickables.push(mesh)}return mesh}
 await step(124);
 const ponds=[];
 function pond(cx,w,d,water,key){
  const pts=outline(w,d,.9);
  sweep(pts,cx,[1.35,0],[.55,CREST],bankGrass);          // outer slope
  sweep(pts,cx,[.55,CREST],[0,CREST],crestMat);          // gravel crest track
  sweep(pts,cx,[0,CREST],[-.8,FLOOR],slopeMat,key);      // inner slope with waterline
  const inset=.012;
  const shape=new T.Shape();const ip=outline(w-inset*2,d-inset*2,.9-inset);ip.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));
  const wg=new T.ShapeGeometry(shape,6);wg.rotateX(-Math.PI/2);
  // Map the water texture once across the pond.
  const uvs=wg.attributes.uv;for(let i=0;i<uvs.count;i++){const x=wg.attributes.position.getX(i),z=wg.attributes.position.getZ(i);uvs.setXY(i,x/w*1.3+.5,z/d*1.1+.5)}
  const surf=add(wg,water,cx,WATER,0,scene,false);surf.userData.stage=key;surf.userData.info='ponds:'+STAGES[key].name.toLowerCase();surf.userData.base=WATER;pickables.push(surf);
  // Rip-rap stones at the waterline, grass on the outer slope, reeds at the water's edge.
  for(let i=0;i<pts.length;i+=1){const p=pts[i];if(rnd()<.35)continue;const off=-.18-rnd()*.12;tufts.push([cx+p.x+p.nx*(.8+rnd()*.5),0,p.z+p.nz*(.8+rnd()*.5),.7+rnd()*.6]);
   if(key!==1&&rnd()<.6)reeds.push([cx+p.x+p.nx*(-.22),WATER-.05,p.z+p.nz*(-.22)]);
   ponds.stones=(ponds.stones||[]);ponds.stones.push([cx+p.x+p.nx*off,WATER+.02,p.z+p.nz*off])}
  const P={cx,w,d,surf,pts};ponds.push(P);return P;
 }
 await step(142);
 const P1=pond(-4.2,5.2,4.4,waterMats.anaerobic,1),P2=pond(1.4,4.6,4.4,waterMats.facult,2),P3=pond(6.4,3.8,4.4,waterMats.aerobic,3);
 await step(143);
 if(N)stones(ponds.stones.flatMap(([x,y,z])=>Array.from({length:hi?3:1},(_,j)=>{const s=.05+rnd()*.085;return [x+(j?(rnd()-.5)*.3:0),y-(j?rnd()*.05:0),z+(j?(rnd()-.5)*.3:0),s,s*(.8+rnd()*.5),s*(.8+rnd()*.5)]})),true);
 else{const riprap=new T.InstancedMesh(stoneGeo,stoneMat,ponds.stones.length);ponds.stones.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(.09+rnd()*.08,.05+rnd()*.05,.08+rnd()*.08);o.updateMatrix();riprap.setMatrixAt(i,o.matrix)});riprap.castShadow=true;riprap.receiveShadow=true;scene.add(riprap)}
 await step(144);
 label('ANAEROBIC POND',-4.2,2.3,0,2,1,'#ffd39b');label('FACULTATIVE POND',1.4,2.3,0,2.1,2,'#e8f0a0');label('AEROBIC POND',6.4,2.3,0,1.8,3,'#bff5c8');
 // Floating scum rafts on the anaerobic pond (drift slowly), algae mats on the others.
 await step(146);
 const crustShape=new T.Shape();
 // A torn mat with bays and tongues, not a star.
 await step(148);
 for(let i=0;i<64;i++){const a=i*Math.PI/32,r=.74+.13*Math.sin(a*3+.6)+.09*Math.sin(a*5+2)+.05*Math.sin(a*11)+(rnd()-.5)*.05;crustShape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
 await step(149);
 // A crust of fat and fibre: torn edges, cracked plates, paler where it has dried.
 const crustTex=N&&texture(drawCanvas(hi?512:256,(g,s)=>{
  let q=51;const noise=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296),field=new Float32Array(s*s),cells=Array.from({length:210},()=>[noise()*s,noise()*s,noise()]);
  for(const n of [3,6,12,24,48,96]){const v=Float32Array.from({length:(n+1)*(n+1)},noise),w=1/Math.pow(n/3,.62);for(let y=0;y<s;y++){const ty=y/s*n,j=ty|0,h=ty-j,b=h*h*(3-2*h);for(let x=0;x<s;x++){const tx=x/s*n,i=tx|0,e=tx-i,a=e*e*(3-2*e),k=j*(n+1)+i;field[y*s+x]+=w*((v[k]*(1-a)+v[k+1]*a)*(1-b)+(v[k+n+1]*(1-a)+v[k+n+2]*a)*b-.5)}}}
  // For each patch of 16 pixels, only the cells that can be the nearest or the next one.
  const per=s>>4,near=Array.from({length:per*per},(_,k)=>{const x0=k%per*16,y0=(k/per|0)*16,far=v=>Math.max(Math.abs(v),Math.abs(v-15)),off=v=>v<0?-v:v>15?v-15:0,all=cells.map(c=>[off(c[0]-x0)**2+off(c[1]-y0)**2,far(c[0]-x0)**2+far(c[1]-y0)**2,c]),limit=all.map(q=>q[1]).sort((p,q)=>p-q)[1];return all.filter(q=>q[0]<=limit).map(q=>q[2])});
  const im=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const i=y*s+x,d=Math.hypot(x/s-.5,y/s-.5)*2,t=.62-d+.52*field[i];let a=1e9,b=1e9,tone=0;for(const [cx,cy,c] of near[(y>>4)*per+(x>>4)]){const u=(x-cx)**2+(y-cy)**2;if(u<a){b=a;a=u;tone=c}else if(u<b)b=u}
   const crack=Math.min(1,(Math.sqrt(b)-Math.sqrt(a))/(s*.007)),dry=T.MathUtils.clamp(.42+.75*field[i]+.22*(tone-.5)+.25*t,0,1),rim=t<.1?.72:1,k=(.62+.38*crack)*rim*(.93+.14*noise());
   im.data.set([(66+92*dry)*k,(45+70*dry)*k,(28+44*dry)*k,t>0?255:0],i*4)}g.putImageData(im,0,0)}));
 const crust=new T.InstancedMesh(N?new T.PlaneGeometry(2.1,2.1):new T.ShapeGeometry(crustShape),mat(N?0xffffff:0xddc8a9,.88,0,N?{map:crustTex,alphaTest:.5}:{map:scumTex,bumpMap:scumTex,bumpScale:.03}),37);
 await step(150);
 for(let i=0;i<crust.count;i++){o.position.set(-4.2,-1,0);o.scale.setScalar(.0001);o.updateMatrix();crust.setMatrixAt(i,o.matrix)}scene.add(crust);

 // The ponds are there: show them now and build the rest behind the picture.
 {const old={floor:0,dirt:.55,moss:.35,runs:.6};if(kit)kit.finishes.forEach(m=>aged(m,{...old,rust:.55,pools:.8}));aged(steel,{...old,rust:.8});aged(yellow,{...old,rust:.7});aged(cementMat,{...old,pools:.8});}
 premiumSurfaces(scene,tier,renderer);
 const flow=pondCurrents({ponds,riverMat});atmosphere.update(0);
 // The view the ponds open with. An upright phone looks along the chain, so the mill, all three ponds and the outfall fit.
 const opening=wide=>!wide&&innerWidth<620&&innerWidth<innerHeight?{at:[1.6,.4,0],yaw:1,pitch:.76,far:a=>Math.max(25,Math.min(34,22.4/a))}:{at:[-1,.53,0],yaw:.23,pitch:.69,far:a=>Math.max(22.6,Math.min(34,27/a))};
 const early=earlyLook({renderer,scene,camera,view,canvas:canvasEl,active:()=>option.classList.contains('active'),flat:diagram,...opening(),pixels:tier.pixels,open:[stat]});early.add();

 /* ---------- mill, oil trap and pump house ---------- */
 await step(153);
 const clad=mat(0xffffff,.55,.35,{map:texture(corrugated(TS,'#9fb2b0'),{repeat:[3,1]})}),roofM=mat(0xffffff,.5,.45,{map:texture(corrugated(TS,'#6f8186'),{repeat:[4,1]})});
 await step(154);
 if(bare){box(-12.6,0,-.6,3.4,2.7,3.6,clad);const rf=box(-12.6,2.7,-.6,3.8,.12,4,roofM);rf.rotation.z=.08;
 await step(155);
 box(-12.6,0,-3.6,2.6,2.0,2.2,clad);box(-12.6,2.0,-3.6,2.9,.1,2.5,roofM);
 await step(156);
 cyl(-11.4,0,-2.1,.24,4.8,mat(0x9a9a92,.6,.3),stat,.3);for(let k=0;k<3;k++)cyl(-11.4,1.2+k*1.3,-2.1,.27,.06,dark);
 await step(157);
 for(let k=0;k<3;k++){const t=pipe([-14.6,.55,.6-k*.75],[-13.2,.55,.6-k*.75],.3,mat(0x8d9896,.45,.55));for(const e of [-14.6,-13.2])cyl(e,.25,.6-k*.75,.33,.6,dark)}}
 await step(158);
 label('MILL',-12.6,3.8,-.6,1.3,0);label('STERILISERS',-14,1.4,-.2,1.6,0,'#ffd39b');
 // Oil trap: concrete tank with baffles, grating walkway and yellow handrails.
 await step(160);
 if(bare){
 box(-8.9,0,-.2,2.2,.22,1.6,cementMat);
 await step(161);
 for(const sign of [-1,1]){
  box(-8.9,.22,-.2+sign*.75,2.2,.38,.10,cementMat);
  box(-8.9+sign*1.05,.22,-.2,.1,.38,1.41,cementMat)
 }
 }
 await step(165);
 extraInfo.push(['ponds:oil trap',[-8.9,.47,-.2],[2.1,.15,1.5]]);const trapTop=add(new T.PlaneGeometry(2,1.4),mat(0x7a4f22,.15,.25,{normalMap:ripple,normalScale:new T.Vector2(.15,.15)}),-8.9,.55,-.2,scene,false);trapTop.rotation.x=-Math.PI/2;
 await step(166);
 const trapHit=add(new T.BoxGeometry(2.3,.7,1.7),new T.MeshBasicMaterial({visible:false}),-8.9,.35,-.2,scene,false);trapHit.userData.stage=0;pickables.push(trapHit);
 await step(167);
 if(bare){
 for(const dx of [-.4,.35])box(-8.9+dx,.3,-.2,.06,.35,1.5,cementMat);
 }
 await step(168);
 const grating=mat(0x6b7472,.5,.6,{map:texture(drawCanvas(64,(g,s)=>{g.fillStyle='#4b5452';g.fillRect(0,0,s,s);g.strokeStyle='#9aa6a3';g.lineWidth=3;for(let i=0;i<s;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,s);g.stroke()}}),{repeat:[6,1]})});
 await step(169);
 if(bare){box(-8.9,.6,.72,2.3,.04,.42,grating);for(const x of [-10,-8.9,-7.8]){cyl(x,.62,.92,.02,.55,yellow)}pipe([-10,1.15,.92],[-7.8,1.15,.92],.022,yellow);pipe([-10,.88,.92],[-7.8,.88,.92],.018,yellow)}
 await step(170);
 label('OIL TRAP',-8.9,1.55,-.2,1.25,0);
 await step(171);
 const brownPipe=mat(0x6e4a2a,.5,.3);if(bare){run([[-10.9,1.0,-.2],[-10.1,1.0,-.2],[-10.1,.65,-.2]],.09,brownPipe);run([[-7.8,.35,-.2],[-7.2,.35,-.2],[-7.2,.82,.8],[-6.2,.82,.8]],.09,brownPipe)}
 await step(172);
 if(bare){
 for(const p of [[-10.5,1.0,-.2],[-7.5,.35,-.2]]){const f=add(new T.TorusGeometry(.11,.025,8,16),steel,...p);f.rotation.y=Math.PI/2}
 await step(173);
 cyl(-8.3,0,1.15,.03,.72,steel);
 }
 // Pump house with transformer.
 await step(175);
 const brick=mat(0xffffff,.85,0,{map:texture(drawCanvas(128,(g,s)=>{g.fillStyle='#9c5a3c';g.fillRect(0,0,s,s);g.fillStyle='#c9b9a3';for(let y=0;y<s;y+=16){g.fillRect(0,y,s,2);for(let x=(y/16%2)*16;x<s;x+=32)g.fillRect(x,y,2,16)}}),{repeat:[3,2]})});
 await step(176);
 if(bare){box(-9.6,0,-3,1.6,1.2,1.4,brick);box(-9.6,1.2,-3,1.9,.08,1.7,roofM);box(-8.79,0,-3,.02,.8,.5,mat(0x3f5a64,.5,.4))}label('PUMP HOUSE',-9.6,1.8,-3,1.4,0);
 await step(177);
 if(bare){
 box(-8.4,0,-3.6,.6,.7,.45,mat(0x7c8a86,.5,.5));for(let k=0;k<3;k++)cyl(-8.55+k*.15,.7,-3.6,.03,.18,mat(0xd9d4c4,.4));
 }
 await step(178);
 contactShadow(scene,-12.6,.015,-.6,4.4,4.4,.45);contactShadow(scene,-8.9,.015,-.2,2.8,2.2,.35);contactShadow(scene,-9.6,.015,-3,2.2,2,.35);

 /* ---------- transfer chambers between ponds ---------- */
 await step(181);
 const pipeGrey=mat(0x7b8a86,.45,.45);
 await step(182);
 if(bare){
 for(const [a,b] of [[-1.55,-.95],[3.65,4.55]]){box(a,0,.8,.5,CREST+.05,.5,cementMat);box(b,0,.8,.5,CREST+.05,.5,cementMat);pipe([a,CREST-.05,.8],[b,CREST-.05,.8],.08,pipeGrey);
  for(const x of [a,b]){const lid=box(x,CREST+.05,.8,.46,.03,.46,grating);lid.castShadow=false}}
 }

 /* ---------- stepped discharge channel, V-notch weir, sampling point ---------- */
 await step(186);
 if(bare)box(8.65,0,1.6,.6,CREST+.05,.6,cementMat);
 await step(187);
 const chanWater=mat(0x6f9a8e,.08,.1,{normalMap:ripple,normalScale:new T.Vector2(.5,.5),transparent:true,opacity:.85});
 await step(188);
 for(let k=0;k<4;k++){const x=9.0+k*.22,h=CREST-.08-k*.17;if(bare)box(x,0,1.6,.24,h,.5,cementMat);const w=add(new T.PlaneGeometry(.22,.4),chanWater,x,h+.02,1.6,scene,false);w.rotation.x=-Math.PI/2}
 await step(189);
 if(bare){
 const vplate=add(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.25,0),new T.Vector2(-.04,0),new T.Vector2(0,-.08),new T.Vector2(.04,0),new T.Vector2(.25,0),new T.Vector2(.25,-.3),new T.Vector2(-.25,-.3)])),mat(0xb8c2c0,.35,.6,{side:T.DoubleSide}),9.1,CREST-.004,1.6);vplate.rotation.y=Math.PI/2;
 await step(190);
 const kiosk=box(8.7,0,2.55,.5,.9,.4,mat(0xe9eae3,.5,.1));box(8.7,.9,2.55,.62,.05,.52,roofM);cyl(8.95,0,2.3,.02,1,yellow);
 await step(191);
 }
 const sp=new T.Mesh(new T.PlaneGeometry(.5,.32),new T.MeshStandardMaterial({map:sign({title:'SAMPLING',lines:['Final discharge','BOD · COD · pH'],band:'#1f6fb2',symbol:'i'}),roughness:.6}));sp.position.set(8.44,.62,2.55);sp.userData.info='ponds:sampling point';sp.rotation.y=-Math.PI/2;stat.add(sp);
 await step(192);
 label('SAMPLING POINT',8.7,1.5,2.55,1.5,4,'#bfe8f0');

 /* ---------- fence, gate, signs and lifebuoys ---------- */
 await step(195);
 if(bare){
 const postGeo=new T.CylinderGeometry(.03,.03,.95,6),posts=[];for(let x=-7.6;x<=9.2;x+=.9)posts.push([x,4.35]);
 await step(196);
 const postMesh=new T.InstancedMesh(postGeo,steel,posts.length);posts.forEach(([x,z],i)=>{o.position.set(x,.47,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();postMesh.setMatrixAt(i,o.matrix)});postMesh.castShadow=true;scene.add(postMesh);
 await step(197);
 for(const y of [.3,.6,.88]){pipe([-7.6,y,4.35],[-.6,y,4.35],.008,steel);pipe([.8,y,4.35],[9.2,y,4.35],.008,steel)}
 }
 function signPost(spec,x,z,face=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=face;stat.add(g);if(bare)add(new T.CylinderGeometry(.025,.025,1,8),steel,0,.5,0,g);const p=add(new T.PlaneGeometry(.6,.38),new T.MeshStandardMaterial({map:sign(spec),roughness:.6}),0,.95,.02,g);p.userData.info='ponds:'+spec.title.toLowerCase();twoViews(p,spec);p.castShadow=false;if(bare)add(new T.BoxGeometry(.62,.4,.02),dark,0,.95,0,g)}
 await step(199);
 signPost({title:'DANGER',lines:['Deep water','No swimming'],symbol:'!'},-3,4.45);signPost({title:'NOTICE',lines:['Effluent ponds','Authorised only'],band:'#1f6fb2',symbol:'i'},.1,4.45);signPost({title:'CAUTION',lines:['Biogas & H₂S','No naked flames'],band:'#e2b03a',symbol:'!'},-6.6,4.45);
 await step(200);
 const buoyMat=new T.MeshStandardMaterial({map:texture(drawCanvas(64,(g,s)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f4f1e6':'#e8541e';g.fillRect(i*s/8,0,s/8,s)}}),{repeat:[1,1]}),roughness:.5});
 await step(201);
 if(bare){
 for(const [x,z] of [[-5.42,2.66],[2.53,2.66],[5.34,2.66]]){cyl(x,CREST,z,.025,.7,steel);const b=add(new T.TorusGeometry(.16,.05,10,20),buoyMat,x,CREST+.5,z+.04);b.castShadow=true}
 }

 /* ---------- desludging yard: drying beds, excavator, tipper ---------- */
 await step(204);
 const cakeTex=texture(drawCanvas(256,(g,s)=>{g.fillStyle='#4d3a26';g.fillRect(0,0,s,s);g.strokeStyle='rgba(25,18,10,.8)';g.lineWidth=2;for(let i=0;i<60;i++){g.beginPath();let x=rnd()*s,y=rnd()*s;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-.5)*50;y+=(rnd()-.5)*50;g.lineTo(x,y)}g.stroke()}for(let i=0;i<800;i++){g.fillStyle='rgba(140,110,70,.3)';g.fillRect(rnd()*s,rnd()*s,2,2)}}),{repeat:[2,1]});
 await step(205);
 const cake=mat(0xffffff,.97,0,{map:cakeTex,bumpMap:cakeTex,bumpScale:.04});
 await step(206);
 if(bare){
 for(const x of [-2.6,.4]){box(x,0,-5.6,2.6,.28,1.6,cementMat);const c=add(new T.PlaneGeometry(2.4,1.4),cake,x,.285,-5.6);c.rotation.x=-Math.PI/2}
 }
 await step(207);
 label('DRYING BEDS',-1.1,1.3,-5.6,1.5,5,'#ffd39b');
 await step(208);
 const yel=mat(0xe2a92a,.5,.3),ex=new T.Group();ex.position.set(-5.2,0,-4.1);ex.rotation.y=-.35;scene.add(ex);
 await step(209);
 const track=mat(0x2b2d2c,.8,.3);if(bare)for(const z of [-.32,.32]){box(0,0,z,1.3,.26,.24,track,ex);for(let k=0;k<5;k++)cyl(-.5+k*.25,.13,z,.09,.25,dark,ex).rotation.x=Math.PI/2}
 await step(210);
 const upper=new T.Group();upper.position.y=.3;ex.add(upper);if(bare){box(-.1,0,0,1.0,.42,.82,yel,upper);box(.2,.42,.25,.42,.48,.36,mat(0x9ec6d0,.1,.3,{transparent:true,opacity:.6}),upper);box(-.45,.42,0,.3,.22,.7,yel,upper);cyl(-.4,.64,-.25,.04,.25,dark,upper)}
 await step(211);
 const arm=new T.Group();arm.position.set(.45,.35,-.1);upper.add(arm);if(bare)box(.7,-.06,0,1.4,.14,.16,yel,arm);const fore=new T.Group();fore.position.set(1.38,0,0);arm.add(fore);if(bare)box(0,-.7,0,.12,.72,.12,yel,fore);const bucket=kit?new T.Group():add(new T.BoxGeometry(.3,.2,.32),mat(0x3b3b36,.6,.5),.08,-.78,0,fore);
 await step(212);
 if(bare)cyl(.6,.15,-.1,.05,.5,steel,arm).rotation.z=Math.PI/2;
 else{bucket.position.set(.08,-.78,0);fore.add(bucket);for(const [n,g] of [['ex-D',ex],['upper-D',upper],['upper-glass',upper],['arm-D',arm],['fore-D',fore],['bucket-D',bucket]]){const m=kit.part(n,g);if(n==='upper-glass')m.castShadow=false}}
 await step(213);
 const tip=new T.Group();tip.position.set(3,0,-7.1);tip.rotation.y=Math.PI/2;scene.add(tip);
 await step(214);
 if(bare)for(const [x,z] of [[-.6,-.35],[-.6,.35],[.5,-.35],[.5,.35]])cyl(x,.17,z,.17,.12,track,tip).rotation.x=Math.PI/2;
 await step(215);
 if(bare){box(.75,.2,0,.55,.6,.72,mat(0x2f6fa6,.5,.3),tip);box(.75,.55,.0,.5,.22,.68,mat(0x9ec6d0,.1,.3,{transparent:true,opacity:.6}),tip)}
 await step(216);
 const bed=new T.Group();bed.position.set(-.35,.42,0);tip.add(bed);if(kit){kit.part('tip-D',tip);kit.part('bed-D',bed)}else{box(0,0,0,1.25,.42,.78,mat(0xc9b06a,.6,.4),bed);add(new T.SphereGeometry(.42,12,8,0,Math.PI*2,0,Math.PI/2),cake,0,.4,0,bed).scale.set(1.3,.4,.8)}
 await step(217);
 contactShadow(scene,-5.2,.016,-4.1,1.8,1.4,.4);contactShadow(scene,3,.016,-7.1,1.2,2,.35);
 await step(218);
 label('DESLUDGING',-5.6,2.1,-4.2,1.5,5,'#ffd39b');
 await step(219);
 label('Lots of land',1.4,1.4,-3.5,2.4,2,'#ffe3a3');

 /* ---------- grass tufts, reeds, palms ---------- */
 await step(222);
 for(let i=0;i<(hi?320:160);i++){const a=rnd()*6.28,r=6+rnd()*14;const x=-1+Math.cos(a)*r*1.3,z=Math.sin(a)*r*.7;if(x>9&&x<14)continue;tufts.push([x,0,z,.6+rnd()*.7])}
 await step(223);
 // Plants on crossed cards: [picture, width, height, where]. Each sort is one draw.
 // Nothing grows through concrete, wheel tracks or tanks.
 const paved=[[-14.6,-10.4,-5,2.2],[-10.2,-7.4,-1.3,1.2],[-10.8,-7.9,-4.1,-2],[-12.3,11.7,4.25,5.65],[-11,-9.6,-2.6,5.4],[-8.6,5.4,-7.8,-6.4],[-4.1,1.9,-6.6,-4.7],[8.3,10.4,1.2,3],[-6.4,-4.2,-4.9,-3.3]];
 function sow(name,w,h,list,cards=2){list=list.filter(([x,y,z])=>y>0||!paved.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d));if(!list.length)return;const m=new T.InstancedMesh(N.clump(name,w,h,cards),N.foliage({strength:.09,base:0}),list.length);list.forEach(([x,y,z,s=1],i)=>{o.position.set(x,y-.02,z);o.rotation.set(0,rnd()*6.28,0);o.scale.set(s,s*(.85+rnd()*.35),s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;scene.add(m)}
 if(N){
  const extra=[];for(let i=0;i<(hi?420:120);i++){const a=rnd()*6.28,r=6.5+rnd()*13;const x=-1+Math.cos(a)*r*1.3,z=Math.sin(a)*r*.75;if(x>9&&x<14||Math.abs(z-4.95)<.8||Math.abs(z+7.1)<.8||Math.abs(x+10.3)<.8)continue;extra.push([x,0,z,.6+rnd()*.7])}
  sow('grass',.62,.40,[...tufts,...extra.filter((_,i)=>i%5>1)]);sow('weed',.34,.36,extra.filter((_,i)=>i%5===0));sow('fern',.62,.56,extra.filter((_,i)=>i%5===1&&Math.abs(extra[i][2])>5));
 }
 else{const tuftMesh=new T.InstancedMesh(tuftGeo,tuftMat,tufts.length);tufts.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.rotation.set(0,rnd()*3,0);o.scale.setScalar(s);o.updateMatrix();tuftMesh.setMatrixAt(i,o.matrix)});tuftMesh.receiveShadow=true;scene.add(tuftMesh)}
 await step(224);
 for(let i=0;i<90;i++){const sd=i%2?1:-1;reeds.push([11.4+sd*(1.65+rnd()*.4),0,-28+rnd()*56])}
 await step(225);
 const reedMat=new T.MeshLambertMaterial({map:bladeTex,alphaTest:.45,side:T.DoubleSide,color:0xb8c890});
 await step(226);
 if(N){const s=q=>[...q,.75+rnd()*.5];sow('reed',.40,.80,reeds.filter((_,i)=>i%3).map(s),3);sow('cat',.42,.86,reeds.filter((_,i)=>i%3===0).map(s),3)}
 else{const reedMesh=new T.InstancedMesh(tuftGeo,reedMat,reeds.length);reeds.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.set(0,rnd()*3,0);o.scale.set(.8,1.6+rnd()*.8,.8);o.updateMatrix();reedMesh.setMatrixAt(i,o.matrix)});scene.add(reedMesh)}
 await step(227);
 const palms=[];
 await step(228);
 for(let i=0;i<(hi?110:80);i++){const a=rnd()*6.28,rr=16+rnd()*20;const x=Math.cos(a)*rr*1.1,z=Math.sin(a)*rr*.8;if(x>8&&x<15)continue;palms.push([x,z])}
 await step(229);
 const nearPalms=[[-15.2,2.6],[-13.1,3.8],[-16.5,4.3],[15.1,-5],[14.6,-1.3],[15.4,2.8],[14.8,6.5]];for(let x=-14;x<=8;x+=2.6)nearPalms.push([x+(rnd()-.5)*.6,-9.4+(rnd()-.5)*.6]);
 await step(230);
 const nearGeo=N?N.palm(0):oilPalm({estate:hi,fronds:hi?31:24,leaflets:hi?31:16,height:2.7,seed:13,bunches:3,lod:0}),nearMesh=new T.InstancedMesh(nearGeo,N?N.palmMaterial(0,{vary:true}):palmMaterial(.022),nearPalms.length);
 await step(231);
 nearPalms.forEach(([x,z],i)=>{o.position.set(x,0,z);o.rotation.set(0,rnd()*6.28,0);o.scale.setScalar(.95+rnd()*.25);o.updateMatrix();nearMesh.setMatrixAt(i,o.matrix)});nearMesh.castShadow=nearMesh.receiveShadow=true;nearMesh.userData.info='ponds:palm';scene.add(nearMesh);
 await step(232);
 const palmMatrices=palms.map(([x,z])=>{o.position.set(x,0,z);o.rotation.set(0,rnd()*6.28,0);o.scale.setScalar(.85+rnd()*.35);o.updateMatrix();return o.matrix.clone()});
 await step(233);
 const updateOuter=outerGrove(scene,palmMatrices,N);

 /* ---------- moving things: aerators, egrets, people, flows, gas, rain, fish ---------- */
 await step(236);
 const puffTex=new T.CanvasTexture(drawCanvas(64,(g,s)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}));
 await step(237);
 const sprite=(opts)=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false,opacity:0,...opts}));scene.add(s);return s};
 await step(238);
 const smoke=Array.from({length:8},(_,i)=>{const s=sprite({});s.userData.o=i/8;return s});
 await step(239);
 // N parts face -z; here a group moves towards +x (or -x), so each part is turned inside its group.
 const creature=(name,parent,turn,x=0,y=0,z=0,s=1)=>{const m=new T.Mesh(N.shape(name),N.solid);m.position.set(x,y,z);m.rotation.y=turn;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
 const egretMat=mat(0xf6f4ee,.6),legMat=mat(0x2b2b28,.6);
 await step(240);
 const egrets=[[5.3,1.3],[7.4,-1.2],[6.2,1.8]].map(([x,z],i)=>{const g=new T.Group();g.position.set(x,WATER-.05,z);g.rotation.y=i*2;g.scale.setScalar(N?1.05:.7);scene.add(g);if(N){creature('egret',g,-Math.PI/2).userData.info='ponds:egret';const neck=new T.Group();neck.position.set(.062,.245,0);g.add(neck);creature('egretneck',neck,-Math.PI/2);return {g,neck,o:i*1.3}}const body=add(new T.SphereGeometry(.09,12,8),egretMat,0,.28,0,g);body.userData.info='ponds:egret';body.scale.set(1.6,1,1);const neck=new T.Group();neck.position.set(.11,.32,0);g.add(neck);add(new T.CylinderGeometry(.018,.022,.2,8),egretMat,0,.1,0,neck);add(new T.SphereGeometry(.03,10,8),egretMat,0,.21,0,neck);add(new T.ConeGeometry(.012,.09,6),mat(0xe6b33a,.5),.05,.21,0,neck).rotation.z=-Math.PI/2;for(const z of [-.03,.03])add(new T.CylinderGeometry(.007,.007,.24,5),legMat,0,.12,z,g);return {g,neck,o:i*1.3}});
 await step(241);
 const live=[];
 // Methane: bubbles swell and pop leaving ripple rings, then drift up as CH4 (and a little H2S).
 await step(243);
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),mat(0xb79a72,.07,.05,{transparent:true,opacity:.46,envMapIntensity:1.6,depthWrite:false}),60);bubbles.renderOrder=2;{const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<60;i++)bubbles.setMatrixAt(i,z)}scene.add(bubbles);
 await step(244);
 const bub=Array.from({length:60},()=>({x:-4.2+(rnd()-.5)*4.2,z:(rnd()-.5)*3.4,ph:rnd(),sp:.4+rnd()*.6}));
 await step(245);
 const ringGeo=new T.RingGeometry(.7,1,20);ringGeo.rotateX(-Math.PI/2);const rings=new T.InstancedMesh(ringGeo,new T.MeshBasicMaterial({color:0xd8d2bf,transparent:true,opacity:.35,depthWrite:false}),60);rings.frustumCulled=false;scene.add(rings);
 function textTex(t,color){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.font='bold 38px Arial';g.textAlign='center';g.fillStyle='rgba(0,0,0,.45)';g.fillText(t,66,46);g.fillStyle=color;g.fillText(t,64,44);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
 await step(247);
 const gasTex=textTex('CH₄','#ffe27a'),smellTex=textTex('H₂S','#c9f59a');
 await step(248);
 const gas=Array.from({length:10},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:i%4===3?smellTex:gasTex,transparent:true,depthWrite:false,opacity:0}));s.renderOrder=2;s.userData={info:i%4===3?'ponds:h2s':'ponds:ch4',o:i/10,x:-4.2+(rnd()-.5)*3.6,z:(rnd()-.5)*3};scene.add(s);return s});
 await step(249);
 const RN=hi?870:480,rp=new Float32Array(RN*6);for(let i=0;i<RN;i++){const x=(rnd()-.5)*32,y=rnd()*12,z=(rnd()-.5)*18;rp.set([x,y,z,x+.05,y-.45,z],i*6)}const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rp,3));
 await step(250);
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xcfe3ea,transparent:true,opacity:.45}));rain.visible=false;rain.frustumCulled=false;scene.add(rain);
 await step(251);
 const spill=add(new T.PlaneGeometry(1.2,1.6),mat(0x5a4426,.3,0,{transparent:true,opacity:0}),9.2,.06,-.4,scene,false);spill.rotation.x=-Math.PI/2;
 await step(252);
 const fish=[0,1,2].map(i=>{if(N){const f=new T.Group();f.position.set(11.4,-1,-4+i*4);scene.add(f);creature('fish',f,-Math.PI/2,0,0,0,.9);f.userData.o=i*1.7;return f}const f=add(new T.SphereGeometry(.1,10,8),mat(0x9fb3b8,.3,.4),11.4,-1,-4+i*4,scene,false);f.scale.set(2.2,.8,.8);f.userData.o=i*1.7;return f});
 await step(253);
 const birds=Array.from({length:5},(_,i)=>{const g=new T.Group();scene.add(g);if(N){const b=new T.Group();b.rotation.y=Math.PI;g.add(b);creature('birdbody',b,0);const w1=creature('wing',b,0),w2=creature('wing',b,0);w2.scale.x=-1;return {g,w1,w2,a:i*1.25,r:9+i*1.6,h:5+i*.5}}const w1=add(new T.BoxGeometry(.3,.01,.08),mat(0x2b2b28,.7),.15,0,0,g,false),w2=add(new T.BoxGeometry(.3,.01,.08),mat(0x2b2b28,.7),-.15,0,0,g,false);return {g,w1,w2,a:i*1.25,r:9+i*1.6,h:5+i*.5}});

 /* ---------- embankment ground model: crest height, slopes and the water you cannot walk into ---------- */
 function sdPond(P,x,z){const r=.9,qx=Math.abs(x-P.cx)-(P.w/2-r),qz=Math.abs(z)-(P.d/2-r);return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r}
 function bankHeight(sd){if(sd>=1.35)return 0;if(sd>=.55)return CREST*(1.35-sd)/.8;if(sd>=0)return CREST;if(sd>=-.8)return CREST+(FLOOR-CREST)*(-sd/.8);return FLOOR}
 function groundAt(x,z){let h=0;for(const p of ponds)h=Math.max(h,bankHeight(sdPond(p,x,z)));return h}
 await step(259);
 const edge=(x,z)=>ponds.findIndex(P=>{const d=sdPond(P,x,z);return d>-.12&&d<.62});
 await step(260);
 const blocked=(x,z)=>ponds.some(P=>sdPond(P,x,z)<-.14);
 /* ---------- the crew: every worker has a shift of real jobs around the ponds ---------- */
 await step(262);
 const world=await populateInSteps(step,scene,{steel,brass:mat(0xc9a23f,.4,.6),cement:cementMat,dark,base:mat(0x6f7f60,.9),leaf:mat(0x506a43,.78),nature:N,people:await peopleKit(renderer,coming)},'ponds');
 /* ---------- molecules: what happens inside each pond (toggle "Molecules") ---------- */
 // Mill service frontage and louvers. All static pieces share material batches.
 await step(265);
 const panes=mat(0x426674,.16,.46),trim=mat(0xe6dfc8,.7),rust=mat(0x994727,.65);
 await step(266);
 if(bare){
 for(let j=0;j<6;j++){
  const x=-14.05+.575*j;
  box(x,1.56,1.214,.49,.63,.045,panes);box(x,1.85,1.24,.52,.026,.035,trim);
  box(x,1.56,1.24,.018,.63,.035,steel);box(x-.274,.02,1.245,.047,2.59,.048,steel)
 }
 await step(271);
 for(const z of [-1.46,-.77,-.08,.61]){
  box(-10.88,1.64,z,.04,.56,.58,dark);
  for(let j=0;j<6;j++)box(-10.838,1.64+j*.096,z,.067,.029,.57,steel).rotation.z=-.28
 }
 await step(275);
 box(-12.55,.01,1.23,1.68,1.37,.09,dark);
 await step(276);
 for(let j=0;j<14;j++)box(-12.55,.04+j*.093,1.285,1.58,.074,.04,steel);
 await step(277);
 box(-12.55,1.36,1.41,2.1,.073,.53,rust);
 await step(278);
 for(const x of [-13.48,-11.62]){cyl(x,0,1.52,.046,.62,yellow);cyl(x,.38,1.52,.048,.09,dark)}
 await step(279);
 for(let j=0;j<4;j++)cyl(-11.4,3.52+j*.31,-2.1,.263,.158,rust);
 await step(280);
 for(let j=0;j<5;j++)box(-9.63,.51+j*.12,-2.278,.82,.046,.079,steel).rotation.x=-.24;
 await step(281);
 for(let i=0;i<2;i++){
  const x=-8.3+i*.45;box(x,.02,-3.6,.026,.66,.024,steel)
 }
 }
 // Layered distant ridges keep the horizon continuous at eye height.
 await step(285);
 if(N)scene.add(N.view());
 else for(let layer=0;layer<3;layer++){
  const geo=new T.CylinderGeometry(38+layer*13,33+layer*13,1,192,1,true);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=Math.atan2(p.getX(i),p.getZ(i))+layer*2.45;
   p.setY(i,p.getY(i)<0?-1:2.5+layer*2.45+Math.sin(a*6)*1.28+Math.sin(a*13)*.5+Math.cos(a*23)*.38+Math.sin(a*56)*.21)
  }
  add(geo,new T.MeshBasicMaterial({color:[0x294e3b,0x44675c,0x728e81][layer],side:T.BackSide}),0,0,0,scene,false)
 }
 await step(294);
 for(const x of [-13.4,-15.6])for(const z of [6,8.2,10.4]){
  contactShadow(scene,x,.018,z,1.55,1.5,.46);
  for(let j=0;j<13;j++){
   const a=j*2.4,r=.21+rnd()*.34;
   add(new T.IcosahedronGeometry(.033,0),j%3?rust:dark,x+Math.cos(a)*r,.031,z+Math.sin(a)*r).scale.y=.78
  }
 }
 await step(301);
 const palmsMid=N?N.palm(1):oilPalm({fronds:20,leaflets:13,lod:1,bunches:2,height:2.7}),farther=N&&N.palmMaterial(1);
 await step(302);
 const updateGrove=crownLOD(scene,nearMesh,palmsMid,N&&N.palmMaterial(1,{vary:true}));
 await step(303);
 const updateHarvest=crownLOD(scene,world.harvestPalms,palmsMid,farther);scene.userData.lod=c=>{updateGrove(c,false);updateHarvest(c,false);updateOuter?.(c)};
 await step(304);
 const water=pondWater({scene,kit,ponds,trapTop,flow,hi,mat,box,add,pipe,steel,yellow,dark,stat,extraInfo});
 await step(305);
 const surface=pondSurface({scene,kit,ponds,crust,bubbles,rings,sites:bub,hi,mat,add,box,cyl,pipe,stat,steel,dark,yellow,extraInfo,nature:N,palmRows:[...nearPalms.filter(p=>p[1]<-8).map(([x,z])=>[x+1.3,z-.1]),[-14.2,5],[15.1,.8],[15,4.7]]});
 await step(306);
 const works=fieldWork({scene,kit,mat,add,box,steel,dark,extraInfo,world,groundAt,rnd,water});
 await step(307);
 const lift=finishPlant({scene,kit,stat,add,pipe,box,cyl,mat,steel,dark,yellow,brownPipe,grating,brick,roadTex,ex,upper,arm,fore,bucket,tip,bed,track,cake});
 await step(308);
 premiumSurfaces(scene,tier,renderer);mergeStatic(stat);
 // Only fine close textures benefit from high anisotropic filtering.
 await step(310);
 scene.traverse(o=>{
  const m=o.material;
  if(!m?.map||o.isSprite)return;
  if(o.isInstancedMesh||m===groundMat||m===bankGrass||m===crestMat||m===road)m.map.anisotropy=2
 });

 /* ---------- camera, picking, controls ---------- */
 await step(317);
 const goal=new T.Vector3(-1,.53,0),look=goal.clone();let yaw=.23,pitch=.69,dist=22.6,sy=yaw,sp2=pitch,sd=dist;
 // wide: the task card covers the lower part of a phone's picture, so tasks look across the ponds instead.
 function home(wide=false){const o=opening(wide===true);goal.set(...o.at);yaw=o.yaw;pitch=o.pitch;dist=o.far(canvasEl.clientWidth/Math.max(1,canvasEl.clientHeight)||1.6);select.value='';caption.textContent='Conventional ponds · open to the air';}
 function inspect(i,focus=false){const s=STAGES[i];if(!s)return home();select.value=String(i);goal.set(...s.at);dist=focus?s.d*.74:s.d;pitch=focus?.95:.71;yaw=.25;caption.textContent=s.text;budget.refreshShadows()}
 await step(321);
 select.onchange=()=>select.value===''?home():inspect(+select.value);
 await step(322);
 let drag=null,moved=0;const ray=new T.Raycaster();
 await step(323);
 const orbit=(dx,dy)=>{yaw-=dx;pitch=Math.max(.12,Math.min(1.35,pitch+dy))};
 function pick(u,v){if(incident.active||big.active){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);(big.active?big:incident).tap(ray);return}if(clues.active){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const hit=ray.intersectObjects(pickables,false)[0];if(hit)clues.tap(hit.object.userData.stage);return}if(play.handleClick(u,v))return;ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);const hit=ray.intersectObjects(pickables,false)[0];if(hit)inspect(hit.object.userData.stage)}
 await step(325);
 const visitor=explore(view,canvasEl,camera,world,orbit,pick,()=>{},d=>{dist=Math.max(3.5,Math.min(34,dist+d))});
 await step(326);
 let pins=()=>[];const readable=signs({scene,camera,list:labels,keep:()=>pins()});{if(N){aged(road,{dirt:.2,moss:.12,runs:0,pools:1,ruts:1});aged(crestMat,{dirt:.35,moss:.25,runs:0,pools:.7})}}
 let stormT=0,quiet=false,lift2=0,slide=0,foul=0;
 await step(327);
 const play=pondsPlay({scene,camera,canvas:canvasEl,viewport:view.querySelector('.reactor-frame'),world,visitor,watch(i){
  const a=world.roles[i].actor;goal.copy(a.g.position);goal.y+=.735;dist=2.22;pitch=.18;
  yaw=i===0&&a.g.position.z<2?.15:i===2?1.37:a.heading+Math.PI+.42;
  a.radioHeading=yaw-Math.PI;
  caption.textContent=world.roles[i].person+' · '+world.roles[i].name;
 },flows:works.flows,pondTalk,notes:fieldNotes,extraInfo,isPond:()=>true,isPolluted:()=>stormT>.7,groundAt,edge,blocked,palmSpots:nearPalms});
 await step(333);
 world.setRiverHealth?.(()=>stormT<.7);
 await step(334);
 const lens=chemistryLens({scene,view,ponds,works,tier,inspect,walking:visitor.isWalking});
 await step(335);
 const labelsButton=document.createElement('button');labelsButton.textContent='Labels';labelsButton.setAttribute('aria-pressed','true');
 await step(336);
 labelsButton.onclick=()=>{const on=labelsButton.getAttribute('aria-pressed')!=='true';labelsButton.setAttribute('aria-pressed',on);labels.forEach(s=>s.visible=on)};
 await step(337);
 view.querySelector('[data-act=mol]').after(labelsButton);
 await step(338);
 const flowButton=document.createElement('button');flowButton.dataset.noi18n='';flowButton.setAttribute('aria-pressed','false');
 await step(339);
 const nameFlow=()=>flowButton.textContent=words('Flow path|Laluan air');addEventListener('pome-lang',nameFlow);nameFlow();
 await step(340);
 flowButton.onclick=()=>{const on=!surface.flow;surface.showFlow(on);flowButton.setAttribute('aria-pressed',on);if(on){home();caption.dataset.noi18n='';caption.textContent=words('Follow the arrows: mill → oil trap → anaerobic → facultative → aerobic → river|Ikut anak panah: kilang → perangkap minyak → anaerobik → fakultatif → aerobik → sungai')}else home()};
 await step(341);
 labelsButton.after(flowButton);
 await step(342);
 const clues=pondClues({view,surface,home:()=>home(true),visitor,play,labels:on=>{quiet=!on},inspect:key=>{
  const s={trap:0,anaerobic:1,facultative:2,aerobic:3,outlet:4}[key];inspect(s);
  if(key==='outlet'){goal.set(9.5,.3,1.6);dist=6}
 }});
 await step(346);
 const incident=routeShift({view,scene,world,visitor,play,home:()=>home(true),ground:groundAt,route:()=>'ponds',labels:on=>{quiet=!on},camera(s){goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch}});
 const big=riverRescue({view,scene,visitor,play,home:()=>home(true),labels:on=>{quiet=!on},camera(s){goal.set(...s.at);dist=s.dist;yaw=s.yaw;pitch=s.pitch;budget.refreshShadows()}});
 await step(347);
 learnTools(view.querySelector('.reactor-controls'),[view.querySelector('[data-clues]'),incident.button,big.button,skillsButton()]);incident.prepare(['ponds']);
 await step(348);
 visitor.on('mode',mode=>{caption.hidden=mode!=='orbit'});
 await step(349);
 const section=pondSection({view,renderer,canvas:canvasEl,play,select,visitor,waterMaps:[scumTex,facultTex,aerobicTex]});
 await step(350);
 // The comparison lives with the plant, whose reactor model it uses. Closing it leads back here.
 const compare=document.createElement('button');compare.dataset.noi18n='';compare.dataset.versus='';const nameCompare=()=>compare.textContent=words('Compare two systems|Banding dua sistem');addEventListener('pome-lang',nameCompare);nameCompare();
 compare.onclick=async()=>{const pick=i=>document.querySelector(`[data-option="${i}"]`)?.click();visitor.setMode('orbit');pick(1);await window.pomeLoad3D?.('reactor');if(document.querySelector('[data-option="1"]')?.classList.contains('active'))window.pomeCompare?.(compare,()=>pick(0))};
 lookTools(view,[compare]);lightTools(view,id=>day.set(id));
 tidyTools(view,visitor);
 const chat=view.querySelector('.play-talk');
 await step(351);
 canvasEl.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0;canvasEl.setPointerCapture(e.pointerId)});
 await step(352);
 canvasEl.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);if(visitor.isWalking())visitor.look(dx*.009,dy*.007);else orbit(dx*.006,dy*.005);drag={x:e.clientX,y:e.clientY}});
 await step(353);
 canvasEl.addEventListener('pointerup',e=>{if(drag&&moved<6&&document.pointerLockElement!==canvasEl){const r=canvasEl.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;if(visitor.isWalking())play.handleClick(u,v);else pick(u,v)}drag=null});
 await step(354);
 canvasEl.addEventListener('pointercancel',()=>drag=null);
 pinch(canvasEl,k=>{if(!visitor.isWalking())dist=Math.max(3.5,Math.min(34,dist/k))});
 await step(355);
 canvasEl.addEventListener('wheel',e=>{if(visitor.isWalking()||document.activeElement!==canvasEl&&!document.fullscreenElement)return;e.preventDefault();dist=Math.max(3.5,Math.min(34,dist*(e.deltaY>0?1.1:.9)))},{passive:false});
 await step(356);
 canvasEl.addEventListener('keydown',e=>{if(visitor.isWalking())return;const k={ArrowLeft:()=>yaw+=.12,ArrowRight:()=>yaw-=.12,ArrowUp:()=>pitch=Math.min(1.35,pitch+.08),ArrowDown:()=>pitch=Math.max(.12,pitch-.08)}[e.key];if(k){k();e.preventDefault()}});
 await step(357);
 let storm=false;
 await step(358);
 view.querySelector('.reactor-controls').addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.act;if(!a)return;
  if(a==='storm'){storm=!storm;e.target.setAttribute('aria-pressed',String(storm));rain.visible=storm;caption.textContent=storm?'Storm test · heavy rain fills the open ponds. Watch the last pond and the river.':'Conventional ponds · open to the air';if(storm){goal.set(5,0,0);dist=18}}
  if(a==='gas'){const on=e.target.getAttribute('aria-pressed')!=='true';e.target.setAttribute('aria-pressed',String(on));bubbles.visible=rings.visible=on;gas.forEach(s=>s.visible=on)}
  if(a==='mol'){const on=e.target.getAttribute('aria-pressed')!=='true';e.target.setAttribute('aria-pressed',String(on));lens.show(on)}
  if(a==='in')dist=Math.max(3.5,dist*.85);if(a==='out')dist=Math.min(34,dist*1.18);if(a==='home')home()});

 /* ---------- loop ---------- */
 await step(365);
 let reduced=tierName==='lite',heavy=0,light=0;
 await step(366);
 const auto=savedChoice()==='auto';
 await step(367);
 const budget=frameBudget(renderer,(f,stats)=>{
  fps.textContent=f+' FPS';
  if(!auto||section.active)return;
  // Lower scenery cost only for sustained renderer load. Keep controls and labels crisp.
  // While the browser itself holds the page at 30, each frame has twice the time.
  const k=stats.pace,cost=Math.max(stats.cpuMs,stats.gpuMs??0)/k;
  heavy=f*k<58&&cost>11?heavy+1:0;light=f*k>=59&&cost<9?light+1:0;
  if(heavy>=2&&!reduced){reduced=true;budget.flight(true,false)}
  if(light>=12&&tierName!=='lite'&&reduced){reduced=false;budget.flight(false,false)}
 },{cap:tier.pixels});

 await step(377);
 if(auto&&reduced)budget.flight(true,false);
 await step(378);
 early.settle();early.refresh();
 await uploadMaps(renderer,scene);await linkInParts(renderer,scene,camera);await drawInParts(renderer,scene,camera);
 const lit={key:1,fill:1},sunAt=new T.Vector3(-10,16,9);
 let visible=false,last=performance.now(),time=0,close=false,calmFrames=0;new IntersectionObserver(es=>{visible=es.at(-1).isIntersecting}).observe(view);
 
 function fitShadow(on){close=on;hdBadge.hidden=!on;const cam=sun.shadow.camera;if(on){Object.assign(cam,{left:-6,right:6,top:6,bottom:-6});sun.target.position.copy(look);sun.position.copy(look).add(sunAt)}else{Object.assign(cam,WIDE);sun.target.position.set(0,0,0);sun.position.copy(sunAt)}cam.updateProjectionMatrix();budget.refreshShadows()}
 let lastFit=new T.Vector3(1e9,0,0);
 // The sliders: colour of the ponds and the river, speed of the water, methane in the air.
 const live2=liveDrive({values:()=>window.values?.(),way:()=>0,hold:()=>incident.active}),plume=methanePlume(scene,{sites:[[-5,.8,-.8,.8],[-3.4,.8,.7,.8],[-4.3,.8,1.2,.5]],n:16,size:.42,rise:3.6});
 const riverClear=new T.Color(0x4a7f78),white=new T.Color(0xffffff),pondTone=[[0x7d5230,0xe6f0c8],[0xb0854c,0xd9ffe4],[0xb58f52,0xd2fff0]].map(c=>c.map(h=>new T.Color(h)));
 addEventListener('pome-look',e=>{if(view.hidden||visitor.isWalking()||incident.active||big.active||section.active)return;const i={flow:1,cod:1,capture:1,out:4}[e.detail];if(i===undefined)home();else inspect(i,false)});
 const day=dayLight({scene,sun,hemi,sky:atmosphere,write(v){/* open ground with less light of its own than the plant: dusk stays readable */Object.assign(lit,{key:v.key*(1+.45*v.low),fill:v.fill*(1+.45*v.low)});scene.environmentIntensity*=1+.35*v.low;const u=atmosphere.dome.material.uniforms;u.zen.value.copy(v.zen);u.hor.value.copy(v.hor);scene.fog.color.copy(v.fog);scene.fog.density=.011*v.haze},turn(d){sunAt.copy(d).multiplyScalar(20.9);fitShadow(close)}});day.set(savedLight(),true);
 const first=openingShot({kind:'ponds',frame:view.querySelector('.reactor-frame'),canvas:canvasEl,shot:{yaw:.7,pitch:-.2,far:-.36},allowed:tierName!=='lite'});
 const link=millLink({view,camera,door:[-12.35,1.35,1.3],from:{at:[-11.4,1.2,.4],yaw:.42,pitch:.30,dist:8.4},ways:[0]});pins=()=>link.boxes();
 // On a large picture the parts that rest are kept as a picture; see still-scenery.mjs.
 const solid=solidParts(scene),show=depthFirst(renderer,scene,solid.filter(m=>/^site-/.test(m.name))),still=stillScenery(renderer,scene,solid,show,{watch:true});
 // While the camera travels over a large picture, slightly fewer pixels if a whole frame would be late. At rest every pixel is there.
 const edges=edgesOf(renderer);let ease=1,turns=0;
 function swift(){
  if(!edges)return;const on=still.moving>2,ms=budget.stats.gpuMs;
  if(on&&ms&&++turns%12===0)ease=ms>14.1?Math.max(.82,ease-.03):ms<12?Math.min(1,ease+.01):ease;
  edges.scale=on?ease:1
 }
 function frame(now){requestAnimationFrame(frame);if(view.hidden||!visible||document.hidden||window.pomeAway){budget.idle();last=now;return}
  if(budget.tick(now)){last=now;return}const dt=Math.min(.08,(now-last)/1000);last=now;
  const w=canvasEl.clientWidth,h=canvasEl.clientHeight;if(canvasEl.width!==Math.floor(w*renderer.getPixelRatio())||canvasEl.height!==Math.floor(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  link.begin();if(section.active){section.render(dt,w,h);budget.end();return}
  time+=dt;wind.value=time;atmosphere.update(time);
  ripple.offset.set(time*.01,-time*.03);rippleRiver.offset.set(time*.01,-time*.08);
  {const wet=big.active&&big.now.storm,top=wet?big.now.peak:1;stormT=stormT>top?Math.max(top,stormT-dt/10):Math.max(0,Math.min(top,stormT+(wet?dt/5:storm?dt/18:-dt/(big.active?4:10))));rain.visible=storm||wet}
  if(rain.visible){rainGeo.setDrawRange(0,reduced?RN:2*RN);const p=rainGeo.attributes.position;for(let i=0;i<RN;i++){let y=p.array[i*6+1]-dt*14;if(y<0)y+=12;p.array[i*6+1]=y;p.array[i*6+4]=y-.45}p.needsUpdate=true}
  day.step(dt);sun.intensity=2.2*lit.key*(1-.55*stormT);hemi.intensity=1.02*lit.fill*(1-.3*stormT);
  for(const p of ponds)p.surf.position.y=p.surf.userData.base+stormT*.12;
  crust.visible=!lens.C.root.visible;
  const over=stormT>.7;spill.material.opacity=Math.max(0,(stormT-.7)*2.7);alert.hidden=!over;
  // The open incident is about brown water at the outlet, so show it there too.
  live2.step(time);const flowing=big.drive(live2.now,dt);big.step(dt,time,camera);[P1,P2,P3].forEach((p,i)=>{const k=i?flowing.murk:flowing.dirt;p.surf.material.color.copy(white).lerp(pondTone[i][k>0?0:1],Math.abs(k))});plume.step(time,Math.min(1,(flowing.escape-1)/.8));
  foul+=((incident.active?.42:0)-foul)*(1-Math.exp(-dt*2));riverMat.color.copy(riverClean).lerp(riverClear,Math.max(0,-flowing.murk)).lerp(riverDirty,Math.max(foul,(stormT-.7)*1.7,Math.max(0,flowing.murk)**.7));if(!over)spill.material.opacity=foul;
  if(bubbles.visible){
   gas.forEach(s=>{const f=(s.userData.o+time*.06)%1;s.position.set(s.userData.x+Math.sin(time*.5+s.userData.o*9)*.4,.9+f*4,s.userData.z+f*1.2);const k=.55+f*.4;s.scale.set(k,k*.5,1);s.material.opacity=s.userData.o<flowing.escape?f<.15?f/.15:1-(f-.15)/.85:0})}
  water.step(time,stormT,play.sound,live2.clock.water);surface.step(dt,time,stormT);
  smoke.forEach(s=>{const f=(s.userData.o+time*.05)%1;s.position.set(-11.4+f*2.5,4.9+f*4,-2.1+f*1.2);s.scale.setScalar(.6+f*2.4);s.material.opacity=.45*(1-f)});
  egrets.forEach(e=>{const c=(time*.4+e.o)%4;e.neck.rotation.z=c<.5?-.9*Math.sin(c/.5*Math.PI):.1*Math.sin(time*2+e.o);e.g.position.y=P3.surf.position.y-.05});
  birds.forEach(b=>{const a=b.a+time*.25;b.g.position.set(-1+Math.cos(a)*b.r,b.h+.3*Math.sin(time+b.a),Math.sin(a)*b.r*.6);b.g.rotation.y=-a;const fl=.6*Math.sin(time*9+b.a*4);b.w1.rotation.z=fl;b.w2.rotation.z=-fl});
  fish.forEach(f=>{const c=(time*.5+f.userData.o)%5;const healthy=stormT<.7&&(big.active?big.now.fish:flowing.murk<.55);f.visible=healthy&&c<.7;if(f.visible){f.position.y=.05+Math.sin(c/.7*Math.PI)*.45;f.rotation.z=Math.cos(c/.7*Math.PI)*.9}});
  for(const fn of live)fn(dt,time);
  world.animate(time);const walking=visitor.frame(dt);play.update(dt);works.step(dt,time,visitor,play.sound);lens.step(dt,stormT);
  lift(time);
  const k=1-Math.exp(-dt*6);sy+=(yaw-sy)*k;sp2+=(pitch-sp2)*k;sd+=(dist-sd)*k;look.lerp(goal,k);
  // The last bit of the glide is far below one pixel. End it, so that the camera is truly at rest.
  if(Math.abs(yaw-sy)<2e-4&&Math.abs(pitch-sp2)<2e-4&&Math.abs(dist-sd)<2e-3&&look.distanceToSquared(goal)<1e-6){sy=yaw;sp2=pitch;sd=dist;look.copy(goal)}
  const film=first.step(dt,{yaw,pitch,dist},walking||clues.active||incident.active||big.active||lens.C.root.visible||link.arriving);if(film){sy=film.yaw;sp2=film.pitch;sd=film.dist}
  const taken=walking||clues.active||incident.active||big.active||lens.C.root.visible,came=link.step(dt,{at:goal,yaw,pitch,dist},taken);if(came){look.copy(came.at);sy=came.yaw;sp2=came.pitch;sd=came.dist}
  if(!walking){camera.position.set(look.x+sd*Math.cos(sp2)*Math.sin(sy),look.y+sd*Math.sin(sp2),look.z+sd*Math.cos(sp2)*Math.cos(sy));camera.lookAt(look)}else look.copy(visitor.position);
  // Slide the picture up while a question panel covers the lower part of the view.
  const side=walking?null:big.active?big.cover:incident.cover,cover=clues.active?clues.cover/2:side?side.y/2:0;lift2+=(cover-lift2)*k;slide+=((side?side.x/2:0)-slide)*k;if(Math.abs(cover-lift2)<.05)lift2=cover;incident.step(time,camera);
  if(lift2>.5||slide>.5)camera.setViewOffset(w,h,-slide,lift2,w,h);else if(camera.view?.enabled)camera.clearViewOffset();
  // HD when close: shadows fitted tightly around what you are looking at.
  const near=walking||sd<8.5;if(!close&&near)fitShadow(true);else if(close&&!walking&&sd>10.5)fitShadow(false);else if(close&&look.distanceToSquared(lastFit)>9){fitShadow(true)}
  if(close&&look.distanceToSquared(lastFit)>9)lastFit.copy(look);
  const labelled=labelsButton.getAttribute('aria-pressed')==='true'&&chat.hidden&&!quiet&&!first.on;for(const s of labels)s.visible=labelled;readable.update(dt,{w,h,walking});weather(dt,stormT);
  camera.updateMatrixWorld();link.place(w,h,!taken&&!first.on&&chat.hidden);updateGrove(camera,reduced);updateHarvest(camera,reduced);updateOuter?.(camera);swift();drawSmooth(renderer,()=>still.draw(camera));budget.end();
  if(calmFrames<150&&++calmFrames===150)section.prepare().catch(e=>console.warn('Inside view not prepared',e));
 }
 home();sy=yaw;sp2=pitch;sd=dist;look.copy(goal);
 {const melt=first.start({yaw,pitch,dist}),turned=early.end(melt);if(turned){first.end();yaw=sy=turned.yaw;pitch=sp2=turned.pitch}view.removeAttribute('aria-busy')}
 requestAnimationFrame(frame);
 function sync(){const on=option.classList.contains('active');view.hidden=!on;play.sound.pause(!on);if(!on){incident.close(false);big.close(false);section.close();visitor.stop();play.sound.hush()}if(on){diagram.style.display='none';budget.refreshShadows()}}
 new MutationObserver(sync).observe(option,{attributes:true,attributeFilter:['class']});sync();
 canvasEl.addEventListener('webglcontextlost',()=>{view.remove();delete panel.dataset.ponds3d;diagram.style.display='';stopped(panel,'lost','#ponds')});
 if(new URLSearchParams(location.search).has('debug'))shaderReport(renderer),window.__ponds={still,show,live:live2,riverMat,plume,day,first,surface,clues,incident,big,renderer,scene,camera,budget,inspect,atmosphere,world,visitor,play,water,works,lens,section,labels,groundAt,edge,blocked};
}
