import {T,V,UNITS,finishes,maker,rbox,rig,lights,label,canvas,texture,onScreen,clamp,calm,grains} from './game-kit.mjs?v=lab102';
import {sky,oilPalm} from './life.mjs?v=lab102';
/*
 The biogas control desk: four dials that move like real ones, two hand wheels to turn, a lime
 hopper with a push button and a scrubber lever. The digester and the engine stand behind glass,
 so each change is seen in the tank as well as on the dials.
*/
const say=t=>window.pomeT?.(t)??t;
// The estate beyond the tanks never moves behind the glass, so it is drawn once, large and
// with every leaf, and shown as a backdrop. That leaves the graphics card free for the desk.
async function estate(renderer,env,parent,tier,N){
 const S=new T.Scene(),at=[],W=32,H=8,cam=new T.OrthographicCamera(-W/2,W/2,H,0,.1,60);S.environment=env;S.environmentIntensity=.6;for(let r=0;r<4;r++)for(let i=0;i<16;i++)at.push([-17+i*2.2+(r%2)*1.1,-r*2.6]);
 const h=new T.HemisphereLight(0xdfeeff,0x6d6a55,1.05),d=new T.DirectionalLight(0xffe6c0,2.6);d.position.set(-4,9,9);S.add(h,d);
 const geo=N?N.palm(1,{height:2.6,seed:6}):oilPalm({lod:1,height:2.6,seed:6,fronds:26}),mat=N?N.palmMaterial(1,{vary:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}),m=new T.InstancedMesh(geo,mat,at.length),o=new T.Object3D();at.forEach(([x,z],i)=>{o.position.set(x,-.25*z*.35,z);o.rotation.y=i*1.9;o.scale.setScalar(.9+.35*((i*37%10)/10));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;S.add(m);cam.position.set(0,0,20);cam.updateMatrixWorld();
 const px=innerWidth<760||!tier.shadows?2048:4096,look={colorSpace:T.SRGBColorSpace},draft=new T.WebGLRenderTarget(px,px/4,{...look,samples:4}),rt=new T.WebGLRenderTarget(px,px/4,{...look,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4});
 // Its shader is made first, for a picture of this kind, while the page goes on.
 if(renderer.compileAsync){const was=renderer.getRenderTarget();let ready;renderer.setRenderTarget(draft);try{ready=renderer.compileAsync(S,cam)}finally{renderer.setRenderTarget(was)}await Promise.race([ready,new Promise(go=>setTimeout(go,3000))])}
 const alpha=renderer.getClearAlpha(),shadow=renderer.shadowMap.needsUpdate;
 renderer.setClearAlpha(0);renderer.setRenderTarget(draft);renderer.clear();renderer.render(S,cam);
 // Keep only the finished picture: the smoothing buffers are many times larger.
 const page=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:draft.texture,transparent:true,blending:T.NoBlending,depthTest:false,toneMapped:false})),flat=new T.OrthographicCamera(-1,1,1,-1,0,2);page.position.z=-1;renderer.setRenderTarget(rt);renderer.clear();renderer.render(page,flat);renderer.setRenderTarget(null);draft.dispose();page.geometry.dispose();page.material.dispose();
 renderer.setClearAlpha(alpha);renderer.shadowMap.needsUpdate=shadow;if(!N){geo.dispose();mat.dispose()}m.dispose();
 const p=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:rt.texture,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,fog:false}));p.position.set(0,H/2-.1,-5);p.renderOrder=100;/* after the sky */parent.add(p);return p}
