import {T,V,UNITS,finishes,maker,rig,clamp,calm,grains,pick} from './game-kit.mjs?v=lab102';
import {mergeStatic} from './life.mjs?v=lab102';
import {hash} from './mill-parts.mjs?v=lab102';
import {pins,panel,write,person} from './game-pins.mjs?v=lab109';
/*
 Quiz Arena has its own place: a show stage. Four stands carry the four answers. For a pointing
 question a stand brings up the model of that part; for a written one it carries the words. The
 screen behind shows the question and one lamp for each question so far.
*/
const UNIT={intake:'screen',digester:'digester',polish:'aeration',gas:'engine',sludge:'compost',river:'river'},HUE=[0x6fd3ff,0xffd34d,0xb79cff,0xff9a6a],XS=[-4.35,-1.45,1.45,4.35],ZS=[.35,-.15,-.15,.35],TOP=.62;
const say=t=>window.pomeT?.(t)??t;
export async function world({tier,env,emit,pause,folk:staff=[]}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1.4,.5,80),F=finishes(),{put,box,cyl,tube}=maker(scene);
 const dark=new T.Color(0x0c1620);scene.background=dark;scene.fog=new T.Fog(0x0c1620,18,44);scene.environment=env;scene.environmentIntensity=.3;
 const hemi=new T.HemisphereLight(0x9fc4e6,0x1a2430,.9),key=new T.DirectionalLight(0xfff2dc,2.5);key.position.set(-3,9,8);key.castShadow=tier.shadows;key.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);Object.assign(key.shadow.camera,{left:-8,right:8,top:7,bottom:-6,near:1,far:26});key.shadow.normalBias=.025;key.shadow.radius=4;
 const wash=new T.PointLight(0x4aa8ff,60,14,1.7),warm=new T.PointLight(0xff9a4a,46,13,1.7);wash.position.set(-6,4.4,-2.2);warm.position.set(6,4.4,-2.2);scene.add(hemi,key,key.target,wash,warm);
 const view=rig(camera,{target:[0,2.05,-.6],pitch:.24,wide:13.1,tall:7.5,swing:.34,tilt:[.08,.7],near:.64,far:1.12});
 await pause();
 // The stage: a dark polished floor with rings of light, and one step down to the audience.
 const floor=new T.MeshStandardMaterial({color:0x16232c,roughness:.16,metalness:.35,envMapIntensity:1.8}),deck=put(new T.CylinderGeometry(8.2,8.4,.5,120),floor,0,-.25,-1);deck.castShadow=false;put(new T.CylinderGeometry(30,30,.1,60),F.paint(0x0d171d,.95,0),0,-.95,0,false);
 const strips=[];for(const [r,c] of [[8.25,0x59d0ff],[5.9,0x2f7f9a]]){const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.2,roughness:.4}),s=put(new T.TorusGeometry(r,.035,10,160).rotateX(Math.PI/2),m,0,r>8?-.02:.004,-1,false);strips.push(m);s.castShadow=false}
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,s=put(new T.BoxGeometry(.03,.006,2),F.flat(0x2a4c5a),Math.cos(a)*7,.004,-1+Math.sin(a)*7,false);s.rotation.y=-a+Math.PI/2}
 await pause();
 // Truss with lamps, side curtains of light and the big screen.
 const rigG=new T.Group();scene.add(rigG);{const m=maker(rigG);for(const y of [6.15,6.5])for(const z of [-2.9,-2.55])m.put(new T.CylinderGeometry(.035,.035,15.6,12).rotateZ(Math.PI/2),F.steel,0,y,z);for(let i=0;i<26;i++){const b=m.cyl(.018,.018,.5,F.steel,-7.5+i*.6,6.08,-2.72,8);b.rotation.z=i%2?.75:-.75;b.position.y=6.325}
  for(const x of [-7.75,7.75]){for(const dx of [-.16,.16])for(const z of [-2.9,-2.55])m.cyl(.035,.035,6.6,F.steel,x+dx,0,z,12);for(let i=0;i<11;i++){const b=m.box(.36,.02,.02,F.steel,x,.4+i*.56,-2.55,.005);b.rotation.z=i%2?.7:-.7}m.box(.7,.08,.7,F.dark,x,0,-2.72,.03)}
  for(const x of [-5.6,-2.8,0,2.8,5.6]){m.cyl(.17,.12,.34,F.dark,x,5.72,-2.4,28);m.box(.3,.05,.05,F.dark,x,6.08,-2.5,.01)}m.box(10.3,3.5,.18,F.dark,0,2.55,-3.5,.05)}
 mergeStatic(rigG);
 const beams=[];for(const [i,x] of [-5.6,-2.8,0,2.8,5.6].entries()){const g=new T.ConeGeometry(.85,5.6,40,1,true).translate(0,-2.8,0),m=new T.MeshBasicMaterial({color:[0x59d0ff,0xffd34d,0xffffff,0xb79cff,0xff9a6a][i],transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}),b=put(g,m,x,5.75,-2.4,false);b.castShadow=b.receiveShadow=false;b.renderOrder=6;beams.push(b)}
 await pause();
 const board=panel(9.9,3.1,(g,w,h,s)=>{const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#0f3a4a');k.addColorStop(1,'#0a2230');g.fillStyle=k;g.fillRect(0,0,w,h);g.strokeStyle='#59d0ff';g.lineWidth=h*.012;g.strokeRect?.(h*.02,h*.02,w-h*.04,h-h*.04);
   g.textBaseline='middle';g.font='700 '+h*.085+'px "Segoe UI",system-ui,sans-serif';g.textAlign='left';g.fillStyle='#9fe3ff';g.fillText(s.left,w*.035,h*.115);g.textAlign='right';g.fillStyle='#ffd34d';g.fillText(s.right,w*.965,h*.115);
   write(g,s.text,w*.06,h*(.24+(s.short?.09:0)),w*.88,h*.52,{size:h*.17,least:34,color:'#ffffff',align:'center'});
   const n=s.lamps.length,gap=w*.072,x0=w/2-(n-1)*gap/2;s.lamps.forEach((l,i)=>{const x=x0+i*gap,y=h*.875,r=h*.042;g.fillStyle=l==='right'?'#7fe08a':l==='fixed'?'#ffd34d':l==='miss'?'#ff8a76':l==='now'?'#ffffff':'#24505f';g.beginPath();g.arc(x,y,r,0,7);g.fill();if(l==='now'){g.strokeStyle='#59d0ff';g.lineWidth=h*.014;g.beginPath();g.arc(x,y,r*1.5,0,7);g.stroke()}
    // The lamps differ in shape too: a tick, a dash and a cross.
    if(l==='right'||l==='miss'||l==='fixed'){g.strokeStyle='#0a2230';g.lineWidth=h*.014;g.lineCap='round';g.beginPath();if(l==='right'){g.moveTo(x-r*.45,y);g.lineTo(x-r*.1,y+r*.38);g.lineTo(x+r*.5,y-r*.4)}else if(l==='fixed'){g.moveTo(x-r*.45,y);g.lineTo(x+r*.45,y)}else{g.moveTo(x-r*.35,y-r*.35);g.lineTo(x+r*.35,y+r*.35);g.moveTo(x+r*.35,y-r*.35);g.lineTo(x-r*.35,y+r*.35)}g.stroke()}})},{px:1536,light:true});board.mesh.position.set(0,4.28,-3.39);scene.add(board.mesh);
 await pause();
 // Four stands. Each has its own colour, the same as its number on the stand.
 const stands=[];for(let i=0;i<4;i++){const g=new T.Group();g.position.set(XS[i],0,ZS[i]);scene.add(g);const m=maker(g);m.cyl(1.2,1.32,.16,F.darkSteel,0,0,0,72);m.cyl(1.08,1.16,TOP-.16,F.paint(0x1d3440,.4,.3),0,.16,0,72);m.cyl(1.14,1.1,.06,F.paint(0x2b4a59,.32,.35),0,TOP-.06,0,72);mergeStatic(g);
  const lit=new T.MeshStandardMaterial({color:HUE[i],emissive:HUE[i],emissiveIntensity:.8,roughness:.4}),ring=m.put(new T.TorusGeometry(1.14,.035,12,80).rotateX(Math.PI/2),lit,0,TOP-.03,0,false);ring.castShadow=false;const under=m.put(new T.TorusGeometry(1.28,.03,10,80).rotateX(Math.PI/2),lit,0,.03,0,false);under.castShadow=false;
  const plate=panel(.72,.5,(c,w,h,s)=>{c.fillStyle='#0f2530';c.fillRect(0,0,w,h);c.fillStyle='#'+HUE[i].toString(16).padStart(6,'0');c.textAlign='center';c.textBaseline='middle';c.font='800 '+h*.82+'px "Segoe UI",system-ui,sans-serif';c.fillText(s,w/2,h*.54)},{px:256,light:true});plate.show(i,String(i+1));plate.mesh.position.set(0,.36,1.2);plate.mesh.rotation.x=-.1;g.add(plate.mesh);
  const words=panel(2.7,1.75,(c,w,h,s)=>{c.clearRect(0,0,w,h);c.fillStyle=s.tone==='right'?'#1d5a36':s.tone==='wrong'?'#4a2421':'#143442';c.beginPath();c.roundRect(4,4,w-8,h-8,h*.08);c.fill();c.lineWidth=h*.03;c.strokeStyle=s.tone==='right'?'#8dff9c':s.tone==='wrong'?'#ff8a76':'#'+HUE[i].toString(16).padStart(6,'0');c.stroke();write(c,s.text,w*.07,h*.13,w*.86,h*.76,{size:h*.2,least:26,color:'#fff',align:'center'})},{px:640,light:true});words.mat.transparent=true;words.mesh.position.set(0,TOP+1.08,.1);g.add(words.mesh);const post=m.cyl(.05,.05,.3,F.steel,0,TOP,.06,16);
  const cone=m.put(new T.CylinderGeometry(.95,1.1,2.6,48,1,true).translate(0,1.3,0),new T.MeshBasicMaterial({color:HUE[i],transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}),0,TOP,0,false);cone.castShadow=cone.receiveShadow=false;cone.renderOrder=6;
  const hit=new T.Mesh(new T.CylinderGeometry(1.35,1.35,3,14),new T.MeshBasicMaterial({visible:false}));hit.position.y=1.5;hit.userData.i=i;g.add(hit);const slot=new T.Group();slot.position.y=TOP;g.add(slot);stands.push({g,lit,words,post,cone,hit,slot,unit:null,want:null,rise:0,glow:.6,shake:9});await pause()}
 const units={};for(const [id,kind] of Object.entries(UNIT)){const u=UNITS[kind](),g=new T.Group();g.add(u);g.scale.setScalar(1.22);g.visible=false;scene.add(g);units[id]={g,tick:u.userData.tick};await pause()}
 let joy=0;
 // The host beside the screen and the heads of the class in the front rows.
 const host=person(staff,F,{vest:0xd8ef8c,hat:0xffffff,pose:'wave'});host.position.set(-6.25,0,-1.35);host.rotation.y=.55;host.scale.setScalar(1.45);scene.add(host);
 const crowd=grains(scene,34,new T.SphereGeometry(1,18,12),new T.MeshStandardMaterial({color:0x122029,roughness:.9}),(o,d,t)=>{const row=d.i%2,x=-8.2+(d.i>>1)*1.02+row*.5;o.position.set(x+.1*d.a,-.62+row*-.12+joy*Math.abs(Math.sin(t*5+d.p*6))*.16,5.1+row*.95);o.scale.set(.24,.29,.24)}),arms=grains(scene,34,new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:0x18303b,roughness:.9}),(o,d,t)=>{const row=d.i%2,x=-8.2+(d.i>>1)*1.02+row*.5;o.position.set(x+.1*d.a,-1.12-row*.12,5.12+row*.95);o.scale.set(.42,.34,.27)});
 await pause();
 const paper=[0xffd34d,0x6fd3ff,0xff8a76,0x8dff9c,0xb79cff],bits=new T.InstancedMesh(new T.PlaneGeometry(.13,.08),new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.6}),150),bit=new T.Object3D(),tint=new T.Color();for(let i=0;i<150;i++)bits.setColorAt(i,tint.setHex(paper[i%5]));bits.frustumCulled=false;bits.visible=false;scene.add(bits);
 let S={},seenQ=null,seenAns=null,fall=9,focus=0;
 const marks=pins(scene,(id,i)=>[XS[i],3.05,ZS[i]],{tall:7.5,size:.8}),hitAt=p=>{const id=marks.near(p,camera);if(id!==null)return id;const h=p.ray.intersectObjects(stands.map(s=>s.hit))[0]?.object.userData.i;const s=S.options?.[h];return s&&marks.can(s.key)?s.key:null};
 return {
  scene,camera,rig:view,shade:4,screen:id=>marks.screen(id,camera),start(){seenQ=seenAns=null},
  set(s){
   if(!s)return;S=s;const list=s.options||[];
   if(s.q!==seenQ){seenQ=s.q;seenAns=null;stands.forEach((d,i)=>{d.rise=0;d.shake=9})}
   stands.forEach((d,i)=>{const o=list[i];d.want=o?.id&&s.point?units[o.id]:null;d.tone=o?.state;d.on=!!o;d.words.mesh.visible=d.post.visible=!!o&&!s.point;if(o&&!s.point)d.words.show(say(o.label)+'/'+o.state,{text:say(o.label),tone:o.state});if(o?.state==='wrong'&&d.was!=='wrong')d.shake=0;d.was=o?.state;
    if(d.unit!==d.want){if(d.unit&&!stands.some(q=>q!==d&&q.want===d.unit))d.unit.g.visible=false;d.unit=d.want}if(d.unit){if(d.unit.g.parent!==d.slot)d.slot.add(d.unit.g);d.unit.g.visible=true}});
   marks.set(list.map(o=>({id:o.key,n:o.n,state:o.state})),s.locked);
   if(s.locked&&seenAns!==s.q){seenAns=s.q;if(s.lamps?.[s.i]==='right'||s.lamps?.[s.i]==='fixed'){fall=0;joy=1}}
   board.show(JSON.stringify([s.q,s.over,s.score,s.lamps,window.pomeLang?.()]),{left:s.of?pick('Question|Soalan')+' '+(s.i+1)+' / '+s.of:'',right:s.of?pick('Score|Skor')+' '+s.score+(s.streak>=3?'  ×'+s.mult:''):'',text:s.over?pick('Well done!|Syabas!'):s.q?say(s.q):pick('Quiz Arena|Arena Kuiz'),short:s.over||!s.q,lamps:s.lamps||[]})
  },
  tap(p){const id=hitAt(p);if(id)emit(id)},over(p){const id=hitAt(p);marks.hover(id);return id?'pointer':''},
  update(dt,t,k){
   const rest=calm(),e=rest?1:1-Math.exp(-dt*6);joy=Math.max(0,joy-dt*.45);
   stands.forEach((d,i)=>{d.rise+=((d.on?1:0)-d.rise)*e;d.shake+=dt;d.g.position.x=XS[i]+(d.shake<.45&&!rest?Math.sin(d.shake*46)*.06:0);const hot=S.options?.[i]&&marks.hot===S.options[i].key&&!S.locked,want=!d.on?.08:d.tone==='right'?2.6:d.tone==='wrong'?.06:hot?1.9:.8;d.glow+=(want-d.glow)*e;d.lit.emissiveIntensity=d.glow;const c=d.tone==='right'?0x7dff94:d.tone==='wrong'?0xff6a55:HUE[i];d.lit.color.setHex(c);d.lit.emissive.setHex(c);d.cone.material.color.setHex(c);d.cone.material.opacity=.03+.045*Math.min(2,d.glow);
    if(d.unit){d.unit.g.position.y=-.9*(1-d.rise);d.unit.g.scale.setScalar(1.22*(.6+.4*d.rise)*(d.tone==='wrong'?.86:hot?1.06:1));d.unit.g.rotation.y=rest?.25:.25+Math.sin(t*.45+i)*.35;if(k)d.unit.tick?.(t)}d.words.mesh.scale.setScalar(.6+.4*d.rise)});
   beams.forEach((b,i)=>{b.rotation.z=rest?0:Math.sin(t*.35+i*1.3)*.16;b.rotation.x=.22+(rest?0:Math.sin(t*.27+i)*.06)});strips[0].emissiveIntensity=1.1+(rest?0:.35*Math.sin(t*1.6))+joy*1.4;
   if(k){crowd.step(t);host.position.y=joy*Math.abs(Math.sin(t*6))*.12}
   fall+=dt;const f=fall<3.4&&!rest;bits.visible=f;if(f){for(let i=0;i<150;i++){const v=2.4+hash(i)*2.2,y=6.6+hash(i+2)*1.6-fall*v;bit.position.set((hash(i+5)-.5)*12+Math.sin(fall*2+i)*.35,Math.max(.03,y),-2+hash(i+9)*4.4);const lie=y<.03;bit.rotation.set(lie?-Math.PI/2:fall*(3+hash(i)*4)+i,lie?i:fall*2+i,lie?0:i);bit.scale.setScalar(Math.min(1,(3.4-fall)*1.6));bit.updateMatrix();bits.setMatrixAt(i,bit.matrix)}bits.instanceMatrix.needsUpdate=true}
   marks.step(dt,t,this.px)
  }
 }
}
