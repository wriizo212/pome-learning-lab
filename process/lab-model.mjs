import {whole,inParts} from './build-steps.mjs?v=lab101';
import recordsMesh from './records-mesh.mjs?v=lab49';
import lightMesh from './light-mesh.mjs?v=lab49';
import {housing} from './light-model.mjs?v=lab60';
import {receptionModel} from './reception-model.mjs?v=lab101';
import * as T from './three.module.min.js';
import {put,repaint,word} from './board.mjs?v=lab78';
import {slotAngle} from './rotor-lesson.mjs?v=lab44';
import optics from './scope-mesh.mjs?v=lab43';
import meterMesh from './instrument-mesh.mjs?v=lab42';
import {finish as baked} from './asset.mjs?v=lab114';
import {stations,names,X,Y,Z,doorway} from './lab-plan.mjs?v=lab99';
import {underRoof,roomShade,shadedBox,contacts} from './surfaces.mjs?v=lab58';

// Batch by surface finish and room, not by object. Only doors, operator,
// sample probes, status displays and the centrifuge rotor need live transforms.
const teal=0x116a68,navy=0x142e37,ink=0x142028,steel=0x93a9b0,white=0xe6e8dc,slate=0x455960;
const aqua=0x68ced1,amber=0xffad43,cyan=0xbaf6ee;
const unitBox=new T.BoxGeometry(),unitCyl=new T.CylinderGeometry(.5,.5,1,16);
const bulb=new T.SphereGeometry(.5,12,8),color=new T.Color(),xform=new T.Object3D();
const normal=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
function unpack(str){return new Int16Array(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer)}
function instrument(mesh=meterMesh){
 return Object.entries(mesh).map(([name,[verts,faces]])=>{
  const raw=unpack(verts),pos=[],norm=[],geo=new T.BufferGeometry();
  for(let k=0;k<raw.length;k+=6){
   for(let j=0;j<3;j++){pos.push(raw[k+j]/1e5);norm.push(raw[k+j+3]/32000)}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setIndex(new T.BufferAttribute(Uint16Array.from(unpack(faces)),1));
  return [name,geo]
 })
}
function texture(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 // Ordinary memory: a GPU canvas stalls a frame when it is copied into WebGL.
 const c=cv.getContext('2d',{willReadFrequently:true});draw(c,w,h);
 const tex=repaint(new T.CanvasTexture(cv),()=>{c.save();draw(c,w,h);c.restore()});
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function print(ctx,text,x,y,size,col='#ffffff',weight=700,font='Arial'){
 ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=col;put(ctx,text,x,y,ctx.textAlign==='center'?0:ctx.canvas?.width-x-14)
}
function panel(parent,x,y,z,w,h,tex,angle=Math.PI){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 m.position.set(x,y,z);m.rotation.y=angle;parent.add(m);return m
}
const precisionRing=new T.CylinderGeometry(.5,.5,1,56);
function finish(parent,materials,partition=false){
 const bins={};
 function add(geo,c,x,y,z,w,h,d,m=0,rx=0,ry=0,rz=0){
  // Separate heavy, widely spaced groups so a camera looking out through
  // the entrance can reject the entire back counter, including its instruments.
  const zone=!partition?0:z>5.08?1:x>2.4?2:x< -2.4?(z<2?3:4):0;
  const {ps,ns,cs,idx}=bins[m+zone*4]??={ps:[],ns:[],cs:[],idx:[]};
  xform.position.set(x,y,z);xform.scale.set(w,h,d);xform.rotation.set(rx,ry,rz);xform.updateMatrix();
  normal.getNormalMatrix(xform.matrix);color.setHex(c);
  const start=ps.length/3,{position,normal:nrm}=geo.attributes;
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(xform.matrix);ps.push(p.x,p.y,p.z);
   n.fromBufferAttribute(nrm,i).applyNormalMatrix(normal);ns.push(n.x,n.y,n.z);
   const shade=m===2?1:(1-.16*Math.max(0,-n.y)-.15*Math.max(0,1-p.y*2))*(partition?roomShade(p.x,p.y,p.z):1);
   cs.push(color.r*shade,color.g*shade,color.b*shade)
  }
  for(const j of geo.index.array)idx.push(j+start)
 }
 const box=(...args)=>add(partition&&args[7]!==2&&shadedBox(args[4],args[5],args[6])||unitBox,...args);
 const cyl=(c,x,y,z,d,h,m,rx,rz)=>add(d>=.35?precisionRing:unitCyl,c,x,y,z,d,h,d,m,rx,0,rz);
 function bake(){
  for(const [id,bin] of Object.entries(bins)){
   const {ps,ns,cs,idx}=bin,g=new T.BufferGeometry();g.setIndex(idx);
   for(const [key,data] of [['position',ps],['normal',ns],['color',cs]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
   g.computeBoundingSphere();const mesh=new T.Mesh(g,materials[id%4]);mesh.updateMatrix();mesh.matrixAutoUpdate=false;parent.add(mesh)
  }
 }
 return {box,cyl,add,bake}
}
function floorMap(){
 return texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#7c9595';c.fillRect(0,0,w,h);
  for(let y=0;y<10;y++)for(let x=0;x<12;x++){
   const b=179+((x*7+y*3)%8);
   c.fillStyle='rgb('+b+','+(b+11)+','+(b+9)+')';c.fillRect(x*w/12+1,y*h/10+1,w/12-1,h/10-1)
  }
  let seed=37;function rand(){return (seed=seed*16807%2147483647)/2147483647}
  for(let i=0;i<45000;i++){c.fillStyle=i%2?'#faffff42':'#24484838';c.fillRect(rand()*1024,rand()*1024,1+rand(),1+rand())}
  // Soft contact occlusion around toe kicks and columns.
  for(const [x,y,r] of [[0,0,150],[1024,0,150],[0,1024,177]]){
   const g=c.createLinearGradient(x,y,x?1024-r:y?0:r,y?1024-r:0);
   g.addColorStop(0,'#0a272dfc');g.addColorStop(.57,'#0a272d90');g.addColorStop(1,'#0a272d00');
   c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  // Shadows where the two stools stand (2.538, 1.52 and 3.65 in room metres).
  for(const z of [1.52,3.65]){
   const x=512-2.538/7.1*1024,y=512+(z-2.95)/5.89*1024;
   const g=c.createRadialGradient(x,y,6,x,y,46);g.addColorStop(0,'#0a272de0');g.addColorStop(.45,'#0a272d88');g.addColorStop(1,'#0a272d00');
   c.fillStyle=g;c.fillRect(x-50,y-50,100,100)
  }
  for(let i=0;i<3;i++){
   const x=512+(i-1)*279;
   c.strokeStyle=['#167871','#946224','#175b70'][i];c.lineWidth=6;c.beginPath();c.roundRect(x-107,704,214,135,11);c.stroke();
   c.save();c.textAlign='center';c.translate(x,768);c.scale(1,-1);print(c,'0'+(i+1),0,20,64,c.strokeStyle);c.restore()
  }
  c.fillStyle='#216461';for(let y=125;y<590;y+=88){c.beginPath();c.moveTo(481,y);c.lineTo(512,y+30);c.lineTo(543,y);c.lineTo(543,y+14);c.lineTo(512,y+44);c.lineTo(481,y+14);c.fill()}
 })
}
// front: the model of the outside made in Blender (tools/lab/labset.py). Without it the plain boxes stand there.
function* labModelParts(scene,light=null,front=null){
 const mats=[new T.MeshStandardMaterial({vertexColors:true,roughness:.64}),new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.28}),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),new T.MeshStandardMaterial({vertexColors:true,roughness:.14,transparent:true,opacity:.28,depthWrite:false,forceSinglePass:true})];
 yield 2;
 const root=new T.Group();root.name='Water quality laboratory';root.position.set(X,Y,Z);scene.add(root);
 yield 3;
 const group=()=>{const g=new T.Group();root.add(g);return g};
 yield 4;
 const room=group(),shell=group(),doors=[group(),group()],probes=[],screens=[];
 // Outdoor walls keep the sky reflection. Everything indoors reflects the room.
 yield 6;
 const skin=finish(shell,mats.map(m=>m.clone())),B=skin.box;
 yield 7;
 if(light){
  Object.assign(mats[0],{envMap:light,envMapIntensity:.68,roughness:.38});
  Object.assign(mats[1],{envMap:light,envMapIntensity:.95,metalness:.86,roughness:.27});
  underRoof(mats[0]);underRoof(mats[1]);;
  Object.assign(mats[3],{envMap:light,envMapIntensity:1.25,roughness:.05})
 }
 yield 13;
 const wall=0xa8bdb7;
 // Insulated outer envelope, weather seals, aluminium roof and horizontal rainscreen.
 yield 15;
 B(slate,0,-.079,2.94,7.39,.15,6.08);
 yield 16;
 B(white,0,2.52,2.94,7.59,.16,6.24);
 yield 17;
 if(front){const m=new T.Mesh(front.shapes['lab-L'],baked(front.maps.l,{repeat:33}));m.name='lab-front';m.receiveShadow=true;m.userData.front=true;shell.add(m)}
 else B(navy,0,2.6,2.94,7.63,.06,6.28);
 yield 18;
 B(wall,0,1.22,5.9,7.27,2.44,.12);
 yield 19;
 for(const side of [-1,1]){
  B(wall,side*3.6,1.22,2.94,.12,2.44,5.88);
  B(teal,side*2.28,1.22,0,2.68,2.44,.12);
  B(navy,side*.98,1,0,.09,2,.19,1);
  if(!front){
  B(amber,side*1.05,.78,-.09,.033,1.51,.04,2);
  for(let i=0;i<12;i++)B(0x23575a,side*(1.25+i*.194),1.17,-.071,.043,2.31,.05);
  for(let i=0;i<7;i++)B(teal,side*3.67,1.16,.4+i*.84,.06,2.33,.045);
  B(navy,side*3.65,.24,2.95,.09,.48,6.02);
  B(navy,side*1.79,1.05,-.13,.15,.22,.09);
  B(cyan,side*1.79,1.05,-.18,.09,.14,.018,2);
  B(steel,side*1.33,.31,-.59,.08,.63,.08,1);
  B(amber,side*1.33,.58,-.59,.09,.11,.09)
  }
  const leaf=finish(doors[side===1?1:0],mats);
  leaf.box(navy,0,.97,0,.947,1.94,.053);
  leaf.box(0x327277,0,1.11,-.027,.841,1.45,.016);
  leaf.box(0x327277,0,1.11,.027,.841,1.45,.016);
  for(const f of [-1,1]){
   leaf.box(white,0,.92,f*.039,.854,.064,.008,2);
   leaf.box(amber,-side*.426,.98,f*.039,.021,1.86,.012,2);
   leaf.box(steel,-side*.32,.87,f*.072,.025,.38,.055,1)
  }
  leaf.bake();
  // Dark glass that shows the sky and the yard.
  if(front){const g=new T.Mesh(new T.PlaneGeometry(.841,1.45),new T.MeshStandardMaterial({color:0x16383d,roughness:.06,metalness:.35,envMapIntensity:1.5}));g.position.set(0,1.11,-.0365);g.rotation.y=Math.PI;doors[side===1?1:0].add(g)}
 }
 yield 42;
 B(teal,0,2.194,0,1.98,.51,.14);
 yield 43;
 if(!front)B(navy,0,1.954,0,2.1,.078,.26);
 yield 44;
 B(0x72ffd9,front?-.2:0,front?1.992:1.965,front?-.223:-.141,.145,.021,.012,2);
 yield 45;
 if(front)B(cyan,0,2.40,-.985,4.65,.012,.03,2);else{B(slate,0,2.441,-.36,5.5,.11,.91,1);B(cyan,0,2.376,-.72,4.65,.014,.042,2)}
 yield 46;
 if(!front)B(0x6a817f,0,.003,-.916,2.46,.014,1.83);
 yield 47;
 for(const s of [-1,1])B(amber,s*1.097,.012,-.86,.032,.006,1.74);
 yield 48;
 for(let i=0;i<6;i++)B(white,0,.013,-2.05-.42*i,1.32,.012,.185);
 yield 49;
 panel(shell,0,front?2.215:2.185,front?-.128:-.087,2.72,.335,texture(1024,128,c=>{
  c.fillStyle='#092e33';c.fillRect(0,0,1024,128);c.fillStyle='#acf1bb';c.fillRect(12,12,108,104);
  print(c,'01',28,89,66,'#0d393e');print(c,'WATER QUALITY LAB',158,91,76)
 }));
 yield 53;
 panel(shell,2.62,front?1.58:1.14,front?-.118:-.106,1.15,.69,texture(512,304,c=>{
  c.fillStyle='#f4f6e6';c.fillRect(0,0,512,304);print(c,'POME  /  LAB',30,64,44,'#105854');
  print(c,'Sample reception',30,149,47,'#17343d');print(c,'PPE required',30,226,41,'#375b59');
  c.fillStyle='#eeaf32';c.fillRect(0,278,512,26)
 }));
 yield 58;
 skin.bake();
 yield 59;
 const {box,cyl,add,bake}=finish(room,mats,true);
 yield 60;
 const floor=panel(room,0,.008,2.95,7.1,5.89,floorMap(),Math.PI);
 yield 61;
 floor.rotation.order='YXZ';floor.rotation.x=-Math.PI/2;floor.material.map.repeat.y=-1;floor.material.map.offset.y=1;
 // Polished tiles: the ceiling lights glide over them as the visitor walks.
 yield 63;
 if(light)floor.material=underRoof(new T.MeshStandardMaterial({map:floor.material.map,color:0x9fa9a6,roughness:.24,metalness:.05,envMap:light,envMapIntensity:.8}),.3,0);
 // Shadow lines, resin splash guards and recessed luminaires.
 yield 65;
 for(const side of [-1,1]){
  box(white,side*3.53,1.26,2.95,.045,2.45,5.8);
  box(teal,side*3.5,.52,2.95,.045,1.03,5.8);
  box(slate,side*3.49,.061,2.95,.052,.116,5.8);
  box(navy,side*2.27,1.2,.084,2.6,2.4,.06);
  box(teal,side*2.27,1.25,.12,2.5,2.21,.021);
  box(steel,side*1.92,1.1,.15,.84,.09,.08,1);
  for(let i=0;i<3;i++){
   box(steel,side*1.48,2.406,1+i*1.93,1.57,.063,.44,1);
   box(0xf5fff9,side*1.48,2.369,1+i*1.93,1.48,.021,.36,2)
  }
 }
 yield 77;
 panel(room,0,2.153,.109,1.24,.29,texture(512,124,c=>{c.fillStyle='#008361';c.fillRect(0,0,512,124);print(c,'EXIT   /   PLANT',38,84,59)}),0);
 yield 78;
 for(let i=0;i<=10;i++)box(steel,0,2.425,i*.57,7.05,.02,.016);
 yield 79;
 for(let i=0;i<12;i++)box(steel,-3.31+i*.6,2.425,2.95,.016,.02,5.8);
 yield 80;
 for(let i=0;i<3;i++){
  const x=(i-1)*.087;cyl([steel,teal,amber][i],x,2.29,2.95,.053,5.82,1,Math.PI/2)
 }
 yield 83;
 for(let i=0;i<6;i++)box(navy,0,2.244,.5+i*.96,.39,.025,.064);
 // Back counter and three numbered instrument bays.
 yield 85;
 box(ink,0,.263,5.49,6.94,.49,.598);
 yield 86;
 box(navy,0,.557,5.47,6.99,.078,.703);
 yield 87;
 box(steel,0,.596,5.124,6.99,.012,.018,1);
 yield 88;
 for(let i=-5;i<=5;i++){
  box(i%3===0?teal:0xb9cfca,i*.61,.292,5.166,.597,.447,.039);
  box(steel,i*.61,.436,5.126,.224,.024,.043,1)
 }
 yield 92;
 box(navy,0,1.657,5.792,7.06,1.625,.079);
 yield 93;
 box(0xbfd6d4,0,1.037,5.736,7.06,.862,.05);
 yield 94;
 for(let j=0;j<20;j++)box(steel,(j-9.5)*.35,1.03,5.702,.004,.846,.006);
 yield 95;
 for(let j=0;j<5;j++)box(steel,0,.712+.17*j,5.702,7,.005,.006);
 yield 96;
 box(teal,0,1.97,5.62,7.06,.938,.26);
 yield 97;
 box(0xfaffec,0,1.482,5.57,6.71,.027,.099,2);
 yield 98;
 panel(room,0,2.055,5.471,5.92,.38,texture(2048,128,c=>{
  c.fillStyle='#103e43';c.fillRect(0,0,2048,128);
  print(c,'WATER QUALITY',48,91,85);print(c,'/    ANALYTICAL  LABORATORY',852,86,52,'#9ce8d8');
  print(c,'L 01',1800,92,76,'#f4bc5a')
 }));
 yield 103;
 const meter=instrument();
 yield 104;
 function vial(x,y,z,h,d,tint){
  cyl(0xc8ffff,x,y+h*.46,z,d,h*.92,3);cyl(tint,x,y+h*.34,z,d*.91,h*.66);
  cyl(white,x,y+h*.55,z,d*1.02,h*.25);cyl(navy,x,y+h*.55,z,d*1.023,h*.051);
  cyl(steel,x,y+h*.92,z,d*.63,h*.09,1);cyl(tint,x,y+h,z,d*.8,h*.103)
 }
 // Shadow falloff below the overhead cabinets, bonded rubber bench pads,
 // and a brushed steel kickplate catch the light around each instrument.
 yield 111;
 const shadowTex=texture(128,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'rgba(7,37,42,.55)');g.addColorStop(.35,'rgba(7,37,42,.045)');
  g.addColorStop(.8,'rgba(7,37,42,0)');g.addColorStop(1,'rgba(7,37,42,.33)');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 yield 117;
 const shadow=panel(room,0,1.04,5.696,6.98,.884,shadowTex);
 yield 118;
 shadow.material.transparent=true;shadow.material.depthWrite=false;
 yield 119;
 for(let j=0;j<3;j++){
  const x=stations[j];
  box(0x1d3238,x,.602,5.375,1.57,.009,.454);
  box(0x496368,x,.608,5.374,1.546,.004,.437);
  for(let k=0;k<6;k++)box(0x759291,x-.745+k*.014,.611,5.36,.005,.001,.387);
  box(steel,x,.1,5.144,1.815,.036,.031,1)
 }
 yield 126;
 const labels=['DISSOLVED OXYGEN','pH  /  ACIDITY','COD  /  ORGANIC LOAD'];
 yield 127;
 const bands=[0x07867f,0xe7a035,0x256688];
 yield 128;
 for(let i=0;i<3;i++){
  const x=stations[i],tone=bands[i],y=.612;
  panel(room,x,1.68,5.467,1.819,.299,texture(768,128,c=>{
   c.fillStyle='#'+tone.toString(16).padStart(6,'0');c.fillRect(0,0,768,128);
   print(c,'0'+(i+1),24,92,74,'#ffffff');print(c,labels[i],148,83,44)
  }));
  const colors={case:0xe2ebe5,trim:navy,light:0xbaff71,steel,accent:tone};
  for(const [k,g] of meter)add(g,colors[k],x,y,5.351,1,1,1,k==='steel'?1:k==='light'?2:0);
  const tex=texture(384,192,()=>{});
  panel(room,x+.035,y+.148,5.187,.196,.105,tex);
  let shown='';const display=text=>{
   shown=text;
   const c=tex.image.getContext('2d');c.fillStyle='#071d23';c.fillRect(0,0,384,192);
   print(c,['DO   mg/L','pH','COD   mg/L'][i],21,48,33,'#93d9cc',600,'monospace');
   print(c,text,25,144,72,'#d8fc91',700,'monospace');tex.needsUpdate=true
  };
  display('READY');repaint(tex,()=>display(shown));screens.push(display);
  // Probes slide in a guide sleeve. The third station takes a sealed COD vial.
  const probe=group();root.remove(probe);room.add(probe);
  const mount=finish(probe,mats);probe.position.set(x+.33,1.093,5.347);
  if(i<2){
   cyl(steel,x+.21,.873,5.535,.024,.53,1);
   cyl(steel,x+.33,1.084,5.347,.018,.15,1);
   cyl(0x32434a,x+.33,1.134,5.347,.062,.051);
   for(let slot=0;slot<5;slot++)box(steel,x+.36,1.09-slot*.033,5.353,.056,.003,.012,1);box(navy,x+.27,1.116,5.447,.173,.03,.213);
   mount.cyl(tone,0,.016,0,.048,.139);mount.cyl(steel,0,-.098,0,.018,.181,1);
   mount.cyl(ink,0,-.176,0,.028,.041);
   cyl(0x88d3db,x+.33,.722,5.347,.166,.231,3);
   cyl(i?0x83cbc0:0x8d6c3e,x+.33,.686,5.347,.158,.149);
   for(let j=0;j<7;j++)box(white,x+.306,.629+j*.026,5.265,j%2?.027:.047,.005,.003);
  }else{
   probe.position.set(x,1.027,5.351);
   mount.cyl(0xc17827,0,-.026,0,.063,.137);mount.cyl(navy,0,.059,0,.068,.046);
   box(slate,x+.42,.632,5.38,.346,.049,.241);
   for(let k=0;k<4;k++)vial(x+.30+k*.081,.657,5.36,.14,.055,amber)
  }
  mount.bake();probes.push({probe,rest:probe.position.y});
  for(let k=0;k<5;k++)vial(x-.61+k*.082,.611,5.43,.128+.025*(k%3),.062,k%2?teal:tone);
  box(steel,x-.44,.668,5.36,.43,.019,.017,1);
  box(navy,x,1.222,5.675,.499,.092,.051);
  for(const d of [-.16,0,.16]){box(white,x+d,1.222,5.643,.066,.065,.013);box(ink,x+d,1.222,5.63,.026,.027,.013)}
 }
 // Tall reagent cupboards, sink, pegboard, centrifuge and file station.
 yield 171;
 for(const s of [-1,1]){
  box(ink,3.202*s,.257,2.994,.53,.48,4.262);
  box(slate,3.182*s,.558,2.983,.68,.078,4.315);
  for(let i=0;i<8;i++){
   const z=1.141+i*.53;
   box(i%2===0?0xafc4c4:white,2.918*s,.295,z,.031,.433,.509);
   box(steel,2.884*s,.44,z,.045,.024,.22,1);
   box(teal,3.32*s,1.98,z,.321,.702,.522);
   box(0x3f696a,3.147*s,1.984,z,.021,.602,.443);
   box(steel,3.117*s,1.905,z,.035,.117,.023,1)
  }
  box(0xeefffa,3.195*s,1.611,2.98,.163,.031,4.125,2);
  for(let j=0;j<2;j++){
   box(white,3.33*s,1.19+j*.193,2.94,.271,.022,4.1);
   for(let k=0;k<22;k++)vial(s*3.29,1.204+j*.193,1.025+.176*k,.141,.072,[teal,amber,navy][(k+j)%3])
  }
 }
 // Display the four practice columns on the bench beside the sink. These
 // share the room batches. Only the selected instrument animates in close-up.
 yield 190;
 box(navy,3.12,.619,1.48,.385,.041,.941);
 yield 191;
 box(teal,3.12,.642,1.48,.373,.009,.929);
 yield 192;
 box(steel,3.278,.88,1.48,.028,.49,.923,1);
 yield 193;
 for(const [j,ml] of [300,550,200,450].entries()){
  const z=1.18+j*.2,h=.34*ml/1000;
  cyl(ink,3.085,.662,z,.175,.031);
  cyl(0x60d7db,3.085,.858,z,.146,.359,3);
  cyl(0x84411c,3.085,.68+h/2,z,.13,h);
  cyl(0xe0a84d,3.085,.85+h/2,z,.125,.34-h,3);
  cyl(white,3.085,1.041,z,.151,.011);
  box(white,3.085,.85,z+.084,.026,.36,.023);
  for(let k=0;k<11;k++)box(ink,3.069,.68+k*.034,z+.084,.006,.003,k%2?.019:.031)
 }
 yield 203;
 panel(room,2.83,.53,1.48,.94,.136,texture(720,96,c=>{
  c.fillStyle='#153a40';c.fillRect(0,0,720,96);
  print(c,'08   /   SETTLING    •    J',33,64,43,'#ffdb89',700,'monospace')
 }),-Math.PI/2);
 yield 207;
 box(steel,3.157,.61,2.55,.52,.065,.793,1);
 yield 208;
 box(ink,3.156,.644,2.55,.441,.012,.701);cyl(steel,3.401,.826,2.55,.032,.469,1);
 yield 209;
 cyl(steel,3.293,1.055,2.55,.031,.244,1,0,Math.PI/2);cyl(steel,3.174,1.028,2.55,.037,.077,1);
 // Running water and impact rings share the lamp material with the bench.
 yield 211;
 const flow=new T.Group();room.add(flow);flow.position.set(3.174,.654,2.55);flow.visible=false;
 yield 212;
 const stream=new T.Mesh(new T.CylinderGeometry(.011,.007,.343,10),new T.MeshBasicMaterial({color:0xa1ebff,transparent:true,opacity:.78}));
 yield 213;
 stream.position.y=.171;flow.add(stream);
 yield 214;
 const ripple=new T.RingGeometry(.91,1,32),rings=[];
 yield 215;
 for(let j=0;j<3;j++){
  const ring=new T.Mesh(ripple,new T.MeshBasicMaterial({color:0xc3f4ef,transparent:true,depthWrite:false}));
  flow.add(ring);ring.rotation.x=-Math.PI/2;rings.push(ring)
 }
 yield 219;
 function water(t){
  flow.visible=t>0&&t<3.6;
  if(!flow.visible)return;
  stream.visible=t<3.18;stream.scale.x=1+.13*Math.sin(31*t);stream.updateMatrix();
  for(let j=0;j<3;j++){
   const f=(t*1.65+j/3)%1,m=rings[j];
   m.scale.setScalar(.012+.181*f);m.material.opacity=.71*(1-f)*Math.min(1,(3.6-t)*3);
   m.updateMatrix()
  }
 }
 yield 229;
 cyl(steel,3.174,.652,2.55,.091,.003,1);
 yield 230;
 for(let i=-2;i<=2;i++)box(ink,3.174+.012*i,.654,2.55,.006,.001,.059);
 yield 231;
 panel(room,2.83,.53,2.55,.74,.136,texture(512,88,c=>{
  c.fillStyle='#22434a';c.fillRect(0,0,512,88);print(c,'05',14,63,53,'#dafa8b');
  print(c,'RINSE   /   G',120,60,43)
 }),-Math.PI/2);
 yield 235;
 for(const k of [-1,1])cyl(k===1?teal:amber,3.406,.682,2.55+.16*k,.073,.08);
 yield 236;
 for(const z of [1.52,3.65]){
  const x=2.538;cyl(ink,x,.051,z,.33,.029);
  cyl(steel,x,.253,z,.05,.39,1);cyl(teal,x,.426,z,.385,.082);
  cyl(steel,x,.385,z,.353,.02,1);
  const hoop=new T.TorusGeometry(.148,.013,6,24);
  add(hoop,steel,x,.195,z,1,1,1,1,Math.PI/2);hoop.dispose();
 }
 // Bench 04 faces the aisle. Blender export uses half size to fit signed coordinates.
 yield 244;
 const scopeColors={case:white,trim:navy,accent:teal,light:cyan,brass:amber,steel};
 yield 245;
 box(ink,3.123,.603,3.68,.52,.012,.884);
 yield 246;
 for(const [k,g] of instrument(optics)){
  add(g,scopeColors[k],3.13,.609,3.65,2,2,2,k==='steel'||k==='brass'?1:k==='light'?2:0,0,Math.PI/2);
  g.dispose()
 }
 yield 250;
 for(let i=0;i<7;i++){
  const z=3.955+i*.018;
  box(0x85cad2,3.075,.647,z,.156,.067,.006,3);
  box(i%2?amber:teal,3.075,.681,z,.053,.006,.007)
 }
 yield 255;
 box(white,3.075,.623,4.01,.205,.035,.149);
 yield 256;
 panel(room,2.83,.53,3.65,.815,.136,texture(512,88,c=>{
  c.fillStyle='#114441';c.fillRect(0,0,512,88);print(c,'04',14,63,53,'#dafa8b');
  print(c,'MICROSCOPY   /   M',101,59,36)
 }),-Math.PI/2);
 yield 260;
 box(white,-3.1,.71,1.48,.39,.222,.685);box(teal,-2.9,.747,1.48,.022,.101,.626);
 // Bench 06. The rotor and the clear lid are independent of the cast housing.
 yield 262;
 const axis=-3.1;
 yield 263;
 cyl(steel,axis,.832,1.48,.413,.042,1);
 yield 264;
 cyl(ink,axis,.848,1.48,.393,.027);
 yield 265;
 for(let i=0;i<4;i++){
  const z=1.48+(i%2?.304:-.304);
  cyl(steel,axis+(i>1?1:-1)*.156,.823,z,.018,.009,1)
 }
 yield 269;
 box(steel,axis-.197,.866,1.48,.044,.051,.171,1);
 yield 270;
 box(teal,axis+.18,.861,1.48,.04,.027,.118);
 yield 271;
 for(let j=0;j<9;j++)box(slate,axis,.825,1.214+j*.011,.239,.016,.005);
 yield 272;
 panel(room,-2.88,.742,1.48,.6,.09,texture(512,88,c=>{
  c.fillStyle='#0c4349';c.fillRect(0,0,512,88);print(c,'06',18,62,53,'#dafa8b');print(c,'ROTOR',115,61,44);print(c,'C',433,61,45)
 }),Math.PI/2);
 // The status lamp is depressed by the analyst's right index finger.
 yield 276;
 const lamp=new T.Mesh(new T.CylinderGeometry(.023,.023,.014,20),new T.MeshBasicMaterial({color:0x57e0c9}));
 yield 277;
 lamp.position.set(-2.877,.745,1.35);lamp.rotation.z=Math.PI/2;room.add(lamp);
 yield 278;
 box(steel,-2.9,.743,1.35,.027,.067,.067,1);
 yield 279;
 const spinner=new T.Group();room.add(spinner);spinner.position.set(axis,.883,1.48);
 yield 280;
 const spin=finish(spinner,mats);
 yield 281;
 spin.cyl(slate,0,-.013,0,.361,.037);
 yield 282;
 for(let j=0;j<48;j++){
  const a=j*Math.PI/24;
  spin.box(j%6?steel:amber,.17*Math.cos(a),.007,.17*Math.sin(a),j%6?.008:.016,.002,.002,2,0,-a)
 }
 yield 286;
 spin.cyl(steel,0,.005,0,.132,.025,1);spin.cyl(navy,0,.018,0,.092,.02);
 yield 287;
 spin.cyl(steel,0,.035,0,.051,.021,1);spin.cyl(ink,0,.047,0,.021,.005);
 yield 288;
 for(let i=0;i<8;i++){
  const a=slotAngle(i),x=.129*Math.cos(a),z=.129*Math.sin(a);
  spin.cyl(steel,x,.006,z,.082,.014,1);
  spin.cyl(ink,x,.014,z,.069,.008);
  spin.cyl(0x192a2e,x,.018,z,.052,.003);
  const b=a+Math.PI/8;
  spin.box(ink,Math.cos(b)*.122,.008,Math.sin(b)*.122,.089,.004,.008,0,0,-b)
 }
 yield 296;
 spin.bake();
 yield 297;
 function carrier(tone){
  const g=new T.Group();spinner.add(g);
  const b=finish(g,mats);
  b.cyl(white,0,.022,0,.053,.025);b.cyl(tone,0,.038,0,.061,.014,2);
  b.cyl(navy,0,.046,0,.039,.002);b.cyl(tone,0,.048,0,.028,.003,2);
  b.bake();return g
 }
 yield 304;
 const loads=[carrier(amber),carrier(0x57f6dc)];
 yield 305;
 function place(which,i){
  const load=loads[which];load.visible=i>=0;
  if(i>=0)load.position.set(.129*Math.cos(slotAngle(i)),0,.129*Math.sin(slotAngle(i)))
 }
 yield 309;
 place(0,0);place(1,4);
 yield 310;
 const cover=new T.Group();room.add(cover);cover.position.set(axis-.193,.959,1.48);
 yield 311;
 const lid=finish(cover,mats);
 yield 312;
 lid.cyl(0xa6e2e7,.193,0,0,.39,.012,3);
 yield 313;
 const rim=new T.TorusGeometry(.193,.007,6,44);
 yield 314;
 lid.add(rim,steel,.193,0,0,1,1,1,1,Math.PI/2);rim.dispose();
 yield 315;
 lid.box(teal,.385,.002,0,.026,.031,.086);lid.bake();
 yield 316;
 const rotor={place,cover,loads,lamp};
 yield 317;
 const parts=instrument(lightMesh);
 yield 318;
 const reception=receptionModel(room,mats,finish,texture,panel,print,parts,instrument(recordsMesh));
 yield 319;
 const dock=new T.Group();room.add(dock);reception.dock=dock;
 yield 320;
 const equipment=finish(dock,mats);
 yield 321;
 housing(parts,equipment.add,-3.069,.599,2.46,Math.PI/2);
 yield 322;
 for(let i=0;i<3;i++){
  equipment.box(0xa4e6df,-3.069,.798,2.46+(i-1)*.105,.062,.1,.062,3);
  equipment.box([teal,amber,navy][i],-3.069,.784,2.46+(i-1)*.105,.057,.069,.057)
 }
 yield 326;
 equipment.bake();
 yield 327;
 panel(dock,-2.83,.53,2.46,.82,.132,texture(660,96,c=>{
  c.fillStyle='#11373b';c.fillRect(0,0,660,96);
  print(c,'09   /   LIGHT    •    K',30,64,43,'#9eeaf2',700,'monospace')
 }),Math.PI/2);
 // Sample registration console and chain-of-custody labels.
 yield 332;
 box(navy,-3.239,.969,3.44,.036,.401,.719);
 yield 333;
 box(steel,-3.27,.765,3.44,.065,.33,.071,1);
 yield 334;
 box(ink,-2.98,.612,3.44,.163,.02,.385);
 yield 335;
 for(let i=0;i<4;i++)box(slate,-2.925-i*.036,.629,3.44,.018,.009,.347);
 yield 336;
 const logTex=texture(640,330,()=>{});
 yield 337;
 panel(room,-3.216,.974,3.44,.67,.352,logTex,Math.PI/2);
 yield 338;
 panel(room,-2.831,.524,3.44,.754,.127,texture(512,88,c=>{
  c.fillStyle='#114441';c.fillRect(0,0,512,88);print(c,'07',14,63,53,'#dafa8b');
  print(c,'HANDOVER   /   H',98,60,39)
 }),Math.PI/2);
 yield 342;
 let logged=[];repaint(logTex,()=>reception.showLog(logged));
 yield 343;
 reception.showLog=rows=>{
  logged=rows;
  const c=logTex.image.getContext('2d');
  c.fillStyle='#102630';c.fillRect(0,0,640,330);print(c,'SAMPLE  /  REGISTER',26,52,33,'#abefce');
  if(!rows.length){
   print(c,'Waiting for samples',28,157,36,'#e7f1e4');
   print(c,'Press H to check a ticket',28,223,28,'#dcfa97')
  }
  rows.forEach((line,i)=>{
   c.fillStyle='#244349';c.fillRect(25,76+i*59,578,49);
   print(c,line,36,112+i*59,25,'#efefe3',600,'monospace')
  });
  logTex.needsUpdate=true
 };
 yield 357;
 reception.showLog([]);
 yield 358;
 for(let i=0;i<6;i++)vial(-3.017,.59,4.07+i*.135,.179,.095,0xaa542b);
 yield 359;
 for(const s of [-1,1]){
  box(slate,s*3.06,1.12,.423,.862,2.218,.536);
  for(let k=0;k<2;k++){
   const x=s*(2.85+k*.426);box(teal,x,1.125,.703,.413,2.12,.04);
   for(let j=0;j<5;j++)box(ink,x,1.924-j*.042,.728,.273,.017,.015);
   box(steel,x+.116,1.13,.735,.053,.175,.026,1)
  }
 }
 yield 367;
 bake();
 // Every instrument sits on the bench instead of floating over it.
 yield 369;
 contacts(room,[...stations.flatMap(x=>[[x,.617,5.34,1.02,.44],[x+.33,.6175,5.35,.3,.28]]),
  [-3.08,.6,1.48,.62,.98],[-3.06,.6,2.46,.5,.6],[-3.2,.6,3.44,.4,.5],[-3.017,.6,4.41,.24,1.0],
  [3.1,.6,1.48,.58,1.18],[3.12,.613,3.64,.52,.62]],.46);
 // Draw opaque surfaces early so the GPU skips hidden plant fragments.
 // Keep normal transparent sorting for glass and contact shadows.
 yield 374;
 function priority(group,order){
  group.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.renderOrder=order})
 }
 yield 377;
 priority(room,-4);floor.renderOrder=-5;
 yield 378;
 doors.forEach(d=>priority(d,-3));priority(shell,-2);
 // Layer 2 is also visible to a camera in the enclosed room.
 yield 380;
 root.updateMatrixWorld(true);
 yield 381;
 root.traverse(o=>{if(o.isMesh){o.layers.enable(2);o.updateMatrix();o.matrixAutoUpdate=false}});
 return {root,room,doors,screens,probes,spinner,water,rotor,reception}
}
export const labModel=(...a)=>whole(labModelParts(...a)),labModelInSteps=(step,...a)=>inParts(labModelParts(...a),step,'labModel');
