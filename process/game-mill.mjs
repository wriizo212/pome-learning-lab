import {T,V,UNITS,finishes,maker,rbox,rig,lights,label,marker,onScreen,clamp,calm,grains,shade} from './game-kit.mjs?v=lab69';
import {sky,oilPalm,palmMaterial,rippleNormal,grass,asphalt,texture} from './life.mjs?v=lab64';
import {addWaves} from './molecules.mjs?v=lab59';
/*
 The manager's mill. It starts with two open ponds; every card that is bought is built here, and
 taken away again when the card is taken back. River, air, windows and people follow the meters.
*/
const PLOT={cover:[-1.75,-2.75],uasb:[1.55,-2.85],engine:[4.35,-2.7],aeration:[-1.95,.35],membrane:[.95,.4],compost:[-5.1,.75],training:[3.75,.35],lab:[-.55,2.75]};
const ICON={cover:'tent',uasb:'microbe',engine:'bolt',aeration:'wind',membrane:'microscope',compost:'sprout',training:'cap',lab:'flask'};
export async function world({tier,env,emit,pause}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.4,.5,170),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0xb7c9c0);scene.environment=env;scene.environmentIntensity=.5;scene.fog=new T.Fog(0xb9c8bb,24,95);const fresh=new T.Color(0xbccfc6),hazy=new T.Color(0xb3a98a);
 const sun=lights(scene,tier,{sun:[-7,12,8],power:3.1,span:10,fill:1.25}),air=sky(scene,{zenith:0x4d7f99,horizon:0xc3d3c9,ground:0x55624f});
 const view=rig(camera,{target:[.1,.35,.5],pitch:.74,wide:15.2,tall:9.6,swing:.7,tilt:[.35,1.25]});
 await pause();
 const lawn=texture(grass(1024),{repeat:[9,7],aniso:8}),land=put(new T.PlaneGeometry(80,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:lawn,roughness:.95}),0,0,-16.05,false);const near=put(new T.PlaneGeometry(80,30).rotateX(-Math.PI/2),land.material,0,0,21.6,false);
 const yard=box(14.4,.05,6.4,F.stone,.1,0,-1.35,.03);{const p=yard.geometry.attributes.position,u=yard.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/3,p.getZ(i)/3)}yard.material=F.stone;
 await pause();
 const road=put(new T.PlaneGeometry(80,1.5).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:texture(asphalt(512),{repeat:[30,1]}),roughness:.9}),0,.03,-5.6,false);for(let i=0;i<14;i++)put(new T.PlaneGeometry(.7,.06).rotateX(-Math.PI/2),F.white,-9.8+i*1.5,.036,-5.6,false);
 await pause();
 // River along the front.
 const ripples=rippleNormal(256);ripples.repeat.set(16,2);const riverMat=new T.MeshStandardMaterial({color:0x5a4a2c,roughness:.08,metalness:.05,normalMap:ripples,normalScale:new T.Vector2(.45,.45),envMapIntensity:1.8});addWaves(riverMat,{calm:.25,amp:.7});put(new T.PlaneGeometry(80,2.7,140,10).rotateX(-Math.PI/2),riverMat,0,-.08,5.27,false);const dirty=new T.Color(0x5f4724),blue=new T.Color(0x3f9cae);
 for(let i=0;i<46;i++){const s=put(new T.DodecahedronGeometry(.1+.1*((i*31%10)/10),0),F.grey,-9+i*.4,-.02,i%2?3.93:6.6,true);s.rotation.set(i,i*2,0);s.scale.y=.6}
 await pause();
 // The mill: press hall, boiler house, chimney and lit windows.
 const mill=new T.Group();mill.position.set(-5.25,0,-2.9);scene.add(mill);const H=maker(mill),windows=[];H.box(3,1.75,2.3,F.white,0,.05,0,.04);H.box(3.06,.28,2.36,F.teal,0,.3,0,.02);for(const x of [-.75,.75]){const r=H.put(new T.CylinderGeometry(.79,.79,2.42,3,1).rotateX(Math.PI/2),F.teal,x,1.98,0);r.scale.set(1,.42,1);r.rotation.z=0}H.box(1.1,1.2,1.3,F.grey,1.4,.05,1.55,.04);H.cyl(.19,.25,2.6,F.stone,1.05,1.2,-.75,28);H.put(new T.CylinderGeometry(.205,.205,.24,28),F.red,1.05,3.45,-.75);for(let i=0;i<6;i++){const w=H.put(new T.BoxGeometry(.28,.36,.03),new T.MeshStandardMaterial({color:0x2a3836,emissive:0xffd27a,emissiveIntensity:.15,roughness:.2}),-1.22+i*.4,1.12,1.16,false);windows.push(w)}H.box(.7,.85,.05,F.dark,-.85,.05,1.16,.01);
 const smoke=grains(scene,16,new T.SphereGeometry(1,10,8),F.flat(0xf2f2ee,.16),(o,d,t)=>{const k=(d.p+t*.09)%1;o.position.set(-4.2+k*1.9+(d.a-.5)*.3,3.9+k*1.6,-3.65+(d.b-.5)*.3);o.scale.setScalar(.14+k*.5)});
 await pause();
 // Two open ponds, there from the first day.
 const ponds=[[-1.75,-2.75],[-1.75,-2.75]].slice(0,1).concat([[6.45,.3]]).map(([x,z])=>{const g=UNITS.pond();g.scale.set(1.62,1.25,1.5);g.position.set(x,.04,z);scene.add(g);return g});ponds[1].scale.set(1.15,1,1.2);
 await pause();
 // One thing to build for each card.
 const builds={},add=(id,g,scale=1)=>{const h=new T.Group();h.position.set(PLOT[id][0],.05,PLOT[id][1]);g.scale.multiplyScalar(scale);h.add(g);h.visible=false;scene.add(h);builds[id]={h,g,k:0,v:0};return g};
 await pause();
 {const g=new T.Group(),m=maker(g),skinMat=new T.MeshStandardMaterial({color:0xe9efe6,roughness:.42,metalness:.05,side:T.DoubleSide});const dome=m.put(new T.SphereGeometry(1,56,24,0,6.283,0,1.571),skinMat,0,.1,0);dome.scale.set(1.24,.74,.92);for(let i=0;i<5;i++){const a=m.put(new T.TorusGeometry(1,.012,8,60,Math.PI),F.grey,0,.1,0);a.scale.set(1.245,.745,1);a.rotation.y=0;a.position.z=0;a.scale.z=1;a.rotation.y=i*Math.PI/5;a.scale.x=1/Math.hypot(Math.cos(a.rotation.y)/1.245,Math.sin(a.rotation.y)/.925)}const rim=m.put(new T.TorusGeometry(1,.05,12,64).rotateX(Math.PI/2),F.darkSteel,0,.12,0);rim.scale.set(1.25,1,.93);m.tube([[1.05,.35,0],[1.35,.35,0],[1.35,.1,.7],[1.35,.1,1.1]],.05,F.yellow);g.userData.tick=t=>{dome.scale.y=.74+.02*Math.sin(t*1.3)};add('cover',g,1)}
 add('uasb',UNITS.digester(),1.42);add('engine',UNITS.engine(),1.18);add('aeration',UNITS.aeration(),1.3);add('compost',UNITS.compost(),1.2);
 await pause();
 {const g=new T.Group(),m=maker(g);m.box(1.95,.1,1.3,F.stone);for(let i=0;i<4;i++){const c=m.put(new T.CylinderGeometry(.11,.11,1.3,28).rotateZ(Math.PI/2),F.white,-.12,.32+(i%2)*.32,-.34+Math.floor(i/2)*.32);m.put(new T.CylinderGeometry(.125,.125,.08,28).rotateZ(Math.PI/2),F.blue,-.78,c.position.y,c.position.z);m.put(new T.CylinderGeometry(.125,.125,.08,28).rotateZ(Math.PI/2),F.blue,.54,c.position.y,c.position.z)}for(const x of [-.82,.6])for(const z of [-.5,.14])m.box(.05,.85,.05,F.steel,x,.1,z,.01);m.cyl(.27,.27,.95,F.teal,.72,.1,.36);m.lathe([[0,.1],[.16,.08],[.27,0]],F.teal,.72,1.05,.36);m.tube([[.54,.64,-.02],[.74,.64,-.02],[.74,.64,.1]],.035,F.blue);m.box(.36,.55,.2,F.white,-.55,.1,.48,.03);const s=m.put(new T.PlaneGeometry(.24,.2),F.glow(0x7fd8a0),-.55,.5,.585,false);s.receiveShadow=false;add('membrane',g,1.12)}
 await pause();
 const person=(vest,hat,skin=0x9a6846)=>{const g=new T.Group(),m=maker(g);for(const x of [-.075,.075]){m.cyl(.055,.065,.42,F.dark,x,.05,0,16);m.box(.11,.08,.2,F.rubber,x,0,.03,.03)}m.lathe([[0,.5],[.1,.48],[.15,.4],[.155,.12],[.14,0]],F.paint(vest,.6,0),0,.45,0,26);for(const x of [-1,1]){const a=m.put(new T.CapsuleGeometry(.042,.34,4,12),F.paint(vest,.6,0),x*.185,.72,.03);a.rotation.set(-.35,0,x*.14)}m.put(new T.SphereGeometry(.1,24,16),F.paint(skin,.7,0),0,1.05,0);if(hat){m.put(new T.SphereGeometry(.118,24,12,0,6.283,0,1.571),F.paint(hat,.4,0),0,1.08,0);m.cyl(.15,.15,.018,F.paint(hat,.4,0),0,1.07,.02,24)}return g};
 await pause();
 {const g=new T.Group(),m=maker(g);m.box(1.7,.06,1.3,F.wood);m.box(1.3,.78,.05,F.white,0,.5,-.5,.02);for(const x of [-.55,.55])m.box(.05,1.3,.05,F.darkSteel,x,.06,-.54,.01);const line=(w,x,y,c)=>m.put(new T.BoxGeometry(w,.035,.01),c,x,y,-.468,false);line(.42,-.32,1.08,F.teal);line(.3,-.38,.98,F.grey);line(.36,-.35,.88,F.grey);const c=m.put(new T.TorusGeometry(.17,.03,10,32),F.orange,.32,.92,-.47,false);const r=m.box(1.9,.05,1.5,F.orange,0,1.62,-.02,.02);r.rotation.x=.08;for(const x of [-.86,.86])m.box(.05,1.6,.05,F.darkSteel,x,.04,.55,.01);const crew=[[-.45,.32,0xe97835,0xf2d23c,2.9],[0,.5,0xe2c13a,0xffffff,3.2],[.45,.32,0x6fc06b,0xf2d23c,3.5],[-.1,-.28,0x2f78b7,0xffffff,0]].map(([x,z,v,h,a])=>{const p=person(v,h);p.position.set(x,.06,z);p.rotation.y=a;p.scale.setScalar(.92);g.add(p);return p});g.userData.tick=t=>crew.forEach((p,i)=>{p.position.y=.06+Math.abs(Math.sin(t*1.5+i))*.012;p.rotation.y+=Math.sin(t*.9+i)*.0008});add('training',g,1.08)}
 await pause();
 {const g=new T.Group(),m=maker(g);m.box(1.5,.07,1.05,F.stone);m.box(1.15,.72,.8,F.white,-.1,.07,-.06,.03);const r=m.box(1.34,.06,1,F.blue,-.1,.8,-.06,.02);r.rotation.x=.06;m.put(new T.BoxGeometry(.46,.3,.03),F.glow(0xbfe8f2).clone(),-.32,.5,.35,false).material.emissiveIntensity=.35;m.box(.24,.5,.03,F.teal,.22,.07,.345,.01);m.tube([[.62,.12,.2],[.62,.12,.9],[.62,-.02,1.35]],.03,F.steel);m.box(.42,.05,1.3,F.wood,.62,.02,.95,.01);const p=person(0xf2f5f0,0x2f78b7);p.position.set(.62,.07,1.2);p.scale.setScalar(.9);p.rotation.y=0;g.add(p);add('lab',g,1.1)}
 await pause();
 // Pipes appear once both ends exist.
 const links=[[['cover','engine'],[[-.5,.5,-2.2],[-.5,.5,-1.5],[4.35,.5,-1.5],[4.35,.5,-2]],F.yellow],[['uasb','engine'],[[1.55,2.35,-3.6],[1.55,2.35,-4.2],[4.35,2.35,-4.2],[4.35,.9,-4.2],[4.35,.9,-3.2]],F.yellow],[['aeration','membrane'],[[-.75,.35,.35],[-.1,.35,.35]],F.blue],[['membrane','membrane'],[[1.9,.3,1.1],[1.9,.3,1.75],[-6.9,.3,1.75],[-6.9,.3,-1.9],[-6.7,.3,-2.6]],F.blue]].map(([need,pts,mat])=>{const m=tube(pts,.055,mat,.18);m.visible=false;return {m,need}});
 await pause();
 // Village, estate palms and people by the river.
 const lit=[];for(const [x,z,c,a] of [[7.1,-3.2,0xe3c9a0,-.25],[8.5,-1.4,0xbfd8d2,-.4],[8.2,2.6,0xe6b8a0,-.5]]){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;scene.add(g);const m=maker(g);for(const px of [-.5,.5])for(const pz of [-.35,.35])m.box(.07,.25,.07,F.wood,px,0,pz,.01);m.box(1.3,.62,.95,F.paint(c,.8,0),0,.25,0,.02);const r=m.put(new T.ConeGeometry(1.02,.5,4).rotateY(Math.PI/4),F.paint(0x9a4a35,.8,0),0,1.12,0);r.scale.z=.78;for(const wx of [-.35,.35]){const w=m.put(new T.BoxGeometry(.24,.24,.03),new T.MeshStandardMaterial({color:0x3a4644,emissive:0xffd890,emissiveIntensity:.2}),wx,.58,.48,false);lit.push(w)}}
 await pause();
 const folk=[[6.1,3.3,0xc85a8a,-2.6],[6.5,3.1,0x4f8fd0,-2.9],[5.4,3.45,0x6fae5a,-3.3],[7,3.4,0xe0a040,-2.4],[4.8,3.3,0x9a6fc0,-3]].map(([x,z,c,a])=>{const p=person(c,0);p.position.set(x,0,z);p.rotation.y=a+Math.PI;p.scale.setScalar(.72);scene.add(p);return p});
 await pause();
 const geo=oilPalm({lod:1,height:2.1,seed:5,fronds:22}),spots=[];for(let i=0;i<13;i++)spots.push([-12+i*2,-7.6-(i%2)*1.5]);for(let i=0;i<12;i++)spots.push([-13+i*2.3,-11-(i%2)*1.6]);spots.push([-8.8,-3.6],[-8.9,-.8],[-8.3,2],[-9.6,3],[9.9,-3.8],[10.3,.6],[-10.6,-2]);const palms=new T.InstancedMesh(geo,palmMaterial(.02),spots.length),O=new T.Object3D();spots.forEach(([x,z],i)=>{O.position.set(x,0,z);O.rotation.y=i*2.1;O.scale.setScalar(.8+.35*((i*53%10)/10));O.updateMatrix();palms.setMatrixAt(i,O.matrix)});palms.castShadow=palms.receiveShadow=true;palms.frustumCulled=false;scene.add(palms);
 await pause();
 // An empty plot is marked out; the cards in hand float above their plots.
 const plots={};for(const [id,[x,z]] of Object.entries(PLOT)){const g=new T.Group();g.position.set(x,.08,z);scene.add(g);const m=maker(g);const c=F.flat(0xd7f88e,.8).clone();for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){m.put(new T.PlaneGeometry(.42,.06).rotateX(-Math.PI/2),c,sx*.8,0,sz*.62,false);m.put(new T.PlaneGeometry(.06,.34).rotateX(-Math.PI/2),c,sx*.98,0,sz*.48,false)}const mk=marker(ICON[id]);mk.sprite.position.set(x,1.45,z);mk.sprite.visible=false;scene.add(mk.sprite);const tag=label('',{size:.3});tag.position.set(x,.75,z);tag.visible=false;scene.add(tag);plots[id]={g,mat:c,mk,tag,k:0}}
 const dust=grains(scene,26,new T.SphereGeometry(1,8,6),F.flat(0xe6dcc4,.35),o=>o.scale.setScalar(.0001));let puff=null;
 let S={has:{},hand:[],m:{river:40,climate:30,people:50}},cur={river:40,climate:30,people:50},first=true;
 await pause();
 const pick=p=>{let best=null,d=1e9;for(const [id,q] of Object.entries(plots)){if(!q.mk.sprite.visible)continue;const s=q.mk.sprite.position.clone().project(camera),r=Math.hypot((s.x-p.at.x)*camera.aspect,s.y-p.at.y);if(r<.17&&r<d){d=r;best=id}}return best};
 return {
  scene,camera,rig:view,shade:4,start(){first=true},
  set(s){S=s},open(){return S.over?[]:S.hand.filter(h=>!h.locked&&!h.poor).map(h=>h.id)},screen(id){return onScreen(camera,plots[id].mk.sprite.position)},tap(p){const id=pick(p);if(id)emit('card:'+id)},over(p){return pick(p)?'pointer':''},
  update(dt,t,k){
   const e=1-Math.exp(-dt*2),fast=1-Math.exp(-dt*9);for(const n in cur)cur[n]+=(S.m[n]-cur[n])*(first?1:e);
   for(const [id,b] of Object.entries(builds)){const on=!!S.has[id];if(first||calm()){b.k=on?1:0;b.v=0}else{const was=b.k;b.v+=((on?1:0)-b.k)*90*Math.min(dt,.03)-b.v*11*Math.min(dt,.03);b.k+=b.v*Math.min(dt,.03);if(on&&was<.05&&b.k>=.05)puff={x:PLOT[id][0],z:PLOT[id][1],t:0}}b.h.visible=b.k>.02;b.h.scale.set(.6+.4*Math.min(1.05,b.k),Math.max(.001,b.k),.6+.4*Math.min(1.05,b.k));if(k&&b.h.visible)b.g.userData.tick?.(t)}
   if(puff){puff.t+=dt*1.5;const q=puff;dust.mesh.visible=true;dust.mesh.parent&&0;for(let i=0;i<26;i++){const a=i/26*6.283,r=.7+q.t*1.1;O.position.set(q.x+Math.cos(a)*r*1.2,.12+q.t*.3*(1+i%3*.3),q.z+Math.sin(a)*r);O.rotation.set(0,0,0);O.scale.setScalar(Math.max(.0001,.24*Math.sin(Math.min(1,q.t)*Math.PI)));O.updateMatrix();dust.mesh.setMatrixAt(i,O.matrix)}dust.mesh.instanceMatrix.needsUpdate=true;if(q.t>=1){puff=null;dust.mesh.visible=false}}
   ponds[0].children.forEach((c,i)=>{if(i>1)c.visible=!(S.has.cover)});if(k){ponds.forEach(p=>p.userData.tick(t));smoke.step(t);air.update(t)}
   for(const l of links)l.m.visible=l.need.every(n=>S.has[n]);
   riverMat.color.copy(dirty).lerp(blue,clamp((cur.river-25)/60,0,1));ripples.offset.set(t*.05,t*.012);const clear=clamp((cur.climate-20)/65,0,1);scene.fog.color.copy(hazy).lerp(fresh,clear);scene.background.copy(scene.fog.color);scene.fog.near=16+16*clear;scene.fog.far=55+75*clear;
   const power=S.has.engine?1:0;windows.forEach((w,i)=>w.material.emissiveIntensity+=((.15+1.7*power)-w.material.emissiveIntensity)*(1-Math.exp(-dt*(1+i*.6))));lit.forEach(w=>w.material.emissiveIntensity=.1+.9*clamp((cur.people-30)/60,0,1));folk.forEach((p,i)=>{const on=cur.people>=20+i*15;p.visible=on;if(on&&k)p.position.y=cur.people>70?Math.abs(Math.sin(t*3.2+i))*.09:0});
   for(const [id,q] of Object.entries(plots)){const c=S.hand.find(h=>h.id===id),vis=!!c&&!S.over;q.k+=((vis?1:0)-q.k)*(first?1:fast);q.g.visible=!S.has[id]&&(id!=='cover'||vis);q.mat.opacity=vis?.95:.3;q.mat.color.setHex(vis?(c.locked?0xb8bfb6:c.poor?0xffb36b:0xd7f88e):0xf4f6ea);q.mk.sprite.visible=q.k>.03;q.tag.visible=q.k>.5;if(!q.mk.sprite.visible)continue;const s=clamp(44*9.6/this.px,.95,1.7)*q.k;q.mk.sprite.scale.set(s,s,1);q.mk.sprite.position.y=1.45+(calm()?0:.05*Math.sin(t*2.4+PLOT[id][0]));if(c){q.mk.show(1,c.locked?'#8f9a93':c.poor?'#ffb36b':'#d7f88e',false);q.tag.userData.say(String(c.n))}q.tag.position.set(PLOT[id][0]+s*.42,q.mk.sprite.position.y+s*.4,PLOT[id][1]);q.tag.userData.size(s*.34);q.tag.renderOrder=10;q.tag.material.depthTest=false}
   first=false
  }
 }
}
