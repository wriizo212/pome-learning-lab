import {pick} from './words.mjs?v=lab55';
import {store} from './learner.mjs?v=lab92';
import {shown} from './proof.mjs?v=lab90';
import {passed} from './goal-model.mjs?v=lab90';
import {printPage} from './print.mjs?v=lab76';
/*
 The main path as four places: plantation, mill, treatment, river. Each place opens one activity that
 already counts toward the three goals, and shows when it is done. Nothing here counts by itself.
*/
export const STOPS=[
 {id:'bunch',pic:'farm',name:'Plantation|Ladang',say:'Follow one bunch|Ikut satu tandan'},
 {id:'millshift',pic:'mill',name:'Mill|Kilang',say:'Work one shift|Buat satu syif'},
 {id:'tour',pic:'plant',name:'Treatment|Rawatan',say:'See the plant work|Lihat loji berfungsi'},
 {id:'river',pic:'river',name:'River|Sungai',say:'See what arrives|Lihat apa yang sampai'}
];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
// Last part of the simulator panel: the 3D model keeps the whole first screen.
const stage=document.querySelector('#studio .stage');
if(stage)build();
function build(){
 const box=el('section','story');box.dataset.noi18n='';stage.append(box);
 async function print(blank){const [{processSheet,PIC},{WAYS,BACK},{read,line}]=await Promise.all([import('./mill-print.mjs?v=lab91'),import('./mill-paths.mjs?v=lab91'),import('./mill-check.mjs?v=lab92')]);
  // The pictures have to be there before the page is printed.
  await Promise.all(Object.values(PIC).map(f=>{const i=new Image();i.src='./'+f;return i.decode().catch(()=>{})}));
  printPage(processSheet(WAYS,BACK,pick,{blank,score:blank?'':line(read(store))}))}
 function draw(){
  const held=box.contains(document.activeElement)&&document.activeElement.dataset.key,done=new Set(shown(store).filter(a=>passed(a.result)).map(a=>a.id)),head=el('div','st-head'),row=el('ol','st-row'),next=STOPS.find(s=>!done.has(s.id));
  box.setAttribute('aria-label',pick('From oil palm to river|Dari sawit ke sungai'));head.append(el('h2','','From oil palm to river|Dari sawit ke sungai'));const pr=el('div','st-print');for(const [t,b,k] of [['Print the process|Cetak proses',false,'print'],['Print with blanks|Cetak lembaran kerja',true,'blank']]){const x=el('button','',t);x.type='button';x.dataset.key=k;x.onclick=()=>print(b);pr.append(x)}head.append(pr);
  STOPS.forEach((s,i)=>{const li=el('li'),b=el('button',done.has(s.id)?'done':s===next?'next':'');b.type='button';b.dataset.key=s.id;const im=el('img');im.src=`./story-${s.pic}.webp`;im.alt='';im.width=520;im.height=260;im.decoding='async';const t=el('span','st-text');t.append(el('b','',s.name),el('small','',done.has(s.id)?'Done|Siap':s.say));b.append(im,t);b.setAttribute('aria-label',`${i+1}. ${pick(s.name)}: ${pick(s.say)}${done.has(s.id)?', '+pick('done|siap'):''}`);b.onclick=()=>window.pomeGoals?.start(s.id);li.append(b);row.append(li)});
  box.replaceChildren(head,row);if(held)box.querySelector(`[data-key="${held}"]`)?.focus({preventScroll:true})}
 draw();for(const e of ['pome-lang','pome-proof','focus','pageshow'])addEventListener(e,draw)
}
