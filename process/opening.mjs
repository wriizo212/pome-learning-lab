import {pick} from './words.mjs?v=lab101';
/*
 The first look at a 3D view: four seconds in which the camera comes in over the site to its usual
 place. Once for each visit. Any press, key or turn of the wheel on the picture ends it, and so does
 anything else that moves the camera. Left out for people who asked for less motion, and
 in the teacher's demo, which moves the camera itself.
*/
export const TIME=4;
export const settle=k=>{const u=1-Math.min(1,Math.max(0,k));return u*u*u*(u*(u*6-15)+10)};
// Where the camera is at second t on its way to {yaw,pitch,dist}.
export const pose=(t,to,shot)=>{const e=settle(t/TIME);return{yaw:to.yaw+shot.yaw*e,pitch:to.pitch+shot.pitch*e,dist:to.dist*(1+shot.far*e)}};
export function openingShot({kind,frame,canvas,shot,allowed=true}){
 const KEY='pome-open-'+kind,seen=()=>{try{return sessionStorage.getItem(KEY)==='1'}catch{return true}};
 let t=-1,to=null,skip=null,stop=null;
 const inSight=()=>{const r=canvas.getBoundingClientRect(),h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);return r.height>0&&h>r.height*.55};
 function end(){t=-1;to=null;stop?.abort();stop=null;skip?.remove();skip=null;frame.classList.remove('is-opening')}
 return {
  get on(){return t>=0},end,
  // Asked when the scene is ready. A picture that is not in sight simply starts in its usual place.
  start(home){
   if(!allowed||/[?&]demo=/.test(location.search)||seen()||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches||!inSight())return false;
   try{sessionStorage.setItem(KEY,'1')}catch{}
   t=0;to={...home};frame.classList.add('is-opening');stop=new AbortController();const o={signal:stop.signal,capture:true,passive:true};
   addEventListener('pointerdown',end,o);addEventListener('keydown',end,o);canvas.addEventListener('wheel',end,o);
   skip=document.createElement('button');skip.type='button';skip.className='opening-skip';skip.dataset.noi18n='';skip.textContent=pick('Skip|Langkau');skip.onclick=end;frame.append(skip);return true
  },
  // busy: something else has the camera. Returns where the camera is, or null when it is free.
  step(dt,home,busy=false){
   if(t<0)return null;
   if(busy||Math.abs(home.yaw-to.yaw)+Math.abs(home.pitch-to.pitch)+Math.abs(home.dist-to.dist)>1e-4){end();return null}
   t+=Math.min(dt,.05);const p=pose(t,to,shot);if(t>=TIME)end();return p
  }
 }
}
