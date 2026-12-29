/*
 A small trial with learners: the tasks, the questions, the file each learner saves and the
 summary of real files. A learner is a number, never a name. Nothing is sent anywhere and
 nothing is estimated: what is missing stays missing. Text is 'English|Bahasa Melayu'.
*/
import {SETS,SKILLS,TASKS,repair as round,marks as correct,total,sures} from './think-state.mjs?v=lab116';
export const KEY='pome-trial',WATCH='pome-trial-observer',VERSION=2,PEOPLE=12;
export const stages=['quiz1','try','quiz2','form','save'];
// Goals, not button names, so the trial shows whether the page itself is clear.
export const tasks=[
 'Finish the first four steps.|Selesaikan empat langkah pertama.',
 'Find out which gas escapes from the open ponds.|Cari gas yang terlepas dari kolam terbuka.',
 'Change the POME flow and save one run.|Tukar aliran POME dan simpan satu larian.',
 'Choose one system for the mill and write one reason with a number.|Pilih satu sistem untuk kilang dan tulis satu alasan dengan nombor.',
 'Play one Mill Arcade game to the end.|Main satu permainan Mill Arcade sehingga tamat.'
];
export const marks={S:'Alone|Sendiri',B:'With help|Dengan bantuan',T:'Not finished|Tidak selesai'};
export const ratings=[
 'I knew what to do next.|Saya tahu apa yang perlu dibuat seterusnya.',
 'The text was easy to read.|Tulisannya mudah dibaca.',
 'The 3D view helped me see how the water is treated.|Paparan 3D membantu saya melihat cara air dirawat.',
 'I can explain why clear water may not be clean.|Saya boleh menerangkan mengapa air jernih belum tentu bersih.',
 'The page ran smoothly on this device.|Laman berjalan lancar pada peranti ini.'
];
export const scale=['Strongly disagree|Sangat tidak setuju','Disagree|Tidak setuju','Not sure|Tidak pasti','Agree|Setuju','Strongly agree|Sangat setuju'];
export const opens={lost:'Where did you get stuck or confused?|Di manakah anda tersekat atau keliru?',help:'What helped you most?|Apakah yang paling membantu anda?',change:'What should we change first?|Apakah yang patut kami ubah dahulu?'};
export const devices={phone:'Phone|Telefon',tablet:'Tablet|Tablet',laptop:'Laptop|Komputer riba',desktop:'Desktop computer|Komputer meja',paper:'Paper, copied later|Kertas, disalin kemudian'};

const time=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?v:null;
const text=(v,n=600)=>typeof v==='string'?v.trim().slice(0,n):'';
const code=v=>Number.isInteger(v)&&v>=1&&v<=PEOPLE?v:0;
const answers=(v,set)=>{const r=round(v);return r?.set===set?r:null};
const level=v=>Number.isInteger(v)&&v>=1&&v<=5?v:null;
export const fresh=n=>({code:n,at:{start:new Date().toISOString()},stage:0,pre:null,post:null,rate:ratings.map(()=>null),said:{lost:'',help:'',change:''},device:null,saved:false});
export function repair(v){
 if(!v||typeof v!=='object'||!code(v.code))return null;const s=fresh(v.code);
 s.at={};for(const k of ['start','quiz1','try','quiz2','form'])if(time(v.at?.[k]))s.at[k]=v.at[k];
 s.pre=answers(v.pre,'a');s.post=answers(v.post,'b');s.rate=ratings.map((_,i)=>level(v.rate?.[i]));
 for(const k in opens)s.said[k]=text(v.said?.[k]);s.device=v.device in devices?v.device:null;s.saved=v.saved===true;
 const reach=!s.pre?0:!s.post?2:4;s.stage=Number.isInteger(v.stage)?Math.max(0,Math.min(reach,v.stage)):0;return s
}
export const read=store=>{try{return repair(JSON.parse(store.getItem(KEY)))}catch{return null}};
export const write=(store,s)=>{try{store.setItem(KEY,JSON.stringify(s));return true}catch{return false}};
export const minutes=(a,b)=>a&&b?Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/6000)/10):null;

