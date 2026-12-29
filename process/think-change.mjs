import {SETS,SKILLS,WAYS,WHY,SURE,isRight,inWords,read} from './think-state.mjs?v=lab116';
import {NEEDS} from './compare-needs.mjs?v=lab107';
/*
 "Then and now": what the learner thought before the lesson next to what they think after it. The
 two answers are about different rivers and mills, so only the skill is compared. An answer that is
 wrong and sure is an idea to correct; a right guess is not yet sure knowledge.
 No drawing here, so it can be tested on its own. Text is 'English|Bahasa Melayu'.
*/
// The activity that shows this skill at work, for each task.
export const HELP=['days','days','tour','flow','versus','evidence'];
export const KINDS={
 sure:{bad:true,title:'You were sure, but this is not right yet|Anda yakin, tetapi ini belum betul'},
 wrong:{bad:true,title:'Not right yet|Belum betul'},
 unknown:{bad:true,title:'You do not know this yet|Anda belum tahu perkara ini'},
 guess:{title:'Right, but you were guessing|Betul, tetapi anda meneka'},
 changed:{title:'Your thinking has changed: now it is right|Fikiran anda berubah: kini betul'},
 stayed:{title:'Right before, and right now|Betul dahulu, betul juga sekarang'},
 right:{title:'Right|Betul'}};
const FIRST=['sure','wrong','unknown','guess','changed','stayed','right'];
export function kindOf(pre,post){
 if(post.a===null)return 'unknown';if(!post.right)return post.s===3?'sure':'wrong';
 if(post.s===1)return 'guess';return pre?pre.right?'stayed':'changed':'right'
}
/* ---------- what exactly is wrong with this answer ---------- */
const SPOT={
 air:'This pond gets air. The bacteria that make methane cannot live with oxygen.|Kolam ini diberi udara. Bakteria yang membuat metana tidak dapat hidup dengan oksigen.',
 aerate:'This tank gets air. The bacteria that make methane cannot live with oxygen.|Tangki ini diberi udara. Bakteria yang membuat metana tidak dapat hidup dengan oksigen.',
 river:'The water is treated before it reaches the river. Most methane is made earlier, where there is no oxygen.|Air dirawat sebelum sampai ke sungai. Kebanyakan metana terbentuk lebih awal, di tempat tanpa oksigen.',
 mid:'Much of the waste is already gone before this pond. Most methane is made where the water is deep and has no oxygen.|Banyak sisa sudah terurai sebelum kolam ini. Kebanyakan metana terbentuk di kolam dalam yang tiada oksigen.',
 inlet:'The POME has only just arrived here. The bacteria do their work in the next tank.|POME baru tiba di sini. Bakteria bekerja di dalam tangki seterusnya.',
 last:'The water here is almost clean. Little waste is left to turn into methane.|Air di sini hampir bersih. Tinggal sedikit sahaja sisa untuk menjadi metana.'};
const FACT={
 clear:'Clear water can still hold waste that you cannot see.|Air yang jernih masih boleh mengandungi sisa yang tidak kelihatan.',
 near:'What the neighbour chose is not evidence for this mill.|Pilihan kilang sebelah bukan bukti untuk kilang ini.',
 gas:'This is not true: open ponds let the methane escape.|Ini tidak benar: kolam terbuka melepaskan metana ke udara.',
 cost:'This is not true: ponds cost less to build than a tank.|Ini tidak benar: kolam lebih murah dibina daripada tangki.'};
const LACK={
 land:'needs more land than this mill has|memerlukan lebih banyak tanah daripada yang ada',
 cost:'costs more than this mill can pay|menelan kos lebih tinggi daripada wang kilang ini',
 staff:'needs more trained staff than this mill has|memerlukan lebih ramai pekerja terlatih daripada yang ada',
 energy:'does not catch methane for electricity|tidak menangkap metana untuk elektrik',
 water:'does not clean the water enough to use it again|tidak membersihkan air sehingga boleh diguna semula'};
