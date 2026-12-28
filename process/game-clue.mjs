import {T,V,UNITS,finishes,maker,rig,clamp,calm,canvas,texture} from './game-kit.mjs?v=lab102';
import {mergeStatic,normalFromImage} from './life.mjs?v=lab102';
import {hash} from './mill-parts.mjs?v=lab102';
import {pins,panel,write,pick} from './game-pins.mjs?v=lab109';
/*
 Evidence Match has its own place: an investigator's desk. The claim hangs in the middle of a cork
 board. Slips lie on the desk with a photo of where they came from; a chosen slip rises so it can be
 read, and the right one is pinned to the board with a thread to the claim.
*/
const SLOT=[[-3.75,3.72],[3.75,3.72],[-3.75,2.25],[3.75,2.25]],BZ=-2.42;
const UNIT={intake:'screen',digester:'digester',polish:'aeration',gas:'engine',sludge:'compost'};
export async function world({renderer,tier,env,emit,pause}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.4,.5,60),F=finishes(),{put,box,cyl,tube}=maker(scene);
 scene.background=new T.Color(0x16241f);scene.environment=env;scene.environmentIntensity=.34;
 const sky=new T.HemisphereLight(0xcfe0ea,0x4a3a28,.75),day=new T.DirectionalLight(0xe6f0ff,1.15),desk=new T.SpotLight(0xffd9a0,170,13,.62,.65,1.8);day.position.set(6,8,6);desk.position.set(-3.6,5.2,3.2);desk.target.position.set(0,.4,.2);desk.castShadow=tier.shadows;desk.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);desk.shadow.camera.near=1;desk.shadow.camera.far=14;desk.shadow.normalBias=.02;desk.shadow.radius=5;scene.add(sky,day,desk,desk.target);
 const view=rig(camera,{target:[0,1.72,-.4],pitch:.34,wide:11.2,tall:6.7,swing:.32,tilt:[.12,.85],near:.6,far:1.12});
 await pause();
 // Wood with long grain; the same drawing makes the desk and the frame of the board.
 const grain=canvas(1024,(g,s)=>{g.fillStyle='#7a4f2c';g.fillRect(0,0,s,s);for(let i=0;i<900;i++){const y=hash(i)*s,h=.6+hash(i+2)*3;g.strokeStyle=hash(i+5)>.5?'rgba(48,26,10,.20)':'rgba(214,160,104,.13)';g.lineWidth=h;g.beginPath();g.moveTo(0,y);for(let x=0;x<=s;x+=64)g.lineTo(x,y+Math.sin(x*.006+i)*7+Math.sin(x*.017+i*2)*3);g.stroke()}for(let i=0;i<7;i++){const x=hash(i+60)*s,y=hash(i+70)*s;for(let r=22;r>2;r-=3){g.strokeStyle='rgba(40,20,8,.28)';g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,r*2.6,r,0,0,7);g.stroke()}}for(let i=1;i<5;i++){g.fillStyle='rgba(20,10,4,.6)';g.fillRect(0,i*s/5,s,3)}});
 const wood=new T.MeshStandardMaterial({map:texture(grain,{repeat:[2,1],aniso:8}),normalMap:normalFromImage(grain,.7,512),roughness:.42,envMapIntensity:1.5});
 const top=put(new T.BoxGeometry(15,.22,6.4),wood,0,-.11,.9);top.castShadow=false;box(15,.5,.12,F.dark,0,-.72,4,.02);
 const wall=put(new T.PlaneGeometry(30,14),F.paint(0x2c463d,.9,0),0,4,-2.75,false);wall.receiveShadow=true;for(let i=0;i<13;i++)box(.05,1.7,.05,F.paint(0x243b33,.8,0),-9+i*1.5,.02,-2.7,.01);box(20,.09,.1,F.paint(0x1f342c,.7,0),0,1.72,-2.68,.02);
 await pause();
 // Cork board with a wooden frame.
 const corkC=canvas(1024,(g,s)=>{g.fillStyle='#b9854f';g.fillRect(0,0,s,s);for(let i=0;i<16000;i++){const v=hash(i+.4);g.fillStyle=v<.3?'rgba(84,48,20,.42)':v<.7?'rgba(222,176,118,.30)':'rgba(140,92,48,.35)';const r=1+hash(i+.8)*4;g.beginPath();g.ellipse(hash(i)*s,hash(i+.6)*s,r*1.3,r,hash(i)*3,0,7);g.fill()}}),cork=new T.MeshStandardMaterial({map:texture(corkC,{repeat:[2.4,1],aniso:8}),normalMap:normalFromImage(corkC,1.1,512),roughness:.95});
 const board=put(new T.BoxGeometry(10.4,3.5,.1),cork,0,3,-2.55);board.castShadow=false;for(const [w,h,x,y] of [[10.7,.16,0,4.79],[10.7,.16,0,1.21],[.16,3.7,-5.27,3],[.16,3.7,5.27,3]])put(new T.BoxGeometry(w,h,.2),wood,x,y,-2.5);
 await pause();
 // Photos of each place, taken with the same models as the rest of the site.
 const photos={},stage=new T.Scene(),lens=new T.PerspectiveCamera(30,4/3,.1,40);stage.background=new T.Color(0xb7cdbf);stage.environment=env;{const h=new T.HemisphereLight(0xffffff,0x7d8a66,1.6),d=new T.DirectionalLight(0xfff0d4,2.6);d.position.set(-3,6,5);stage.add(h,d);const g=new T.Mesh(new T.PlaneGeometry(30,30).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x86a05c,roughness:1}));stage.add(g)}
 lens.position.set(1.5,1.9,3.5);lens.lookAt(0,.62,0);
 const shoot=()=>{const rt=new T.WebGLRenderTarget(512,384,{colorSpace:T.SRGBColorSpace,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4}),was=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(stage,lens);renderer.setRenderTarget(was);renderer.shadowMap.autoUpdate=auto;return rt.texture};
 for(const [id,kind] of Object.entries(UNIT)){const u=UNITS[kind]();u.userData.tick?.(2.3,1);stage.add(u);await pause();if(renderer.compileAsync)await Promise.race([renderer.compileAsync(stage,lens),new Promise(go=>setTimeout(go,2500))]);photos[id]=shoot();stage.remove(u);await pause()}
 {const g=new T.Group(),m=maker(g);m.put(new T.PlaneGeometry(9,1.7).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x3c8a86,roughness:.08,envMapIntensity:2}),0,.03,.1,false);for(const [z,s] of [[-1,1],[1.15,-1]])for(let i=0;i<16;i++){const r=m.put(new T.DodecahedronGeometry(.07+.1*hash(i+s),1),F.grey,-2.8+i*.37,.04,z+.12*(hash(i+3)-.5));r.scale.y=.6}for(let i=0;i<34;i++){const b=m.put(new T.ConeGeometry(.02,.5+.4*hash(i),5),F.green,-2.6+hash(i+7)*5.2,.25,-1.25-.4*hash(i+2));b.rotation.z=(hash(i+4)-.5)*.5}for(const x of [-.4,.35]){const f=m.put(new T.SphereGeometry(1,18,12).scale(.2,.07,.06),F.steel,x,.07,.1+x*.3);f.rotation.z=.35}stage.add(g);await pause();photos.river=shoot();stage.remove(g)}
 await pause();
 // Things on the desk: a lamp, a magnifier, sample bottles, a notebook, a mug and a camera.
 const still=new T.Group();scene.add(still);{const m=maker(still);m.cyl(.42,.46,.08,F.dark,-5,0,.1,48);m.tube([[-5,.08,.1],[-5,1.5,-.1],[-4.75,2.5,.55],[-4.2,2.85,1]],.045,F.brass,.4);const s=m.lathe([[.1,.3],[.16,.28],[.42,-.12],[.44,-.14]],F.paint(0x2f6f5c,.4,.2),-4.08,2.62,1.08,48);s.rotation.set(.35,0,-.35);s.material=s.material.clone();s.material.side=T.DoubleSide;
  m.cyl(.23,.2,.42,F.paint(0xe9e2cf,.35,0),4.9,0,.2,44);const h=m.put(new T.TorusGeometry(.13,.032,12,30),F.paint(0xe9e2cf,.35,0),5.16,.22,.2);h.castShadow=true;m.put(new T.CircleGeometry(.2,36).rotateX(-Math.PI/2),F.paint(0x3a2212,.2,0),4.9,.4,.2,false);
  for(const [x,c] of [[3.75,0x5d3a1c],[4.12,0x7a6234],[4.46,0x6fae9c]]){m.cyl(.115,.115,.3,new T.MeshStandardMaterial({color:c,roughness:.2}),x,.02,-1.1,28);const g=m.cyl(.135,.135,.46,F.glass,x,0,-1.1,28);g.castShadow=false;m.cyl(.08,.08,.09,F.blue,x,.46,-1.1,20)}
  m.box(1.25,.07,.9,F.paint(0x233f55,.6,0),-4.55,0,2.55,.02).rotation.y=.25;m.box(1.18,.05,.84,F.white,-4.55,.07,2.55,.01).rotation.y=.25;const pen=m.cyl(.03,.03,.95,F.red,-4.4,.13,2.5,14);pen.rotation.set(0,.5,Math.PI/2);pen.position.y=.16;
  m.box(.72,.44,.3,F.dark,5,0,2.1,.06).rotation.y=-.4;const l=m.put(new T.CylinderGeometry(.15,.17,.2,36).rotateX(Math.PI/2),F.darkSteel,4.92,.22,2.34);l.rotation.z=0;l.rotation.y=-.4;
  const ring=m.put(new T.TorusGeometry(.36,.04,14,60).rotateX(Math.PI/2),F.brass,-2.2,.07,3.2);ring.receiveShadow=true;const lensM=m.put(new T.CylinderGeometry(.35,.35,.02,48),F.glass,-2.2,.07,3.2,false);lensM.castShadow=false;const grip=m.cyl(.05,.065,.75,F.wood,-2.78,.02,3.5,18);grip.rotation.set(0,.46,Math.PI/2);grip.position.y=.07}
 mergeStatic(still);
 await pause();
 // Paper: the claim in the middle, up to four slips on the desk, four solved ones on the board.
 const lined=(g,w,h,tone='#fbf8ea')=>{g.clearRect(0,0,w,h);g.fillStyle=tone;g.fillRect(0,0,w,h);for(let i=0;i<240;i++){g.fillStyle=hash(i)>.5?'rgba(120,100,60,.05)':'rgba(255,255,255,.35)';g.fillRect(hash(i+1)*w,hash(i+2)*h,2+hash(i+3)*9,1.5)}};
 const claim=panel(4.7,2.5,(g,w,h,text)=>{lined(g,w,h,'#fffbe6');g.fillStyle='#c8402f';g.fillRect(0,0,w,h*.13);g.fillStyle='#fff';g.font='700 '+h*.082+'px "Segoe UI",system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillText(pick('Claim|Dakwaan'),w*.05,h*.068);write(g,text,w*.05,h*.17,w*.9,h*.56,{size:h*.15,least:30,align:'center'})},{px:1024});claim.mesh.position.set(0,2.98,BZ);claim.mesh.castShadow=true;scene.add(claim.mesh);
 const tack=(parent,x,y,z,mat)=>{const m=maker(parent);const t=m.put(new T.SphereGeometry(.062,22,16),mat,x,y,z);m.put(new T.CylinderGeometry(.016,.016,.07,10).rotateX(Math.PI/2),F.steel,x,y,z-.05,false);return t};tack(scene,0,4.12,BZ+.05,F.red);
 const CW=2.62,CH=1.72;
 function slip(){const g=new T.Group(),paper=panel(CW,CH,(c,w,h,s)=>{lined(c,w,h,s.held||s.read?'#fbf8ea':'#eef0e6');c.fillStyle='#2f6f5c';c.fillRect(0,0,w,h*.15);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='left';c.font='700 '+h*.095+'px "Segoe UI",system-ui,sans-serif';c.fillText(pick(s.name),w*.04,h*.08);
    if(s.read||s.held)write(c,pick(s.text),w*.4,h*.23,w*.56,h*.72,{size:h*.115,least:22,weight:600});else{c.strokeStyle='#9aa79a';c.lineWidth=h*.03;c.lineCap='round';for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.42,h*(.34+i*.15));c.lineTo(w*(i%2?.8:.93),h*(.34+i*.15));c.stroke()}}},{px:896});
   paper.mesh.castShadow=true;g.add(paper.mesh);const frame=new T.Mesh(new T.PlaneGeometry(.9,.84),new T.MeshStandardMaterial({color:0xffffff,roughness:.5}));frame.position.set(-CW*.5+.52,-.13,.008);g.add(frame);const shot=new T.Mesh(new T.PlaneGeometry(.8,.6),new T.MeshBasicMaterial({color:0xffffff}));shot.position.set(-CW*.5+.52,-.08,.014);g.add(shot);
   const back=new T.Mesh(new T.PlaneGeometry(CW,CH).rotateY(Math.PI),new T.MeshStandardMaterial({color:0xd9d3bd,roughness:.9}));back.position.z=-.004;g.add(back);scene.add(g);g.visible=false;return {g,paper,shot,show(s,key){paper.show(key,s);const p=photos[s.id];shot.visible=frame.visible=!!p;if(p&&shot.material.map!==p){shot.material.map=p;shot.material.needsUpdate=true}}}}
 const cards=[0,1,2].map(slip),kept=[];for(let i=0;i<4;i++){const s=slip();s.g.scale.setScalar(.62);s.g.position.set(SLOT[i][0],SLOT[i][1],BZ+.01);s.g.rotation.z=[.05,-.04,-.04,.05][i];tack(s.g,0,.74,.05,F.green);
   // A red thread from the slip to the claim.
   const a=V(SLOT[i][0]+(SLOT[i][0]<0?.5:-.5),SLOT[i][1]+.3,BZ+.09),b=V(SLOT[i][0]<0?-2.2:2.2,SLOT[i][1]>3?3.95:2.1,BZ+.09),mid=a.clone().lerp(b,.5);mid.y-=.1;const thread=put(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,mid,b),24,.013,8),F.red,0,0,0);thread.visible=false;kept.push({...s,thread});await pause()}
 const stamp=panel(1.5,.72,(g,w,h,none)=>{g.clearRect(0,0,w,h);g.strokeStyle=g.fillStyle=none?'#8a5a10':'#1d7a45';g.lineWidth=h*.06;g.beginPath();g.roundRect(h*.06,h*.06,w-h*.12,h-h*.12,h*.12);g.stroke();write(g,none,w*.06,h*.12,w*.88,h*.76,{size:h*.44,least:18,weight:800,color:g.fillStyle,align:'center'})},{px:512});stamp.mat.transparent=true;stamp.mat.depthWrite=false;stamp.mesh.renderOrder=5;stamp.mesh.rotation.z=.12;scene.add(stamp.mesh);stamp.mesh.visible=false;
 await pause();
 const spot=(i,n)=>[(i-(n-1)/2)*3.05,.03,1.2];let S={},count=3,seen=null,move=null,run=null,held=null;
 const marks=pins(scene,(id,i)=>{const [x,,z]=spot(i,count);return [x-.98,1.02,z-.35]},{count:3,tall:6.7,size:.62}),hits=cards.map((c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(CW,CH),new T.MeshBasicMaterial({visible:false}));m.userData.i=i;c.g.add(m);return m});
 const hitAt=p=>{const near=marks.near(p,camera,.09);if(near)return near;const h=p.ray.intersectObjects(hits.filter((_,i)=>cards[i].g.visible))[0];if(!h)return null;const id=S.cards?.[h.object.userData.i]?.id;return id&&marks.can(id)?id:null};
 const E=new T.Euler(),Q=new T.Quaternion(),P=V(0,0,0);let shown=[];
 const lie=i=>{const [x,y,z]=spot(i,count);return {p:V(x,y+.62,z),q:new T.Quaternion().setFromEuler(new T.Euler(-.86,0,[.03,-.02,.025][i]||0)),s:1}};
 return {
  scene,camera,rig:view,shade:3,screen:id=>marks.screen(id,camera),get moving(){return !!move&&move.t<move.time},start(){seen=null},
  set(s){
   if(!s)return;const fresh=s.turn!==S.turn;S=s;if(s.run!==run){run=s.run;seen=null;move=null;shown=[]}
   const list=s.cards||[];count=Math.max(1,list.length);if(s.ask)claim.show(pick(s.ask),pick(s.ask));claim.mesh.visible=!!s.ask;
   list.forEach((c,i)=>{const it=cards[i];if(!it)return;it.show(c,[pick(c.name),pick(c.text),c.read,c.held].join('/'));if(fresh){const l=lie(i);it.g.position.copy(l.p).add(P.set(0,-.2,3.4));it.g.quaternion.copy(l.q)}});cards.forEach((c,i)=>c.g.visible=!!list[i]);
   marks.set(s.spots,s.locked);held=list.findIndex(c=>c.held);
   const flying=s.move&&s.move.id!==seen&&s.move.type==='pin'?s.move.slot:-1;
   kept.forEach((k,i)=>{const id=s.board?.[i];if(id&&s.kept?.[i])k.show({...s.kept[i],read:true},'k'+i+pick(s.kept[i].name)+pick(s.kept[i].text));k.on=!!id;if(i!==flying&&!(move&&move.slot===i))k.g.visible=k.thread.visible=!!id});
   if(s.move&&s.move.id!==seen){seen=s.move.id;move={...s.move,t:0,time:1.25};if(calm())move.t=move.time;stamp.show(pick(s.move.to?'Supported|Disokong':'Not enough|Belum cukup'),pick(s.move.to?'Supported|Disokong':'Not enough|Belum cukup'))}else if(!s.move)move=null
  },
  tap(p){const id=hitAt(p);if(id)emit(id)},over(p){const id=hitAt(p);marks.hover(id);return id?'pointer':''},
  update(dt,t){
   const e=calm()?1:1-Math.exp(-dt*8),u=move?move.t/move.time:1;if(move)move.t=Math.min(move.time,move.t+dt);
   // A chosen slip comes up in front of the learner. The others move to the front of the desk, so
   // nothing covers them and a touch meant for one of them never counts as an answer.
   (S.cards||[]).forEach((c,i)=>{const it=cards[i],l=lie(i),up=c.held,out=c.state==='wrong';if(up){l.p.set(l.p.x*.42,2.1,1.9);l.q.copy(camera.quaternion);l.s=1.1}else if(out){l.p.y-=.22;l.s=.86}else if(marks.hot===c.id)l.p.y+=.14;if(held>=0&&!up)l.p.z+=2.2;
    const gone=move&&move.to===c.id;if(gone){const k=kept[move.slot],q=u*u*(3-2*u);l.p.set(...SLOT[move.slot],BZ+.06);l.q.setFromEuler(E.set(0,0,k.g.rotation.z));l.s=.62;it.g.position.lerp(l.p,calm()?1:q*.35+.02);it.g.position.z=Math.max(it.g.position.z,BZ+.06);it.g.quaternion.slerp(l.q,calm()?1:q*.35+.02);it.g.scale.setScalar(it.g.scale.x+(l.s-it.g.scale.x)*(q*.35+.02));it.g.visible=u<1;return}
    it.g.position.lerp(l.p,e);it.g.quaternion.slerp(l.q,e);it.g.scale.setScalar(it.g.scale.x+(l.s-it.g.scale.x)*e);it.paper.mat.color.setScalar(out?.62:1)});
   marks.all.forEach((m,i)=>{const it=cards[i];if(m.at&&it.g.visible){P.set(-CW*.5+.12,CH*.5+.02,.06).applyMatrix4(it.g.matrixWorld);m.at=[P.x,P.y,P.z]}});
   if(move&&u>=1){const k=kept[move.slot];if(k?.on&&!k.g.visible){k.g.visible=true;k.thread.visible=!!move.to}}
   const on=!!move&&u>=.55;stamp.mesh.visible=on;if(on){const z=calm()?1:clamp((u-.55)/.2,0,1),s=1.9-.9*z;stamp.mesh.position.set(1.45,2.15,BZ+.05+.5*(1-z));stamp.mesh.scale.setScalar(s);stamp.mat.opacity=z}
   marks.step(dt,t,this.px)
  }
 }
}
