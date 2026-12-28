import {outcome,WAYS as SYSTEMS} from './compare-model.mjs?v=lab98';
import {RIVER,FLOW,below} from './river-case-state.mjs?v=lab98';
/*
 The river over two weeks, as a class model. Untreated POME enters for three days; then a treatment
 starts. What leaves each treatment is the simulator's own figure. How fast the river answers is
 invented for this lesson: the water changes within a day, oxygen after it, fish last of all.
 No drawing here, so it can be tested on its own. Text is 'English|Bahasa Melayu'.
*/
export const DAYS=14,START=3,FULL=7.5,FISH=12;
export const WAYS=[
 {id:'none',name:'No treatment|Tiada rawatan',color:'#a9b8b0',outlet:50000,part:1},
 {id:'ponds',name:SYSTEMS[0].name,color:'#c98500',outlet:Math.round(outcome(0,FLOW).residual),part:1},
 {id:'uasb',name:SYSTEMS[1].name,color:'#199e70',outlet:Math.round(outcome(1,FLOW).residual),part:1},
 // Half of the treated water is used again, so it never reaches the river.
 {id:'integrated',name:SYSTEMS[2].name,color:'#3987e5',outlet:Math.round(outcome(2,FLOW).residual),part:1-outcome(2,FLOW).water/FLOW}];
export const inRiver=w=>below(w.outlet,w.part);
const rest=cod=>FULL/(1+Math.max(0,cod-RIVER)/293),ramp=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const STEP=.05,cache=new Map();
function run(id){
 if(cache.has(id))return cache.get(id);const w=WAYS.find(x=>x.id===id)??WAYS[0],rows=[];let cod=RIVER,oxygen=FULL,fish=1;
 for(let i=0;i<=Math.round(DAYS/STEP);i++){
  const t=i*STEP;rows.push([cod,oxygen,fish]);const to=t<START?inRiver(WAYS[0]):inRiver(w),want=ramp(2.6,6.2,oxygen);
  cod+=(to-cod)*STEP/.45;oxygen+=(rest(cod)-oxygen)*STEP/(oxygen>rest(cod)?.8:1.5);fish+=(want-fish)*STEP/(want<fish?.7:3.2)
 }
 cache.set(id,rows);return rows
}
// The river on a day (0 to 14, parts of a day too).
export function river(id,day){
 const r=run(id),x=Math.max(0,Math.min(DAYS,day))/STEP,i=Math.min(r.length-2,Math.floor(x)),f=x-i,[cod,oxygen,share]=r[i].map((v,k)=>v+(r[i+1][k]-v)*f);
 return {day,cod:Math.round(cod/10)*10||RIVER,oxygen:Math.round(oxygen*10)/10,air:oxygen,fish:Math.round(share*FISH),share,murk:ramp(1.4,3.4,Math.log10(cod)),level:oxygen>=5?'good':oxygen>=3?'low':'bad'}
}
export const LEVEL={good:'Enough for fish|Cukup untuk ikan',low:'Fish struggle|Ikan sukar bernafas',bad:'Too little for fish|Terlalu sedikit untuk ikan'};
// First day after the treatment starts on which something is back to nine tenths of a clean river.
export function back(id,what){const top={oxygen:FULL,fish:1}[what],k={oxygen:1,fish:2}[what],r=run(id);for(let i=Math.round(START/STEP);i<r.length;i++)if(r[i][k]>=.9*(what==='fish'?top:rest(inRiver(WAYS.find(w=>w.id===id)))))return Math.round(i*STEP*10)/10;return null}
/* Three questions. need: what must be seen before the answer is shown. a[0] is right. */
export const ASK=[
 {id:'first',need:START,q:'For three days, untreated POME enters the river. What happens to the oxygen and the fish?|Selama tiga hari, POME mentah masuk ke sungai. Apakah yang berlaku kepada oksigen dan ikan?',
  a:['Oxygen falls first, then the fish leave|Oksigen turun dahulu, kemudian ikan pergi','The fish leave first, then oxygen falls|Ikan pergi dahulu, kemudian oksigen turun','Nothing changes in three days|Tiada apa berubah dalam tiga hari'],
  why:'Bacteria eat the waste and use up oxygen. When there is too little oxygen, the fish cannot stay.|Bakteria memakan sisa dan menggunakan oksigen. Apabila oksigen terlalu sedikit, ikan tidak dapat tinggal.'},
 {id:'last',need:DAYS,q:'On day 3 a treatment starts. What comes back last?|Pada hari ke-3 rawatan bermula. Apakah yang pulih paling akhir?',
  a:['The fish|Ikan','The colour of the water|Warna air','The oxygen|Oksigen'],
  why:'Clean water arrives first. Then oxygen rises. Fish come back only after the oxygen has stayed high for some days.|Air bersih tiba dahulu. Kemudian oksigen naik. Ikan kembali hanya selepas oksigen kekal tinggi beberapa hari.'},
 {id:'compare',need:DAYS,two:true,q:'You have seen two treatments. Why does one river recover better?|Anda telah melihat dua rawatan. Mengapakah satu sungai pulih dengan lebih baik?',
  a:['Less waste is left in the water it lets out|Kurang sisa tertinggal dalam air yang dilepaskannya','It started on an earlier day|Ia bermula pada hari yang lebih awal','Its river had more fish at the start|Sungainya mempunyai lebih banyak ikan pada permulaan'],
  why:'Both started on day 3 in the same river. Only the waste in the outflow was different, so that is the cause.|Kedua-duanya bermula pada hari ke-3 di sungai yang sama. Hanya sisa dalam air keluar yang berbeza, jadi itulah puncanya.'}
];
export const NOTE='Class model. The days are invented for this lesson. A real river can need months.|Model kelas. Bilangan hari direka untuk pelajaran ini. Sungai sebenar mungkin memerlukan berbulan-bulan.';
