/*
 While a learner with a class card does a mission, this thin bar stays under the header: who is
 working, which mission it is, how many are done, and the way back to the class page.
 trial-bar.mjs loads it, and only when the class page sent the learner here.
*/
import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab123';
import {activities,shown} from './proof.mjs?v=lab104';
import {CORE,ORDER,passed} from './goal-model.mjs?v=lab107';
import {read,label} from './class-card.mjs?v=lab123';
import {el,put,link,animal,mark} from './class-view.mjs?v=lab123';
const S=read(store),header=document.querySelector('header');
if(S&&header){
 const sheet=u=>{const l=el('link');l.rel='stylesheet';l.href=new URL(u,import.meta.url).href;document.head.append(l);return l};sheet('./trial-bar.css?v=lab62');const css=sheet('./class-bar.css?v=lab123');
 const bar=el('div','trial-bar class-bar');bar.dataset.noi18n='';bar.setAttribute('role','region');css.onload=css.onerror=()=>{header.after(bar);document.documentElement.classList.add('class-on')};
 // The page takes ?go= out of its address, so the first address is used.
 const id=new URL(performance.getEntriesByType('navigation')[0]?.name||location.href).searchParams.get('go'),act=activities.find(a=>a.id===id),core=Object.values(CORE).flat(),was=new Set(shown(store).filter(a=>passed(a.result)).map(a=>a.id));
 const draw=()=>{
  const ok=new Set(shown(store).filter(a=>passed(a.result)).map(a=>a.id)),fresh=[...ok].filter(x=>!was.has(x)),n=core.filter(x=>ok.has(x)).length,done=fresh.length?activities.find(a=>a.id===fresh.at(-1)):null,back=link('','My class|Kelas saya','kelas.html');
  bar.setAttribute('aria-label',pick('My class|Kelas saya'));bar.classList.toggle('done',!!done);const say=el('p','',done?done.name.split('|').map((t,i)=>(i?'Misi siap: ':'Mission done: ')+t).join('|'):act&&!ok.has(id)?act.name.split('|').map((t,i)=>(i?'Misi: ':'Mission: ')+t).join('|'):`${n} of ${core.length} missions done|${n} daripada ${core.length} misi siap`);say.setAttribute('aria-live','polite');
  bar.replaceChildren();put(bar,put(el('b'),animal(S.face,38),el('span','',label(S.no)+'|'+label(S.no))),done&&mark('a'),say,back)};
 draw();for(const e of ['pome-lang','pome-proof','pageshow'])addEventListener(e,draw)}
