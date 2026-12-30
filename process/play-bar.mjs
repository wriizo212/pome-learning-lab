/*
 While a learner does a mission of the teacher's activity, this thin bar stays under the header:
 who is working, which mission it is, whether it is done, and the way back. trial-bar.mjs loads it.
*/
import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab123';
import {passed} from './goal-model.mjs?v=lab107';
import {label} from './class-card.mjs?v=lab123';
import {el,put,link,animal,mark} from './class-view.mjs?v=lab123';
import * as A from './activity.mjs?v=lab127';
const key=sessionStorage.getItem(A.ON),run=A.readRuns(localStorage).find(r=>A.keyOf(r)===key),header=document.querySelector('header');
if(run?.open&&header){
 const sheet=u=>{const l=el('link');l.rel='stylesheet';l.href=new URL(u,import.meta.url).href;document.head.append(l);return l};sheet('./trial-bar.css?v=lab62');const css=sheet('./class-bar.css?v=lab123');
 const bar=el('div','trial-bar class-bar');bar.dataset.noi18n='';bar.setAttribute('role','region');css.onload=css.onerror=()=>{header.after(bar);document.documentElement.classList.add('class-on')};const x=A.look(run.act.parts[run.open.i]);
 const draw=()=>{const g=A.back(run,store),ok=passed(g),t=(en,ms)=>[en,ms].map((w,j)=>w+x.ask.split('|')[j]).join('|');bar.setAttribute('aria-label',pick('My activity|Aktiviti saya'));bar.classList.toggle('done',ok);
  const say=el('p','',ok?t('Mission done: ','Misi siap: '):t('Mission: ','Misi: '));say.setAttribute('aria-live','polite');bar.replaceChildren();put(bar,put(el('b'),animal(run.face,38),el('span','',label(run.no))),ok&&mark('a'),say,link('','Back to the activity|Kembali ke aktiviti','aktiviti.html'))};
 draw();for(const e of ['pome-lang','pome-proof','pageshow'])addEventListener(e,draw)}
