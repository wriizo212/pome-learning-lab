import {pick} from './words.mjs?v=lab101';
import {WAYS as SAY,BACK} from './mill-paths.mjs?v=lab91';
import {WAYS,START,outcome} from './compare-model.mjs?v=lab98';
/*
 Three rows, one for each pathway: mill, treatment, river, and what comes back to the mill.
 The two pipes are drawn to the same scale: their thickness is the waste (kg COD) that passes in a day.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const fmt=n=>Math.round(n).toLocaleString('en'),THICK=46;
const pic=(src,name,cls='')=>{const f=el('figure','fm-pic '+cls),i=el('img');i.src='./'+src;i.alt='';i.loading='lazy';i.decoding='async';f.append(i,el('figcaption','',name));return f};
export function flowMap(){
 const box=el('div','fm');box.setAttribute('role','list');
 function set(flow){
  const load=flow*START.cod/1000;
  box.setAttribute('aria-label',pick('Where the waste goes, and what comes back|Ke mana sisa pergi, dan apa yang kembali'));
  box.replaceChildren(...WAYS.map((w,i)=>{
   const o=outcome(w.id,flow),row=el('article','fm-row');row.dataset.way=w.key;row.setAttribute('role','listitem');
   const pipe=(kg,cls)=>{const p=el('div','fm-pipe '+cls),t=el('i');t.style.height=Math.max(2,THICK*kg/load)+'px';const s=el('span');s.append(el('b','',fmt(kg)),document.createTextNode(' kg COD'));p.append(s,t);return p};
   const main=el('div','fm-main');main.append(pic('story-mill.webp','Mill|Kilang'),pipe(load,'in'),pic(`compare-${w.key}.webp`,w.name,'mid'),pipe(o.left,'out'),pic('story-river.webp','River|Sungai'));
   const gas=el('p','fm-gas'+(i?'':' lost'),i?`${fmt(o.gas)} m³ of methane is caught each day.|${fmt(o.gas)} m³ metana ditangkap setiap hari.`:'The methane escapes into the air.|Metana terlepas ke udara.');
   const back=el('div','fm-back');if(!SAY[i].back.length)back.append(el('span','fm-none','Nothing comes back to the mill.|Tiada apa-apa yang kembali ke kilang.'));
   else{back.append(el('b','','Back to the mill|Kembali ke kilang'));for(const k of SAY[i].back){const c=el('span','fm-chip',BACK[k].name);c.style.setProperty('--c','#'+BACK[k].color.toString(16).padStart(6,'0'));c.append(el('small','',k==='water'?`${fmt(o.water)} m³ a day|${fmt(o.water)} m³ sehari`:BACK[k].for));back.append(c)}}
   row.append(main,gas,back);return row}))
 }
 return{box,set}
}
