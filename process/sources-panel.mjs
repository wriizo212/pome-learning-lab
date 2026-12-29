import {pick} from './words.mjs?v=lab101';
import {papers,kinds,figures,licences,licenceState,ai,aiNot,aiGroup} from './sources.mjs?v=lab120';
/* Two parts of the teacher's guide: where the numbers come from, and the licences with the use of AI. */
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),p=t=>esc(pick(t));
const table=(cls,head,rows)=>`<div class="guide-scroll"><table class="guide-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${p(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-h="${p(head[i])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const list=(rows,tag='ul',cls='')=>`<${tag}${cls?` class="${cls}"`:''}>${rows.map(r=>`<li>${p(r)}</li>`).join('')}</${tag}>`;
const link=k=>`<a href="${esc(papers[k].url)}" target="_blank" rel="noopener">${esc(papers[k].short)}</a>`;
const numbers=()=>`<p>${p('Every number on this site is one of three kinds. Only quote a number that comes from a source, and open that source first.|Setiap nombor dalam laman ini ialah satu daripada tiga jenis. Petik hanya nombor daripada sumber, dan buka sumber itu dahulu.')}</p>`
 +table('src-table',['Number|Nombor','Where it is used|Tempat digunakan','Kind|Jenis','Source and note|Sumber dan nota'],figures.map(f=>[p(f.say),p(f.where),`<b class="src-kind ${f.kind}">${p(kinds[f.kind])}</b>`,[f.by.map(link).join('; '),p(f.note)].filter(Boolean).join('. ').replace(/\.\. /g,'. ')]))
 +`<h3>${p('Full references|Rujukan penuh')}</h3><ul class="src-refs">${Object.values(papers).map(r=>`<li>${esc(r.full)} <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>${r.remark?' '+p(r.remark):''}</li>`).join('')}</ul>`;
const made=()=>`<p>${p('This is a draft for the group to check, correct and sign.|Ini draf untuk disemak, dibetulkan dan ditandatangani oleh kumpulan.')}</p><h3>${p('AI tools we used|Alat AI yang kami gunakan')}</h3>`
 +table('ai-table',['Tool|Alat','Used for|Digunakan untuk'],ai.map(([n,u])=>[esc(n),p(u)]))+list(aiNot)
 +`<h3>${p('The group still has to|Kumpulan masih perlu')}</h3>`+list(aiGroup,'ul','src-todo')
 +`<h3>${p('Licences|Lesen')}</h3>`+table('lic-table',['Part|Bahagian','Licence|Lesen','Status|Status'],licences.map(([n,l,s])=>[p(n),p(l),`<b class="src-kind ${s}">${p(licenceState[s])}</b>`]));
export function sourcePanels({print}){
 const nums=document.createElement('div'),use=document.createElement('div');for(const d of [nums,use]){d.className='panel section';d.dataset.noi18n=''}
 const paper=()=>`<header><h1>POME Lab · ${p('Sources, licences and use of AI|Sumber, lesen dan penggunaan AI')}</h1><p>SBV60104 · ${new Date().toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'ms-MY')}</p></header><h3>${p('Where the numbers come from|Dari mana nombor ini datang')}</h3>${numbers()}<h3>${p('Use of AI and licences|Penggunaan AI dan lesen')}</h3>${made()}<p class="src-sign">${p('Checked by: ______________________    Date: ______________|Disemak oleh: ______________________    Tarikh: ______________')}</p>`;
 function draw(){
  nums.innerHTML=`<h2>${p('Where the numbers come from|Dari mana nombor ini datang')}</h2>${numbers()}`;
  use.innerHTML=`<h2>${p('Use of AI and licences|Penggunaan AI dan lesen')}</h2>${made()}<button type="button" class="primary" data-print>${p('Print sources and AI use|Cetak sumber dan penggunaan AI')}</button>`;
  use.querySelector('[data-print]').onclick=()=>print(paper())}
 draw();addEventListener('pome-lang',draw);return [nums,use]}
