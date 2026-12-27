import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {panelCover} from './guide-kit.mjs?v=lab58';
/*
 "Open the reactor": the UASB model comes apart layer by layer, then the learner puts it back by
 matching each part to its job. The model is one mesh per finish. It is taken apart in the browser,
 so nothing extra is downloaded, and the whole mesh is shown again as soon as the tool closes.
*/
const X=-1.4;
export const LAYERS=['wall','roof','hoods','weir','bed','feed'];
// Which layer a loose piece belongs to, from its height range, its nearest distance to the middle and its place.
export function layerOf(set,{y0,y1,near,cx}){
 if(set==='A')return y0>3.7?'roof':y0>.42&&y1<.95&&near<.2?'bed':'wall';
 if((y0>3.7||y0>3.5&&near<1.2)&&cx>-1.3)return 'roof';
 if(y0>2.5&&near<.96)return 'hoods';
 if(y0>3.2&&y1<3.5&&near<1.12)return 'weir';
 if(y0>.4&&y1<1.12&&near<.95)return 'feed';
 return 'wall'
}
// Splits one mesh into its loose pieces and sorts the triangles by layer.
export function sortLayers(set,position,index){
 const n=position.length/3,f=Int32Array.from({length:n},(_,i)=>i),find=i=>{while(f[i]!==i)i=f[i]=f[f[i]];return i},at=new Map();
 for(let i=0;i<n;i++){const k=((Math.round(position[i*3]*2000)+16384)*32768+Math.round(position[i*3+1]*2000)+16384)*32768+Math.round(position[i*3+2]*2000)+16384,o=at.get(k);if(o===undefined)at.set(k,i);else f[find(i)]=find(o)}
 for(let i=0;i<index.length;i+=3){const a=find(index[i]);f[find(index[i+1])]=a;f[find(index[i+2])]=a}
 const box=new Map();
 for(let i=0;i<n;i++){const r=find(i);let b=box.get(r);if(!b)box.set(r,b={y0:9,y1:-9,near:9,x0:9,x1:-9});const x=position[i*3],y=position[i*3+1];b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.near=Math.min(b.near,Math.hypot(x,position[i*3+2]))}
 const out={},kind=new Map();for(const [r,b] of box)kind.set(r,layerOf(set,{...b,cx:(b.x0+b.x1)/2}));
 for(let i=0;i<index.length;i+=3){const k=kind.get(find(index[i]));(out[k]??=[]).push(index[i],index[i+1],index[i+2])}
 const vertices={};for(let i=0;i<n;i++)(vertices[kind.get(find(i))]??=[]).push(i);
 return {triangles:out,vertices}
}
// POME enters under the sludge, so the pipes that spread it lie on the floor, below the bed.
export const SINK=.42;

const RISE={roof:2.45,hoods:1.78,weir:.62,bed:.66,feed:0,wall:0};
export const steps=[
 {name:'Closed reactor|Reaktor tertutup',text:'From outside it looks like a plain tank. Take off one layer at a time to see how it works.|Dari luar, ia nampak seperti tangki biasa. Buka satu lapisan pada satu masa untuk melihat cara ia berfungsi.',at:[X,2.1,0],dist:8.4,yaw:.32,pitch:.24},
 {id:'wall',name:'Wall|Dinding',text:'The closed wall keeps air out. The microbes inside work without oxygen.|Dinding yang tertutup menghalang udara masuk. Mikrob di dalam bekerja tanpa oksigen.',at:[X,2.1,0],dist:8,yaw:.2,pitch:.22},
 {id:'roof',name:'Roof|Bumbung',text:'The roof closes the top. Biogas leaves through the yellow pipe.|Bumbung menutup bahagian atas. Biogas keluar melalui paip kuning.',at:[X,2.9,0],dist:11.4,yaw:.24,pitch:.2},
 {id:'hoods',name:'Gas hoods|Corong gas',text:'Gas bubbles rise into these hoods. The water flows around them.|Gelembung gas naik ke dalam corong ini. Air pula mengalir di sekelilingnya.',at:[X,3.3,0],dist:12,yaw:.16,pitch:.12},
 {id:'weir',name:'Overflow edge|Bibir limpahan',text:'Water at the top spills over these teeth, then leaves through the green pipe.|Air di bahagian atas melimpah melalui gerigi ini, lalu keluar melalui paip hijau.',at:[X,3.3,0],dist:12,yaw:.14,pitch:.24},
 {id:'bed',name:'Sludge bed|Lapisan enap cemar',text:'Microbes live in these dark grains. They break down the waste and make biogas.|Mikrob hidup dalam butiran gelap ini. Mikrob menguraikan sisa dan menghasilkan biogas.',at:[X,3.1,0],dist:11.8,yaw:.12,pitch:.28},
 {id:'feed',name:'Feed pipes|Paip suapan',text:'POME comes out of these small pipes at the bottom, then rises through the sludge.|POME keluar dari paip kecil di dasar ini, lalu naik melalui enap cemar.',at:[X,3.1,0],dist:11.8,yaw:.1,pitch:.3}
];
export const jobs=[
 {id:'feed',q:'Which part spreads the POME along the bottom?|Bahagian manakah yang menyebarkan POME di dasar?'},
 {id:'bed',q:'Which part is the home of the microbes?|Bahagian manakah tempat tinggal mikrob?'},
 {id:'weir',q:'Which part lets the treated water spill out?|Bahagian manakah yang mengalirkan air terawat keluar?'},
 {id:'hoods',q:'Which part collects the gas bubbles?|Bahagian manakah yang mengumpul gelembung gas?'},
 {id:'roof',q:'Which part closes the top of the reactor?|Bahagian manakah yang menutup bahagian atas reaktor?'}
];
const named=id=>steps.find(s=>s.id===id);

