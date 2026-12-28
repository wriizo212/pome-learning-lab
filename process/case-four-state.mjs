import {river,WAYS,DAYS,START,FISH} from './river-days.mjs?v=lab104';
import {PLACES as SPOTS,SUPPORTS,FITS} from './river-case-state.mjs?v=lab98';
import {outcome} from './compare-model.mjs?v=lab98';
/*
 One case in four parts: the problem, the search, the choice and the effect. The treatment that the
 learner chooses decides the river at the end. No treatment is "the right answer": the score counts
 the prediction, the cause, reasons that are true for the own choice, and the expected effect.
 No drawing here. Text is 'English|Bahasa Melayu'.
*/
export const KEY='pome-case',TOTAL=4;
export const ACTS=[['Problem|Masalah'],['Search|Siasat'],['Choose|Pilih'],['Effect|Kesan']].map(([name],i)=>({n:i+1,name}));
export const CHOICES=['ponds','uasb','integrated'];
const at=id=>CHOICES.indexOf(id);
// The same three places as in the picture, on the third day: above the outlet, the outlet, below it.
export const PLACES=[
 {id:'up',spot:1,name:'Upstream, before the mill|Hulu, sebelum kilang',cod:()=>river('none',0).cod},
 {id:'out',spot:0,name:'The mill’s outlet|Alur keluar kilang',cod:()=>WAYS[0].outlet},
 {id:'down',spot:2,name:'Downstream, after the mill|Hilir, selepas kilang',cod:()=>river('none',START).cod}];
export const CAUSE={q:'Where does the waste join the river?|Di manakah sisa masuk ke sungai?',a:[
 ['At the mill’s outlet|Di alur keluar kilang','The river is clean before the outlet and dirty after it. So the waste joins at the outlet.|Sungai bersih sebelum alur keluar dan kotor selepasnya. Jadi sisa masuk di alur keluar.'],
 ['Upstream, before the mill|Di hulu, sebelum kilang','Look at the first sample. The water before the mill is still clean.|Lihat sampel pertama. Air sebelum kilang masih bersih.'],
 ['We cannot know from three samples|Tidak dapat diketahui daripada tiga sampel','Compare the samples. Which number changes, and what stands between the two places?|Bandingkan sampel itu. Nombor manakah berubah, dan apakah yang ada di antara dua tempat itu?']]};
export const BRIEF='The mill manager wants to stop this. The three treatments below all help, but not in the same way.|Pengurus kilang mahu menghentikan masalah ini. Tiga rawatan di bawah semuanya membantu, tetapi caranya tidak sama.';
export const FACTS={ponds:'Lowest cost, few parts. Open to rain and air.|Kos paling rendah, sedikit bahagian. Terbuka kepada hujan dan udara.',uasb:'Medium cost. Catches methane for energy. The bacteria need care.|Kos sederhana. Menangkap metana untuk tenaga. Bakterianya perlu dijaga.',integrated:'Highest cost, many parts. Energy, water and fertiliser.|Kos paling tinggi, banyak bahagian. Tenaga, air dan baja.'};
export const REASONS=[
 {id:'cheap',true:['ponds'],name:'It costs the least|Kosnya paling rendah',no:'Ponds cost the least.|Kolam ialah yang paling murah.'},
 {id:'simple',true:['ponds'],name:'It has few parts to look after|Ia ada sedikit bahagian untuk dijaga',no:'This system has tanks, gas pipes and bacteria that need care.|Sistem ini ada tangki, paip gas dan bakteria yang perlu dijaga.'},
 {id:'gas',true:['uasb','integrated'],name:'It catches methane for energy|Ia menangkap metana untuk tenaga',no:'Open ponds let methane go into the air.|Kolam terbuka melepaskan metana ke udara.'},
 {id:'less',true:['uasb','integrated'],name:'Its water carries less waste than water from ponds|Airnya membawa kurang sisa berbanding air dari kolam',no:'You chose the ponds themselves.|Anda memilih kolam itu sendiri.'},
 {id:'water',true:['integrated'],name:'Half of the water is used again|Separuh daripada air diguna semula',no:'Only integrated recovery uses water again.|Hanya pemulihan bersepadu mengguna semula air.'}];
