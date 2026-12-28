import * as T from './three.module.min.js';
import {canvas,texture,windify} from './life.mjs?v=lab102';

// Ribbon fronds have their own curved silhouette. Fine leaflets are cut from
// one shared atlas instead of drawing tens of thousands of distant triangles.
export function outerGrove(scene,matrices,nature){
 if(nature){ // palms a visitor can walk up to keep the fuller crown
  const p=new T.Vector3(),close=m=>{p.setFromMatrixPosition(m);return Math.hypot(p.x/1.1,p.z/.8)<22};
  const full=nature.palm(1),light=nature.palm(2),sets=rows(scene,matrices.filter(close),light,nature.palmMaterial(1,{vary:true}),8);
  for(const g of sets){g.computeBoundingSphere();g.userData.at=g.boundingSphere.center.clone();g.userData.reach=g.boundingSphere.radius;g.userData.light=g.geometry;g.userData.full=own(full)}
  rows(scene,matrices.filter(m=>!close(m)),light,nature.palmMaterial(2,{vary:true}));
  return camera=>{for(const g of sets){const u=g.userData;g.geometry=u.at.distanceTo(camera.position)-u.reach<(g.geometry===u.full?8.5:7)?u.full:u.light}}
 }
 const atlas=texture(canvas(512,(g,s)=>{
  g.fillStyle='#8f7957';g.fillRect(0,0,28,s);
  for(let y=0;y<s;y+=23){g.fillStyle='#4d4437';g.fillRect(0,y,28,6)}
  const rib=g.createLinearGradient(0,0,0,s);rib.addColorStop(0,'#c4be6c');rib.addColorStop(1,'#718948');
  g.fillStyle=rib;g.beginPath();g.moveTo(252,0);g.lineTo(282,0);g.lineTo(267,s);g.fill();
  for(let i=0;i<38;i++)for(const side of [-1,1]){
   const f=i/38,y=28+f*459+side*3,w=side*(54+162*Math.sin(Math.PI*f))*(1-.26*f);
   const bend=26+Math.sin(i*2.53+side)*15;
   g.fillStyle=['#81a646','#618738','#96ad4a','#759939'][i%4];
   g.beginPath();g.moveTo(267,y);g.quadraticCurveTo(267+w*.43,y-4,267+w,y+bend);g.quadraticCurveTo(267+w*.3,y+19,267,y+12);g.fill()
  }
 }),{aniso:2});
 const pos=[],uv=[],idx=[],col=[];
 function pair(x,y,z,dx,dz,v,c,trunk=false){
  const n=pos.length/3;
  pos.push(x-dx,y,z-dz,x+dx,y,z+dz);uv.push(trunk?.002:.06,v,trunk?.046:.998,v);
  col.push(c,c,c,c,c,c);return n
 }
 function strip(n){idx.push(n-2,n-1,n,n,n-1,n+1)}
 for(let j=0;j<7;j++){
  const a=j*2*Math.PI/7,b=(j+1)*2*Math.PI/7,c=Math.cos(a),d=Math.sin(a);
  const n=pos.length/3;
  for(const [y,r] of [[0,.215],[2.45,.16]]){
   pos.push(c*r,y,d*r,Math.cos(b)*r,y,Math.sin(b)*r);
   uv.push(.003,y/2.45,.045,y/2.45);col.push(.8,.77,.72,.8,.77,.72)
  }
  strip(n+2)
 }
 for(let i=0;i<21;i++){
  const a=i*2.39996,age=i/21,dx=Math.cos(a),dz=Math.sin(a);
  for(let j=0;j<=4;j++){
   const f=j*.25,r=f*(1.01+age*.96),h=2.44+f*(2.25-age*1.43)-f*f*(.67+1.23*age);
   const n=pair(dx*r,h,dz*r,-dz*.41,dx*.41,1-f,1.14-age*.74);
   if(j)strip(n)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const m=windify(new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,alphaTest:.36,vertexColors:true}),{base:1.45,strength:.014});
 rows(scene,matrices,geo,m)
}

// The same buffers under a second name: each batch then keeps its own set-up on the graphics card
// instead of describing the whole shape again at every draw.
const own=g=>{const c=new T.BufferGeometry();c.setIndex(g.index);for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);for(const q of g.groups)c.addGroup(q.start,q.count,q.materialIndex);c.boundingSphere=g.boundingSphere;c.boundingBox=g.boundingBox;return c};

// Palms in squares, so those behind the camera are skipped together.
function rows(scene,matrices,geo,m,size=16){
 const sets=[],chunks=new Map(),p=new T.Vector3();
 for(const matrix of matrices){
  p.setFromMatrixPosition(matrix);const key=Math.floor(p.x/size)+','+Math.floor(p.z/size);
  if(!chunks.has(key))chunks.set(key,[]);
  chunks.get(key).push(matrix)
 }
 for(const list of chunks.values()){
  const grove=new T.InstancedMesh(own(geo),m,list.length);
  list.forEach((matrix,i)=>grove.setMatrixAt(i,matrix));grove.userData.info='ponds:palm';scene.add(grove);sets.push(grove)
 }
 return sets
}

// Only palms near the observer need sculpted fruitlets and individual pinnae. With whole=true no
// palm is ever left out, so a shadow picture that is kept for a while holds all of them.
export function crownLOD(scene,group,medium,material,whole=false){
 material=material||group.material; // without the nature files the older palms keep their own look
 const detail=new T.InstancedMesh(group.geometry,group.material,group.count);
 detail.userData.info=group.userData.info;const cast=[].concat(group.material)[0].userData.depth;if(cast)detail.customDepthMaterial=group.customDepthMaterial=cast;detail.castShadow=detail.receiveShadow=true;
 const rows=Array.from({length:group.count},(_,i)=>{
  const m=new T.Matrix4();group.getMatrixAt(i,m);
  const p=new T.Vector3().setFromMatrixPosition(m);
  return {m,p,bound:new T.Sphere(p.clone().add(new T.Vector3(0,2.12,0)),3.25),close:false}
 });
 group.geometry=own(medium);group.material=material;group.frustumCulled=detail.frustumCulled=false;
 scene.add(detail);
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 let first=true;
 return (camera,reduced)=>{
  let dirty=first;first=false;
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const row of rows){
   const limit=(reduced?4.2:6.8)+(row.close?1.1:0);
   const next=!whole&&!frustum.intersectsSphere(row.bound)?null:row.p.distanceToSquared(camera.position)<limit*limit;
   if(next!==row.close){row.close=next;dirty=true}
  }
  if(!dirty)return;
  group.count=detail.count=0;
  for(const row of rows){
   if(row.close===null)continue;
   const mesh=row.close?detail:group;mesh.setMatrixAt(mesh.count++,row.m)
  }
  for(const m of [group,detail]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.boundingSphere=null}
 }
}
