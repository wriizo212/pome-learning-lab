import * as T from './three.module.min.js';
import {soft,palette,chassis,sheet,fit,ease} from './bench-kit.mjs?v=lab55';
import {pick} from './words.mjs?v=lab101';

// Station 13. Two reading gauges either side of a small practice basin. The gauge
// height shows the COD reading, so its scale is printed beside the tube.
export const base=.598,tubes=[-.352,.066],tall=.25,top=1400,cardSize=[.158,.112];
const foot=.062;
export const level=v=>foot+tall*Math.min(1,v/top);
export const trays=[[-.27,.097,.15],[-.03,.097,.15]],slots=[[tubes[0],.383,.012],[tubes[1],.383,.012]];
export const beads=22;
// One closed description of the pipe run, so beads and pipe cannot drift apart.
const route=[[tubes[0],.085],[-.262,.085],[-.262,.155],[-.143,.115],[-.024,.155],[-.024,.085],[tubes[1],.085]].map(([x,y])=>new T.Vector3(x,y,-.03));
export function along(f,out){
 let total=0;const parts=[];for(let i=1;i<route.length;i++){const d=route[i].distanceTo(route[i-1]);parts.push(d);total+=d}
 let left=(f-Math.floor(f))*total;for(let i=0;i<parts.length;i++){if(left<=parts[i])return out.lerpVectors(route[i],route[i+1],left/parts[i]);left-=parts[i]}
 return out.copy(route.at(-1))
}
export function flowModel(desk,mats,finish,texture,panel,print){
 const root=new T.Group();root.name='Treatment comparison board';root.visible=false;desk.add(root);root.position.y=base;
 const b=finish(root,mats);chassis(b,-.143,.56,.034,.17);
 for(const x of tubes){
  b.cyl(palette.trim,x,.056,-.03,.096,.012);b.cyl(palette.steel,x,.0605,-.03,.088,.004,1);b.cyl(palette.trim,x,foot+tall+.008,-.03,.086,.014);b.cyl(palette.steel,x,foot+tall+.0165,-.03,.07,.004,1);
  for(const s of [-1,1])b.cyl(palette.steel,x+s*.0415,foot+tall/2,-.05,.006,tall+.01,1);
  soft(b,palette.trim,x,.385,-.012,cardSize[0]+.02,cardSize[1]+.02,.01,0,.004);soft(b,palette.steel,x,.326,-.002,.12,.007,.018,1,.002);b.cyl(palette.steel,x,.34,-.03,.008,.04,1)
 }
 // The trays that hold the cards before they are matched.
 for(const [x,y,z] of trays){soft(b,palette.trim,x,.028,z-.012,.17,.02,.05,0,.005);soft(b,palette.steel,x,.0385,z,.15,.004,.012,1,.0015)}
 b.bake();
 const plant=new T.Group();root.add(plant);const p=finish(plant,mats);
 soft(p,palette.trim,-.143,.062,-.03,.2,.014,.13,0,.004);soft(p,palette.steel,-.143,.176,-.03,.196,.005,.126,1,.002);
 for(const sx of [-1,1])for(const sz of [-1,1])p.cyl(palette.steel,-.143+sx*.093,.12,-.03+sz*.058,.007,.112,1);
 p.box(0x9be0dc,-.143,.12,-.03,.182,.104,.112,3);
 for(let i=0;i<2;i++){
  const s=i?1:-1,x=i?-.024:-.262;
  p.cyl(0x9be0dc,(tubes[i]+x)/2,.085,-.03,.019,Math.abs(tubes[i]-x),3,0,Math.PI/2);p.cyl(0x9be0dc,x,.12,-.03,.019,.084,3);
  p.cyl(palette.steel,x,.085,-.03,.025,.02,1);p.cyl(palette.steel,x,.158,-.03,.025,.012,1);p.cyl(palette.teal,x-s*.012,.16,-.03,.018,.032,0,0,Math.PI/2);p.cyl(palette.amber,tubes[i]-s*.053,.085,-.03,.028,.008)
 }
 for(let i=0;i<5;i++)p.cyl(palette.steel,-.205+i*.031,.075,-.03,.014,.005,1);p.bake();
 const liquid=colour=>new T.MeshStandardMaterial({color:colour,roughness:.25,transparent:true,opacity:.82,depthWrite:false});
 const water=new T.Mesh(new T.BoxGeometry(.176,.074,.106),liquid(0x9c7a3e));water.position.set(-.143,.107,-.03);water.renderOrder=2;plant.add(water);
 const rotor=new T.Group();plant.add(rotor);rotor.position.set(-.143,.115,-.03);const r=finish(rotor,mats);r.cyl(palette.steel,0,.045,0,.008,.12,1);r.cyl(palette.trim,0,.09,0,.04,.034);
 for(let i=0;i<3;i++)soft(r,palette.lime,.024*Math.sin(i*2.094),-.004,.024*Math.cos(i*2.094),.013,.016,.048,0,.003,0,i*2.094,.35);r.bake();
 // Water beads follow the pipe; bubbles rise in the basin. Two instanced draws.
 const dots=new T.InstancedMesh(new T.SphereGeometry(.0052,12,9),new T.MeshStandardMaterial({color:0xffffff,roughness:.2,emissive:0x1d5f66,emissiveIntensity:.35}),beads);
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(.0034,8,6),new T.MeshBasicMaterial({color:0xe8fffb,transparent:true,opacity:.7,depthWrite:false}),30);
 dots.frustumCulled=bubbles.frustumCulled=false;bubbles.renderOrder=4;plant.add(dots,bubbles);
 const raw=new T.Color(0x8a5a24),clean=new T.Color(0x63cfd6),tint=new T.Color(),m=new T.Matrix4(),v=new T.Vector3();
 const fills=tubes.map((x,i)=>{const f=new T.Mesh(new T.CylinderGeometry(.034,.034,1,40),liquid(i?0x4fb8bd:0x9b6426));f.position.set(x,foot,-.03);f.renderOrder=2;f.visible=false;root.add(f);
  const cap=new T.Mesh(new T.TorusGeometry(.0335,.0016,8,40),new T.MeshBasicMaterial({color:i?0xc9fff6:0xffdf9b,toneMapped:false}));cap.rotation.x=Math.PI/2;cap.position.set(x,foot,-.03);cap.visible=false;root.add(cap);return {f,cap,shown:0,goal:0}});
 const g=finish(root,mats);for(const x of tubes)g.cyl(0xb9f3ee,x,foot+tall/2,-.03,.078,tall,3);g.bake();
 for(const x of tubes){const s=sheet(texture,120,600);s.paint((c,w,h)=>{c.fillStyle='#0f2b33';c.fillRect(0,0,w,h);for(let n=0;n<=top;n+=100){const y=h-8-n/top*(h-24),big=n%200===0;c.fillStyle=big?'#e6fff4':'#7fb3ae';c.fillRect(w-(big?26:15),y-1.5,big?26:15,3);if(big){c.textAlign='right';fit(c,n,w-32,y+10,30,84,'#e6fff4',700,'monospace')}}});panel(root,x-.053,foot+tall/2,-.014,.042,tall*1.027,s.map,0)}
 const cards=[0,1].map(()=>{const s=sheet(texture,632,448),q=panel(root,0,0,0,...cardSize,s.map,0);return {s,q,from:0,to:-1,t:1}});
 const sign=sheet(texture,448,160),board=panel(root,-.143,.268,-.02,.17,.0607,sign.map,0);
 const back=finish(root,mats);soft(back,palette.trim,-.143,.268,-.027,.184,.074,.01,0,.004);for(const s of [-1,1])back.cyl(palette.steel,-.143+s*.075,.206,-.03,.006,.06,1);back.bake();
 let task=null;
 function drawCard(i){
  const {end,value}=task.cards[i];
  cards[i].s.paint((c,w,h)=>{
   const inlet=end==='in',col=end==='out'?'#a9e9ee':inlet?'#ffd392':i?'#ffd998':'#c9f0c0';c.fillStyle='#fffbed';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,w,112);
   fit(c,task.same?inlet?pick('Pipe into basin |Paip masuk ke tangki ')+task.basin:pick('Pipe out of basin |Paip keluar dari tangki ')+task.basin:pick('Sample |Sampel ')+end,26,74,54,w-52,'#0f3a3e',800);
   fit(c,'COD',28,180,44,140,'#3d6668',700);fit(c,value==null?pick('no reading|tiada bacaan'):value,28,322,value==null?92:150,w-56,value==null?'#b3390f':'#0b252b',800,'monospace');
   fit(c,task.same?'mg O₂/L':pick('mg O₂/L · slip from station 10|mg O₂/L · slip dari stesen 10'),28,398,44,w-56,'#1c3b40',600)
  })
 }
 function drawSign(){sign.paint((c,w,h)=>{c.fillStyle='#0f2b33';c.fillRect(0,0,w,h);c.textAlign='center';fit(c,task.same?pick('BASIN |TANGKI ')+task.basin:'?',w/2,task.same?76:112,task.same?58:104,w-30,'#d9f7a0',800);if(task.same)fit(c,pick('practice process|proses latihan'),w/2,126,36,w-30,'#a7efe2',600)})}
 function reset(t){
  task=t;root.visible=true;plant.visible=t.same;drawCard(0);drawCard(1);drawSign();
  cards.forEach((c,i)=>{c.from=i;c.to=-1;c.t=1});fills.forEach(f=>{f.shown=f.goal=0;f.f.visible=f.cap.visible=false});place(0)
 }
 // Send the cards to the gauges: card index of the inlet.
 function match(inlet){cards.forEach((c,i)=>{c.to=i===inlet?0:1;c.t=0});[task.in,task.out].forEach((n,i)=>{fills[i].goal=n??0})}
 function place(dt){
  for(const c of cards){
   if(c.t<1)c.t=Math.min(1,c.t+dt/.9);
   const a=trays[c.from],z=c.to<0?a:slots[c.to],k=c.to<0?0:ease(c.t),up=Math.sin(Math.PI*k)*.03;
   c.q.position.set(a[0]+(z[0]-a[0])*k,a[1]+(z[1]-a[1])*k+up,a[2]+(z[2]-a[2])*k+up*2);c.q.rotation.set(-.16*(1-k),0,0);c.q.updateMatrix()
  }
 }
 let run=0;
 function update(dt,flowing,still){
  place(dt);
  fills.forEach((f,i)=>{
   f.shown+=(f.goal-f.shown)*(still?1:1-Math.exp(-dt*3.4));if(Math.abs(f.goal-f.shown)<.5)f.shown=f.goal;
   const h=level(f.shown)-foot,on=f.shown>1;f.f.visible=on;f.cap.visible=on;if(!on)return;
   f.f.scale.y=h;f.f.position.y=foot+h/2;f.cap.position.y=foot+h;f.f.updateMatrix();f.cap.updateMatrix()
  });
  if(!plant.visible)return;
  dots.visible=bubbles.visible=flowing;if(!still&&flowing){run+=dt;rotor.rotation.y+=dt*5}
  if(!flowing)return;
  for(let i=0;i<beads;i++){const f=(i/beads+run*.13)%1;along(f,v);dots.setMatrixAt(i,m.makeTranslation(v.x,v.y,v.z));dots.setColorAt(i,tint.copy(raw).lerp(clean,ease((f-.38)/.24)*(task.result.ok&&task.percent>0?1:.25)))}
  dots.instanceMatrix.needsUpdate=dots.instanceColor.needsUpdate=true;
  for(let i=0;i<30;i++){const f=(i*.618+run*(.32+.02*(i%7)))%1,x=-.143+.075*Math.sin(i*2.4),z=-.03+.042*Math.cos(i*1.7);bubbles.setMatrixAt(i,m.makeTranslation(x+.004*Math.sin(run*4+i),.074+.068*f,z))}
  bubbles.instanceMatrix.needsUpdate=true
 }
 return {root,reset,match,update,repaint(){if(task){drawCard(0);drawCard(1);drawSign()}}}
}