export const STILL={ponds:'Methane still goes into the air, and the mill gets no energy.|Metana masih terlepas ke udara, dan kilang tidak mendapat tenaga.',uasb:'The bacteria must be looked after every day, and the water still needs a last cleaning step.|Bakteria mesti dijaga setiap hari, dan air masih memerlukan langkah pembersihan terakhir.',integrated:'It costs the most, and every part must be looked after each day.|Kosnya paling tinggi, dan setiap bahagian mesti dijaga setiap hari.'};
export const CONDITIONS=SUPPORTS;
const NEED={ponds:'Open ponds overflow in heavy rain, so they need room for the extra water.|Kolam terbuka melimpah apabila hujan lebat, jadi ia memerlukan ruang untuk air yang berlebihan.',uasb:'The bacteria need care every day, so the workers must know how.|Bakteria perlu dijaga setiap hari, jadi pekerja mesti tahu caranya.',integrated:'It has many parts, so finish and test one before the next.|Ia ada banyak bahagian, jadi siapkan dan uji satu dahulu.'};
export const fits=(way,condition)=>FITS[at(way)]===condition;
export const why=(way,condition)=>fits(way,condition)?['A good match. |Padanan yang baik. ',NEED[way]]:['It helps, but this system needs something else first. |Ia membantu, tetapi sistem ini memerlukan perkara lain dahulu. ',NEED[way]];
export const EXPECT={q:'Day 3 to day 14: how many of the 12 fish come back?|Hari 3 hingga hari 14: berapa daripada 12 ikan akan kembali?',a:[
 {id:'most',name:'Most of them|Kebanyakannya'},{id:'some',name:'Fewer than half|Kurang daripada separuh'},{id:'none',name:'None|Tiada'}]};