export function openReactor({view,scene,trail,made,grain,root,visitor,play,camera,home,labels,chem,setOpen,ensureCut,refresh}){
 const frame=view.querySelector('.reactor-frame'),button=document.createElement('button'),ui=document.createElement('section'),tags=document.createElement('div');
 button.dataset.noi18n='';button.dataset.open='';button.setAttribute('aria-pressed','false');
 ui.className='guide open-reactor';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><button data-close></button></header><div class="body" tabindex="-1"><p class="text"></p><p class="say" aria-live="polite"></p><label class="peel"><span></span><input type="range" min="0" max="6" step="1"></label></div><nav></nav>';
 tags.className='part-tags';tags.hidden=true;tags.dataset.noi18n='';frame.append(tags,ui);
 const q=s=>ui.querySelector(s),nav=q('nav'),say=q('.say'),slide=q('input'),fx=play.sound.fx,cover=panelCover(ui,frame);
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 /* ---- the model in pieces ---- */
 const whole=name=>root.children.find(m=>m.name===name),group=new T.Group();group.name='reactor-layers';group.visible=false;scene.add(group);
 const layers=Object.fromEntries(LAYERS.map(id=>[id,{id,meshes:[],now:0,goal:0}]));let front=[],built=false;
 function build(){
  if(built)return;built=true;
  for(const set of ['A','B']){
   const src=whole('shell-'+set),g=src.geometry,{triangles}=sortLayers(set,g.attributes.position.array,g.index.array);
   for(const [id,list] of Object.entries(triangles)){
    const part=new T.BufferGeometry();for(const k of ['position','normal','uv'])part.setAttribute(k,g.attributes[k]);
    part.setIndex(new T.BufferAttribute(Uint32Array.from(list),1));part.boundingSphere=new T.Sphere(new T.Vector3(0,2.2,0),6);
    const m=new T.Mesh(part,src.material);m.position.x=X;m.castShadow=m.receiveShadow=true;m.userData.layer=id;m.name='layer-'+id+set;group.add(m);layers[id].meshes.push(m)
   }
  }
  front=['front-A','front-B'].map(n=>{const src=whole(n),mat=src.material.clone();mat.onBeforeCompile=(s,r)=>{src.material.onBeforeCompile(s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a=opacity;/* the picture keeps roughness in its fourth channel */\n#include <opaque_fragment>')};mat.customProgramCacheKey=()=>src.material.customProgramCacheKey()+'|fade';mat.transparent=true;
   const m=new T.Mesh(src.geometry,mat);m.position.x=X;m.castShadow=false;m.receiveShadow=true;m.userData.layer='wall';m.name='layer-'+n;group.add(m);return m})
 }
 const parked=[],granuleY=grain.position.y;
 function swap(on){
  group.visible=on;
  if(on){parked.length=0;for(const m of root.children)if(/^(shell|front|glassrail|glass)-/.test(m.name)){parked.push([m,m.visible]);m.visible=false}}
  else{for(const [m,was] of parked)m.visible=was;grain.position.y=granuleY;grain.updateMatrix()}
  setOpen(on)
 }
 /* ---- what the learner sees ---- */
 let i=0,job=-1,done=false,first=0,missed=false,placed=new Set(),moving=true,wasOpen=true,said='',cutBack=null,frames=0;
 const tag={};
 for(const id of LAYERS){const b=document.createElement('button');b.type='button';b.innerHTML='<i></i><span></span>';b.dataset.part=id;b.onclick=()=>choose(id);tags.append(b);tag[id]=b}
 const isOpen=id=>job>=0||done?!done&&!placed.has(id):i>=steps.findIndex(s=>s.id===id);
 function aims(){for(const id of LAYERS)layers[id].goal=isOpen(id)?1:0;if(job>=0&&!done)layers.wall.goal=1;moving=true}
 // Small arrows show what moves through the opened part.
 const up=(list,y0,y1,color)=>list.map(([x,z])=>({points:[[X+x,y0,z],[X+x,y1,z]],color,gap:.3,size:.8,speed:.4}));
 const FLOW={hoods:up([[-.55,.3],[0,.3],[.55,.3]],3.55,4.5,0xffe06a),feed:up([[-.55,.62],[0,.62],[.55,.62],[-.55,-.1],[.55,-.1]],.66,1.06,0xffc58a),roof:[{points:[[X,4.16,-.35],[X,4.16,-1.5]],color:0xffe06a}],weir:[{points:[[X+.5,4.12,.1],[X+1.1,4.1,.02],[X+1.32,3.6,0]],color:0x8fe6ff,gap:.3,size:.9}]};
 function aim(s){camera(frame.clientWidth<620?{...s,dist:s.dist*.74}:s);/* a narrow picture is tall, so the reactor can fill it */trail.show(job<0&&!done&&FLOW[s.id]||[])}
 function add(text,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;nav.append(b);return b}
 function show(focus){
  button.textContent=pick('Open the reactor|Buka reaktor');ui.setAttribute('aria-label',button.textContent);
  if(ui.hidden&&ui.dataset.ready)return;ui.dataset.ready='1';
  nav.replaceChildren();q('[data-close]').textContent=pick('Close|Tutup');say.textContent=said?pick(said):'';q('.peel').hidden=job>=0||done;
  q('.peel span').textContent=pick(`Layers open: ${i} of 6|Lapisan dibuka: ${i} daripada 6`);slide.value=i;slide.setAttribute('aria-valuetext',pick(steps[i].name));
  if(done){
   q('header b').textContent=pick('Reactor back together|Reaktor siap dipasang');q('.text').textContent=pick(`You matched ${first} of ${jobs.length} parts the first time.|Anda memadankan ${first} daripada ${jobs.length} bahagian dengan betul pada kali pertama.`);
   add('Open it again|Buka semula',()=>{restart();show(true)},'go')
  }else if(job>=0){
   q('header b').textContent=pick(`Put it back: ${job+1} of ${jobs.length}|Pasang semula: ${job+1} daripada ${jobs.length}`);q('.text').textContent=pick(jobs[job].q);
   for(const id of ['roof','hoods','weir','bed','feed'])if(!placed.has(id)){const b=add(named(id).name,()=>choose(id));b.dataset.pick=id}
  }else{
   const s=steps[i];q('header b').textContent=pick(i?`${i}. ${s.name.replace('|',`|${i}. `)}`:s.name);q('.text').textContent=pick(s.text);
   const back=add('Back|Kembali',()=>go(i-1));back.disabled=!i;
   if(i<6)add('Open next layer|Buka lapisan seterusnya',()=>go(i+1),'go');else add('Put it back together|Pasang semula',startJobs,'go')
  }
  for(const id of LAYERS){const b=tag[id];b.querySelector('span').textContent=pick(named(id).name);b.classList.toggle('now',job<0&&!done&&steps[i].id===id);b.disabled=job>=0&&id==='wall'}
  if(focus)(nav.querySelector('.go')||q('.body')).focus({preventScroll:true})
 }
 function go(n,focus=true){i=Math.max(0,Math.min(6,n));said='';job=-1;done=false;aims();aim(steps[i]);fx.ui();show(focus)}
 function startJobs(){job=0;first=0;missed=false;placed=new Set();said='Tap the part in the picture or its name.|Tekan bahagian itu dalam gambar atau namanya.';aims();aim({at:[X,3.3,0],dist:12.4,yaw:.14,pitch:.2});fx.ui();show();q('.body').focus({preventScroll:true})}
 function choose(id){
  if(ui.hidden||done)return;
  if(job<0){go(steps.findIndex(s=>s.id===id),false);return}
  if(id==='wall'||placed.has(id))return;
  const want=jobs[job].id;
  if(id!==want){missed=true;said=`That is the ${pick(named(id).name,false).toLowerCase()}. Its job is different. Try again.|Itu ${pick(named(id).name,true).toLowerCase()}. Tugasnya lain. Cuba lagi.`;fx.drop();show();return}
  if(!missed)first++;missed=false;placed.add(id);said=`Correct. ${pick(named(id).text,false)}|Betul. ${pick(named(id).text,true)}`;fx.success();job++;
  if(job===jobs.length){job=-1;done=true;aim(steps[0])}
  aims();show();(nav.querySelector('button')||q('.body')).focus({preventScroll:true})
 }
 function restart(){i=0;job=-1;done=false;said='';placed=new Set();aims()}
 slide.oninput=()=>go(+slide.value,false);
 function open(){
  if(!whole('shell-A'))return;
  if(visitor.isWalking())visitor.setMode('orbit');
  view.dispatchEvent(new CustomEvent('guide-open',{detail:'open'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  build();cutBack=ensureCut();swap(true);wasOpen=chem.root.visible;
  ui.hidden=tags.hidden=false;view.classList.add('in-guide','in-look');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});
  for(const id of LAYERS)layers[id].now=0;restart();aim(steps[0]);show(true);place();refresh();fx.ui()
 }
 function close(back=true){
  if(ui.hidden)return;ui.hidden=tags.hidden=true;trail.clear();view.classList.remove('in-guide','in-look');labels(true);button.setAttribute('aria-pressed','false');
  for(const id of LAYERS)layers[id].now=layers[id].goal=0;swap(false);cutBack?.();refresh();if(back!==false){home();button.focus({preventScroll:true})}
 }
 const ease=k=>k*k*(3-2*k);
 function place(){
  for(const id of LAYERS){const y=ease(layers[id].now)*RISE[id];for(const m of layers[id].meshes)m.position.y=y}
  grain.position.y=granuleY+ease(layers.bed.now)*RISE.bed;grain.updateMatrix();
  const k=ease(layers.wall.now);for(const m of front){m.visible=k<.995;m.position.set(X+k*.5,0,k*1.9);m.material.opacity=1-k;m.material.depthWrite=k<.02}
 }
 // Where the name of each layer points, from the middle of the reactor.
 const right=new T.Vector3(),ANCHOR={wall:[1.27,2.2],roof:[1.24,3.95],hoods:[.86,2.95],weir:[1.07,3.36],bed:[1.19,.68],feed:[.6,.6]},p=new T.Vector3();
 function step(dt,cam,w,h){
  if(ui.hidden)return;
  if(moving){
   moving=false;for(const id of LAYERS){const l=layers[id];if(l.now!==l.goal){const d=dt/(calm.matches?.01:.95);l.now=l.now<l.goal?Math.min(l.goal,l.now+d):Math.max(l.goal,l.now-d);moving=true}}
   place();if(!moving||++frames%5===0)refresh()
  }
  // Names keep their distance from each other, top to bottom.
  const rows=[];right.setFromMatrixColumn(cam.matrixWorld,0);
  for(const id of LAYERS){const l=layers[id],on=l.now>.5&&(id!=='wall'||job<0),a=ANCHOR[id];tag[id].hidden=!on;if(!on)continue;
   p.set(X,a[1]+ease(l.now)*RISE[id],0).addScaledVector(right,a[0]).project(cam);rows.push({b:tag[id],x:(p.x+1)*w/2,y:(1-p.y)*h/2})}
  rows.sort((a,b)=>a.y-b.y);const edge=Math.max(...rows.map(r=>r.x))+Math.min(46,w*.05);let last=-99;
  for(const r of rows){const y=Math.max(r.y,last+(w<620?32:38));last=y;const wide=r.b.offsetWidth||90,x=Math.min(edge,w-wide-6);
   r.b.style.transform=`translate(${x.toFixed(1)}px,${(y-15).toFixed(1)}px)`;const line=r.b.firstChild,dx=x-r.x,dy=y-r.y;line.style.width=Math.hypot(dx,dy).toFixed(1)+'px';line.style.transform=`rotate(${Math.atan2(-dy,-dx).toFixed(4)}rad)`}
 }
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}
  else if(job<0&&!done&&e.target!==slide&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){e.preventDefault();go(i+(e.code==='ArrowRight'?1:-1))}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='open')close(false)});
 addEventListener('pome-lang',()=>show());show();button.hidden=!whole('shell-A');if(!button.hidden)build();/* now, while the loading picture is up: opening it later must not pause */
 return {button,close,step,build,refresh(){if(!ui.hidden)close(false)},get active(){return !ui.hidden},get cover(){return cover.now},group,layers,get step_(){return i},get job(){return job},get first(){return first},get done(){return done},
  // Turning the model into its hidden pieces once lets the loading screen prepare their shaders.
  prepare(){if(whole('shell-A')){build();group.visible=true;return()=>{group.visible=false}}},
  tap(ray){const hit=ray.intersectObjects([...group.children.filter(m=>m.visible&&m.material.opacity>.5),grain],false)[0];if(hit)choose(hit.object.userData.layer||'bed')}}
}
