import {pick} from './words.mjs?v=lab55';
import {store,demo} from './learner.mjs?v=lab92';
import {goals} from './align.mjs?v=lab92';
import {shown,places} from './proof.mjs?v=lab90';
import {NEED,SHORT,WORD,UNTIL,ORDER,standing,advise,passed,FINALE} from './goal-model.mjs?v=lab90';
import {aim} from './aim.mjs?v=lab92';
import {go,arrive} from './goal-go.mjs?v=lab90';
/*
 One bar for the whole activity: three goals and the next thing to do. It reads what is already
 saved, on the simulator page and in the Mill Arcade. A goal opens the list of its activities.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const home=document.querySelector('#studio>.grid')||document.querySelector('.world')?.closest('.layout');
let busy=false,had=null,opener=null;
if(home&&!demo)build();
function build(){
 const bar=el('section','goal-bar'),dlg=el('dialog','goal-dialog');bar.dataset.noi18n=dlg.dataset.noi18n='';home.before(bar);document.body.append(dlg);
 async function start(id,b){
  if(busy)return;busy=true;dlg.close();bar.setAttribute('aria-busy','true');const say=bar.querySelector('.gb-next p');
  try{if(await go(id)===false&&say){say.textContent=pick('This one needs the 3D picture, and it did not open here. Pick another from a goal.|Aktiviti ini memerlukan gambar 3D dan ia tidak dapat dibuka di sini. Pilih yang lain daripada matlamat.');bar.removeAttribute('aria-busy');busy=false;return}}catch(e){console.info('Activity not opened.',e?.message)}
  bar.removeAttribute('aria-busy');busy=false
 }
 const pips=n=>{const s=el('span','gb-pips');s.setAttribute('aria-hidden','true');for(let i=0;i<NEED;i++){const p=el('i');if(i<n)p.className='on';s.append(p)}return s};
 function draw(){
  const list=shown(store),now=standing(list,goals),next=advise(list,goals),row=el('div','gb-goals');row.setAttribute('role','group');row.setAttribute('aria-label',pick('Your three goals|Tiga matlamat anda'));
  now.forEach((g,i)=>{const b=press('gb-goal','',()=>open(g.id,b));b.dataset.goal=g.id;b.setAttribute('aria-haspopup','dialog');b.classList.toggle('done',g.done);b.classList.toggle('next',next?.goal===g.id);
   const t=el('span','gb-name',SHORT[g.id]),w=el('span','gb-word',WORD[g.id]);b.setAttribute('aria-label',`${pick(SHORT[g.id])}: ${pick(g.done?'Reached|Dicapai':`${g.have} of ${NEED}|${g.have} daripada ${NEED}`)}`);b.append(t,w,pips(g.have),el('span','gb-n',g.done?'Reached|Dicapai':`${g.have} of ${NEED}|${g.have} daripada ${NEED}`));b.title=pick(g.goal);if(had&&g.have>had[i])b.classList.add('grew');row.append(b)});
  had=now.map(g=>g.have);
  const step=el('div','gb-next'),p=el('p');
  if(next){const b=el('b');b.textContent=pick(next.name);p.append(pick(next.id===FINALE&&now.every(g=>g.done)?'Closing mission: |Misi penutup: ':'Next: |Seterusnya: '),b);const small=el('small');small.textContent=pick('Done when |Siap apabila ')+pick(UNTIL[next.id])+'.';step.append(p,small,press('primary gb-go',next.result?'Try again|Cuba lagi':'Start|Mula',()=>start(next.id)))}
  else{p.append(pick('You reached all three goals. Look at your learning record.|Anda mencapai ketiga-tiga matlamat. Lihat rekod pembelajaran anda.'));step.append(p,press('primary gb-go','My record|Rekod saya',()=>window.pomeRecord?window.pomeRecord():location.href='./index.html?go=record'))}
  const focus=bar.contains(document.activeElement)&&document.activeElement.className;bar.replaceChildren(row,step);if(focus)bar.querySelector('.'+focus.split(' ').pop())?.focus({preventScroll:true})
 }
 function open(id,from){
  opener=from;const list=shown(store),g=standing(list,goals).find(x=>x.id===id),head=el('header');head.append(el('h2','',g.goal),press('gd-close','Close|Tutup',()=>dlg.close()));
  const lead=el('p','gd-lead',g.done?'You reached this goal. You can still do more.|Anda telah mencapai matlamat ini. Anda masih boleh membuat yang lain.':`Pass ${NEED} different activities. You have ${g.have}. Each one shows when it is done.|Lulus ${NEED} aktiviti berbeza. Anda ada ${g.have}. Setiap satu menyatakan bila ia siap.`),ul=el('ul');
  for(const a of ORDER[id].map(k=>g.mine.find(m=>m.id===k)).filter(Boolean)){
   const li=el('li',passed(a.result)?'ok':a.result?'part':''),text=el('div');text.append(el('b','',a.name),el('small','',UNTIL[a.id].split('|').map((t,i)=>['Done when ','Siap apabila '][i]+t+'.').join('|')));
   const state=el('span','gd-state',passed(a.result)?'Done|Siap':a.result?`${a.result.last} of ${a.result.of} right|${a.result.last} daripada ${a.result.of} betul`:places[a.place]);
   li.append(text,state,press('',a.result?'Again|Lagi':'Start|Mula',()=>start(a.id)));li.lastChild.setAttribute('aria-label',pick(a.result?'Again|Lagi':'Start|Mula')+': '+pick(a.name));ul.append(li)}
  dlg.setAttribute('aria-label',pick(g.goal));dlg.dataset.goal=id;dlg.replaceChildren(head,lead,ul);if(!dlg.open)dlg.showModal();dlg.querySelector('.gd-close').focus()
 }
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.addEventListener('keydown',e=>e.stopPropagation());dlg.addEventListener('close',()=>{const b=bar.querySelector(`[data-goal="${dlg.dataset.goal}"]`);if(!busy)b?.focus({preventScroll:true})});
 // Lab work and Field Shift save under their own names, so the bar also looks again when the learner comes back to it.
 let seen=JSON.stringify(shown(store).map(a=>a.result));const again=()=>{const s=JSON.stringify(shown(store).map(a=>a.result));if(s!==seen){seen=s;draw()}};
 for(const e of ['pome-proof','focus','pageshow'])addEventListener(e,again);new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))again()}).observe(bar);
 addEventListener('pome-lang',()=>{draw();if(dlg.open)open(dlg.dataset.goal)});draw();
 arrive(id=>id==='record'?window.pomeRecord?.():start(id));
 window.pomeGoals={advice:()=>advise(shown(store),goals)?.id??null,start}
}
/* ---- the goal of an activity, shown where the activity starts ---- */
// For work in the 3D picture the two lines stand under the picture, where they cover nothing.
let card=null;
function strip(id,box,inside){card?.remove();card=aim(id,'div');if(!card||!box)return;card.classList.add('aim-card');const mine=card;card.append(press('aim-shut','OK|OK',()=>mine.remove()));if(inside){card.classList.add('on-top');box.append(card);setTimeout(()=>mine.remove(),12000)}else box.after(card)}
const PANELS={tour:['.stage-tour','tour'],recovery:['.recovery-trail','recovery'],route:['.route-case','incident'],versus:['.side-by-side','versus'],clues:['.pond-clues','clues'],river:['.river-case','river']};
document.addEventListener('guide-open',e=>{const [sel,id]=PANELS[e.detail]||[],panel=sel&&e.target.querySelector?.(sel);if(!panel)return;strip(id,e.target.querySelector('.reactor-frame'));
 // The line leaves with the panel it belongs to.
 const mine=card,seen=new MutationObserver(()=>{if(panel.hidden){mine.remove();seen.disconnect()}});seen.observe(panel,{attributes:true,attributeFilter:['hidden']})},true);
