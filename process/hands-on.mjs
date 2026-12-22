import * as T from './three.module.min.js';
/*
 What the player can reach, and what their hands do in first person.
 reachMarks(): a coloured shell around an object within reach, a pointer above a place to work,
 and a pale copy of a tool at the spot it came from. viewHands(): gloved hands that follow the tool.
*/
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const READY=new T.Color(0xd9f58a),MISSING=new T.Color(0xffb84d);

export function reachMarks(scene,items,camera){
 // Push each surface out along its normal and draw only the far side: a clean outline.
 const outline=(opacity,grow)=>{
  const m=new T.MeshBasicMaterial({color:READY,side:T.BackSide,transparent:true,opacity,depthWrite:false});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*'+grow.toFixed(4)+';')};
  m.customProgramCacheKey=()=>'reach'+grow;return m
 };
 const glow=outline(.95,.011),ghost=new T.MeshBasicMaterial({color:0xd9f58a,transparent:true,opacity:.24,depthWrite:false});
 const shell=(mesh,material)=>{
  const g=new T.Group();mesh.updateMatrixWorld(true);
  const back=new T.Matrix4().copy(mesh.matrixWorld).invert();
  mesh.traverse(m=>{if(!m.isMesh)return;const c=new T.Mesh(m.geometry,material);c.matrixAutoUpdate=false;c.matrix.multiplyMatrices(back,m.matrixWorld);c.castShadow=c.receiveShadow=false;c.renderOrder=4;g.add(c)});
  g.visible=false;g.rotation.order=mesh.rotation.order;return g
 };
 for(const it of items){
  it.glow=shell(it.mesh,glow);it.mesh.add(it.glow);
  it.ghost=shell(it.mesh,ghost);it.ghost.position.copy(it.mesh.position);it.ghost.quaternion.copy(it.mesh.quaternion);scene.add(it.ghost)
 }
 // Pointer: a small arrow over the place, with a ring on the ground or bench under it.
 const pointer=new T.Group(),paint=new T.MeshBasicMaterial({color:READY,transparent:true,opacity:.95,depthWrite:false,depthTest:false});
 const arrow=new T.Mesh(new T.ConeGeometry(.055,.1,4),paint);arrow.rotation.x=Math.PI;arrow.renderOrder=8;
 const band=new T.Mesh(new T.TorusGeometry(.085,.008,6,28),paint);band.rotation.x=Math.PI/2;band.position.y=.085;band.renderOrder=8;
 pointer.add(arrow,band);pointer.visible=false;scene.add(pointer);
 let time=0,last=null;
 return {
  pointer,
  // item: outlined. place: {x,y,z}. ready: false when a tool is missing. home: item to put back.
  update(dt,{item=null,place=null,ready=true,home=null}={},still=false){
   time+=dt;
   const pulse=still?1:.82+.18*Math.sin(time*5);
   if(last&&last!==item)last.glow.visible=false;
   last=item;if(item){item.glow.visible=true;glow.opacity=.95*pulse}
   for(const it of items)if(it.ghost.visible!==(it===home))it.ghost.visible=it===home;
   if(home)ghost.opacity=.2+.09*pulse;
   pointer.visible=!!place;
   if(place){pointer.position.set(place.x,place.y+(still?0:.025*Math.sin(time*3.4)),place.z);pointer.rotation.y=still?0:time*.9;pointer.scale.setScalar(Math.max(.3,Math.min(1.1,pointer.position.distanceTo(camera.position)*.62)));paint.color.copy(ready?READY:MISSING)}
  }
 }
}

