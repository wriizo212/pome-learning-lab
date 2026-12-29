import {pick} from './words.mjs?v=lab101';
import {store,demo} from './learner.mjs?v=lab112';
import {shown} from './proof.mjs?v=lab104';
/*
 A quiet simulator page for a learner who has just arrived: choose, change, save, and one next
 step. Other parts wait until they are useful. The 3D tools come with the first activity; the
 progress and the path from palm to river come with the first result. One button shows it all at
 once, and that choice is kept. Nothing is removed: the names of the parts that wait stand in
 data-calm on the page, and calm-home.css hides them. A link to one place, a demonstration and
 the teacher's own checks (?debug) always get the whole page.
*/
export const KEY='pome-home';
export function waiting({results=[],all=false,begun=false}={}){
 if(all)return [];const other=results.some(id=>id!=='lab');
 return [!begun&&!other&&'tools',!other&&'story',!results.length&&'progress'].filter(Boolean)
}
const root=globalThis.document?.documentElement,stage=globalThis.document?.querySelector('#studio .stage');
const whole=()=>{const q=new URLSearchParams(location.search);return !!demo||q.has('debug')||q.has('go')};
if(stage&&!whole())build();
function build(){
 let all=false,begun=false;try{all=store.getItem(KEY)==='all'}catch{}
 const box=document.createElement('div'),say=document.createElement('p'),b=document.createElement('button');box.className='calm-more';box.dataset.noi18n='';b.type='button';box.append(say,b);
 function draw(){
  const list=waiting({results:shown(store).filter(a=>a.result).map(a=>a.id),all,begun});
  if(list.length)root.dataset.calm=list.join(' ');else delete root.dataset.calm;
  say.textContent=pick(list.includes('tools')?'There is more when you are ready: work in the plant, 3D activities, and the path from oil palm to river.|Ada lagi apabila anda sedia: bekerja di loji, aktiviti 3D, dan jalan dari sawit ke sungai.':'There is more when you are ready: the path from oil palm to river.|Ada lagi apabila anda sedia: jalan dari sawit ke sungai.');
  b.textContent=pick('Show all tools|Tunjuk semua alat');box.hidden=!list.includes('story');return list
 }
 b.onclick=()=>{all=true;try{store.setItem(KEY,'all')}catch{}draw();document.querySelector('.story button')?.focus()};
 stage.append(box);draw();
 // Every activity starts through one door, goal-go.mjs. Its own buttons must be there when it closes.
 addEventListener('pome-begin',()=>{begun=true;draw()});
 for(const e of ['pome-lang','pome-proof','focus','pageshow'])addEventListener(e,draw)
}