const place=(sel,id,how='after')=>{const e=document.querySelector(sel);if(e&&!e.parentElement.querySelector(':scope>.aim'))e[how](aim(id))};
place('#challenge .panel textarea#reason','decision','before');place('.sc-out>.sc-step','runs');
addEventListener('pome-game-start',e=>{const brief=document.getElementById('brief');document.querySelector('article>.aim')?.remove();const line=aim(e.detail);if(line)brief?.after(line)});
document.addEventListener('click',e=>{
 const b=e.target.closest?.('.learn-trail-btn,.lab-visit,.shift-launch,.voy-launch');if(!b)return;const v=b.closest('.reactor-view,.mill-gpu'),off=b.getAttribute('aria-pressed')==='true';
 if(b.matches('.learn-trail-btn')){if(!off||b.textContent.includes('✓'))strip('trail-'+(v?.classList.contains('mill-gpu')?'arcade':v?.classList.contains('ponds-view')?'ponds':'reactor'),v?.querySelector('.reactor-frame'))}
 else if(b.matches('.lab-visit'))strip('lab',v?.querySelector('.reactor-frame'));
 else if(b.matches('.shift-launch')){}
 else setTimeout(()=>strip('adventure',document.querySelector('dialog.voy[open]'),true),300)
},true);
{const now=document.querySelector('.games button[aria-pressed=true]');if(now&&window.PomeMission)dispatchEvent(new CustomEvent('pome-game-start',{detail:now.dataset.id}))}
