import * as T from './three.module.min.js';
// Shared work surfaces respond to both the NPC schedule and the player's tools.
export function fieldWork({scene,kit,mat,add,box,steel,dark,extraInfo,world,groundAt,rnd,water}){
 const gold=mat(0xda9228,.14,.21,{emissive:0x392200}),oil=[];
 const slick=new T.CircleGeometry(1,16);
 for(let i=0;i<19;i++){
  const o=add(slick,gold,0,.561+i*.00035,0,scene,false);
  o.userData={info:'ponds:oil',x:[-9.63,-8.925,-8.24][i%3]+(rnd()-.5)*.31,z:-.76+rnd()*1.12,r:.049+rnd()*.065,phase:rnd()*6.28};
  o.rotation.x=-Math.PI/2;oil.push(o)
 }
 const sod=mat(0x352119,.58),earth=mat(0x63422a,.88);
 const wet=kit?heap():box(0,.291,-5.67,.7,.015,1.25,sod,scene);
 // Freshly turned cake: dark, damp and lumpy, thinning out at its edge.
 function heap(){const g=new T.PlaneGeometry(.78,1.28,26,40);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=Math.min(1,(.39-Math.abs(x))/.14,(.64-Math.abs(z))/.14),h=.5*Math.sin(x*31+3*Math.sin(z*13))*Math.sin(z*27+2*Math.sin(x*19))+.3*Math.sin(x*67+z*41)*Math.sin(z*73-x*29);p.setY(i,-.05+.05*Math.sqrt(Math.max(0,e))+.022*h*e);const t=.75+.5*h;c.set([t,t,t],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return add(g,mat(0x3c281b,.62,0,{vertexColors:true}),0,.3,-5.6,scene)}wet.visible=false;
 const bare=!kit;if(bare)for(const cx of [-2.6,.4])for(let j=-4;j<=4;j++){
  const m=add(new T.CylinderGeometry(.058,.071,1.3,7),j%2?earth:sod,cx+j*.244,.274,-5.6);m.rotation.x=Math.PI/2
 }
 // Pump on a bolted base where the technician kneels.
 const teal=mat(0x167571,.48,.53);
 if(bare){
 box(-8.76,.02,-3,.31,.08,.68,dark);
 for(const dz of [-.2,.2]){
  const m=add(new T.CylinderGeometry(.128,.128,.32,16),teal,-8.74,.235,-3+dz);m.rotation.x=Math.PI/2;
  for(let j=-2;j<=2;j++)box(-8.626,.225+j*.032,-3+dz,.028,.012,.27,steel)
 }
 }
 extraInfo.push(['ponds:pump house',[-8.74,.23,-3],[.34,.45,.73]]);
 const effects=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe2fff5}),32);
 effects.frustumCulled=false;effects.count=0;scene.add(effects);
 const pose=new T.Object3D();
 let skim=0,turned=0,hook=null;
 const flows={
  trim(){water.trim()},
  clearScreen(){skim=17;return oil.length},
  turnBed(x){wet.position.x=x< -1.1?Math.max(-3.43,Math.min(-1.77,x)):Math.max(-.43,Math.min(1.23,x));turned=22},
  hook(f){hook=f}
 };
 const emitter={put(k,x,y,z,s){
  pose.position.set(x,y,z);pose.scale.setScalar(s*.39);pose.updateMatrix();effects.setMatrixAt(effects.count++,pose.matrix)
 }};
 world.terrain=groundAt;
 const cues={rake:['scrape',2.6,1.35],dip:['plop',6,1.8],shovel:['shovel',3.2,1.06],kneel:['ratchet',1.24,.6],test:['pour',9,1.62],valve:['ratchet',6,1.65],dump:['thud',3,1.37],tip:['thud',3.5,1.65]};
 function step(dt,t,visitor,sound){
  effects.count=0;hook?.(emitter,t);if(effects.count)effects.instanceMatrix.needsUpdate=true;
  for(const r of world.roles){
   const {job,τ}=r.state,cue=cues[job],p=r.actor.g.position;
   // A pause for a chat keeps the count, so a stroke is heard and applied once.
   if(r.hold||visitor.isWalking()&&r.actor===visitor.player||!cue)continue;
   const beat=Math.floor((τ-cue[2])/cue[1]);
   if(beat>=0&&r.visit.once(job+beat)){
    sound.at(cue[0],p.x,p.z,5);
    if(job==='valve')water.trim();
    if(job==='rake')skim=Math.max(skim,6);
    if(job==='shovel'&&turned<5){wet.position.x=-2.6;turned=5}
   }
  }
  skim=Math.max(0,skim-dt);turned=Math.max(0,turned-dt);wet.visible=turned>0;wet.scale.y=Math.min(1,turned*.45);
  wet.position.y=.346;
  for(const o of oil){
   const d=o.userData,k=1-T.MathUtils.smoothstep(skim,0,3+d.phase*1.5);
   o.visible=k>.025;o.scale.set(k,k,1);o.position.set(d.x+.046*Math.sin(t*.55+d.phase),o.position.y,d.z+.065*Math.cos(t*.8+d.phase));
   o.scale.multiplyScalar(d.r);o.scale.y*=.66;o.rotation.z=d.phase+.18*Math.sin(t*.52+d.phase)
  }
 }
 return {flows,step,oil,aerators:water.aerators}
}
