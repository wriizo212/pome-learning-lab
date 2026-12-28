import {pick} from './words.mjs?v=lab101';
/*
 While a game runs the Arcade is one stage: a tall picture, and beside it everything the learner can
 press. The goal and the long description fold away behind one button; they stay one press away.
 The mark comes from arcade.js: .world has .game-on from the start of a game to its last screen.
*/
const world=document.querySelector('.world'),layout=world?.closest('.layout'),panel=layout?.querySelector('article');
const PATHS={info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.6v.2',wide:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'};
if(panel)build();
function build(){
 const bar=document.createElement('div');bar.className='ps-tools';bar.dataset.noi18n='';
 const press=(name,act)=>{const b=document.createElement('button');b.type='button';b.className='ps-'+name;b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+PATHS[name]+'"/></svg>';b.onclick=act;bar.append(b);return b};
 const info=press('info',()=>{panel.classList.toggle('ps-open');words()});
 // The whole page fills the screen, so messages and windows of the game stay in view.
 const wide=press('wide',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(home,()=>{})});wide.hidden=!document.fullscreenEnabled;
 function words(){
  const open=panel.classList.contains('ps-open'),full=!!document.fullscreenElement,name=(b,t)=>{b.title=pick(t);b.setAttribute('aria-label',pick(t))};
  name(info,'Goal of this game|Matlamat permainan ini');info.setAttribute('aria-expanded',String(open));name(wide,full?'Leave the full screen|Keluar dari skrin penuh':'Full screen|Skrin penuh');wide.setAttribute('aria-pressed',String(full))
 }
 // Only a stage that is not in place moves, and only sideways looks are left alone.
 const home=()=>requestAnimationFrame(()=>{if(on&&Math.abs(layout.getBoundingClientRect().top)>24)layout.scrollIntoView({block:'start',behavior:'auto'})});
 let on=null;function mark(){const now=world.classList.contains('game-on')&&layout.classList.contains('role-game');if(now===on)return;on=now;layout.classList.toggle('playing',on);panel.classList.remove('ps-open');words();if(on&&layout.contains(document.activeElement))home()}
 panel.prepend(bar);new MutationObserver(mark).observe(world,{attributes:true,attributeFilter:['class']});
 document.addEventListener('fullscreenchange',()=>{words();home()});addEventListener('pome-lang',words);words();mark()
}
