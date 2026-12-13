import * as T from './three.module.min.js';
import {kit} from './molecules.mjs?v=shift27';

// The instrument layer has its own depth buffer so the cockpit stays in front of cutaway walls.
export function skiff(){
 const deck=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,2000);
 lens.position.z=1000;
 deck.add(new T.HemisphereLight(0xf2ffff,0x8293b1,1.85));
 const sun=new T.DirectionalLight(0xfff6d4,3);sun.position.set(-4,7,4);deck.add(sun);
 const rim=new T.DirectionalLight(0x56ffff,4);rim.position.set(4,2,-4);deck.add(rim);
 const coat=(color,metalness=.3,roughness=.27)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const led=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const white=coat(0xe0f5f3),gold=coat(0xff8122),steel=coat(0x213b49,.68),glass=coat(0x095975,.62,.13),black=coat(0x071621,.18),lime=led(0xd6ff75),cyan=led(0x57fbff),hot=led(0xffbe63);
 const oval=new T.SphereGeometry(1,24,16),cube=new T.BoxGeometry(),circle=new T.TorusGeometry(1,.09,8,36);
 function part(p,g,m,x,y,z,a=1,b=a,c=a){
  const n=g?new T.Mesh(g,m):new T.Group();p.add(n);n.position.set(x,y,z);n.scale.set(a,b,c);return n
 }
 const group=(p,x=0,y=0,z=0)=>part(p,null,null,x,y,z);
 const ball=(p,m,...args)=>part(p,oval,m,...args),bar=(p,m,...args)=>part(p,cube,m,...args);
 const hoop=(p,m,...args)=>part(p,circle,m,...args);
 const ship=group(deck),helm=group(deck),bot=group(deck),head=group(bot,0,.46,0);
 ball(ship,steel,0,0,0,1.09,.61,2.02);
 ball(ship,white,0,.15,-.07,1.04,.56,1.99);
 ball(ship,glass,0,.5,-.25,.79,.62,1.21);
 hoop(ship,gold,0,.48,.14,.77,.62,.75).rotation.x=.23;
 ball(ship,steel,0,.01,1.52,.71,.43,.56);
 bar(ship,cyan,0,.06,2.08,.72,.065,.04);
 const fans=[],jets=[],eyes=[],arms=[];
 for(const s of [-1,1]){
  bar(ship,steel,s*1.25,0,.26,2,.16,.87).rotation.y=-s*.29;
  ball(ship,gold,s*1.97,.07,.23,.49,.41,1.24);
  const fan=group(ship,s*1.97,.43,.14);fan.rotation.x=-Math.PI/2;
  ball(fan,black,0,0,0,.64,.64,.11);hoop(fan,white,0,0,.02,.66);hoop(fan,cyan,0,0,.12,.57);
  const rotor=group(fan,0,0,.14);fans.push(rotor);
  for(let i=0;i<3;i++)bar(rotor,steel,0,0,0,1.1,.09,.04).rotation.z=i*Math.PI/3;
  ball(rotor,white,0,0,.05,.135);
  ball(ship,steel,s*1.97,.02,1.33,.36,.36,.38);
  hoop(ship,cyan,s*1.97,.02,1.64,.245);
  jets.push(ball(ship,cyan,s*1.97,.02,1.66,.16,.16,.42));
  const tail=group(ship,s*.84,.36,1.04);tail.rotation.z=-s*.36;
  bar(tail,gold,0,0,0,.105,.87,.61).rotation.x=.36;
  ball(tail,lime,0,.42,.17,.067);
  bar(helm,steel,s*2,-.16,0,2.24,.38,.43).rotation.z=s*.33;
  bar(helm,cyan,s*2,.05,.24,2.24,.04,.04).rotation.z=s*.33;
  bar(helm,black,s*2.94,1.04,0,.16,2.06,.25).rotation.z=-s*.39;
  for(let i=0;i<5;i++)bar(helm,i<4?cyan:hot,s*(.47+i*.12),.1,.52,.07,.08+.037*i,.05);
 }
 ball(helm,steel,0,-.18,0,1.55,.74,.46);ball(helm,black,0,-.21,.21,1.36,.69,.29);
 hoop(helm,lime,0,.095,.54,.235);bar(helm,lime,0,.095,.54,.68,.022,.02);
 // Procedural brushed alloy, enamel stripe and tail identification plate.
 const plate=document.createElement('canvas');plate.width=512;plate.height=128;
 const pen=plate.getContext('2d');
 pen.fillStyle='#0c242b';pen.fillRect(0,0,512,128);
 for(let i=0;i<128;i++){pen.fillStyle='rgba(137,207,220,'+(.045+.04*Math.sin(i*17))+')';pen.fillRect(0,i,512,1)}
 pen.fillStyle='#e4fff5';pen.font='900 76px system-ui';pen.fillText('A Q • 01',38,91);
 pen.fillStyle='#d7ff85';for(let i=0;i<3;i++){pen.beginPath();const x=373+i*39;pen.moveTo(x,23);pen.lineTo(x+24,23);pen.lineTo(x+8,100);pen.lineTo(x-16,100);pen.fill()}
 const badgeMap=new T.CanvasTexture(plate);badgeMap.colorSpace=T.SRGBColorSpace;
 const badge=new T.MeshBasicMaterial({map:badgeMap,toneMapped:false});
 part(ship,new T.PlaneGeometry(.85,.213),badge,0,.21,2.106);
 const vent=new T.BoxGeometry(.45,.037,.06),louvers=new T.InstancedMesh(vent,steel,8);
 const jig=new T.Object3D();ship.add(louvers);
 const streak=new T.MeshBasicMaterial({color:0x42efff,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false});
 const glow=new T.ConeGeometry(.2,1.25,20,1,true),plumes=[];
 const lamp=led(0xff6448),green=led(0x64ff99);
 for(const s of [-1,1]){
  const x=s*1.97;
  hoop(ship,steel,x,.02,1.60,.32);
  hoop(ship,white,x,.02,1.5,.39);
  const flame=part(ship,glow,streak,x,.02,2.26);flame.rotation.x=Math.PI/2;plumes.push(flame);
  const rail=bar(ship,white,s*1.21,.136,.29,.66,.105,.71);rail.rotation.y=-s*.3;
  for(let i=0;i<4;i++){
   jig.position.set(s*1.2,.198,.055+i*.137);jig.rotation.y=-s*.3;jig.updateMatrix();
   louvers.setMatrixAt((s===1?4:0)+i,jig.matrix)
  }
  ball(ship,s===1?green:lamp,s*2.56,.43,.14,.096);
  bar(ship,steel,s*.73,.12,1.32,.084,.13,1.1).rotation.x=.1;
  ball(ship,white,s*.55,-.34,1.25,.18,.17,.52);
  bar(ship,cyan,s*.63,-.23,1.67,.19,.046,.048);
  const outer=hoop(ship,steel,0,.39,-.53,.8,.72,.7);outer.rotation.x=-.26*s;outer.position.z=s*.51;
  // Cushioned canopy frame, latch handles and backlit instrument bezels.
  bar(helm,white,s*2.84,.84,.3,.042,1.58,.06).rotation.z=-s*.39;
  bar(helm,steel,s*1.73,.02,.38,.78,.35,.13).rotation.z=s*.28;
  bar(helm,black,s*1.73,.04,.49,.69,.26,.12).rotation.z=s*.28;
  bar(helm,hot,s*1.73,.06,.58,.56,.035,.08).rotation.z=s*.28;
  ball(helm,white,s*1.36,.13,.52,.044);
  ball(helm,white,s*2.09,.32,.52,.044)
 }
 const horizon=group(helm,0,.095,.59),bars=[];
 for(const s of [-1,1]){
  bar(horizon,cyan,s*.104,0,0,.13,.014,.021);
  for(let i=0;i<5;i++)bars.push(bar(helm,lime,s*(.47+i*.12),.11,.56,.048,.02,.025))
 }
 const airframe=group(deck),touch=matchMedia('(pointer:coarse)');
 function park(){if(ship.parent!==deck)deck.add(ship);if(airframe.parent!==deck)deck.add(airframe)}
 function mount(scene,craft,first,t){
  if(!craft){park();return}
  if(airframe.parent!==scene){scene.add(airframe);airframe.add(ship)}
  airframe.position.copy(craft.p);
  airframe.rotation.set(craft.pitch,-craft.yaw,0,'YXZ');
  ship.position.set(0,.004*Math.sin(t*4),0);ship.scale.setScalar(.071);
  ship.rotation.set(-craft.speed*.024,.015*Math.sin(t*2),craft.bank);
  ship.visible=!first
 }
 ball(bot,white,0,-.67,0,.65,.71,.53);ball(bot,steel,0,-.67,.35,.43,.41,.22);
 hoop(bot,cyan,0,-.67,.56,.21);ball(bot,cyan,0,-.67,.57,.091);
 ball(head,white,0,0,0,1.13,.91,.87);ball(head,black,0,-.04,.42,1.035,.73,.56);
 bar(head,steel,0,.93,0,.056,.48,.06);ball(head,lime,0,1.2,0,.13);
 for(const s of [-1,1]){
  ball(head,gold,s*1.06,.02,0,.216,.41,.38);
  eyes.push(ball(head,cyan,s*.4,.036,.945,.123,.211,.07));
  ball(head,hot,s*.62,-.19,.861,.104,.047,.037);
  const arm=group(bot,s*.59,-.44,0);arms.push(arm);
  ball(arm,steel,s*.14,-.2,0,.16,.36,.16);ball(arm,white,s*.19,-.5,.1,.24,.35,.29);
 }
 const mouth=ball(head,cyan,0,-.244,.97,.157,.04,.046);
 const {G,M}=kit(1.6),items=Array.from({length:3},()=>part(deck,G.h2o,M.h2o,0,0,0));
 let width=0,height=0;
 function scan(keys){
  items.forEach((n,i)=>{
   n.visible=!!keys;if(!keys)return;
   const k=keys[i];n.geometry=G[k];n.material=M[k];n.geometry.computeBoundingSphere();
  })
 }
 scan(null);
 function render(renderer,{w,h,t,bank,speed,talking,mood,first}){
  if(width!==w||height!==h){
   width=w;height=h;Object.assign(lens,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});lens.updateProjectionMatrix()
  }
  const s=Math.min(w/10,h/9,58),r=Math.min(42,w*.066,h*.094);
  ship.visible=!first;helm.visible=first;
  if(ship.parent===deck){
   ship.scale.setScalar(s);ship.position.set(0,-h*.5+s*1.62+Math.sin(3*t)*s*.065,0);
   ship.rotation.set(.42+speed*.115,.08*Math.sin(t)+bank,-bank*.52+.036*Math.sin(t*2))
  }
  horizon.rotation.z=-bank*.8;
  bars.forEach((b,i)=>{b.scale.y=.025+.04*(i%5);b.visible=(i%5)<=speed*5});
  plumes.forEach(n=>{n.scale.y=.12+speed*1.5;n.position.z=1.68+.625*n.scale.y});
  streak.opacity=.16+speed*.35+.035*Math.sin(t*36);
  helm.scale.setScalar(Math.min(w/6,h*.28));helm.position.y=-h/2;helm.rotation.z=-bank*.22;
  fans.forEach((n,i)=>n.rotation.z=t*(i?19:-19));jets.forEach(n=>n.scale.z=.27+speed*.96+.09*Math.sin(t*32));
  bot.scale.setScalar(r);bot.position.set(-w/2+r*2.02,-h/2+r*(1.87+.14*Math.sin(t*3)),150);
  if(ship.parent!==deck&&(touch.matches||w<=900)){
   const compact=Math.min(r,22,h*.064);bot.scale.setScalar(compact);
   bot.position.set(-w/2+compact*2.05,-h/2+105+compact*(1.62+.12*Math.sin(t*3)),150)
  }
  bot.rotation.y=.2+Math.sin(t*2)*.13;head.rotation.z=Math.sin(2*t)*.09+(mood<0?.32:0);
  head.rotation.x=talking?.095*Math.sin(t*11):mood>0?.18*Math.sin(t*8):0;
  for(let i=0;i<2;i++){
   eyes[i].scale.y=Math.sin(t*2.72)>.985?.023:mood>0?.095:.205;
   eyes[i].material=mood<0?hot:mood>0?lime:cyan;
   arms[i].rotation.z=(i?1:-1)*(mood>0?1.96+.35*Math.sin(10*t):i&&talking?1.36+.34*Math.sin(t*6):.21+.15*Math.sin(t*3))
  }
  mouth.scale.y=talking?.08+Math.sin(t*23)*.053:.032;
  const gap=Math.min(w*.271,156),size=Math.min(31,w*.056,h*.083);
  items.forEach((n,i)=>{
   if(!n.visible)return;
   n.position.set((i-1)*gap,h*.049+size*.09*Math.sin(t*2+i),200);n.rotation.set(.31*Math.sin(t),t*.86+i,.27);
   n.scale.setScalar(size/n.geometry.boundingSphere.radius)
  });
  const prev=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();
  try{renderer.render(deck,lens)}finally{renderer.autoClear=prev}
 }
 return {render,scan,mount,park};
}
