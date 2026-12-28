import {oilPalm,palmMaterial,mergeStatic,texture,canvas,normalFromImage} from './life.mjs?v=lab102';
import {T,maker} from './game-kit.mjs?v=lab102';
import {aged} from './surface.mjs?v=lab70';
/*
 The land around the small game places: a palm oil mill, kampung houses on stilts, a natural river
 bank and rows of oil palm. N is the plant kit from nature.mjs; without it the older palms are used.
*/
let set=null;
function skins(F){
 if(set)return set;
 const rib=canvas(256,(g,s)=>{for(let x=0;x<s;x++){const k=.5+.5*Math.sin(x/s*Math.PI*16);g.fillStyle=`rgb(${k*255|0},${k*255|0},${k*255|0})`;g.fillRect(x,0,1,s)}}),relief=normalFromImage(rib,1.5,256);
 const board=canvas(512,(g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=43){g.fillStyle='rgba(30,18,8,.55)';g.fillRect(0,y,s,3);g.fillStyle=`rgba(90,60,30,${.05+.13*((y*7%10)/10)})`;g.fillRect(0,y+3,s,40);for(let i=0;i<26;i++){g.fillStyle='rgba(50,30,14,.10)';g.fillRect((i*197+y*31)%s,y+5+(i*13)%34,60+(i*37)%90,1.4)}}});
 const sheet=color=>aged(new T.MeshStandardMaterial({color,roughness:.62,metalness:.25,normalMap:relief,normalScale:new T.Vector2(.8,.8),side:T.DoubleSide}),{dirt:.45,rust:.7,moss:.25,runs:.8});
 const planks=texture(board,{repeat:[1,1],aniso:8});
 return set={sheet,zinc:sheet(0xa9b2ad),rusty:sheet(0x9a6a50),teal:sheet(0x2f8f86),white:sheet(0xe3e7dd),board:c=>aged(new T.MeshStandardMaterial({color:c,map:planks,roughness:.86}),{dirt:.6,moss:.45,runs:.5}),post:aged(new T.MeshStandardMaterial({color:0x6a4a2e,roughness:.9}),{dirt:.6,moss:.4}),steel:aged(F.bare(0xb4bcb8,.42),{dirt:.4,rust:.75,runs:.7}),tank:aged(F.paint(0xe4e8e0,.5),{dirt:.5,rust:.45,moss:.2,runs:.9}),brick:aged(F.paint(0x9c5a40,.85,0),{dirt:.5,moss:.3,runs:.6})}
}
// A sheet roof with two slopes; the ridge runs along x.
function gable(m,w,d,rise,mat,end,x,y,z,over=.12){
 const half=d/2+over,len=Math.hypot(half,rise+over*rise/(d/2)),a=Math.atan2(rise,d/2);
 for(const s of [-1,1]){const g=new T.BoxGeometry(w+over*2,.025,len),r=m.put(g,mat,x,y+rise-Math.sin(a)*len/2,z+s*Math.cos(a)*len/2);r.rotation.x=s*a;const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*1.6,p.getZ(i)*1.6)}
 const t=new T.BufferGeometry(),e=w/2-.01;t.setAttribute('position',new T.Float32BufferAttribute([e,0,d/2,e,0,-d/2,e,rise,0,-e,0,-d/2,-e,0,d/2,-e,rise,0],3));t.setAttribute('uv',new T.Float32BufferAttribute([0,0,d,0,d/2,rise,0,0,d,0,d/2,rise],2));t.computeVertexNormals();m.put(t,end,x,y,z);
 const cap=m.put(new T.CylinderGeometry(.035,.035,w+over*2,12).rotateZ(Math.PI/2),mat,x,y+rise+.015,z);cap.scale.y=.6
}
export async function millYard(mill,F,windows,pause){
 const K=skins(F),m=maker(mill),{put,box,cyl,tube}=m;
 // Press hall under two roofs, on a concrete base.
 box(3.12,.2,2.42,F.stone,0,.05,0,.02);box(3,1.42,2.3,K.white,0,.25,0,.02);box(3.03,.2,2.33,K.teal,0,.25,0,.02);
 for(const x of [-.75,.75]){const g=new T.Group();g.position.set(x,1.67,0);g.rotation.y=Math.PI/2;mill.add(g);gable(maker(g),2.3,1.5,.42,K.teal,K.white,0,0,0,.06);for(const z of [-.6,0,.6]){const v=maker(g);v.box(.3,.12,.2,K.steel,z,.38,0,.02)}}
 for(let i=0;i<6;i++){const x=-1.22+i*.4;box(.33,.41,.03,F.darkSteel,x,.92,1.15,.01);const w=put(new T.BoxGeometry(.28,.36,.03),new T.MeshStandardMaterial({color:0x2a3836,emissive:0xffd27a,emissiveIntensity:.15,roughness:.2}),x,1.125,1.165,false);windows.push(w);box(.02,.36,.02,F.darkSteel,x,.945,1.185,.004)}
 // Loading door with a ramp, and a small door with a lamp.
 box(.76,.62,.05,F.dark,-.85,.25,1.15,.01);for(let i=0;i<5;i++)box(.72,.015,.02,F.grey,-.85,.33+i*.11,1.185,.004);const ramp=box(.8,.05,.5,F.stone,-.85,.1,1.42,.01);ramp.rotation.x=.32;box(.26,.5,.04,F.blue,.1,.25,1.155,.01);
 await pause();
 // Boiler house, its duct and the chimney with bands and a ladder.
 box(1.1,.95,1.3,K.brick,1.4,.05,1.55,.02);gable({put},1.1,1.3,.26,K.zinc,K.brick,1.4,1,1.55,.08);for(let i=0;i<4;i++)box(.6,.03,.03,F.dark,1.4,.36+i*.09,2.2,.005);
 tube([[1.4,1.2,1.0],[1.4,1.95,1.0],[1.4,1.95,-.75],[1.05,1.95,-.75]],.1,K.steel,.18);
 cyl(.17,.25,3.15,K.tank,1.05,.6,-.75,32);for(const [y,r] of [[1.9,.225],[2.5,.21],[3.1,.195]])cyl(r,r,.05,F.darkSteel,1.05,y,-.75,28);cyl(.183,.188,.22,F.red,1.05,3.4,-.75,28);for(const x of [.99,1.11])box(.012,2.3,.012,F.yellow,x,1.4,-.5,.003);for(let i=0;i<14;i++)box(.12,.012,.012,F.yellow,1.05,1.45+i*.16,-.5,.003);
 await pause();
 // Three sterilisers lying side by side, with cages of fruit waiting on the rails.
 box(1.15,.06,3.9,F.stone,-2.1,0,.55,.02);
 for(let i=0;i<3;i++){const y=.34+(i===2?.42:0),x=-2.38+(i%2)*.5+(i===2?.25:0);put(new T.CylinderGeometry(.2,.2,1.5,36).rotateX(Math.PI/2),K.steel,x,y,-.45);const door=put(new T.SphereGeometry(.2,30,12,0,6.283,0,1.571).rotateX(Math.PI/2),F.red,x,y,.3);door.scale.z=.4;put(new T.TorusGeometry(.2,.022,10,36),F.darkSteel,x,y,.3);for(const z of [-.95,-.45,.05])put(new T.TorusGeometry(.203,.012,8,36),F.darkSteel,x,y,z)}
 for(const x of [-2.46,-2.3,-1.96,-1.8])box(.025,.03,2.05,F.darkSteel,x,.06,1.4,.004);
 const fruit=[];for(const [x,z] of [[-2.38,.75],[-1.88,.75],[-2.38,1.25],[-1.88,1.25],[-2.38,1.75]]){box(.32,.22,.4,F.orange,x,.12,z,.02);for(const s of [-.12,.12])put(new T.CylinderGeometry(.045,.045,.36,14).rotateZ(Math.PI/2),F.dark,x,.105,z+s);for(let i=0;i<14;i++)fruit.push([x+((i*.37)%1-.5)*.24,.34+((i*.61)%1)*.07,z+((i*.73)%1-.5)*.32])}
 const pile=new T.InstancedMesh(new T.IcosahedronGeometry(.055,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.55}),fruit.length),o=new T.Object3D(),c=new T.Color();fruit.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.rotation.set(i,i*2,0);o.scale.set(1,.8,1.15);o.updateMatrix();pile.setMatrixAt(i,o.matrix);pile.setColorAt(i,c.setHex([0xa8321c,0x7c2015,0xc4551f,0x3b1a14][i%4]))});pile.castShadow=true;mill.add(pile);
 await pause();
 // Covered belt that lifts cooked fruit into the hall.
 const belt=box(.26,.2,1.5,K.zinc,-1.72,.95,.05,.02);belt.rotation.set(0,Math.PI/2-.35,0);belt.rotation.order='YXZ';belt.rotation.x=0;belt.scale.z=.55;
 // Oil storage: two tanks with roofs, bands and a shared pipe.
 for(const [x,z] of [[-2.35,2.1],[-1.72,2.1]]){cyl(.27,.27,.78,K.tank,x,.06,z,40);m.lathe([[0,.1],[.16,.07],[.285,0]],K.tank,x,.84,z,40);for(const y of [.3,.6])put(new T.TorusGeometry(.272,.009,8,44).rotateX(Math.PI/2),F.darkSteel,x,y,z);box(.012,.8,.012,F.yellow,x+.05,.06,z+.28,.003);box(.012,.8,.012,F.yellow,x-.05,.06,z+.28,.003);for(let i=0;i<6;i++)box(.1,.01,.01,F.yellow,x,.14+i*.12,z+.28,.002)}
 tube([[-1.72,.2,1.8],[-1.72,.2,1.5],[-1.25,.2,1.5],[-1.25,.6,1.5],[-1.25,.6,1.15]],.03,F.yellow,.06);
 await pause();mergeStatic(mill,new Set(windows))
}
export function kampung(scene,F,[x,z,a],color,lit){
 const K=skins(F),g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;g.scale.setScalar(.86);scene.add(g);const m=maker(g);K['w'+color]??=K.board(color);const wall=K['w'+color];
 for(const px of [-.72,0,.72])for(const pz of [-.5,.5]){m.cyl(.04,.05,.36,K.post,px,.03,pz,12);m.box(.14,.05,.14,F.stone,px,0,pz,.01)}
 m.box(1.7,.06,1.7,K.post,0,.38,.2,.01);m.box(1.5,.7,1.1,wall,0,.44,-.05,.01);gable(m,1.5,1.1,.42,K.rusty,wall,0,1.14,-.05,.16);
 // Porch: its own low roof, posts, a rail and steps.
 const r=m.put(new T.BoxGeometry(1.75,.025,.62),K.zinc,0,1.1,.76);r.rotation.x=.24;for(const px of [-.78,.78])m.box(.045,.62,.045,K.post,px,.42,.98,.006);for(const [px,w] of [[-.52,.52],[.52,.52]]){m.box(w,.03,.03,K.post,px,.68,.98,.005);for(let i=0;i<4;i++)m.box(.018,.24,.018,K.post,px-w/2+.07+i*.13,.44,.98,.003)}
 for(let i=0;i<3;i++)m.box(.4,.03,.14,K.post,0,.07+i*.12,1.36-i*.13,.006);
 m.box(.3,.54,.03,K.post,0,.44,.5,.006);for(const wx of [-.45,.45]){m.box(.32,.32,.03,F.white,wx,.68,.495,.006);const w=m.put(new T.BoxGeometry(.25,.25,.03),new T.MeshStandardMaterial({color:0x3a4644,emissive:0xffd890,emissiveIntensity:.2}),wx,.84,.505,false);lit.push(w);m.box(.02,.25,.02,F.white,wx,.715,.522,.003)}
 for(const [px,pz] of [[-.95,1.05],[.95,.9]]){m.cyl(.08,.06,.13,F.orange,px,0,pz,16);const b=m.put(new T.IcosahedronGeometry(.13,2),F.green,px,.22,pz);b.scale.y=.85}
 mergeStatic(g,new Set(lit))
}
// Both banks of a river that runs along x: wet earth, stones, reeds and grass.
export function shoreline(scene,N,F,put,[north,south],{length=26,clear=()=>false}={}){
 let s=91;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
 const earth=N?aged(new T.MeshLambertMaterial({map:N.ground('laterite',length*3,.8),color:N.tint.laterite.clone().multiplyScalar(.62)}),{dirt:.6,moss:.3,runs:0}):F.soil;
 for(const [z,side] of [[north,-1],[south,1]]){const g=new T.PlaneGeometry(length*3,.8,160,5).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const across=p.getZ(i)*side/.8+.5;/* 0 at the water */p.setZ(i,p.getZ(i)+.09*Math.sin(p.getX(i)*1.3+side)+.05*Math.sin(p.getX(i)*3.1));p.setY(i,-.12+.15*Math.min(1,across*1.6))}g.computeVertexNormals();put(g,earth,0,0,z+side*.12,false)}
 const stones=[],reeds=[],grass=[];for(let i=0;i<90;i++){const south_=i%2,x=(rnd()-.5)*length,z=(south_?south+.05:north-.05)+(rnd()-.5)*.35,q=.05+rnd()*.12;stones.push([x,-.03,z,q,q*.7,q*1.1])}
 for(let i=0;i<120;i++){const x=(rnd()-.5)*length*1.2,to=i%3?south+.15+rnd()*.35:north-.2-rnd()*.25;if(clear(x,to))continue;(i%3===0&&rnd()<.5?grass:reeds).push([x,.02,to,.5+rnd()*.5])}
 for(let i=0;i<190;i++){const x=(rnd()-.5)*length*1.3,z=south+.5+rnd()*3.2,s=.6+rnd()*.7;if(!clear(x,z))grass.push([x,.02,z,s])}
 if(N){N.stones(scene,stones,true);N.sow(scene,'reed',.42,.8,reeds,3);N.sow(scene,'grass',.5,.35,grass,2)}
 else stones.forEach(([x,y,z,q],i)=>{const m=put(new T.DodecahedronGeometry(q,0),F.grey,x,y,z);m.rotation.set(i,i*2,0);m.scale.y=.6});
 return {rnd}
}
export function groves(scene,N,far,close,{height=2.5,strength=.02,shadow=true}={}){
 const o=new T.Object3D(),lay=(list,geo,mat,cast,k)=>{if(!list.length)return;const m=new T.InstancedMesh(geo,mat,list.length);list.forEach(([x,z],i)=>{o.position.set(x,-.02,z);o.rotation.set(0,i*2.1+k,0);o.scale.setScalar(.82+.28*((i*53%10)/10));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;const d=[].concat(mat)[0].userData.depth;if(d)m.customDepthMaterial=d;scene.add(m);return m};
 if(!N){const g=oilPalm({lod:1,height:height-.3,seed:5,fronds:22});return lay([...far,...close],g,palmMaterial(strength),shadow,0)}
 lay(far,N.palm(2,{height,seed:5}),N.palmMaterial(2,{strength,vary:true}),false,0);lay(close,N.palm(1,{height,seed:5}),N.palmMaterial(1,{strength,vary:true}),shadow,.8)
}
