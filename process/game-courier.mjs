import {T,V,UNITS,finishes,maker,rig,lights,label,clamp,calm,grains,shade} from './game-kit.mjs?v=lab102';
import {sky,rippleNormal,mergeStatic} from './life.mjs?v=lab102';
import {river} from './river.mjs?v=lab102';
import {millYard,shoreline,groves} from './game-land.mjs?v=lab109';
import {pins,panel,person} from './game-pins.mjs?v=lab109';
/*
 Sample Courier has its own place: a field table on the near bank, the plant across the river and a
 drone that crosses the water for every sample. It lowers a bottle into the water that was asked
 for, comes back over the dotted route and the bottle joins the rack.
*/
const AT={intake:[-5.7,-2.9],digester:[-1.8,-3.1],polish:[2.4,-2.9],river:[5.7,1.2]};
const PIN={intake:[-5.7,2.35,-2.9,.05],digester:[-1.8,3.75,-3.1],polish:[2.4,2.25,-2.9,.05],river:[5.7,1.35,1.2,-.02]};
// Where the bottle touches the water of each stop.
const DIP={intake:[-5.75,.86,-2.6],digester:[-.45,.5,-1.6],polish:[2.4,.9,-2.75],river:[5.2,-.02,1.35]};
const HOME=[1.35,.42,4.05],LIQUID={intake:0x5d3a1c,digester:0x7a6234,polish:0x6fae9c,river:0x6fb3a0};
export async function world({tier,env,emit,pause,nature:N=null,folk:staff=[]}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.4,.5,160),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x9fc3c4);scene.environment=env;scene.environmentIntensity=.62;scene.fog=new T.Fog(0xbdd2c8,30,85);
 lights(scene,tier,{sun:[-7,11,7],power:2.9,span:10,fill:1.1});sky(scene,{zenith:0x4d7f99,horizon:0xcfe0d8,ground:0x55624f});
 const view=rig(camera,{target:[0,.85,-.55],pitch:.5,wide:13.9,tall:8,swing:.42,tilt:[.26,1.05],near:.66,far:1.15});
 await pause();
 const turf=N?new T.MeshLambertMaterial({map:N.ground('turf',70,40),color:N.tint.turf}):F.paint(0x6c8f4c,.95,0);
 for(const [d,z] of [[40,-20.45],[24,15.2]]){const g=put(new T.PlaneGeometry(70,d).rotateX(-Math.PI/2),turf,0,0,z,false),p=g.geometry.attributes.position,u=g.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+35)/70,(p.getZ(i)+z)/40)}
 const water=new T.MeshStandardMaterial({envMapIntensity:1.5}),stream=river(water,{middle:1.32,half:1.8,pace:.55,scale:1});put(new T.PlaneGeometry(70,3.8,180,14).rotateX(-Math.PI/2),water,0,-.06,1.32,false);
 shoreline(scene,N,F,put,[-.45,3.1],{length:24,clear:(x,z)=>z>2&&z<5.3&&x>-3.8&&x<3.6});
 await pause();
 // Across the river: the mill, and the three stops of the treatment line.
 const mill=new T.Group();mill.position.set(-8.4,0,-8.6);mill.rotation.y=.35;mill.scale.setScalar(1.45);scene.add(mill);await millYard(mill,F,[],pause);
 const rows=[],near=[];for(let r=0;r<3;r++)for(let i=0;i<13;i++)rows.push([-19+i*3.1+(r%2)*1.4,-12.6-r*2.7]);for(const p of [[-1.6,-7.4],[1.9,-6.7],[5.2,-7.3],[8.6,-5.6],[11,-3],[-12.4,-3.4],[-10.2,-1.8]])near.push(p);groves(scene,N,rows,near,{height:3,strength:.03});if(N)scene.add(N.view(70,-.4));
 await pause();
 const units={},hits=[];for(const [id,kind,s,turn] of [['intake','screen',1.55,.12],['digester','digester',1.75,0],['polish','aeration',1.6,-.08]]){const g=new T.Group(),u=UNITS[kind]();g.position.set(AT[id][0],0,AT[id][1]);g.rotation.y=turn;g.scale.setScalar(s);g.add(u);scene.add(g);units[id]=u;box(3,.05,2.6,F.stone,AT[id][0],-.01,AT[id][1],.02);shade(g,1.1,0,0,.35).position.y=.035;const hit=new T.Mesh(new T.BoxGeometry(3.1,3,2.6),new T.MeshBasicMaterial({visible:false}));hit.position.set(AT[id][0],1.4,AT[id][1]);hit.userData.id=id;scene.add(hit);hits.push(hit);await pause()}
 {const hit=new T.Mesh(new T.BoxGeometry(5,.9,3),new T.MeshBasicMaterial({visible:false}));hit.position.set(6.4,.2,1.3);hit.userData.id='river';scene.add(hit);hits.push(hit)}
 // The pipes between them, a small open well beside the closed tank, and the outfall.
 tube([[-4.6,.62,-2.9],[-3.5,.62,-2.9],[-3.5,.62,-3.1],[-3,.62,-3.1]],.1,F.steel);tube([[-.55,.62,-3.3],[.4,.62,-3.3],[.4,.62,-2.9],[1.15,.62,-2.9]],.1,F.steel);tube([[3.6,.5,-2.6],[4.55,.5,-2.6],[4.55,.28,-.75],[4.55,.02,-.2]],.12,F.steel,.3);box(.7,.42,.5,F.stone,4.55,-.12,-.55,.04);
 const well=new T.Group();well.position.set(DIP.digester[0],0,DIP.digester[2]);scene.add(well);{const m=maker(well);m.box(.86,.1,.86,F.stone,0,0,0);for(const s of [-.34,.34]){m.box(.86,.5,.12,F.stone,0,.05,s,.03);m.box(.12,.5,.6,F.stone,s*1.08,.05,0,.03)}m.put(new T.PlaneGeometry(.64,.6).rotateX(-Math.PI/2),F.mid,0,.46,0,false);tube([[-.95,.3,-2.05],[-.95,.72,-1.75],[-.72,.72,-1.6]],.055,F.blue,.12)}
 for(const [x,z,w] of [[-3.7,-1.1,5.2],[2.3,-1.1,3.4]]){for(let i=0;i<=Math.round(w/1.3);i++)cyl(.028,.028,.62,F.yellow,x-w/2+i*w/Math.round(w/1.3),0,z,10);for(const y of [.36,.6])box(w,.03,.03,F.yellow,x,y,z,.01)}
 await pause();
 // Fish near the river marker, and a float that shows the sampling point.
 const shape=new T.SphereGeometry(1,20,14);shape.scale(.24,.085,.06);const fin=new T.ConeGeometry(.09,.15,4);fin.rotateZ(-Math.PI/2);fin.scale(1,1,.3);const scales=new T.MeshStandardMaterial({color:0xa9bcc0,roughness:.25,metalness:.5});
 const fish=[0,1,2,3].map(i=>{const g=new T.Group();g.add(new T.Mesh(shape,scales));const q=new T.Mesh(fin,scales);q.position.x=-.28;g.add(q);scene.add(g);return g});
 const float=new T.Group();scene.add(float);{const m=maker(float);m.put(new T.SphereGeometry(.2,28,18),F.orange,0,.04,0);m.put(new T.TorusGeometry(.2,.035,10,36).rotateX(Math.PI/2),F.white,0,.05,0);m.cyl(.018,.018,.42,F.white,0,.18,0,10);const f=m.put(new T.PlaneGeometry(.26,.17),new T.MeshStandardMaterial({color:0xd8ef8c,roughness:.7,side:T.DoubleSide}),.13,.5,0);f.castShadow=false}
 await pause();
 // The field table on the near bank: a deck, a landing pad, the bottle rack and the sampler.
 const deck=new T.Group();scene.add(deck);{const m=maker(deck);for(let i=0;i<15;i++)m.box(.4,.07,1.55,F.wood,-3+i*.42,.1,4.05,.015);for(const x of [-2.9,0,2.8])for(const z of [3.45,4.65])m.box(.12,.2,.12,F.wood,x,-.06,z,.01);
  m.cyl(.74,.74,.05,F.dark,HOME[0],.16,HOME[2],56);const pad=m.put(new T.TorusGeometry(.56,.022,10,64).rotateX(Math.PI/2),F.glow(0xd7f88e),HOME[0],.215,HOME[2],false);pad.receiveShadow=false;for(const s of [-1,1])m.box(.05,.012,.42,F.white,HOME[0]+s*.14,.207,HOME[2],.004);m.box(.28,.012,.05,F.white,HOME[0],.207,HOME[2],.004);
  m.box(1.9,.05,.8,F.white,-.95,.62,4.05,.02);for(const x of [-1.8,-.1])for(const z of [3.74,4.36])m.cyl(.025,.025,.46,F.steel,x,.17,z,12);m.box(.62,.42,.44,F.blue,2.6,.17,4.2,.05);m.box(.64,.08,.46,F.white,2.6,.58,4.2,.03)}
 mergeStatic(deck);const crew=person(staff,F,{pose:'hold',who:1});crew.position.set(-2.55,.17,3.95);crew.rotation.y=.9;scene.add(crew);
 await pause();
 const glass=new T.MeshStandardMaterial({color:0xdff4f2,roughness:.05,metalness:.05,transparent:true,opacity:.3,depthWrite:false,envMapIntensity:2}),tag=panel(.2,.13,(g,w,h)=>{g.fillStyle='#fbfaf0';g.fillRect(0,0,w,h);g.fillStyle='#2f7fd0';g.fillRect(0,0,w,h*.24);g.fillStyle='#50605a';for(let i=0;i<3;i++)g.fillRect(w*.08,h*(.36+i*.19),w*(i%2?.55:.82),h*.07)},{px:128});tag.show('on');
 function bottle(s=1){const g=new T.Group();g.scale.setScalar(s);const m=maker(g),liquid=m.put(new T.CylinderGeometry(.092,.092,.3,26).translate(0,.15,0),new T.MeshStandardMaterial({color:0x5d3a1c,roughness:.2}),0,.02,0,false),shell=m.lathe([[0,0],[.108,0],[.112,.03],[.112,.33],[.06,.41],[.06,.45]],glass,0,0,0,30);shell.castShadow=false;shell.renderOrder=3;m.cyl(.07,.07,.075,F.blue,0,.44,0,22);
  const mark=new T.Mesh(new T.CylinderGeometry(.115,.115,.15,26,1,true,-.95,1.9),tag.mat);mark.position.y=.19;g.add(mark);return {g,mark,fill(k,c){liquid.scale.y=Math.max(.01,k);liquid.visible=k>.02;if(c!==undefined)liquid.material.color.setHex(c)}}}
 const rack=new T.Group();rack.position.set(-.95,.67,4.05);scene.add(rack);{const m=maker(rack);m.box(1.6,.04,.34,F.darkSteel,0,0,0,.01);m.box(1.6,.03,.34,F.steel,0,.24,0,.01);for(const x of [-.78,.78])m.box(.04,.28,.34,F.steel,x,0,0,.01)}
 const kept=[0,1,2,3].map(i=>{const b=bottle(1.1);b.g.position.set(-.57+i*.38,.04,0);b.g.visible=false;b.fill(.9);rack.add(b.g);return b});
 // Drone: body, four arms, turning blades, a camera, legs and the line that carries the bottle.
 const drone=new T.Group(),body=new T.Group(),blades=[];drone.scale.setScalar(1.5);drone.add(body);scene.add(drone);{const m=maker(body),up=V(0,1,0),v=V(0,0,0);m.put(new T.SphereGeometry(.24,40,24).scale(1.05,.42,1.4),F.white);m.put(new T.SphereGeometry(.15,30,16).scale(1,.5,1.15),F.dark,0,.07,-.05);m.box(.05,.012,.42,F.glow(0xd7f88e),0,.1,.02,.005);m.put(new T.SphereGeometry(.05,20,14),F.dark,0,-.08,.27);m.put(new T.CylinderGeometry(.026,.03,.03,18).rotateX(Math.PI/2),F.steel,0,-.08,.32);
  for(const x of [-1,1])for(const z of [-1,1]){const arm=m.put(new T.CylinderGeometry(.022,.032,.42,14),F.darkSteel,x*.25,.02,z*.24);arm.quaternion.setFromUnitVectors(up,v.set(x,.1,z).normalize());m.cyl(.045,.05,.09,F.steel,x*.41,.01,z*.4,20);const r=new T.Group();r.position.set(x*.41,.115,z*.4);body.add(r);const b=maker(r);b.box(.46,.008,.035,F.dark,0,0,0,.003);b.put(new T.CircleGeometry(.235,40).rotateX(-Math.PI/2),F.flat(0xe6f2ee,.16),0,.006,0,false).castShadow=false;blades.push(r)}
  for(const x of [-.15,.15]){m.put(new T.CylinderGeometry(.012,.012,.46,10).rotateX(Math.PI/2),F.dark,x,-.25,0);for(const z of [-.13,.13])m.cyl(.011,.011,.19,F.dark,x,-.25,z,8)}}
 const lamp=F.glow(0x9dff8c).clone();for(const x of [-.1,.1]){const l=new T.Mesh(new T.SphereGeometry(.022,14,10),lamp);l.position.set(x,-.01,.33);body.add(l)}
 const cord=new T.Mesh(new T.CylinderGeometry(.007,.007,1,8).translate(0,-.5,0),F.dark);scene.add(cord);const load=bottle(1.15);load.g.visible=false;scene.add(load.g);
 await pause();
 const route=grains(scene,26,new T.SphereGeometry(1,12,8),F.flat(0xe6ff9a,.85),()=>{});route.mesh.visible=false;const ring=grains(scene,3,new T.TorusGeometry(1,.035,8,44).rotateX(Math.PI/2),F.flat(0xf2fbff,.6),()=>{});ring.mesh.visible=false;
 const marks=pins(scene,id=>PIN[id],{tall:8.2}),hitAt=p=>{const near=marks.near(p,camera);if(near)return near;const h=p.ray.intersectObjects(hits)[0]?.object.userData.id;return h&&marks.can(h)?h:null};
 let S={},seen=null,move=null,run=null,dip=0,filled=0,still=true;const pos=V(...HOME),last=pos.clone(),speed=V(0,0,0),w=V(0,0,0),aim=view.at.clone(),mid=view.at.clone(),mat=new T.Matrix4();
 const over=id=>V(DIP[id][0],DIP[id][1]+1.55,DIP[id][2]),ease=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,arc=(a,b,u,out)=>{const e=ease(u);out.lerpVectors(a,b,e);out.y+=Math.sin(Math.PI*e)*Math.min(2,a.distanceTo(b)*.24);return out};
 function begin(m){move={...m,t:0,from:pos.clone()};if(m.type==='fetch'){move.goal=over(m.to);move.time=3.1;move.go=.62}else if(m.type==='refuse'){move.goal=V(0,0,0).lerpVectors(pos,over(m.to),.4);move.time=1.5}else{move.goal=V(...HOME);move.time=2.4}if(calm())move.t=move.time;still=false}
 return {
  scene,camera,rig:view,shade:2,screen:id=>marks.screen(id,camera),get moving(){return !!move&&move.t<move.time},
  start(){seen=null},
  set(s){
   if(!s)return;S=s;if(s.run!==run){run=s.run;pos.set(...HOME);last.copy(pos);move=null;dip=filled=0;seen=null;load.g.visible=false}
   marks.set(s.spots,s.locked);kept.forEach((b,i)=>{const id=s.rack?.[i];b.g.visible=!!id;if(id)b.fill(.9,LIQUID[id])});load.mark.visible=!!s.labelled;
   if(s.move&&s.move.id!==seen){seen=s.move.id;begin(s.move)}
  },
  tap(p){const id=hitAt(p);if(id)emit(id)},over(p){const id=hitAt(p);marks.hover(id);return id?'pointer':''},
  update(dt,t,k){
   const e=1-Math.exp(-dt*9),rest=calm();if(move)move.t=Math.min(move.time,move.t+dt);const u=move?move.t/move.time:1;let focus=0;aim.copy(mid);
   if(move?.type==='fetch'){const go=Math.min(1,u/move.go),down=clamp((u-move.go)/(1-move.go),0,1);arc(move.from,move.goal,go,pos);dip=Math.sin(Math.PI*down);if(down>.3)filled=Math.max(filled,Math.min(.9,(down-.3)*2.4));load.g.visible=true;load.fill(filled,LIQUID[move.to]);aim.set(...DIP[move.to]);focus=u<1?1:.55}
   else if(move?.type==='refuse'){pos.lerpVectors(move.from,move.goal,Math.sin(Math.PI*u));pos.y+=Math.sin(Math.PI*2*u)*.06}
   else if(move?.type==='deliver'){arc(move.from,move.goal,u,pos);dip=0;if(u>=1){load.g.visible=false;filled=0}aim.set(...HOME);focus=u<1?.6:0}
   lamp.color.setHex(move?.type==='refuse'&&u<1?0xff6a55:0x9dff8c);lamp.emissive.copy(lamp.color);
   drone.position.copy(pos);const air=pos.y>HOME[1]+.1||move&&u<1;if(air&&!rest)drone.position.y+=Math.sin(t*1.9)*.035;
   speed.lerp(w.copy(pos).sub(last).divideScalar(Math.max(dt,.001)),e);last.copy(pos);const v=Math.hypot(speed.x,speed.z);if(v>.3){let d=Math.atan2(speed.x,speed.z)-drone.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));drone.rotation.y+=d*e*.7}
   body.rotation.x+=((rest?0:Math.min(.34,v*.06))-body.rotation.x)*e;body.rotation.z=move?.type==='refuse'&&!rest?Math.sin(u*Math.PI*6)*.18*(1-u):body.rotation.z*(1-e);
   if(k)for(let i=0;i<4;i++)blades[i].rotation.y+=dt*(i%3?1:-1)*(air?38:7);
   const hang=.52+dip*1.12;cord.visible=load.g.visible;if(cord.visible){cord.position.copy(drone.position);cord.position.y-=.1;cord.scale.y=hang-.1;load.g.position.set(drone.position.x-speed.x*.03,drone.position.y-hang-.5,drone.position.z-speed.z*.03)}
   // The dotted route ahead of the drone goes out behind it.
   const goal=move&&u<1&&move.type!=='refuse'?move:null;route.mesh.visible=!!goal;if(goal){const g=goal.go?Math.min(1,u/goal.go):u;for(let i=0;i<26;i++){const q=(i+1)/27;arc(goal.from,goal.goal,q,w);const s=q>g?.045:0;route.mesh.setMatrixAt(i,mat.makeScale(s,s,s).setPosition(w))}route.mesh.instanceMatrix.needsUpdate=true}
   ring.mesh.visible=dip>.55&&!rest;if(ring.mesh.visible){for(let i=0;i<3;i++){const q=(t*.8+i/3)%1,s=.1+q*.5;w.set(...DIP[move.to]);w.y+=.03;ring.mesh.setMatrixAt(i,mat.makeScale(s,1,s).setPosition(w))}ring.mesh.instanceMatrix.needsUpdate=true}
   if(k){for(const id in units)units[id].userData.tick?.(t);fish.forEach((f,i)=>{const a=t*(.32+.05*i)+i*1.7,r=.75+.14*i;f.position.set(6.1+Math.cos(a)*r*1.35,-.09+.05*Math.sin(t*1.3+i*2),1.35+Math.sin(a)*r*.7);f.rotation.y=-a-Math.PI/2;f.children[1].rotation.y=Math.sin(t*9+i)*.4})}
   float.position.set(DIP.river[0]-.75,-.03+(rest?0:.025*Math.sin(t*2)),DIP.river[2]-.45);float.rotation.z=rest?0:.08*Math.sin(t*1.6);
   if(rest)focus=0;view.at.lerp(aim.sub(mid).multiplyScalar(.22*focus).add(mid),1-Math.exp(-dt*2));marks.step(dt,t,this.px)
  }
 }
}
