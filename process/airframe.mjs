import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=lab102';

// UV-wrapped maintenance panels, fasteners, inspection labels and faint abrasion.
function coating(){
 const tile=document.createElement('canvas');tile.width=1024;tile.height=512;
 const g=tile.getContext('2d',{willReadFrequently:true});let seed=16;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#ecf0eb';g.fillRect(0,0,1024,512);
 for(let i=0;i<8200;i++){g.fillStyle=i%3?'#25313e0a':'#ffffff44';g.fillRect(rand()*1024,rand()*512,rand()*25+.3,.86)}
 for(const x of [0,128,384,640,896])for(const y of [0,236,417]){
  const w=x?256:128,h=y===0?236:y===236?181:95;
  g.fillStyle='#22303d';g.fillRect(x,y,w,2);g.fillRect(x,y,2,h);
  g.fillStyle='#fff';g.fillRect(x+2,y+2,w-4,2);
  for(const dx of [9,w-9])for(const dy of [9,h-9]){
   g.fillStyle='#5b6363';g.fillRect(x+dx,y+dy,4,4);
   g.fillStyle='#fbffff';g.fillRect(x+dx,y+dy,3,1)
  }
  if(w>135&&h>110){
   g.fillStyle='#505d66';g.fillRect(x+24,y+31,46,4);g.fillRect(x+24,y+38,32,2);
   g.strokeStyle='#94a1a0';g.lineWidth=2;g.strokeRect(x+172,y+24,62,30)
  }
 }
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map
}

