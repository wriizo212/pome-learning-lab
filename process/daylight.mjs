import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
/*
 Morning, midday and dusk. Only the light changes: the sun's place and colour, the sky, the haze
 and the lamps. Midday is the light the scene was built with and stays exactly as it was.
 It costs nothing while it rests: the same lights and shaders, with other numbers.
*/
export const TIMES=['morning','noon','dusk'];
export const NAMES={morning:'Morning|Pagi',noon:'Midday|Tengah hari',dusk:'Dusk|Senja'};
const LOOK={
 morning:{zen:0x6fa6cf,hor:0xf6e2c4,fog:0xc8cfc6,sun:0xffd9a0,hemi:0xe0ebfa,cloud:0xfff0dc,key:.92,fill:.96,rim:.9,haze:1.35,sky:.97,low:0,at:[9,6.6,7.5]},
 dusk:{zen:0x4a6596,hor:0xffb888,fog:0xcda68e,sun:0xffa563,hemi:0xcdc6e8,cloud:0xffcfae,key:.94,fill:.78,rim:1.1,haze:1.2,sky:.74,low:1,at:[-11.5,6.2,6.5]}
};
const KEY='pome-light',COLOURS=['zen','hor','fog','sun','hemi','cloud'],NUMBERS=['key','fill','rim','haze','sky','low'];
export const saved=()=>{try{const v=sessionStorage.getItem(KEY);return TIMES.includes(v)?v:'noon'}catch{return'noon'}};
export const ease=k=>k*k*(3-2*k);
// How much sun is left while it changes its place: none at the moment it moves.
export const dip=k=>k>=1?1:Math.abs(1-2*k)**.6;
/*
 write(v) hands the numbers to the scene: v.key, v.fill, v.rim and v.haze are factors of midday, v.low is
 how far dusk has come. turn(direction) moves the sun and draws its shadows once.
*/
export function dayLight({scene,sun,hemi,sky,write,turn,lamps=[]}){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const noon={zen:sky.dome.material.uniforms.zen.value.clone(),hor:sky.dome.material.uniforms.hor.value.clone(),fog:scene.fog.color.clone(),sun:sun.color.clone(),hemi:hemi.color.clone(),cloud:new T.Color(0xffffff),key:1,fill:1,rim:1,haze:1,sky:1,low:0,disc:sky.dome.material.uniforms.sun.value.clone(),at:sun.position.clone().sub(sun.target.position).normalize()};
 const looks={noon};for(const [id,l] of Object.entries(LOOK))looks[id]={...l,...Object.fromEntries(COLOURS.map(c=>[c,new T.Color(l[c])])),at:new T.Vector3(...l.at).normalize()};
 const copy=o=>({...o,...Object.fromEntries(COLOURS.map(c=>[c,o[c].clone()]))});
 let now=copy(noon),from=copy(noon),to=noon,id='noon',k=1,turned=noon.at,held=null,probe=null,glow=null;const env=scene.environmentIntensity;
 function show(sunLeft=1){
  const u=sky.dome.material.uniforms;u.sun.value.copy(turned===noon.at?noon.disc:turned);
  sun.color.copy(now.sun);hemi.color.copy(now.hemi);for(const c of sky.clouds)c.material.color.copy(now.cloud);
  scene.environmentIntensity=env*now.sky;
  probe??=(()=>{const p=scene.children.find(o=>o.isLightProbe);if(p)p.userData.noon={intensity:p.intensity,sh:p.sh.toArray()};return p})();
  if(probe)probe.intensity=probe.userData.noon.intensity*now.sky;
  if(now.low&&!glow&&lamps.length)glow=halos(scene,lamps);
  if(glow){glow.root.visible=now.low>.01;glow.set(now.low)}
  write({...now,key:now.key*sunLeft})
 }
 function go(next,jump){
  to=looks[next];from=copy(now);k=0;if(jump||reduce.matches)step(9)
 }
 function step(dt){
  if(k>=1)return;const last=k;k=Math.min(1,k+dt/1.5);const e=ease(k);
  for(const c of COLOURS)now[c].copy(from[c]).lerp(to[c],e);for(const n of NUMBERS)now[n]=from[n]+(to[n]-from[n])*e;
  if(last<.5&&k>=.5&&turned!==to.at){turned=to.at;turn(turned)}
  show(from.at===to.at?1:dip(k));if(k>=1)now.at=to.at
 }
 return {step,get id(){return id},get low(){return now.low},get moving(){return k<1},
  set(next,jump=false){if(next===id||!looks[next])return;id=next;if(!held)go(next,jump)},
  // The space flight and other scenes with their own light borrow midday, then hand it back.
  hold(on){if(on===!!held)return;held=on;go(on?'noon':id,true)}}
}
// A soft ring of light at each lamp, seen only at dusk. The same kind of picture as a cloud.
function halos(scene,places){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,240,205,1)');r.addColorStop(.16,'rgba(255,218,150,.55)');r.addColorStop(.5,'rgba(255,190,110,.13)');r.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,opacity:0}),root=new T.Group();root.name='lamp-glow';
 for(const [x,y,z,s=1.5] of places){const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.setScalar(s);root.add(o)}scene.add(root);
 return{root,set(v){m.opacity=.9*v}}
}
const ICON={morning:'<path d="M3 18h18M6.5 14.5a5.5 5.5 0 0 1 11 0M12 3v4M12 3l-2.2 2.2M12 3l2.2 2.2M4.4 8.4l1.6 1.4M19.6 8.4 18 9.8"/>',noon:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.7M12 18.8v2.7M2.5 12h2.7M18.8 12h2.7M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"/>',dusk:'<path d="M3 18h18M6.5 14.5a5.5 5.5 0 0 1 11 0M12 3v4M12 7 9.8 4.8M12 7l2.2-2.2M7 21.2h10"/>'};
// Three buttons in the Explore shelf. The choice lasts until the page is closed, in every 3D view.
export function lightTools(view,set){
 const box=document.createElement('div'),name=document.createElement('b'),note=document.createElement('small');box.className='look-tools light-tools';box.dataset.noi18n='';box.setAttribute('role','group');
 const all=TIMES.map(id=>{const b=document.createElement('button');b.type='button';b.dataset.light=id;b.innerHTML='<svg class="light-ico" viewBox="0 0 24 24" aria-hidden="true">'+ICON[id]+'</svg><span></span>';b.onclick=()=>{try{sessionStorage.setItem(KEY,id)}catch{}dispatchEvent(new CustomEvent('pome-light',{detail:id}))};return b});
 const words=()=>{name.textContent=pick('Time of day|Waktu hari');box.setAttribute('aria-label',name.textContent);note.textContent=pick('Only the light changes. The treatment works day and night.|Cahaya sahaja yang berubah. Rawatan berjalan siang dan malam.');for(const b of all)b.lastChild.textContent=pick(NAMES[b.dataset.light])};
 // One stop for the Tab key, on the chosen time; the arrow keys go to the others.
 const mark=id=>all.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.light===id));b.tabIndex=b.dataset.light===id?0:-1});
 box.addEventListener('keydown',e=>{const go={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key],i=all.indexOf(e.target);if(!go||i<0)return;e.preventDefault();e.stopPropagation();all[(i+go+all.length)%all.length].focus()});
 words();mark(saved());addEventListener('pome-lang',words);addEventListener('pome-light',e=>{mark(e.detail);set(e.detail)});
 box.append(name,...all,note);view.querySelector('.reactor-controls').after(box);/* learning tools first */return box
}