const LONG=new Set(['rake','shovel']);
export function viewHands(scene,camera,mat){
 const root=new T.Group(),leather=mat(0xbd883e,.78,.02),seam=mat(0x91672d,.8,.02),sleeve=mat(0x18384b,.9,.02),stripe=mat(0xdfe6d8,.5,.05);
 root.visible=false;scene.add(root);
 const ball=new T.SphereGeometry(1,14,10),tube=new T.CylinderGeometry(1,1.08,1,16);
 const caps=[[.0098,.024],[.0092,.019],[.0084,.014]].map(([r,l])=>new T.CapsuleGeometry(r,l,5,12)),guard=mat(0x26343a,.62,.05);
 // A glove closed round a handle that runs along z. Each finger has three bones and wraps the grip.
 function glove(side){
  const g=new T.Group();
  const put=(x,y,z,w,h,d,m=leather,geo=ball)=>{const o=new T.Mesh(geo,m);o.position.set(x*side,y,z);o.scale.set(w,h,d);g.add(o);return o};
  put(.024,-.004,.001,.0165,.029,.041);put(.022,-.026,.012,.018,.02,.032);
  put(.035,.004,-.001,.0075,.018,.034,guard);
  const fingers=[],bends=[1.02,1.3,1.05];
  for(let i=0;i<4;i++){
   const root=new T.Group();root.position.set(.024*side,.021,.0305-i*.0203);root.rotation.z=.55*side;g.add(root);
   let at=root;const joints=[root],length=[.03,.0245,.018],size=i===3?.88:i===0?.95:1;
   for(let j=0;j<3;j++){
    const bone=new T.Mesh(caps[j],j===1?seam:leather);bone.position.y=length[j]*.5*size;bone.scale.setScalar(size);at.add(bone);
    if(j<2){const next=new T.Group();next.position.y=length[j]*size;next.rotation.z=bends[j]*side;at.add(next);joints.push(next);at=next}
   }
   put(.029,.02,.0305-i*.0203,.0085,.0085,.0078,guard);fingers.push(joints)
  }
  const base=new T.Group();base.position.set(.012*side,-.021,.034);base.rotation.set(-.5,0,1.0*side);g.add(base);
  const t1=new T.Mesh(caps[0],leather);t1.position.y=.013;const tip=new T.Group();tip.position.y=.03;tip.rotation.z=-.5*side;const t2=new T.Mesh(caps[1],seam);t2.position.y=.01;tip.add(t2);base.add(t1,tip);
  const cuff=new T.Group();cuff.position.set(.029*side,-.034,.036);cuff.rotation.set(.98,0,.4*side);g.add(cuff);
  const ring=new T.Mesh(tube,seam);ring.scale.set(.0335,.03,.031);
  const heel=new T.Mesh(ball,leather);heel.scale.set(.0325,.026,.0305);heel.position.y=.013;cuff.add(heel);
  const edge=new T.Mesh(tube,guard);edge.scale.set(.0345,.006,.032);edge.position.y=-.014;
  const arm=new T.Mesh(tube,sleeve);arm.scale.set(.0365,.2,.034);arm.position.y=-.112;
  const band=new T.Mesh(tube,stripe);band.scale.set(.0376,.016,.0352);band.position.y=-.075;
  cuff.add(ring,edge,arm,band);
  g.fingers=fingers;root.add(g);return g
 }
 const right=glove(1),left=glove(-1),holder=new T.Group();root.add(holder);
 const models=new Map();let shown=null,time=0,walk=0,lift=0;
 function tool(kind,mesh){
  let m=models.get(kind);
  if(!m&&mesh){
   m=new T.Group();const c=mesh.clone();c.visible=true;c.position.set(0,0,0);
   // Outline shells stay with the object on the ground.
   for(const o of [...c.children])if(o.isGroup&&o.renderOrder===0&&o.children[0]?.renderOrder===4)c.remove(o);
   c.traverse(o=>{delete o.userData.info;o.castShadow=false});
   if(LONG.has(kind)){c.rotation.set(0,Math.PI/2,0);c.position.set(0,-.024,-.3);c.scale.setScalar(.78)}
   else if(kind==='extinguisher'){c.scale.setScalar(.74);c.position.set(0,-.29,-.03)}
   else{c.scale.setScalar(.8);c.position.set(0,kind==='bottle'?-.052:-.008,-.012)}
   m.add(c);m.visible=false;holder.add(m);models.set(kind,m)
  }
  return m
 }
 const at={x:0,y:0,z:0,rx:0,ry:0,rz:0};
 return {
  root,tool,
  update(dt,{on,kind,mesh,job,τ=0,speed=0,steady=false,empty=false}){
   const use=!!job,valve=job==='valve';
   if(!on||(!kind&&!valve)){root.visible=false;return}
   time+=dt;walk+=dt*(3.2+speed*3.1)*(speed>.1?1:0);
   const m=kind?tool(kind,mesh):null;
   if(m!==shown){if(shown)shown.visible=false;shown=m;lift=0}
   if(m)m.visible=!valve;
   root.visible=true;lift+=(1-lift)*(1-Math.exp(-dt*9));
   const long=LONG.has(kind),bob=steady?0:Math.min(1,speed/1.5),run=T.MathUtils.smoothstep(speed,1.7,2.9);
   Object.assign(at,{x:.17,y:-.17,z:-.45,rx:-.06,ry:.16,rz:0});
   at.y+=bob*.007*Math.sin(walk*2)-run*.05;at.x+=bob*.005*Math.sin(walk);at.rx-=run*.24;
   if(long){at.x=.13;at.y-=.03;at.rx=.12;at.ry=.2}
   if(kind==='extinguisher'){at.y+=.05;at.z=-.5}
   let hand=0;
   if(use&&job==='rake'){const f=(τ%2.6)/2.6,out=smooth(f/.4)-smooth((f-.45)/.42);at.z-=.17*out;at.rx=-.2+.1*out;at.y+=.03*out;hand=1}
   else if(use&&job==='shovel'){const f=(τ%3.2)/3.2,dig=smooth(f/.28)-smooth((f-.34)/.2),toss=smooth((f-.56)/.16)-smooth((f-.78)/.2);at.rx=-.34*dig+.3*toss;at.z-=.1*dig;at.y-=.03*dig-.09*toss;at.ry+=.5*toss;hand=1}
   else if(use&&job==='dip'){const down=smooth((τ-.4)/.9)-smooth((τ-2.6)/.8);at.y-=.05*down;at.z-=.13*down;at.x-=.05*down;at.rx=-.5*down;at.rz=-.35*(smooth((τ-1.1)/.4)-smooth((τ-2.4)/.4))}
   else if(use&&job==='detector'){const up=smooth(τ/.4)-smooth((τ-3)/.45);at.x-=.09*up;at.y+=.075*up;at.z+=.02*up;at.ry=.16-.14*up;at.rx=.1*up;at.rx+=.012*Math.sin(τ*9)*up}
   else if(use&&job==='spray'){at.ry=.16+.26*Math.sin(τ*3.2);at.y+=.004*Math.sin(τ*41);at.rx=-.1}
   else if(use&&job==='test'){const up=smooth(τ/.5)-smooth((τ-3.9)/.5);at.x-=.1*up;at.y+=.05*up;at.rz=.5*up*(smooth((τ-.8)/.4)-smooth((τ-2)/.4))}
   // Raise from below when a tool is first taken.
   at.y-=.2*(1-lift);
   holder.position.set(at.x,at.y,at.z);holder.rotation.set(at.rx,at.ry,at.rz,'YXZ');
   right.position.copy(holder.position);right.quaternion.copy(holder.quaternion);right.translateZ(.012);
   left.visible=valve||long||hand>0;
   if(long){left.position.set(0,.002,-.25).applyQuaternion(holder.quaternion).add(holder.position);left.quaternion.copy(holder.quaternion)}
   if(valve){
    // Both hands turn the wheel, slip back and take a new grip.
    const f=τ%1,a=.62-1.24*(smooth(f/.72)-smooth((f-.72)/.28)),open=Math.sin(Math.max(0,f-.72)*Math.PI/.28);
    for(const [h,s] of [[right,1],[left,-1]]){
     h.position.set(s*.15*Math.cos(a),-.13+s*.15*Math.sin(a),-.5+.035*open);h.rotation.set(-.25,-s*.35,a,'YXZ')
    }
   }
   const slack=valve?Math.sin(Math.max(0,(τ%1)-.72)*Math.PI/.28):use?0:.08+.05*Math.sin(time*1.4);
   for(const g of [right,left]){const side=g===right?1:-1;for(const [a,b,c] of g.fingers){a.rotation.z=side*(.55-.5*slack);b.rotation.z=side*(1.02-.7*slack);c.rotation.z=side*(1.3-.8*slack)}}
   // Keep the hands inside a narrow phone view.
   root.scale.setScalar(1);root.position.copy(camera.position);root.quaternion.copy(camera.quaternion);
   const narrow=Math.min(1,camera.aspect/1.15);if(narrow<1){right.position.x*=narrow;left.position.x*=narrow;holder.position.x*=narrow}
  }
 }
}
