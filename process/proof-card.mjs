import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab118';
import {goals} from './align.mjs?v=lab116';
import {activities,record,read} from './proof.mjs?v=lab104';
/*
 One question at the end of an activity. A wrong choice says why and stays open for another
 try. The first answer is the one that is kept as "first time".
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const tell=r=>{if(r)globalThis.dispatchEvent?.(new Event('pome-proof'));return r};
export const keep=(id,right,of,again)=>globalThis.MillTurns?.on?null:tell(record(store,id,right,of,again));
export const tried=id=>!!read(store)[id];
export function proofCard(id,{after}={}){
 const a=activities.find(x=>x.id===id);if(!a?.check)return null;
 const box=el('section','proof-card');box.dataset.noi18n='';box.dataset.proof=id;box.setAttribute('role','group');
 const order=a.check.a.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
 // Players who share this device leave nothing behind, so nothing is saved for them.
 const shared=!!globalThis.MillTurns?.on,shut=new Set();let good=false,last=null,saved=false;
 const goal=goals.find(g=>g.id===a.goal).goal;
 function draw(focus){
  const head=el('h3','',a.check.q),small=el('small','','One question to check|Satu soalan semakan'),list=el('div','proof-opts'),say=el('p','proof-say'),aim=el('p','proof-goal');
  head.tabIndex=say.tabIndex=-1;box.setAttribute('aria-label',small.textContent);say.setAttribute('role','status');
  order.forEach((k,n)=>{const b=el('button'),key=el('kbd');key.textContent=n+1;b.type='button';b.append(key,document.createTextNode(pick(a.check.a[k][0])));b.disabled=good||shut.has(k);if(good&&k===0)b.dataset.state='right';else if(shut.has(k))b.dataset.state='wrong';b.onclick=()=>answer(n);list.append(b)});
  if(good)say.textContent=pick('Correct. |Betul. ')+pick(a.check.why);else if(last!==null)say.textContent=pick('Not this one. |Bukan yang ini. ')+pick(a.check.a[last][1])+pick(' Try again.| Cuba lagi.');
  say.dataset.good=good?'true':last!==null?'false':'';
  aim.textContent=good?pick('Goal: |Matlamat: ')+pick(goal)+'. '+pick(saved?'Saved in your learning record.|Disimpan dalam rekod pembelajaran anda.':shared?'Not saved while you take turns.|Tidak disimpan semasa bergilir.':'It could not be saved on this device.|Ia tidak dapat disimpan pada peranti ini.'):'';aim.hidden=!good;
  box.replaceChildren(small,head,list,say,aim);
  if(focus)(good?say:list.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})
 }
 function answer(n){
  const k=order[n];if(k===undefined||good||shut.has(k))return;
  const first=!shut.size;good=k===0;last=k;if(!good)shut.add(k);
  saved=!!keep(id,good?1:0,1,!first);
  draw(true);if(good)after?.()
 }
 draw();const lang=()=>{if(box.isConnected)draw()};addEventListener('pome-lang',lang);
 return {box,key:answer,get done(){return good}}
}
