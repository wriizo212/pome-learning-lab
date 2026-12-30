import {pick} from './words.mjs?v=lab101';
import {store,demo,tab as visit} from './learner.mjs?v=lab123';
import {isBack} from './letter-state.mjs?v=lab118';
import {goals} from './align.mjs?v=lab116';
import {shown,places} from './proof.mjs?v=lab104';
import {NEED,SHORT,WORD,UNTIL,ORDER,isCore,standing,advise,passed,FINALE} from './goal-model.mjs?v=lab107';
import {aim} from './aim.mjs?v=lab116';
import {PICS} from './gallery-pics.mjs?v=lab104';
import {FISH,SEEN,lookAt,still,myRiver} from './my-river-state.mjs?v=lab115';
import {go,arrive} from './goal-go.mjs?v=lab112';
/*
 One bar for the whole activity: three goals and the next thing to do. It reads what is already
 saved, on the simulator page and in the Mill Arcade. A goal opens the gallery of its activities.
 On a wide simulator page the bar joins the title, and the goals move to a panel of the learner's own.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const home=document.querySelector('#studio>.grid')||document.querySelector('.world')?.closest('.layout');
let busy=false,had=null,back=null;
if(home&&!demo)build();
function build(){
 const bar=el('section','goal-bar'),dlg=el('dialog','goal-dialog');bar.dataset.noi18n=dlg.dataset.noi18n='';document.body.append(dlg);
 const cover=home.matches('.grid')?home.parentElement.querySelector(':scope>.field-cover'):null,side=cover&&home.querySelector(':scope>aside'),wide=matchMedia('(min-width:1001px)'),mine=side?el('section','home-progress'):null;if(mine){mine.dataset.noi18n='';side.append(mine)}
 // On a phone the learner's river stands below the simulator, so the 3D picture stays on the first screen.
 const shore=mine?el('section','river-slot'):null;if(shore){shore.dataset.noi18n='';home.after(shore)}
 const roomy=()=>!!mine&&wide.matches;
 function stand(){document.documentElement.classList.toggle('home-tall',roomy());if(roomy())cover.querySelector(':scope>div').after(bar);else home.before(bar)}stand();
 async function start(id,b){
  if(busy)return;busy=true;dlg.close();bar.setAttribute('aria-busy','true');const say=bar.querySelector('.gb-next p');
  try{if(await go(id)===false&&say){say.textContent=pick('This one needs the 3D picture, and it did not open here. Pick another from a goal.|Aktiviti ini memerlukan gambar 3D dan ia tidak dapat dibuka di sini. Pilih yang lain daripada matlamat.');bar.removeAttribute('aria-busy');busy=false;return}}catch(e){console.info('Activity not opened.',e?.message)}
  bar.removeAttribute('aria-busy');busy=false
 }
 const pips=n=>{const s=el('span','gb-pips');s.setAttribute('aria-hidden','true');for(let i=0;i<NEED;i++){const p=el('i');if(i<n)p.className='on';s.append(p)}return s};
 function draw(){
  const list=shown(store),now=standing(list,goals),next=advise(list,goals),row=press('gb-goals','',e=>open(e.target.closest?.('.gb-goal')?.dataset.goal??next?.goal??goals[0].id));row.setAttribute('aria-haspopup','dialog');
  now.forEach((g,i)=>{const b=el('span','gb-goal');b.dataset.goal=g.id;b.classList.toggle('done',g.done);b.classList.toggle('next',next?.goal===g.id);
   const t=el('span','gb-name',SHORT[g.id]),w=el('span','gb-word',WORD[g.id]);b.append(t,w,pips(g.have),el('span','gb-n',g.done?'Reached|Dicapai':`${g.have} of ${NEED}|${g.have} daripada ${NEED}`));b.title=pick(g.goal);if(had&&g.have>had[i])b.classList.add('grew');row.append(b)});
  row.setAttribute('aria-label',pick('Your three goals|Tiga matlamat anda')+'. '+now.map(g=>`${pick(SHORT[g.id])}: ${pick(g.done?'Reached|Dicapai':`${g.have} of ${NEED}|${g.have} daripada ${NEED}`)}`).join('. '));
  had=now.map(g=>g.have);
  const step=el('div','gb-next'),p=el('p');
  if(next){const b=el('b');b.textContent=pick(next.name);p.append(pick(next.id===FINALE&&now.every(g=>g.done)?'Closing mission: |Misi penutup: ':'Next: |Seterusnya: '),b);const small=el('small');small.textContent=pick('Done when |Siap apabila ')+pick(UNTIL[next.id])+'.';step.append(p,small,press('primary gb-go',next.result?'Try again|Cuba lagi':now.some(g=>g.have)?'Continue|Teruskan':'Start|Mula',()=>start(next.id)))}
  else{p.append(pick('You reached all three goals. Look at your learning record.|Anda mencapai ketiga-tiga matlamat. Lihat rekod pembelajaran anda.'));step.append(p,press('primary gb-go','My record|Rekod saya',()=>window.pomeRecord?window.pomeRecord():location.href='./index.html?go=record'))}
  const held=[bar,mine,shore].find(b=>b?.contains(document.activeElement)),focus=held&&document.activeElement.className;
  if(roomy()){shore.replaceChildren();bar.replaceChildren(step);panel(list,row)}else{mine?.replaceChildren();bar.replaceChildren(row,step);shore?.replaceChildren(...river(list))}
  if(focus)(held.querySelector('.'+focus.split(' ').pop())??bar.querySelector('.gb-go'))?.focus({preventScroll:true})
 }
 // What the learner has done so far: the goals, the last results and two ways on.
 function panel(list,row){
  const done=list.filter(a=>passed(a.result)),h=el('h3','','Your progress|Kemajuan anda'),sum=standing(list,goals).reduce((a,g)=>a+g.have,0),whole=NEED*goals.length,n=el('span','',`${sum} of ${whole}|${sum} daripada ${whole}`),ways=el('div','hp-row');h.append(n);
  let body;const tried=list.filter(a=>a.result);
  if(tried.length){body=el('ul','hp-last');for(const a of [...tried].sort((x,y)=>passed(y.result)-passed(x.result)).slice(0,3)){const li=el('li');li.append(photo(a.id,64,36),el('b','',a.name),el('span','',`${a.result.last}/${a.result.of}`));body.append(li)}}
  else body=el('p','hp-none','Nothing yet. Press Start at the top for your first activity, or pick one from the gallery.|Belum ada lagi. Tekan Mula di atas untuk aktiviti pertama, atau pilih satu daripada galeri.');
  ways.append(press('hp-all','All activities|Semua aktiviti',()=>{open('all');back=true}));mine.replaceChildren(h,...river(list),row,body,ways)
 }
 // The learner's own river: a picture of how clean it is now, and the way into it. It comes with
 // the first activity that is passed: before that there is nothing of the learner's to show.
 let told=null;function river(list){
  const n=myRiver(list,goals).level,post=isBack(store,visit);if(!n&&!post)return [];const b=press('my-river'+(post?' has-letter':''),'',()=>post?window.pomeLetter?.(b):window.pomeMyRiver?.(b)),i=el('img'),s=el('span'),fish=lookAt(n).fish;i.src=`./process/my-river/${still(n)}.webp`;i.alt='';i.width=640;i.height=240;i.loading='lazy';i.decoding='async';
  const line=document.createTextNode('');(told=()=>{line.data=pick(post?'Your bottle is back. Open it|Botol anda sudah kembali. Buka':n>(parseInt(store.getItem(SEEN),10)||0)?'See what changed|Lihat perubahannya':`${fish} of ${FISH} fish|${fish} daripada ${FISH} ikan`)})();s.append(el('b','',post?'A letter for you|Ada surat untuk anda':'My river|Sungai saya'),line);b.append(i,s);return [b]
 }
 const photo=(id,w,h)=>{const i=el('img');i.src=PICS[id]??PICS.live;i.alt='';i.width=w;i.height=h;i.loading='lazy';i.decoding='async';return i};
 function open(id){
  const list=shown(store),all=standing(list,goals),every=id==='all',g=every?{goal:'All activities|Semua aktiviti',done:false,have:0}:all.find(x=>x.id===id),up=advise(list,goals)?.id,tabs=el('div','gd-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',pick('Your three goals|Tiga matlamat anda'));
  for(const x of all){const b=press('',WORD[x.id],()=>{open(x.id);dlg.querySelector('.gd-tabs [aria-pressed=true]').focus()});b.setAttribute('aria-pressed',String(x.id===id));tabs.append(b)}
  {const b=press('gd-all','All|Semua',()=>{open('all');dlg.querySelector('.gd-tabs [aria-pressed=true]').focus()});b.setAttribute('aria-pressed',String(every));tabs.append(b)}
  const head=el('header');head.append(el('h2','',g.goal),press('gd-close','Close|Tutup',()=>dlg.close()));
  const lead=el('p','gd-lead',every?`Nine core activities are enough: three for each goal. You have passed ${list.filter(a=>passed(a.result)).length} so far.|Sembilan aktiviti teras sudah cukup: tiga bagi setiap matlamat. Anda sudah lulus ${list.filter(a=>passed(a.result)).length}.`:g.done?'You reached this goal. You can still do more.|Anda telah mencapai matlamat ini. Anda masih boleh membuat yang lain.':`Pass these ${NEED} core activities, or swap one for another below. You have ${g.have}.|Lulus ${NEED} aktiviti teras ini, atau tukar satu dengan yang lain di bawah. Anda ada ${g.have}.`),parts=[];
  for(const one of every?all:[g]){if(every)parts.push(el('h3','gd-part',SHORT[one.id]));const ul=el('ul','gd-core'),extra=el('ul'),box=el('details','gd-extra');parts.push(ul,box);for(const a of ORDER[one.id].map(k=>one.mine.find(m=>m.id===k)).filter(Boolean)){
   const li=el('li',(passed(a.result)?'ok':a.result?'part':'')+(a.id===up?' up':'')),text=el('div');text.append(el('b','',a.name),el('small','',UNTIL[a.id].split('|').map((t,i)=>['Done when ','Siap apabila '][i]+t+'.').join('|')));
   const state=el('span','gd-state',passed(a.result)?'Done|Siap':a.result?`${a.result.last} of ${a.result.of} right|${a.result.last} daripada ${a.result.of} betul`:places[a.place]);
   li.append(photo(a.id,320,180),text,state,press('',a.result?'Again|Lagi':'Start|Mula',()=>start(a.id)));li.lastChild.setAttribute('aria-label',pick(a.result?'Again|Lagi':'Start|Mula')+': '+pick(a.name));(isCore(a.id)?ul:extra).append(li)}
   const n=extra.children.length;box.append(el('summary','',`${n} more activities|${n} aktiviti tambahan`),extra);box.open=!!extra.querySelector('.up')}
  dlg.setAttribute('aria-label',pick(g.goal));dlg.dataset.goal=id;dlg.replaceChildren(head,tabs,lead,...parts);if(!dlg.open){back=false;dlg.showModal()}dlg.scrollTop=0;dlg.querySelector('.gd-close').focus()
 }
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.addEventListener('keydown',e=>e.stopPropagation());dlg.addEventListener('close',()=>{if(!busy)(back&&document.querySelector('.hp-all')||document.querySelector('.gb-goals'))?.focus({preventScroll:true})});
 // Lab work and Field Shift save under their own names, so the bar also looks again when the learner comes back to it.
 let seen=JSON.stringify(shown(store).map(a=>a.result));const again=()=>{const s=JSON.stringify(shown(store).map(a=>a.result));if(s!==seen){seen=s;draw()}};
 for(const e of ['pome-proof','focus','pageshow'])addEventListener(e,again);new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))again()}).observe(bar);
 addEventListener(SEEN,()=>told?.());addEventListener('pome-letter',()=>draw());
 wide.addEventListener('change',()=>{stand();draw()});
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
