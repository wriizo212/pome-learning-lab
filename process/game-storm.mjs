import {T,V,finishes,maker,rbox,rig,label,marker,onScreen,clamp,calm,grains} from './game-kit.mjs?v=lab102';
import {sky,rippleNormal,texture,canvas} from './life.mjs?v=lab102';
import {river} from './river.mjs?v=lab102';
import {aged} from './surface.mjs?v=lab70';
import {shoreline,groves} from './game-land.mjs?v=lab102';
import {addWaves} from './molecules.mjs?v=lab102';
/*
 Storm night at the holding pond. The water really climbs the bank with the game's pond level and
 spills over the low side into the river at 100 %. Each alert happens at its own place: a slick, a
 blocked screen, foam, sliding sludge, gasping fish or a villager with a lamp.
*/
const PLACE={oil:[-1.9,1.7,-1.4],grease:[-5.15,2.35,-1.2],full:[1.55,1.95,1.35],foam:[5.1,1.55,1.3],sludge:[-5.2,1.6,2.1],fish:[-1.3,1.05,4.75],villager:[3.9,2.5,3.05]};
const LOW=.18,TOP=1.12;
export async function world({renderer,tier,env,emit,pause,nature:flora=null}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1.4,.5,160),F=finishes(),{put,box,cyl,tube}=maker(scene);
 const night=new T.Color(0x1c2c36);scene.background=night;scene.fog=new T.FogExp2(0x1c2c36,.019);scene.environment=env;scene.environmentIntensity=.22;
 const air=sky(scene,{zenith:0x0b141c,horizon:0x2a3d48,ground:0x141d1c,sunDir:V(.4,-.8,.2)});scene.traverse(o=>{if(o.isSprite){o.material.color.setHex(0x26343d);o.material.opacity=.9}});
 await pause();
 // Moonlight, two yard lamps and the lightning. Their number never changes, so no shader is rebuilt.
 const hemi=new T.HemisphereLight(0x8fb0c8,0x2b3428,1.4),moon=new T.DirectionalLight(0xa9c8e6,2),flash=new T.DirectionalLight(0xdfe9ff,0);moon.position.set(-7,12,6);moon.castShadow=tier.shadows;moon.shadow.mapSize.set(tier.shadowSize,tier.shadowSize);Object.assign(moon.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:1,far:36});moon.shadow.normalBias=.03;flash.position.set(6,14,-10);scene.add(hemi,moon,moon.target,flash);
 await pause();
 const lamps=[[-3.6,-3.55,1],[7.05,.35,-1]].map(([x,z,way])=>{cyl(.05,.08,3.1,F.darkSteel,x,0,z);const arm=box(.8,.06,.1,F.darkSteel,x+.3*way,3.05,z);const bulb=put(new T.BoxGeometry(.36,.06,.2),F.glow(0xffe2a0),x+.62*way,3.02,z,false);bulb.material=bulb.material.clone();bulb.material.emissiveIntensity=3;const l=new T.PointLight(0xffcf87,26,11,1.7);l.position.set(x+.62*way,2.85,z);scene.add(l);return l});
 const view=rig(camera,{target:[0,.55,.55],pitch:.62,wide:13.4,tall:8.6,swing:.5,tilt:[.3,1.15]});
 await pause();
 // Wet ground: dark soil with puddles that catch the lamps.
 const mud=canvas(1024,(g,s)=>{g.fillStyle='#4a4a36';g.fillRect(0,0,s,s);for(let i=0;i<9000;i++){const k=Math.random();g.fillStyle=k<.4?'rgba(30,34,22,.35)':k<.75?'rgba(92,104,58,.32)':'rgba(120,104,74,.25)';const r=1+Math.random()*7;g.beginPath();g.ellipse(Math.random()*s,Math.random()*s,r,r*.5,Math.random()*3,0,7);g.fill()}}),wet=canvas(512,(g,s)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,s,s);for(let i=0;i<46;i++){const x=Math.random()*s,y=Math.random()*s,r=14+Math.random()*46,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'rgba(18,18,18,.95)');k.addColorStop(.7,'rgba(30,30,30,.7)');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2)}});
 const soil=aged(new T.MeshStandardMaterial(flora?{map:flora.ground('laterite',40,30),color:flora.tint.laterite.clone().multiply(new T.Color(.86,1,1.02)),roughness:.95,envMapIntensity:2.6}:{map:texture(mud,{repeat:[7,5],aniso:8}),roughnessMap:texture(wet,{repeat:[4,3],srgb:false}),roughness:1,envMapIntensity:2.6}),{dirt:.3,moss:.45,runs:0,pools:1});
 await pause();
 const ground=(w,d,x,z)=>{const m=put(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),soil,x,0,z,false);const p=m.geometry.attributes.position,u=m.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+x)/40,(p.getZ(i)+z)/30);return m};ground(60,33.4,0,-13.1);ground(60,24,0,18.6);
 await pause();
 // The holding pond: sloping banks, a concrete lip and a low spillway towards the river.
 const W=6.4,D=4,cx=-1.1,cz=-.9,bank=(x0,z0,x1,z1,nx,nz)=>{const g=new T.BufferGeometry(),hh=1.25,o=.95,i=.75,t=.16,q=[];const P=(x,y,z)=>[x,y,z];const a=[[x0,z0],[x1,z1]].map(([x,z])=>[P(x+nx*o,0,z+nz*o),P(x+nx*t,hh,z+nz*t),P(x-nx*t,hh,z-nz*t),P(x-nx*i,.02,z-nz*i)]);
   // Corners meet because each end is stretched along its own direction.
   const dx=Math.sign(x1-x0),dz=Math.sign(z1-z0);[o,t,-t,-i].forEach((k,n)=>{a[0][n][0]-=dx*k;a[0][n][2]-=dz*k;a[1][n][0]+=dx*k;a[1][n][2]+=dz*k});
   for(let n=0;n<3;n++)q.push(a[0][n],a[1][n+1],a[1][n],a[0][n],a[0][n+1],a[1][n+1]);g.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(p=>[p[0]/9,(p[2]+p[1])/9]),2));g.computeVertexNormals();const m=put(g,bankMat,0,0,0);return m};
 const bankMat=aged(new T.MeshStandardMaterial({map:soil.map,color:soil.color.clone().multiplyScalar(.92),roughness:.95,envMapIntensity:1.4,side:T.DoubleSide}),{dirt:.4,moss:.8,runs:.9});
 const L=cx-W/2,R=cx+W/2,B=cz-D/2,Fz=cz+D/2;bank(L,B,R,B,0,-1);bank(R,B,R,Fz,1,0);bank(R,Fz,L,Fz,0,1);bank(L,Fz,L,B,-1,0);
 const floor=put(new T.PlaneGeometry(W,D).rotateX(-Math.PI/2),F.soil,cx,.03,cz,false);floor.receiveShadow=true;
 const lip=(w,d,x,z)=>box(w,.07,d,F.stone,x,1.22,z,.02);lip(W+.4,.34,cx,B);lip(.34,D,L,cz);lip(.34,D,R,cz);lip(4.35,.34,L+2.1,Fz);lip(.55,.34,R-.2,Fz);
 const spill=1.9;/* the opening in the lip */const weir=box(1.55,.05,.36,F.steel,R-1.22,1.2,Fz,.01);
 await pause();
 const ripples=rippleNormal(256);ripples.repeat.set(5,4);const liquid=(color,o={})=>{const m=new T.MeshStandardMaterial({color,roughness:.1,metalness:.08,normalMap:ripples,normalScale:new T.Vector2(.6,.6),envMapIntensity:3,...o});addWaves(m,{calm:.55,amp:1.1});return m};
 const pondMat=liquid(0x6b4a26),water=put(new T.PlaneGeometry(1,1,60,44).rotateX(-Math.PI/2),pondMat,cx,.5,cz,false);
 await pause();
 // Staff gauge: big figures, readable in the rain, with the red part at the top.
 const staff=texture(canvas(512,(g,s)=>{g.fillStyle='#f4f3e6';g.fillRect(0,0,s,s);g.fillStyle='#d8392c';g.fillRect(0,0,s,s*.17);g.font='800 92px "Segoe UI",sans-serif';g.textBaseline='middle';for(let i=0;i<=10;i++){const y=s*(.03+.94*(1-i/10));g.fillStyle=i>=9?'#fff':'#1c2a26';g.fillRect(0,y-4,i%5?120:220,8);if(!(i%5))g.fillText(String(i*10),240,y+(i===10?36:i?0:-36))}}),{aniso:8});
 await pause();
 const gauge=put(new T.BoxGeometry(.78,TOP-LOW+.04,.05),new T.MeshStandardMaterial({map:staff,emissive:0xffffff,emissiveMap:staff,emissiveIntensity:.35,roughness:.5}),.3,(LOW+TOP)/2,B+.86,false);box(.86,.06,.08,F.darkSteel,.3,TOP+.02,B+.85);
 const levelTag=label('',{size:.36,line:'#8fd0ff'});levelTag.position.set(.3,1.85,B+.86);scene.add(levelTag);
 await pause();
 // The river, its far bank and the sheet of water that spills into it.
 const riverMat=new T.MeshStandardMaterial({envMapIntensity:2.6}),stream=river(riverMat,{middle:5.05,half:1.62,pace:.95,scale:.95});stream.rain=1;put(new T.PlaneGeometry(60,3.4,160,12).rotateX(-Math.PI/2),riverMat,0,-.04,5.05,false);shoreline(scene,flora,F,put,[3.3,6.82],{length:22});
 await pause();
 const sheetMat=new T.MeshStandardMaterial({color:0x7a5830,roughness:.15,transparent:true,opacity:.9,normalMap:ripples.clone(),normalScale:new T.Vector2(1.2,1.2),envMapIntensity:3,side:T.DoubleSide});sheetMat.normalMap.repeat.set(1.5,2);sheetMat.normalMap.needsUpdate=true;
 await pause();
 const sheetCurve=new T.CatmullRomCurve3([V(0,1.27,Fz-.3),V(0,1.3,Fz),V(0,1.05,Fz+.42),V(0,.45,Fz+1),V(0,.05,Fz+1.5),V(0,-.02,3.8)]),sheetGeo=new T.PlaneGeometry(1.5,1,6,26);{const p=sheetGeo.attributes.position,q=V(0,0,0);for(let i=0;i<p.count;i++){sheetCurve.getPoint(.5-p.getY(i),q);p.setXYZ(i,p.getX(i)*(1+.35*(.5-p.getY(i))),q.y,q.z)}sheetGeo.computeVertexNormals()}const sheet=put(sheetGeo,sheetMat,R-1.22,.02,0,false);sheet.visible=false;
 const spray=grains(scene,60,new T.SphereGeometry(1,6,5),F.flat(0xd8c8a8,.55),(o,d,t)=>{const k=(d.p+t*1.8)%1;o.position.set(R-1.22+(d.a-.5)*2,.02+.5*Math.sin(k*Math.PI)*d.b,3.75+k*.6*d.c);o.scale.setScalar(.03+.03*d.c)});
 await pause();
 // Inlet: pipe, trough and bar screen on the left bank.
 tube([[-9.5,1.75,-1.2],[-5,1.75,-1.2],[-4.45,1.75,-1.2],[-4.45,1.4,-1.2]],.24,F.darkSteel,.3);const screen=new T.Group();screen.position.set(-5.15,1.25,-1.2);scene.add(screen);const Q=maker(screen);Q.box(.9,.5,1,F.steel,0,.25,0,.04);for(let i=0;i<9;i++)Q.cyl(.02,.02,.6,F.yellow,.3,.25,-.4+i*.1);cyl(.07,.07,1.3,F.darkSteel,-5.5,0,-1.55);cyl(.07,.07,1.3,F.darkSteel,-5.5,0,-.85);
 const pour=put(new T.CylinderGeometry(.16,.24,1,20,1,true).translate(0,-.5,0),sheetMat,-4.45,1.36,-1.2,false);
 await pause();
 // Storage tank with a sight glass, and the pump line from the pond.
 const tank=new T.Group();tank.position.set(4.75,0,-2.3);scene.add(tank);const K=maker(tank);K.cyl(1.42,1.48,.14,F.stone,0,0,0,56);K.cyl(1.25,1.25,2.35,F.teal,0,.14,0,64);K.lathe([[0,.34],[.7,.24],[1.27,0]],F.teal,0,2.49,0);for(const y of [.6,1.3,2])K.put(new T.TorusGeometry(1.26,.03,10,72).rotateX(Math.PI/2),F.darkSteel,0,y,0);K.put(rbox(.34,2,.1,.04),F.dark,-.35,1.3,1.22);const sight=K.put(new T.BoxGeometry(.2,1,.04).translate(0,.5,0),new T.MeshStandardMaterial({color:0xffb04a,emissive:0xff9a2a,emissiveIntensity:.9,roughness:.3}),-.35,.38,1.28,false);
 for(const s of [-1,1])K.tube([[.55+s*.14,.1,1.2],[.55+s*.14,2.7,1.2]],.02,F.yellow);for(let i=0;i<9;i++)K.box(.28,.03,.03,F.yellow,.55,.35+i*.27,1.2,.008);
 await pause();
 const pipe=tube([[1.35,.55,-2.05],[1.35,1.6,-2.05],[3.1,1.6,-2.05],[3.1,.6,-2.05],[3.62,.6,-2.05]],.12,F.blue,.25);box(.5,.42,.42,F.orange,3.1,0,-2.05,.06);const slugs=grains(scene,12,new T.TorusGeometry(.13,.035,10,24),F.glow(0x8fd0ff),(o,d,t)=>{const k=(d.i/12+t*.5)%1;pipe.userData.curve.getPoint(k,o.position);const q=pipe.userData.curve.getTangent(k);o.quaternion.setFromUnitVectors(V(0,0,1),q)});slugs.mesh.visible=false;
 const pumpHit=new T.Mesh(new T.CylinderGeometry(1.5,1.5,3,12),new T.MeshBasicMaterial({visible:false}));pumpHit.position.set(4.75,1.4,-2.3);scene.add(pumpHit);
 await pause();
 // Polishing basin on the right.
 const basin=new T.Group();basin.position.set(5.1,0,1.3);scene.add(basin);const M=maker(basin);for(const z of [-.75,.75])M.box(2.5,.62,.12,F.stone,0,0,z);for(const x of [-1.19,1.19])M.box(.12,.62,1.5,F.stone,x,0,0);M.put(new T.PlaneGeometry(2.3,1.4,20,12).rotateX(-Math.PI/2),liquid(0x4f7f74),0,.5,0,false);
 await pause();
 const foam=grains(basin,520,new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial({color:0xb79a6c,roughness:.75}),(o,d)=>{const h=.16*Math.sin(d.a*9)*Math.cos(d.b*7);o.position.set((d.a-.5)*2.15,.5+.05*d.c+Math.max(0,h),(d.b-.5)*1.24);o.scale.setScalar(.035+.06*d.p*d.p)});
 await pause();
 // Sludge heap that slides towards a drain, and the wall that holds it.
 box(2.6,.05,.5,F.dark,-5.2,-.01,3.05,.02);for(let i=0;i<9;i++)box(.05,.06,.46,F.steel,-6.3+i*.27,.02,3.05,.01);const heap=put(new T.SphereGeometry(1,34,18,0,6.283,0,1.571),F.soil.clone(),-5.2,0,1.55);heap.material.color.setHex(0x4b3623);heap.material.roughness=.5;{const p=heap.geometry.attributes.position;for(let i=0;i<p.count;i++){const n=1+.09*Math.sin(p.getX(i)*7+p.getZ(i)*5)+.05*Math.sin(p.getZ(i)*13);p.setXYZ(i,p.getX(i)*n,p.getY(i)*n,p.getZ(i)*n)}heap.geometry.computeVertexNormals()}
 await pause();
 const wall=new T.Group();wall.position.set(-5.2,0,2.62);scene.add(wall);const Wm=maker(wall);for(let r=0;r<3;r++)for(let i=0;i<7;i++){const s=Wm.put(rbox(.4,.2,.26,.09,3),F.paint(0xc9b88a,.95,0),-1.2+i*.4+(r%2)*.2,.1+r*.18,0);s.rotation.y=(i%3-1)*.05}
 await pause();
 // Oil slick, screen grease, skimmer boom, fish and the villager.
 const sheen=texture(canvas(256,(g,s)=>{for(const [r,c] of [[.48,'rgba(60,40,90,.0)'],[.44,'rgba(70,60,130,.75)'],[.36,'rgba(60,130,120,.8)'],[.28,'rgba(190,150,60,.85)'],[.2,'rgba(30,20,14,.95)']]){g.fillStyle=c;g.beginPath();for(let a=0;a<6.3;a+=.1){const q=s*r*(1+.13*Math.sin(a*3+r*9)+.07*Math.sin(a*5));g.lineTo(s/2+Math.cos(a)*q,s/2+Math.sin(a)*q)}g.fill()}}));
 await pause();
 const slicks=[[-2.3,-1.5,1.5],[-1.2,-.9,1.1],[-2.9,-.5,.9]].map(([x,z,s])=>{const m=put(new T.PlaneGeometry(s,s*.8).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:sheen,transparent:true,roughness:.12,metalness:.5,depthWrite:false,envMapIntensity:3}),x,1,z,false);m.renderOrder=3;return m});
 const boom=put(new T.TorusGeometry(1.35,.09,14,60).rotateX(Math.PI/2),F.orange,-2,1,-1.1);boom.scale.set(1,1,.72);
 const grease=grains(screen,46,new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial({color:0xb08a3a,roughness:.3}),(o,d)=>{o.position.set(.33,.3+d.a*.5,(d.b-.5)*.95);o.scale.setScalar(.06+.07*d.c)});
 await pause();
 const fishShape=new T.SphereGeometry(1,20,14);fishShape.scale(.26,.1,.07);const tail=new T.ConeGeometry(.1,.17,4);tail.rotateZ(-Math.PI/2);tail.scale(1,1,.3);const fishMat=new T.MeshStandardMaterial({color:0xb9c9cf,roughness:.25,metalness:.5});
 await pause();
 const fish=[[-2.1,4.7,.2],[-1.2,5.1,2],[-.5,4.65,3.4],[-1.6,5.4,4.6]].map(([x,z,a])=>{const g=new T.Group();g.add(new T.Mesh(fishShape,fishMat));const q=new T.Mesh(tail,fishMat);q.position.x=-.3;g.add(q);g.position.set(x,0,z);g.rotation.y=a;scene.add(g);return g});const rings=grains(scene,12,new T.TorusGeometry(1,.06,6,28).rotateX(Math.PI/2),F.flat(0xe4f1f4,.5),(o,d,t)=>{const k=(d.p+t*.7)%1,f=[[-2.1,4.7],[-1.2,5.1],[-.5,4.65],[-1.6,5.4]][d.i%4];o.position.set(f[0],.02,f[1]);o.scale.setScalar(.06+k*.42)});
 await pause();
 const man=new T.Group();man.position.set(3.9,0,3.05);man.rotation.y=-.5;scene.add(man);const P=maker(man),coat=F.paint(0xd8a532,.4,0),skin=F.paint(0x9a6846,.7,0);for(const x of [-.1,.1]){P.cyl(.07,.08,.55,F.dark,x,.05,0,18);P.box(.14,.1,.28,F.rubber,x,0,.05,.04)}P.lathe([[0,.72],[.12,.7],[.19,.6],[.22,.3],[.27,0]],coat,0,.5,0,28);P.put(new T.SphereGeometry(.135,26,18),skin,0,1.36,0);P.lathe([[0,.16],[.12,.12],[.16,.02],[.27,-.02]],coat,0,1.38,0,28);const armR=P.put(new T.CapsuleGeometry(.055,.4,5,12),coat,-.26,.98,.1);armR.rotation.set(-.5,0,-.35);const armL=P.put(new T.CapsuleGeometry(.055,.42,5,12),coat,.27,1.12,.18);armL.rotation.set(-1.7,0,.25);
 const lantern=P.put(new T.SphereGeometry(.09,20,14),F.glow(0xffd27a),.3,1.02,.46,false);
 await pause();
 for(const [x,z,s] of [[7.6,3.2,1]]){box(2.4*s,1.1,1.7*s,F.wood,x,.25,z,.03);const r=put(new T.ConeGeometry(1.95,.95,4).rotateY(Math.PI/4),F.paint(0x7d3b2a,.7),x,1.8,z);r.scale.set(1,1,.78);for(const w of [-.6,.5]){const g=put(new T.BoxGeometry(.4,.42,.04),F.glow(0xffcf80),x+w,.85,z+.86,false);g.material=g.material.clone()}}
 await pause();
 // Oil palms that bend in the gusts.
 const rows=[];for(let r=0;r<3;r++)for(let i=0;i<13;i++)rows.push([-14+i*2.3+(r%2)*1.1,-8.4-r*2.1]);groves(scene,flora,rows,[[-9,-5.9],[-6.4,-6.6],[-2.6,-6.8],[-.4,-6.9],[2.4,-6.2],[8.4,-5.6],[10.4,-3.2],[-9.4,-3.2]],{height:2.8,strength:.075});if(flora){scene.add(flora.view(60,-.4,0xb9c8bb));const tufts=[];for(let i=0;i<150;i++){const x=((i*.6180339)%1-.5)*21,z=-6+((i*.7548777)%1)*9.2;if(x>-6.2&&x<7&&z>-4.3&&z<2.6)continue;tufts.push([x,.02,z,.6+((i*.37)%1)*.8])}flora.sow(scene,'grass',.55,.42,tufts,2)}
 await pause();
 // Rain, splashes and lightning.
 const N=Math.round(1500*(tier.molecules||1)),pos=new Float32Array(N*6),rainGeo=new T.BufferGeometry();const seedR=i=>{const x=(Math.random()-.5)*22,y=Math.random()*9,z=(Math.random()-.5)*15+1.5;pos.set([x,y,z,x-.1,y-.42,z],i*6)};for(let i=0;i<N;i++)seedR(i);rainGeo.setAttribute('position',new T.BufferAttribute(pos,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xbdd6e4,transparent:true,opacity:.4,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
 let level=LOW+.52*(TOP-LOW);const drops=grains(scene,110,new T.TorusGeometry(1,.09,5,18).rotateX(Math.PI/2),F.flat(0xdcebf0,.4),(o,d,t)=>{const k=(d.p+t*1.5)%1,pond=d.i%2,x=pond?cx+(d.a-.5)*(W-1.2):(d.a-.5)*15,z=pond?cz+(d.b-.5)*(D-1.2):3.8+d.b*2.4;o.position.set(x,pond?level+.02:-.06,z);o.scale.setScalar(.03+k*.15)});
 await pause();
 const boltMat=new T.LineBasicMaterial({color:0xf2f6ff,transparent:true,opacity:0,fog:false}),boltGeo=new T.BufferGeometry(),boltPos=new Float32Array(3*2*26);boltGeo.setAttribute('position',new T.BufferAttribute(boltPos,3));const bolt=new T.LineSegments(boltGeo,boltMat);bolt.frustumCulled=false;scene.add(bolt);
 await pause();
 const strikeAt=()=>{let x=(Math.random()-.5)*22,y=17,n=0;const z=-16-Math.random()*8;while(n<26){const nx=x+(Math.random()-.5)*1.9,ny=y-.75-Math.random()*.35;boltPos.set([x,y,z,nx,ny,z],n*6);x=nx;y=ny;n++}boltGeo.attributes.position.needsUpdate=true};
 await pause();
 // One marker for each place. The ring around it is the time that is left.
 const marks={};for(const [id,p] of Object.entries(PLACE)){const m=marker({oil:'barrel',grease:'bottle',full:'waves',foam:'bubbles',sludge:'sludge',fish:'fish',villager:'person'}[id],{color:'#ffb36b'});m.sprite.position.set(...p);m.sprite.visible=false;scene.add(m.sprite);const line=put(new T.CylinderGeometry(.018,.018,1,8),F.flat(0xffb36b),p[0],p[1]-.7,p[2],false);line.visible=false;marks[id]={...m,line,size:0,y:p[1]}}
 let S={pond:52,river:100,storage:1,uses:4,pumping:false,storm:0,alerts:[],done:[],picked:null},amount=0,fill=0,over=0,next=2,strike=0;const show={oil:0,grease:0,foam:0,sludge:0,fish:0,villager:0,boom:0,wall:0};
 await pause();
 const pick=p=>{let best=null,d=1e9;for(const [id,m] of Object.entries(marks)){if(!m.sprite.visible)continue;const q=m.sprite.position.clone().project(camera),dx=(q.x-p.at.x)*camera.aspect,dy=q.y-p.at.y,r=Math.hypot(dx,dy);if(r<.17&&r<d){d=r;best=id}}return best};
 return {
  scene,camera,rig:view,shade:4,gust:1.9,wet:1,
  set(s){S=s},open(id){return S.alerts.some(a=>a.at===id)},screen(id){return onScreen(camera,id==='tank'?V(4.75,1.6,-1.1):marks[id].sprite.position)},
  tap(p){const id=pick(p);if(id){emit('alert:'+id);return}if(p.ray.intersectObject(pumpHit).length)emit('tool:0')},
  over(p){return pick(p)||p.ray.intersectObject(pumpHit).length?'pointer':''},
  update(dt,t,k){
   const e=1-Math.exp(-dt*3),slow=1-Math.exp(-dt*1.6);level+=(LOW+(TOP-LOW)*S.pond/100+(S.pond>=100?.12:0)-level)*e;
   const slope=.75*(1-level/1.25)-.12*(level/1.25);water.position.y=level;water.scale.set(W-2*slope,1,D-2*slope);
   levelTag.userData.say(Math.round(S.pond)+' %');levelTag.userData.size(clamp(22*8.6/this.px,.36,.62));
   over+=((S.pond>=100?1:0)-over)*e;sheet.visible=spray.mesh.visible=over>.04;sheet.scale.x=Math.max(.01,over);sheetMat.normalMap.offset.y=t*1.4;if(sheet.visible)spray.step(t);pour.scale.set(1,Math.max(.05,1.36-level),1);
   ripples.offset.set(t*.05,t*.07);stream.murk=1-clamp(S.river/100,0,1);fill+=(1-S.storage/S.uses-fill)*slow;sight.scale.y=.03+1.72*fill;slugs.mesh.visible=!!S.pumping;if(S.pumping)slugs.step(t);
   const on=id=>S.alerts.some(a=>a.at===id);for(const id of ['oil','grease','foam','sludge','fish','villager'])show[id]+=((on(id)?1:0)-show[id])*slow;show.boom+=((S.done.includes('oil')?1:0)-show.boom)*slow;show.wall+=((S.done.includes('sludge')?1:0)-show.wall)*slow;
   slicks.forEach((m,i)=>{m.position.y=level+.035;m.scale.setScalar(Math.max(.001,show.oil));m.rotation.y=t*.05*(i-1)});boom.visible=show.boom>.02;boom.position.y=level+.03;boom.scale.set(show.boom,1,.72*show.boom);
   grease.mesh.visible=show.grease>.03;grease.mesh.scale.setScalar(Math.max(.001,show.grease));foam.mesh.scale.set(1,Math.max(.001,show.foam*1.6),1);foam.mesh.position.y=.5*(1-show.foam*1.6);foam.mesh.visible=show.foam>.03;
   heap.scale.set(1.15,.85-.2*show.sludge,.72+.75*show.sludge*(1-show.wall));wall.visible=show.wall>.02;wall.position.y=-.65*(1-show.wall);
   fish.forEach((f,i)=>{const up=show.fish;f.position.y=-.3+.26*up+.04*Math.sin(t*5+i);f.rotation.z=.75*up;f.visible=up>.05});rings.mesh.visible=show.fish>.2;if(rings.mesh.visible)rings.step(t);man.scale.setScalar(Math.max(.001,show.villager));man.visible=show.villager>.03;armL.rotation.z=.25+.2*Math.sin(t*3);
   amount+=(clamp(S.storm,0,1)-amount)*slow;if(k){const fall=dt*(12+7*amount);for(let i=0;i<N;i++){const j=i*6;let y=pos[j+1]-fall;pos[j]-=fall*.22;if(y<0){y+=9;pos[j]=(Math.random()-.5)*22+2}pos[j+1]=y;pos[j+3]=pos[j]-.1;pos[j+4]=y-.42}rainGeo.attributes.position.needsUpdate=true;drops.step(t);air.update(t*6);
    next-=dt;if(next<0){next=4+Math.random()*6-2*amount;strike=1;strikeAt()}}
   rain.material.opacity=.22+.3*amount;rainGeo.setDrawRange(0,Math.round(N*(.45+.55*amount))*2);strike=Math.max(0,strike-dt*2.6);const f=strike>0?strike*(.55+.45*Math.cos(strike*22)):0;/* one soft double flash, never a strobe */flash.intensity=f*2.6;hemi.intensity=1.4+f*.8;boltMat.opacity=f;
   for(const [id,m] of Object.entries(marks)){const a=S.alerts.find(q=>q.at===id),vis=!!a;m.size+=((vis?1:0)-m.size)*(1-Math.exp(-dt*10));m.sprite.visible=m.line.visible=m.size>.03;if(!m.sprite.visible)continue;const held=S.picked===id;if(a)m.show(a.left,a.left<.35?'#ff7a66':held?'#d7f88e':'#ffb36b',held);const s=clamp(46*8.6/this.px,.85,1.5)*m.size*(held?1.15:1);m.sprite.scale.set(s,s,1);m.sprite.position.y=m.y+(calm()?0:.05*Math.sin(t*3))+.15}
   const p=S.picked&&PLACE[S.picked];if(p)view.focus(p[0]*.3,.55,.55+(p[2]-.55)*.25,.9);else view.focus(0,.55,.55,1)
  }
 }
}
