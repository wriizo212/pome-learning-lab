import {pick} from './words.mjs?v=lab101';
import {PEOPLE,TALK,mixed} from './meeting-data.mjs?v=lab95';
import {START,outcome,wayOf} from './compare-model.mjs?v=lab98';
import {keep} from './proof-card.mjs?v=lab112';
/*
 "Your decision" as a meeting at the mill. The learner makes a proposal, then three people ask one
 question each. A reply that is true but answers something else is sent back with the reason.
 What was agreed stays beside the answer box as notes; the learner still writes the answer alone.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const fmt=n=>Math.round(n).toLocaleString('en'),NAMES=['Keep the open ponds|Kekalkan kolam terbuka','Build a UASB with biogas, in stages|Bina UASB dengan biogas, berperingkat','Build full integrated recovery|Bina pemulihan bersepadu penuh'],PICS=['compare-ponds.webp','compare-uasb.webp','compare-full.webp'];
const page=document.getElementById('challenge'),choices=document.getElementById('choices');
if(page&&choices)build();
function build(){
 const room=el('section','panel meet'),old=choices.closest('article'),grid=old.closest('.grid');room.dataset.noi18n='';grid.before(room);old.hidden=true;grid.classList.add('meet-write');
 const picks=[...choices.querySelectorAll('[data-choice]')];
 const notes=el('section','meet-notes');notes.dataset.noi18n='';const side=page.querySelector('.dec-side');if(side)side.prepend(notes);else document.getElementById('reason').before(notes);
 let way=-1,who=0,said=[null,null,null],first=[null,null,null],wrong=[];
 const run=()=>{const all=typeof runs==='undefined'?[]:runs;for(let i=all.length-1;i>=0;i--)if(wayOf(all[i].pathway)===way)return{v:all[i],n:i+1};return{v:{...outcome(way,300),cod:START.cod},n:0}};
 const fill=t=>{const {v}=run();return t.replaceAll('{residual}',fmt(v.residual)).replaceAll('{gas}',fmt(v.gas)).replaceAll('{water}',fmt(v.water)).replaceAll('{cod}',fmt(v.cod))};
 function reply(k){
  const right=k===0;first[who]??=right;if(right){said[who]=true;wrong=[]}else if(!wrong.includes(k))wrong.push(k);
  if(right&&said.every(Boolean))keep('meeting',first.filter(Boolean).length,3,true);
  draw();room.querySelector(right?'.meet-on':'.meet-say')?.focus({preventScroll:true})
 }
 function choose(i){if(way!==i){way=i;who=0;said=[null,null,null];first=[null,null,null];wrong=[]}draw()}
 picks.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
 function person(i,small){const p=PEOPLE[i],f=el('figure','meet-face');const im=el('img');im.src=`./meet-${p.id}.webp`;im.alt='';im.width=460;im.height=460;im.decoding='async';im.loading='lazy';f.append(im);if(!small){const c=el('figcaption');c.append(el('b','',p.name),el('small','',p.about));f.append(c)}return f}
 function draw(){
  const top=el('div','meet-top');top.append(el('h2','','Meeting at the mill|Mesyuarat di kilang'),el('p','','A medium-sized mill can pay for an upgrade in stages. It needs energy but has few skilled staff. Nobody has asked for recycled water or compost yet.|Sebuah kilang sederhana mampu membayar naik taraf secara berperingkat. Ia memerlukan tenaga tetapi kurang pekerja mahir. Belum ada sesiapa yang meminta air kitar semula atau kompos.'));
  const one=el('h3','meet-step','Your proposal|Cadangan anda');
  picks.forEach((b,i)=>{b.textContent=pick(NAMES[i]);b.style.backgroundImage=`linear-gradient(#071a1700 38%,#071a17f0 78%),url("./${PICS[i]}")`;b.setAttribute('aria-pressed',String(way===i))});choices.classList.add('meet-picks');
  const parts=[top,one,choices];
  if(way>=0){
   const two=el('h3','meet-step','They ask, you answer|Mereka bertanya, anda menjawab'),seats=el('ol','meet-seats');
   PEOPLE.forEach((p,i)=>{const li=el('li',said[i]?'ok':i===who?'now':'');li.append(person(i,true),el('span','',p.name));if(said[i])li.append(el('b','meet-ok','Answered|Dijawab'));seats.append(li)});
   parts.push(two,seats);
   if(said.every(Boolean)){
    const n=first.filter(Boolean).length,end=el('div','meet-end');end.append(el('p','',n===3?'All three got an answer to their question the first time.|Ketiga-tiga mendapat jawapan kepada soalan mereka pada cubaan pertama.':`All three have an answer now. ${n} of 3 were right the first time.|Ketiga-tiga sudah mendapat jawapan. ${n} daripada 3 betul pada cubaan pertama.`),press('primary meet-on','Write my decision|Tulis keputusan saya',()=>{document.dispatchEvent(new CustomEvent('decide-step',{detail:1}));const t=document.getElementById('reason');t.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});t.focus({preventScroll:true})}),press('','Try another proposal|Cuba cadangan lain',()=>{way=-1;picks.forEach(b=>b.classList.remove('active'));draw();choices.querySelector('button').focus()}));parts.push(end)
   }else{
    const p=PEOPLE[who],q=TALK[way][p.id],talk=el('div','meet-talk'),box=el('div','meet-box');talk.append(person(who),box);
    const ask=el('p','meet-ask',q.ask);box.append(ask);
    if(said[who]){const s=el('p','meet-say good');s.append(el('span','',fill(q.a[0][0])),el('b','',q.a[0][1]));s.tabIndex=-1;box.append(s,press('primary meet-on',who<2?'Next question|Soalan seterusnya':'Finish the meeting|Tamatkan mesyuarat',()=>{who=said.findIndex(x=>!x);if(who<0)who=0;wrong=[];draw();room.querySelector('.meet-replies button,.meet-on')?.focus({preventScroll:true})}))}
    else{
     if(wrong.length){const s=el('p','meet-say');s.append(el('b','',q.a[wrong.at(-1)][1]));s.tabIndex=-1;s.setAttribute('role','status');box.append(s)}
     const l=el('div','meet-replies');for(const k of mixed(way,who)){const b=press('',fill(q.a[k][0]),()=>reply(k));b.disabled=wrong.includes(k);l.append(b)}box.append(l);
     const {n}=run();if(p.id!=='engineer'&&/\{/.test(q.a[0][0]))box.append(el('small','meet-from',n?`The numbers come from your run ${n}.|Nombor ini daripada percubaan ${n} anda.`:'The numbers come from the class model. Save a run with this pathway to use your own.|Nombor ini daripada model kelas. Simpan satu larian dengan laluan ini untuk menggunakan nombor anda sendiri.'))
    }
    parts.push(talk)
   }
  }
  const held=room.contains(document.activeElement)&&document.activeElement.dataset.choice;room.replaceChildren(...parts);if(held)choices.querySelector(`[data-choice="${held}"]`)?.focus({preventScroll:true});
  // The notes: what was agreed, without the learner's reasons.
  notes.hidden=!said.some(Boolean);notes.replaceChildren(el('h4','','Notes from the meeting|Nota mesyuarat'));const ul=el('ul');PEOPLE.forEach((p,i)=>{if(!said[i])return;const li=el('li');li.append(el('b','',p.name),el('span','',fill(TALK[way][p.id].a[0][0])));ul.append(li)});notes.append(ul,el('small','','Use your own words in your answer.|Guna ayat anda sendiri dalam jawapan.'))
 }
 draw();addEventListener('pome-lang',draw);const list=document.getElementById('runs');if(list)new MutationObserver(draw).observe(list,{childList:true})
}
