import {pick} from './words.mjs?v=lab101';
import {progressCard} from './progress.mjs?v=lab101';
import {near} from './near.mjs?v=lab125';
import {wakeGraphics} from './swift-start.mjs?v=lab94';
/*
 The way into the palm oil mill. The mill itself is loaded only when it is opened; until then this
 small file is all it costs. While it is open, the 3D pictures in the page rest (window.pomeAway).
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
let dlg=null,view=null,mill=null,loading=null,from=null;
const progress=progressCard();
const away=on=>{window.pomeAway=on;dispatchEvent(new CustomEvent('pome-away',{detail:on}))};
function shell(){
 dlg=el('dialog','mill-dialog');dlg.dataset.noi18n='';view=el('div','mill-world');
 view.innerHTML='<div class="reactor-frame"><canvas tabindex="0"></canvas></div><header class="mill-bar"><h2></h2><ol class="mill-stops"></ol></header><section class="mill-card" aria-live="polite"></section><div class="mill-tools" role="group"><small class="mill-fps"></small></div>';
 const shut=press('mill-close','',()=>dlg.close());view.querySelector('.mill-bar').append(shut);view.querySelector('.reactor-frame').append(progress.card);
 const words=()=>{dlg.setAttribute('aria-label',pick('Inside the palm oil mill|Di dalam kilang sawit'));view.querySelector('h2').textContent=pick('Palm oil mill|Kilang sawit');view.querySelector('canvas').setAttribute('aria-label',pick('The palm oil mill in 3D. Drag to turn, scroll to zoom, or use the numbered stations.|Kilang sawit dalam 3D. Seret untuk memusing, skrol untuk zum, atau guna stesen bernombor.'));view.querySelector('.mill-stops').setAttribute('aria-label',pick('Eight stations|Lapan stesen'));view.querySelector('.mill-tools').setAttribute('aria-label',pick('View|Paparan'));shut.textContent=pick('Leave the mill|Keluar dari kilang')};
 words();addEventListener('pome-lang',words);
 dlg.append(view);document.body.append(dlg);
 dlg.addEventListener('cancel',e=>{if(mill?.back())e.preventDefault()});dlg.addEventListener('keydown',e=>e.stopPropagation());
 dlg.addEventListener('close',()=>{mill?.hide();document.documentElement.classList.remove('in-mill');away(false);if(location.hash==='#mill')history.replaceState(null,'',location.pathname+location.search);from?.focus?.({preventScroll:true})})
}
function failed(why){
 progress.stop();loading=null;const box=el('div','mill-stop'),p=el('p','',why==='lost'?'The 3D view stopped because the device took back its graphics memory.|Paparan 3D berhenti kerana peranti mengambil semula memori grafik.':'The mill could not be loaded. Check the internet connection.|Kilang tidak dapat dimuatkan. Semak sambungan internet.');box.setAttribute('role','alert');
 box.append(p,press('primary','Open the mill again|Buka kilang semula',()=>{dlg.close();dlg.remove();dlg=mill=null;open(from)}));view.classList.add('stopped');view.append(box)
}
// station: 1 to 8, or nothing for the whole mill.
export async function open(button,station){
 from=button||null;near('mill');if(!dlg)shell();if(!dlg.open)dlg.showModal();document.documentElement.classList.add('in-mill');away(true);
 if(!mill){
  view.setAttribute('aria-busy','true');if(progress.card.hidden)progress.start('mill');
  try{loading??=import('./mill3d.mjs?v=lab123').then(m=>m.buildMill(view,{close:failed,travel}));mill=await loading}catch(e){console.info('Mill not loaded.',e?.message);failed('load');return null}
  progress.stop();view.removeAttribute('aria-busy')
 }
 if(dlg.open)mill.show(station?station-1:undefined);return mill
}
window.pomeMill=open;
// From the POME tank to one of the three pathways: the mill fades, the page shows that pathway, and its camera starts at the mill.
async function travel(way,cod){
 const veil=el('div','mill-veil');view.append(veil);void veil.offsetWidth;veil.classList.add('on');await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion:reduce)').matches?0:420));
 from=null;window.tab?.('studio');document.querySelector(`[data-option="${way}"]`)?.click();dlg.close();veil.remove();
 if(cod){const i=document.getElementById('cod');if(i){i.value=cod;for(const e of ['input','change'])i.dispatchEvent(new Event(e,{bubbles:true}))}}
 const stage=document.querySelector('.stage');stage?.scrollIntoView({block:'center'});
 try{await window.pomeLoad3D?.(way?'reactor':'ponds')}catch{return}
 const sel=way?'.reactor-view:not(.ponds-view):not([hidden])':'.ponds-view:not([hidden])';for(let i=0;i<300;i++){const v=document.querySelector(sel);if(v&&!v.hasAttribute('aria-busy')){v.querySelector('.reactor-frame').scrollIntoView({block:'center'});v.querySelector('canvas').focus({preventScroll:true});break}await new Promise(r=>setTimeout(r,60))}
 dispatchEvent(new CustomEvent('pome-from-mill',{detail:{way,cod}}))
}
/* ---------- the entry beside the three pathways ---------- */
const options=document.querySelector('#studio .options');
if(options){
 const box=el('div','mill-entry');box.dataset.noi18n='';const draw=()=>{const held=box.contains(document.activeElement),b=press('primary','Enter the mill|Masuk kilang',()=>open(b));b.addEventListener('pointerenter',()=>{wakeGraphics();near('mill')},{once:true});box.replaceChildren(el('b','','Where does POME come from?|Dari mana datangnya POME?'),el('span','','See how fresh fruit bunches become palm oil, and where the dirty water starts.|Lihat bagaimana tandan buah segar menjadi minyak sawit, dan di mana air kotor bermula.'),b);if(held)b.focus()};
 draw();addEventListener('pome-lang',draw);options.after(box);
 const byLink=()=>{if(location.hash==='#mill')open(box.querySelector('button'))};byLink();addEventListener('hashchange',byLink)
}
