/*
 Three skills, counted from what the learner has already saved: reading units, checking
 evidence and explaining uncertainty. Nothing is added up along the way, so repeating a task
 never earns it twice, and progress saved before this existed counts at once.
 Text is 'English|Bahasa Melayu'.
*/
import {repair,KEY as EVIDENCE_KEY} from './evidence.mjs?v=lab55';
import {cases,clean} from './route-cases.mjs?v=lab58';
import {ranks} from './shift-cases.mjs?v=shift41';
export const KEY='pome.skills.v1';
export const skills={
 units:{name:'Reading units|Membaca unit',why:'A number means nothing without its unit.|Nombor tiada makna tanpa unitnya.'},
 evidence:{name:'Checking evidence|Menyemak bukti',why:'A result counts only if it comes from the right sample, place and time.|Keputusan hanya berguna jika datang daripada sampel, tempat dan masa yang betul.'},
 uncertainty:{name:'Explaining uncertainty|Menjelaskan ketidakpastian',why:'Good scientists say how sure they are, and what would make them surer.|Saintis yang baik menyatakan sejauh mana mereka pasti, dan apa yang boleh menambah keyakinan.'}
};
const titleOf=id=>cases[id].title,inCase=(text,id)=>text.split('|').map((t,i)=>`${t}: ${titleOf(id).split('|')[i]}`).join('|');
// Every task that shows a skill. how: what to do. fix: what helps after a mistake.
export const tasks=[
 {id:'08',skill:'units',how:'Station 08: read a settled volume in mL|Stesen 08: baca isi padu mendapan dalam mL',fix:'Read the scale at eye level, then add mL.|Baca skala pada aras mata, kemudian tulis mL.'},
 {id:'09',skill:'units',how:'Station 09: read light passed in %|Stesen 09: baca cahaya yang menembusi dalam %',fix:'Percent compares with clear water, which is 100%.|Peratus dibandingkan dengan air jernih, iaitu 100%.'},
 {id:'10',skill:'units',how:'Station 10: read COD in mg O₂/L|Stesen 10: baca COD dalam mg O₂/L',fix:'Look for the row named COD, then its unit.|Cari baris bernama COD, kemudian unitnya.'},
 {id:'13',skill:'units',how:'Station 13: compare water before and after treatment|Stesen 13: bandingkan air sebelum dan selepas rawatan',fix:'Both readings need the same test and the same unit.|Kedua-dua bacaan perlu ujian dan unit yang sama.'},
 ...Object.keys(cases).map(id=>({id:id+':unit',skill:'units',how:inCase('Choose the unit|Pilih unit',id),fix:cases[id].lab.unitWhy})),
 {id:'07',skill:'evidence',how:'Station 07: match a ticket to its sample|Stesen 07: padankan tiket dengan sampelnya',fix:'Compare the code on the ticket with the code on the bottle.|Bandingkan kod pada tiket dengan kod pada botol.'},
 {id:'11',skill:'evidence',how:'Station 11: check the instrument first|Stesen 11: semak alat dahulu',fix:'Test a control sample before trusting other readings.|Uji sampel kawalan sebelum mempercayai bacaan lain.'},
 {id:'12',skill:'evidence',how:'Station 12: check four records of one sample|Stesen 12: semak empat rekod bagi satu sampel',fix:'Compare the code, report number, unit and time.|Bandingkan kod, nombor laporan, unit dan masa.'},
 ...Object.keys(cases).map(id=>({id:id+':evidence',skill:'evidence',how:inCase('Find all three pieces of evidence|Cari ketiga-tiga bukti',id),fix:'Choose evidence from the right place and the right day.|Pilih bukti dari tempat dan hari yang betul.'})),
 ...[1,2].map(n=>({id:'shift:'+n,skill:'evidence',how:`Field Shift: solve ${n===1?'one case':'two different cases'}|Field Shift: selesaikan ${n===1?'satu kes':'dua kes berbeza'}`,fix:'Pick the cause that explains both the crew report and the readings.|Pilih punca yang menerangkan laporan kru dan juga bacaan.'})),
 {id:'14',skill:'uncertainty',how:'Station 14: explain your results to Nadia|Stesen 14: terangkan keputusan anda kepada Nadia',fix:'Say what your result shows, and what it cannot show.|Nyatakan apa yang ditunjukkan oleh keputusan anda dan apa yang tidak.'},
 ...Object.keys(cases).map(id=>({id:id+':sure',skill:'uncertainty',how:inCase('Say how sure you are|Nyatakan sejauh mana anda pasti',id),fix:cases[id].sureWhy}))
];
// What each rank asks for: units, evidence, uncertainty. 'any' counts all three together.
export const steps=[null,{any:1},{units:1,evidence:1},{units:1,evidence:1,uncertainty:1},{units:2,evidence:3,uncertainty:2},{units:4,evidence:5,uncertainty:3},{units:5,evidence:7,uncertainty:4}];
const json=(store,key)=>{try{return JSON.parse(store.getItem(key)||'null')}catch{return null}};
const old=s=>Array.isArray(s?.history)?s.history.filter(h=>Number.isInteger(h?.id)):[];

