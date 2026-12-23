import * as T from './three.module.min.js';

/*
 Shared drawing tools for the guided modes: arrows that travel along a path and always
 face the viewer, and a rim of light around the part being explained.
*/
const flat=pts=>{const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))));return g};
const join=list=>{const pos=[],idx=[];for(const g of list){const o=pos.length/3;pos.push(...g.attributes.position.array);for(const i of g.index.array)idx.push(o+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return g};
const chevron=(x=0,s=1)=>flat([[-.09,.1],[.02,.1],[.11,0],[.02,-.1],[-.09,-.1],[0,0]].map(([a,b])=>[a*s+x,b*s]));
const GEO={
 // One arrow passes through. Two arrows are sent round again. A diamond is something we keep.
 flow:()=>chevron(),loop:()=>join([chevron(-.06,.82),chevron(.06,.82)]),
 product:()=>join([flat([[-.1,0],[0,.115],[.1,0],[0,-.115]]),flat([[.13,.045],[.19,0],[.13,-.045]])])
};
export function trails(scene,camera,capacity=260){
 const meshes={};
 for(const k in GEO){
  const m=new T.InstancedMesh(GEO[k](),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.96,side:T.DoubleSide,depthWrite:false,toneMapped:false}),capacity);
  m.frustumCulled=false;m.renderOrder=6;m.count=0;m.visible=false;m.setColorAt(0,new T.Color(1,1,1));m.name='trail-'+k;scene.add(m);meshes[k]=m
 }
 let list=[];const tint=new T.Color(),p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),f=new T.Vector3(),n=new T.Vector3(),s=new T.Vector3(),m4=new T.Matrix4(),eye=new T.Vector3();
 function show(lines){
  list=lines.map(l=>{let d=0;const at=l.points.map((q,i)=>i?d+=Math.hypot(...q.map((v,k)=>v-l.points[i-1][k])):0);return {role:'flow',size:1,gap:.42,speed:.55,lift:.12,...l,at,length:d,count:Math.max(1,Math.round(d/(l.gap||.42)))}});
  for(const k in meshes){let i=0;for(const l of list)if(l.role===k)for(let j=0;j<l.count&&i<capacity;j++)meshes[k].setColorAt(i++,tint.setHex(l.color??0xd9f58a));meshes[k].count=i;meshes[k].visible=i>0;if(i)meshes[k].instanceColor.needsUpdate=true}
 }
 function step(t){
  if(!list.length)return;
  camera.getWorldPosition(eye);const used={flow:0,loop:0,product:0};
  for(const l of list)for(let j=0;j<l.count;j++){
   if(used[l.role]>=capacity)break;
   const d=(t*l.speed+j*l.length/l.count)%l.length;let i=1;while(i<l.at.length-1&&l.at[i]<d)i++;
   a.set(...l.points[i-1]);b.set(...l.points[i]);p.copy(a).lerp(b,(d-l.at[i-1])/Math.max(1e-6,l.at[i]-l.at[i-1]));
   f.copy(b).sub(a).normalize();n.copy(eye).sub(p).normalize();
   p.addScaledVector(n,l.lift);
   n.addScaledVector(f,-n.dot(f));if(n.lengthSq()<1e-4)n.set(0,1,0).addScaledVector(f,-f.y);n.normalize();
   s.crossVectors(n,f);m4.makeBasis(f,s,n);
   const k=l.size*Math.min(1,d/.12,(l.length-d)/.12);m4.scale(eye2.setScalar(Math.max(.001,k)));m4.setPosition(p);
   meshes[l.role].setMatrixAt(used[l.role]++,m4)
  }
  for(const k in meshes)if(used[k])meshes[k].instanceMatrix.needsUpdate=true
 }
 const eye2=new T.Vector3();
 return {show,step,clear(){show([])},meshes,get list(){return list}}
}

