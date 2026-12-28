import {T,calm,finishesInParts} from './game-kit.mjs?v=lab102';
import {drawSmooth} from './smooth-edges.mjs?v=lab105';
import {readyBeside,nextFrame} from './rehearse.mjs?v=lab101';
import {wind} from './life.mjs?v=lab102';
import {weather,damp} from './surface.mjs?v=lab70';
import {liquidClock} from './molecules.mjs?v=lab102';
/*
 Mill Arcade game worlds. Every game has a place of its own, drawn instead of the plant:
 the builder's table, the biogas control desk, the storm pond, the manager's mill, the yard behind
 the mill, the three pipes that make POME, the river crossing, the cut ground, the investigator's
 desk and the quiz stage. A world is
 built while the learner reads the briefing, in small steps, and is kept for the next round.
 The game code stays in charge: it sends what is true now (`set`) and gets short words back
 ('pick:digester', 'feed:1'). Every action also exists as a button, so nothing depends on 3D.
 A state with `wait` only gets the place ready: the plant stays in view until the learner starts.
*/
const WORLDS={
 train:()=>import('./game-train.mjs?v=lab102'),
 biogas:()=>import('./game-desk.mjs?v=lab102'),
 rescue:()=>import('./game-storm.mjs?v=lab109'),
 manager:()=>import('./game-mill.mjs?v=lab109'),
 sorter:()=>import('./game-sorter.mjs?v=lab102'),
 leak:()=>import('./game-leak.mjs?v=lab108'),
 courier:()=>import('./game-courier.mjs?v=lab109'),
 flow:()=>import('./game-flow.mjs?v=lab109'),
 evidence:()=>import('./game-clue.mjs?v=lab109'),
 arena:()=>import('./game-stage.mjs?v=lab109')
};
export function gameView({renderer,scene:plant,canvas,viewport,tier,emit,back,nature=null,folk=null}){
 const made=new Map(),ray=new T.Raycaster(),at=new T.Vector2();
 let want=null,state=null,now=null,held=false,from=null,time=0,beat=0;
 const veil=document.createElement('div');veil.className='game-veil';veil.dataset.noi18n='';veil.setAttribute('role','status');veil.hidden=true;viewport.append(veil);
 const words=()=>window.pomeLang?.()==='ms'?'Menyediakan paparan 3D…':'Getting the 3D view ready…';
 async function build(id){
  const file=await WORLDS[id]();
  // Work in short pieces, one after each picture, so the plant and the briefing stay smooth meanwhile.
  let from=performance.now();const pause=async()=>{if(performance.now()-from<4)return;await nextFrame();from=performance.now()};
  await nextFrame();await finishesInParts(pause);
  const w=await file.world({nature,folk:folk?.()||[],renderer,tier:tier(),env:plant.environment,emit,pause});w.id=id;w.rig.frame(1,1.4);w.scene.userData.build='game';
  await readyBeside(renderer,w.scene,w.camera);return w
 }
 function show(w){
  now=w;held=false;from=null;viewport.dataset.world=w?.id||'';if(!w)delete viewport.dataset.world;canvas.style.cursor='';
  if(w){w.rig.reset();damp.value=w.wet||0;w.start?.();w.set(state);renderer.shadowMap.needsUpdate=true;emit('ready')}else{damp.value=0;back()}
  if(!calm()){viewport.classList.remove('game-cut');void viewport.offsetWidth;viewport.classList.add('game-cut')}
 }
 async function open(id){
  veil.hidden=!!state?.wait||(made.get(id)?.done??false);veil.textContent=words();
  if(!made.has(id)){const job=build(id).catch(e=>{console.warn('Game view skipped',e);made.delete(id);return null});job.done=false;job.then(()=>job.done=true);made.set(id,job)}
  const w=await made.get(id);if(want!==id||now||state?.wait)return;veil.hidden=true;if(w)show(w)
 }
 const point=(u,v)=>{at.set(u*2-1,1-v*2);ray.setFromCamera(at,now.camera);return {u,v,ray,at}};
 return {
  get active(){return !!now},get id(){return now?.id||null},get world(){return now},
  set(s){
   const id=s?.id||null;state=s;
   if(id!==want){want=id;if(now)show(null);veil.hidden=true;if(id&&WORLDS[id])open(id);return}
   if(!s)return;
   if(s.wait){if(now)show(null);veil.hidden=true;return}
   if(now)now.set(s);else if(id&&WORLDS[id])open(id)
  },
  // The pointer belongs to the world first; anything it does not use turns the camera a little.
  down(u,v,x,y){if(!now)return false;held=!!now.down?.(point(u,v));from={x,y,moved:0};if(held)canvas.style.cursor='grabbing';return true},
  move(u,v,x,y){if(!now)return false;const p=point(u,v);if(!from){const c=now.over?.(p);canvas.style.cursor=c||'';return true}
   const dx=x-from.x,dy=y-from.y;from.moved+=Math.abs(dx)+Math.abs(dy);from.x=x;from.y=y;if(held)now.move?.(p,from.moved);else now.rig.look(dx*.005,dy*.004);return true},
  up(u,v){if(!now)return false;if(!from)return true;const p=point(u,v),m=from.moved;from=null;if(held)now.up?.(p,m);else if(m<6)now.tap?.(p);held=false;canvas.style.cursor='';return true},
  cancel(){if(!now)return;if(held)now.up?.(null,99);held=false;from=null},
  zoom(d){now?.rig.zoom(d)},rotate(x,y){now?.rig.look(-x*.6,y*.6)},reset(){now?.rig.reset()},
  frame(dt,aspect,paused){
   const k=paused||calm()?0:dt;time+=k;wind.value=time*(now.gust||1);liquidClock.value=time;weather(k,now.wet||0);now.px=viewport.clientHeight;
   now.rig.frame(dt,aspect);now.update(dt,time,k);
   // Shadows are drawn again a few times a second: nothing here moves fast, and it leaves room for a sharp picture.
   if(++beat%(now.shade||1)===0)renderer.shadowMap.needsUpdate=true;
   drawSmooth(renderer,()=>renderer.render(now.scene,now.camera))
  }
 }
}
