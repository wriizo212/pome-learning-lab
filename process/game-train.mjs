import {T,V,UNITS,finishes,maker,rbox,rig,lights,label,canvas,texture,onScreen,clamp,calm,shade,grains} from './game-kit.mjs?v=lab102';
import {oilPalm,palmMaterial} from './life.mjs?v=lab102';
/*
 The builder's table: ten models on a workbench and eight empty pads on three lines. The learner
 lifts a model and sets it down on a pad; switching on sends water, gas and sludge down the lines.
*/
const CELL=2.05,X=i=>(i-2.5)*CELL,ROW={water:-3.75,gas:-1.55,sludge:.65},SLOTS={water:4,gas:2,sludge:2},TINT={water:0x4fb3e0,gas:0xf0c040,sludge:0xb9793f};
const TRAY=i=>[(i%5-2)*2.42,i<5?3.15:5.05];
export async function world({tier,env,emit,pause}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.4,.5,90),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x16302a);scene.environment=env;scene.environmentIntensity=.55;scene.fog=new T.Fog(0x16302a,26,60);
 lights(scene,tier,{sun:[-5,12,6],power:2.9,span:9,fill:1.15});
 const view=rig(camera,{target:[0,.1,.95],pitch:1.02,wide:13.1,tall:11.5,swing:.4,tilt:[.7,1.35]});
 await pause();
 // The bench: oiled boards with a printed grid, on a workshop floor.
 const boards=texture(canvas(1024,(g,s)=>{for(let i=0;i<8;i++){const y=i*s/8;g.fillStyle=['#3a5a4c','#375648','#3d5e50','#345245'][i%4];g.fillRect(0,y,s,s/8);for(let k=0;k<120;k++){g.fillStyle=`rgba(${k%2?'255,255,255':'0,0,0'},${.015+Math.random()*.03})`;g.fillRect(Math.random()*s,y+Math.random()*s/8,80+Math.random()*320,1)}g.fillStyle='#1d3229';g.fillRect(0,y,s,3)}g.strokeStyle='rgba(215,248,142,.10)';g.lineWidth=2;for(let i=0;i<=16;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,s);g.moveTo(0,i*64);g.lineTo(s,i*64);g.stroke()}}),{aniso:8});
 const top=put(rbox(13.4,.3,11.6,.12),new T.MeshStandardMaterial({map:boards,roughness:.62,metalness:.02}),0,-.15,.6);
 {const p=top.geometry.attributes.position,uv=top.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/13.4+.5,p.getZ(i)/11.6+.5)}
 box(13.7,.16,11.9,F.wood,0,-.46,.6,.06);const floor=put(new T.PlaneGeometry(90,90).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x1b3b33,roughness:.95}),0,-2.6,0);floor.castShadow=false;
 await pause();
 // A shallow tray for the parts that are still loose.
 for(const z of [2.08,6.15])box(12.5,.12,.1,F.steel,0,0,z);for(const x of [-6.25,6.25])box(.1,.12,4.1,F.steel,x,0,4.12);
 await pause();
 // Pads and the line that joins them.
 const number=(n,color)=>texture(canvas(256,(g,s)=>{g.clearRect(0,0,s,s);g.fillStyle=color;g.globalAlpha=.9;g.font='800 170px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,s/2,s/2+8)}));
 const pads={},lines={};
 for(const [line,count] of Object.entries(SLOTS)){
  const z=ROW[line],hex='#'+TINT[line].toString(16).padStart(6,'0'),to=X(count+1);
  const glass=put(new T.CylinderGeometry(.13,.13,to-X(0),24,1,true).rotateZ(Math.PI/2),F.glass,(X(0)+to)/2,.2,z-.9,false),flow=put(new T.CylinderGeometry(.092,.092,1,20).rotateZ(Math.PI/2).translate(.5,0,0),new T.MeshStandardMaterial({color:TINT[line],emissive:TINT[line],emissiveIntensity:.35,roughness:.3}),X(0),.2,z-.9,false);
  flow.scale.x=.001;for(let i=0;i<=count+1;i++){const f=put(new T.CylinderGeometry(.17,.17,.09,24).rotateZ(Math.PI/2),F.darkSteel,X(i),.2,z-.9);tube([[X(i),.2,z-.9],[X(i),.2,z-.62]],.06,F.darkSteel);f.userData.i=i}
  lines[line]={flow,len:to-X(0),k:0,goal:0,z,count,glass};
  for(let i=0;i<count;i++){
   const g=new T.Group();g.position.set(X(i+1),0,z);scene.add(g);const m=maker(g),ringMat=new T.MeshStandardMaterial({color:TINT[line],emissive:TINT[line],emissiveIntensity:.35,roughness:.4});
   m.box(1.78,.05,1.5,F.dark,0,0,0,.05);const ring=m.put(frame(1.78,1.5,.07),ringMat,0,.055,0,false);
   const n=m.put(new T.PlaneGeometry(.9,.9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:number(i+1,hex),transparent:true,depthWrite:false}),0,.058,0,false);
   pads[line+i]={g,ring,mat:ringMat,n,tint:TINT[line],x:X(i+1),z,heat:0}
  }
 }
 function frame(w,d,t){const s=new T.Shape(),r=.14,a=w/2,b=d/2,round=(p,a,b,r)=>{p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b)};round(s,a,b,r);const h=new T.Path();round(h,a-t,b-t,r*.7);s.holes.push(h);return new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}).rotateX(-Math.PI/2)}
 await pause();
 // Where each line begins and ends.
 {const z=ROW.water,x=X(0);cyl(.62,.66,.95,F.darkSteel,x,0,z);const t=put(new T.CylinderGeometry(.56,.56,.02,40),F.raw,x,.96,z,false);t.castShadow=false}
 const steam=grains(scene,14,new T.SphereGeometry(1,10,8),F.flat(0xffffff,.13),(o,d,t)=>{const k=(d.p+t*.25)%1;o.position.set(X(0)+(d.a-.5)*.6,1+k*1.1,ROW.water+(d.b-.5)*.5);o.scale.setScalar(.08+k*.2)});
 {const x=X(0),z=ROW.gas;cyl(.52,.56,.4,F.green,x,0,z);const d=put(new T.SphereGeometry(.52,36,18,0,6.283,0,1.571),F.yellow,x,.4,z);d.scale.y=.7}
 {const x=X(0),z=ROW.sludge;cyl(.5,.56,.6,F.steel,x,0,z);const d=put(new T.SphereGeometry(.47,28,14,0,6.283,0,1.571),F.soil,x,.58,z);d.scale.y=.35}
 const pool=(()=>{const x=X(5),z=ROW.water;put(new T.TorusGeometry(.66,.13,14,48).rotateX(Math.PI/2),F.stone,x,.08,z);const w=put(new T.CylinderGeometry(.6,.6,.03,40),F.fresh.clone(),x,.12,z,false);return w})();
 await pause();
 const windows=[];{const x=X(3),z=ROW.gas;box(1.3,.7,.95,F.white,x,0,z,.03);const roof=box(1.42,.08,1.08,F.teal,x,.7,z,.03);roof.rotation.x=.08;cyl(.09,.11,.85,F.grey,x+.42,.6,z-.28);for(let i=0;i<4;i++){const w=put(new T.BoxGeometry(.2,.24,.03),new T.MeshStandardMaterial({color:0x26302c,emissive:0xffd878,emissiveIntensity:0,roughness:.3}),x-.45+i*.3,.38,z+.48,false);windows.push(w)}}
 const palmGeo=oilPalm({lod:1,height:1.15,trunkR:.12,fronds:18,seed:11}),palms=[0,1].map(i=>{const p=put(palmGeo,palmMaterial(.01),X(3)-.25+i*.6,0,ROW.sludge+(i?.28:-.12));p.scale.setScalar(i?.42:.55);p.userData.s=p.scale.x;return p});
 await pause();
 // A sight glass of the water that leaves: brown at the start, clear when every step works.
 const jar=new T.Group();jar.position.set(X(4.55),0,-.45);scene.add(jar);const J=maker(jar);J.cyl(.62,.68,.14,F.darkSteel,0,0,0,48);J.put(new T.CylinderGeometry(.5,.5,1.35,48,1,true),F.glass,0,.82,0,false);J.put(new T.TorusGeometry(.5,.045,12,56).rotateX(Math.PI/2),F.steel,0,1.5,0);const sample=J.put(new T.CylinderGeometry(.455,.455,1.15,40),new T.MeshStandardMaterial({color:0x4a2b12,roughness:.1,transparent:true,opacity:.95}),0,.74,0,false),brown=new T.Color(0x4a2b12),clear=new T.Color(0x9fdcec),mix=new T.Color();
 const codTag=label('COD',{size:.42,line:'#ffd34d'});codTag.position.set(X(4.55),2,-.45);scene.add(codTag);
 await pause();
 // The ten models.
 let S={placed:{},ok:[],bad:[],names:{}};const name=id=>{const n=S.names?.[id]||id;return window.pomeT?.(n)??n};
 const ids=Object.keys(UNITS),parts={},grab=[];
 for(const id of ids){
  await pause();
  const g=new T.Group(),model=UNITS[id]();model.scale.setScalar(.88);g.add(model);scene.add(g);const tag=label(()=>name(id),{size:.3,wrap:13});tag.material.depthTest=false;tag.center.set(.5,1);g.add(tag);
  const hitbox=new T.Mesh(new T.BoxGeometry(2,1.7,1.75),new T.MeshBasicMaterial({visible:false}));hitbox.position.y=.7;hitbox.userData.id=id;g.add(hitbox);grab.push(hitbox);shade(g,1,0,0,.35);
  parts[id]={g,model,tag,home:[0,0],goal:V(0,0,0),lift:0,drag:null,shake:0,slot:null}
 }
 let picked=null,drag=null,over=null,cod=1;const plane=new T.Plane(V(0,1,0),-.35),spot=V(0,0,0);
 const nearest=(x,z)=>{let best=null,d=1.35;for(const [k,p] of Object.entries(pads)){const q=Math.hypot(p.x-x,(p.z-z)*1.05);if(q<d){d=q;best=k}}return best};
 const hitPart=p=>p.ray.intersectObjects(grab)[0]?.object.userData.id,onPad=p=>{p.ray.ray.intersectPlane(plane,spot);const k=nearest(spot.x,spot.z);return k&&Math.abs(pads[k].x-spot.x)<1&&Math.abs(pads[k].z-spot.z)<.95?k:null};
 const fixed=id=>S.ok?.includes(parts[id].slot);
 return {
  scene,camera,rig:view,get shade(){return drag?1:3},screen(id){const p=pads[id];return onScreen(camera,p?V(p.x,.35,p.z):parts[id].g.position.clone().add(V(0,.4,0)))},
  start(){for(const p of Object.values(parts))p.fresh=true},
  set(s){const renamed=s.names!==S.names;S=s;picked=s.selected;if(renamed)for(const id of ids)parts[id].tag.userData.say(()=>name(id));(s.order||ids).forEach((id,i)=>{const p=parts[id];if(p){p.home=TRAY(i);p.slot=null}});for(const [k,id] of Object.entries(s.placed))if(parts[id])parts[id].slot=k;
   for(const [k,l] of Object.entries(lines)){l.goal=s.far?.[k]??0}},
  down(p){if(S.locked)return false;const id=hitPart(p);if(id&&!fixed(id)){drag=id;parts[id].grab=false;return true}const k=onPad(p);if(k&&picked){emit('pad:'+k);return true}return false},
  move(p,moved){if(!drag||moved<6)return;const q=parts[drag];if(!q.grab){q.grab=true;emit('hold:'+drag)}p.ray.ray.intersectPlane(plane,spot);q.drag={x:clamp(spot.x,-6.2,6.2),z:clamp(spot.z,-4.6,6)};over=nearest(q.drag.x,q.drag.z)},
  up(p){const id=drag;drag=null;const k=over;over=null;if(!id)return;const q=parts[id],was=q.grab;q.grab=false;q.drag=null;
   if(!was){if(picked&&picked!==id&&q.slot)emit('pad:'+q.slot);else emit('pick:'+id);return}
   emit(k?'put:'+id+':'+k:'home:'+id)},
  tap(p){const k=onPad(p);if(k)emit('pad:'+k)},
  over(p){if(S.locked)return '';const id=hitPart(p);return id&&!fixed(id)?'grab':picked&&onPad(p)?'pointer':''},
  update(dt,t,k){
   const ease=calm()?1:1-Math.exp(-dt*11),small=this.px<380,tagSize=small?0:clamp(15*10.6/this.px,.24,.4);
   for(const [id,p] of Object.entries(parts)){
    const pad=p.slot&&pads[p.slot],held=p.grab||picked===id,bad=p.slot&&S.bad?.includes(p.slot),ok=p.slot&&S.ok?.includes(p.slot);
    const x=p.drag?p.drag.x:pad?pad.x:p.home[0],z=p.drag?p.drag.z:pad?pad.z:p.home[1],y=p.grab?.75:held?.42:pad?.06:.02;p.goal.set(x,y,z);
    if(p.fresh){p.g.position.copy(p.goal);p.fresh=false}else p.g.position.lerp(p.goal,p.grab?1-Math.exp(-dt*22):ease);
    p.shake=bad?p.shake+dt:0;p.model.rotation.z=bad&&p.shake<.5&&!calm()?Math.sin(p.shake*40)*.05:0;p.model.rotation.y+=((held&&!calm()?Math.sin(t*1.6)*.22:0)-p.model.rotation.y)*ease;
    const want=held?1:.88;p.model.scale.setScalar(p.model.scale.x+(want-p.model.scale.x)*ease);if(k&&(held||ok||!S.locked))p.model.userData.tick?.(t);
    p.tag.visible=small?held:!pad||held;p.tag.userData.size(small?.95:tagSize*(held?1.25:1));p.tag.position.set(0,small?2.6:.05,small?0:.82);p.tag.center.y=small?0:1
   }
   for(const [k2,p] of Object.entries(pads)){const ok=S.ok?.includes(k2),bad=S.bad?.includes(k2),hot=over===k2||S.flow===k2||S.hint===k2,ready=(picked||drag)&&!ok;
    const c=ok?0x9fe05a:bad?0xff5a45:S.hint===k2?0xffe27a:p.tint;p.mat.color.setHex(c);p.mat.emissive.setHex(c);p.mat.emissiveIntensity=hot?1.6:ok?.9:bad?1:ready?.55+.35*Math.sin(t*4):.3;p.ring.scale.setScalar(hot?1.05:1);p.n.visible=!S.placed[k2]}
   for(const l of Object.values(lines)){l.k+=(l.goal-l.k)*(1-Math.exp(-dt*3));l.flow.scale.x=Math.max(.001,l.len*l.k)}
   const lit=lines.gas.k>.97;windows.forEach((w,i)=>w.material.emissiveIntensity+=((lit?1.7:0)-w.material.emissiveIntensity)*(1-Math.exp(-dt*(2+i))));palms.forEach(p=>{const s=p.userData.s*(1+.45*lines.sludge.k);p.scale.setScalar(s)});
   const goal=S.cod==null?1:clamp(Math.log(S.cod/250)/Math.log(200),0,1);cod+=(goal-cod)*(1-Math.exp(-dt*3));mix.copy(clear).lerp(brown,cod);sample.material.color.copy(mix);sample.material.opacity=.45+.5*cod;pool.material.color.copy(mix);
   codTag.userData.say('COD '+(S.cod==null?'50,000':S.cod.toLocaleString('en-US'))+' mg/L');codTag.userData.size(clamp((small?12:15)*10.6/this.px,.3,.62));if(k)steam.step(t)
  }
 }
}
