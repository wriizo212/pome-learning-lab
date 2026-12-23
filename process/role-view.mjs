/*
 3D side of the Mill Arcade role challenges: numbered markers on the mill, a sample drone
 with its rack, a drop that travels along the real pipe routes, and evidence slips that are
 pinned to a case board. The challenge itself lives in role-games.js; everything here can
 also be done with the buttons beside the model.
*/
const PIN={intake:[-4,1.75,-.45],digester:[-.2,3.75,-1.2],polish:[3,1.75,-.1],gas:[3.55,2.75,-2.9],sludge:[-2.6,1.8,2.6],river:[-.4,1.15,4.55]};
const FOOT={intake:[-4,.45,-.45],digester:[-.2,2.2,-1.2],polish:[3,.95,-.1],gas:[3.55,1.5,-2.9],sludge:[-2.6,.55,2.6],river:[-.4,.12,4.55]};
const DIP={intake:[-3.75,.42,-.25],digester:[.99,.42,-.75],polish:[3.75,.42,.2],river:[-.4,.13,4.4]};
const HOME=[4.15,.62,2.3];
const PATHS={
 'intake-digester':[[-4,.5,-.7],[-3.1,.5,-.8],[-2.5,.5,-.8],[-2.5,.5,-1.65],[-2.15,.5,-1.65]],
 'digester-polish':[[.4,.52,-1.65],[.99,.52,-1.65],[.99,.52,-.35],[1.6,.52,-.35],[2.5,.5,-.35]],
 'polish-river':[[4.2,.52,-.35],[5.2,.52,-.35],[5.2,.52,4.05],[5.2,.2,4.25],[4.4,.18,4.6]],
 'digester-gas':[[-.9,2.45,-1.65],[-.9,2.84,-1.65],[-.9,2.84,-3.6],[2.1,2.84,-3.6],[2.1,.8,-3.6],[2.5,.9,-2.2]],
 'digester-sludge':[[-2.1,.35,-.7],[-2.25,.35,.35],[-2.3,.4,1.2],[-2.45,.55,2],[-2.6,.62,2.5]]
};
const TINT={water:0x67d3ee,gas:0xffc65c,sludge:0xb98a5a},LIQUID={intake:0x5d3a1c,digester:0x7a6234,polish:0x6fae9c,river:0x6fb3a0};
const STATE={open:0xe6ff9a,read:0xffe08a,held:0xffffff,right:0x8dff9c,wrong:0xff8a76,hint:0xffd34d};
export function roleView(T,scene,camera,{viewport,targets}){
 const root=new T.Group();root.visible=false;scene.add(root);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const v=new T.Vector3(),w=new T.Vector3(),up=new T.Vector3(0,1,0),V=a=>new T.Vector3(...a);
 const std=(color,roughness=.5,metalness=.1,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
 const add=(parent,geo,mat,x=0,y=0,z=0,shadow=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=shadow;parent.add(m);return m};

 /* ---- numbered markers ---- */
 function disc(n){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});
  g.shadowColor='#0009';g.shadowBlur=16;g.shadowOffsetY=5;g.fillStyle='#fff';g.beginPath();g.arc(128,118,86,0,7);g.fill();g.beginPath();g.moveTo(92,188);g.lineTo(164,188);g.lineTo(128,238);g.fill();
  g.shadowColor='transparent';g.lineWidth=10;g.strokeStyle='#17342a';g.beginPath();g.arc(128,118,72,0,7);g.stroke();g.fillStyle='#10271f';g.font='800 104px "Segoe UI",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,128,124);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const faces=[1,2,3,4].map(disc),ringGeo=new T.RingGeometry(.3,.36,48).rotateX(-Math.PI/2),stemGeo=new T.CylinderGeometry(.012,.012,1,8).translate(0,.5,0);
 const pins=[0,1,2,3].map(i=>{const g=new T.Group(),sprite=new T.Sprite(new T.SpriteMaterial({map:faces[i],depthTest:false,depthWrite:false,transparent:true}));sprite.renderOrder=9;sprite.center.set(.5,.08);g.add(sprite);
  const mat=new T.MeshBasicMaterial({color:0xe6ff9a,transparent:true,opacity:.7,depthWrite:false}),ring=add(g,ringGeo,mat,0,0,0,false),stem=add(g,stemGeo,mat,0,0,0,false);root.add(g);g.visible=false;return {g,sprite,ring,stem,mat,size:0,id:null,state:'open'}});

 /* ---- sample drone, rack and landing table ---- */
 const depot=new T.Group();root.add(depot);
 const white=std(0xeef3ee,.38,.05),dark=std(0x23302d,.5,.4),lime=std(0xc7ee6e,.45,.05),metal=std(0xb9c4c2,.28,.85),glass=new T.MeshStandardMaterial({color:0xdff4f2,roughness:.06,metalness:.05,transparent:true,opacity:.32,depthWrite:false}),cap=std(0x2f7fd0,.4,.05);
 const top=add(depot,new T.CylinderGeometry(.62,.62,.05,48),white,HOME[0],.5,HOME[2]);add(depot,new T.CylinderGeometry(.09,.13,.48,20),metal,HOME[0],.25,HOME[2]);add(depot,new T.CylinderGeometry(.34,.38,.04,32),dark,HOME[0],.03,HOME[2]);
 const pad=add(depot,new T.TorusGeometry(.4,.018,8,48),lime,HOME[0]-.1,.53,HOME[2]-.05,false);pad.rotation.x=Math.PI/2;
 const rack=new T.Group();rack.position.set(HOME[0]+.02,.53,HOME[2]+.42);depot.add(rack);add(rack,new T.BoxGeometry(.72,.035,.17),dark,0,.02,0);add(rack,new T.BoxGeometry(.72,.02,.15),metal,0,.14,0);for(const x of [-.35,.35])add(rack,new T.BoxGeometry(.02,.15,.15),metal,x,.08,0);
 function paper(lines){const c=document.createElement('canvas');c.width=192;c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fbfaf0';g.fillRect(0,0,192,128);g.fillStyle='#2f7fd0';g.fillRect(0,0,192,26);g.fillStyle='#50605a';for(let i=0;i<lines;i++)g.fillRect(16,44+i*24,i%2?112:160,9);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const tagMat=std(0xffffff,.8,0,{map:paper(3)});
 function bottle(){const g=new T.Group();
  const liquid=add(g,new T.CylinderGeometry(.045,.045,.15,20).translate(0,.075,0),std(0x5d3a1c,.25,.02),0,.012,0,false);
  const shell=add(g,new T.LatheGeometry([[0,0],[.054,0],[.056,.02],[.056,.17],[.03,.205],[.03,.225]].map(p=>new T.Vector2(...p)),28),glass,0,0,0,false);shell.renderOrder=3;add(g,new T.CylinderGeometry(.036,.036,.04,20),cap,0,.24,0);
  const label=add(g,new T.CylinderGeometry(.0575,.0575,.08,24,1,true,-1,2),tagMat,0,.1,0,false);label.visible=false;return {g,liquid,label,fill(k,color){liquid.scale.y=Math.max(.01,k);liquid.visible=k>.02;if(color!==undefined)liquid.material.color.setHex(color)}}}
 const rackBottles=[0,1,2,3].map(i=>{const b=bottle();b.g.position.set(-.255+i*.17,.035,0);b.g.visible=false;b.label.visible=true;b.fill(.9);rack.add(b.g);return b});
 const drone=new T.Group();root.add(drone);drone.scale.setScalar(1.35);const body=new T.Group();drone.add(body);
 add(body,new T.SphereGeometry(.17,32,18).scale(1.15,.5,1.35),white);add(body,new T.SphereGeometry(.1,24,14).scale(1,.55,1.1),dark,0,.055,-.06);add(body,new T.CylinderGeometry(.03,.03,.03,18).rotateX(Math.PI/2),std(0x0c1518,.1,.4),0,0,.225);
 const lamp=new T.MeshBasicMaterial({color:0x9dff8c});for(const x of [-.07,.07])add(body,new T.SphereGeometry(.014,10,8),lamp,x,-.01,.21,false);
 const rotors=[],blur=new T.MeshBasicMaterial({color:0xdfeee8,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
 for(const x of [-1,1])for(const z of [-1,1]){const arm=add(body,new T.CylinderGeometry(.016,.022,.3,12),dark,x*.17,.02,z*.17);arm.quaternion.setFromUnitVectors(up,v.set(x,.12,z).normalize());add(body,new T.CylinderGeometry(.03,.034,.06,16),metal,x*.28,.05,z*.28);const r=new T.Group();r.position.set(x*.28,.092,z*.28);body.add(r);add(r,new T.BoxGeometry(.3,.006,.024),dark,0,0,0,false);add(r,new T.CircleGeometry(.155,32).rotateX(-Math.PI/2),blur,0,.004,0,false);rotors.push(r)}
 for(const x of [-.1,.1]){add(body,new T.CylinderGeometry(.008,.008,.3,8).rotateX(Math.PI/2),dark,x,-.17,0);for(const z of [-.08,.08])add(body,new T.CylinderGeometry(.007,.007,.12,8),dark,x,-.115,z)}
 const cord=add(drone,new T.CylinderGeometry(.005,.005,1,6).translate(0,-.5,0),dark,0,-.05,0,false),load=bottle();drone.add(load.g);

 /* ---- travelling drop ---- */
 const flow=new T.Group();root.add(flow);const curves={},tubes={};
 for(const [k,pts] of Object.entries(PATHS)){const c=new T.CatmullRomCurve3(pts.map(V),false,'catmullrom',.08);curves[k]=c;c.getLength();
  const m=new T.Mesh(new T.TubeGeometry(c,72,.095,12),new T.MeshBasicMaterial({color:TINT[k==='digester-gas'?'gas':k==='digester-sludge'?'sludge':'water'],transparent:true,opacity:.62,depthWrite:false}));m.visible=false;flow.add(m);tubes[k]=m}
 const dropMat=new T.MeshStandardMaterial({color:0x67d3ee,emissive:0x67d3ee,emissiveIntensity:.75,roughness:.15}),haloMat=new T.MeshBasicMaterial({color:0x67d3ee,transparent:true,opacity:.22,depthWrite:false});
 const drop=new T.Group();flow.add(drop);add(drop,new T.SphereGeometry(.15,28,18),dropMat,0,0,0,false);const halo=add(drop,new T.SphereGeometry(.24,24,14),haloMat,0,0,0,false);
 // A soft glow that shows through tanks and pipes, so the drop is never lost behind a unit.
 const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',{willReadFrequently:true}),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(.22,'#ffffffcc');r.addColorStop(.3,'#ffffff40');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128);g.lineWidth=5;g.strokeStyle='#ffffffd0';g.beginPath();g.arc(64,64,48,0,7);g.stroke();return new T.CanvasTexture(c)})();
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0x67d3ee,depthTest:false,depthWrite:false,transparent:true}));glow.renderOrder=8;drop.add(glow);
 const beads=new T.InstancedMesh(new T.SphereGeometry(.12,14,10),dropMat,10),mat4=new T.Matrix4();beads.frustumCulled=false;flow.add(beads);

 /* ---- evidence slips and case board ---- */
 const desk=new T.Group();root.add(desk);desk.position.set(4.3,0,2.35);desk.rotation.y=.52;
 const cork=std(0xb98a5a,.95,0);add(desk,new T.BoxGeometry(1.7,1.02,.05),std(0x5b3f28,.7,0),0,1.05,0);add(desk,new T.BoxGeometry(1.6,.92,.03),cork,0,1.05,.022);for(const x of [-.72,.72])add(desk,new T.CylinderGeometry(.03,.03,1.5,14),metal,x,.75,-.05);
 const slipGeo=new T.PlaneGeometry(.36,.27),slipMat=std(0xffffff,.85,0,{map:paper(3),side:T.DoubleSide}),blank=std(0xd9dedb,.85,0,{side:T.DoubleSide}),pinMat=std(0xe2574c,.35,.05),okMat=std(0x6fce63,.35,.05);
 const pinned=[0,1,2,3].map(i=>{const g=new T.Group();g.position.set(i%2?.38:-.38,i<2?1.27:.83,.055);g.rotation.z=[.05,-.04,-.05,.04][i];const page=add(g,slipGeo,slipMat);add(g,new T.SphereGeometry(.022,14,10),okMat,0,.11,.015);desk.add(g);g.visible=false;return {g,page}});
 const flying=add(root,slipGeo,slipMat);flying.visible=false;
 const floats=pins.map(()=>{const m=add(root,slipGeo,slipMat);m.visible=false;return m});

 /* ---- state ---- */
 let role=null,seen=null,move=null,spin=0,focusK=0,hover=null,t=0,tilt=0;const aim=new T.Vector3(),aimTo=new T.Vector3(),pos=V(HOME),last=V(HOME),vel=new T.Vector3(),wasVel=new T.Vector3();let dip=0,filled=0;
 const ease=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2;
 const over=id=>w.set(DIP[id][0],DIP[id][1]+1.25,DIP[id][2]);
 const arc=(a,b,k,out)=>{const e=ease(k),h=Math.min(1.7,a.distanceTo(b)*.28);out.lerpVectors(a,b,e);out.y+=Math.sin(Math.PI*e)*h;return out};
 function begin(m){
  move={...m,t:0,from:pos.clone()};
  if(m.type==='fetch'){move.goal=over(m.to).clone();move.time=2.6}
  else if(m.type==='refuse'){move.goal=new T.Vector3().lerpVectors(pos,over(m.to),.45).clone();move.time=1.5}
  else if(m.type==='deliver'){move.goal=V(HOME);move.goal.y+=.2;move.time=2}
  else if(m.type==='hop'){move.time=1.5+(curves[m.key]?.getLength()||2)*.22}
  else if(m.type==='bounce'){move.goal=V(FOOT[m.to]);move.time=1.1}
  else if(m.type==='pin'){move.time=1.3}
  if(reduced.matches)move.t=move.time;
 }
 const dropAt=(id,matter)=>{if(matter==='gas'&&id==='digester')return V(PATHS['digester-gas'][0]);if(matter==='gas'&&id==='gas')return V(PATHS['digester-gas'].at(-1));if(matter==='sludge'&&id==='digester')return V(PATHS['digester-sludge'][0]);if(matter==='sludge')return V(PATHS['digester-sludge'].at(-1));return V({intake:[-4,.55,-.7],digester:[-.6,.62,-.02],polish:[2.5,.55,-.35],river:[4.4,.25,4.6]}[id]||FOOT[id])};
 const dropPos=new T.Vector3();
 function set(next){
  const kind=next?.kind;if(!next){role=null;root.visible=false;seen=null;move=null;viewport.classList.remove('role-on');return}
  if(!role||role.kind!==kind||role.run!==next.run){pos.copy(V(HOME));last.copy(pos);pos.y+=.2;dip=filled=0;move=null;seen=null;load.g.visible=false;load.label.visible=false;aim.set(0,0,0);focusK=0}
  role=next;root.visible=true;viewport.classList.add('role-on');depot.visible=drone.visible=kind==='courier';flow.visible=kind==='flow';desk.visible=kind==='evidence';flying.visible=false;
  pins.forEach((p,i)=>{const s=next.spots?.[i];p.id=s?.id||null;p.g.visible=!!s;if(!s)return;p.state=s.state||'open';p.sprite.material.map=faces[(s.n||i+1)-1];p.g.position.set(...FOOT[s.id]);p.h=PIN[s.id][1]-FOOT[s.id][1];p.stem.scale.y=p.h;p.sprite.position.y=p.h;const c=STATE[p.state]||STATE.open;p.sprite.material.color.setHex(c);p.mat.color.setHex(c);p.sprite.material.opacity=p.state==='wrong'?.55:1});
  if(kind==='courier'){rackBottles.forEach((b,i)=>{const id=next.rack?.[i];b.g.visible=!!id;if(id)b.fill(.9,LIQUID[id])});load.label.visible=!!next.labelled}
  if(kind==='flow'){const c=TINT[next.matter||'water'];dropMat.color.setHex(c);dropMat.emissive.setHex(c);haloMat.color.setHex(c);glow.material.color.setHex(c);for(const k in tubes)tubes[k].visible=!!next.lit?.includes(k);if(next.at&&!next.move)dropPos.copy(dropAt(next.at,next.matter))}
  if(kind==='evidence')pinned.forEach((p,i)=>{const s=next.board?.[i];p.g.visible=!!s&&!(next.move?.type==='pin'&&next.move.slot===i&&next.move.id!==seen);p.page.material=s==='none'?blank:slipMat});
  if(next.move&&next.move.id!==seen){seen=next.move.id;begin(next.move)}
  if(!next.move)move=null;
 }
 function update(dt){
  if(!role)return;t+=dt;const calm=reduced.matches,k=1-Math.exp(-dt*9);
  if(move)move.t=Math.min(move.time,move.t+dt);const u=move?move.t/move.time:1;
  for(const p of pins){if(!p.id)continue;const hot=p.id===hover||p.state==='held'||p.state==='hint';p.size+=((hot?.98:p.state==='wrong'?.6:.8)-p.size)*k;const bob=calm?0:Math.sin(t*2.2+p.g.position.x)*.035;
   const far=camera.position.distanceTo(p.g.position)/15;p.sprite.scale.setScalar(p.size*Math.max(.55,Math.min(1.35,far)));p.sprite.position.y=p.h+bob;const pulse=calm?.5:(t*.7+p.g.position.z)%1;p.ring.scale.setScalar(.7+pulse*.7);p.mat.opacity=(p.state==='wrong'?.25:.75)*(1-pulse*.6)}
  aimTo.set(0,0,0);let focus=0;
  if(role.kind==='courier'){
   if(move){
    if(move.type==='refuse'){const s=Math.sin(Math.PI*u);pos.lerpVectors(move.from,move.goal,s);pos.y+=Math.sin(Math.PI*2*u)*.05;lamp.color.setHex(0xff6a55)}
    else{lamp.color.setHex(0x9dff8c);
     if(move.type==='fetch'){const travel=Math.min(1,u/.6),down=Math.min(1,Math.max(0,(u-.6)/.4));arc(move.from,move.goal,travel,pos);dip=Math.sin(Math.PI*down);if(down>.25)filled=Math.max(filled,Math.min(.9,(down-.25)*2));load.g.visible=true;load.fill(filled,LIQUID[move.to]);focus=1;aimTo.set(...DIP[move.to])}
     else if(move.type==='deliver'){arc(move.from,move.goal,u,pos);dip=0;if(u>=1){load.g.visible=false;filled=0}else{load.g.visible=true;load.label.visible=true}focus=.6;aimTo.set(...HOME)}
    }
   }
   drone.position.copy(pos);if(!calm&&(!move||u>=1))drone.position.y+=Math.sin(t*1.9)*.025;
   vel.copy(pos).sub(last).divideScalar(Math.max(dt,.001));last.copy(pos);wasVel.lerp(vel,k);const sp=Math.hypot(wasVel.x,wasVel.z);
   if(sp>.25){const want=Math.atan2(wasVel.x,wasVel.z);let d=want-drone.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));drone.rotation.y+=d*k*.7}
   tilt+=((calm?0:Math.min(.38,sp*.09))-tilt)*k;body.rotation.x=tilt;if(move?.type==='refuse'&&!calm)body.rotation.z=Math.sin(u*Math.PI*6)*.16*(1-u);else body.rotation.z*=1-k;
   const drop=.24+dip*.92;cord.scale.y=Math.max(.01,drop-.18);cord.visible=load.g.visible;load.g.position.y=-drop-.05;
   if(!calm)for(let i=0;i<4;i++)rotors[i].rotation.y+=dt*(i%3?34:-34);
  }
  if(role.kind==='flow'){
   if(move?.type==='hop'){const c=curves[move.key],e=u*u*(3-2*u);c.getPointAt(move.back?1-e:e,dropPos);if(u>.02&&tubes[move.key])tubes[move.key].visible=true;aimTo.copy(dropPos);focus=.9}
   else if(move?.type==='bounce'){w.copy(dropAt(role.at,role.matter));dropPos.lerpVectors(w,move.goal,Math.sin(Math.PI*u)*.35);dropPos.y+=Math.sin(Math.PI*u)*.5}
   drop.position.copy(dropPos);const s=calm?1:1+Math.sin(t*4)*.07;drop.scale.setScalar(s);glow.scale.setScalar(calm?.95:.95+Math.sin(t*4+1)*.12);halo.scale.setScalar(calm?1:1.05+Math.sin(t*4+1)*.18);
   const c=move?.type==='hop'&&curves[move.key],e=u*u*(3-2*u);beads.visible=!!c&&u<1;
   if(beads.visible){for(let i=0;i<10;i++){const a=e-(i+1)*.022;c.getPointAt(Math.max(0,Math.min(1,move.back?1-Math.max(0,a):Math.max(0,a))),v);const z=(1-i/11)*(a>0?1:0);mat4.makeScale(z,z,z).setPosition(v);beads.setMatrixAt(i,mat4)}beads.instanceMatrix.needsUpdate=true}
  }
  if(role.kind==='evidence'){
   floats.forEach((m,i)=>{const p=pins[i];m.visible=!!p.id&&p.state!=='wrong'&&!(move?.type==='pin'&&move.to===p.id);if(!m.visible)return;m.position.copy(p.g.position);m.position.y+=p.h*.45;const open=p.state==='held';m.scale.setScalar(open?1.7:1.15);m.quaternion.slerp(camera.quaternion,1);if(!open&&!calm)m.rotateY(Math.sin(t*1.4+i)*.5)});
   if(move?.type==='pin'){const g=pinned[move.slot];if(u<1){flying.visible=true;if(move.to){v.set(...FOOT[move.to]);v.y=PIN[move.to][1]}else v.set(4.3,3,2.35);g.g.getWorldPosition(w);arc(v,w,u,flying.position);flying.quaternion.copy(camera.quaternion);g.g.getWorldQuaternion(q);flying.quaternion.slerp(q,ease(u));flying.scale.setScalar(1.7-.7*u);flying.material=move.to?slipMat:blank}else{flying.visible=false;g.g.visible=true}aimTo.set(4.3,1,2.35);focus=.45}
  }
  // A small look towards the action. The learner's own orbit and zoom stay in charge.
  if(calm)focus=0;const fk=1-Math.exp(-dt*2.6);focusK+=((move&&u<1?focus:0)-focusK)*fk;aim.lerp(aimTo.multiplyScalar(.42),fk);
 }
 const q=new T.Quaternion(),ray=new T.Raycaster(),p2=new T.Vector3();
 // Markers are picked by their distance on screen, so small ones are still easy to touch.
 function hit(uu,vv){if(!role||role.locked)return null;const W=viewport.clientWidth,H=viewport.clientHeight;let best=null,near=34;
  for(const p of pins){if(!p.id||p.state==='wrong')continue;p2.copy(p.g.position);p2.y+=p.h+p.sprite.scale.y*.42;p2.project(camera);if(p2.z>1)continue;const d=Math.hypot((p2.x*.5+.5-uu)*W,(.5-p2.y*.5-vv)*H);if(d<near){near=d;best=p.id}}return best}
 // Draw every part once while loading, so the first flight never waits for shaders,
 // shadows or textures.
 function rehearse(draw){const off=[];root.traverse(o=>{if(!o.visible){off.push(o);o.visible=true}});const map=pins[0].sprite.material.map;for(const f of faces){pins[0].sprite.material.map=f;draw()}pins[0].sprite.material.map=map;for(const o of off)o.visible=false}
 return {set,update,hit,rehearse,hover(id){hover=id},get active(){return !!role},offset:aim,get zoom(){return 1-focusK*.2},open:id=>pins.some(p=>p.id===id&&p.state!=='wrong')&&!role?.locked,get moving(){return !!move&&move.t<move.time},screen(id){const p=pins.find(p=>p.id===id);if(!p)return null;p2.copy(p.g.position);p2.y+=p.h+p.sprite.scale.y*.42;p2.project(camera);return [p2.x*.5+.5,.5-p2.y*.5]},where:()=>({drone:pos.toArray(),drop:dropPos.toArray()})};
}
