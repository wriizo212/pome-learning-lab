import {T,V,UNITS,finishes,maker,rig,lights,clamp,calm,grains,canvas,texture} from './game-kit.mjs?v=lab102';
import {sky,rippleNormal,normalFromImage,mergeStatic} from './life.mjs?v=lab102';
import {groves} from './game-land.mjs?v=lab109';
import {hash} from './mill-parts.mjs?v=lab102';
import {pins} from './game-pins.mjs?v=lab109';
/*
 Flow Tracker has its own place: the ground is cut open, so the pipes under the plant can be seen.
 Every pipe is empty glass until the learner has followed it; then water, gas or sludge fills it
 behind the drop. Water and sludge run below the ground and gas runs above it. The depths are drawn
 for reading, not to scale.
*/
const X={intake:-6.4,sludge:-3.75,digester:-1.05,gas:1.6,polish:4.1,river:7.05},CUT=1.25;
const PATHS={
 'intake-digester':[[X.intake,.42,.95],[X.intake,.42,1.72],[X.intake,-1.0,1.72],[-1.75,-1.0,1.72],[-1.75,.42,1.72],[-1.75,.42,1]],
 'digester-polish':[[-.45,.42,1],[-.45,.42,1.72],[-.45,-1.55,1.72],[3.6,-1.55,1.72],[3.6,.42,1.72],[3.6,.42,.95]],
 'polish-river':[[4.75,.42,.9],[4.75,.42,1.72],[4.75,-.85,1.72],[6.5,-.85,1.72]],
 'digester-gas':[[X.digester,2.72,.02],[X.digester,3.15,.02],[X.gas-.45,3.15,.02],[X.gas-.45,1.25,.02]],
 'digester-sludge':[[-1.1,.3,1.05],[-1.1,.3,1.42],[-1.1,-2.45,1.42],[X.sludge,-2.45,1.42],[X.sludge,.3,1.42],[X.sludge,.3,.95]]
};
const FILL={water:0x2c9fc6,gas:0xffc65c,sludge:0x8a5a30};
const TINT={water:0x67d3ee,gas:0xffc65c,sludge:0xb98a5a},matterOf=k=>k==='digester-gas'?'gas':k==='digester-sludge'?'sludge':'water';
const TOP={intake:2.3,sludge:1.95,digester:3.05,gas:2.35,polish:2.25,river:1.15};
export async function world({tier,env,emit,pause,nature:N=null}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.4,.5,160),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x9fc3c4);scene.environment=env;scene.environmentIntensity=.62;scene.fog=new T.Fog(0xbdd2c8,34,90);
 lights(scene,tier,{sun:[-6,10,11],power:2.7,span:10,fill:1.25});sky(scene,{zenith:0x4d7f99,horizon:0xcfe0d8,ground:0x55624f});
 const view=rig(camera,{target:[.2,.25,0],pitch:.15,wide:16.6,tall:7.9,swing:.3,tilt:[.04,.55],near:.6,far:1.12});
 await pause();
 // The cut face: turf and roots, topsoil, red laterite, clay, wet gravel and rock.
 const LAYER=[[0,'#3f2c18'],[.12,'#5b3b20'],[.24,'#8e4c28'],[.46,'#a4613a'],[.6,'#8a7458'],[.74,'#6f6a5c'],[1,'#4c4a44']];
 const face=canvas(2048,(g,s)=>{const k=g.createLinearGradient(0,0,0,s);for(const [a,c] of LAYER)k.addColorStop(a,c);g.fillStyle=k;g.fillRect(0,0,s,s);
  // Soft waves between the layers, then grains, stones and roots.
  for(const [a,c,h] of [[.12,'rgba(44,28,14,.5)',22],[.25,'rgba(120,58,28,.45)',30],[.47,'rgba(190,120,78,.3)',26],[.61,'rgba(90,80,62,.45)',30],[.75,'rgba(50,50,46,.5)',24]]){g.fillStyle=c;g.beginPath();g.moveTo(0,s*a);for(let x=0;x<=s;x+=16)g.lineTo(x,s*a+Math.sin(x/s*Math.PI*6+a*20)*h+Math.sin(x/s*Math.PI*22+a*9)*h*.3);for(let x=s;x>=0;x-=16)g.lineTo(x,s*a+h*1.7+Math.sin(x/s*Math.PI*8+a*7)*h);g.fill()}
  for(let i=0;i<15000;i++){const y=hash(i+.3)*s,r=.8+hash(i+.7)*2.6;g.fillStyle=hash(i+.9)>.5?'rgba(255,226,190,.10)':'rgba(20,10,4,.16)';g.beginPath();g.ellipse(hash(i)*s,y,r*1.5,r,0,0,7);g.fill()}
  for(let i=0;i<620;i++){const y=s*(.5+.5*Math.sqrt(hash(i+4))),x=hash(i+2)*s,r=4+hash(i+8)*20*(y/s),v=110+hash(i+5)*70|0;g.fillStyle='rgba(20,18,14,.5)';g.beginPath();g.ellipse(x+2,y+3,r*1.25,r*.85,hash(i),0,7);g.fill();g.fillStyle=`rgb(${v},${v-8},${v-22})`;g.beginPath();g.ellipse(x,y,r*1.2,r*.8,hash(i),0,7);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x-r*.25,y-r*.25,r*.6,r*.3,hash(i),0,7);g.fill()}
  for(let i=0;i<120;i++){let x=hash(i+11)*s,y=0,w=2+hash(i+3)*4;const long=.06+hash(i+6)*.13;while(y<s*long){const nx=x+(hash(i+y)-.5)*26,ny=y+12;g.strokeStyle='rgba(205,176,130,.55)';g.lineWidth=w*(1-y/(s*long));g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny}}});
 const map=texture(face,{aniso:8}),soil=new T.MeshStandardMaterial({map,normalMap:normalFromImage(face,1.7,1024),normalScale:new T.Vector2(.9,.9),roughness:.95});await pause();
 const DEEP=5.2,cut=(pts,z)=>{const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p)))),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/7.2,1+p.getY(i)/DEEP);return put(g,soil,0,0,z,false)};
 cut([[-26,0],[5.75,0],[6.35,-1.55],[7.2,-1.9],[26,-1.95],[26,-DEEP],[-26,-DEEP]],CUT);
 const rock=put(new T.PlaneGeometry(52,9),F.paint(0x4a4842,.95,0),0,-DEEP-4.45,CUT-.01,false);rock.receiveShadow=true;
 // Grass above, a path for the workers, and the river at the right.
 const turf=N?new T.MeshLambertMaterial({map:N.ground('turf',40,26),color:N.tint.turf}):F.paint(0x6c8f4c,.95,0),lawn=put(new T.PlaneGeometry(31.75,26).rotateX(-Math.PI/2),turf,5.75-15.875,0,CUT-13,false);lawn.receiveShadow=true;box(31.7,.1,.16,F.grass,5.75-15.85,-.07,CUT-.03,.03);
 const lane=box(12.3,.03,.8,F.stone,-.95,-.005,-1.75,.01);lane.castShadow=false;
 await pause();
 const ripple=rippleNormal(256);ripple.repeat.set(5,9);const top=new T.MeshStandardMaterial({color:0x3f8f8c,roughness:.08,metalness:.05,normalMap:ripple,normalScale:new T.Vector2(.55,.55),envMapIntensity:2.2}),surface=put(new T.PlaneGeometry(21,11).rotateX(-Math.PI/2),top,16.15,-.2,CUT-5.5,false);put(new T.PlaneGeometry(30,18).rotateX(-Math.PI/2),turf,20.6,-.03,CUT-20,false);box(30,.3,.5,F.soil,20.6,-.3,CUT-10.9,.1);
 const bank=new T.Shape([[5.75,0],[5.62,0],[5.7,-.2],[6.35,-1.6]].map(p=>new T.Vector2(...p)));put(new T.ShapeGeometry(bank),F.soil,0,0,CUT-.02,false);
 const deepBack=put(new T.PlaneGeometry(21,1.7),new T.MeshBasicMaterial({color:0x1d5a5c}),16.2,-1.12,CUT-2.6,false),body=new T.ShapeGeometry(new T.Shape([[5.72,-.2],[26,-.2],[26,-1.95],[7.2,-1.9],[6.35,-1.55]].map(p=>new T.Vector2(...p)))),front=put(body,new T.MeshStandardMaterial({color:0x4fb0ac,roughness:.06,transparent:true,opacity:.42,depthWrite:false,envMapIntensity:1.6}),0,0,CUT+.01,false);front.renderOrder=4;
 put(new T.PlaneGeometry(21,2.8).rotateX(-Math.PI/2),F.soil,16.6,-1.9,CUT-1.35,false);
 const shape=new T.SphereGeometry(1,20,14);shape.scale(.26,.1,.06);const fin=new T.ConeGeometry(.1,.17,4);fin.rotateZ(-Math.PI/2);fin.scale(1,1,.3);const scales=new T.MeshStandardMaterial({color:0xc3d2d2,roughness:.25,metalness:.45}),fish=[0,1,2,3,4].map(i=>{const g=new T.Group();g.add(new T.Mesh(shape,scales));const q=new T.Mesh(fin,scales);q.position.x=-.3;g.add(q);g.scale.setScalar(.75+.12*i);scene.add(g);return g});
 await pause();
 // The stops stand along the cut edge, in the order a shift operator walks past them.
 const units={},hits=[];for(const [id,kind,s] of [['intake','screen',1.45],['sludge','compost',1.4],['digester','digester',1.6],['gas','engine',1.4],['polish','aeration',1.45]]){const u=UNITS[kind](),g=new T.Group();g.position.set(X[id],0,0);g.scale.setScalar(s);g.add(u);scene.add(g);units[id]=u;hits.push(hit(id,X[id],1.1,0,2.35,2.6,2));await pause()}
 hits.push(hit('river',7.6,-.7,.3,3.4,2.4,2.6));function hit(id,x,y,z,w,h,d){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.userData.id=id;scene.add(m);return m}
 // A lamp post that the engine feeds once its gas has been found.
 cyl(.04,.06,2.6,F.darkSteel,2.85,0,-1.1,16);box(.5,.05,.09,F.darkSteel,2.65,2.56,-1.1,.01);const bulb=put(new T.BoxGeometry(.26,.05,.15),F.glow(0xffe07a).clone(),2.45,2.53,-1.1,false);tube([[2.05,.75,-.1],[2.5,.75,-.6],[2.85,1.5,-1.1]],.015,F.rubber,.3);
 const far=[],near=[];for(let r=0;r<3;r++)for(let i=0;i<13;i++)if(-20+i*2.9+(r%2)*1.3<5.4||r>0)far.push([-20+i*2.9+(r%2)*1.3,-9.4-r*2.8]);for(const p of [[-9.2,-3.2],[-5.1,-5.2],[-2.2,-5.6],[.5,-5.3],[3.3,-5.5],[-11.5,-1.2]])near.push(p);groves(scene,N,far,near,{height:2.9,strength:.03});if(N){scene.add(N.view(75,-.5));const tufts=[];for(let i=0;i<190;i++){const x=-12+hash(i)*17.5,z=CUT-.08-hash(i+9)**2*6;if(Object.values(X).some(q=>Math.abs(q-x)<1.25)&&z<1.05&&z>-1.3||Math.abs(z+1.75)<.5)continue;tufts.push([x,0,z,.5+hash(i+4)*.6])}N.sow(scene,'grass',.42,.32,tufts,2)}
 await pause();
 // Buried things that make the ground real: stones that stand out of the face.
 {const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),F.paint(0x8f8878,.95,0),46),o=new T.Object3D();for(let i=0;i<46;i++){const x=-11+hash(i+21)*16.2,y=-2.1-hash(i+31)*2.6,r=.05+hash(i+41)*.15;o.position.set(x,y,CUT+.01);o.scale.set(r*1.3,r*.8,r*.5);o.rotation.set(0,0,hash(i)*3);o.updateMatrix();stones.setMatrixAt(i,o.matrix)}stones.receiveShadow=true;scene.add(stones)}
 // Pipes: clear outside, an empty core, and a filling that is drawn as far as the drop has come.
 const clear=new T.MeshStandardMaterial({color:0xe4f4f2,roughness:.04,metalness:.1,transparent:true,opacity:.26,depthWrite:false,envMapIntensity:2.6}),core=F.paint(0x35433f,.7,.1),pipes={},steel=new T.Group();scene.add(steel);const S0=maker(steel);
 for(const [key,pts] of Object.entries(PATHS)){const m=matterOf(key),gas=m==='gas',r=gas?.1:m==='sludge'?.17:.145,shell=tube(pts,r,gas?F.brass:clear,.26);shell.renderOrder=6;const curve=shell.userData.curve;if(!gas)shell.castShadow=false;
  const old=gas?null:tube(pts,r*.3,core,.26);if(old)old.castShadow=false;const fill=tube(pts,gas?r*1.35:r*.8,new T.MeshStandardMaterial({color:FILL[m],emissive:FILL[m],emissiveIntensity:gas?.55:.3,roughness:.25,transparent:gas,opacity:gas?.55:1}),.26);fill.castShadow=false;fill.visible=false;
  // Rings where two lengths meet, and a clamp that holds the pipe to the wall.
  const long=curve.getLength(),n=Math.max(3,Math.round(long/1.1)),z=V(0,0,1);for(let i=0;i<=n;i++){const u=clamp(i/n,.02,.98),ringM=S0.put(new T.CylinderGeometry(r*1.28,r*1.28,.07,26),gas?F.brass:F.darkSteel);curve.getPoint(u,ringM.position);ringM.quaternion.setFromUnitVectors(V(0,1,0),curve.getTangent(u))}
  const this_={k:0};/* read by the beads from their first step */const beads=grains(scene,Math.round(long*3.2),new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:gas?0xfff0c0:m==='sludge'?0x6b4726:0xe4fbff,transparent:true,opacity:.85}),(o,d,t)=>{const q=(d.p+t*(m==='sludge'?.05:.11))%1;curve.getPoint(q*this_.k,o.position);const a=d.a*6.28;o.position.x+=Math.cos(a)*r*.45;o.position.z+=.06+r*.5;o.position.y+=Math.sin(a)*r*.4;o.scale.setScalar(q*this_.k>this_.k-.01?.0001:(m==='sludge'?.045:.026)+.012*d.b)});
  Object.assign(this_,{curve,fill,beads,seg:fill.geometry.parameters.tubularSegments*fill.geometry.parameters.radialSegments*6,per:fill.geometry.parameters.radialSegments*6,want:0,matter:m,len:long});beads.mesh.visible=false;pipes[key]=this_;await pause()}
 mergeStatic(steel);
 // The outfall where treated water reaches the river.
 {const m=maker(scene);const g=m.put(new T.CylinderGeometry(.24,.24,.26,30,1,true).rotateZ(Math.PI/2),F.stone,6.5,-.85,1.72);g.material=F.stone}
 const plume=grains(scene,24,new T.SphereGeometry(1,8,6),F.flat(0xdff8fb,.5),(o,d,t)=>{const q=(d.p+t*.4)%1;o.position.set(6.6+q*1.3,-.85+q*q*.5+(d.a-.5)*.3*q,1.6-(d.b)*.3);o.scale.setScalar(.02+.04*q*(1-q)*3)});plume.mesh.visible=false;
 await pause();
 // The drop the learner follows, with a glow that also shows through tanks.
 const dropMat=new T.MeshStandardMaterial({color:0x67d3ee,emissive:0x67d3ee,emissiveIntensity:.8,roughness:.12}),drop=new T.Mesh(new T.SphereGeometry(.21,32,22),dropMat);scene.add(drop);
 const halo=canvas(128,g=>{const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'#ffffffee');r.addColorStop(.3,'#ffffff55');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128);g.lineWidth=5;g.strokeStyle='#ffffffd8';g.beginPath();g.arc(64,64,47,0,7);g.stroke()}),glow=new T.Sprite(new T.SpriteMaterial({map:texture(halo),color:0x67d3ee,depthTest:false,depthWrite:false,transparent:true}));glow.renderOrder=8;scene.add(glow);
 const marks=pins(scene,id=>[X[id]+(id==='river'?.55:0),TOP[id],id==='river'?.6:.1,id==='river'?-.18:undefined],{tall:7.9}),hitAt=p=>{const near=marks.near(p,camera);if(near)return near;const h=p.ray.intersectObjects(hits)[0]?.object.userData.id;return h&&marks.can(h)?h:null};
 let S={},seen=null,move=null,run=null,power=0;const at=V(X.intake,.55,1.5),from=V(0,0,0),aim=view.at.clone(),mid=view.at.clone();
 const place=(id,m)=>{const end=(k,u)=>pipes[k].curve.getPoint(u);if(m==='gas')return end('digester-gas',id==='gas'?1:0);if(m==='sludge')return end('digester-sludge',id==='sludge'?1:0);return {intake:()=>end('intake-digester',.02),digester:()=>end('intake-digester',.98),polish:()=>end('digester-polish',.98),river:()=>end('polish-river',1)}[id]?.()||V(X[id],.6,1.4)};
 return {
  scene,camera,rig:view,shade:3,screen:id=>marks.screen(id,camera),get moving(){return !!move&&move.t<move.time},start(){seen=null},
  set(s){
   if(!s)return;S=s;if(s.run!==run){run=s.run;seen=null;move=null;for(const p of Object.values(pipes))p.k=p.want=0}
   marks.set(s.spots,s.locked);const c=TINT[s.matter||'water'];dropMat.color.setHex(c);dropMat.emissive.setHex(c);glow.material.color.setHex(c);
   const going=s.move&&s.move.id!==seen&&s.move.type==='hop'?s.move.key:null;for(const [k,p] of Object.entries(pipes))if(k!==going)p.want=s.lit?.includes(k)?1:0;
   if(s.move&&s.move.id!==seen){seen=s.move.id;move={...s.move,t:0};if(move.type==='hop')move.time=1.6+pipes[move.key].len*.2;else{move.time=1.1;from.copy(place(s.at,s.matter))}if(calm())move.t=move.time}
   if(!s.move){move=null;if(s.at)at.copy(place(s.at,s.matter))}
  },
  tap(p){const id=hitAt(p);if(id)emit(id)},over(p){const id=hitAt(p);marks.hover(id);return id?'pointer':''},
  update(dt,t,k){
   const rest=calm();if(move)move.t=Math.min(move.time,move.t+dt);const u=move?move.t/move.time:1,e=u*u*(3-2*u);let focus=0;aim.copy(mid);
   if(move?.type==='hop'){const p=pipes[move.key];p.curve.getPoint(move.back?1-e:e,at);if(!move.back)p.k=Math.max(p.k,e);p.want=1;if(u<1){aim.copy(at);focus=1}}
   else if(move?.type==='bounce'){const h=V(X[move.to],1.2,1.3);at.lerpVectors(from,h,Math.sin(Math.PI*u)*.3);at.y+=Math.sin(Math.PI*u)*.5}
   for(const p of Object.values(pipes)){if(!(move?.type==='hop'&&pipes[move.key]===p&&u<1&&!move.back))p.k+=(p.want-p.k)*(rest?1:1-Math.exp(-dt*4));const on=p.k>.01;p.fill.visible=on;if(on)p.fill.geometry.setDrawRange(0,Math.floor(p.seg/p.per*p.k)*p.per);p.beads.mesh.visible=on&&!rest;if(on&&k)p.beads.step(t)}
   drop.position.copy(at);drop.position.z+=.12;const s=rest?1:1+Math.sin(t*4)*.07;drop.scale.setScalar(s);glow.position.copy(drop.position);glow.scale.setScalar(rest?1:1+Math.sin(t*4+1)*.13);
   const flows=pipes['polish-river'].k>.95;plume.mesh.visible=flows&&!rest;if(plume.mesh.visible&&k)plume.step(t);power+=((pipes['digester-gas'].k>.95?1:0)-power)*(1-Math.exp(-dt*2));bulb.material.emissiveIntensity=.08+2.6*power;
   if(k){for(const id in units)id==='gas'?units[id].userData.tick(t,power):units[id].userData.tick?.(t);ripple.offset.set(t*.02,t*.05);fish.forEach((f,i)=>{const a=t*(.22+.04*i)+i*1.9;f.position.set(8+Math.cos(a)*(.75+.2*i),-.75-.17*i+.06*Math.sin(t*1.4+i),CUT-.45-.2*i);f.rotation.y=Math.sin(a)>0?Math.PI:0;f.children[1].rotation.y=Math.sin(t*9+i)*.45})}
   if(rest)focus=0;view.at.lerp(aim.sub(mid).multiplyScalar(.2*focus).add(mid),1-Math.exp(-dt*2));marks.step(dt,t,this.px)
  }
 }
}
