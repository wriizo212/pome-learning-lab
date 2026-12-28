import * as T from './three.module.min.js';
import {canvas,texture,concrete,normalFromImage,mergeStatic,blobShadow} from './life.mjs?v=lab102';
import {aged} from './surface.mjs?v=lab70';
import {pick} from './words.mjs?v=lab101';
/*
 Shared parts for the Mill Arcade game worlds: finishes, rounded boxes, labels, a camera that
 fits its subject, and one small model of every treatment unit. The builder's table and the
 manager's mill use the same models, so a unit learned in one game is known in the other.
 The models are teaching illustrations, not engineering drawings.
*/
export {T,pick,canvas,texture,mergeStatic};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Where a point is in the picture, 0 to 1 from the top left corner.
export const onScreen=(camera,at)=>{const q=at.clone().project(camera);return [q.x*.5+.5,.5-q.y*.5]};
export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=4211;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

/* ---------- finishes ---------- */
let set=null,making=null;
export function finishes(){if(!set){making??=paintFinishes();while(!making.next().done);}return set}
// The same in short pieces, with a pause after each.
export async function finishesInParts(pause){while(!set){making??=paintFinishes();if(making.next().done)break;await pause()}return set}
function*paintFinishes(){
 // Fine scratches, dust and dried drops: read as roughness and as a shallow relief.
 const worn=canvas(512,(g,s)=>{g.fillStyle='#9a9a9a';g.fillRect(0,0,s,s);
  for(let i=0;i<2600;i++){const a=rnd();g.fillStyle=a>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';g.beginPath();g.arc(rnd()*s,rnd()*s,1+rnd()*9,0,7);g.fill()}
  for(let i=0;i<240;i++){g.strokeStyle=rnd()>.5?'rgba(255,255,255,.16)':'rgba(20,20,20,.14)';g.lineWidth=.5+rnd();const x=rnd()*s,y=rnd()*s,a=rnd()*6.3,l=6+rnd()*40;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
 yield;const brushed=canvas(512,(g,s)=>{g.fillStyle='#8d8d8d';g.fillRect(0,0,s,s);for(let i=0;i<5200;i++){g.fillStyle=rnd()>.5?'rgba(255,255,255,.09)':'rgba(0,0,0,.09)';g.fillRect(rnd()*s,rnd()*s,20+rnd()*120,.7)}});yield;
 const linear=c=>{const t=texture(c,{srgb:false,aniso:8});return t},rough=linear(worn),streak=linear(brushed),relief=normalFromImage(worn,.55,512);yield;const grain=normalFromImage(brushed,.5,512);yield;
 const paint=(color,roughness=.52,metalness=.12)=>new T.MeshStandardMaterial({color,roughness:Math.min(1,roughness*1.65),metalness,roughnessMap:rough,normalMap:relief,normalScale:new T.Vector2(.5,.5)});
 const bare=(color,roughness=.34)=>new T.MeshStandardMaterial({color,roughness:Math.min(1,roughness*1.8),metalness:.92,roughnessMap:streak,normalMap:grain,normalScale:new T.Vector2(.3,.3)});
 const slab=texture(concrete(512,{base:'#b0aa9c'}),{repeat:[1,1],aniso:8});yield;
 const stone=aged(new T.MeshStandardMaterial({map:slab,normalMap:normalFromImage(slab.image,1.6,512),roughness:.9}),{dirt:.45,moss:.25,runs:.5,pools:.6});
 const glass=new T.MeshStandardMaterial({color:0xd8f0ea,roughness:.05,metalness:.1,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,envMapIntensity:2.2});
 const glow=color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.4,roughness:.4});
 const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity>=1});
 set={paint,bare,glow,flat,stone,glass,steel:bare(0xc3cac8),darkSteel:bare(0x5b6664,.45),brass:bare(0xd6a550,.3),teal:paint(0x2f8f86),green:paint(0x4f9a63),white:paint(0xe9eee8,.42),grey:paint(0x7d8a86),dark:paint(0x25332f,.6),yellow:paint(0xf0b429,.45),red:paint(0xc8402f,.42),blue:paint(0x2f78b7,.45),orange:paint(0xe07a33,.45),rubber:new T.MeshStandardMaterial({color:0x1b201f,roughness:.92}),wood:paint(0x9a6b3f,.8,0),soil:paint(0x5a3d24,.95,0),grass:paint(0x5f8a3c,.95,0),
  raw:liquid(0x5b3716),mid:liquid(0x8a7a3f),fresh:liquid(0x3f9aa0)}
}
function liquid(color){return new T.MeshStandardMaterial({color,roughness:.08,metalness:.05,transparent:true,opacity:.92,envMapIntensity:1.6})}