export const returned=way=>{const n=river(way,DAYS).fish;return n>=FISH/2?'most':n>0?'some':'none'};
export const result=way=>{const r=river(way,DAYS),o=outcome(at(way),300);return{way,fish:r.fish,oxygen:r.oxygen,cod:r.cod,level:r.level,outlet:WAYS.find(w=>w.id===way).outlet,gas:Math.round(o.gas/10)*10,water:Math.round(o.water)}};
export const VERDICT={good:'The river breathes again|Sungai bernafas semula',low:'Better, but the river is not well yet|Lebih baik, tetapi sungai belum pulih',bad:'The river has not recovered|Sungai tidak pulih'};
export const fresh=()=>({act:0,page:'predict',said:null,taken:[],cause:[],way:null,reasons:[],told:false,condition:null,expect:null,right:0,scored:{},seen:[],line:''});
/* Every question counts once: its first answer. */
export function caseFour(s=fresh()){
 const mark=(id,ok)=>{if(!(id in s.scored)){s.scored[id]=ok;if(ok)s.right++}return ok};
 return {s,
  predict(k){if(s.said!==null)return null;s.said=k;return mark('predict',k===0)},
  search(){if(s.said===null)return false;s.act=1;s.page='sample';return true},
  sample(id){if(s.act!==1||s.taken.includes(id)||!PLACES.some(p=>p.id===id))return false;s.taken.push(id);if(s.taken.length===PLACES.length)s.page='cause';return true},
  cause(k){if(s.page!=='cause'||s.cause.includes(0)||s.cause.includes(k))return null;s.cause.push(k);return mark('cause',k===0)},
  decide(){if(!s.cause.includes(0))return false;s.act=2;s.page='way';return true},
  choose(way){if(!CHOICES.includes(way))return false;Object.assign(s,{act:2,way,page:'reasons',reasons:[],told:false,condition:null,expect:null});return true},
  reason(id){if(s.page!=='reasons'||s.told)return false;s.reasons=s.reasons.includes(id)?s.reasons.filter(x=>x!==id):s.reasons.length<2?[...s.reasons,id]:s.reasons;return true},
  check(){if(s.reasons.length!==2)return null;s.told=true;return mark('reasons',s.reasons.every(id=>REASONS.find(r=>r.id===id).true.includes(s.way)))},
  again(){s.told=false;s.reasons=s.reasons.filter(id=>REASONS.find(r=>r.id===id).true.includes(s.way));return true},
  get wrong(){return s.reasons.map(id=>REASONS.find(r=>r.id===id)).filter(r=>!r.true.includes(s.way))},
  toCondition(){if(!s.told||this.wrong.length)return false;s.page='condition';return true},
  condition(id){if(s.page!=='condition'||!CONDITIONS.some(c=>c.id===id))return false;s.condition=id;return true},
  toEffect(){if(!s.condition)return false;s.act=3;s.page='expect';return true},
  expect(id){if(s.page!=='expect'||s.expect)return null;s.expect=id;s.page='watch';return mark('expect',id===returned(s.way))},
  arrived(){if(s.page!=='watch')return false;s.page='end';if(!s.seen.includes(s.way))s.seen.push(s.way);return true},
  other(){s.act=2;s.page='way';return true}}
}
// A saved case is only used when it makes sense.
export function readCase(store){try{const v=JSON.parse(store.getItem(KEY));if(v?.v!==1||!CHOICES.includes(v.way)||!CONDITIONS.some(c=>c.id===v.condition))return null;return {way:v.way,condition:v.condition,reasons:(v.reasons||[]).filter(id=>REASONS.some(r=>r.id===id)),right:Math.max(0,Math.min(TOTAL,v.right|0)),line:String(v.line||'').slice(0,400),seen:(v.seen||[]).filter(w=>CHOICES.includes(w))}}catch{return null}}
export const writeCase=(store,s)=>{try{store.setItem(KEY,JSON.stringify({v:1,way:s.way,condition:s.condition,reasons:s.reasons,right:s.right,line:s.line.slice(0,400),seen:s.seen}));return true}catch{return false}};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),n=v=>v.toLocaleString('en');
// Oxygen from day 0 to day 14: no treatment, the choice, and other choices that were tried.
export function graph(s,pick){
 const W=560,H=190,L=30,R=12,T=12,B=26,x=d=>L+(W-L-R)*d/DAYS,y=o=>T+(H-T-B)*(1-o/8),line=id=>{let d='';for(let t=0;t<=DAYS+1e-6;t+=.25)d+=(d?'L':'M')+x(t).toFixed(1)+' '+y(river(id,t).air).toFixed(1);return d};
 const ids=['none',...s.seen.filter(w=>w!==s.way),s.way],w=id=>WAYS.find(v=>v.id===id);
 return `<svg class="cf-graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(pick('Oxygen in the river on each day|Oksigen dalam sungai pada setiap hari'))}"><rect x="${L}" y="${y(3)}" width="${W-L-R}" height="${y(0)-y(3)}" fill="#f0705a" opacity=".12"/>${[0,3,5,8].map(o=>`<line x1="${L}" x2="${W-R}" y1="${y(o)}" y2="${y(o)}" stroke="#c9d6cf"/><text x="${L-7}" y="${y(o)+4}" text-anchor="end">${o}</text>`).join('')}${[0,3,7,14].map(d=>`<text x="${x(d)}" y="${H-7}" text-anchor="${d===14?'end':'middle'}">${d}</text>`).join('')}<line x1="${x(START)}" x2="${x(START)}" y1="${T}" y2="${y(0)}" stroke="#5f8a2f" stroke-dasharray="3 4"/>${ids.map(id=>`<path d="${line(id)}" fill="none" stroke="${id==='none'?'#7d8d85':w(id).color}" stroke-width="${id===s.way?3.4:2}"${id==='none'?' stroke-dasharray="6 5"':''}/>`).join('')}</svg><ul class="cf-key">${ids.map(id=>`<li style="--way:${id==='none'?'#7d8d85':w(id).color}">${esc(pick(w(id).name))}</li>`).join('')}</ul>`
}
// One page: the four parts in order, in the learner's own choices. Class data, and it says so.
export function reportPage(s,pick,{name='',date=''}={}){
 const p=t=>esc(pick(t)),r=result(s.way),none=river('none',DAYS),reasons=REASONS.filter(x=>s.reasons.includes(x.id)&&x.true.includes(s.way)),[a,b]=why(s.way,s.condition);
 const rows=[['Fish|Ikan',none.fish+' / '+FISH,r.fish+' / '+FISH],['Oxygen|Oksigen',none.oxygen.toFixed(1)+' mg/L',r.oxygen.toFixed(1)+' mg/L'],['COD in the river|COD dalam sungai',n(none.cod)+' mg/L',n(r.cod)+' mg/L']];
 return `<section class="cf-page"><header><h1>${p('Case report: the river beside the mill|Laporan kes: sungai di sebelah kilang')}</h1><p>${p('Name|Nama')}: ${name?esc(name):'____________________'}${date?' &nbsp; '+esc(date):''}</p></header>
 <div class="cf-two"><section><h2>1. ${p(ACTS[0].name)}</h2><p>${p('Untreated POME entered the river for three days. Oxygen fell from 7.5 to|POME mentah masuk ke sungai selama tiga hari. Oksigen turun daripada 7.5 kepada')} ${river('none',START).oxygen.toFixed(1)} mg/L, ${p('and the 12 fish left.|dan 12 ikan pergi.')}</p></section>
 <section><h2>2. ${p(ACTS[1].name)}</h2><table><tbody>${PLACES.map(x=>`<tr><th>${p(x.name)}</th><td>COD ${n(x.cod())} mg/L</td></tr>`).join('')}</tbody></table><p>${p(CAUSE.a[0][1])}</p></section></div>
 <section><h2>3. ${p(ACTS[2].name)}: ${p(WAYS.find(w=>w.id===s.way).name)}</h2><ul>${reasons.map(x=>`<li>${p(x.name)}</li>`).join('')}</ul><p><b>${p('Condition:|Syarat:')}</b> ${p(CONDITIONS.find(c=>c.id===s.condition).name)}. ${p(a)}${p(b)}</p><p><b>${p('Still a problem:|Masih menjadi masalah:')}</b> ${p(STILL[s.way])}</p></section>
 <section><h2>4. ${p(ACTS[3].name)}: ${p(VERDICT[r.level])}</h2><div class="cf-two"><table><thead><tr><th>${p('Day 14|Hari 14')}</th><th>${p('No treatment|Tiada rawatan')}</th><th>${p('Your choice|Pilihan anda')}</th></tr></thead><tbody>${rows.map(([t,u,v])=>`<tr><th>${p(t)}</th><td>${u}</td><td><b>${v}</b></td></tr>`).join('')}<tr><th>${p('Methane caught|Metana ditangkap')}</th><td>0</td><td><b>${n(r.gas)} ${p('m³/day|m³/hari')}</b></td></tr><tr><th>${p('Water used again|Air diguna semula')}</th><td>0</td><td><b>${n(r.water)} ${p('m³/day|m³/hari')}</b></td></tr></tbody></table><figure><figcaption>${p('Oxygen in the river (mg/L), day 0 to 14|Oksigen dalam sungai (mg/L), hari 0 hingga 14')}</figcaption>${graph(s,pick)}</figure></div></section>
 <section class="cf-own"><h2>${p('My advice to the manager|Nasihat saya kepada pengurus')}</h2><p class="cf-line">${s.line?esc(s.line):''}</p></section>
 <footer>${p('Class model with invented days. It is not a forecast for a real river or mill.|Model kelas dengan bilangan hari rekaan. Ia bukan ramalan untuk sungai atau kilang sebenar.')} ${p(`Right first time: ${s.right} of ${TOTAL}.|Betul pada cubaan pertama: ${s.right} daripada ${TOTAL}.`)}</footer></section>`
}
