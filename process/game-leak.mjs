import {T,V,finishes,maker,rbox,rig,lights,label,onScreen,clamp,calm,shade,canvas,texture} from './game-kit.mjs?v=lab102';
import {sky,rippleNormal} from './life.mjs?v=lab102';
import {puffs,hash,mod} from './mill-parts.mjs?v=lab102';
/*
 Where POME comes from: three machines, three pipes with a sampling tap, and one tank. A sample
 fills a tall jar; the oil floats up and is compared with a green line, the depth of a normal day.
*/
const say=t=>window.pomeT?.(t)??t,IDS=['cond','sludge','wash'],AX=[-4.5,0,4.5],COLOR={cond:0xa8722e,sludge:0x3d2412,wash:0x86a3a6},PIPE={cond:0xe2a03c,sludge:0xa9693f,wash:0x58a9dc},NORMAL={cond:2,sludge:4,wash:0},TEXT={cond:'Steriliser',sludge:'Settling tank',wash:'Washing floor'};
const MM=.058,OILH=mm=>mm*MM;
export async function world({renderer,tier,env,emit,pause}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1.4,.5,120),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x8fb4b3);scene.environment=env;scene.environmentIntensity=.6;scene.fog=new T.Fog(0xb6cdc4,30,70);
 lights(scene,tier,{sun:[-5,11,9],power:2.7,span:9,fill:1.1});sky(scene,{zenith:0x4d7f99,horizon:0xcfe0d8,ground:0x55624f});
 const view=rig(camera,{target:[0,1.72,-.2],pitch:.34,wide:13.4,tall:7.4,swing:.36,tilt:[.16,.9],near:.62,far:1.15});
 await pause();
 /* deep enough for a tall window */const floor=box(34,.1,22,F.stone,0,-.1,5.55,.03);floor.castShadow=false;const wall=F.paint(0x35594f,.65,.3);for(let i=0;i<34;i++)box(.5,6.6,.12,wall,-8.4+i*.51,0,-5.2+(i%2)*.05,.02);for(const x of [-6.7,-2.25,2.25,6.7])box(.22,4.9,.26,F.darkSteel,x,0,-4.95,.03);box(17,.24,.3,F.darkSteel,0,4.5,-4.95,.03);
 await pause();
 for(let i=0;i<3;i++){const w=box(2.6,.9,.05,F.glass,-4.5+i*4.5,3.3,-5.05,.02);w.castShadow=false}
 const ripple=rippleNormal(256);ripple.repeat.set(3,2);
 /* ---------- three machines ---------- */
 const spots=IDS.map((id,i)=>{const g=new T.Group();g.position.set(AX[i],0,-2.75);scene.add(g);const hit=new T.Mesh(new T.BoxGeometry(4.1,5.6,6.4),new T.MeshBasicMaterial({visible:false}));hit.position.set(0,2.4,1.9);hit.userData.id=id;g.add(hit);shade(g,2,0,0,.32);const tag=label(()=>say(TEXT[id]),{size:.36});tag.position.set(0,3.75,.3);g.add(tag);return {id,g,m:maker(g),hit,tag,ring:null,shake:9}});
 {// Steriliser: a long steel cylinder with a round door and a clock.
  const {m,g}=spots[0];const body=m.put(new T.CylinderGeometry(1.0,1.0,2.7,56),F.steel,0,1.7,-.2);body.rotation.z=Math.PI/2;for(const x of [-1.0,0,1.0])m.put(new T.TorusGeometry(1.02,.05,10,64).rotateY(Math.PI/2),F.darkSteel,x,1.7,-.2);for(const x of [-.85,.85])m.box(.28,.85,1.5,F.darkSteel,x,0,-.2,.03);
  const cap=m.put(new T.SphereGeometry(1.0,48,16,0,6.283,0,1.571),F.red,1.36,1.7,-.2);cap.rotation.z=-Math.PI/2;cap.scale.y=.32;m.tube([[0,2.68,-.2],[0,3.25,-.2],[-1.5,3.25,-.2],[-1.5,3.25,-1.9]],.09,F.white);
 }
 const clock=(()=>{const {m,g}=spots[0],face=texture(canvas(256,(c,s)=>{c.fillStyle='#f6f4e8';c.fillRect(0,0,s,s);c.translate(s/2,s/2);const r=s*.44,A=v=>-Math.PI/2+v/130*Math.PI*2*.92;c.strokeStyle='#3fa35c';c.lineWidth=26;c.beginPath();c.arc(0,0,r*.8,A(75),A(90));c.stroke();c.strokeStyle='#1d2b27';c.fillStyle='#1d2b27';c.font='700 25px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';for(let v=0;v<=120;v+=15){const a=A(v);c.lineWidth=v%30?3:6;c.beginPath();c.moveTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);c.stroke();if(!(v%30))c.fillText(String(v),Math.cos(a)*r*.6,Math.sin(a)*r*.6)}}));
  m.put(new T.CylinderGeometry(.5,.53,.1,48).rotateX(Math.PI/2),F.darkSteel,.62,1.95,.86);m.put(new T.CircleGeometry(.46,48),new T.MeshStandardMaterial({map:face,roughness:.6}),.62,1.95,.915,false);const hand=new T.Group();hand.position.set(.62,1.95,.93);g.add(hand);maker(hand).box(.035,.34,.015,F.red,0,0,0,.005);return hand})();
 await pause();
 // Settling tank: glass, so the oil, the water and the yellow ring can be seen.
 const tank=(()=>{const {m,g}=spots[1];m.put(new T.CylinderGeometry(1.08,1.08,2.35,56,1,true),F.glass,0,1.75,-.1,false).renderOrder=4;m.put(new T.ConeGeometry(1.08,.6,56,1,true).rotateX(Math.PI),F.steel,0,.3,-.1);for(const y of [.6,2.9])m.put(new T.TorusGeometry(1.09,.055,10,72).rotateX(Math.PI/2),F.darkSteel,0,y,-.1);for(let i=0;i<4;i++){const a=.785+i*1.571;m.cyl(.06,.06,.62,F.darkSteel,Math.cos(a)*.95,0,-.1+Math.sin(a)*.95,16)}
  m.put(new T.CylinderGeometry(1.03,1.03,1.45,56),new T.MeshStandardMaterial({color:0x5b3418,roughness:.2}),0,1.33,-.1,false);const oil=m.put(new T.CylinderGeometry(1.03,1.03,.62,56),new T.MeshStandardMaterial({color:0xe08a1c,emissive:0x7a3503,emissiveIntensity:.25,roughness:.12,normalMap:ripple,normalScale:new T.Vector2(.2,.2)}),0,2.365,-.1,false);
  const ring=m.put(new T.TorusGeometry(1.14,.075,12,72).rotateX(Math.PI/2),F.yellow,0,2.06,-.1);m.cyl(.05,.05,3.1,F.steel,1.3,.1,-.1,14);const arm=m.box(.24,.1,.12,F.yellow,1.24,0,-.1,.02);return {ring,arm}})();
 await pause();
 // Washing floor: spinning cones, a drain and an oily valve.
 const drip=(()=>{const {m,g}=spots[2];for(const x of [-.75,.05]){m.put(new T.CylinderGeometry(.42,.1,1.3,40),F.blue,x,2.2,-.3);m.cyl(.44,.44,.35,F.steel,x,2.85,-.3);m.cyl(.09,.09,.5,F.darkSteel,x,1.1,-.3)}m.box(2.1,1.1,1.0,F.darkSteel,-.35,0,-.3,.04);m.box(1.9,.05,.85,F.stone,-.35,1.1,-.3,.01);
  m.tube([[1.2,3.4,-1.6],[1.2,3.4,.1],[1.2,1.75,.1],[1.2,1.2,.1]],.1,F.brass);m.put(new T.TorusGeometry(.22,.035,10,36),F.red,1.2,1.75,.32);m.cyl(.03,.03,.24,F.steel,1.2,1.63,.2,10);const pool=m.put(new T.CircleGeometry(.62,48).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x7a4a10,roughness:.06,metalness:.25,transparent:true,opacity:.85,depthWrite:false}),1.15,.012,.25,false);pool.scale.z=.6;pool.renderOrder=1;const drops=Array.from({length:4},()=>m.put(new T.SphereGeometry(.035,12,8),new T.MeshStandardMaterial({color:0xe08a1c,roughness:.1}),1.2,1.2,.1,false));m.box(1.5,.03,.24,F.darkSteel,-.2,0,.55,.01);return {pool,drops,at:g}})();
 const steam=puffs(scene,50);let S={jars:{},shut:[]};steam.add({at:[AX[0]+1.55,1.2,-2.6],n:9,life:2.4,rise:.6,wind:[.15,0,.1],from:.2,to:1,wide:.2,alpha:.4,far:50,on:()=>S.cause==='cond'&&!S.fixed?1:.35});steam.add({at:[0,.95,2.3],n:10,life:3.2,rise:.3,wind:[.06,0,.04],from:.35,to:1.2,wide:.9,alpha:.2,far:50});
 await pause();
 /* ---------- pipes, taps and jars ---------- */
 const jarR=.33,jarH=1.5,jars=spots.map((s,i)=>{const {m,g}=s,mat=F.paint(PIPE[s.id],.4,.2),x=0,z=2.5;const end=AX[i]*-.62;
  m.tube([[0,.45,.9],[0,.45,1.7],[-.95,.45,1.7],[-.95,.45,3.6],[-.95+end*.0,.45,4.0]].map(p=>p),.12,mat);if(end)m.tube([[-.95,.45,3.9],[-.95,.45,4.35],[end-(end>0?1.25:-1.25)*.55,.45,4.35]],.12,mat);else m.tube([[-.95,.45,3.6],[-.95,.45,4.1]],.12,mat);
  // The tap stands on the pipe and turns when a sample is taken.
  m.tube([[-.95,.5,z],[-.95,2.1,z],[-.2,2.1,z],[-.2,1.98,z]],.06,F.steel);const tap=new T.Group();tap.position.set(-.55,2.2,z);g.add(tap);maker(tap).box(.42,.05,.09,F.red,0,0,0,.02);
  m.cyl(.44,.5,.4,F.darkSteel,-.2+.0,0,z);const base=.4,glass=m.put(new T.CylinderGeometry(jarR,jarR,jarH,44,1,true),F.glass,-.2,base+jarH/2,z,false);glass.renderOrder=5;m.put(new T.TorusGeometry(jarR,.022,8,44).rotateX(Math.PI/2),F.steel,-.2,base+jarH,z);
  const w=m.put(new T.CylinderGeometry(jarR-.02,jarR-.02,1,40).translate(0,.5,0),new T.MeshStandardMaterial({color:COLOR[s.id],roughness:.12}),-.2,base+.01,z,false),oil=m.put(new T.CylinderGeometry(jarR-.02,jarR-.02,1,40).translate(0,.5,0),new T.MeshStandardMaterial({color:0xf0a02c,emissive:0x8a3a05,emissiveIntensity:.35,roughness:.08}),-.2,base,z,false),stream=m.put(new T.CylinderGeometry(.035,.028,1,12).translate(0,-.5,0),new T.MeshStandardMaterial({color:COLOR[s.id],roughness:.1}),-.2,1.98,z,false);
  // The oil hangs from the water line: the green line marks how deep it is on a normal day.
  const TOP=base+1.32,mark=m.put(new T.TorusGeometry(jarR+.025,.022,8,56).rotateX(Math.PI/2),F.glow(0x7be38a),-.2,TOP-OILH(NORMAL[s.id]),z,false);w.visible=oil.visible=stream.visible=false;
  const read=label('',{size:.34,line:'#ffd34d'});read.position.set(-.2,2.62,z);read.visible=false;g.add(read);
  const halo=m.put(new T.TorusGeometry(.62,.035,10,60).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xd7f88e,emissive:0xd7f88e,emissiveIntensity:.2,roughness:.4}),-.2,.04,z,false);
  return {tap,w,oil,stream,mark,read,halo,base,TOP,fill:0,turn:0,z}});
 await pause();
 /* ---------- the tank they all run into ---------- */
 const pool=(()=>{for(const [w,d,x,z] of [[5.2,.18,0,1.45],[5.2,.18,0,3.35],[.18,1.9,-2.51,2.4],[.18,1.9,2.51,2.4]])box(w,.75,d,F.stone,x,0,z,.02);const m=put(new T.BoxGeometry(4.9,.5,1.75),new T.MeshStandardMaterial({color:0x452510,roughness:.09,normalMap:ripple,normalScale:new T.Vector2(.35,.35)}),0,.33,2.4,false);return m})();
 pool.position.z=2.4;
 const slick=Array.from({length:22},(_,i)=>{const o=put(new T.CircleGeometry(.12+.16*hash(i),28).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xe39a2a,emissive:0x6a2c02,emissiveIntensity:.25,roughness:.07,transparent:true,opacity:.92,depthWrite:false}),0,.585+i*.0004,2.4,false);o.renderOrder=2;return o});
 let time=0,sick=1;const byId=id=>IDS.indexOf(id),hits=spots.map(s=>s.hit),pickAt=p=>p.ray.intersectObjects(hits)[0]?.object.userData.id;let over=null;
 return {
  scene,camera,rig:view,screen(id,x=-.2,y=1.2){const i=byId(id);return onScreen(camera,V(AX[i]+x,y,-2.75+jars[i].z))},
  start(){},set(s){if(!s)return;if(s.case!==S.case)jars.forEach(j=>{j.fill=0});if(s.key!==S.key&&s.shut?.length>(S.shut?.length||0)&&s.phase==='who')spots[byId(s.shut.at(-1))].shake=0;S=s},
  down(){return false},tap(p){const id=pickAt(p);if(id)emit('stream:'+id)},over(p){const id=pickAt(p);over=id||null;const free=S.phase==='sample'?!(id in(S.jars||{})):S.phase==='who'&&!S.shut?.includes(id);if(!free)over=null;return id&&free?'pointer':''},
  update(dt,t,k){
   time+=k;const e=calm()?1:1-Math.exp(-dt*5),wrong=S.fixed?null:S.cause;ripple.offset.set(-time*.03,time*.018);
   jars.forEach((j,i)=>{const id=IDS[i],v=S.jars?.[id],has=v!==undefined;if(has)j.fill=calm()?1:Math.min(1,j.fill+dt/1.5);else j.fill=0;const f=j.fill,sum=1.31*f,rise=has?clamp((f-.35)/.65,0,1):0,d=has?OILH(v)*rise:0;
    j.w.visible=f>.01;j.w.scale.y=Math.max(.01,sum-d);j.oil.visible=d>.004;j.oil.scale.y=Math.max(.001,d);j.oil.position.y=j.base+.01+sum-d;j.stream.visible=f>0&&f<1;j.stream.scale.y=Math.max(.05,1.98-j.base-sum);j.turn+=((f>0&&f<1?1:0)-j.turn)*e;j.tap.rotation.y=j.turn*1.5;
    const show=f>=1;if(show!==j.read.visible)j.read.visible=show;if(show)j.read.userData.say(v+' mm');j.read.userData.size(clamp(22*8/this.px,.38,.6));
    const s=spots[i],hot=over===id||S.phase==='sample'&&!has;j.halo.material.emissiveIntensity+=((over===id?1.8:hot?.7+.4*Math.sin(t*3+i):.08)-j.halo.material.emissiveIntensity)*e;s.shake+=dt;s.g.position.x=AX[i]+(s.shake<.45&&!calm()?Math.sin(s.shake*46)*.04:0);s.tag.userData.size(clamp(20*8/this.px,.36,.56)*(over===id?1.1:1))});
   // What is wrong at a machine is shown once the learner has named it.
   const A=v=>-v/130*Math.PI*2*.92;clock.rotation.z+=(A(wrong==='cond'?120:82)-clock.rotation.z)*e;const y=wrong==='sludge'?2.5:2.06;tank.ring.position.y+=(y-tank.ring.position.y)*e;tank.arm.position.y=tank.ring.position.y-.05;
   const spill=wrong==='wash'?1:0;drip.pool.material.opacity+=((spill?.88:0)-drip.pool.material.opacity)*e;drip.pool.visible=drip.pool.material.opacity>.02;drip.drops.forEach((d,i)=>{d.visible=!!spill;const f=mod(time*.9+i/4,1);d.position.y=1.2-1.17*f*f});
   sick+=((S.fixed?0:1)-sick)*(calm()?1:1-Math.exp(-dt*1.4));slick.forEach((o,i)=>{const a=time*.05*(.5+hash(i+3))+i*2.4,on=i<3?1:sick;o.visible=on>.03;o.position.x=Math.cos(a)*(.4+1.75*hash(i+7));o.position.z=2.4+Math.sin(a*1.3)*.62*hash(i+9)+(hash(i+2)-.5)*.5;o.scale.setScalar(Math.max(.01,on))});
   if(k)steam.step(t,camera.position)
  }
 }
}