/* ---------- shapes ---------- */
export function rbox(w,h,d,r=.05,n=2){
 r=Math.min(r,w/2,h/2,d/2);const k=n*2+1,g=new T.BoxGeometry(1,1,1,k,k,k),p=g.attributes.position,q=g.attributes.normal,a=V(0,0,0),b=V(0,0,0),half=.5/k,bx=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);b.set(a.x-Math.sign(a.x)*half,a.y-Math.sign(a.y)*half,a.z-Math.sign(a.z)*half).normalize();p.setXYZ(i,bx[0]*Math.sign(a.x)+b.x*r,bx[1]*Math.sign(a.y)+b.y*r,bx[2]*Math.sign(a.z)+b.z*r);q.setXYZ(i,b.x,b.y,b.z)}
 // One picture is 1.2 units wide on every side, whatever the size of the box, so nothing is stretched.
 const uv=g.attributes.uv,ox=rnd(),oy=rnd();for(let i=0;i<p.count;i++){const X=Math.abs(q.getX(i)),Y=Math.abs(q.getY(i)),Z=Math.abs(q.getZ(i)),x=p.getX(i)/1.2,y=p.getY(i)/1.2,z=p.getZ(i)/1.2;Y>=X&&Y>=Z?uv.setXY(i,x+ox,z+oy):X>=Z?uv.setXY(i,z+ox,y+oy):uv.setXY(i,x+ox,y+oy)}
 g.computeBoundingSphere();return g
}
export function maker(group){
 const put=(geo,mat,x=0,y=0,z=0,shadow=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;group.add(m);return m};
 const box=(w,h,d,mat,x=0,y=0,z=0,r=.03)=>put(rbox(w,h,d,r),mat,x,y+h/2,z);
 const cyl=(a,b,h,mat,x=0,y=0,z=0,n=40)=>put(new T.CylinderGeometry(a,b,h,n),mat,x,y+h/2,z);
 const tube=(pts,r,mat,bend=.12)=>{const c=new T.CurvePath();const P=pts.map(p=>V(...p));let from=P[0];
  for(let i=1;i<P.length;i++){const last=i===P.length-1,to=P[i];if(last){c.add(new T.LineCurve3(from,to));break}const inn=to.clone().sub(P[i-1]),out=P[i+1].clone().sub(to),b=Math.min(bend,inn.length()/2,out.length()/2),s=to.clone().addScaledVector(inn.normalize(),-b),e=to.clone().addScaledVector(out.normalize(),b);c.add(new T.LineCurve3(from,s));c.add(new T.QuadraticBezierCurve3(s,to,e));from=e}
  const m=put(new T.TubeGeometry(c,Math.max(12,P.length*16),r,14),mat);m.userData.curve=c;return m};
 const flange=(x,y,z,r,axis='x',mat=finishes().darkSteel)=>{const m=put(new T.CylinderGeometry(r,r,.05,24),mat,x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m};
 const lathe=(pts,mat,x=0,y=0,z=0,n=64)=>put(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),mat,x,y,z);
 return {group,put,box,cyl,tube,flange,lathe}
}
// Bubbles, drops and dust: one instanced shape with a rule for each grain.
export function grains(parent,count,geo,mat,place){
 const m=new T.InstancedMesh(geo,mat,count),o=new T.Object3D(),data=Array.from({length:count},(_,i)=>({i,p:rnd(),a:rnd(),b:rnd(),c:rnd()}));m.frustumCulled=false;parent.add(m);
 const step=t=>{for(const d of data){o.position.set(0,0,0);o.scale.setScalar(1);o.rotation.set(0,0,0);place(o,d,t);o.updateMatrix();m.setMatrixAt(d.i,o.matrix)}m.instanceMatrix.needsUpdate=true};step(0);return {mesh:m,step}
}

