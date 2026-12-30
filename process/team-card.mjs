import {pick} from './words.mjs?v=lab101';
import {el,put,button} from './class-view.mjs?v=lab123';
import {LETTERS} from './team-bank.mjs?v=lab124';
/* The answer card of a team on a phone or tablet: one big letter to hold up. It sends nothing. */
const main=document.getElementById('card');let shown=null,sure=true,awake=null;
const light=async on=>{try{if(on)awake=await navigator.wakeLock?.request('screen');else{await awake?.release();awake=null}}catch{}};
function draw(focus){
 document.title=pick('POME Lab · Answer card|POME Lab · Kad jawapan');main.replaceChildren();main.dataset.at=shown===null?'pick':'show';document.body.classList.toggle('up',shown!==null);
 const flip=put(el('div','kd-sure'),[[true,'Sure|Yakin'],[false,'Not sure|Kurang pasti']].map(([v,t])=>{const b=button('',t,()=>{sure=v;draw('.kd-sure [aria-pressed=true]')});b.setAttribute('aria-pressed',String(sure===v));return b}));
 if(shown===null)put(main,el('h1','','Your team’s answer card|Kad jawapan pasukan'),el('p','cl-lead','Choose together. Hold the card up only when your teacher says so.|Pilih bersama. Angkat kad apabila guru memberi isyarat.'),flip,put(el('div','kd-letters'),LETTERS.map((l,i)=>button('kd-'+l,l+'|'+l,()=>{shown=i;light(true);draw('.kd-big')}))));
 else{const b=button('kd-big kd-'+LETTERS[shown],null,()=>{shown=null;light(false);draw('.kd-letters button')});b.setAttribute('aria-label',pick(`Answer ${LETTERS[shown]}. Tap to change.|Jawapan ${LETTERS[shown]}. Tekan untuk menukar.`));b.dataset.sure=sure;put(b,el('span','kd-say',sure?'Sure|Yakin':'Not sure|Kurang pasti'),el('b','',LETTERS[shown]+'|'+LETTERS[shown]),el('small','','Tap to change|Tekan untuk menukar'));main.append(b)}
 if(focus)main.querySelector(focus)?.focus()}
addEventListener('pome-lang',()=>draw());draw();