export function gather(store){
 const book=repair(json(store,EVIDENCE_KEY)).data,route=clean(json(store,'pome.route-case.v1')).runs,shift=old(json(store,'pome.field-shift.v1'));
 // null: not shown yet. 'later': shown after a correction. 'first': shown first time.
 const rate=(list,wrong)=>list.length?list.some(x=>!wrong(x))?'first':'later':null,out={};
 for(const [id,step] of [['08','settle'],['09','light'],['10','cod']])out[id]=rate(book.pairs.map(p=>p.items[step]).filter(i=>i?.done),i=>i.tries);
 out['07']=rate(book.tickets,t=>t.tries);
 for(const [id,kind] of [['11','tune'],['12','check'],['13','flow']])out[id]=rate(book.benches.filter(b=>b.kind===kind),b=>b.tries);
 out['14']=rate(book.benches.filter(b=>b.kind==='viva'),b=>{const [a,n]=b.result.split('/').map(Number);return !(a===n&&n>0)});
 for(const id of Object.keys(cases))for(const k of ['unit','evidence','sure'])out[id+':'+k]=route[id]?.shown?.[k]??null;
 const solved=[...new Set(shift.map(h=>h.id))].map(id=>shift.some(h=>h.id===id&&!h.errors)?'first':'later').sort();
 out['shift:1']=solved[0]??null;out['shift:2']=solved[1]??null;
 return out
}
export const level=n=>{let r=0;for(let i=1;i<steps.length;i++){const s=steps[i];if(Object.entries(s).every(([k,v])=>(k==='any'?n.units+n.evidence+n.uncertainty:n[k])>=v))r=i;else break}return r};
export function progress(store){
 const done=gather(store),count={units:0,evidence:0,uncertainty:0};let points=0;
 for(const t of tasks)if(done[t.id]){count[t.skill]++;points+=done[t.id]==='first'?2:1}
 // Ranks earned under the older rule, one for each case, are kept.
 let kept=json(store,KEY);const known=kept?.v===1&&Number.isInteger(kept.floor);
 const floor=known?Math.max(0,Math.min(ranks.length-1,kept.floor)):Math.min(ranks.length-1,old(json(store,'pome.field-shift.v1')).length);
 if(!known)try{store.setItem(KEY,JSON.stringify({v:1,floor}))}catch{}
 const rank=Math.max(floor,level(count)),need=steps[rank+1];
 return {done,count,points,rank,name:ranks[rank],kept:floor>level(count),next:need?{name:ranks[rank+1],need:Object.entries(need).map(([k,v])=>({skill:k,of:v,have:Math.min(v,k==='any'?count.units+count.evidence+count.uncertainty:count[k])}))}:null}
}
export const cell=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return /[",\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v};
// No name, no date, no typed text: only the learner number and the tasks.
export function skillCSV(p,slot,say=t=>t.split('|')[0]){
 const rows=[['learner','skill','task','shown','first_time','points','source']];
 for(const t of tasks)rows.push([slot,say(skills[t.skill].name),say(t.how),p.done[t.id]?'yes':'no',p.done[t.id]==='first'?'yes':p.done[t.id]?'after a correction':'',p.done[t.id]?p.done[t.id]==='first'?2:1:0,'simulated class task']);
 rows.push([slot,'rank',p.name,'','',p.points,'']);return '\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n'
}
