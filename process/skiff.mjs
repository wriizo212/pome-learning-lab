import {buildAirframe} from './airframe.mjs?v=shift29';
import {mergeStatic} from './life.mjs?v=shift26';
import * as T from './three.module.min.js';
import {kit} from './molecules.mjs?v=shift29';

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
 const drive=buildAirframe(ship),eyes=[],arms=[];
 for(const s of [-1,1]){
  bar(helm,steel,s*2,-.16,0,2.24,.38,.43).rotation.z=s*.33;
  bar(helm,cyan,s*2,.05,.24,2.24,.04,.04).rotation.z=s*.33;
  bar(helm,black,s*2.94,1.04,0,.16,2.06,.25).rotation.z=-s*.39;
  for(let i=0;i<5;i++)bar(helm,i<4?cyan:hot,s*(.47+i*.12),.1,.52,.07,.08+.037*i,.05);
 }
 ball(helm,steel,0,-.18,0,1.55,.74,.46);ball(helm,black,0,-.21,.21,1.36,.69,.29);
 hoop(helm,lime,0,.095,.54,.235);bar(helm,lime,0,.095,.54,.68,.022,.02);
 const dash=instrument();
 function instrument(){
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
  const face=new T.MeshBasicMaterial({map,toneMapped:false});
  for(const s of [-1,1]){
   const p=group(helm,1.65*s,.18,.57);p.rotation.z=.20*s;
   bar(p,steel,0,0,0,.99,.41,.05);bar(p,black,0,0,.04,.96,.38,.04);
   part(p,new T.PlaneGeometry(.90,.34),face,0,0,.065);
   for(let i=0;i<6;i++)bar(helm,i===0||i===5?hot:steel,s*(2.21+i*.055),.34+i*.021,.64,.028,.104,.024).rotation.z=s*.34;
   mergeStatic(p);
  }
  let value=-1;
  return speed=>{
   const v=Math.round(speed*100);
   if(v===value)return;value=v;
   ctx.fillStyle='#071b24';ctx.fillRect(0,0,512,192);
   ctx.font='bold 36px monospace';ctx.fillStyle='#84eade';ctx.fillText('AQ-01   /   VECTOR',21,44);
   for(let i=0;i<22;i++){ctx.fillStyle=i>v*.21?'#234551':i<17?'#93ede1':'#f9ba59';ctx.fillRect(20+21*i,64,16,44)}
   ctx.font='bold 50px monospace';ctx.fillStyle='#dcf7ad';ctx.fillText('THR   '+String(v).padStart(3,'0')+' %',20,169);map.needsUpdate=true
  }
 }
 for(const s of [-1,1]){
  // Cushioned canopy frame, latch handles and backlit instrument bezels.
  bar(helm,white,s*2.84,.84,.3,.042,1.58,.06).rotation.z=-s*.39;
  bar(helm,steel,s*1.73,.02,.38,.78,.35,.13).rotation.z=s*.28;
  bar(helm,black,s*1.73,.04,.49,.69,.26,.12).rotation.z=s*.28;
  bar(helm,hot,s*1.73,.06,.58,.56,.035,.08).rotation.z=s*.28;
  ball(helm,white,s*1.36,.13,.52,.044);
  ball(helm,white,s*2.09,.32,.52,.044)
 }
 mergeStatic(helm);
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
  ship.position.set(0,.004*Math.sin(t*4),0);ship.scale.setScalar(.081);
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
 function render(renderer,{w,h,t,bank,speed,talking,voiceLevel=0,mood,first}){
  if(width!==w||height!==h){
   width=w;height=h;Object.assign(lens,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});lens.updateProjectionMatrix()
  }
  const s=Math.min(w/10,h/8.1,65),r=Math.min(42,w*.066,h*.094);
  ship.visible=!first;helm.visible=first;
  if(ship.parent===deck){
   ship.scale.setScalar(s);ship.position.set(0,-h*.5+s*1.62+Math.sin(3*t)*s*.065,0);
   ship.rotation.set(.42+speed*.115,.08*Math.sin(t)+bank,-bank*.52+.036*Math.sin(t*2))
  }
  horizon.rotation.z=-bank*.8;
  bars.forEach((b,i)=>{b.scale.y=.025+.04*(i%5);b.visible=(i%5)<=speed*5});
  if(!first)drive(t,speed);else dash(speed);
  helm.scale.setScalar(Math.min(w/6,h*.28));helm.position.y=-h/2;helm.rotation.z=-bank*.22;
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
  mouth.scale.y=talking?.025+.112*voiceLevel:.032;
  const gap=Math.min(w*.271,156),size=Math.min(31,w*.056,h*.083);
  items.forEach((n,i)=>{
   if(!n.visible)return;
   n.position.set((i-1)*gap,h*.049+size*.09*Math.sin(t*2+i),200);n.rotation.set(.31*Math.sin(t),t*.86+i,.27);
   n.scale.setScalar(size/n.geometry.boundingSphere.radius)
  });
  const prev=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();
  try{renderer.render(deck,lens)}finally{renderer.autoClear=prev}
 }
 // The chase camera moves the ship from the overlay into a foggy, lit scene.
 // Compile that variant during the briefing, before the player takes control.
 let prepared=false;
 function prepare(renderer,camera,scene){
  if(prepared||!renderer.compileAsync)return;
  prepared=true;
  renderer.compileAsync(ship,camera,scene).catch(()=>{prepared=false})
 }
 return {render,scan,mount,park,prepare};
}