export const lacks=(mill,way)=>['land','cost','staff','energy','water'].filter(k=>{const v=NEEDS.find(n=>n.id===k).level[way];return k==='energy'||k==='water'?mill[k]&&v<3:v>mill[k]});
const two=f=>[0,1].map(i=>f(t=>t.split('|')[i],i)).join('|');
// null when the answer is right or was not given.
export function wrongIn(t,a){
 if(a===null||isRight(t,a))return null;
 if(t.kind==='levels'){
  const ok=k=>Math.sign(a[k]-t.start)===t.way,down=t.way<0;
  if(!ok('oxygen')&&!ok('fish'))return down?'Untreated POME brings waste. The oxygen goes down, and then the fish go too.|POME yang tidak dirawat membawa sisa. Oksigen berkurang, kemudian ikan juga berkurang.':'Less waste comes in now. The oxygen can rise again, and then the fish come back.|Kini kurang sisa yang masuk. Oksigen boleh naik semula, kemudian ikan kembali.';
  if(!ok('oxygen'))return down?'Your fish are right. But the fish go because the oxygen goes down first.|Ikan anda betul. Tetapi ikan berkurang kerana oksigen berkurang dahulu.':'Your fish are right. But the fish come back because the oxygen rises first.|Ikan anda betul. Tetapi ikan kembali kerana oksigen naik dahulu.';
  return down?'Your oxygen is right. Fish breathe that oxygen, so there are fewer fish too.|Oksigen anda betul. Ikan bernafas dengan oksigen itu, jadi ikan juga berkurang.':'Your oxygen is right. With more oxygen, fish can live here again.|Oksigen anda betul. Dengan lebih banyak oksigen, ikan boleh hidup di sini semula.'}
 if(t.kind==='order'){const n=t.cards.findIndex((c,i)=>a[i]!==c[0]);return two((s,i)=>i?`Nombor ${n+1} sepatutnya “${s(t.cards[n][1])}”, bukan “${s(t.cards.find(c=>c[0]===a[n])[1])}”.`:`Number ${n+1} should be “${s(t.cards[n][1])}”, not “${s(t.cards.find(c=>c[0]===a[n])[1])}”.`)}
 if(t.kind==='spot')return SPOT[a];
 if(t.kind==='mill'){const l=lacks(t.mill,a).slice(0,2).map(k=>LACK[k]);return two((s,i)=>`${s(WAYS[a].name)} ${l.map(s).join(i?' dan ':' and ')}.`)}
 const bad=a.filter(x=>!t.right.includes(x)).map(x=>FACT[x]);return two(s=>bad.map(s).join(' '))
}
/* ---------- the six skills, then and now ---------- */
const side=(r,i)=>{if(!r)return null;const t=SETS[r.set][i],{a,s}=r.items[i];return {task:t,a,s,right:isRight(t,a),said:inWords(t,a),sure:SURE[s]}};
// null until the second round is there.
export function changes(store){
 const {pre,post}=read(store);if(!post)return null;
 return SKILLS.map((k,i)=>{const was=side(pre,i),now=side(post,i),kind=kindOf(was,now);return {i,name:k.name,goal:k.goal,was,now,kind,bad:!!KINDS[kind].bad,title:KINDS[kind].title,tell:wrongIn(now.task,now.a),why:WHY[i],help:HELP[i]}})
}
// Where to begin: an idea to correct before anything else.
export const start=list=>[...list].sort((a,b)=>FIRST.indexOf(a.kind)-FIRST.indexOf(b.kind)||a.i-b.i)[0].i;
export const count=(list,kind)=>list.filter(x=>x.kind===kind).length;
export function headline(list){
 const c=count(list,'changed'),s=count(list,'sure'),bad=list.filter(x=>x.bad).length;
 if(s)return s===1?'One idea to correct: you were sure, but it is not right yet.|Satu idea perlu dibetulkan: anda yakin, tetapi ia belum betul.':`${s} ideas to correct: you were sure, but they are not right yet.|${s} idea perlu dibetulkan: anda yakin, tetapi ia belum betul.`;
 if(bad)return `${bad} still to learn. Each one has an activity that helps.|${bad} lagi perlu dipelajari. Setiap satu ada aktiviti yang membantu.`;
 if(c)return `All right now. ${c} of your ideas changed.|Semuanya betul kini. ${c} fikiran anda berubah.`;
 return 'All right now.|Semuanya betul kini.'
}
// For the teacher: wrong and sure, before and after, as numbers only. null where a round is missing.
export function sureWrong(store){const {pre,post}=read(store),f=r=>r?r.items.map((x,i)=>x.s===3&&!isRight(SETS[r.set][i],x.a)):null;return {before:f(pre),after:f(post)}}
