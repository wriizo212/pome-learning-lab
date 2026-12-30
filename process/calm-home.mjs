import {pick} from './words.mjs?v=lab101';
import {store,demo} from './learner.mjs?v=lab123';
import {shown} from './proof.mjs?v=lab104';
import {inArcade} from './goal-go.mjs?v=lab112';
import {ORDER} from './goal-model.mjs?v=lab107';
/*
 A quiet simulator page for a learner who has just arrived: choose, change, save, and one next
 step. Other parts wait until they are useful. The 3D tools come with the first activity; the
 progress and the path from palm to river come with the first result. One button shows it all at
 once, and that choice is kept. Nothing is removed: the names of the parts that wait stand in
 data-calm on the page, and calm-home.css hides them. A link to one place, a demonstration and
 the teacher's own checks (?debug) always get the whole page.
*/
export const KEY='pome-home';
// In the Mill Arcade a new player sees one game for each goal, the first one of its list.
export const firstGames=['harm','systems','choose'].map(g=>ORDER[g].find(id=>inArcade(id)&&!id.startsWith('trail')));
export function waiting({results=[],all=false,begun=false,arcade=false}={}){
 if(all)return [];if(arcade){const played=results.some(inArcade);return [!played&&'games',!played&&!begun&&'gear',!results.length&&'progress'].filter(Boolean)}
 const other=results.some(id=>id!=='lab');
 return [!begun&&!other&&'tools',!other&&'story',!results.length&&'progress'].filter(Boolean)
}
// index.html#compare, #challenge and #learn open that page. The address is cleaned when all has loaded.
if(globalThis.window?.tab){const id=location.hash.slice(1);if(['compare','challenge','learn'].includes(id)){window.tab(id);addEventListener('load',()=>setTimeout(()=>{history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)},0),{once:true})}}
const root=globalThis.document?.documentElement,groups=globalThis.document?.querySelector('.game-groups'),stage=groups??globalThis.document?.querySelector('#studio .stage'),mark=groups?'games':'all';
const whole=()=>{const q=new URLSearchParams(location.search);return !!demo||q.has('debug')||q.has('go')};
if(stage&&!whole())build();
function build(){
 let all=false,begun=false;try{all=(store.getItem(KEY)??'').split(' ').includes(mark)}catch{}
 const box=document.createElement('div'),say=document.createElement('p'),b=document.createElement('button');box.className='calm-more';box.dataset.noi18n='';b.type='button';box.append(say,b);
 function draw(){
  const list=waiting({results:shown(store).filter(a=>a.result).map(a=>a.id),all,begun,arcade:!!groups});
  if(list.length)root.dataset.calm=list.join(' ');else delete root.dataset.calm;
  if(groups){say.textContent=pick('Start with one of these three. Seven more games are waiting.|Mula dengan satu daripada tiga ini. Tujuh permainan lagi menunggu.');b.textContent=pick('Show all 10 games|Tunjuk semua 10 permainan');box.hidden=!list.includes('games');return list}
  say.textContent=pick(list.includes('tools')?'There is more when you are ready: work in the plant, 3D activities, and the path from oil palm to river.|Ada lagi apabila anda sedia: bekerja di loji, aktiviti 3D, dan jalan dari sawit ke sungai.':'There is more when you are ready: the path from oil palm to river.|Ada lagi apabila anda sedia: jalan dari sawit ke sungai.');
  b.textContent=pick('Show all tools|Tunjuk semua alat');box.hidden=!list.includes('story');return list
 }
 b.onclick=()=>{all=true;try{store.setItem(KEY,[...new Set([...(store.getItem(KEY)??'').split(' ').filter(Boolean),mark])].join(' '))}catch{}draw();document.querySelector(groups?'.games button':'.story button')?.focus()};
 if(groups)groups.after(box);else stage.append(box);draw();
 // Every activity starts through one door, goal-go.mjs. Its own buttons must be there when it closes.
 addEventListener('pome-begin',()=>{begun=true;draw()});
 for(const e of ['pome-lang','pome-proof','focus','pageshow'])addEventListener(e,draw)
}
