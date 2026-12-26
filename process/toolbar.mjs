import {pick} from './words.mjs?v=lab55';
import {paceTip} from './pace.mjs?v=lab74';
/* The learning tools of a 3D view stand together at the start of its toolbar. */
export function learnTools(bar,buttons){
 const box=document.createElement('div'),name=document.createElement('b');box.className='tool-group';box.dataset.noi18n='';box.setAttribute('role','group');
 const label=()=>{name.textContent=pick('Learn|Belajar');box.setAttribute('aria-label',pick('Learning tools|Alat belajar'))};label();addEventListener('pome-lang',label);
 box.append(name,...buttons);bar.prepend(box);return box
}
/* Tools that take the picture closer or put two pictures together. They get a row of their own. */
export function lookTools(view,buttons){
 const box=document.createElement('div'),name=document.createElement('b');box.className='look-tools';box.dataset.noi18n='';box.setAttribute('role','toolbar');
 const label=()=>{name.textContent=pick('Look closer|Lihat lebih dekat');box.setAttribute('aria-label',name.textContent)};label();addEventListener('pome-lang',label);
 // One stop for the Tab key, arrows inside: the tools after this row stay as near as before.
 const stop=to=>buttons.forEach(x=>x.tabIndex=x===to?0:-1);stop(buttons.find(x=>!x.hidden)??buttons[0]);box.addEventListener('focusin',e=>{if(buttons.includes(e.target))stop(e.target)});
 box.addEventListener('keydown',e=>{const go={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!go)return;const seen=buttons.filter(x=>!x.hidden),i=seen.indexOf(e.target);if(i<0)return;e.preventDefault();e.stopPropagation();seen[(i+go+seen.length)%seen.length].focus()});
 box.append(name,...buttons);view.querySelector('.reactor-controls').before(box);return box
}
/*
 One clear row under the picture: the main action, the trail and up to three shelves (Explore,
 Missions, More tools). One shelf is open at a time, so a learner never sees every tool at once.
 Nothing is removed or rebuilt: layout.css shows the shelf named in view.dataset.shelf. The class
 tools-open still means that "More tools" is open; the arcade has only that shelf.
*/
const KEY='pome-tools';
export function tidyTools(view,visitor){
 const frame=view.querySelector('.reactor-frame'),bar=view.querySelector('.play-bar'),row=document.createElement('div'),more=document.createElement('button');
 row.className='tools-main';frame.after(row);row.append(bar);row.after(paceTip());
 const go=bar.querySelector('.play-go'),trail=bar.querySelector('.learn-trail-btn'),wide=view.querySelector('.wide');
 if(trail)go.after(trail);
 if(wide)bar.querySelector('.play-sound').after(wide);
 more.type='button';more.className='tools-shelf tools-more';more.dataset.noi18n='';
 bar.querySelector('.play-keys').before(more);
 // The two missions follow the tools, so the picture is the first thing in the panel.
 const missions=view.querySelectorAll(':scope>.voy-launch,:scope>.shift-launch');
 if(missions.length){const box=document.createElement('div');box.className='tools-missions';box.append(...missions);view.querySelector('.reactor-explore').after(box)}
 const arcade=view.classList.contains('mill-gpu'),shelves=[['more','More tools|Alat lain',more]];let shelf='';try{if(arcade&&localStorage.getItem(KEY)==='1')shelf='more'}catch{}
 if(!arcade){
  const add=(id,name)=>{const b=document.createElement('button');b.type='button';b.className='tools-shelf';b.dataset.noi18n='';b.dataset.open=id;more.before(b);shelves.push([id,name,b])};
  add('explore','Explore|Teroka');if(missions.length)add('missions','Missions|Misi');
  // The speed counter stays in sight whatever is open.
  const speed=view.querySelector('.reactor-controls>small');if(speed){speed.classList.add('tools-speed');more.after(speed)}
 }
 // Plain classes instead of :has(): labels move every frame and must not start a wider style check.
 const world=arcade?document.querySelector('.world'):null;/* the arcade view joins the page later */world?.classList.add('has-tidy');world?.querySelector('#orbit')?.closest('.toolbar').classList.add('game-tools');view.closest('.stage')?.classList.add('has-3d');
 const paint=()=>{const open=shelf==='more';view.dataset.shelf=shelf;view.classList.toggle('tools-open',open);world?.classList.toggle('has-open',open);for(const [id,name,b] of shelves){b.setAttribute('aria-expanded',String(id===shelf));b.textContent=pick(name)}};
 for(const [id,,b] of shelves)b.onclick=()=>{shelf=shelf===id?'':id;if(arcade)try{localStorage.setItem(KEY,shelf?'1':'0')}catch{}paint()};
 // A tool may be started from elsewhere, such as the lecturer demo. Its shelf opens too, so the
 // keyboard has a place to return to when the tool closes.
 if(!arcade)view.addEventListener('click',e=>{const id=e.target.closest('.tools-missions')?'missions':e.target.closest('.look-tools,.tool-group,[data-act=storm],[data-section],[data-command=section]')?'explore':'';if(id&&id!==shelf){shelf=id;paint()}},true);
 view.classList.add('tools-tidy');paint();addEventListener('pome-lang',paint);
 visitor.on('mode',m=>view.classList.toggle('walking',m!=='orbit'));
 return more
}