const DIALS=[['pH','',5.5,8,6.8,7.5,.5,1],['Temperature','°C',25,50,34,40,5,1],['Biogas','m³/h',0,450,300,450,50,0],['Power','kW',0,900,650,900,100,0]];
export async function world({renderer,tier,env,emit,pause,nature:N=null}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.4,.5,140),F=finishes();
 scene.background=new T.Color(0x8fb4b8);scene.environment=env;scene.environmentIntensity=.6;
 lights(scene,tier,{sun:[-4,9,9],power:2.5,span:7,fill:1.05});sky(scene,{zenith:0x4d7f99,horizon:0xcfe0d8,ground:0x55624f});
 const view=rig(camera,{target:[0,1.72,0],pitch:.2,wide:9.1,tall:6.7,swing:.35,tilt:[.02,.6],near:.7,far:1.15}),room=maker(scene);
 await pause();
 // The room: a window wall with the plant behind it.
 const wall=F.paint(0x24443b,.85,0);room.box(16,1.7,.25,wall,0,-1.2,-1.6);room.box(16,.9,.25,wall,0,5,-1.6);for(const x of [-6.3,6.3])room.box(3.4,6,.25,wall,x,-.6,-1.6);for(const x of [-1.55,1.55])room.box(.1,4.6,.14,F.darkSteel,x,.4,-1.55);room.box(9.4,.12,.3,F.darkSteel,0,.5,-1.5);room.box(9.4,.12,.3,F.darkSteel,0,4.9,-1.5);
 const pane=room.put(new T.PlaneGeometry(9.3,4.5),new T.MeshStandardMaterial({color:0xcfe8e2,roughness:.04,metalness:.2,transparent:true,opacity:.08,depthWrite:false,envMapIntensity:2}),0,2.7,-1.5,false);pane.receiveShadow=false;
 await pause();
 const yard=new T.Group();yard.position.set(0,1.02,-5.4);scene.add(yard);const Y=maker(yard);const lawn=Y.put(new T.PlaneGeometry(70,40).rotateX(-Math.PI/2),N?new T.MeshLambertMaterial({map:N.ground('turf',35,20),color:N.tint.turf}):F.paint(0x6c8f4c,.95,0),0,0,-16.4,false);lawn.receiveShadow=true;Y.box(11,.06,4.2,F.stone,0,0,0,.03);
 await pause();
 await pause();const tank=UNITS.digester();tank.scale.setScalar(1.75);tank.position.set(-2.7,.05,.1);yard.add(tank);await pause();const wash=UNITS.scrubber();wash.scale.setScalar(1.35);wash.position.set(.55,.05,.1);yard.add(wash);await pause();const engine=UNITS.engine();engine.scale.setScalar(1.5);engine.position.set(3.35,.05,.1);yard.add(engine);
 Y.tube([[-1.7,3.08,-1],[-.9,3.08,-.4],[-.9,2.2,0],[.4,2.2,0]],.07,F.brass);Y.tube([[1.05,.8,-.35],[1.7,.8,-.35],[1.7,.7,.1],[2.3,.7,.1]],.07,F.brass);
 await pause();await estate(renderer,env,yard,tier,N);const liquid=tank.userData.liquid;liquid.material=liquid.material.clone();const sour=new T.Color(0xb07c5a),good=new T.Color(0x7d7d38);
 await pause();
 // The desk itself leans back like a lectern.
 const desk=new T.Group();desk.position.set(0,-.35,.55);desk.rotation.x=-.3;scene.add(desk);const D=maker(desk);
 D.put(rbox(8.9,3.85,.34,.14,3),F.paint(0x33564b,.55,.25),0,.62,-.17);D.put(rbox(8.6,3.55,.04,.1,2),F.paint(0x23413a,.6,.2),0,.62,.01);for(const x of [-4.25,4.25])for(const y of [-1.08,2.32])D.put(new T.CylinderGeometry(.06,.06,.04,20).rotateX(Math.PI/2),F.steel,x,y,.03);
 const base=maker(scene);base.box(8.9,2.6,1.6,F.paint(0x2a4a40,.6,.2),0,-3.9,.4,.12);
 const text=(t,x,y,size,color='#f2f8ea')=>{const s=label(t,{size,bg:null,fg:color,depth:false});s.position.set(x,y,.08);desk.add(s);return s};
 await pause();
 // Dials.
 const dials=DIALS.map(([name,unit,min,max,lo,hi,step,fix],i)=>{
  const x=-3.18+i*2.12,g=new T.Group();g.position.set(x,1.42,.03);desk.add(g);const m=maker(g),A=v=>-Math.PI*.75+Math.PI*1.5*clamp((v-min)/(max-min),0,1);
  const face=texture(canvas(512,(c,s)=>{c.translate(s/2,s/2);const r=s*.46;c.fillStyle='#f6f4e8';c.beginPath();c.arc(0,0,r*1.06,0,7);c.fill();const arc=(a,b,col)=>{c.strokeStyle=col;c.lineWidth=34;c.beginPath();c.arc(0,0,r*.86,A(a)-Math.PI/2,A(b)-Math.PI/2);c.stroke()};arc(min,lo,'#d9695a');arc(lo,hi,'#4fa35c');if(hi<max)arc(hi,max,'#d9695a');
   c.strokeStyle='#1d2b27';c.fillStyle='#1d2b27';c.font='700 38px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';const every=name==='Power'?300:name==='Biogas'?150:step*(name==='pH'?1:1);for(let v=min;v<=max+1e-6;v+=step){const a=A(v)-Math.PI/2,big=Math.abs((v-min)/every-Math.round((v-min)/every))<1e-6;c.lineWidth=big?7:4;c.beginPath();c.moveTo(Math.cos(a)*r*(big?.74:.8),Math.sin(a)*r*(big?.74:.8));c.lineTo(Math.cos(a)*r*.93,Math.sin(a)*r*.93);c.stroke();if(big&&!(name==='pH'&&v%1)&&!(name==='Temperature'&&v%10))c.fillText(String(v),Math.cos(a)*r*.56,Math.sin(a)*r*.56)}}),{aniso:8});
  m.put(new T.CylinderGeometry(.9,.94,.12,64).rotateX(Math.PI/2),F.steel,0,0,.02);m.put(new T.CircleGeometry(.82,64),new T.MeshStandardMaterial({map:face,roughness:.7}),0,0,.085,false);m.put(new T.TorusGeometry(.85,.055,16,72),F.steel,0,0,.09);
  const hand=new T.Group();hand.position.z=.12;g.add(hand);const h=maker(hand),sh=new T.Shape();sh.moveTo(-.035,-.18);sh.lineTo(.035,-.18);sh.lineTo(.012,.64);sh.lineTo(-.012,.64);h.put(new T.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:false}),F.red,0,0,0);h.put(new T.CylinderGeometry(.08,.08,.05,28).rotateX(Math.PI/2),F.dark,0,0,.015);
  const lens=m.put(new T.SphereGeometry(1.6,40,12,0,6.283,0,.54).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xffffff,roughness:.03,transparent:true,opacity:.07,depthWrite:false,envMapIntensity:3}),0,0,-1.3,false);lens.renderOrder=4;
  const c=document.createElement('canvas');c.width=256;c.height=88;const pen=c.getContext('2d',{willReadFrequently:true}),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const read=m.put(new T.PlaneGeometry(.8,.275),new T.MeshBasicMaterial({map:tex}),0,-.5,.1,false);read.receiveShadow=false;
  text(()=>say(name),x,.3,.27);let old='',a=A(min),v=0,rest=i*.06;/* the figures change four times a second, one dial after the other */
  return {set(val,dt){const goal=A(val),acc=(goal-a)*60-v*11;v+=acc*Math.min(dt,.033);a+=v*Math.min(dt,.033);if(calm()){a=goal;v=0}hand.rotation.z=-a;const ok=val>=lo&&val<=hi,s=(fix?val.toFixed(1):Math.round(val))+(unit?' '+unit:'')+ok;if((rest-=dt)<0&&s!==old){old=s;rest=.25;const k=pen;k.fillStyle=ok?'#12351f':'#4a1812';k.fillRect(0,0,256,88);k.fillStyle=ok?'#c9f59a':'#ffb3a3';k.font='700 50px "Segoe UI",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText((fix?val.toFixed(1):Math.round(val))+(unit?' '+unit:''),128,47);tex.needsUpdate=true}}}
 });
 await pause();
 // Hand wheels, with a − and a + button on each side.
 const hot=[],spot=(mesh,id)=>{mesh.userData.hot=id;hot.push(mesh);return mesh},press=new Map();
 const signMap=s=>texture(canvas(128,(c,k)=>{c.fillStyle='#e9f3dd';c.fillRect(0,0,k,k);c.fillStyle='#17332a';c.fillRect(30,56,68,16);if(s>0)c.fillRect(56,30,16,68)}));
 await pause();
 const wheel=(id,x,mat,name)=>{const g=new T.Group();g.position.set(x,-.42,.1);desk.add(g);const plate=maker(desk);plate.put(new T.CylinderGeometry(.62,.66,.07,56).rotateX(Math.PI/2),F.dark,x,-.42,.03);const turn=new T.Group();turn.position.z=.2;g.add(turn);const m=maker(turn);m.put(new T.TorusGeometry(.5,.075,18,64),mat);for(let i=0;i<5;i++){const s=m.put(rbox(.09,.46,.06,.03),mat,0,0,0);const a=i*Math.PI*.4;s.position.set(-Math.sin(a)*.25,Math.cos(a)*.25,0);s.rotation.z=a}m.put(new T.CylinderGeometry(.14,.14,.12,32).rotateX(Math.PI/2),F.steel);const mark=m.put(new T.SphereGeometry(.065,18,12),F.white,0,.5,.075);mark.castShadow=false;maker(g).put(new T.CylinderGeometry(.07,.07,.24,20).rotateX(Math.PI/2),F.steel,0,0,.08);
  const hit=new T.Mesh(new T.CircleGeometry(.72,32),new T.MeshBasicMaterial({visible:false}));hit.position.set(x,-.42,.36);desk.add(spot(hit,'wheel:'+id));
  for(const s of [-1,1]){const b=maker(desk).put(new T.CylinderGeometry(.17,.19,.12,32).rotateX(Math.PI/2),F.white,x+s*.83,-.42,.08);const f=maker(desk).put(new T.CircleGeometry(.12,28),new T.MeshBasicMaterial({map:signMap(s),transparent:true}),x+s*.83,-.42,.146,false);const big=new T.Mesh(new T.PlaneGeometry(.52,.95),new T.MeshBasicMaterial({visible:false}));big.position.set(x+s*.88,-.42,.38);desk.add(spot(big,'step:'+id+':'+s));press.set('step:'+id+':'+s,{list:[b,f],z:[.08,.146],k:0})}
  text(()=>say(name),x,-1.18,.25);const read=text('',x,-.0,.2);read.visible=false;return {turn,angle:0,show:0}};
 const feed=wheel('feed',-3.05,F.orange,'Feed'),heat=wheel('heat',-.72,F.blue,'Heater');
 const feedOut=label('',{size:.26,line:'#ffb36b'}),heatOut=label('',{size:.26,line:'#8fd0ff'});feedOut.position.set(-3.05,-.42,.45);heatOut.position.set(-.72,-.42,.45);desk.add(feedOut,heatOut);
 await pause();
 // Lime: a glass hopper and a push button. It is full again when the last dose has mixed in.
 const lx=1.42;D.put(new T.CylinderGeometry(.3,.3,.62,36,1,true),F.glass,lx+.5,-.28,.3,false);D.put(new T.ConeGeometry(.3,.3,36,1,true).rotateX(Math.PI),F.steel,lx+.5,-.74,.3);D.put(new T.CylinderGeometry(.33,.33,.06,36),F.steel,lx+.5,.05,.3);const powder=D.put(new T.CylinderGeometry(.27,.27,1,32).translate(0,.5,0),F.white,lx+.5,-.58,.3,false),dust=grains(desk,18,new T.SphereGeometry(1,8,6),F.white,(o,d,t)=>{const k=(d.p+t*1.6)%1;o.position.set(lx+.5+(d.a-.5)*.09,-.86-k*.35,.3);o.scale.setScalar(.018)});
 D.put(new T.CylinderGeometry(.33,.36,.08,44).rotateX(Math.PI/2),F.yellow,lx-.22,-.42,.05);const knob=D.put(new T.CylinderGeometry(.24,.24,.16,40).rotateX(Math.PI/2),F.green,lx-.22,-.42,.14);press.set('lime',{list:[knob],z:[.14],k:0});const limeHit=new T.Mesh(new T.PlaneGeometry(1.5,1.25),new T.MeshBasicMaterial({visible:false}));limeHit.position.set(lx+.15,-.42,.5);desk.add(spot(limeHit,'lime'));text(()=>say('Add lime'),lx+.12,-1.18,.25);
 await pause();
 // The scrubber lever, up is on.
 const sx=3.4;D.put(rbox(.62,1.15,.1,.05),F.dark,sx,-.42,.06);D.put(rbox(.12,.8,.03,.02),F.rubber,sx,-.42,.115,false);const lever=new T.Group();lever.position.set(sx,-.42,.1);desk.add(lever);const Lm=maker(lever);Lm.put(new T.CylinderGeometry(.045,.05,.55,20).rotateX(Math.PI/2),F.steel,0,0,.27);Lm.put(new T.SphereGeometry(.14,28,20),F.red,0,0,.58);const lamp=D.put(new T.SphereGeometry(.09,24,16),F.glow(0x6be36b).clone(),sx+.55,-.05,.08,false),lampOff=D.put(new T.SphereGeometry(.09,24,16),F.glow(0xff5a45).clone(),sx+.55,-.75,.08,false);const leverHit=new T.Mesh(new T.PlaneGeometry(1.25,1.4),new T.MeshBasicMaterial({visible:false}));leverHit.position.set(sx+.1,-.42,.6);desk.add(spot(leverHit,'scrub'));text(()=>say('Scrubber'),sx,-1.18,.25);
 await pause();
 // Alarm lamp and the row of mill lights that fills up to the 650 kW target.
 const beacon=D.put(new T.SphereGeometry(.17,30,18,0,6.283,0,1.571),F.glow(0xff4a30).clone(),-4.02,2.55,-.12,false);D.put(new T.CylinderGeometry(.2,.22,.08,30),F.dark,-4.02,2.53,-.12);
 await pause();
 const bulbs=Array.from({length:10},(_,i)=>D.put(new T.SphereGeometry(.075,20,14),new T.MeshStandardMaterial({color:0x4a4a3c,emissive:0xffd060,emissiveIntensity:0,roughness:.3}),-1.25+i*.28,2.62,-.12,false));D.put(rbox(3.1,.1,.24,.04),F.dark,0,2.52,-.12);const target=D.put(rbox(.03,.3,.05,.01),F.glow(0xd7f88e),-1.25+6.72*.28,2.68,0,false);target.castShadow=false;
 let S={ph:6.6,temp:37,gas:0,power:0,feed:27,set:37,lime:0,scrub:false,ok:false},live={...S},grip=null,down=null,up=0,runT=0,gasT=0;const local=V(0,0,0),plane=new T.Plane(),nrm=V(0,0,1),mid=V(0,0,0);
 const target2=p=>p.ray.intersectObjects(hot)[0]?.object.userData.hot||null;
 await pause();
 const angle=(p,w)=>{w.turn.getWorldPosition(mid);nrm.set(0,0,1).transformDirection(desk.matrixWorld);plane.setFromNormalAndCoplanarPoint(nrm,mid);if(!p.ray.ray.intersectPlane(plane,local))return null;desk.worldToLocal(local);const c=w.turn.parent.position;return Math.atan2(local.x-c.x,local.y-c.y)};
 const push=id=>{const b=press.get(id);if(b)b.k=1};
 return {
  scene,camera,rig:view,shade:9,set(s){S=s},screen(id,x=0,y=0){const m=hot.find(h=>h.userData.hot===id);return onScreen(camera,desk.localToWorld(m.position.clone().add(V(x,y,0))))},
  down(p){const id=target2(p);if(!id)return false;down=id;if(id.startsWith('wheel:')){const name=id.slice(6);grip={name,w:name==='feed'?feed:heat,last:null,sum:0,sent:0};grip.last=angle(p,grip.w)}else push(id);return true},
  move(p){if(!grip)return;const a=angle(p,grip.w);if(a===null||grip.last===null){grip.last=a;return}let d=a-grip.last;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;grip.last=a;grip.w.angle+=d;grip.sum+=d;const step=grip.name==='feed'?.5:.22;while(Math.abs(grip.sum)>=step){const s=Math.sign(grip.sum);grip.sum-=s*step;grip.sent+=s;emit(grip.name+':'+s)}},
  up(p,moved){const id=down;down=null;if(grip){if(grip.sent)emit(grip.name+'done:'+Math.sign(grip.sent));grip=null;return}if(!id||!p||target2(p)!==id&&moved>12)return;if(id.startsWith('step:')){const [,n,s]=id.split(':');(n==='feed'?feed:heat).angle+=s*(n==='feed'?.5:.22);emit(n+':'+s);emit(n+'done:'+s)}else emit(id)},
  over(p){const id=target2(p);return !id?'':id.startsWith('wheel:')?'grab':'pointer'},
  update(dt,t,k){
   const e=1-Math.exp(-dt*4);for(const n of ['ph','temp','gas','power'])live[n]+=(S[n]-live[n])*(calm()?1:e*2>1?1:e*2);
   dials[0].set(live.ph,dt);dials[1].set(live.temp,dt);dials[2].set(live.gas,dt);dials[3].set(live.power,dt);
   for(const w of [feed,heat])w.turn.rotation.z+=(-w.angle-w.turn.rotation.z)*(1-Math.exp(-dt*18));
   feedOut.userData.say(S.feed+' m³/h');heatOut.userData.say(S.set+' °C');const s=clamp(13*6.7/this.px,.2,.34);feedOut.userData.size(s);heatOut.userData.size(s);
   for(const b of press.values()){b.k=Math.max(0,b.k-dt*3.5);b.list.forEach((m,i)=>m.position.z=b.z[i]-.07*Math.sin(Math.min(1,b.k)*Math.PI))}
   powder.scale.y=.05+.55*(1-S.lime/6);dust.mesh.visible=S.lime>4.6;if(dust.mesh.visible)dust.step(t);
   up+=((S.scrub?1:-1)-up)*(1-Math.exp(-dt*10));lever.rotation.x=-up*.55;lamp.material.emissiveIntensity=S.scrub?2:.05;lampOff.material.emissiveIntensity=S.scrub?.05:1.2+.6*Math.sin(t*6);
   beacon.material.emissiveIntensity=S.ok?.05:1.1+1.1*Math.sin(t*7);const on=clamp(live.power/900*10,0,10);bulbs.forEach((b,i)=>b.material.emissiveIntensity=2.2*clamp(on-i,0,1));
   liquid.material.color.copy(sour).lerp(good,clamp((live.ph-6)/.9,0,1));if(k){const run=clamp(live.power/650,.05,1.1);gasT+=k*(.4+live.gas/300);runT+=k*run;tank.userData.tick(gasT);if(S.scrub)wash.userData.tick(t);engine.userData.tick(runT,run)}
  }
 }
}
