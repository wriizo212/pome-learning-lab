import * as T from './three.module.min.js';
import {linkInParts,uploadMaps} from './rehearse.mjs?v=lab101';
/*
 Shows a 3D view while it is still being built. The first parts appear as soon as the
 graphics card knows them; more join when they are ready, so a part is never drawn half made
 and never makes the picture stop. The student can already turn the view.
 It draws the real objects through a list of its own: nothing is built or drawn twice later.
 Each picture is copied to a sheet on top, because the rest of the build uses the same canvas
 for its rehearsals.
*/
const GAP=30;/* ms between pictures: enough to turn smoothly, and most of the time stays with the building */
export function earlyLook({renderer,scene,camera,view,canvas,active,flat,at,far,yaw,pitch,pixels,open=[]}){
 const frame=view.querySelector('.reactor-frame'),shown=new T.Scene(),known=new Set(),focus=new T.Vector3(...at),pad=document.createElement('canvas'),sheet=pad.getContext('2d',{alpha:false}),locked=[];
 shown.userData.build='early';shown.matrixAutoUpdate=false;
 pad.className='early-pad';pad.setAttribute('aria-hidden','true');
 let on=false,ended=false,last=0,w=0,h=0,drag=null,fresh=true,moved=false,jobs=Promise.resolve();
 const copy=()=>{shown.environment=scene.environment;shown.environmentIntensity=scene.environmentIntensity;shown.environmentRotation.copy(scene.environmentRotation);shown.background=scene.background??shown.background;shown.fog=scene.fog};
 // While the still picture of the finished plant covers the pad, nobody sees it: draw again only when it is turned.
 const covered=()=>!moved&&!drag&&!!frame.querySelector(':scope>.first-look:not([hidden])')&&!('turned' in view.dataset);
 pad.onpointerdown=e=>{view.dataset.turned='';fresh=true;pad.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
 pad.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.009;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.007,.11,1.4);drag=[e.clientX,e.clientY];fresh=moved=true};
 pad.onpointerup=pad.onpointercancel=()=>drag=null;
 // Until some 3D view can be seen, the flat diagram stays.
 function place(){view.hidden=!active();const show=[...view.parentElement.querySelectorAll(':scope>.reactor-view')].some(v=>!v.hidden)?'none':'';if(flat.style.display!==show)flat.style.display=show}
 function draw(){
  if(!on||ended||view.hidden||document.hidden||renderer.getContext().isContextLost())return;
  const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;
  if(w!==cw||h!==ch){w=cw;h=ch;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  const d=far(camera.aspect);
  camera.position.set(focus.x+d*Math.cos(pitch)*Math.sin(yaw),focus.y+d*Math.sin(pitch),focus.z+d*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(focus);
  // Pieces that were merged into one since then have left the scene.
  if(shown.children.some(o=>!o.parent))shown.children=shown.children.filter(o=>o.parent);
  // Another part of the build may have used the shadow picture for a rehearsal.
  renderer.shadowMap.needsUpdate=true;renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.render(shown,camera);fresh=false;
  if(pad.width!==canvas.width||pad.height!==canvas.height){pad.width=canvas.width;pad.height=canvas.height}sheet.drawImage(canvas,0,0)
 }
 // Three.js draws shadows before it registers the lights. Without this the first shadow
 // shaders are keyed to an unlit scene and get built twice.
 function meetLights(){const all=shown.children;shown.children=all.filter(o=>o.isLight);renderer.shadowMap.needsUpdate=false;try{renderer.render(shown,camera)}finally{shown.children=all}}
 function loop(now){if(!view.isConnected)ended=true;if(ended)return;requestAnimationFrame(loop);if(window.pomeAway)return;place();if(now-last>=GAP&&!covered()&&(fresh||w!==canvas.clientWidth||h!==canvas.clientHeight)){last=now;draw()}}
 // Links and uploads what is new in the scene, then lets it appear.
 // after: what the new pieces still wait for, such as their pictures.
 function add(skip=()=>false,after=null){
  // What is there at this moment, not when its turn comes. A group that is still being filled
  // (open) counts piece by piece, or a new piece would be drawn before the card knows it.
  const now=scene.children.flatMap(o=>open.includes(o)?o.children:o).filter(o=>!skip(o));
  jobs=jobs.then(async()=>{
   await after;if(ended)return;copy();
   const more=now.filter(o=>!known.has(o)&&o.parent),kit=new T.Scene();
   kit.userData.build='early';kit.environment=shown.environment;kit.fog=shown.fog;kit.background=shown.background;
   kit.children.push(...new Set([...scene.children.filter(o=>o.isLight),...more]));
   await uploadMaps(renderer,kit);await linkInParts(renderer,kit,camera);if(ended)return;
   for(const o of more){known.add(o);shown.children.push(o)}
   if(!on){on=true;place();
    // As sharp as the finished picture (the same rule as frame-budget.mjs).
    const dpr=devicePixelRatio||1,area=Math.max(1,canvas.clientWidth*canvas.clientHeight);renderer.setPixelRatio(Math.round(100*Math.max(Math.min(dpr,1),Math.min(dpr,2,Math.sqrt((pixels>100?pixels:2073600)/area))))/100);
    view.classList.add('is-early');view.setAttribute('aria-busy','true');frame.append(pad);meetLights();draw();view.dataset.first=String(performance.now());
    dispatchEvent(new CustomEvent('pome-build',{detail:{kind:'early',stage:'early'}}));requestAnimationFrame(loop)}
   fresh=true
  }).catch(e=>console.warn('Early look skipped',e));
  return jobs
 }
 return {add,draw,refresh(){fresh=true},
  // The toolbar is complete but not awake yet. The picture can still be turned.
  settle(){
   view.classList.remove('is-early');if(!on){view.inert=true;return}
   for(const el of [...view.children,...frame.children])if(el!==frame&&el!==pad&&!el.inert&&!el.matches('.load3d,.live-dock,.first-look')){el.inert=true;locked.push(el)}
  },
  // melt: the last early picture fades over the first film frame.
  end(melt=false){const under=covered();ended=true;if(melt&&on&&!moved&&!under){pad.classList.add('leaving');setTimeout(()=>pad.remove(),800)}else pad.remove();view.inert=false;for(const el of locked)el.inert=false;view.classList.remove('is-early');known.clear();return moved?{yaw,pitch}:null/* only a view the student turned is kept */}}
}