/* ---------- words in the picture ---------- */
const signs=new Set();let listening=false;
function listen(){if(listening)return;listening=true;addEventListener('pome-lang',()=>signs.forEach(f=>f()))}
// A label that always faces the learner. Drawn at twice its size, so it stays sharp up close.
export function label(text,{size=.34,bg='#10271f',fg='#f2f8ea',line='#d7f88e',depth=true,wrap=99}={}){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:depth}));s.renderOrder=8;let now=text,px=size,wide=1,tall=1;
 const draw=()=>{const words=typeof now==='function'?now():pick(now),f='700 54px "Segoe UI",system-ui,sans-serif';g.font=f;
  // Long names go on two lines, split at the space nearest the middle.
  let rows=[words];if(words.length>wrap){const mid=words.length/2,at=[...words.matchAll(/ /g)].map(m=>m.index).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0];if(at)rows=[words.slice(0,at),words.slice(at+1)]}
  const w=Math.ceil(Math.max(...rows.map(r=>g.measureText(r).width)))+64,h=34+rows.length*62;c.width=w;c.height=h;g.font=f;if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(3,3,w-6,h-6,24);g.fill();g.lineWidth=4;g.strokeStyle=line;g.stroke()}g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';rows.forEach((r,i)=>g.fillText(r,w/2,17+31+i*62+3));t.dispose();t.needsUpdate=true;wide=w/96;tall=h/96;s.scale.set(px*wide,px*tall,1)};
 draw();signs.add(draw);listen();s.userData.say=v=>{if(v!==now){now=v;draw()}};s.userData.size=v=>{if(Math.abs(v-px)>.002){px=v;s.scale.set(px*wide,px*tall,1)}};return s
}
// A round marker with one of the site's own line icons and a ring that can show time.
export function marker(icon,{color='#d7f88e'}={}){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true}),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));s.renderOrder=9;let art=null,left=1,tone=color,held=false;
 const draw=()=>{g.clearRect(0,0,256,256);g.shadowColor='#000a';g.shadowBlur=14;g.fillStyle=held?'#24523f':'#10271f';g.beginPath();g.arc(128,128,104,0,7);g.fill();g.shadowColor='transparent';g.lineWidth=14;g.strokeStyle='#ffffff2e';g.beginPath();g.arc(128,128,100,0,7);g.stroke();g.strokeStyle=tone;g.lineCap='round';g.beginPath();g.arc(128,128,100,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(left,.001,.9999));g.stroke();if(art)g.drawImage(art,64,64,128,128);t.needsUpdate=true};
 const set=name=>{const svg=window.PomeIcons?.svg(name);if(!svg)return;const color=svg.match(/--c0:([^"]+)/)?.[1]||'#fff',img=new Image();img.onload=()=>{art=img;draw()};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" fill="none" stroke="'+(color==='currentColor'?'#fff':color)+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" '))};
 set(icon);draw();
 return {sprite:s,icon:set,show(k,c2,h){const n=Math.round(k*60)/60;if(n===left&&c2===tone&&h===held)return;left=n;tone=c2||tone;held=!!h;draw()}}
}

/* ---------- camera ---------- */
// Keeps a box of the given size in view for any shape of window; small drags look around it.
export function rig(camera,{target=[0,0,0],yaw=0,pitch=.8,wide=10,tall=6,swing=.5,tilt=[.35,1.25],near=.62,far=1.35}){
 const at=V(...target),to=at.clone(),dir=V(0,0,0);let y=yaw,p=pitch,ty=yaw,tp=pitch,z=1,tz=1,base=yaw;
 const api={at:to,look(dx,dy){ty=clamp(ty-dx,base-swing,base+swing);tp=clamp(tp+dy,...tilt)},zoom(d){tz=clamp(tz-d,near,far)},reset(){ty=base;tp=pitch;tz=1},focus(x,yy,zz,k=1){to.set(x,yy,zz);tz=k},
  frame(dt,aspect){const k=calm()?1:1-Math.exp(-dt*5);y+=(ty-y)*k;p+=(tp-p)*k;z+=(tz-z)*k;at.lerp(to,k);const v=Math.tan(camera.fov*Math.PI/360),d=Math.max(wide/2/(v*aspect),tall/2/v)*z;dir.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));camera.aspect=aspect;camera.updateProjectionMatrix();camera.position.copy(at).addScaledVector(dir,d);camera.lookAt(at);camera.updateMatrixWorld()}};
 return api
}
export function lights(scene,tier,{sun=[-6,11,7],power=3,span=8,color=0xffe6c0,sky=0xdfeeff,ground=0x6d6a55,fill=1.1}={}){
 const h=new T.HemisphereLight(sky,ground,fill),d=new T.DirectionalLight(color,power);d.position.set(...sun);d.castShadow=tier.shadows;d.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);Object.assign(d.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:40});d.shadow.normalBias=.025;d.shadow.radius=4;scene.add(h,d,d.target);return {sun:d,sky:h}
}
export function shade(parent,r,x=0,z=0,o=.4){const m=blobShadow(r,o);m.position.set(x,.012,z);parent.add(m);return m}