/* ---------- files ---------- */
export function learnerFile(s,use){return {kind:'pome-trial-learner',version:VERSION,code:s.code,at:s.at,pre:s.pre,post:s.post,rate:s.rate,said:s.said,device:s.device,use}}
export function observerFile(rows){return {kind:'pome-trial-observer',version:VERSION,rows:Object.values(rows).filter(r=>code(r.code)&&(r.marks.some(Boolean)||r.note))}}
export const row=n=>({code:n,marks:tasks.map(()=>null),note:''});
export function repairRow(v){if(!v||!code(v.code))return null;return {code:v.code,marks:tasks.map((_,i)=>v.marks?.[i] in marks?v.marks[i]:null),note:text(v.note)}}
export function readFile(raw){
 let v;try{v=JSON.parse(raw)}catch{return {error:'This is not a trial file.|Ini bukan fail percubaan.'}}
 if(v?.version!==VERSION&&/^pome-trial-/.test(v?.kind))return {error:'This file is from another version.|Fail ini daripada versi lain.'};
 if(v?.kind==='pome-trial-observer')return {rows:(Array.isArray(v.rows)?v.rows:[]).map(repairRow).filter(Boolean)};
 if(v?.kind!=='pome-trial-learner')return {error:v?.title==='POME Lab learning record'?'This is a learning record. Use the file saved in the trial.|Ini rekod pembelajaran. Guna fail yang disimpan dalam percubaan.':'This is not a trial file.|Ini bukan fail percubaan.'};
 const s=repair(v);if(!s)return {error:'The participant number is missing.|Nombor peserta tiada.'};
 const n=k=>Number.isInteger(v.use?.[k])&&v.use[k]>=0?v.use[k]:null;
 return {learner:{...s,use:{steps:v.use?.steps===true,lab:n('lab'),wrong:n('wrong')}}}
}
/* ---------- summary of real files ---------- */
export const middle=list=>{const v=list.filter(Number.isFinite).sort((a,b)=>a-b);if(!v.length)return null;const m=v.length>>1;return v.length%2?v[m]:(v[m-1]+v[m])/2};
const right=total,Q=SKILLS.map((_,i)=>i);
// Sure of an answer that was not right: the learner believes something else.
const firmly=(r,i)=>!!r&&sures(r)[i]===3&&!correct(r)[i];
export function summarise(learners,rows){
 const people=[...learners].sort((a,b)=>a.code-b.code),both=people.filter(p=>p.pre&&p.post),watched=[...rows].sort((a,b)=>a.code-b.code);
 const each=both.map(p=>({code:p.code,before:right(p.pre),after:right(p.post),change:right(p.post)-right(p.pre)}));
 const out={n:people.length,paired:both.length,each,up:each.filter(e=>e.change>0).length,same:each.filter(e=>e.change===0).length,down:each.filter(e=>e.change<0).length,
  before:middle(each.map(e=>e.before)),after:middle(each.map(e=>e.after)),
  questions:Q.map(i=>{const was=both.map(p=>correct(p.pre)[i]),now=both.map(p=>correct(p.post)[i]);return {before:was.filter(Boolean).length,after:now.filter(Boolean).length,learned:was.filter((x,k)=>!x&&now[k]).length,lost:was.filter((x,k)=>x&&!now[k]).length,sureBefore:both.filter(p=>firmly(p.pre,i)).length,sureAfter:both.filter(p=>firmly(p.post,i)).length}}),
  tasks:tasks.map((_,i)=>{const c={S:0,B:0,T:0};for(const r of watched)if(r.marks[i])c[r.marks[i]]++;return {...c,seen:c.S+c.B+c.T}}),watched:watched.length,
  ratings:ratings.map((_,i)=>{const v=people.map(p=>p.rate[i]).filter(Boolean);return {n:v.length,counts:[1,2,3,4,5].map(k=>v.filter(x=>x===k).length),middle:middle(v),agree:v.filter(x=>x>=4).length,low:v.filter(x=>x<=2).length}}),
  said:Object.keys(opens).map(k=>({k,list:people.filter(p=>p.said[k]).map(p=>({code:p.code,text:p.said[k]}))})),notes:watched.filter(r=>r.note).map(r=>({code:r.code,text:r.note})),
  use:people.map(p=>({code:p.code,device:p.device,minutes:p.device==='paper'?null:minutes(p.at.try,p.at.quiz2),steps:p.use?.steps===true,lab:p.use?.lab??null,wrong:p.use?.wrong??null}))};
 // What to look at first: tasks most people could not finish alone, then low ratings.
 out.first=[...out.tasks.map((t,i)=>({task:i,count:t.B+t.T,of:t.seen})),...out.ratings.map((r,i)=>({rating:i,count:r.low,of:r.n}))].filter(x=>x.count>0).sort((x,y)=>y.count/y.of-x.count/x.of||y.count-x.count);
 out.unmatched=[...watched.filter(r=>!people.some(p=>p.code===r.code)).map(r=>r.code)];
 return out
}
export const limits=[
 'This is a small trial. It shows what to improve. It cannot show how all Form 2 learners would do.|Ini percubaan kecil. Ia menunjukkan perkara yang perlu dibaiki. Ia tidak boleh menunjukkan prestasi semua murid Tingkatan 2.',
 'The two sets of tasks ask for the same skills, but nobody has tested that they are equally hard. There was no comparison group. A higher score does not prove that the site caused it.|Dua set tugasan ini menguji kemahiran yang sama, tetapi belum ada ujian bahawa kesukarannya setara. Tiada kumpulan perbandingan. Skor lebih tinggi tidak membuktikan laman ini puncanya.',
 'Counts are used, not percentages, because the group is small.|Bilangan digunakan, bukan peratus, kerana kumpulan ini kecil.'
];
const num=v=>v===null?'–':String(v);
// Sentences for a report, made only from the counts above.
export function sentences(r){
 const out=[];if(!r.n)return out;
 out.push(`${r.n} ${r.n===1?'learner':'learners'} took part in a trial. ${r.paired} did six tasks before and six matching tasks after.|${r.n} murid menyertai percubaan. ${r.paired} murid membuat enam tugasan sebelum dan enam tugasan setara selepas.`);
 if(r.paired)out.push(`The middle score was ${num(r.before)} out of ${TASKS} before and ${num(r.after)} out of ${TASKS} after. ${r.up} scored higher, ${r.same} the same and ${r.down} lower.|Skor median ialah ${num(r.before)} daripada ${TASKS} sebelum dan ${num(r.after)} daripada ${TASKS} selepas. ${r.up} murid mendapat skor lebih tinggi, ${r.same} sama dan ${r.down} lebih rendah.`);
 if(r.watched){const t=r.tasks.map((x,i)=>({...x,i})).filter(x=>x.seen);if(t.length){const worst=t.slice().sort((a,b)=>(b.B+b.T)/b.seen-(a.B+a.T)/a.seen)[0],[en,ms]=tasks[worst.i].split('|');
  out.push(worst.B+worst.T?`An observer watched ${r.watched}. The hardest task was “${en.replace(/\.$/,'')}”: ${worst.S} of ${worst.seen} finished it alone.|Pemerhati melihat ${r.watched} murid. Tugasan paling sukar ialah “${ms.replace(/\.$/,'')}”: ${worst.S} daripada ${worst.seen} murid menyelesaikannya sendiri.`:`An observer watched ${r.watched}. Every task that was watched was finished without help.|Pemerhati melihat ${r.watched} murid. Setiap tugasan yang diperhatikan diselesaikan tanpa bantuan.`)}}
 const k=r.ratings[0];if(k.n)out.push(`${k.agree} of ${k.n} agreed that they knew what to do next.|${k.agree} daripada ${k.n} murid bersetuju bahawa mereka tahu apa yang perlu dibuat seterusnya.`);
 return out
}
// Text that starts like a formula gets a quote mark first, so a spreadsheet shows it and does not run it.
const cell=v=>{let s=v===null||v===undefined?'':String(v);if(/^[=+\-@\t]/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s))s="'"+s;return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
export function toCSV(learners,rows){
 const codes=[...new Set([...learners,...rows].map(x=>x.code))].sort((a,b)=>a-b),yn=v=>v===undefined||v===null?'':v?1:0;
 const head=['participant','device','minutes',...Q.map(i=>'before_t'+(i+1)),'before_total',...Q.map(i=>'after_t'+(i+1)),'after_total',...Q.map(i=>'before_sure_'+(i+1)),...Q.map(i=>'after_sure_'+(i+1)),...ratings.map((_,i)=>'rating_'+(i+1)),...tasks.map((_,i)=>'task_'+(i+1)),'stuck','helped','change','observer_note'];
 return '\ufeff'+[head,...codes.map(c=>{const p=learners.find(x=>x.code===c),r=rows.find(x=>x.code===c);return ['P'+c,p?.device,p&&p.device!=='paper'?minutes(p.at.try,p.at.quiz2):'',...Q.map(i=>yn(correct(p?.pre)?.[i])),p?.pre?right(p.pre):'',...Q.map(i=>yn(correct(p?.post)?.[i])),p?.post?right(p.post):'',...Q.map(i=>sures(p?.pre)?.[i]),...Q.map(i=>sures(p?.post)?.[i]),...ratings.map((_,i)=>p?.rate[i]),...tasks.map((_,i)=>r?.marks[i]),p?.said.lost,p?.said.help,p?.said.change,r?.note]})].map(l=>l.map(cell).join(',')).join('\r\n')+'\r\n'
}
