import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=lab102';

// All coordinates are in the plant frame. One static batch per finish per pathway.
export function processDetail(scene,recovery,world,{steel,brass,dark,teal,bare=true,plain=true}){
 const base=new T.Group(),extra=new T.Group();scene.add(base);recovery.add(extra);
 const up=new T.Vector3(0,1,0),cube=new T.BoxGeometry(),rodGeo=new T.CylinderGeometry(1,1,1,12);
 const paint=new T.MeshStandardMaterial({color:0xd1992e,roughness:.52,metalness:.35});
 function piece(g,m,x,y,z,geo=cube){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o
 }
 function bar(g,m,x,y,z,w,h,d){const o=piece(g,m,x,y,z);o.scale.set(w,h,d);return o}
 function pipe(g,m,a,b,r){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a));
  const o=piece(g,m,...a,rodGeo);o.position.addScaledVector(v,.5);o.scale.set(r,v.length(),r);
  o.quaternion.setFromUnitVectors(up,v.normalize());return o
 }
 function ring(g,m,x,y,z,r,s,axis='y'){
  const o=piece(g,m,x,y,z,new T.TorusGeometry(r,s,6,36));
  if(axis==='y')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2
 }
 function ticks(g,x,y,z,n,spacing){
  bar(g,dark,x,y+(n-1)*spacing*.5,z,.092,n*spacing,.018);
  for(let j=0;j<n;j++)bar(g,j%5?steel:paint,x-.012,y+j*spacing,z+.012,j%5?.035:.069,.009,.009)
 }
 // Stainless screen teeth, stiffening crossbars and a floating oil baffle.
 if(plain){for(let i=0;i<14;i++){
  const x=-5.38+i*.13;
  pipe(base,brass,[x,1.102,.93],[x,1.137,.93],.017);
  bar(base,dark,x,1.045,.89,.057,.014,.108).rotation.x=-.17
 }
 for(const z of [.22,.94])bar(base,steel,-4.53,.93+(z-.22)*.17,z,1.91,.047,.049);
 bar(base,teal,-3.685,.858,.91,.023,.245,1.58);
 ticks(base,-5.62,.47,1.81,11,.05)}
 // Sight tube on the front jamb, split inlet manifold and gas hood collars. The Blender model has its own.
 if(bare){
 for(const x of [-2.37,-.43]){
  pipe(base,steel,[x,.51,.86],[x,3.61,.86],.025);
  for(let j=0;j<9;j++)bar(base,j%2?dark:paint,x,.57+j*.374,.885,.092,.027,.035)
 }
 for(const dx of [-.55,0,.55]){
  const x=-1.4+dx;
  ring(base,brass,x,2.602,.05,.327,.014);
  pipe(base,steel,[x,3.34,.05],[-1.4,3.53,.05],.045);
  pipe(base,teal,[x,1.01,-.7],[x,1.01,.76],.033);
  for(let j=0;j<5;j++)pipe(base,steel,[x,1.01,-.62+.31*j],[x,1.082,-.62+.31*j],.017)
 }
 pipe(base,teal,[-1.95,1.01,.48],[-.85,1.01,.48],.044);
 pipe(base,teal,[-1.4,.57,.48],[-1.4,1.01,.48],.053)
 }
 // Valve extension connects the handle at the walkway to the feed line.
 pipe(base,teal,[-2.4,.57,.91],[-2.4,.57,1.39],.051);
 ring(base,steel,-2.4,.57,1.32,.073,.016,'z');
 // Air header, diffuser unions, grille and effluent tank hoops.
 if(plain){
 pipe(base,teal,[.69,.47,-.28],[.69,.47,1.08],.041);
 pipe(base,steel,[.69,.47,-.28],[.69,1.08,-.28],.039);
 pipe(base,steel,[.69,1.08,-.28],[.69,1.08,-.42],.04);
 for(const z of [-.28,.4,1.08])for(let j=0;j<7;j++){
  const x=.85+j*.31;
  ring(base,steel,x,.54,z,.074,.009);
  bar(base,brass,x,.552,z,.083,.005,.011)
 }
 for(const z of [-.42,.46,1.35])for(const x of [.72,2.87])ring(base,brass,x,1.07,z,.059,.012,'x');
 for(const y of [.18,1.08])ring(base,steel,4.75,y,.7,.747,.022);
 for(const h of [-.12,.32,.79,1.24,1.73])ring(base,steel,8.45,h,1.75,.857,.018);
 ticks(base,8.56,-.16,2.616,21,.081);
 // Recessed non-slip gratings and alternating tread bars.
 for(const [x,z] of [[-2.2,2.45],[3.5,2.45],[-5.7,-.5]]){
  bar(base,dark,x,.102,z,.46,.006,.21);
  for(let i=0;i<13;i++)bar(base,steel,x-.21+i*.035,.109,z,.011,.01,.197)
 }
 // Cooling tower fan guard, exchanger tie rods and level glass.
 for(const r of [.12,.21,.286,.352])ring(extra,steel,-8.05,.86,2.75,r,.009);
 for(let i=0;i<4;i++)bar(extra,dark,-8.05,.863,2.75,.014,.013,.716).rotation.y=i*Math.PI/4;
 for(const z of [1.719,2.181])for(const y of [-.11,.31]){
  pipe(extra,dark,[-7.45,y,z],[-6.65,y,z],.018);
  for(const x of [-7.435,-6.665])pipe(extra,brass,[x-.021,y,z],[x+.021,y,z],.03)
 }
 for(const y of [.18,.71])ring(extra,steel,-5,y,-1.25,.304,.016);
 ticks(extra,-5,.21,-.942,11,.047);
 // Scrubber service ports and bolted inspection covers.
 for(const y of [.28,.97]){
  pipe(extra,steel,[-2.45,y,-3.74],[-2.45,y,-3.57],.096);
  ring(extra,brass,-2.45,y,-3.56,.109,.016,'z');
  for(let j=0;j<8;j++)bar(extra,dark,-2.45+.108*Math.cos(j*.7854),y+.108*Math.sin(j*.7854),-3.54,.021,.021,.014)
 }
 // Cylinder clamps, lined rack and manifold at the membrane skid.
 for(const x of [3.98,4.59])for(let i=0;i<3;i++)for(let j=0;j<2;j++)
  ring(extra,dark,x,-.18+j*.19,-4.15+i*.2,.094,.009,'x');
 for(const x of [6.55,6.85,7.15]){
  for(const y of [0,.2]){
   for(const z of [-.12,.42])ring(extra,steel,x,y,z,.073,.012,'z');
   pipe(extra,teal,[x,y,.431],[x,y,.506],.022)
  }
  pipe(extra,steel,[x,0,.506],[x,.34,.506],.019);
  bar(extra,paint,x,.12,.506,.085,.019,.044)
 }
 pipe(extra,teal,[6.55,.34,.506],[7.25,.34,.506],.028);
 pipe(extra,teal,[7.25,.34,.506],[7.25,.34,.7],.027)
 }
 // Exposed helical flight in the inspection cut-out. Feed moves to the right.
 const points=[];
 for(let i=0;i<=120;i++){
  const f=i/120,a=f*10*Math.PI;points.push(new T.Vector3((f-.5)*.74,.118*Math.cos(a),.118*Math.sin(a)))
 }
 const auger=piece(recovery,brass,5.55,.18,-3.7,new T.TubeGeometry(new T.CatmullRomCurve3(points),120,.018,5,false));
 if(plain){for(const x of [5.17,5.93])ring(extra,dark,x,.18,-3.7,.143,.024,'x');
 bar(extra,teal,6.085,-.002,-3.7,.43,.036,.29).rotation.z=-.46}else auger.scale.set(1,.94,.94);
 const crumbs=new T.InstancedMesh(new T.DodecahedronGeometry(.034),new T.MeshStandardMaterial({color:0x754429,roughness:.98}),14);
 crumbs.frustumCulled=false;recovery.add(crumbs);
 // The operator's strokes appear as falling material only during the dump.
 const cascade=new T.InstancedMesh(crumbs.geometry,crumbs.material,12);
 cascade.frustumCulled=false;scene.add(cascade);
 const m=new T.Object3D();
 for(const g of [base,extra]){
  mergeStatic(g);
  for(const o of g.children){o.updateMatrix();o.matrixAutoUpdate=false}
 }
 function drop(mesh,f,x,y,z,span){
  for(let i=0;i<mesh.count;i++){
   const k=(f+i*.38197)%1;
   m.position.set(x+span*k,y-.35*k*k,z+.088*Math.sin(i*7.31));
   m.scale.setScalar(.63+.24*Math.sin(i*24));m.rotation.set(4*k,i,8*k);m.updateMatrix();mesh.setMatrixAt(i,m.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 return t=>{
  const operator=world.roles[0],op=operator.state;
  cascade.visible=op.job==='dump'&&!operator.hold&&op.τ>.77&&op.τ<1.58;
  if(cascade.visible)drop(cascade,op.τ*2.5,-5.73,.873,2.71,-.046);
  if(!recovery.visible)return;
  auger.rotation.x=-t*5.4;drop(crumbs,t*1.45,5.97,.098,-3.7,.33)
 }
}
