import {buildAirframe} from './airframe.mjs?v=lab102';
import {mergeStatic} from './life.mjs?v=lab102';
import * as T from './three.module.min.js';
import {kit} from './molecules.mjs?v=lab102';

// The instrument layer has its own depth buffer so the cockpit stays in front of cutaway walls.
export function skiff(sky=null){
 const deck=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,2000);
 lens.position.z=1000;
 // Paint, canopy and metal pick up the same sky as the plant below.
 if(sky){deck.environment=sky;deck.environmentIntensity=.5}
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
 const drive=buildAirframe(ship),eyes=[],arms=[],brows=[];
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
  const ctx=c.getContext('2d',{willReadFrequently:true}),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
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
 function mount(scene,craft,mix,t){
  if(!craft){park();return}
  if(airframe.parent!==scene){scene.add(airframe);airframe.add(ship)}
  airframe.position.copy(craft.p);
  airframe.rotation.set(craft.pitch,-craft.yaw,0,'YXZ');
  ship.position.set(0,.004*Math.sin(t*4),0);ship.scale.setScalar(.081);
  // Nose down while it pushes, nose up while it slows, never both at once.
  ship.rotation.set(-craft.speed*.024-craft.squat*.9,.015*Math.sin(t*2),craft.bank);
  ship.visible=mix<.72
 }
 ball(bot,white,0,-.67,0,.65,.71,.53);ball(bot,steel,0,-.67,.35,.43,.41,.22);
 hoop(bot,cyan,0,-.67,.56,.21);ball(bot,cyan,0,-.67,.57,.091);
 ball(head,white,0,0,0,1.13,.91,.87);ball(head,black,0,-.04,.42,1.035,.73,.56);
 bar(head,steel,0,.93,0,.056,.48,.06);ball(head,lime,0,1.2,0,.13);
 for(const s of [-1,1]){
  ball(head,gold,s*1.06,.02,0,.216,.41,.38);
  eyes.push(ball(head,cyan,s*.4,.036,.945,.123,.211,.07));
  ball(head,hot,s*.62,-.19,.861,.104,.047,.037);
  brows.push(bar(head,lime,s*.4,.37,.87,.27,.05,.05));
  // Shoulder, elbow and a hand with one finger that can point at the subject.
  const arm=group(bot,s*.62,-.42,.02),elbow=group(arm,0,-.4,0);arms.push({arm,elbow,s});
  ball(arm,steel,0,-.17,0,.145,.27,.15);ball(elbow,white,0,-.2,.02,.17,.27,.18);
  ball(elbow,steel,0,-.45,.03,.135,.14,.13);
  const finger=ball(elbow,white,0,-.63,.04,.052,.15,.055);finger.visible=false;arms.at(-1).finger=finger
 }
 const mouth=ball(head,cyan,0,-.244,.97,.157,.04,.046);
 const smile=part(head,new T.TorusGeometry(.17,.032,8,18,Math.PI),cyan,0,-.2,.965);smile.visible=false;
 // Eye height, eye width, brow height, brow slope and mouth for each mood.
 const faces={calm:[.2,.123,.37,0,0],happy:[.1,.15,.42,-.12,1],wow:[.27,.16,.47,-.08,.6],think:[.15,.12,.36,.3,0],worry:[.2,.13,.39,-.42,-1],listen:[.225,.128,.42,.05,0]};
 const now=[.2,.123,.37,0,0],gaze={x:0,y:0,ex:0,ey:0,point:0,hop:0};
 // The mark Mira points at, and the dots that lead the eye to it.
 const mark=part(deck,circle,lime,0,0,190),dots=Array.from({length:6},()=>part(deck,oval,lime,0,0,189));
 const {G,M}=kit(1.6),items=Array.from({length:3},()=>part(deck,G.h2o,M.h2o,0,0,0));
 let width=0,height=0,shelf=1;
 function scan(keys){
  items.forEach((n,i)=>{
   n.visible=!!keys;if(!keys)return;
   const k=keys[i];n.geometry=G[k];n.material=M[k];n.geometry.computeBoundingSphere();
  })
 }
 scan(null);
 function render(renderer,{w,h,t,bank,speed,talking,voiceLevel=0,mix=0,dt=0,face='calm',look=null,point=false,hop=0}){
  if(width!==w||height!==h){
   width=w;height=h;Object.assign(lens,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});lens.updateProjectionMatrix()
  }
  const s=Math.min(w/10,h/8.1,65),r=Math.min(42,w*.066,h*.094);
  helm.visible=mix>.02;
  // The parked craft rises into its place after a landing instead of appearing.
  shelf=ship.parent===deck?t?Math.min(1,shelf+dt/.45):1:0;const settle=shelf*shelf*(3-2*shelf),rise=mix*mix*(3-2*mix);
  if(ship.parent===deck){
   ship.visible=mix<.98;
   ship.scale.setScalar(s);ship.position.set(0,-h*.5+s*1.62+Math.sin(3*t)*s*.065-(1-settle*(1-rise))*s*4.6,0);
   ship.rotation.set(.42+speed*.115,.08*Math.sin(t)+bank,-bank*.52+.036*Math.sin(t*2))
  }
  horizon.rotation.z=-bank*.8;
  bars.forEach((b,i)=>{b.scale.y=.025+.04*(i%5);b.visible=(i%5)<=speed*5});
  if(ship.visible)drive(t,speed);if(helm.visible)dash(speed);
  helm.scale.setScalar(Math.min(w/6,h*.28));helm.position.y=-h/2-(1-rise)*h*.42;helm.rotation.z=-bank*.22;
  bot.scale.setScalar(r);bot.position.set(-w/2+r*2.02,-h/2+r*(1.87+.14*Math.sin(t*3)),150);
  if(ship.parent!==deck&&(touch.matches||w<=900)){
   const compact=Math.min(r,22,h*.064);bot.scale.setScalar(compact);
   bot.position.set(-w/2+compact*2.05,-h/2+105+compact*(1.62+.12*Math.sin(t*3)),150)
  }
  // Head and eyes turn to the subject. Eyes lead, the head follows.
  const size0=bot.scale.x,soft=k=>t?1-Math.exp(-k*dt):1;
  const dx=look?look.x-bot.position.x:0,dy=look?look.y-bot.position.y-size0*.46:0,far=Math.hypot(dx,dy)||1;
  const tx=look?T.MathUtils.clamp(dx/(w*.45),-1,1):0,ty=look?T.MathUtils.clamp(dy/(h*.5),-1,1):0;
  gaze.x+=(tx-gaze.x)*soft(5);gaze.y+=(ty-gaze.y)*soft(5);gaze.ex+=(tx-gaze.ex)*soft(14);gaze.ey+=(ty-gaze.ey)*soft(14);
  gaze.point+=((point&&look?1:0)-gaze.point)*soft(6);
  const cheer=face==='happy'||face==='wow';
  bot.position.y+=r*.55*Math.abs(Math.sin(hop*Math.PI*2))*(hop>0?1:0);
  bot.rotation.y=.12+gaze.x*.3+Math.sin(t*2)*.05;bot.rotation.z=-gaze.point*.05;
  head.rotation.y=gaze.x*.52;head.rotation.z=Math.sin(2*t)*.045+(face==='worry'?.2:face==='think'?-.17:0);
  head.rotation.x=-gaze.y*.34+(talking?.035*Math.sin(t*7):0)+(face==='listen'?.07*Math.sin(t*5):0);
  const goal=faces[face]||faces.calm;for(let i=0;i<5;i++)now[i]+=(goal[i]-now[i])*soft(11);
  const blink=Math.sin(t*2.72)>.985||Math.sin(t*1.31+2)>.997;
  for(let i=0;i<2;i++){
   const s=i?1:-1,eye=eyes[i],{arm,elbow,finger}=arms[i];
   eye.scale.set(now[1],blink?.023:now[0],.07);eye.position.x=s*.4+gaze.ex*.09;eye.position.y=.036+gaze.ey*.07;
   eye.material=face==='worry'?hot:cheer?lime:cyan;
   brows[i].position.y=now[2];brows[i].rotation.z=s*now[3]*(face==='think'&&i?-.4:1);
   // The arm on the subject's side points. The other keeps its small idle swing.
   const on=(dx>=0)===(i===1)?gaze.point:0,rest=s*(cheer?1.9+.32*Math.sin(10*t+i):talking&&i?.72+.26*Math.sin(t*4.3):.2+.08*Math.sin(t*3));
   let aim=Math.atan2(dx-s*size0*.62,-(dy+size0*.88));
   arm.rotation.z=rest+(aim-rest)*on;elbow.rotation.z=(1-on)*s*(cheer?.35:talking&&i?1.05+.2*Math.sin(t*4.3+1):.28);
   finger.visible=on>.5
  }
  const curve=now[4],open=talking?.025+.112*voiceLevel:0;
  smile.visible=!talking&&Math.abs(curve)>.25;mouth.visible=!smile.visible;
  smile.rotation.z=curve>0?Math.PI:0;smile.position.y=curve>0?-.17:-.31;smile.scale.set(1,Math.max(.2,Math.abs(curve)),1);
  mouth.scale.set(face==='wow'?.1:.157,talking?open:face==='wow'?.085:.032,.046);
  const show=gaze.point>.35&&!!look&&far>size0*2.4;
  mark.visible=show;for(const d of dots)d.visible=show;
  if(show){
   const beat=.5+.5*Math.sin(t*5),R=Math.min(22,h*.045);
   mark.position.set(look.x,look.y,190);mark.scale.setScalar(R*(1+.12*beat));
   const x0=bot.position.x+Math.sin(arms[dx>=0?1:0].arm.rotation.z)*size0*1.15+(dx>=0?.62:-.62)*size0,y0=bot.position.y-size0*.42-Math.cos(arms[dx>=0?1:0].arm.rotation.z)*size0*1.15;
   const span=Math.max(1,Math.hypot(look.x-x0,look.y-y0)),end=Math.max(0,1-(R*1.35)/span);
   dots.forEach((d,i)=>{const u=(i+(t*.8)%1)/6*end;d.position.set(x0+(look.x-x0)*u,y0+(look.y-y0)*u,189);d.scale.setScalar(Math.max(1.4,Math.min(3.4,size0*.075))*Math.sin(Math.PI*Math.min(1,u/(end||1))))})
  }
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
 let prepared=null;
 function prepare(renderer,camera,scene){
  if(!renderer.compileAsync)return Promise.resolve();
  // Everything the overlay can show later: dashboard, faces and all samples.
  const all=new T.Group();
  for(const k in M){all.add(new T.Mesh(G[k]||G.h2o,M[k]))}
  for(const m of [hot,lime,cyan])all.add(new T.Mesh(cube,m));
  prepared??=Promise.all([renderer.compileAsync(ship,camera,scene),renderer.compileAsync(deck,lens),renderer.compileAsync(all,lens,deck)]).catch(()=>{prepared=null});
  return prepared
 }
 return {render,scan,mount,park,prepare};
}
