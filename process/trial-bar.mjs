/*
 During a trial with learners this thin bar stays under the header of the lab and the arcade:
 who is taking part, the tasks to try and the way back. Without a trial it adds nothing.
*/
import {pick} from './words.mjs?v=lab101';
import {learner,store,demo} from './learner.mjs?v=lab123';
import {read,tasks} from './trial-state.mjs?v=lab116';
const S=!demo&&learner.trial?read(store):null,header=document.querySelector('header');
// A learner who came from the class page gets the class bar instead.
let fromClass=false;try{fromClass=!S&&!demo&&sessionStorage.getItem('pome-class-on')==='1'&&!!store.getItem('pome-class')}catch{}
// The same for a mission of the teacher's own activity.
let playing=false;try{playing=!S&&!demo&&!!sessionStorage.getItem('pome-play-on')}catch{}
if(playing)import('./play-bar.mjs?v=lab127');else if(fromClass)import('./class-bar.mjs?v=lab123');
if(S&&header){
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./trial-bar.css?v=lab62',import.meta.url).href;document.head.append(css);
 const bar=document.createElement('div');bar.className='trial-bar';bar.dataset.noi18n='';bar.setAttribute('role','region');header.after(bar);
 // The timed class lesson shows the quiz answers, so it waits until the trial is over.
 document.documentElement.classList.add('trial-on');let open=false;
 const draw=()=>{
  bar.replaceChildren();bar.setAttribute('aria-label',pick('Trial|Percubaan'));
  const who=document.createElement('b'),list=document.createElement('details'),name=document.createElement('summary'),ol=document.createElement('ol'),back=document.createElement('a');
  who.textContent=pick(`Participant ${S.code}|Peserta ${S.code}`);list.className='trial-list';name.textContent=pick('My tasks|Tugasan saya');list.open=open;list.ontoggle=()=>{open=list.open};
  for(const t of tasks){const li=document.createElement('li');li.textContent=pick(t);ol.append(li)}list.append(name,ol);
  back.href='trial.html';back.textContent=pick('Finish →|Tamat →');bar.append(who,list,back)};
 draw();addEventListener('pome-lang',draw)
}
