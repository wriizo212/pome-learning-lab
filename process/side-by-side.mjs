import {keep} from './proof-card.mjs?v=lab115';
import {drawSmooth,part} from './smooth-edges.mjs?v=lab105';
import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {partGlow} from './guide-kit.mjs?v=lab58';
import {chemistry,seeds,smooth,band,lerpPath,liquidSurface,liquidVolume,liquidClock,addWaves} from './molecules.mjs?v=lab102';
import {canvas as draw,texture,concrete,wind} from './life.mjs?v=lab102';
import {readyBeside,nextFrame} from './rehearse.mjs?v=lab101';
/*
 "Compare two systems": an open pond and a UASB reactor, each on its own cut block of land, side by
 side in one picture. The learner predicts which system fits a question, then both show the answer at
 the same time. The plant behind is not drawn while this is open. The reactor, the aerated tank and
 the engine are the plant's own models, so nothing extra is downloaded.
*/
export const SIDES=[{id:'pond',name:'Open ponds|Kolam terbuka'},{id:'uasb',name:'UASB reactor|Reaktor UASB'}];
export const topics=[
 {id:'gas',name:'Gas|Gas',q:'Which system lets methane escape into the air?|Sistem manakah yang membiarkan metana terlepas ke udara?',right:0,better:1,
  say:['Methane escapes into the air.|Metana terlepas ke udara.','Hoods collect the gas and send it to the engine.|Corong mengumpul gas lalu menghantarnya ke enjin.'],why:'Methane is a strong greenhouse gas, but it is also a fuel.|Metana ialah gas rumah hijau yang kuat, tetapi ia juga bahan api.',row:['Methane escapes|Metana terlepas','Gas becomes energy|Gas menjadi tenaga']},
 {id:'land',name:'Land|Tanah',q:'Which system needs more land?|Sistem manakah yang memerlukan lebih banyak tanah?',right:0,better:1,
  say:['Several wide ponds in a row.|Beberapa kolam luas yang bersambung.','A tall tank and a small aerated tank.|Satu tangki tinggi dan satu tangki berudara yang kecil.'],why:'A tall reactor holds a lot of water on a small piece of land.|Reaktor yang tinggi memuatkan banyak air di atas tanah yang kecil.',row:['Needs wide land|Perlu tanah luas','Needs little land|Perlu sedikit tanah']},
 {id:'time',name:'Time|Masa',q:'Which system treats the POME faster?|Sistem manakah yang merawat POME lebih cepat?',right:1,better:1,
  say:['Water moves slowly from pond to pond.|Air bergerak perlahan dari kolam ke kolam.','Water rises through a thick bed of microbes.|Air naik melalui lapisan mikrob yang padat.'],why:'More microbes meet the waste in the reactor. The speed here is only a picture.|Lebih banyak mikrob bertemu sisa di dalam reaktor. Kelajuan di sini hanya gambaran.',row:['Slow|Lambat','Faster|Lebih cepat']},
 {id:'rain',name:'Rain|Hujan',q:'Which system can overflow more easily in heavy rain?|Sistem manakah yang lebih mudah melimpah ketika hujan lebat?',right:0,better:1,
  say:['Rain fills the open pond until it spills.|Hujan memenuhkan kolam terbuka sehingga melimpah.','The reactor is closed. Only the small tank beside it is open.|Reaktor ini tertutup. Hanya tangki kecil di sebelahnya terbuka.'],why:'Water that spills has not been fully treated.|Air yang melimpah belum dirawat sepenuhnya.',row:['Can overflow|Boleh melimpah','Mostly closed|Hampir semuanya tertutup']},
 {id:'cost',name:'Cost|Kos',q:'Which system is cheaper to build and simpler to run?|Sistem manakah yang lebih murah dibina dan lebih mudah dikendalikan?',right:0,better:0,
  say:['Few machines, so it is cheap and simple.|Mesinnya sedikit, jadi ia murah dan ringkas.','Pipes, blowers and an engine need money and trained workers.|Paip, peniup udara dan enjin memerlukan wang serta pekerja terlatih.'],why:'A mill must have the money and the trained workers before it chooses a UASB.|Kilang perlu ada wang dan pekerja terlatih sebelum memilih UASB.',row:['Cheap and simple|Murah dan ringkas','Costs more, needs training|Lebih mahal, perlu latihan']}
];
const AIM={
 rest:[{at:[0,-.75,.2],dist:14.4,pitch:.36},{at:[-.35,1.45,-.5],dist:12.8,pitch:.26}],
 gas:[{at:[0,.1,.2],dist:14,pitch:.24},{at:[-.9,1.95,-.9],dist:11.8,pitch:.22}],
 land:[{at:[0,-.6,-3.3],dist:27,pitch:.98},{at:[0,.2,-.6],dist:27,pitch:.98}],
 time:[{at:[0,-.8,-.4],dist:14.6,pitch:.5},{at:[-.4,1.6,0],dist:11.6,pitch:.2}],
 rain:[{at:[0,-.4,.4],dist:13.6,pitch:.42},{at:[-.35,1.6,-.4],dist:12.8,pitch:.3}],
 cost:[{at:[0,-.75,.2],dist:15,pitch:.4},{at:[.1,1.3,-.8],dist:11.6,pitch:.4}]
};
const DEEP=-2.3,FLOOR=-1.75,LEVEL=-.24;
const half=y=>3.4+1.3*(y-FLOOR)/-FLOOR;

