import * as T from './three.module.min.js';
import {pick} from './words.mjs?v=lab101';
/*
 The mill as seen from a treatment pathway: a button that stands at the mill's door in the picture,
 and the short flight from the mill to the usual view when a learner arrives with the POME.
*/
const TIME=4.6,ease=k=>k*k*k*(k*(k*6-15)+10);
export function millLink({view,camera,door,from,ways}){
 const frame=view.querySelector('.reactor-frame'),pin=document.createElement('button');pin.type='button';pin.className='mill-pin';pin.dataset.noi18n='';pin.hidden=true;
 const word=()=>{pin.textContent=pick('Enter the mill|Masuk kilang')};word();addEventListener('pome-lang',word);
 pin.onclick=()=>window.pomeMill?.(pin);pin.addEventListener('pointerdown',e=>e.stopPropagation());frame.append(pin);
 const note=document.createElement('p');note.className='mill-came';note.dataset.noi18n='';note.hidden=true;note.setAttribute('role','status');frame.append(note);
 const at=new T.Vector3(...door),spot=new T.Vector3(),start=new T.Vector3(...from.at),pose={at:new T.Vector3(),yaw:0,pitch:0,dist:0};let t=-1,fresh=false,px=-1,py=-1,off=0;
 const end=()=>{if(t<0)return;t=-1;off=setTimeout(()=>{note.hidden=true},2600)};
 frame.addEventListener('pointerdown',end,true);frame.addEventListener('wheel',end,{capture:true,passive:true});addEventListener('keydown',()=>end());
 addEventListener('pome-from-mill',({detail:{way,cod}})=>{if(!ways.includes(way))return;clearTimeout(off);note.textContent=cod?pick(`The POME of your shift has arrived: COD ${cod.toLocaleString('en')} mg/L.|POME syif anda telah tiba: COD ${cod.toLocaleString('en')} mg/L.`):pick('This POME comes from the mill you just visited.|POME ini datang daripada kilang yang baru anda lawati.');note.hidden=false;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){off=setTimeout(()=>{note.hidden=true},6000);return}t=0});
 return {
  get arriving(){return t>=0},
  // The button stands over the picture; 3D signs keep clear of it.
  boxes(){return pin.hidden?[]:[[px-pin.offsetWidth/2-4,py-pin.offsetHeight/2-4,px+pin.offsetWidth/2+4,py+pin.offsetHeight/2+4]]},
  // home: where the camera rests. Returns where it is on the way there, or null.
  step(dt,home,busy){if(t<0)return null;if(busy){end();return null}t+=Math.min(dt,.05);const k=ease(Math.min(1,t/TIME));pose.at.copy(start).lerp(home.at,k);pose.yaw=from.yaw+(home.yaw-from.yaw)*k;pose.pitch=from.pitch+(home.pitch-from.pitch)*k;pose.dist=from.dist+(home.dist-from.dist)*k;if(t>=TIME)end();return pose},
  // Called at the start of each frame. A frame that ends early (a full screen task) leaves the button out.
  begin(){if(!fresh&&!pin.hidden)pin.hidden=true;fresh=false},
  place(w,h,free){fresh=true;spot.copy(at).project(camera);const u=(spot.x+1)/2*w,v=(1-spot.y)/2*h,on=free&&t<0&&spot.z<1&&u>-w*(w<560?.75:.02)&&u<w-8&&v>-h*.12&&v<h-8,x=Math.round(Math.max(72,Math.min(w-72,u))),y=Math.round(Math.max(30,Math.min(h-30,v)));if(pin.hidden===on)pin.hidden=!on;if(on&&(x!==px||y!==py)){px=x;py=y;pin.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px)`}}
 }
}
