import {STATIONS,STREAMS} from './mill-model.mjs?v=lab88';
import {GOODS,BUNCH,POME_L} from './mill-trip.mjs?v=lab88';
/*
 The whole way on one printed page: eight stations, three streams, three pathways and what comes back.
 blank: the same page with the outputs left out and a word bank, for work in class.
*/
const GAP='<i class="mp-gap"></i>',LETTER={cond:'A',sludge:'B',wash:'C'};
export const PIC={ponds:'compare-ponds.webp',uasb:'compare-uasb.webp',integrated:'compare-full.webp'};
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
export function processSheet(ways,back,pick,{blank=false,score='',date=''}={}){
 const p=t=>esc(pick(t)),bank=[];const out=t=>{if(!blank)return p(t);bank.push(p(t));return GAP};
 const cells=STATIONS.map(s=>`<li><b>${s.n}</b><h3>${p(s.name)}</h3><ul>${s.out.map(([t,k])=>`<li${k?' class="pome"':''}>${out(t)}${k?` <em>${LETTER[k]}</em>`:''}</li>`).join('')}</ul></li>`).join('');
 const streams=Object.entries(STREAMS).map(([k,s])=>`<li><em>${LETTER[k]}</em> ${blank?GAP:p(s.name)} <small>${p(`from station ${s.from}|dari stesen ${s.from}`)}</small></li>`).join('');
 const paths=ways.map(w=>`<li><img src="./${PIC[w.id]}" alt=""><h3>${p(w.name)}</h3><p>${p(w.say)}</p><p><b>${p('Comes back:|Kembali:')}</b> ${w.back.length?w.back.map(k=>out(back[k].name)).join(', '):p('nothing|tiada')}</p></li>`).join('');
 const goods=GOODS.map(g=>`<li>${p(g.name)} <b>${p(g.much)}</b></li>`).join('');
 const words=[...new Set(bank)].sort((a,b)=>a.localeCompare(b));
 return `<section class="mp"><header><h1>${p('From oil palm to river: where POME comes from|Dari sawit ke sungai: dari mana datangnya POME')}</h1><p>${p('Name|Nama')} ${GAP} ${p('Class|Kelas')} ${GAP}${date?' '+esc(date):''}</p></header>
 <h2>${p('1. In the palm oil mill|1. Di dalam kilang sawit')}</h2><ol class="mp-mill">${cells}</ol>
 <div class="mp-tank"><h2>${p('2. Three streams make POME|2. Tiga aliran membentuk POME')}</h2><ul>${streams}</ul></div>
 <h2>${p('3. Three ways to treat it|3. Tiga cara merawatnya')}</h2><ol class="mp-ways">${paths}</ol>
 <div class="mp-goods"><b>${p(`One bunch of ${BUNCH} kg gives:|Satu tandan ${BUNCH} kg menghasilkan:`)}</b><ul>${goods}<li>POME <b>${p(`about ${POME_L} L|kira-kira ${POME_L} L`)}</b></li></ul></div>
 ${blank?`<p class="mp-bank"><b>${p('Words to use:|Perkataan untuk digunakan:')}</b> ${words.join(' · ')}</p>`:''}${score?`<p class="mp-score">${p(score)}</p>`:''}
 <footer>${p('Rounded for class. Sources: Mohammad et al. (2021); Poku, FAO (2002); Wan Razali et al. (2012).|Dibundarkan untuk kelas. Sumber: Mohammad et al. (2021); Poku, FAO (2002); Wan Razali et al. (2012).')}</footer></section>`}