export function sideBySide({view,canvas,renderer,main,nature:N,tier,sound,visitor}){
 const frame=view.querySelector('.reactor-frame'),button=document.createElement('button'),ui=document.createElement('section'),over=document.createElement('div');
 button.dataset.noi18n='';button.dataset.versus='';button.setAttribute('aria-pressed','false');
 ui.className='guide side-by-side';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><button data-close></button></header><div class="tabs"></div><div class="body" tabindex="-1"><p class="text"></p><p class="say" aria-live="polite"></p><table hidden><thead><tr><th></th><th></th><th></th></tr></thead><tbody></tbody></table></div><nav></nav>';
 over.className='vs-over';over.hidden=true;over.dataset.noi18n='';over.innerHTML='<div><b></b><p></p><i></i></div><div><b></b><p></p><i></i></div>';
 frame.append(over,ui);
 const q=s=>ui.querySelector(s),nav=q('nav'),say=q('.say'),fx=sound.fx,halves=[...over.children],calm=matchMedia('(prefers-reduced-motion:reduce)');
 let worlds=null,active=false,busy=false,turn=.24,tilt=0,drag=null,clock=0,since=0,dirty=0,topic=0,shown=null,answers=[],finished=false,opener=null,after=null,cover=0,head=46;

 /* ---------- the two blocks of land ---------- */
 // The pictures are painted one at a time, so the page is never held for long.
 let kit=null;const maps={};
 function*paintMaps(){
  maps.soil=texture(draw(512,(g,s)=>{
   let seed=5;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const bands=[[0,'#3a2a1b'],[.07,'#4b3421'],[.16,'#7d4e2c'],[.42,'#96603a'],[.62,'#8a5a3a'],[.8,'#77543c'],[1,'#665043']],G=g.createLinearGradient(0,0,0,s);for(const [k,c] of bands)G.addColorStop(k,c);g.fillStyle=G;g.fillRect(0,0,s,s);
   for(let i=0;i<9000;i++){g.fillStyle=r()>.5?`rgba(255,214,160,${.03+.07*r()})`:`rgba(30,16,8,${.05+.1*r()})`;g.fillRect(r()*s,r()*s,1+r()*3,1+r()*1.6)}
   for(let i=0;i<9;i++){g.strokeStyle=`rgba(40,22,12,${.1+.12*r()})`;g.lineWidth=1+r()*2;const y=s*(.14+.09*i);g.beginPath();for(let x=0;x<=s;x+=16)g.lineTo(x,y+5*Math.sin(x*Math.PI*4/s+i)+2*Math.sin(x*Math.PI*10/s+i*2));g.stroke()}
   for(let i=0;i<90;i++){const x=r()*s,y=s*(.3+.7*r()),a=2+r()*7,k=95+r()*70|0;g.fillStyle='rgba(20,12,8,.35)';g.beginPath();g.ellipse(x+1.5,y+2,a,a*.7,r()*3,0,7);g.fill();g.fillStyle=`rgb(${k+16},${k+4},${k-10})`;g.beginPath();g.ellipse(x,y,a,a*.7,r()*3,0,7);g.fill()}
   for(let i=0;i<70;i++){g.strokeStyle='rgba(205,176,130,.35)';g.lineWidth=.8;let x=r()*s,y=r()*s*.1;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-.5)*16;y+=6+r()*10;g.lineTo(x,y)}g.stroke()}
  }),{repeat:[1/2.3,1/2.3]});maps.soil.anisotropy=8;
  yield;maps.slab=texture(concrete(512,{base:'#b4aea0'}),{repeat:[.45,.45]});yield;
  const cloud=(base,film,amount)=>texture(draw(256,(g,s)=>{
   let seed=91+amount*50;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),f=new Float32Array(s*s);
   for(const [n,w] of [[4,.5],[9,.3],[21,.22],[50,.14]]){const v=Float32Array.from({length:n*n},r),I=new Uint8Array(s),J=new Uint8Array(s),A=new Float64Array(s);for(let x=0;x<s;x++){const u=x/s*n,i=u|0;I[x]=i%n;J[x]=(i+1)%n;A[x]=smooth(u-i)}
     for(let y=0;y<s;y++){const p=I[y]*n,q=J[y]*n,b=A[y];for(let x=0;x<s;x++){const a=A[x],i=I[x],j=J[x];f[y*s+x]+=w*((v[p+i]*(1-a)+v[p+j]*a)*(1-b)+(v[q+i]*(1-a)+v[q+j]*a)*b-.5)}}}
   const im=g.createImageData(s,s);for(let i=0;i<f.length;i++){const k=T.MathUtils.smoothstep(f[i]+(r()-.5)*.06,.12-amount*.2,.3-amount*.2),n=(r()-.5)*14;for(let c=0;c<3;c++)im.data[i*4+c]=base[c]+(film[c]-base[c])*k+n;im.data[i*4+3]=255}g.putImageData(im,0,0)}),{repeat:[1,1]});
  maps.scum=cloud([58,36,22],[158,120,74],.8);yield;maps.green=cloud([48,74,44],[128,130,62],.45);yield;maps.teal=cloud([24,86,78],[88,150,104],.2)
 }
 function materials(){
  if(kit)return kit;
  const std=(o)=>new T.MeshStandardMaterial(o),{soil,slab:slabMap}=maps;
  const sky=draw(256,(g,s)=>{const G=g.createLinearGradient(0,0,0,s);G.addColorStop(0,'#173f40');G.addColorStop(.55,'#2d6660');G.addColorStop(1,'#123231');g.fillStyle=G;g.fillRect(0,0,s,s)}),back=new T.CanvasTexture(sky);back.colorSpace=T.SRGBColorSpace;
  return kit={back,
   soil:std({map:soil,bumpMap:soil,bumpScale:.8,roughness:.96}),grass:N?std({map:N.ground('turf',1,1),color:N.tint.turf,roughness:.95}):std({color:0x5f7a3c,roughness:.95}),
   slab:std({map:slabMap,bumpMap:slabMap,bumpScale:.3,roughness:.88}),sludge:std({color:0x2b1c12,roughness:.62}),scum:std({map:maps.scum,roughness:.55}),
   green:std({map:maps.green,roughness:.22}),teal:std({map:maps.teal,roughness:.16}),pipe:std({color:0x2c8783,roughness:.38,metalness:.25}),post:std({color:0x55605c,roughness:.5,metalness:.5}),
   spill:std({color:0x5a3a20,roughness:.18,transparent:true,opacity:0,depthWrite:false})}
 }
 // Picture coordinates in metres, so soil layers line up on every face.
 function metres(g){if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const top=Math.abs(n.getY(i))>.75,side=Math.abs(n.getX(i))>Math.abs(n.getZ(i));u[i*2]=top||!side?p.getX(i):p.getZ(i);u[i*2+1]=top?p.getZ(i):p.getY(i)}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
 function stage(){
  const m=materials(),scene=new T.Scene();scene.background=m.back;scene.environment=main.environment;scene.environmentIntensity=(main.environmentIntensity||.6)*1.15;scene.environmentRotation.copy(main.environmentRotation);
  scene.add(new T.HemisphereLight(0xe4f0ff,0x8f8a6c,1.25));
  const sun=new T.DirectionalLight(0xffe3b5,3.3),size=tier().shadowSize||1024;sun.position.set(-6,11,9);sun.castShadow=!!tier().shadows;sun.shadow.mapSize.set(size,size);Object.assign(sun.shadow.camera,{left:-8.5,right:8.5,top:8.5,bottom:-8.5,near:.5,far:36});sun.shadow.normalBias=.015;scene.add(sun,sun.target);
   // The same kinds of light and haze as the plant, so its shaders fit here as they are.
  const rim=new T.DirectionalLight(0x9adbe9,1.5);rim.position.set(5,4,-8);scene.add(rim);main.traverse(o=>{if(o.isLightProbe){const p=o.clone(),n=o.userData.noon;p.intensity=(n?.intensity??o.intensity)*1.15;scene.add(p)}});scene.fog=new T.FogExp2(0x1c4a4a,.0004);
  const camera=new T.PerspectiveCamera(30,1,.3,90);
  const add=(g,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
  const land=(x0,x1,z0,z1,y0,y1)=>add(metres(new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)),m.soil);
  const turf=(x0,x1,z0,z1,y=.004)=>{const g=metres(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate((x0+x1)/2,y,(z0+z1)/2)),o=add(g,m.grass);o.castShadow=false;return o};
  const tube=(pts,r,mat)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.08),64,r,14),mat);
  return {scene,camera,sun,add,land,turf,tube,m,goal:null,now:null}
 }
 function sprout(scene,list,seedless=.62){if(N)N.sow(scene,'grass',seedless,.34,list,2,.95)}
 function pondWorld(){
  const w=stage(),{scene,add,land,turf,tube,m}=w,X=5.6,Z0=-9.3,Z1=2.2,B=-1.9;w.sun.target.position.set(0,0,-2.6);w.sun.position.set(-6,11,6.4);
  const prism=(pts,z0,z1,mat)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false});g.translate(0,0,z0);return add(metres(g),mat)};
  prism([[-X,DEEP],[X,DEEP],[X,0],[4.7,0],[3.4,FLOOR],[-3.4,FLOOR],[-4.7,0],[-X,0]],B,Z1,m.soil);
  land(-X,X,Z0,B,DEEP,-.62);const inner=4.7;
  for(const [x0,x1,z0,z1] of [[-X,-inner,Z0,B],[inner,X,Z0,B],[-inner,inner,B-.75,B],[-inner,inner,-5.95,-5.2],[-inner,inner,Z0,Z0+.75]]){land(x0,x1,z0,z1,-.62,0);turf(x0,x1,z0,z1)}
  turf(-X,-4.7,B,Z1);turf(4.7,X,B,Z1);
  // Front pond, cut open: scum on top, brown water, black sludge on the bottom.
  const top=half(LEVEL);
  const water=prism([[-top,LEVEL],[-3.4,FLOOR],[3.4,FLOOR],[top,LEVEL]],B+.01,Z1-.012,new T.MeshStandardMaterial({color:0x6a4526,roughness:.12,transparent:true,opacity:.5,depthWrite:false}));water.castShadow=false;water.renderOrder=2;
  const bed=[[-3.72,FLOOR+.02]];for(let i=0;i<=40;i++){const x=-3.62+i*.181;bed.push([x,FLOOR+.36+.07*Math.sin(x*3.1)+.04*Math.sin(x*7.7)-.12*Math.pow(Math.abs(x)/3.6,6)])}bed.push([3.72,FLOOR+.02],[3.4,FLOOR],[-3.4,FLOOR]);prism(bed,B+.02,Z1-.006,m.sludge);
  const lump=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),m.sludge,240),o=new T.Object3D(),shade=new T.Color();seeds(240,5,19).forEach(([a,b,c,d,e],i)=>{o.position.set((a-.5)*7,FLOOR+.36+.05*b,B+.2+c*(Z1-B-.3));o.rotation.set(d*6,e*6,b*6);o.scale.set(.05+.09*d,.03+.05*e,.05+.08*c);o.updateMatrix();lump.setMatrixAt(i,o.matrix);lump.setColorAt(i,shade.setScalar(.6+b*.9))});lump.receiveShadow=true;scene.add(lump);
  const sheet=(x0,x1,z0,z1,y,mat,k)=>{const g=metres(new T.PlaneGeometry(x1-x0,z1-z0,46,18).rotateX(-Math.PI/2));const s=add(g.toNonIndexed?metres(g):g,addWaves(mat,{calm:.12,amp:k}),(x0+x1)/2,y,(z0+z1)/2);s.castShadow=false;return s};
  for(const t of [m.scum,m.green,m.teal])t.map.repeat.set(.3,.3);
  const face=sheet(-top,top,B,Z1-.01,LEVEL,m.scum,.55),second=sheet(-inner,inner,-5.2,B-.75,-.22,m.green,.6),third=sheet(-inner,inner,Z0+.75,-5.95,-.24,m.teal,.6);
  // Rafts of dried scum drift slowly on the first pond.
  const raft=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xa98457,roughness:.92}),54),rafts=seeds(54,5,43);raft.receiveShadow=true;scene.add(raft);
  tube([[-X-.5,.55,.3],[-4.9,.55,.3],[-4.45,.52,.3],[-4.3,.34,.3]],.13,m.pipe);tube([[X-1.6,-.12,B+.35],[X-1.6,-.05,B-.4],[X-1.6,-.12,B-1.1]],.12,m.pipe);tube([[-3.9,-.14,-4.9],[-3.9,-.05,-5.6],[-3.9,-.16,-6.3]],.12,m.pipe);tube([[3.9,-.16,-7.6],[4.5,-.02,-7.6],[X+.5,-.02,-7.6]],.12,m.pipe);
  const pour=add(new T.CylinderGeometry(.075,.1,.62,14,1,true),new T.MeshStandardMaterial({color:0x5b3a1f,roughness:.15,transparent:true,opacity:.92}),-4.28,.06,.3);pour.castShadow=false;
  const g=seeds(130,5,77),blades=g.map(([a,b,c,d],i)=>{const side=i%5;return side<2?[(side?1:-1)*(4.85+a*.65),.004,Z0+.1+b*(Z1-Z0-.2),.6+c*.7]:[-4.7+a*9.4,.004,(side===2?B-.7:side===3?-5.9:Z0+.05)+b*.62,.55+c*.6]});sprout(scene,blades);
  if(N){N.sow(scene,'reed',.34,.62,g.slice(0,44).map(([a,b,c,d],i)=>[(i%2?1:-1)*(4.52-.2*a),-.24,B-.9-b*6.4,.7+c*.6]),2,.95);const palm=N.palm(1,{height:2.7,seed:4});for(const [x,z,k,a] of [[-5.05,-8.75,1,.4],[5.1,-5.6,.86,2]]){const t=add(palm,N.palmMaterial(1,{tone:.85}),x,0,z);t.scale.setScalar(k);t.rotation.y=a}}
  // Dirty water that runs over the bank in heavy rain.
  const run=add(metres(new T.PlaneGeometry(.9,3.6,8,24).rotateX(-Math.PI/2)),m.spill,5.12,.03,.2),fall=add(new T.PlaneGeometry(3.6,2.3,1,1),m.spill,X+.012,-1.12,.2);fall.rotation.y=Math.PI/2;run.castShadow=fall.castShadow=false;run.renderOrder=fall.renderOrder=3;
  const C=chemistry(scene,{h2o:60,o2:20,nh4:20,no3:10,bubble:120,ch4:150,co2:90,cod:120,granule:30,floc:30,steam:4,spark:4,fibre:4,oil:20},1.55,{detail:tier().detail}),S=seeds(150,7,31),W=seeds(100,6,57),dye=marker(scene);
  // Along the front pond, then through the two ponds behind it.
  const path=[[-4.1,-.35,.3],[-2,-1.0,.7],[1,-.9,.2],[3.4,-.5,-.6],[4,-.2,-2.2],[3.4,-.2,-3.4],[0,-.2,-4],[-3.6,-.2,-4.4],[-3.9,-.18,-6.4],[-2,-.2,-7.4],[1,-.2,-7.1],[3.9,-.2,-7.6]];
  w.glow=partGlow(scene);w.glows={land:[{box:[0,.02,(Z0+Z1)/2,X*2,.05,Z1-Z0]}],cost:[]};w.rain=rain(scene,X,Z0,Z1,m);
  w.update=(t,dt,st)=>{
   const up=st.rain*.21;face.position.y=LEVEL+up;water.scale.y=1;water.position.y=up*.5;m.spill.opacity=.9*smooth(band(st.rain,.72,1));second.position.y=-.22+up*.55;third.position.y=-.24+up*.55;m.scum.map.offset.set(t*.006,t*.002);m.green.map.offset.set(-t*.004,0);
   rafts.forEach(([a,b,c,d,e],i)=>{const x=((a+t*.004*(1+b))%1-.5)*2*(top-.3),k=Math.min(1,(top-.3-Math.abs(x))*3);o.position.set(x,LEVEL+up+.012,B+.25+c*(Z1-B-.45)+.05*Math.sin(t*.3+d*9));o.rotation.set(0,e*6+t*.03,0);o.scale.set((.1+.2*d)*k,.018+.014*e,(.08+.15*b)*k);o.updateMatrix();raft.setMatrixAt(i,o.matrix)});raft.instanceMatrix.needsUpdate=true;
   C.begin();const strong=st.gas,air=2.6+strong*1.5;
   S.forEach(([a,b,c,d,e,f],i)=>{const life=(a+t/(7+4*b))%1,x=(c-.5)*6.5,z=B+.25+d*(Z1-B-.4),y0=FLOOR+.42,surf=LEVEL+up,rise=.42;
    if(i>=95+strong*55)return;
    if(life<rise){const k=life/rise;C.put('bubble',x+.05*Math.sin(t*3+i),y0+(surf-y0)*k,z,.035+.035*k);C.put(i%3?'ch4':'co2',x+.05*Math.sin(t*3+i),y0+(surf-y0)*k,z,.034,t+i)}
    else{const k=(life-rise)/(1-rise);C.put(i%3?'ch4':'co2',x+.5*k+.1*Math.sin(t*.9+i),surf+air*k,z+.12*Math.sin(t*.7+i*2),.04*(1+strong*.55)*Math.min(1,k*9)*(1-smooth(band(k,.72,1))),t+i)}});
   W.forEach(([a,b,c,d,e],i)=>{const k=(a+t/38)%1,x=(k-.5)*2*(top-.6),y=FLOOR+.55+b*(LEVEL-FLOOR-.75);C.put(i%7===0?'nh4':i%5===0?'h2o':'cod',x,y+.05*Math.sin(t*.8+i),B+.2+c*(Z1-B-.3),.038*Math.min(1,k*12,(1-k)*12)*(i%5&&i%7?1-.45*k:1),t*.7+i)});
   C.end();dye.along(path,st.time?Math.min(1,st.age/17):-1,t)
  };
  return w
 }
 function uasbWorld(){
  const w=stage(),{scene,add,land,turf,tube,m}=w,x0=-3.75,x1=3.6,z0=-3.5,z1=2.15,gx=(x0+x1)/2,gz=(z0+z1)/2;w.sun.target.position.set(0,.6,-.6);w.sun.position.set(-6,11.6,8.4);
  land(x0,x1,z0,z1,DEEP,0);turf(x0,x1,z0,z1);add(metres(new T.BoxGeometry(x1-x0-.7,.12,z1-z0-.7).translate(gx,.033,gz)),m.slab);
  const want=/^(shell-A|shell-B|glassrail-B|glass-glass|feed-B|gas-B|u2-C|u2-D|u3-C|u3-D|rotor-D|f2-C)$/;let rotor=null,real=false,glassUsed=false;
  main.traverse(o=>{if(!o.isMesh||!want.test(o.name)||(o.name==='glass-glass'&&(glassUsed||o.position.x>-1||o.parent===main)))return;const c=new T.Mesh(o.geometry,o.material);c.position.copy(o.position);c.castShadow=o.castShadow;c.receiveShadow=o.receiveShadow;c.renderOrder=o.renderOrder;scene.add(c);if(o.name==='rotor-D')rotor=c;if(o.name==='glass-glass')glassUsed=true;if(o.name==='shell-A')real=true});
  const X=-1.4;
  if(!real){const s=new T.MeshStandardMaterial({color:0x4f8279,roughness:.42,metalness:.4,side:T.DoubleSide});add(new T.CylinderGeometry(1.25,1.25,3.45,72,1,true,Math.PI*.45,Math.PI*1.26),s,X,2.01,0);add(new T.CylinderGeometry(.43,1.27,.35,60),s,X,3.85,0);add(new T.CylinderGeometry(1.19,1.19,.49,60),m.sludge,X,.65,0);for(const h of [-.55,0,.55]){const c=add(new T.CylinderGeometry(.1,.33,.46,32),s,X+h,2.82,.05);c.scale.z=1.9}tube([[X,4.05,0],[X,4.16,-1.5],[-.46,4.0,-1.55],[-.46,1,-1.6],[-.46,.8,-2.2]],.077,new T.MeshStandardMaterial({color:0xd99a35,roughness:.4}));tube([[X+1.17,3.35,0],[.2,3.35,0],[.2,1.18,0],[.78,1.18,0]],.1,m.pipe);land(.5,3.1,-.7,1.7,.09,.3)}
  // Loose grains on the bed, water, and the lamp that the engine lights.
  const grain=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.42}),420),o=new T.Object3D(),shade=new T.Color();seeds(420,7,23).forEach(([a,b,c,d,e,f,g],i)=>{const r=Math.sqrt(a)*1.14,h=b*6.283;o.position.set(X+r*Math.cos(h),.885+c*c*.16,r*Math.sin(h));o.rotation.set(d*6,e*6,f*6);o.scale.setScalar(.028+g*g*.055);o.updateMatrix();grain.setMatrixAt(i,o.matrix);grain.setColorAt(i,shade.setHSL(.07,.4,.03+d*.07))});grain.receiveShadow=true;scene.add(grain);
  liquidSurface(scene,{x:X,y:3.38,z:0,r:1.2,color:0x4c4a30,opacity:.44});liquidVolume(scene,{x:X,y:2.14,z:0,r:1.18,h:2.48,color:0x4a4a2e,opacity:.2});liquidVolume(scene,{x:X,y:1.2,z:0,r:1.16,h:.62,color:0x3a2415,opacity:.34});
  liquidSurface(scene,{x:1.8,y:.965,z:.5,w:2.55,d:2.2,color:0x7c8c5c,opacity:.6,calm:.6,rows:[-.28,.4,1.08]});liquidVolume(scene,{x:1.8,y:.64,z:.5,w:2.55,h:.64,d:2.2,color:0x6e7f50,opacity:.24});
  tube([[2.9,.09,-2.75],[2.9,1.9,-2.75],[2.78,2.12,-2.68],[2.5,2.16,-2.55]],.035,m.post);const bulbMat=new T.MeshStandardMaterial({color:0xfff2c8,emissive:0xffd36a,emissiveIntensity:.4,roughness:.3}),bulb=add(new T.SphereGeometry(.105,24,16),bulbMat,2.45,2.06,-2.53);bulb.castShadow=false;
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(draw(128,(g,s)=>{const G=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);G.addColorStop(0,'rgba(255,222,130,.9)');G.addColorStop(.3,'rgba(255,205,90,.32)');G.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=G;g.fillRect(0,0,s,s)})),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));halo.position.copy(bulb.position);halo.scale.setScalar(1.5);scene.add(halo);
  sprout(scene,seeds(70,4,88).map(([a,b,c],i)=>{const s=i%4;return s===0?[x0+.05+a*.25,.004,z0+b*(z1-z0),.5+c*.6]:s===1?[x1-.3+a*.25,.004,z0+b*(z1-z0),.5+c*.6]:s===2?[x0+a*(x1-x0),.004,z0+.05+b*.25,.55+c*.6]:[x0+a*(x1-x0),.004,z1-.3+b*.25,.45+c*.4]}));
  const C=chemistry(scene,{h2o:120,bubble:190,ch4:130,co2:80,cod:90,o2:90,acetate:4,granule:40,floc:30,nh4:20,no3:20,steam:4,spark:20,fibre:4,oil:4},1.3,{detail:tier().detail}),S=seeds(90,7,17),U=seeds(90,6,37),A=seeds(70,5,71),dye=marker(scene),v=[0,0,0];
  const gas=[[X,3.4,.05],[X,4.16,0],[X,4.16,-1.55],[-.46,4.16,-1.55],[-.46,.96,-1.55],[-.46,.9,-2.1]],path=[[-3.3,.57,.91],[X,.57,.91],[X,.6,.45],[X-.25,.9,.6],[X-.25,1.9,.75],[X,2.95,.95],[X+.8,3.38,.4],[-.2,3.35,0],[.2,3.3,0],[.2,1.18,0],[.8,1.1,0],[1.4,.8,.9],[2.3,.8,1.1],[3.0,.8,.5]];
  w.glow=partGlow(scene);w.glows={land:[{box:[gx,.03,gz,x1-x0,.05,z1-z0]}],cost:[{box:[-.4,.55,-2.18,1.95,.95,1.05]},{cyl:[X,2.05,0,1.28,3.4]},{box:[1.8,.68,.5,2.6,.82,2.24]}],gas:[-.55,0,.55].map(h=>({cyl:[X+h,2.82,.05,.35,.5,.12],sx:1.7}))};w.rain=rain(scene,3.7,z0,z1,m,gx);
  w.update=(t,dt,st)=>{
   if(rotor)rotor.rotation.x=t*(2+st.gas*3);const on=.5+.5*st.gas;bulbMat.emissiveIntensity=(.6+3.2*st.gas)*(.96+.04*Math.sin(t*17));halo.material.opacity=.15+.75*st.gas;
   C.begin();const strong=st.gas;
   S.forEach(([a,b,c,d,e],i)=>{if(i>=60+strong*30)return;const f=(a+t/8)%1,h=[-.55,0,.55][i%3],r=Math.sqrt(b)*1.0,q=c*6.283,bx=X+r*Math.cos(q),bz=r*Math.sin(q),kind=i%3?'ch4':'co2';
    if(f<.62){const k=smooth(f/.62),x=bx+(X+h-bx)*k,y=.95+1.7*k,z=bz+(.05+(d-.5)*.7-bz)*k;C.put('bubble',x,y,z,.05+.028*k);C.put(kind,x,y,z,.034,t+i)}
    else if(f<.7){const k=(f-.62)/.08;C.put(kind,X+h,2.65+.75*k,.05,.034,t+i)}
    else{lerpPath(gas,(f-.7)/.3,v);C.put(kind,v[0]+.02*Math.sin(i),v[1]+(st.gas>.3?.13:0),v[2],.03+.022*strong*(st.gas>.3?1:0),t+i)}});
   U.forEach(([a,b,c,d],i)=>{const f=(a+t/13)%1,r=Math.sqrt(b)*1.05,q=c*6.283+f;let x=X+r*Math.cos(q),z=r*Math.sin(q),y=.95+2.4*f;C.put(i%3?'h2o':i%2?'cod':'nh4',x,y,z,.036*Math.min(1,f*10,(1-f)*10)*(i%3===0?1-.6*f:1),t+i)});
   A.forEach(([a,b,c,d],i)=>{const f=(a+t/1.9)%1,z=[-.28,.4,1.08][i%3]+(c-.5)*.08,x=.75+b*2.2;C.put('bubble',x+.02*Math.sin(t*6+i),.55+.4*f,z,.026+.02*f);if(i%2)C.put('o2',x,.55+.4*f,z,.026,t*2+i);if(i<16)C.put('floc',.8+((b+t*.02)%1)*2.1,.64+.2*Math.sin(t*.6+i),-.4+d*1.8,.05,t*.4+i)});
   if(strong>.3)for(let i=0;i<7;i++){const f=(i/7+t*.5)%1;lerpPath([[.42,.62,-2.42],[.9,.9,-2.75],[2.9,1.1,-2.8],[2.9,1.95,-2.75],[2.5,2.1,-2.55]],f,v);C.put('spark',...v,.026,t*6+i)}
   C.end();dye.along(path,st.time?Math.min(1,st.age/5.2):-1,t)
  };
  return w
 }
 // A bright dot with a tail that follows the water.
 function marker(scene){
  const n=16,m=new T.InstancedMesh(new T.SphereGeometry(.13,20,14),new T.MeshBasicMaterial({color:0xd9ff6a,transparent:true,opacity:.92,depthTest:false,toneMapped:false}),n),o=new T.Object3D(),v=[0,0,0];m.renderOrder=9;m.frustumCulled=false;m.visible=false;scene.add(m);
  return {along(path,k,t){m.visible=k>=0;if(k<0)return;for(let i=0;i<n;i++){lerpPath(path,Math.max(0,k-i*.012),v);o.position.set(...v);o.scale.setScalar(i?Math.max(.12,.62-i*.034):1.1+.1*Math.sin(t*6));o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}}
 }
 function rain(scene,X,z0,z1,m,cx=0){
  const n=520,p=new Float32Array(n*6),s=seeds(n,3,9),g=new T.BufferGeometry(),line=new T.LineSegments(g,new T.LineBasicMaterial({color:0xcfe9f5,transparent:true,opacity:.5}));g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));line.frustumCulled=false;line.visible=false;scene.add(line);
  return (t,k)=>{line.visible=k>.02;if(!line.visible)return;line.material.opacity=.5*k;s.forEach(([a,b,c],i)=>{const y=6.4*(1-((c+t*1.7)%1))-.1,x=cx+(a-.5)*2*X,z=z0+b*(z1-z0);p.set([x,y,z,x+.02,y+.34,z],i*6)});g.attributes.position.needsUpdate=true}
 }

 /* ---------- the panel ---------- */
 const state={gas:0,rain:0,time:false,age:0};
 const add=(text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;nav.append(b);return b};
 function show(focus){
  button.textContent=pick('Compare two systems|Banding dua sistem');ui.setAttribute('aria-label',button.textContent);if(ui.hidden&&ui.dataset.ready)return;ui.dataset.ready='1';
  const s=topics[topic],answered=answers[topic]!==undefined,tabs=q('.tabs'),table=q('table');q('[data-close]').textContent=pick('Close|Tutup');nav.replaceChildren();tabs.replaceChildren();
  topics.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=pick(x.name);b.setAttribute('aria-pressed',!finished&&i===topic);if(answers[i]!==undefined)b.classList.add('seen');b.onclick=()=>pickTopic(i);tabs.append(b)});
  halves.forEach((h,i)=>{h.querySelector('b').textContent=pick(SIDES[i].name);h.querySelector('p').textContent=!finished&&answered&&!busy?pick(s.say[i]):'';h.querySelector('i').hidden=!(state.time&&!finished)});
  table.hidden=!finished;tabs.hidden=busy;
  if(busy){q('header b').textContent=pick('Compare two systems|Banding dua sistem');q('.text').textContent=pick('Getting both systems ready…|Menyediakan kedua-dua sistem…');say.textContent='';return}
  if(finished){
   const right=topics.filter((x,i)=>answers[i]===x.right).length;q('header b').textContent=pick('No system is best for every mill|Tiada sistem yang terbaik untuk semua kilang');
   q('.text').textContent=pick(`You predicted ${right} of ${topics.length} correctly. A mill chooses by its land, money and workers.|Ramalan anda betul ${right} daripada ${topics.length}. Kilang memilih mengikut tanah, wang dan pekerja yang ada.`);say.textContent='';
   const cells=table.querySelectorAll('th');cells[1].textContent=pick(SIDES[0].name);cells[2].textContent=pick(SIDES[1].name);
   table.querySelector('tbody').innerHTML=topics.map(x=>`<tr><th scope="row">${pick(x.name)}</th>${[0,1].map(i=>`<td${x.better===i?' class="good"':''}>${pick(x.row[i])}</td>`).join('')}</tr>`).join('');
   add('Compare again|Banding semula',()=>{answers=[];finished=false;pickTopic(0)},'go')
  }else{
   q('header b').textContent=pick(s.q);
   if(answered){const ok=answers[topic]===s.right;say.dataset.good=ok;say.textContent=pick(ok?'Correct.|Betul.':`Look again: the answer is ${pick(SIDES[s.right].name,false).toLowerCase()}.|Lihat semula: jawapannya ${pick(SIDES[s.right].name,true).replace(/^K/,'k').replace(/^R/,'r')}.`)+' '+pick(s.why);q('.text').textContent='';
    const left=topics.findIndex((_,i)=>answers[i]===undefined);add(left<0?'See the summary|Lihat rumusan':'Next question|Soalan seterusnya',()=>left<0?finish():pickTopic(left),'go')}
   else{say.textContent='';q('.text').textContent=pick('Make a prediction. Tap a system in the picture or here.|Buat ramalan. Tekan satu sistem dalam gambar atau di sini.');SIDES.forEach((x,i)=>{add(x.name,()=>answer(i)).dataset.side=i})}
  }
  if(focus)(nav.querySelector('.go')||nav.querySelector('button')||q('.body')).focus({preventScroll:true})
 }
 function apply(){const s=topics[topic],on=!finished&&answers[topic]!==undefined;shown=on?s.id:null;state.time=shown==='time';state.age=0;worlds?.forEach((w,i)=>{w.goal=(AIM[shown||'rest'])[i];w.glow.show(shown&&w.glows[shown]||[])})}
 function pickTopic(i){topic=i;finished=false;apply();fx.ui();show(true)}
 function answer(i){if(finished||busy||answers[topic]!==undefined)return;answers[topic]=i;i===topics[topic].right?fx.success():fx.drop();apply();show(true)}
 function finish(){finished=true;keep('versus',topics.filter((x,i)=>answers[i]===x.right).length,topics.length);apply();fx.success();show(true)}
 async function open(from,then){
  if(active||busy)return;opener=from||button;after=then;
  if(visitor.isWalking())visitor.setMode('orbit');view.dispatchEvent(new CustomEvent('guide-open',{detail:'versus'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  ui.hidden=false;view.classList.add('in-guide','in-look','in-versus');button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});answers=[];finished=false;topic=0;turn=.24;tilt=0;
  if(!worlds){
   busy=true;show();
   try{await nextFrame();for(const _ of paintMaps())await nextFrame();materials();await nextFrame();const a=pondWorld();await nextFrame();const b=uasbWorld();await nextFrame();
    for(const w of [a,b]){w.goal=AIM.rest[w===a?0:1];w.now={at:new T.Vector3(...w.goal.at),dist:w.goal.dist,pitch:w.goal.pitch};w.update(0,0,state);w.glow.prepare(Object.values(w.glows).flat());await Promise.race([readyBeside(renderer,w.scene,w.camera),new Promise(r=>setTimeout(r,15e3))])}
    worlds=[a,b]}
   catch(e){console.warn('Comparison not built',e);busy=false;close();return}
   busy=false;if(ui.hidden)return
  }
  active=true;over.hidden=false;dirty=2;apply();worlds.forEach(w=>{w.now.at.set(...w.goal.at);w.now.dist=w.goal.dist;w.now.pitch=w.goal.pitch});show(true);fx.ui()
 }
 function close(back=true){if(ui.hidden)return;ui.hidden=over.hidden=true;active=false;drag=null;view.classList.remove('in-guide','in-look','in-versus');button.setAttribute('aria-pressed','false');renderer.shadowMap.needsUpdate=true;if(back!==false){after?.();const to=opener?.isConnected?opener:button;let n=40;const give=()=>{if(to.offsetParent)to.focus({preventScroll:true});else if(n--)requestAnimationFrame(give)};give()/* the ponds need a moment to come back */}after=null}
 const clearRect=(w,h)=>{renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)};
 function render(dt,w,h){
  clock+=dt;state.age+=dt;liquidClock.value=clock;wind.value=clock;const k=1-Math.exp(-dt*(calm.matches?60:4.2)),slow=1-Math.exp(-dt*1.5);
  state.gas+=((shown==='gas'?1:0)-state.gas)*slow;state.rain+=((shown==='rain'?1:0)-state.rain)*(shown==='rain'?1-Math.exp(-dt*.75):slow);
  const hide=ui.offsetHeight+10,over=shown?96:46;cover+=(hide-cover)*(cover?k:1);head+=(over-head)*k;const free=Math.max(.34,1-(cover+head)/h),hw=Math.floor(w/2);
  renderer.setScissorTest(true);
  try{drawSmooth(renderer,()=>worlds.forEach((o,i)=>{
   o.now.at.lerp(v3.set(...o.goal.at),k);o.now.dist+=(o.goal.dist-o.now.dist)*k;o.now.pitch+=(o.goal.pitch-o.now.pitch)*k;
   const cam=o.camera,wide=i?w-hw:hw,aspect=wide/(h*free),d=o.now.dist*Math.max(1,(shown==='land'?1.02:i?1.02:1.62)/aspect)/Math.min(1,free*1.22),p=T.MathUtils.clamp(o.now.pitch+tilt,.06,1.35);
   cam.aspect=wide/h;cam.setViewOffset(wide,h,0,(cover-head)/2,wide,h);cam.position.set(o.now.at.x+d*Math.cos(p)*Math.sin(turn),o.now.at.y+d*Math.sin(p),o.now.at.z+d*Math.cos(p)*Math.cos(turn));cam.lookAt(o.now.at);
   o.update(clock,dt,state);o.rain(clock,state.rain);o.glow.step(clock);
   if(dirty)renderer.shadowMap.needsUpdate=true;
   part(renderer,i?hw:0,0,wide,h);renderer.render(o.scene,cam);
   if(state.time)halves[i].lastElementChild.style.setProperty('--k',Math.min(1,state.age/(i?5.2:17)).toFixed(3))
  }))}finally{clearRect(w,h)}
  if(dirty)dirty--
 }
 const v3=new T.Vector3();
 /* While open, the picture belongs to this tool: drag turns both blocks, a tap picks a side. */
 for(const kind of ['pointerdown','pointermove','pointerup','pointercancel','wheel','keydown'])canvas.addEventListener(kind,e=>{
  if(!active)return;e.stopImmediatePropagation();
  if(kind==='pointerdown'){canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,far:0}}
  if(kind==='pointermove'&&drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far+=Math.abs(dx)+Math.abs(dy);turn=T.MathUtils.clamp(turn-dx*.007,-.95,.95);tilt=T.MathUtils.clamp(tilt+dy*.005,-.3,.5);drag.x=e.clientX;drag.y=e.clientY}
  if(kind==='pointerup'){if(drag&&drag.far<6){const r=canvas.getBoundingClientRect();answer(e.clientX-r.left<r.width/2?0:1)}drag=null}
  if(kind==='pointercancel')drag=null;
  if(kind==='keydown'){const f={ArrowLeft:()=>turn=Math.max(-.95,turn-.12),ArrowRight:()=>turn=Math.min(.95,turn+.12),ArrowUp:()=>tilt=Math.min(.5,tilt+.08),ArrowDown:()=>tilt=Math.max(-.3,tilt-.08),Escape:close}[e.key];if(f){e.preventDefault();f()}}
 },{capture:true,passive:kind==='wheel'});
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='versus')close(false)});
 addEventListener('pome-lang',()=>show());show();
 return {button,open,close,render,get active(){return active},get busy(){return busy},get worlds(){return worlds},state,answer,pickTopic,get topic(){return topic},get finished(){return finished}}
}
