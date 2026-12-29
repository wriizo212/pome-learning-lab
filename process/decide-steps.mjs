import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab112';
import {readCase,CHOICES,REASONS,CONDITIONS} from './case-four-state.mjs?v=lab104';
/*
 "Your decision" in three steps, one on the page at a time: talk with three people, write the answer,
 then check what you understood. Any step can be opened at any time; nothing is locked. What the learner
 chose in the river case is offered here, so the two do not feel like separate tasks.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
export const STEPS=[['Meeting|Mesyuarat','Three people ask you one question each|Tiga orang bertanya satu soalan setiap seorang'],['Write|Tulis','Your choice, two reasons, one problem, one condition|Pilihan, dua sebab, satu masalah, satu syarat'],['Check|Semak','Three quick questions|Tiga soalan ringkas']];
const page=document.getElementById('challenge'),room=page?.querySelector('.meet'),write=page?.querySelector('.meet-write'),quiz=page?.querySelector('.quiz');
if(room&&write&&quiz)build();
function build(){
 const parts=[room,write,quiz],bar=el('nav','ds-bar'),box=document.getElementById('reason');bar.dataset.noi18n='';room.before(bar);let at=0;
 const done=[()=>!!room.querySelector('.meet-end'),()=>{const s=page.querySelector('.dec-score')?.textContent||'';return parseInt(s)>=4},()=>!!page.querySelector('.qz-end')];
 const tabs=STEPS.map((_,i)=>{const b=el('button');b.type='button';b.onclick=()=>show(i,true);bar.append(b);return b});
 function paint(){bar.setAttribute('aria-label',pick('Three steps to your decision|Tiga langkah ke keputusan anda'));tabs.forEach((b,i)=>{const ok=done[i]();b.classList.toggle('ok',ok);if(i===at)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');const t=el('span');t.append(el('b','',STEPS[i][0]),el('small','',STEPS[i][1]));const n=el('i');n.textContent=ok?'✓':i+1;n.setAttribute('aria-hidden','true');b.replaceChildren(n,t);if(ok)b.setAttribute('aria-label',pick(STEPS[i][0])+', '+pick('done|siap'));else b.removeAttribute('aria-label')})}
 function show(i,move){at=i;parts.forEach((p,k)=>p.classList.toggle('ds-off',k!==i));paint();if(move&&bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})}
 // The way on from one step to the next stands at the end of the step.
 const next=el('div','ds-next');next.dataset.noi18n='';write.after(next);
 const on=el('button','primary');on.type='button';on.onclick=()=>show(2,true);next.append(on);write.append(next);
 // From the river case: the choice, the true reasons and the condition, as notes beside the answer.
 const note=el('section','meet-notes ds-case');note.dataset.noi18n='';(page.querySelector('.dec-side')||write).append(note);
 function fromCase(){
  const c=readCase(store),picks=[...document.querySelectorAll('#choices [data-choice]')],k=c?CHOICES.indexOf(c.way):-1;note.hidden=!c;picks.forEach((b,i)=>{if(i===k)b.dataset.from=pick('Your river case choice|Pilihan kes sungai anda');else delete b.dataset.from});
  if(!c)return;
  const ul=el('ul');for(const id of c.reasons){const r=REASONS.find(x=>x.id===id);if(r?.true.includes(c.way))ul.append(el('li','',r.name))}const li=el('li');li.append(el('b','','Condition|Syarat'),el('span','',CONDITIONS.find(x=>x.id===c.condition).name));ul.append(li);
  note.replaceChildren(el('h4','','From your river case|Daripada kes sungai anda'),ul,el('small','','Use your own words in your answer.|Guna ayat anda sendiri dalam jawapan.'))
 }
 const all=()=>{on.textContent=pick('Next: check what you understood|Seterusnya: semak kefahaman');fromCase();paint()};
 addEventListener('pome-lang',all);addEventListener('pome-proof',all);new MutationObserver(paint).observe(room,{childList:true});box.addEventListener('input',()=>setTimeout(paint));
 document.addEventListener('decide-step',e=>show(e.detail??0));
 // Focus from anywhere (a link, a "use in my answer" button) opens the step it belongs to.
 all();show(box.value.trim()?1:0);addEventListener('load',()=>{if(box.value.trim()&&at===0)show(1)},{once:true})
}
