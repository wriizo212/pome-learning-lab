import {pick} from './words.mjs?v=lab101';
import {progressCard} from './progress.mjs?v=lab101';
import {near} from './near.mjs?v=lab125';
/*
 The way to "The river over 14 days", to the case and to "My river". The 3D river is loaded only when it is opened. While it is
 open the 3D pictures in the page rest (window.pomeAway), as they do for the mill.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
let kind=null,words=null,dlg=null,view=null,time=null,loading=null,from=null;
const progress=progressCard();
const away=on=>{window.pomeAway=on;dispatchEvent(new CustomEvent('pome-away',{detail:on}))};
const sheet=()=>document.querySelector('link[data-river]')||(()=>{const l=document.createElement('link');l.rel='stylesheet';l.dataset.river='';l.href=new URL('./river-time.css?v=lab104',import.meta.url).href;document.head.append(l);const c=l.cloneNode();c.href=new URL('./case-four.css?v=lab104',import.meta.url).href;delete c.dataset.river;document.head.append(c);const m=l.cloneNode();m.href=new URL('./letter.css?v=lab118',import.meta.url).href;delete m.dataset.river;document.head.append(m);return l})();
function shell(){
 sheet();dlg=el('dialog','mill-dialog river-dialog');dlg.dataset.noi18n='';view=el('div','mill-world river-world');
 view.innerHTML='<div class="reactor-frame"><canvas tabindex="0"></canvas></div><header class="mill-bar"><h2></h2></header><section class="mill-card"></section><div class="rt-time" role="group"></div>';
 const shut=press('mill-close','',()=>dlg.close());view.querySelector('.mill-bar').append(shut);view.querySelector('.reactor-frame').append(progress.card);
 words=()=>{const name=pick(kind==='letter'?'Letter in a bottle|Surat dalam botol':kind==='mine'?'My river|Sungai saya':kind==='case'?'One case, four parts|Satu kes, empat babak':'The river over 14 days|Sungai selama 14 hari');dlg.setAttribute('aria-label',name);view.querySelector('h2').textContent=name;view.querySelector('canvas').setAttribute('aria-label',pick('A river cut open, in 3D, with fish under the water. Drag to turn, scroll to zoom.|Keratan sungai dalam 3D, dengan ikan di bawah air. Seret untuk memusing, skrol untuk zum.'));shut.textContent=pick('Close|Tutup')};
 addEventListener('pome-lang',words);dlg.append(view);document.body.append(dlg);dlg.addEventListener('keydown',e=>e.stopPropagation());
 dlg.addEventListener('close',()=>{time?.hide();document.documentElement.classList.remove('in-mill');away(false);if(/^#(river|kes|sungai-saya|surat)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);from?.focus?.({preventScroll:true})})
}
function failed(why){
 progress.stop();loading=null;const box=el('div','mill-stop'),p=el('p','',why==='lost'?'The 3D view stopped because the device took back its graphics memory.|Paparan 3D berhenti kerana peranti mengambil semula memori grafik.':'The river could not be loaded. Check the internet connection.|Sungai tidak dapat dimuatkan. Semak sambungan internet.');box.setAttribute('role','alert');
 box.append(p,press('primary','Open the river again|Buka sungai semula',()=>{dlg.close();dlg.remove();dlg=time=null;open(from,{lesson:kind})}));view.classList.add('stopped');view.append(box)
}
export async function open(button,{lesson=null}={}){
 from=button||null;kind=lesson;near('river');if(!dlg)shell();words();if(!dlg.open)dlg.showModal();document.documentElement.classList.add('in-mill');away(true);
 if(!time){
  view.setAttribute('aria-busy','true');if(progress.card.hidden)progress.start('river');
  try{loading??=import('./river-time.mjs?v=lab123').then(m=>m.buildRiver(view,{close:failed}));time=await loading}catch(e){console.info('River not loaded.',e?.message);failed('load');return null}
  progress.stop();view.removeAttribute('aria-busy')
 }
 if(kind==='case'){try{const m=await import('./case-four.mjs?v=lab123');time.guest(m.caseLesson)}catch(e){console.info('Case not loaded.',e?.message);failed('load');return null}}
 else if(kind==='mine'){view.setAttribute('aria-busy','true');try{const m=await import('./my-river.mjs?v=lab123');time.guest(null);time.guest(m.myRiverLesson);await time.ready()}catch(e){console.info('My river not loaded.',e?.message);failed('load');return null}view.removeAttribute('aria-busy')}
 else if(kind==='letter'){view.setAttribute('aria-busy','true');try{const m=await import('./letter.mjs?v=lab123');time.guest(null);time.guest(m.letterLesson);await time.ready()}catch(e){console.info('Letter not loaded.',e?.message);failed('load');return null}view.removeAttribute('aria-busy')}
 else time.guest(null);
 if(dlg.open)time.show();return time
}
window.pomeRiver=open;
window.pomeCase=button=>open(button,{lesson:'case'});
window.pomeMyRiver=button=>open(button,{lesson:'mine'});
window.pomeLetter=button=>open(button,{lesson:'letter'});
{const byLink=()=>{if(location.hash==='#river')open(null);if(location.hash==='#kes')window.pomeCase(null);if(location.hash==='#sungai-saya')window.pomeMyRiver(null);if(location.hash==='#surat')window.pomeLetter(null)};byLink();addEventListener('hashchange',byLink)}
