import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab118';
import {printPage} from './print.mjs?v=lab118';
import {still} from './my-river-state.mjs?v=lab115';
import {PARTS} from './letter-state.mjs?v=lab118';
/* The letter on paper: a postcard with the learner's own river on the front, and in the record. */
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),t=v=>esc(pick(v));
export const letterHTML=l=>`${PARTS.map(([k,label])=>`<p><b>${t(label)}</b> ${esc(l[k].trim())}</p>`).join('')}${l.evidence.length?`<p><b>${t('My evidence|Bukti saya')}:</b> ${l.evidence.map(e=>t(e.text)).join('; ')}</p>`:''}`;
export function letterPage(l,{picture='',level=0}={}){
 const name=(store.getItem('pome-learner')||'').trim(),line='____________________';
 printPage(`<section class="lt-card"><img src="${/^data:image\//.test(picture)?picture:new URL('./my-river/'+still(level)+'.webp',import.meta.url).href}" alt=""><div class="lt-back"><div class="lt-words">${letterHTML(l)}</div><div class="lt-to"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M4 4h112v82H4z" fill="#e6f1ea" stroke="#1c5a4a" stroke-width="3" stroke-dasharray="6 4"/><path d="M22 47c12-18 36-19 52-3l20-12c-4 9-4 17 0 26L74 48c-16 16-40 15-52-1z" fill="#1c5a4a"/><circle cx="35" cy="43" r="3" fill="#e6f1ea"/></svg><p><b>${t('To|Kepada')}:</b> ${t('My teacher|Guru saya')}</p><p><b>${t('From|Daripada')}:</b> ${name?esc(name):line}</p><p><b>${t('Date|Tarikh')}:</b> ${esc(new Date(l.at).toLocaleDateString(pick('en-GB|ms-MY')))}</p></div></div></section><section class="lt-reply"><h3>${t('Reply from my teacher|Balasan guru saya')}</h3><i></i><i></i><i></i></section><p class="lt-foot">${t('The picture shows progress in the POME Lab activities. It is not a real river.|Gambar ini menunjukkan kemajuan dalam aktiviti POME Lab. Ia bukan sungai sebenar.')}</p>`)
}