/* ---------- one model for each treatment unit, about 1.6 across, standing on y=0 ---------- */
const bubble=()=>new T.SphereGeometry(1,10,8);
const still=(root,moving=[])=>{mergeStatic(root,new Set(moving));return root};
export const UNITS={
 screen(){const F=finishes(),g=new T.Group(),{box,cyl,put,tube}=maker(g);
  box(1.5,.12,1.2,F.stone,0,0,0);for(const z of [-.52,.52])box(1.5,.55,.1,F.stone,0,.12,z);box(.1,.55,1.14,F.stone,.7,.12,0);
  const water=put(new T.BoxGeometry(1.36,.02,.92),F.raw,0,.5,0,false);
  for(let i=0;i<11;i++){const b=cyl(.017,.017,.82,F.steel,-.28,.16,-.42+i*.084,10);b.rotation.z=.5}
  box(.07,.07,1.14,F.yellow,-.5,.88,0);const rake=new T.Group();g.add(rake);const r=maker(rake);r.box(.05,.06,.9,F.darkSteel,0,0,0);for(let i=0;i<10;i++)r.cyl(.01,.01,.12,F.darkSteel,0,-.1,-.38+i*.084,6);
  const drum=put(new T.CylinderGeometry(.17,.17,.9,32).rotateX(Math.PI/2),F.steel,.36,.58,0);box(.24,.3,.24,F.blue,.36,.66,.62);box(.34,.22,1,F.yellow,.62,.62,0);
  return Object.assign(still(g,[water,drum]),{userData:{tick(t){const k=.5+.5*Math.sin(t*.8);rake.position.set(-.09-.38*k,.24+.68*k,0);rake.rotation.z=.5;drum.rotation.z=t*.9}}})},
 cool(){const F=finishes(),g=new T.Group(),{box,cyl,put,lathe}=maker(g);
  box(1.3,.26,1.2,F.stone);const water=put(new T.BoxGeometry(1.14,.02,1.04),F.mid,0,.27,0,false);
  for(const x of [-.5,.5])for(const z of [-.45,.45])box(.09,.95,.09,F.white,x,.2,z);for(let i=0;i<7;i++){for(const z of [-.47,.47]){const b=box(.98,.035,.13,F.white,0,.42+i*.09,z,.01);b.rotation.x=z>0?.6:-.6}for(const x of [-.52,.52]){const b=box(.13,.035,.88,F.white,x,.42+i*.09,0,.01);b.rotation.z=x>0?-.6:.6}}
  box(1.2,.16,1.1,F.white,0,1.05,0);const ring=lathe([[.42,0],[.36,.12],[.38,.26],[.42,.28],[.44,.26],[.42,.1],[.47,0]],F.teal,0,1.2,0);
  const fan=new T.Group();fan.position.set(0,1.38,0);g.add(fan);const f=maker(fan);f.cyl(.07,.07,.08,F.darkSteel,0,-.04,0);for(let i=0;i<6;i++){const b=f.box(.3,.02,.11,F.steel,0,0,0,.008);b.position.set(Math.cos(i*1.047)*.2,0,Math.sin(i*1.047)*.2);b.rotation.set(.35,-i*1.047,0)}
  const steam=grains(g,18,bubble(),F.flat(0xffffff,.13),(o,d,t)=>{const k=(d.p+t*.22)%1;o.position.set((d.a-.5)*.5,1.5+k*1.1,(d.b-.5)*.5);o.scale.setScalar(.08+k*.26*(1-k*.4))});
  return Object.assign(still(g,[water,ring,steam.mesh]),{userData:{tick(t){fan.rotation.y=t*5;steam.step(t)}}})},
 digester(){const F=finishes(),g=new T.Group(),{cyl,put,tube,lathe,flange,box}=maker(g);
  cyl(.8,.84,.12,F.stone,0,0,0,64);const wall=put(new T.CylinderGeometry(.68,.68,1.05,64,1,true,Math.PI*.38,Math.PI*1.24),F.green,0,.645,0);wall.material=F.green.clone();wall.material.side=T.DoubleSide;
  const liquidM=put(new T.CylinderGeometry(.64,.64,.92,48),F.mid,0,.6,0,false),bed=put(new T.CylinderGeometry(.645,.645,.36,48),F.soil,0,.31,0,false);const front=put(new T.CylinderGeometry(.68,.68,1.05,48,1,true,-Math.PI*.38,Math.PI*.76),F.glass,0,.645,0,false);
  for(const y of [.13,.65,1.16])put(new T.TorusGeometry(.69,.022,10,72).rotateX(Math.PI/2),F.darkSteel,0,y,0);
  lathe([[0,.36],[.12,.355],[.36,.29],[.56,.16],[.69,0]],F.green,0,1.16,0);cyl(.09,.09,.12,F.darkSteel,0,1.5,0);
  for(const s of [-1,1])tube([[.72*Math.cos(2.55)+s*.05,.05,.72*Math.sin(-2.55)],[.72*Math.cos(2.55)+s*.05,1.35,.72*Math.sin(-2.55)]],.014,F.yellow);
  for(let i=0;i<20;i++){const a=i/20*6.283;cyl(.011,.011,.2,F.yellow,.66*Math.cos(a),1.16,.66*Math.sin(a),6)}put(new T.TorusGeometry(.66,.013,8,72).rotateX(Math.PI/2),F.yellow,0,1.36,0);
  tube([[0,1.6,0],[0,1.74,0],[.55,1.74,0],[.55,1.74,-.62]],.045,F.brass);const gas=grains(g,46,bubble(),F.flat(0xffe9a8,.75),(o,d,t)=>{const k=(d.p+t*(.16+d.a*.14))%1,r=.5*Math.sqrt(d.b),a=d.c*6.28;o.position.set(r*Math.cos(a)+.02*Math.sin(t*3+d.i),.4+k*.62,Math.abs(r*Math.sin(a))+.1);o.scale.setScalar(.012+.02*d.a)});
  return Object.assign(still(g,[wall,liquidM,bed,front,gas.mesh]),{userData:{tick:t=>gas.step(t),liquid:liquidM}})},
 aeration(){const F=finishes(),g=new T.Group(),{box,put,cyl,tube}=maker(g);
  box(1.6,.1,1.2,F.stone);box(1.6,.5,.09,F.stone,0,.1,-.55);for(const x of [-.755,.755])box(.09,.5,1.1,F.stone,x,.1,0);const front=put(new T.BoxGeometry(1.44,.46,.03),F.glass,0,.34,.55,false),water=put(new T.BoxGeometry(1.42,.4,1.02),F.fresh.clone(),0,.32,0,false);water.material.opacity=.62;
  for(const z of [-.3,0,.3])tube([[-.66,.14,z],[.66,.14,z]],.022,F.teal);tube([[-.66,.14,-.3],[-.66,.14,.3]],.028,F.teal);tube([[-.66,.14,0],[-.66,.78,0],[-.98,.78,0],[-.98,.4,0]],.034,F.teal);
  box(.34,.3,.34,F.blue,-.98,.1,0);cyl(.09,.09,.3,F.darkSteel,-.98,.1,.26);for(let i=0;i<6;i++)cyl(.012,.012,.3,F.yellow,-.72+i*.288,.6,-.55,6);tube([[-.72,.9,-.55],[.72,.9,-.55]],.013,F.yellow);
  const air=grains(g,90,bubble(),F.flat(0xeafcff,.8),(o,d,t)=>{const k=(d.p+t*(.45+d.a*.3))%1;o.position.set(-.6+Math.floor(d.b*9)*.15+.025*Math.sin(t*5+d.i),.16+k*.36,[-.3,0,.3][d.i%3]+(d.c-.5)*.08);o.scale.setScalar(.008+.016*d.c)});
  return Object.assign(still(g,[front,water,air.mesh]),{userData:{tick:t=>air.step(t)}})},
 scrubber(){const F=finishes(),g=new T.Group(),{box,put,cyl,tube,lathe}=maker(g);
  box(1.1,.1,.9,F.stone);const shell=put(new T.CylinderGeometry(.27,.27,1.15,48,1,true,.62,5.05),F.yellow.clone(),-.1,.72,0);shell.material.side=T.DoubleSide;put(new T.CylinderGeometry(.27,.27,1.15,24,1,true,-.62,1.24),F.glass,-.1,.72,0,false);lathe([[0,.2],[.14,.17],[.27,0]],F.yellow,-.1,1.295,0);for(const y of [.15,.72,1.28])put(new T.TorusGeometry(.275,.02,10,48).rotateX(Math.PI/2),F.darkSteel,-.1,y,0);
  const pack=grains(g,120,new T.TorusGeometry(.032,.011,6,12),F.white,(o,d)=>{const a=d.a*6.28,r=.22*Math.sqrt(d.b);o.position.set(-.1+r*Math.cos(a),.42+d.p*.62,r*Math.sin(a));o.rotation.set(d.a*6,d.b*6,d.c*6)});
  box(.3,.36,.34,F.blue,.36,.1,.1);tube([[.36,.4,.1],[.36,1.18,.1],[.1,1.18,.05]],.03,F.blue);tube([[-.1,1.46,0],[-.1,1.58,0],[.36,1.58,-.2],[.36,.5,-.3]],.04,F.brass);
  const rain=grains(g,34,bubble(),F.flat(0x9fdcf5,.85),(o,d,t)=>{const k=(d.p+t*.7)%1,a=d.a*6.28;o.position.set(-.1+.2*d.b*Math.cos(a),1.2-k*.95,.2*d.b*Math.sin(a));o.scale.set(.009,.022,.009)});
  return Object.assign(still(g,[pack.mesh,rain.mesh]),{userData:{tick:t=>rain.step(t)}})},
 engine(){const F=finishes(),g=new T.Group(),{box,put,cyl,tube,lathe}=maker(g);
  box(1.6,.1,1.05,F.stone);box(1.45,.12,.62,F.dark,0,.1,0);box(.72,.44,.46,F.green,-.28,.22,0,.05);for(let i=0;i<4;i++){box(.13,.16,.36,F.steel,-.55+i*.18,.66,0,.02);cyl(.03,.03,.1,F.brass,-.55+i*.18,.82,0,16)}
  tube([[-.6,.72,.24],[.02,.72,.24],[.02,1.35,.24]],.045,F.darkSteel);cyl(.075,.075,.34,F.steel,.02,1.2,.24);cyl(.27,.27,.44,F.blue,.52,.24,0);const gen=put(new T.CylinderGeometry(.25,.25,.5,40).rotateZ(Math.PI/2),F.blue,.44,.46,0);
  const wheel=new T.Group();wheel.position.set(-.72,.44,0);g.add(wheel);const w=maker(wheel);w.put(new T.TorusGeometry(.24,.045,14,48).rotateY(Math.PI/2),F.red);for(let i=0;i<5;i++){const s=w.box(.03,.24,.05,F.red,0,0,0,.01);s.position.set(0,Math.cos(i*1.257)*.12,Math.sin(i*1.257)*.12);s.rotation.x=i*1.257}
  const lamp=put(new T.SphereGeometry(.05,20,14),F.glow(0xffe07a).clone(),.52,.86,.02,false);box(.3,.34,.08,F.white,.52,.34,.3);
  return Object.assign(still(g,[gen,lamp]),{userData:{tick(t,run=1){wheel.rotation.x=t*7*run;lamp.material.emissiveIntensity=.3+run*(1.3+.25*Math.sin(t*9))}}})},
 press(){const F=finishes(),g=new T.Group(),{box,put,cyl}=maker(g);
  box(1.5,.1,.9,F.stone);for(const x of [-.5,.42])for(const z of [-.18,.18])box(.05,.4+(x+.5)*.18,.05,F.darkSteel,x,.1,z,.01);const body=new T.Group();body.position.set(-.02,.68,0);body.rotation.z=.2;g.add(body);const b=maker(body);
  b.put(new T.CylinderGeometry(.19,.19,.95,40,1,true).rotateZ(Math.PI/2),F.glass,0,0,0,false);for(let i=0;i<8;i++)b.put(new T.TorusGeometry(.19,.012,8,40).rotateY(Math.PI/2),F.steel,-.46+i*.131,0,0);b.box(.3,.36,.36,F.blue,-.66,-.18,0,.05);b.cyl(.14,.09,.2,F.steel,.3,.16,0);
  const screw=new T.Group();body.add(screw);const s=maker(screw);s.put(new T.CylinderGeometry(.05,.05,1,20).rotateZ(Math.PI/2),F.darkSteel);const pts=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*12;pts.push(V(-.46+i/120*.92,Math.cos(a)*.115,Math.sin(a)*.115))}s.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts),240,.034,8),F.steel);
  const cake=put(new T.ConeGeometry(.27,.24,28),F.soil,.64,.22,0),bits=grains(g,14,new T.DodecahedronGeometry(1),F.soil,(o,d,t)=>{const k=(d.p+t*.6)%1;o.position.set(.55+(d.a-.5)*.12,.76-k*.55,(d.b-.5)*.2);o.scale.setScalar(.03);o.rotation.set(k*5,d.a*6,0)});
  return Object.assign(still(g,[cake,bits.mesh]),{userData:{tick(t){screw.rotation.x=t*2.2;bits.step(t)}}})},
 compost(){const F=finishes(),g=new T.Group(),{box,put,cyl}=maker(g);
  box(1.6,.08,1.15,F.stone);for(const x of [-.74,0,.74])for(let i=0;i<4;i++)box(.05,.11,.95,F.wood,x,.08+i*.125,0,.01);for(let i=0;i<4;i++)box(1.5,.11,.05,F.wood,0,.08+i*.125,-.48,.01);
  for(const [x,h] of [[-.37,.44],[.37,.34]]){const m=put(new T.SphereGeometry(.42,28,16,0,6.283,0,1.571),F.soil,x,.07,.02);m.scale.set(.82,h/.42,1.05);const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=1+(rnd()-.5)*.09;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}m.geometry.computeVertexNormals()}
  const leafs=grains(g,46,new T.ConeGeometry(.5,1,5),F.paint(0x7cc24a,.8,0),(o,d)=>{const x=.37+(d.a-.5)*.5,z=(d.b-.5)*.6;o.position.set(x,.36-((x-.37)**2+z*z)*.7,z);o.rotation.set((d.a-.5)*.8,d.b*6,(d.c-.5)*.8);o.scale.set(.035,.13+.06*d.c,.02)});
  const steam=grains(g,10,bubble(),F.flat(0xffffff,.12),(o,d,t)=>{const k=(d.p+t*.18)%1;o.position.set(-.37+(d.a-.5)*.4,.5+k*.8,(d.b-.5)*.4);o.scale.setScalar(.05+k*.16)});
  return Object.assign(still(g,[leafs.mesh,steam.mesh]),{userData:{tick:t=>steam.step(t)}})},
 river(){const F=finishes(),g=new T.Group(),{box,put,cyl}=maker(g);
  box(1.5,.1,1.1,F.stone);box(.3,.8,1.1,F.stone,-.5,.1,0);const pipe=put(new T.CylinderGeometry(.24,.24,.7,36,1,true).rotateZ(Math.PI/2),F.darkSteel.clone(),-.18,.56,0);pipe.material.side=T.DoubleSide;const pool=put(new T.CylinderGeometry(.62,.62,.03,40),F.raw,.3,.115,0,false);pool.scale.set(.85,1,.8);
  const drops=grains(g,70,bubble(),F.raw,(o,d,t)=>{const k=(d.p+t*1.1)%1;o.position.set(.16+k*.3,.52-k*k*.42+(d.a-.5)*.1,(d.b-.5)*.3);o.scale.setScalar(.03+.02*d.c)});return Object.assign(still(g,[pipe,pool,drops.mesh]),{userData:{tick:t=>drops.step(t)}})},
 pond(){const F=finishes(),g=new T.Group(),{put}=maker(g);
  const bank=put(new T.TorusGeometry(.62,.16,16,56).rotateX(Math.PI/2),F.soil,0,.05,0);bank.scale.set(1.15,1,.85);const top=put(new T.CylinderGeometry(.62,.62,.04,48),F.raw,0,.1,0,false);top.scale.set(1.15,1,.85);
  const wisps=grains(g,16,bubble(),F.flat(0xd9e08c,.16),(o,d,t)=>{const k=(d.p+t*.16)%1;o.position.set((d.a-.5)*1.1+.06*Math.sin(t+d.i),.15+k*1.15,(d.b-.5)*.7);o.scale.setScalar(.05+k*.17)}),pops=grains(g,20,bubble(),F.mid,(o,d,t)=>{const k=(d.p+t*.5)%1;o.position.set((d.a-.5)*1.1,.12,(d.b-.5)*.72);o.scale.setScalar(k<.8?.05*k:.0001)});
  return Object.assign(g,{userData:{tick(t){wisps.step(t);pops.step(t)}}})}
};
