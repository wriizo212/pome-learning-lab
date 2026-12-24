import {pick} from './words.mjs?v=lab55';
/* The learning tools of a 3D view stand together at the start of its toolbar. */
export function learnTools(bar,buttons){
 const box=document.createElement('div'),name=document.createElement('b');box.className='tool-group';box.dataset.noi18n='';box.setAttribute('role','group');
 const label=()=>{name.textContent=pick('Learn|Belajar');box.setAttribute('aria-label',pick('Learning tools|Alat belajar'))};label();addEventListener('pome-lang',label);
 box.append(name,...buttons);bar.prepend(box);return box
}
/*
 One clear row under the picture. The main action, the trail, sound and full screen stay in
 sight; every other tool waits behind "More tools". Nothing is removed or rebuilt: layout.css
 hides what is not in its list while the view has the class tools-tidy and not tools-open.
*/
const KEY='pome-tools';
export function tidyTools(view,visitor){
 const frame=view.querySelector('.reactor-frame'),bar=view.querySelector('.play-bar'),row=document.createElement('div'),more=document.createElement('button');
 row.className='tools-main';frame.after(row);row.append(bar);
 const go=bar.querySelector('.play-go'),trail=bar.querySelector('.learn-trail-btn'),wide=view.querySelector('.wide');
 if(trail)go.after(trail);
 if(wide)bar.querySelector('.play-sound').after(wide);
 more.type='button';more.className='tools-more';more.dataset.noi18n='';
 bar.querySelector('.play-keys').before(more);
 // The two missions follow the tools, so the picture is the first thing in the panel.
 const missions=view.querySelectorAll(':scope>.voy-launch,:scope>.shift-launch');
 if(missions.length){const box=document.createElement('div');box.className='tools-missions';box.append(...missions);view.querySelector('.reactor-explore').after(box)}
 let open=false;try{open=localStorage.getItem(KEY)==='1'}catch{}
 // Plain classes instead of :has(): labels move every frame and must not start a wider style check.
 const world=view.classList.contains('mill-gpu')?document.querySelector('.world'):null;/* the arcade view joins the page later */world?.classList.add('has-tidy');world?.querySelector('#orbit')?.closest('.toolbar').classList.add('game-tools');view.closest('.stage')?.classList.add('has-3d');
 const paint=()=>{view.classList.toggle('tools-open',open);world?.classList.toggle('has-open',open);more.setAttribute('aria-expanded',String(open));more.textContent=pick('More tools|Alat lain')};
 more.onclick=()=>{open=!open;try{localStorage.setItem(KEY,open?'1':'0')}catch{}paint()};
 view.classList.add('tools-tidy');paint();addEventListener('pome-lang',paint);
 visitor.on('mode',m=>view.classList.toggle('walking',m!=='orbit'));
 return more
}