// Loft successive elliptical cross sections along the longitudinal axis.
// A chamfered hull uses a superellipse; nacelles and turbine sleeves are circular.
function shell(sections,exponent=.7,n=24){
 const pos=[],uv=[],index=[];
 const bend=x=>Math.sign(x)*Math.pow(Math.abs(x),exponent);
 sections.forEach(([z,w,h,cy=0],k)=>{
  for(let i=0;i<=n;i++){
   const t=2*Math.PI*i/n;
   pos.push(w*bend(Math.cos(t)),cy+h*bend(Math.sin(t)),z);
   uv.push(i/n,k/(sections.length-1));
   if(i<n&&k){
    const a=(n+1)*(k-1)+i,b=a+n+1;index.push(a,a+1,b,b,a+1,b+1)
   }
  }
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(index);geo.computeVertexNormals();return geo
}
function haloTexture(){
 const c=document.createElement('canvas');c.height=c.width=96;const g=c.getContext('2d',{willReadFrequently:true}),f=g.createRadialGradient(48,48,1,48,48,48);
 f.addColorStop(0,'#fff');f.addColorStop(.22,'#58ffffb0');f.addColorStop(.55,'#19bcff44');f.addColorStop(1,'#038bf000');g.fillStyle=f;g.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}
export function buildAirframe(ship){
 const paint=coating();
 const metal=(color,metalness,roughness,map=null)=>new T.MeshStandardMaterial({color,metalness,roughness,map});
 const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const pearl=metal(0xf5ffff,.44,.31,paint),graphite=metal(0x31414d,.73,.32,paint),orange=metal(0xff7d16,.35,.3,paint);
 const glass=metal(0x17425a,.76,.115),inner=metal(0x101e28,.42,.49),chrome=metal(0xb0bfbd,.83,.25);
 const cyan=glow(0x44f2ff),heat=glow(0xffb447),bright=glow(0xf1ffff);
 const cube=new T.BoxGeometry(),plate=new T.PlaneGeometry(),rotors=[],lights=[];
 function add(geo,m,x=0,y=0,z=0,root=ship){const o=new T.Mesh(geo,m);o.position.set(x,y,z);root.add(o);return o}
 function bar(m,x,y,z,w,h,d,root){const o=add(cube,m,x,y,z,root);o.scale.set(w,h,d);return o}
 function hoop(m,x,y,z,r,tube,horizontal=false){
  const o=add(new T.TorusGeometry(r,tube,6,32),m,x,y,z);if(horizontal)o.rotation.x=-Math.PI/2;return o
 }
 const profile=[[-2.15,.02,.02],[-1.95,.42,.22],[-1.28,.73,.41],[-.45,.9,.51],[.72,.96,.49],[1.34,.77,.37],[1.84,.56,.28],[1.86,.005,.005]];
 add(shell(profile),graphite);
 add(shell(profile.map(([z,w,h])=>[z,w*1.015,h*.74,.18])),pearl);
 add(shell([[-1.52,.02,.02,.47],[-1.02,.44,.22,.52],[-.33,.65,.44,.58],[.24,.665,.47,.58],[.8,.56,.32,.56],[1.22,.14,.02,.53]],.82),glass);
 for(const z of [-.25,.25])hoop(graphite,0,.54,z,.684,.028).scale.y=.79;
 add(shell([[1.39,.63,.29,.01],[1.63,.69,.325,.01],[1.89,.58,.27,.01],[1.92,.005,.005,.01]],.58),inner);
 bar(cyan,0,.17,1.922,.86,.038,.03);
 bar(chrome,0,-.18,1.922,.89,.04,.03);
 for(let i=0;i<9;i++)bar(graphite,(i-4)*.099,-.04,1.943,.044,.15,.037).rotation.z=.35;
 const wing=new T.Shape();
 wing.moveTo(.49,-1.03);wing.lineTo(.94,-.91);wing.lineTo(2.37,.05);wing.lineTo(2.59,1.16);wing.lineTo(1.44,.91);wing.lineTo(.62,1.41);wing.closePath();
 const wingGeo=new T.ExtrudeGeometry(wing,{depth:.076,bevelThickness:.035,bevelSize:.028,bevelSegments:1});
 const engine=shell([[-1.24,.006,.006],[-1.16,.26,.28],[-.84,.43,.34],[.28,.52,.405],[1.24,.47,.39],[1.54,.4,.34],[1.57,.02,.02]]);
 const exhaust=shell([[1.35,.36,.34],[1.49,.42,.4],[1.62,.43,.42],[1.81,.4,.4],[1.84,.35,.35],[1.58,.31,.31],[1.54,0,0]],1);
 const lightmat=new T.MeshBasicMaterial({map:haloTexture(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:.6});
 for(const s of [-1,1]){
  const x=s*2;
  const wingPart=add(wingGeo,graphite,0,s>0?.005:-.071,0);wingPart.rotation.x=Math.PI/2;wingPart.scale.set(s,1,s);
  bar(orange,s*1.25,.127,-.335,1.29,.095,.145).rotation.y=-s*.56;
  bar(pearl,s*1.22,.16,.32,.75,.16,.82).rotation.y=s*.17;
  for(let i=0;i<6;i++)bar(inner,s*1.24,.252,.15+i*.083,.46,.035,.038).rotation.y=s*.17;
  const tail=add(shell([[-.45,.01,.01],[.53,.036,.23,.2],[1.24,.043,.59,.51],[1.53,.047,.54,.61],[1.75,.013,.08,.93]]),orange,s*.87,.14,.03);
  tail.rotation.z=-s*.38;
  bar(inner,s*1.27,1.198,1.496,.09,.067,.57).rotation.x=.12;
  bar(heat,s*1.27,1.237,1.5,.094,.016,.37);
  add(engine,orange,x,.035,.06);
  add(exhaust,graphite,x,.035,0);
  hoop(chrome,x,.035,1.73,.404,.022);
  hoop(cyan,x,.035,1.822,.342,.023);
  for(let i=0;i<16;i++){
   const t=i*Math.PI/8;
   bar(chrome,x+.398*Math.cos(t),.035+.398*Math.sin(t),1.672,.041,.074,.215).rotation.z=t;
   bar(inner,x+.255*Math.cos(t),.035+.255*Math.sin(t),1.73,.179,.038,.037).rotation.z=t+.54
  }
  hoop(cyan,x,.035,1.799,.19,.033);
  const cap=add(new T.CylinderGeometry(.126,.126,.05,16),bright,x,.035,1.794);cap.rotation.x=Math.PI/2;
  lights.push(add(plate,lightmat,x,.035,1.892));
  add(new T.CylinderGeometry(.7,.62,.19,32),pearl,x,.36,.04);
  add(new T.CylinderGeometry(.589,.57,.03,32),inner,x,.465,.04);
  hoop(chrome,x,.48,.04,.65,.023,true);hoop(cyan,x,.486,.04,.573,.014,true);
  const rotor=new T.Group();ship.add(rotor);rotor.position.set(x,.5,.04);
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5;
   const blade=bar(chrome,.323*Math.cos(a),.011,.323*Math.sin(a),.464,.017,.076,rotor);
   blade.rotation.order='YXZ';blade.rotation.set(.38,-a+.19,0)
  }
  mergeStatic(rotor);rotors.push(rotor);
  add(new T.CylinderGeometry(.088,.135,.091,12),orange,x,.547,.04);
  bar(s<0?glow(0xff4831):glow(0x3eff8c),s*2.69,.39,.04,.064,.053,.178);
  bar(orange,s*.608,-.19,1.25,.102,.12,1.24).rotation.y=-s*.18;
  bar(bright,s*.614,-.16,1.74,.149,.036,.14)
 }
 // Rigid pieces share a draw per finish, including the turbine vanes.
 mergeStatic(ship,new Set(lights));
 return (t,speed)=>{
  rotors.forEach((r,i)=>r.rotation.y=(i?1:-1)*t*19);
  lightmat.opacity=.65+.24*speed+.05*Math.cos(40*t);
  for(const s of lights)s.scale.setScalar(1.45+speed*.83)
 }
}
