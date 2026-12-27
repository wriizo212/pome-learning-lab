import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
import {lines,spiral} from './plant-route.mjs?v=lab56';
import {panelCover} from './guide-kit.mjs?v=lab58';
/*
 "Follow a droplet": one drop of POME travels from the inlet tank to the last tank and the camera
 goes with it. Brown specks inside show the waste that is left. Their number is a picture, not a
 measurement. At two places the learner decides what happens next.
*/
const X=-1.4;
// The way through the plant. `stop` marks where the ride waits; each stop has a text below.
const route=[
 {p:[-5.15,.98,.75],stop:0},{p:[-4.7,.8,.95]},{p:[-4.1,.66,.95]},{p:[-3.6,.57,.91]},{p:[-2.95,.57,.91],stop:1},{p:[X-.12,.57,.91]},{p:[X,.57,.8]},{p:[X,.57,.5]},
 {p:[X-.12,.6,.3]},{p:[X-.25,.78,.5],stop:2},{p:[X-.26,1.3,.62]},{p:[X-.26,1.9,.7]},{p:[X-.2,2.42,.86],stop:3},{p:[X-.05,3.0,.98]},{p:[X+.35,3.34,.86]},{p:[X+.82,3.4,.42]},{p:[X+1.0,3.4,.08],stop:4},
 {p:lines.overflow.path[0]},{p:lines.overflow.path[1]},{p:lines.overflow.path[2]},{p:lines.overflow.path[3]},{p:[.95,.86,.12]},{p:[1.35,.68,1.1]},{p:[1.9,.8,1.45]},{p:[2.35,.74,1.0]},{p:[1.9,.7,.55],stop:5},{p:[1.45,.72,.1]},{p:[2.1,.82,-.3]},{p:[2.8,.76,.2]},
 ...lines.toOutlet.path.map(p=>({p})),{p:[4.6,1.06,.52]},...spiral.filter((_,i)=>i%3===0&&i<22).map(p=>({p})),{p:[4.95,.72,.95],stop:6},{p:[5.1,.5,.8]},...lines.out.path.map(p=>({p})),{p:[7.9,.5,1.75]},{p:[8.35,.95,1.85],stop:7}
];
export const START=14;
export const stops=[
 {title:'A new drop|Titisan baharu',text:'This drop of POME is hot and full of waste. The brown specks inside are the waste.|Titisan POME ini panas dan penuh dengan sisa. Titik perang di dalamnya ialah sisa itu.',left:14,dist:3.3,yaw:.12,pitch:.44},
 {title:'Into the feed pipe|Masuk ke paip suapan',text:'The bars caught the big fibres. Dissolved waste passed through with the drop.|Jeriji menahan serat besar. Sisa terlarut masih ikut bersama titisan.',left:12,dist:3.3,yaw:.05,pitch:.3},
 {title:'In the sludge bed|Dalam enap cemar',text:'Microbes here break down the waste. Much of it turns into biogas.|Mikrob di sini menguraikan sisa. Sebahagian besarnya bertukar menjadi biogas.',left:5,dist:3.2,yaw:.08,pitch:.2},
 {title:'Two ways out|Dua jalan keluar',text:'The gas and the water separate at the hoods. Which way does our drop go?|Gas dan air berpisah di bahagian corong. Ke manakah titisan kita pergi?',left:5,dist:3.6,yaw:.08,pitch:.1,
  ask:[{t:'Over the edge, into the next pipe|Melimpah ke paip seterusnya',ok:true,say:'Correct. Only the gas goes into the hoods.|Betul. Hanya gas yang masuk ke dalam corong.'},{t:'Into the hood with the gas|Masuk ke corong bersama gas',say:'The hood is for gas. Water is heavier and flows around it. Try again.|Corong itu untuk gas. Air lebih berat dan mengalir di sekelilingnya. Cuba lagi.'}]},
 {title:'Over the edge|Melimpah keluar',text:'The drop spills over and falls to the aerated tank. Some waste is still inside.|Titisan melimpah lalu turun ke tangki berudara. Masih ada sisa di dalamnya.',left:5,dist:3.8,yaw:.35,pitch:.34},
 {title:'Air bubbles|Gelembung udara',text:'Other microbes use oxygen from the air to break down more waste.|Mikrob lain menggunakan oksigen daripada udara untuk menguraikan lagi sisa.',left:2,dist:3.1,yaw:.2,pitch:.42},
 {title:'It looks clear|Nampak jernih',text:'The last solids sink here. The drop looks clear. What should the workers do now?|Pepejal terakhir tenggelam di sini. Titisan nampak jernih. Apakah yang perlu dibuat oleh pekerja sekarang?',left:2,dist:3.0,yaw:.18,pitch:.46,
  ask:[{t:'Release it straight away|Lepaskan terus',say:'A little dissolved waste is still inside, and nobody can see it. Try again.|Masih ada sedikit sisa terlarut yang tidak kelihatan. Cuba lagi.'},{t:'Test a sample first|Uji sampel dahulu',ok:true,say:'Correct. Clear water can still hold dissolved waste.|Betul. Air yang jernih masih boleh mengandungi sisa terlarut.'}]},
 {title:'End of the trip|Perjalanan tamat',text:'',left:2,dist:4.2,yaw:.3,pitch:.36}
];
// Rounds the corners a little and measures the way, so the drop keeps an even pace.
export function track(points=route,gap=.05,soft=3){
 const raw=[],marks=[];
 points.forEach(({p,stop},i)=>{if(i){const a=points[i-1].p,l=Math.hypot(...p.map((v,k)=>v-a[k])),n=Math.max(1,Math.round(l/gap));for(let j=1;j<=n;j++)raw.push(a.map((v,k)=>v+(p[k]-v)*j/n))}else raw.push(p);if(stop!==undefined)marks[stop]=raw.length-1});
 const line=raw.map((_,i)=>{const n=Math.min(soft,i,raw.length-1-i),q=[0,0,0];for(let j=-n;j<=n;j++)for(let k=0;k<3;k++)q[k]+=raw[i+j][k]/(2*n+1);return q}),at=[0];
 for(let i=1;i<line.length;i++)at.push(at[i-1]+Math.hypot(...line[i].map((v,k)=>v-line[i-1][k])));
 return {line,at,marks:marks.map(i=>at[i]),length:at.at(-1)}
}
export function dropletRide({view,scene,world,eye,visitor,play,camera,home,labels,ensureCut,setPaused,isPaused}){
 const frame=view.querySelector('.reactor-frame'),button=document.createElement('button'),ui=document.createElement('section');
 button.dataset.noi18n='';button.dataset.ride='';button.setAttribute('aria-pressed','false');
 ui.className='guide droplet-ride';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><span class="dots" aria-hidden="true"></span><button data-close></button></header><div class="body" tabindex="-1"><p class="text"></p><p class="say" aria-live="polite"></p><div class="waste"><span></span><i aria-hidden="true"></i></div></div><nav></nav>';
 frame.append(ui);
 const q=s=>ui.querySelector(s),nav=q('nav'),say=q('.say'),fx=play.sound.fx,cover=panelCover(ui,frame),calm=matchMedia('(prefers-reduced-motion:reduce)'),way=track();
 /* ---- the drop: a lens of water with specks inside, and a faint copy that shows through walls ---- */
 const root=new T.Group();root.visible=false;root.name='droplet';scene.add(root);
 const R=.155,shape=new T.SphereGeometry(R,40,28),uniforms={tint:{value:new T.Color()},time:{value:0},seen:{value:1}};
 const lens=(ghost)=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!ghost,uniforms:{...uniforms,seen:{value:ghost?.42:1}},
  vertexShader:'uniform float time;varying vec3 vN,vV;varying float vY;void main(){vec3 p=position*(1.+.035*sin(position.y*34.+time*5.)+.03*sin(position.x*27.-time*4.));vec4 m=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=-normalize(m.xyz);vY=normal.y;gl_Position=projectionMatrix*m;}',
  fragmentShader:'uniform vec3 tint;uniform float seen;varying vec3 vN,vV;varying float vY;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=1.-max(0.,dot(n,v)),rim=pow(f,2.2);vec3 l=normalize(vec3(-.45,.75,.6)),h=normalize(l+v);float shine=pow(max(0.,dot(n,h)),90.)+.5*pow(max(0.,dot(n,normalize(vec3(.5,-.55,.65)))),16.);vec3 c=tint*(.55+.5*max(0.,.5+.5*vY))+vec3(.78,.95,1.)*rim*.75+shine;gl_FragColor=vec4(c,min(1.,(.6+.4*rim+shine)*seen));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const drop=new T.Mesh(shape,lens(false)),ghost=new T.Mesh(shape,lens(true));drop.renderOrder=8;ghost.renderOrder=7;root.add(ghost,drop);
 const speckShape=new T.IcosahedronGeometry(.019,1),specks=new T.InstancedMesh(speckShape,new T.MeshBasicMaterial({color:0x5a3316,depthTest:false,transparent:true}),START);specks.renderOrder=7.5;specks.frustumCulled=false;root.add(specks);
 const puffs=new T.InstancedMesh(new T.SphereGeometry(.024,12,8),new T.MeshStandardMaterial({color:0xffe9a0,roughness:.12,transparent:true,opacity:.72,emissive:0x6b5a10}),START);puffs.frustumCulled=false;puffs.visible=false;scene.add(puffs);
 const seat=Array.from({length:START},(_,i)=>{const y=1-2*(i+.5)/START,r=Math.sqrt(1-y*y),a=i*2.39996;return new T.Vector3(r*Math.cos(a),y,r*Math.sin(a)).multiplyScalar(R*(.42+.28*((i*7)%5)/4))});
 const life=new Float32Array(START).fill(1),gone=Array.from({length:START},()=>null),brown=new T.Color(0xb98146),clear=new T.Color(0xa8dfe6),m4=new T.Matrix4(),pos=new T.Vector3(),flat=new T.Quaternion(),size=new T.Vector3();
 /* ---- riding ---- */
 let here=0,goal=0,at=0,speed=0,time=0,ok=false,first=0,missed=false,cutBack=null,before=false,waste=START,said=null;
 const where=d=>{let i=1;while(i<way.at.length-1&&way.at[i]<d)i++;const k=Math.max(0,Math.min(1,(d-way.at[i-1])/Math.max(1e-6,way.at[i]-way.at[i-1])));return way.line[i].map((v,j)=>way.line[i-1][j]*(1-k)+v*k)};
 const riding=()=>Math.abs(way.marks[goal]-at)>.004;
 function look(){const p=where(at),a=Math.min(here,goal),b=Math.max(here,goal),s0=stops[a],s1=stops[b],l=way.marks[b]-way.marks[a],k=l?Math.max(0,Math.min(1,(at-way.marks[a])/l)):1,e=k*k*(3-2*k),mid=riding()?.5*Math.sin(Math.PI*k):0;
  camera({at:p,dist:s0.dist+(s1.dist-s0.dist)*e+mid,yaw:s0.yaw+(s1.yaw-s0.yaw)*e,pitch:s0.pitch+(s1.pitch-s0.pitch)*e});root.position.set(...p)}
 const add=(text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;nav.append(b);return b};
 function show(focus){
  button.textContent=pick('Follow a droplet|Ikut titisan');ui.setAttribute('aria-label',button.textContent);
  if(ui.hidden&&ui.dataset.ready)return;ui.dataset.ready='1';
  const s=stops[goal],end=goal===stops.length-1,go=riding();nav.replaceChildren();q('[data-close]').textContent=pick('Close|Tutup');
  q('.dots').innerHTML=stops.map((_,n)=>`<i class="${n<goal?'on':n===goal?'now':''}"></i>`).join('');
  q('header b').textContent=pick(s.title);say.textContent=said?pick(said.t):'';if(said)say.dataset.good=said.ok;else delete say.dataset.good;
  q('.text').textContent=end?pick(`${START} specks went in and ${s.left} are left. You chose right the first time ${first} of 2 times. The specks are a picture, not a lab result.|Titisan bermula dengan ${START} titik sisa dan tinggal ${s.left}. Pilihan anda betul pada kali pertama ${first} daripada 2 kali. Titik ini hanya gambaran, bukan keputusan makmal.`):pick(s.text);
  q('.waste span').textContent=pick(`Waste left: ${waste} of ${START} specks|Sisa tinggal: ${waste} daripada ${START} titik`);q('.waste i').style.setProperty('--k',waste/START);
  const back=add('Back|Kembali',()=>ride(goal-1));back.disabled=!goal||go;
  if(go){const hold=add(isPaused()?'Resume|Sambung':'Pause|Jeda',()=>{setPaused(!isPaused());fx.ui();show()});hold.dataset.hold='';add('Skip ahead|Terus sampai',()=>{setPaused(false);at=way.marks[goal];here=goal;arrive()},'go')}
  else if(s.ask&&!ok)s.ask.forEach((a,n)=>add(a.t,()=>answer(n)));
  else if(end)add('Start again|Mula semula',()=>{reset();show(true)},'go');
  else add('Let it flow|Teruskan mengalir',()=>ride(goal+1),'go');
  if(focus)(nav.querySelector('.go')||q('.body')).focus({preventScroll:true})
 }
 function answer(n){const a=stops[goal].ask[n];said={t:a.say,ok:!!a.ok};if(a.ok){if(!missed)first++;ok=true;fx.success();ride(goal+1,true)}else{missed=true;fx.drop();show(true)}}
 function ride(n,keep){n=Math.max(0,Math.min(stops.length-1,n));here=goal;goal=n;ok=n<here;missed=false;if(!keep)said=null;setPaused(false);fx.ui();if(n<here||calm.matches){at=way.marks[n];here=n;arrive()}else show(true)}
 function arrive(){here=goal;speed=0;settle();look();show(true)}
 function settle(){waste=stops[goal].left;for(let i=0;i<START;i++){life[i]=i<waste?1:0;gone[i]=null}draw(0)}
 function reset(){here=goal=0;at=0;speed=0;ok=missed=false;first=0;said=null;setPaused(false);settle();look()}
 // Specks fade one after another on the way to the next stop. In the sludge they come out as gas.
 function burn(){const a=stops[here].left,b=stops[goal].left,l=way.marks[goal]-way.marks[here],k=l>0?(at-way.marks[here])/l:1,n=Math.round(a-(a-b)*Math.max(0,Math.min(1,(k-.25)/.7)));
  while(waste>n&&waste>b){waste--;gone[waste]={t:0,p:root.position.clone().add(seat[waste]),gas:goal===2||goal===3||goal===5};q('.waste span').textContent=pick(`Waste left: ${waste} of ${START} specks|Sisa tinggal: ${waste} daripada ${START} titik`);q('.waste i').style.setProperty('--k',waste/START)}}
 function draw(dt){
  const k=(waste-1)/(START-1);uniforms.tint.value.copy(clear).lerp(brown,Math.max(0,k));let n=0,g=0;
  for(let i=0;i<START;i++){
   if(i>=waste)life[i]=Math.max(0,life[i]-dt*2.4);
   if(life[i]>0){pos.copy(seat[i]).applyAxisAngle(T.Object3D.DEFAULT_UP,time*.5);m4.compose(pos,flat,size.setScalar(life[i]*(.8+.4*((i*5)%7)/6)));specks.setMatrixAt(n++,m4)}
   const o=gone[i];if(o){o.t+=dt;if(o.t>2.4)gone[i]=null;else if(o.gas){const s=Math.min(1,o.t*5)*(1-Math.max(0,o.t-1.7)/.7);pos.copy(o.p);pos.y+=o.t*.42;pos.x+=.03*Math.sin(o.t*7+i);m4.compose(pos,flat,size.setScalar(Math.max(.001,s)));puffs.setMatrixAt(g++,m4)}}
  }
  specks.count=n;specks.instanceMatrix.needsUpdate=true;puffs.count=g;puffs.visible=g>0;if(g)puffs.instanceMatrix.needsUpdate=true
 }
 // A worker who stands between the camera and the drop steps out of the picture.
 const hidden=new Set(),near=new T.Vector3();
 function clearSight(all){for(const r of world.roles){const g=r.actor.g,d=near.copy(g.position).setY(eye.position.y*.5+root.position.y*.5).distanceTo(eye.position),block=!all&&d<eye.position.distanceTo(root.position)+.25&&near.sub(eye.position).normalize().dot(near2.copy(root.position).sub(eye.position).normalize())>.8;if(block&&g.visible){g.visible=false;hidden.add(g)}else if(!block&&hidden.has(g)){g.visible=true;hidden.delete(g)}}}
 const near2=new T.Vector3();
 function step(dt){
  if(ui.hidden)return;clearSight();
  if(isPaused())dt=0;time+=dt;uniforms.time.value=time;
  if(riding()&&dt){const left=way.marks[goal]-at,want=Math.min(.95,.16+left*1.5);speed+=(want-speed)*(1-Math.exp(-dt*3));at=Math.min(way.marks[goal],at+speed*dt);look();burn();if(!riding()){at=way.marks[goal];arrive()}}
  draw(dt)
 }
 function open(){
  if(visitor.isWalking())visitor.setMode('orbit');view.dispatchEvent(new CustomEvent('guide-open',{detail:'ride'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  before=isPaused();cutBack=ensureCut();root.visible=true;ui.hidden=false;view.classList.add('in-guide','in-look');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});reset();show(true);fx.ui()
 }
 function close(back=true){if(ui.hidden)return;ui.hidden=true;root.visible=puffs.visible=false;clearSight(true);view.classList.remove('in-guide','in-look');labels(true);button.setAttribute('aria-pressed','false');cutBack?.();setPaused(before);if(back!==false){home();button.focus({preventScroll:true})}}
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='ride')close(false)});
 addEventListener('pome-lang',()=>show());settle();show();
 return {button,close,step,ride,root,puffs,get active(){return !ui.hidden},get cover(){return cover.now},get at(){return goal},get riding(){return riding()},get waste(){return waste},get first(){return first}}
}
