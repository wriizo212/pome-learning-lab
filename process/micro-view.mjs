import * as T from './three.module.min.js';
import {kit} from './molecules.mjs?v=shift29';
import {points} from './micro.mjs?v=lab57';

// The parts of the micro mission that live in the plant: the drops that show which
// way the water runs, and three models that hang in front of a checkpoint.
export function microView(scene,camera,layer){
 const {G,M}=kit(1.6),root=new T.Group();root.visible=false;scene.add(root);
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p.gate[0],p.gate[1]-.32,p.gate[2]-.35))),drops=54;
 const tear=new T.SphereGeometry(.042,10,8);
 {const p=tear.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z<0){p.setZ(i,z*2.3);const k=1+z/.048*.55;p.setX(i,p.getX(i)*k);p.setY(i,p.getY(i)*k)}}tear.computeVertexNormals()}
 const water=new T.MeshStandardMaterial({color:0x8ff3ff,emissive:0x1fb7d8,emissiveIntensity:1.1,roughness:.12,metalness:.05});
 const flow=new T.InstancedMesh(tear,water,drops);flow.frustumCulled=false;root.add(flow);
 const spots=Array.from({length:drops},(_,i)=>i/drops),o=new T.Object3D(),p=new T.Vector3(),q=new T.Vector3();
 const items=[0,1,2].map(i=>{
  const pivot=new T.Group(),mesh=new T.Mesh(G.h2o,M.h2o),ring=new T.Mesh(new T.TorusGeometry(.072,.0032,8,48),new T.MeshBasicMaterial({color:0xd6ff75,toneMapped:false}));
  pivot.add(mesh,ring);ring.visible=false;pivot.visible=false;root.add(pivot);
  const b=document.createElement('button');b.type='button';b.className='voy-model';b.dataset.voy='model'+i;b.hidden=true;b.innerHTML='<span>'+(i+1)+'</span>';layer.append(b);
  return {pivot,mesh,ring,b,home:new T.Vector3(),spin:i*2.1,grow:0,x:NaN,y:NaN}
 });
 let shown=false,picked=-1;
 function set(b,prop,v){if(b[prop]!==v)b[prop]=v}
 // Fixed places in the plant, not on the screen: looking around never swaps them.
 function show(keys,eye,aim){
  picked=-1;shown=!!keys;
  const forward=p.copy(aim).sub(eye).normalize(),right=q.crossVectors(forward,camera.up).normalize(),up=new T.Vector3().crossVectors(right,forward);
  items.forEach((n,i)=>{
   n.pivot.visible=shown;set(n.b,'hidden',!shown);n.ring.visible=false;n.b.classList.remove('picked','tried');n.b.disabled=false;n.x=n.y=NaN;n.grow=0;
   if(!keys)return;
   n.key=keys[i];n.mesh.geometry=G[n.key];n.mesh.material=M[n.key];if(!n.mesh.geometry.boundingSphere)n.mesh.geometry.computeBoundingSphere();
   n.mesh.scale.setScalar(.055/n.mesh.geometry.boundingSphere.radius);
   n.home.copy(eye).addScaledVector(forward,.62).addScaledVector(right,(i-1)*.2).addScaledVector(up,.035);n.pivot.position.copy(n.home)
  })
 }
 function pick(i){picked=i;items.forEach((n,k)=>{n.b.classList.toggle('picked',k===i);n.b.setAttribute('aria-pressed',String(k===i));n.ring.visible=k===i})}
 function rule(i){items[i].b.classList.add('tried');items[i].b.disabled=true;if(picked===i)pick(-1)}
 function update(dt,t,w,h){
  if(!root.visible)return;
  for(let i=0;i<drops;i++){
   const u=(spots[i]+t*.012)%1;curve.getPointAt(u,o.position);curve.getTangentAt(u,p);o.position.y+=.05*Math.sin(u*40+t*1.6);
   q.copy(o.position).add(p);o.lookAt(q);const near=o.position.distanceTo(camera.position);
   // Fade by size at the ends of the path and right in front of the camera.
   o.scale.setScalar(Math.min(1,u*14,(1-u)*14)*Math.min(1,Math.max(0,(near-.35)*2)));o.updateMatrix();flow.setMatrixAt(i,o.matrix)
  }
  flow.instanceMatrix.needsUpdate=true;
  if(!shown)return;
  items.forEach((n,i)=>{
   n.grow+=((i===picked?1:0)-n.grow)*(t?1-Math.exp(-9*dt):1);
   // A chosen model stops turning, so its atoms can be counted.
   n.spin+=dt*.55*(1-n.grow);n.mesh.rotation.set(.25,n.spin,.1);
   n.pivot.position.y=n.home.y+.006*Math.sin(t*1.5+i*2)*(1-n.grow);n.pivot.scale.setScalar(1+.22*n.grow);n.ring.quaternion.copy(camera.quaternion);
   p.copy(n.pivot.position).project(camera);const out=p.z>1||Math.abs(p.x)>1.05||Math.abs(p.y)>1.05;
   const x=Math.round((p.x+1)*w/2),y=Math.round((1-p.y)*h/2);
   set(n.b,'hidden',out);if(!out&&(x!==n.x||y!==n.y)){n.x=x;n.y=y;n.b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'}
  })
 }
 function spot(i){return items[i].pivot.position}
 function hide(){root.visible=false;show(null,camera.position,camera.position)}
 function prepare(renderer){
  const trial=new T.Group();for(const k of ['h2o','oil'])trial.add(new T.Mesh(G[k],M[k]));trial.add(new T.Mesh(items[0].ring.geometry,items[0].ring.material));
  return Promise.all([renderer.compileAsync(trial,camera,scene),renderer.compileAsync(flow,camera,scene)])
 }
 return {enter(){root.visible=true},hide,show,pick,rule,update,spot,prepare,get picked(){return picked},key:i=>items[i].key}
}