export function partGlow(scene){
 const time={value:0},tone={value:new T.Color(0xd9f58a)};
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time,tone},
  vertexShader:'varying vec3 vN,vV;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-normalize(q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float time;uniform vec3 tone;varying vec3 vN,vV;void main(){float r=1.-abs(dot(normalize(vN),normalize(vV)));float a=(.07+.75*r*r)*(.74+.26*sin(time*3.2));gl_FragColor=vec4(tone,a);\n#include <colorspace_fragment>\n}'});
 const line=new T.LineBasicMaterial({color:0xd9f58a,transparent:true,opacity:.95,toneMapped:false,depthWrite:false});
 const root=new T.Group();root.renderOrder=5;scene.add(root);root.name='part-glow';
 const keep=new Map();
 function part(spec){
  const key=JSON.stringify(spec);if(keep.has(key))return keep.get(key);
  const g=new T.Group();let geo,at,rings=[];
  if(spec.cyl){const [x,y,z,r,h,r2=r]=spec.cyl;at=[x,y,z];geo=new T.CylinderGeometry(r2,r,h,56,1,true);
   for(const [q,yy] of [[r,-h/2],[r2,h/2]]){const c=new T.BufferGeometry().setFromPoints(Array.from({length:65},(_,i)=>new T.Vector3(q*Math.cos(i*Math.PI/32),yy,q*Math.sin(i*Math.PI/32))));rings.push(new T.Line(c,line))}}
  else{const [x,y,z,w,h,d]=spec.box;at=[x,y,z];geo=new T.BoxGeometry(w,h,d);rings.push(new T.LineSegments(new T.EdgesGeometry(geo),line))}
  const m=new T.Mesh(geo,material);m.renderOrder=5;g.add(m,...rings);rings.forEach(r=>r.renderOrder=6);g.position.set(...at);if(spec.sx)g.scale.z=spec.sx;
  g.visible=false;g.updateMatrixWorld(true);root.add(g);keep.set(key,g);return g
 }
 function show(specs=[],good=true){for(const g of keep.values())g.visible=false;for(const s of specs)part(s).visible=true;tone.value.setHex(good?0xd9f58a:0xffb14a);line.color.setHex(good?0xd9f58a:0xffb14a)}
 return {show,step(t){time.value=t},prepare(list){for(const s of list)part(s)},root}
}

// Slides the picture away from a panel that covers the lower part of the view.
export function viewShift(camera){
 let x=0,y=0;
 return (cover,w,h,dt)=>{const k=1-Math.exp(-dt*7);x+=((cover?.x||0)/2-x)*k;y+=((cover?.y||0)/2-y)*k;if(!cover&&Math.max(x,y)<2)x=y=0;if(x>.5||y>.5)camera.setViewOffset(w,h,-x,y,w,h);else if(camera.view?.enabled)camera.clearViewOffset()}
}
// A camera direction with a clear view of a point: the first one near the wanted angle
// where nothing solid stands between. Only nearby models are tested, a few milliseconds
// per frame, so asking for a view never holds up the picture.
export async function clearView(scene,actor,at,dist,yaw,pitch=.14,people=[]){
 let since=performance.now();const rest=async()=>{if(performance.now()-since>4){await new Promise(r=>requestAnimationFrame(r));since=performance.now()}},ray=new T.Raycaster(),ball=new T.Sphere(new T.Vector3(...at),dist),s=new T.Sphere(),near=[],to=new T.Vector3(),from=new T.Vector3(),q=new T.Vector3();
 scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.parent?.name==='chemistry'||o.count>300||(o.material.transparent&&o.material.opacity<.5)||o.geometry.attributes.position.count>45000)return;
  for(let p=o;p;p=p.parent)if(p===actor)return;
  if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();s.copy(o.boundingSphere)}else{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();s.copy(o.geometry.boundingSphere)}
  if(s.applyMatrix4(o.matrixWorld).intersectsSphere(ball))near.push(o)});
 let best=null;
 for(const p of [pitch,pitch+.2,pitch+.45]){if(best?.free===dist)break;for(const a of [0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4]){
  let free=dist;
  for(const h of [.2,-.12]){from.set(at[0],at[1]+h,at[2]);to.set(at[0]+dist*Math.cos(p)*Math.sin(yaw+a),at[1]+dist*Math.sin(p),at[2]+dist*Math.cos(p)*Math.cos(yaw+a)).sub(from).normalize();ray.set(from,to);ray.near=.3;ray.far=dist+.2;let hit=null;for(const o of near){const h=ray.intersectObject(o,false)[0];if(h&&(!hit||h.distance<hit.distance))hit=h;await rest()}if(hit)free=Math.min(free,hit.distance);
   // Other people are tested as simple upright shapes. Their skinned meshes are too slow to test.
   for(const o of people)if(o!==actor){q.copy(o.position);q.y=from.y;const along=q.sub(from).dot(to);if(along>.3&&along<dist&&q.addScaledVector(to,-along).setY(0).length()<.32)free=Math.min(free,along)}}
  const score=free-Math.abs(a)*.25-(p-pitch)*.6;if(!best||score>best.score)best={score,free,yaw:yaw+a,pitch:p};if(free===dist&&!a&&p===pitch)return best}}
 return best
}
// How much of the picture a panel hides: on the left on a wide screen, below on a narrow one.
export function panelCover(ui,frame){
 let cover=null;const read=()=>{cover=ui.hidden?null:ui.offsetWidth<frame.clientWidth*.6?{x:ui.offsetWidth+10,y:0}:{x:0,y:ui.offsetHeight+10}};
 new ResizeObserver(read).observe(ui);return {read,get now(){return ui.hidden?null:cover}}
}
