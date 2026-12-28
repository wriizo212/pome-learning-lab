import * as T from './three.module.min.js';
import {drawSmooth} from './smooth-edges.mjs?v=lab105';
import {chemistry,seeds} from './molecules.mjs?v=lab102';
import {layers} from './pond-layers.mjs?v=pond37';
import {readyBeside,nextFrame} from './rehearse.mjs?v=lab101';

// A small separate scene reuses the WebGL renderer. The full mill is not drawn behind it.
export function pondSection({view,renderer,canvas,play,select,visitor,waterMaps}){
 const button=document.createElement('button');
 button.dataset.section='pond';button.textContent='Inside ponds';button.setAttribute('aria-pressed','false');
 view.querySelector('[data-act=mol]').before(button);
 const frame=view.querySelector('.reactor-frame'),ui=document.createElement('div');
 ui.className='depth-ui';ui.hidden=true;
 ui.innerHTML=`<div class="depth-head"><select aria-label="Pond cross section"><option>Anaerobic pond</option><option>Facultative pond</option><option>Aerobic pond</option></select><button data-pause>Pause</button><button data-exit aria-label="Close cross section">×</button></div>
 <small>Drag to rotate · Tap a layer · Illustrative scale</small><div class="depth-tabs" aria-label="Select a water layer"><button>Surface</button><button>Middle</button><button>Bottom</button></div>
 <div class="depth-note" aria-live="polite"><button aria-label="Play layer narration">Listen</button><b></b><p></p></div>`;
 frame.append(ui);
 const picker=ui.querySelector('select'),tabs=ui.querySelectorAll('.depth-tabs button'),listen=ui.querySelector('.depth-note button');
 let scene,camera,C,bands,wheel,pontoons,water,bed,light,layer=0,stage=0,clock=0,paused=false,angle=-.18,drag=null;
 const colours=[[0x976438,0x62432e,0x342317],[0x65973f,0x406659,0x242f29],[0x329984,0x217879,0x23545a]];
 const paths=seeds(78,3,721);
 const ray=new T.Raycaster(),pointer=new T.Vector2();

 function build(){
  scene=new T.Scene();camera=new T.OrthographicCamera(-4,4,3,-3,.1,50);
  scene.background=new T.Color(0x0b2426);scene.add(new T.HemisphereLight(0xe6fff6,0xd6bd9a,1.72));
  light=new T.DirectionalLight(0xffedd2,2.4);light.position.set(-4,7,4);scene.add(light);
  const box=(w,h,d,x,y,z,colour,parent=scene)=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:colour,roughness:.68}));
   parent.add(m);m.position.set(x,y,z);return m
  };
  // Each face is pickable, including the transparent front wall of each layer.
  bands=Array.from({length:3},(_,i)=>{
   const m=box(6,.82,2.42,0,.82-i*.82,0,0xffffff);
   Object.assign(m.material,{transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
   m.userData.layer=i;return m
  });
  box(6.28,.34,2.68,0,-1.39,0,0x573b28);
  box(6.28,.052,2.68,0,-1.59,0,0xe1af68);
  box(6,.026,2.45,0,-1.21,0,0x433121);
  for(const dir of [-1,1]){
   box(.16,2.55,2.66,dir*3.07,.015,0,0x816347);
   box(.34,.1,2.7,dir*3.1,1.32,0,0x9aa36b);
   for(let j=0;j<12;j++)box(j%4?.09:.16,.025,.025,dir*3.075,1.14-j*.204,1.34,0xe2e4c0)
  }
  // Visible cut face, a moving top sheet and settled material on the bed.
  water=box(6,.035,2.42,0,1.232,0,0xffffff);
  water.material.map=waterMaps[0];water.material.transparent=true;water.material.opacity=.8;water.material.roughness=.22;
  bed=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x6d4a32}),126);
  const tmp=new T.Object3D();
  seeds(126,3,22).forEach(([x,y,z],i)=>{
   tmp.position.set((x-.5)*5.65,-1.193,(z-.5)*2.16);tmp.rotation.y=y*6;tmp.scale.set(.09+.21*y,.048+.113*z,.13+.086*y);tmp.updateMatrix();bed.setMatrixAt(i,tmp.matrix);
   bed.setColorAt(i,new T.Color().setScalar(.44+.65*x))
  });scene.add(bed);
  wheel=new T.Group();wheel.position.set(.83,1.39,.04);scene.add(wheel);
  pontoons=[-1,1].map(dir=>box(.19,.2,1.42,.83+dir*.83,1.29,.04,0xdec071));
  box(1.82,.08,.08,0,0,0,0x95beb9,wheel);
  for(let i=0;i<8;i++){
   const a=i*Math.PI*.25;box(1.29,.17,.046,0,.29*Math.sin(a),.29*Math.cos(a),i%2?0xbdd9cc:0x3ba7a4,wheel).rotation.x=Math.PI*.5-a
  }
  C=chemistry(scene,{floc:40},1,{detail:.82});
 }
 function focus(n){
  play.sound.hush();layer=n;
  const [title,body]=layers[stage][n];
  tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',i===n);bands[i].material.opacity=i===n?.27:.59});
  ui.querySelector('b').textContent=title;ui.querySelector('p').textContent=body;
  play.sound.prepareLine(title+'. '+body);play.sound.fx.click()
 }
 function change(i){
  stage=i;picker.selectedIndex=i;
  bands.forEach((o,j)=>o.material.color.setHex(colours[i][j]));
  wheel.visible=i===2;pontoons.forEach(m=>m.visible=i===2);bed.count=[126,81,24][i];
  water.material.map=waterMaps[i];water.material.needsUpdate=true;
  focus(layer)
 }
 function close(){
  if(ui.hidden)return;
  play.sound.hush();ui.hidden=true;view.classList.remove('in-section');button.setAttribute('aria-pressed','false');button.textContent='Inside ponds';drag=null;
  canvas.focus({preventScroll:true})
 }
 button.onclick=()=>{
  if(!ui.hidden){close();return}
  if(!scene)build();
  view.querySelector('.play-talk:not([hidden]) .close')?.click();
  view.querySelector('.play-card:not([hidden]) .close')?.click();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  button.setAttribute('aria-pressed','true');button.textContent='Back to mill';view.classList.add('in-section');ui.hidden=false;
  frame.scrollIntoView({block:'center'});
  layer=0;angle=-.18;paused=false;ui.querySelector('[data-pause]').textContent='Pause';
  change(Math.max(0,Math.min(2,Number(select.value)-1)))
 };
 visitor.on('mode',close);
 picker.onchange=()=>change(picker.selectedIndex);
 ui.querySelector('[data-exit]').onclick=close;
 ui.querySelector('[data-pause]').onclick=e=>{paused=!paused;e.target.textContent=paused?'Resume':'Pause'};
 tabs.forEach((b,i)=>b.onclick=()=>focus(i));
 listen.onclick=()=>{
  if(!play.sound.enabled)view.querySelector('.play-sound').click();
  play.sound.say(layers[stage][layer].join('. '))
 };
 canvas.addEventListener('keydown',e=>{if(!ui.hidden){e.stopImmediatePropagation();if(e.code==='Escape')close()}},true);
 view.addEventListener('keydown',e=>{if(!ui.hidden&&e.code==='Escape')close()});
 for(const kind of ['pointerdown','pointermove','pointerup','pointercancel','wheel','click','mousedown']){
  canvas.addEventListener(kind,e=>{
   if(ui.hidden)return;
   e.stopImmediatePropagation();
   if(kind==='pointerdown'){canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle}}
   if(kind==='pointermove'&&drag)angle=T.MathUtils.clamp(drag.a-(e.clientX-drag.x)*.006,-.94,.94);
   if(kind==='pointerup'&&drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
    const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(bands,false)[0];if(hit)focus(hit.object.userData.layer)
   }
   if(kind==='pointerup'||kind==='pointercancel')drag=null
  },true)
 }
 function render(dt,w,h){
  if(!paused)clock+=dt;
  const t=clock;
  const span=Math.max(3.93,3.94*h/w,4.25*420/h);
  camera.top=span;camera.bottom=-span;camera.left=-span*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();
  camera.position.set(Math.sin(angle)*10,2.23,Math.cos(angle)*10);camera.lookAt(0,-.32,0);
  wheel.rotation.x=-t*3.6;
  const cx=Math.cos(t*.72)*.017;
  water.position.y=1.231+cx;water.rotation.z=.004*Math.cos(t*1.24);
  C.begin();
  for(const [i,[a,b,c]] of paths.entries()){
   const f=(a+t*(.067+b*.038))%1,k=Math.min(1,f*9,(1-f)*9);
   let x=(b-.5)*5.35+.1*Math.sin(t+a*7),z=(c-.5)*1.86,y,type;
   if(i%5===0){type='floc';y=1.08-2.14*f}
   else if(stage===0){
    if(i%3){type=i%11===0?'h2s':i%4?'ch4':'co2';y=-.95+2.64*f}
    else {type=i%2?'acetate':'cod';y=.08+.51*Math.sin(t*.46+a*8);x=5.4*(f-.5)}
   }else if(stage===1){
    if(i%2){type='o2';y=1.07-f*(.75+.37*b)+.06*Math.sin(t+a*9)}
    else {type=i%3?'co2':'ch4';y=-1.04+f*1.02}
   }else{
    const theta=f*6.283;
    x=2.44*Math.cos(theta);y=.09+(.49+.51*c)*Math.sin(theta);
    type=i%3?'o2':i%2?'nh4':'no3'
   }
   const zone=y>.41?0:y<-.41?2:1;
   C.put(type,x,y,z,(type==='cod'?.061:.097)*k*(layer===zone?1.18:.61),t*.61+a*6)
  }
  C.end();drawSmooth(renderer,()=>renderer.render(scene,camera))
 }
 // Built while the ponds are in view, before anyone asks for it.
 async function prepare(){if(scene)return;build();await nextFrame();await readyBeside(renderer,scene,camera)}
 return {get active(){return !ui.hidden},render,close,prepare}
}
