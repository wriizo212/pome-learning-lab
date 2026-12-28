import {T,V,finishes,maker,rbox,rig,lights,label,onScreen,clamp,calm,shade} from './game-kit.mjs?v=lab102';
import {sky,oilPalm,palmMaterial} from './life.mjs?v=lab102';
import {SHAPE,pieces,hash,mod,mound,flame,puffs} from './mill-parts.mjs?v=lab102';
/*
 The yard behind the mill: a belt brings one thing at a time, and four places wait for it. The
 learner drags the thing to a place, or taps the place. Each place shows what it was given: the
 fire grows, the soil is covered, the store fills up and the tank rises.
*/
const say=t=>window.pomeT?.(t)??t,AT=[-5.0,-2.05,2.05,5.0],Z=1.35,BIG=1.35,REST=[0,1.12,-1.55];
const NAMES=['Boiler','Plantation','Store','POME tank'];
export async function world({renderer,tier,env,emit,pause,nature:N=null}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1.4,.5,140),F=finishes(),flat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.8}),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x9fc3c4);scene.environment=env;scene.environmentIntensity=.62;scene.fog=new T.Fog(0xbdd2c8,34,80);
 lights(scene,tier,{sun:[-6,11,8],power:2.8,span:9,fill:1.1});sky(scene,{zenith:0x4d7f99,horizon:0xcfe0d8,ground:0x55624f});
 const view=rig(camera,{target:[0,1.3,-.35],pitch:.5,wide:14.5,tall:7.6,swing:.38,tilt:[.22,.95],near:.7,far:1.15});
 await pause();
 const lawn=put(new T.PlaneGeometry(120,80).rotateX(-Math.PI/2),N?new T.MeshLambertMaterial({map:N.ground('turf',60,40),color:N.tint.turf}):F.paint(0x6c8f4c,.95,0),0,-.02,-12);lawn.castShadow=false;
 const slab=box(15.6,.08,8.2,F.stone,0,-.05,-.4,.03);slab.castShadow=false;
 await pause();
 // The back of the mill, and palms behind it.
 const wall=F.paint(0x41695f,.6,.35);for(let i=0;i<30;i++)box(.5,4.2,.12,wall,-7.4+i*.51,0,-4.75+(i%2)*.05,.02);box(15.8,.22,.7,F.darkSteel,0,4.15,-4.65,.04);box(2.5,2.15,.1,F.dark,0,.35,-4.6,.03);
 await pause();
 {const geo=N?N.palm(1,{height:3.4,seed:4}):oilPalm({lod:1,height:3.4,seed:4,fronds:24}),mat=N?N.palmMaterial(1,{vary:true}):palmMaterial(.01),many=new T.InstancedMesh(geo,mat,14),o=new T.Object3D();for(let i=0;i<14;i++){o.position.set(-17+i*2.7,0,-8.4-(i%3)*2.2);o.rotation.y=i*1.9;o.scale.setScalar(.95+.35*hash(i));o.updateMatrix();many.setMatrixAt(i,o.matrix)}many.computeBoundingSphere();scene.add(many)}
 await pause();
 // The belt comes out of the mill and stops under a steel frame.
 const strap=F.rubber.clone();box(1.25,.1,3.9,F.darkSteel,0,.62,-2.65,.03);const top=put(rbox(1.06,.06,3.8,.02),strap,0,.76,-2.65);top.receiveShadow=true;
 for(const x of [-.6,.6]){box(.07,.2,3.9,F.yellow,x,.66,-2.65,.02);for(const z of [-4.2,-1.0])box(.1,.64,.1,F.darkSteel,x,0,z,.02)}
 const rollers=Array.from({length:11},(_,i)=>{const r=put(new T.CylinderGeometry(.055,.055,1.06,14).rotateZ(Math.PI/2),F.steel,0,.70,-4.45+i*.35,false);return r});
 const pad=put(new T.CylinderGeometry(.72,.8,.12,48),F.steel,0,.72,-1.55);pad.receiveShadow=true;const halo=put(new T.TorusGeometry(.74,.035,10,64).rotateX(Math.PI/2),F.glow(0xd7f88e).clone(),0,.86,-1.55,false);
 await pause();
 /* ---------- four places ---------- */
 const spots=AT.map((x,i)=>{const g=new T.Group();g.position.set(x,0,Z);scene.add(g);const m=maker(g),ring=m.put(new T.TorusGeometry(1.32,.045,10,72).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xd7f88e,emissive:0xd7f88e,emissiveIntensity:.2,roughness:.4}),0,.05,0,false);shade(g,1.5,0,0,.32);
  const hit=new T.Mesh(new T.BoxGeometry(3.1,3,2.9),new T.MeshBasicMaterial({visible:false}));hit.position.y=1.3;hit.userData.i=i;g.add(hit);const tag=label(()=>say(NAMES[i]),{size:.36});tag.material.depthTest=false;tag.position.set(0,.12,1.75);tag.center.set(.5,.5);g.add(tag);return {g,m,ring,hit,tag,shake:9,glow:0,fill:0}});
 const mass=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.85});
 // Boiler: brick, a steel front and an open fire door.
 const fire=flame();{const {m}=spots[0],brick=F.paint(0x9a4f35,.85,0);m.box(1.9,1.75,1.5,brick,0,.05,-.25,.05);for(let r=1;r<7;r++)m.box(1.92,.018,1.52,F.stone,0,.05+r*.25,-.25,.004);m.box(1.5,1.5,.1,F.darkSteel,0,.14,.52,.05);m.box(.98,.82,.06,F.dark,0,.4,.56,.03);const f=m.put(new T.PlaneGeometry(.88,.74),fire.material,0,.80,.605,false);f.receiveShadow=false;
  m.cyl(.62,.62,1.7,F.steel,0,0,0,48);const drum=m.group.children.at(-1);drum.rotation.z=Math.PI/2;drum.position.set(0,2.05,-.25);m.cyl(.17,.2,2.3,F.grey,.62,1.6,-.5,28);m.tube([[-.5,2.55,-.25],[-.5,2.95,-.25],[-1.15,2.95,-.25],[-1.15,1.2,-.25]],.055,F.white);const door=m.box(.1,.8,.72,F.darkSteel,-.56,.41,.92,.03);door.rotation.y=.25}
 const smoke=puffs(scene,40);let heat=.35;smoke.add({at:[AT[0]+.62,4,Z-.5],n:9,life:4.2,rise:.8,wind:[.45,0,-.1],from:.25,to:1.4,wide:.1,alpha:.28,tint:0xd8d8d2,far:60,on:()=>heat});
 await pause();
 // Plantation: a palm on bare soil that is covered bunch by bunch.
 {const {m,g}=spots[1];m.put(mound(2.5,2.2,.16,{bump:.05}),F.soil,0,.04,0,false).receiveShadow=true;const p=m.put(N?N.palm(1,{height:1.9,seed:9}):oilPalm({lod:1,height:1.9,seed:9,fronds:24}),N?N.palmMaterial(1):palmMaterial(.01),-.25,.08,-.45);p.scale.setScalar(.72)}
 const cover=pieces(spots[1].g,SHAPE.empty(.2,90),mass,14,{shadow:true});for(let i=0;i<14;i++){const a=i*2.4,r=.45+.55*hash(i);cover.set(i,-.1+Math.cos(a)*r,.24,.12+Math.sin(a)*r*.72,a,a*2,0,i<3?1:0)}cover.done();cover.mesh.frustumCulled=false;
 await pause();
 // Store: an oil tank with a gauge, and a crate of kernels.
 const gauge=(()=>{const {m}=spots[2];m.cyl(.72,.75,1.75,F.steel,-.42,.05,-.3,56);m.put(new T.SphereGeometry(.72,44,14,0,6.283,0,1.571),F.steel,-.42,1.8,-.3).scale.y=.28;m.tube([[-.42,2.0,-.3],[-.42,2.3,-.3],[.42,2.3,-.3],[.42,2.3,-1.1]],.05,F.brass);const glass=m.put(new T.CylinderGeometry(.07,.07,1.3,18,1,true),F.glass,-.42,1.0,.47,false);glass.renderOrder=3;const o=m.put(new T.CylinderGeometry(.052,.052,1,16).translate(0,.5,0),new T.MeshStandardMaterial({color:0xe08a1c,emissive:0x8a3a05,emissiveIntensity:.35,roughness:.2}),-.42,.37,.47,false);
  for(const [w,d,x,z] of [[1.05,.05,.72,.98],[1.05,.05,.72,.12],[.05,.86,.22,.55],[.05,.86,1.22,.55]])m.box(w,.5,d,F.wood,x,.05,z,.02);return o})();
 const kern=pieces(spots[2].g,SHAPE.kernel(.055),mass,150);const kernels=lv=>{for(let i=0;i<150;i++){const n=70+lv*80;if(i<n)kern.set(i,.72+(hash(i)-.5)*.86,.13+Math.floor(i/40)*.075+.04*hash(i+2),.55+(hash(i+5)-.5)*.72,i,i*2,0,1);else kern.hide(i)}kern.done()};kernels(0);
 await pause();
 // POME tank: concrete, brown water, three pipes.
 const water=(()=>{const {m}=spots[3];for(const [w,d,x,z] of [[2.5,.16,0,-1],[2.5,.16,0,1],[.16,2.1,-1.17,0],[.16,2.1,1.17,0]])m.box(w,.95,d,F.stone,x,.04,z,.02);m.box(2.3,.06,2,F.stone,0,.04,0,.01);const w=m.put(new T.BoxGeometry(2.18,1,1.86).translate(0,.5,0),new T.MeshStandardMaterial({color:0x4d2a12,roughness:.1,normalMap:F.steel.normalMap,normalScale:new T.Vector2(.12,.12)}),0,.09,0,false);[0xe2a03c,0xa9693f,0x58a9dc].forEach((c,i)=>m.tube([[-.6+i*.6,1.75,-1.5],[-.6+i*.6,1.35,-1.5],[-.6+i*.6,1.35,-.75],[-.6+i*.6,1.05,-.75]],.07,F.paint(c,.4,.2)));return w})();
 await pause();
 /* ---------- the nine things ---------- */
 const jar=(liquid,oil=0,bits=0)=>{const g=new T.Group(),m=maker(g),r=.38;const body=m.put(new T.LatheGeometry([[0,0],[r,0],[r+.03,.04],[r+.03,.82],[r-.06,.96],[r-.06,1.04],[r-.02,1.06]].map(p=>new T.Vector2(...p)),48),F.glass,0,0,0,false);body.renderOrder=3;const h=.74;m.put(new T.CylinderGeometry(r-.02,r-.02,h*(1-oil),40),new T.MeshStandardMaterial({color:liquid,roughness:.12}),0,.03+h*(1-oil)/2,0,false);if(oil)m.put(new T.CylinderGeometry(r-.02,r-.02,h*oil,40),new T.MeshStandardMaterial({color:0xe89a22,emissive:0x7a3503,emissiveIntensity:.3,roughness:.1}),0,.03+h*(1-oil)+h*oil/2,0,false);
  if(bits){const b=pieces(g,SHAPE.shell(.05),mass,bits);for(let i=0;i<bits;i++){const a=i*2.4;b.set(i,Math.cos(a)*(r-.01),.1+.55*hash(i),Math.sin(a)*(r-.01),a,i,0,1)}b.done()}m.cyl(r-.02,r-.02,.09,F.darkSteel,0,1.05,0);return g};
 const heap=(geo,n,r,lift,s=1,mat=mass)=>{const g=new T.Group(),p=pieces(g,geo,mat,n,{shadow:true});for(let i=0;i<n;i++){const a=i*2.4,k=Math.sqrt(i/n),y=lift*(1-k*k);p.set(i,Math.cos(a)*r*k,.05+y*(.4+.6*hash(i)),Math.sin(a)*r*k,i,i*2.1,i*.7,s*(.8+.4*hash(i+3)))}p.done();return g};
 const make={fibre:()=>heap(SHAPE.tuft(.24,30),26,.5,.5,1,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,side:T.DoubleSide})),shell:()=>heap(SHAPE.shell(.11),110,.56,.5,1,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.7,side:T.DoubleSide})),
  empty:()=>{const g=new T.Group(),m=new T.Mesh(SHAPE.empty(.5,260),mass);m.position.y=.48;m.rotation.z=1.2;m.castShadow=true;g.add(m);return g},oil:()=>jar(0xe89a22),kernel:()=>heap(SHAPE.kernel(.085),130,.55,.42),saved:()=>jar(0x5a3215,.55),cond:()=>jar(0xb07a34,.07),sludge:()=>jar(0x3a2110,.03),wash:()=>jar(0x8ba0a0,0,26)};
 const things={};for(const id of Object.keys(make)){await pause();const g=make[id]();g.visible=false;scene.add(g);const f=shade(g,.7,0,0,.35);f.position.y=.01;things[id]=g}
 const steam=puffs(scene,16);steam.add({at:()=>now==='cond'&&!fly?[thing.position.x,thing.position.y+1.1,thing.position.z]:[0,-9,0],n:6,life:1.8,rise:.45,wind:[.05,0,0],from:.12,to:.55,wide:.12,alpha:.4,far:40});
 let S={},now=null,thing=null,came=1,fly=null,drag=null,over=-1,seen=-1;const plane=new T.Plane(V(0,1,0),-1.25),at=V(0,0,0),home=V(...REST),hits=spots.map(s=>s.hit);home.y=.79;
 const hitSpot=p=>p.ray.intersectObjects(hits)[0]?.object.userData.i??-1;
 const near=()=>{let k=-1,d=2.1;AT.forEach((x,i)=>{const q=Math.hypot(at.x-x,at.z-Z);if(q<d){d=q;k=i}});return k};
 const onThing=p=>{if(!thing||fly)return false;p.ray.ray.intersectPlane(plane,at);return Math.hypot(at.x-thing.position.x,at.z-thing.position.z)<.95};
 const target=i=>V(AT[i],[.75,.5,1.4,1.0][i],Z+[.5,.2,.2,0][i]);
 return {
  scene,camera,rig:view,screen(i,x=0,y=.8){return i==='item'?onScreen(camera,thing.position.clone().add(V(0,.4,0))):onScreen(camera,V(AT[i]+x,y,Z))},
  start(){seen=-1;now=null},
  set(s){
   if(!s)return;const fresh=s.turn!==S.turn||s.item!==S.item;S=s;
   if(fresh&&s.item!==now&&!s.sent){if(thing)thing.visible=false;now=s.item;thing=now?things[now]:null;came=0;fly=null;if(thing){thing.visible=true;thing.scale.setScalar(BIG);thing.rotation.set(0,0,0)}}
   if(s.key!==seen){if(seen>=0&&s.sent&&thing){fly={to:target(s.sent.bin),from:thing.position.clone(),t:0,ok:s.sent.ok,i:s.sent.bin};drag=null}seen=s.key}
  },
  down(p){if(!onThing(p)||came<1)return false;drag={x:at.x-thing.position.x,z:at.z-thing.position.z,moved:0};return true},
  move(p,moved){if(!drag)return;drag.moved=moved;p.ray.ray.intersectPlane(plane,at);thing.position.set(clamp(at.x-drag.x,-6.4,6.4),1.25,clamp(at.z-drag.z,-3,2.6));at.copy(thing.position);over=near()},
  up(p,moved){const d=drag;drag=null;const k=over;over=-1;if(!d)return;if(k>=0&&moved>6&&!S.shut?.includes(k))emit('bin:'+k)},
  tap(p){const k=hitSpot(p);if(k>=0)emit('bin:'+k)},
  over(p){if(onThing(p))return 'grab';const k=hitSpot(p);over=k;return k>=0?'pointer':''},
  update(dt,t,k){
   const e=calm()?1:1-Math.exp(-dt*10),run=came<1&&thing;
   if(thing){
    if(fly){fly.t=calm()?1:Math.min(1,fly.t+dt/.62);const u=fly.t,q=u*u*(3-2*u);thing.position.lerpVectors(fly.from,fly.to,q);thing.position.y+=Math.sin(u*Math.PI)*1.5;thing.scale.setScalar(BIG*(fly.ok?1-.6*q:1));if(u>=1){const f=fly;fly=null;if(f.ok){thing.visible=false;spots[f.i].glow=1.6}else{spots[f.i].shake=0;came=1}}}
    else if(thing.visible){if(came<1){came=calm()?1:Math.min(1,came+dt/1.0);const q=1-(1-came)**2;thing.position.set(0,.79,-4.7+3.15*q)}else if(!drag)thing.position.lerp(home,e*.8);thing.rotation.y+=k*(drag?0:.45)}
   }
   if(run&&k){for(const r of rollers)r.rotation.x+=dt*22}
   halo.material.emissiveIntensity=thing&&!fly&&came>=1?.9+.5*Math.sin(t*3.2):.15;
   spots.forEach((s,i)=>{const lv=S.levels?.[i]||0,hot=over===i&&!S.shut?.includes(i);s.shake+=dt;s.g.position.x=AT[i]+(s.shake<.45&&!calm()?Math.sin(s.shake*46)*.05:0);s.glow=Math.max(0,s.glow-dt);const want=hot?1.6:s.glow?1.9:S.shut?.includes(i)?.02:.28;s.ring.material.emissiveIntensity+=(want-s.ring.material.emissiveIntensity)*e;s.fill+=(lv-s.fill)*(calm()?1:1-Math.exp(-dt*2.4));s.tag.userData.size(clamp(20*8.4/this.px,.36,.56)*(hot?1.12:1))});
   heat=.35+.32*spots[0].fill;fire.u.heat.value=.42+.24*Math.min(2,spots[0].fill);fire.u.time.value=t;gauge.scale.y=.22+.5*spots[2].fill/3;water.scale.y=.28+.17*spots[3].fill;
   const c=3+Math.round(spots[1].fill*11);if(c!==this.c){this.c=c;for(let i=0;i<14;i++){const a=i*2.4,r=.45+.55*hash(i);i<c?cover.set(i,-.1+Math.cos(a)*r,.24,.12+Math.sin(a)*r*.72,a,a*2,0,1):cover.hide(i)}cover.done()}
   const kl=Math.round(Math.min(1,spots[2].fill/3)*10)/10;if(kl!==this.kl){this.kl=kl;kernels(kl)}
   if(k){smoke.step(t,camera.position);steam.step(t,camera.position)}
  }
 }
}
