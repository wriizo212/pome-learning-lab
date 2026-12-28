import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=lab102';
import {basins,basin,current,shore,routes} from './pond-route.mjs?v=lab56';

/*
 Everything that rides on or sits beside the water: scum rafts that drift with the current,
 gas domes, wet mud along the bank, palm litter, a floating sludge pump and flow arrows.
*/
export function pondSurface({scene,kit,ponds,crust,bubbles,rings,sites,hi,mat,add,box,cyl,pipe,stat,steel,dark,yellow,extraInfo,nature,palmRows}){
 let seed=913;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const o=new T.Object3D(),level=()=>ponds[0].surf.position.y;
 const put=(mesh,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix)};

 /* ---------- rafts of scum follow the anaerobic current ---------- */
 const home=basin('anaerobic');
 const place=r=>{do{r.x=home.cx+(rnd()-.5)*4.6;r.z=(rnd()-.5)*3.8}while(shore(home,r.x,r.z)>-.5);r.age=0;r.life=38+rnd()*60};
 const rafts=Array.from({length:crust.count},()=>{const r={turn:rnd()*6,spin:(rnd()-.5)*.05,sx:.08+rnd()*.34,sy:.06+rnd()*.2};place(r);r.age=rnd()*r.life;return r});
 crust.frustumCulled=false;
 function drift(dt){
  const y=level()+.012;
  rafts.forEach((r,i)=>{
   const [u,v]=current(home,r.x,r.z),l=Math.max(1,Math.hypot(u,v));
   r.x+=u/l*.045*dt;r.z+=v/l*.045*dt;r.turn+=r.spin*dt;r.age+=dt;
   if(r.age>r.life||shore(home,r.x,r.z)>-.3)place(r);
   const k=Math.min(1,r.age/3,(r.life-r.age)/3);
   o.position.set(r.x,y+i*.0002,r.z);o.rotation.set(-Math.PI/2,0,r.turn);o.scale.set(r.sx*k+.0001,r.sy*k+.0001,1);put(crust,i)
  });
  crust.instanceMatrix.needsUpdate=true
 }

 /* ---------- gas: a dome swells, bursts and leaves one ring ---------- */
 function breathe(time){
  const y=level();
  sites.forEach((b,i)=>{
   const f=(b.ph+time*b.sp*.4)%1,grow=f<.8?Math.sqrt(f/.8):0,r=.012+grow*(.03+.045*b.sp);
   o.position.set(b.x,y+.004,b.z);o.rotation.set(0,0,0);
   o.scale.set(f<.8?r*1.12:.0001,f<.8?r*(.62+.2*grow):.0001,f<.8?r*1.12:.0001);put(bubbles,i);
   const e=f<.8?0:(f-.8)/.2;o.position.y=y+.011;o.scale.setScalar(e>0?.05+e*.34:.0001);put(rings,i)
  });
  bubbles.instanceMatrix.needsUpdate=true;rings.instanceMatrix.needsUpdate=true
 }

 /* ---------- wet mud, palm litter and pruned fronds ---------- */
 const lump=new T.IcosahedronGeometry(1,1);{const p=lump.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getX(i)*5+p.getZ(i)*7);p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)}lump.computeVertexNormals()}
 const each=hi?96:52,mud=new T.InstancedMesh(lump,mat(0xffffff,.34,.04),each*3),tint=new T.Color();
 ponds.forEach((P,j)=>{for(let i=0;i<each;i++){
  const p=P.pts[Math.floor(rnd()*P.pts.length)],q=P.pts[(P.pts.indexOf(p)+1)%P.pts.length],f=rnd(),off=-.165+(rnd()-.5)*.12;
  const x=p.x+(q.x-p.x)*f+p.nx*off,z=p.z+(q.z-p.z)*f+p.nz*off;
  o.position.set(P.cx+x,.56+(-off-.165)*-.8-.012,z);o.rotation.set(0,rnd()*6.3,0);
  const s=.05+rnd()*.09;o.scale.set(s*1.5,.014+rnd()*.018,s);put(mud,j*each+i);
  mud.setColorAt(j*each+i,tint.setHex((nature?[0x5e4430,0x665838,0x5c6442]:[0x2c1c10,0x3c321a,0x39402a])[j]).multiplyScalar(.8+rnd()*.5))
 }});mud.receiveShadow=true;scene.add(mud);
 const leaf=new T.PlaneGeometry(1,1,3,1);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)*(1-Math.abs(x)*1.7));p.setZ(i,.05*Math.cos(x*3))}leaf.rotateX(-Math.PI/2);leaf.computeVertexNormals()}
 const litter=new T.InstancedMesh(leaf,mat(0xffffff,.8,0,{side:T.DoubleSide}),hi?46:24);
 for(let i=0;i<litter.count;i++){const b=basins[i%5?2:1];let x,z;do{x=b.cx+(rnd()-.5)*b.w;z=(rnd()-.5)*b.d}while(shore(b,x,z)>-.24||shore(b,x,z)<-.95);
  o.position.set(x,.566,z);o.rotation.set(0,rnd()*6.3,0);o.scale.set(.16+rnd()*.2,1,.018+rnd()*.014);put(litter,i);litter.setColorAt(i,tint.setHex([0x8a7238,0x6d5a2c,0x74803c][i%3]))}
 scene.add(litter);
 // Estates stack the pruned fronds between the rows, where they rot and protect the soil.
 const stems=new T.CylinderGeometry(.008,.026,1.5,5);stems.rotateZ(Math.PI/2);
 const pile=new T.InstancedMesh(stems,mat(0xffffff,.92),palmRows.length*11);
 palmRows.forEach(([x,z],j)=>{for(let i=0;i<11;i++){o.position.set(x+(rnd()-.5)*.34,.03+Math.floor(i/4)*.045,z+(i%4-1.5)*.13+(rnd()-.5)*.05);o.rotation.set((rnd()-.5)*.06,(rnd()-.5)*.5,(rnd()-.5)*.05);o.scale.setScalar(.7+rnd()*.4);put(pile,j*11+i);pile.setColorAt(j*11+i,tint.setHex(i%3?0x7a6238:0x8d8450).multiplyScalar(.75+rnd()*.4))}});
 pile.castShadow=pile.receiveShadow=true;scene.add(pile);

 /* ---------- floating sludge pump: lifts settled sludge to the drying bed ---------- */
 const raft=new T.Group(),spin=new T.Group();raft.position.set(-2.95,.57,-1.25);scene.add(raft);const bare=!kit;if(kit){kit.part('raft-D',raft);kit.part('fan-D',spin)}
 const drum=mat(0x20505c,.4,.2),motor=mat(0x2f6f9e,.42,.35),hose=mat(0x24292a,.72,.05),pale=mat(0xdfe5d8,.45,.1);
 if(bare){
 for(const s of [-1,1]){const m=add(new T.CapsuleGeometry(.075,.5,6,14),drum,0,.02,s*.2,raft);m.rotation.z=Math.PI/2;for(const u of [-.18,.18])box(u,.085,s*.2,.05,.02,.17,yellow,raft)}
 for(const u of [-.18,.18])box(u,.1,0,.05,.03,.5,steel,raft);
 box(0,.13,0,.34,.02,.26,pale,raft);cyl(0,.15,0,.085,.2,motor,raft,.09,20);
 for(let i=0;i<10;i++){const a=i*Math.PI/5;box(Math.cos(a)*.09,.17,Math.sin(a)*.09,.012,.15,.012,motor,raft)}
 cyl(0,.35,0,.098,.03,dark,raft,.098,20);cyl(0,-.4,0,.035,.55,steel,raft);
 }
 raft.add(spin);spin.position.y=.395;if(bare)for(let i=0;i<4;i++)box(0,0,0,.15,.008,.028,pale,spin).rotation.y=i*Math.PI/4;
 if(bare){mergeStatic(spin);mergeStatic(raft,new Set(spin.children))}
 raft.traverse(m=>{if(m.isMesh)m.userData.info='ponds:sludge pump'});
 if(bare){
 const curve=(pts,r,n=40)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,10),hose,0,0,0,stat);
 curve([[-2.95,.66,-1.36],[-2.9,.6,-1.62],[-3.08,.575,-1.86],[-3,.57,-2.08]],.038);
 for(const [x,z] of [[-2.93,-1.62],[-3.07,-1.86]])add(new T.TorusGeometry(.052,.024,8,18),yellow,x,.585,z);
 // The hose passes through a sleeve in the bank, so nobody trips on the crest track.
 pipe([-3,.55,-2.05],[-3,.5,-2.3],.055,steel);pipe([-3,.3,-3.0],[-3,.24,-3.22],.055,steel);
 curve([[-3,.25,-3.2],[-3,.06,-3.55],[-2.86,.045,-4.1],[-2.95,.09,-4.55],[-2.95,.36,-4.78],[-2.95,.37,-4.92]],.038,56);
 }
 const slurry=add(new T.CircleGeometry(.34,28),mat(0x24170d,.16,.06),-2.95,.293,-5.12,scene,false);slurry.rotation.x=-Math.PI/2;slurry.scale.y=.8;
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(.02,1),mat(0x2c1b0f,.2,.05),18);drops.frustumCulled=false;scene.add(drops);
 extraInfo.push(['ponds:sludge pump',[-2.95,.7,-1.25],[.75,.5,.6]]);

 /* ---------- arrows that travel the real route ---------- */
 const shape=new T.Shape([[-.07,.075],[.02,.075],[.09,0],[.02,-.075],[-.07,-.075],[.005,0]].map(p=>new T.Vector2(...p)));
 const chevron=new T.ShapeGeometry(shape);chevron.rotateX(-Math.PI/2);
 const lines=routes().map(l=>{let d=0;const at=l.points.map((p,i)=>i?d+=Math.hypot(...p.map((v,k)=>v-l.points[i-1][k])):0);return {...l,at,length:d,count:Math.max(2,Math.round(d/(l.kind==='pipe'?.36:.52)))}});
 const total=lines.reduce((n,l)=>n+l.count,0);
 const arrows=new T.InstancedMesh(chevron,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false,toneMapped:false}),total);
 arrows.frustumCulled=false;arrows.renderOrder=3;scene.add(arrows);
 {let i=0;for(const l of lines)for(let k=0;k<l.count;k++)arrows.setColorAt(i++,tint.setHex(l.kind==='pipe'?0xffd97a:0xd9f58a))}
 let shown=false,walk=0;const from=new T.Vector3(),to=new T.Vector3();
 function guide(dt,storm){
  walk+=dt*(.42+.3*storm);let i=0;
  const lift=storm*.12;
  for(const l of lines){
   const on=l.kind==='pipe'||shown;
   for(let k=0;k<l.count;k++,i++){
    const s=(walk+k*l.length/l.count)%l.length;let j=1;while(j<l.at.length-1&&l.at[j]<s)j++;
    const f=(s-l.at[j-1])/Math.max(1e-6,l.at[j]-l.at[j-1]);
    from.set(...l.points[j-1]);to.set(...l.points[j]);
    o.position.copy(from).lerp(to,f);if(l.kind==='pond')o.position.y+=lift;
    const flat=Math.hypot(to.x-from.x,to.z-from.z);
    o.rotation.set(0,Math.atan2(from.z-to.z,to.x-from.x),Math.atan2(to.y-from.y,flat),'YXZ');
    const end=Math.min(1,s/.14,(l.length-s)/.14);
    o.scale.setScalar(on?Math.max(.0001,end*(l.kind==='pipe'?.62:1)):.0001);put(arrows,i)
   }
  }
  o.rotation.order='XYZ';arrows.instanceMatrix.needsUpdate=true
 }

 /* ---------- one ring of light around a chosen basin ---------- */
 const band=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xd9f58a,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,toneMapped:false}));band.renderOrder=4;band.frustumCulled=false;band.visible=false;scene.add(band);
 const bands={};let glow=0,fade=0;
 function outlineOf(key){
  if(bands[key])return bands[key];
  const b=basins.find(b=>b.key===key)||{cx:9.45,cz:1.6,w:1.15,d:.7,r:.05},pts=ponds[['','anaerobic','facultative','aerobic'].indexOf(key)-1]?.pts,pos=[],idx=[];
  const ringPts=pts?pts.map(p=>[b.cx+p.x-p.nx*.12,p.z-p.nz*.12,b.cx+p.x+p.nx*.06,p.z+p.nz*.06]):[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.cx+u*b.w/2,b.cz+v*b.d/2,b.cx+u*(b.w/2+.12),b.cz+v*(b.d/2+.12)]);
  const y=pts?.735:key==='trap'?.66:.5;
  ringPts.forEach(([a,c,d,e],i)=>{pos.push(a,y,c,d,y,e);const n=ringPts.length*2,k=i*2;idx.push(k,k+1,(k+2)%n,k+1,(k+3)%n,(k+2)%n)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return bands[key]=g
 }
 function mark(key,good=true,seconds=2.4){band.geometry=outlineOf(key);band.material.color.setHex(good?0xd9f58a:0xffb14a);band.visible=true;glow=seconds;fade=0}

 function step(dt,time,storm){
  if(crust.visible)drift(dt);
  if(bubbles.visible)breathe(time);
  guide(dt,storm);
  spin.rotation.y=time*9;raft.position.y=level()+.01+.006*Math.sin(time*2.1);raft.rotation.set(.012*Math.sin(time*1.7),.03*Math.sin(time*.31),.012*Math.cos(time*1.4));
  for(let i=0;i<18;i++){const f=(time*1.35+i/18)%1;o.position.set(-2.95+(i%3-1)*.014,.36-.07*f-.0*f,-4.93-.12*f);o.rotation.set(0,0,0);o.scale.setScalar(.7+.5*(i%4)/3);put(drops,i)}
  drops.instanceMatrix.needsUpdate=true;
  if(glow>0){glow-=dt;fade+=dt;band.material.opacity=Math.min(1,glow*2)*(.62+.3*Math.cos(fade*7));if(glow<=0)band.visible=false}
 }
 return {step,mark,get flow(){return shown},showFlow(on){shown=on},rafts,lines,arrows}
}
