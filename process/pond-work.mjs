import * as T from './three.module.min.js';
import {canvas as drawing,texture} from './life.mjs?v=lab102';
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
 // Freshly turned cake: a low ragged mound of damp clods. Its rim dips below the dry cake, so the
 // edge follows the lumps and never shows the shape of the sheet it is made from.
 function heap(){
  let seed=41;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),grid=Float32Array.from({length:1024},r),f=t=>t*t*(3-2*t);
  const noise=(x,z)=>{const u=x+40,v=z+40,i=Math.floor(u),j=Math.floor(v),a=f(u-i),b=f(v-j),q=(p,o)=>grid[(o&31)*32+(p&31)];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
  const rim=(x,z)=>{const a=Math.atan2(z,x);return Math.hypot(x/.5,z/.6)/(1+.16*Math.sin(a*3+1)+.1*Math.sin(a*5+2.4)+.22*(noise(x*9,z*9)-.5))},rise=(x,z)=>{const d=rim(x,z),k=1-T.MathUtils.smoothstep(d,.45,1.02);return -.03+k*(.05+.075*Math.pow(noise(x*8,z*8),1.6)+.036*noise(x*21,z*21)+.014*noise(x*47,z*47))};
  const g=new T.PlaneGeometry(1.16,1.36,64,74);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=rise(x,z),dry=T.MathUtils.smoothstep(rim(x,z),.55,1),low=.62+.55*T.MathUtils.smoothstep(y,0,.11);p.setY(i,y);c.set([(1+.75*dry)*low,(1+.72*dry)*low,(1+.62*dry)*low],i*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
  const skin=texture(drawing(128,(q,s)=>{const im=q.createImageData(s,s);for(let i=0;i<s*s;i++){const x=i%s/s*32,y=(i/s|0)/s*32,k=255*(.62*noise(x,y)+.38*noise(x*2,y*2));im.data.set([k,k,k,255],i*4)}q.putImageData(im,0,0)}),{repeat:[1.6,1.9]});const soil=mat(0x33231a,.7,0,{vertexColors:true,bumpMap:skin,bumpScale:.6}),m=add(g,soil,0,.285,-5.6,scene);
  // Loose clods, larger on the mound and fewer beyond its rim.
  const q=new T.IcosahedronGeometry(1,1),u=q.attributes.position,w=new T.Vector3();for(let i=0;i<u.count;i++){w.fromBufferAttribute(u,i);w.multiplyScalar(.8+.4*noise(w.x*2.3+5,w.y*2.3+w.z*1.7));u.setXYZ(i,w.x,w.y*.72,w.z)}q.computeVertexNormals();
  const clod=new T.InstancedMesh(q,mat(0x3a281c,.78),84),o=new T.Object3D(),tone=new T.Color();for(let i=0;i<84;i++){const a=r()*6.283,d=Math.sqrt(r())*1.12,x=.48*d*Math.cos(a),z=.57*d*Math.sin(a),s=.012+.036*r()*r()*(1.35-.7*d);o.position.set(x,Math.max(0,rise(x,z))+s*.3,z);o.rotation.set(r()*6,r()*6,r()*6);o.scale.setScalar(s);o.updateMatrix();clod.setMatrixAt(i,o.matrix);clod.setColorAt(i,tone.setScalar(.7+r()*.9))}
  clod.castShadow=clod.receiveShadow=true;m.add(clod);return m
 }
 wet.visible=false;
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
  turnBed(x){wet.position.x=x< -1.1?Math.max(-3.26,Math.min(-1.94,x)):Math.max(-.26,Math.min(1.06,x));turned=22},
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
  wet.position.y=kit?.285:.346;
  for(const o of oil){
   const d=o.userData,k=1-T.MathUtils.smoothstep(skim,0,3+d.phase*1.5);
   o.visible=k>.025;o.scale.set(k,k,1);o.position.set(d.x+.046*Math.sin(t*.55+d.phase),o.position.y,d.z+.065*Math.cos(t*.8+d.phase));
   o.scale.multiplyScalar(d.r);o.scale.y*=.66;o.rotation.z=d.phase+.18*Math.sin(t*.52+d.phase)
  }
 }
 return {flows,step,oil,aerators:water.aerators}
}
