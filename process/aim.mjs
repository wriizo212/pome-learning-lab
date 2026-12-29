import {pick} from './words.mjs?v=lab101';
import {goals} from './align.mjs?v=lab116';
import {activities} from './proof.mjs?v=lab104';
import {SHORT,UNTIL} from './goal-model.mjs?v=lab107';
/* Two short lines at the start of every activity: what it is for, and when it is done. */
export function aim(id,tag='p'){
 const a=activities.find(x=>x.id===id),g=goals.find(x=>x.id===a?.goal);if(!g)return null;
 const box=document.createElement(tag);box.className='aim';box.dataset.noi18n='';box.dataset.aim=id;
 const draw=()=>{const line=(name,text)=>{const s=document.createElement('span'),b=document.createElement('b');b.textContent=pick(name)+' ';s.append(b,text);return s};
  const until=pick(UNTIL[id]);box.replaceChildren(line('Goal:|Matlamat:',pick(SHORT[g.id])+'.'),line('Done when|Siap apabila',until+'.'))};
 draw();addEventListener('pome-lang',draw);return box
}
export {SHORT};
