import {outcome} from './compare-model.mjs?v=lab98';
/*
 The big case: save the river. Sample, test, decide, then see what the decision leads to.
 Class data. The outlet values of the three systems are the simulator's own; the river, the
 storm and the numbers for a system that is not looked after are invented for this lesson.
 Text is 'English|Bahasa Melayu'.
*/
export const FLOW=300,RIVER=20,SHARE=.044;
// The colour chart is a class aid: colour gives a first idea, the COD test gives the number.
export const CHART=[
 {id:'clear',max:50,color:'#d9ece4',name:'Clear|Jernih'},
 {id:'light',max:150,color:'#e8d98f',name:'Light yellow|Kuning muda'},
 {id:'deep',max:500,color:'#bd8b34',name:'Dark yellow|Kuning pekat'},
 {id:'brown',max:Infinity,color:'#5d3b1c',name:'Brown|Perang'}];
export const band=cod=>CHART.find(c=>cod<=c.max);
// COD in the river below the outlet: the river's own, plus the share the outlet adds.
export const below=(outlet,part=1)=>Math.round(RIVER+outlet*SHARE*part);
export const START={outlet:10000,down:below(10000),gas:0,water:0};
export const PLACES=[
 {id:'up',cod:RIVER,name:'River above the outlet|Sungai sebelum alur keluar',yes:'Good. This shows the river before the mill’s water joins it.|Bagus. Ini menunjukkan sungai sebelum air kilang masuk.'},
 {id:'out',cod:START.outlet,name:'The mill’s outlet|Alur keluar kilang',yes:'Good. This is the water the mill lets out.|Bagus. Inilah air yang dilepaskan oleh kilang.'},
 {id:'down',cod:START.down,name:'River below the outlet|Sungai selepas alur keluar',yes:'Good. This shows the river after the mill’s water joins it.|Bagus. Ini menunjukkan sungai selepas air kilang masuk.'},
 {id:'tap',name:'Tap in the mill office|Paip di pejabat kilang',no:'Tap water does not flow into this river. Choose a place on the way of the water.|Air paip tidak mengalir ke sungai ini. Pilih tempat pada laluan air.'}];
export const CAUSES=[
 ['At the mill’s outlet|Di alur keluar kilang',1,'The river is clear above the outlet and dirty below it. So the pollution joins at the outlet.|Sungai jernih sebelum alur keluar dan kotor selepasnya. Jadi pencemar masuk di alur keluar.'],
 ['Upstream, before the mill|Di hulu, sebelum kilang',0,'Look at the first bottle again. The water above the outlet is still clear.|Lihat semula botol pertama. Air sebelum alur keluar masih jernih.'],
 ['We cannot know from three samples|Tidak dapat diketahui daripada tiga sampel',0,'We can compare them. Which bottle changes, and what lies between the two places?|Kita boleh membandingkannya. Botol mana berubah, dan apakah yang ada di antara dua tempat itu?']];
export const SYSTEMS=[
 {id:0,name:'Repair the ponds|Baiki kolam',facts:'Lowest cost. Open to the rain and the air.|Kos paling rendah. Terbuka kepada hujan dan udara.'},
 {id:1,name:'Build a UASB|Bina UASB',facts:'Medium cost. Catches methane for energy. The bacteria need care.|Kos sederhana. Menangkap metana untuk tenaga. Bakterianya perlu dijaga.'},
 {id:2,name:'Integrated recovery|Pemulihan bersepadu',facts:'Highest cost. Energy, water and fertiliser, with many parts.|Kos paling tinggi. Tenaga, air dan baja, dengan banyak bahagian.'}];
export const SUPPORTS=[
 {id:'storm',name:'Storm storage pond|Kolam simpanan ribut',facts:'Holds extra rainwater.|Menahan air hujan yang berlebihan.'},
 {id:'staff',name:'Train the workers|Latih pekerja',facts:'They learn to look after the bacteria.|Mereka belajar menjaga bakteria.'},
 {id:'stages',name:'Build in stages|Bina berperingkat',facts:'Finish and test one part first.|Siapkan dan uji satu bahagian dahulu.'}];
const near=n=>Math.round(n/10)*10;
const END={
 '0+':{title:'The river is better, but methane still escapes|Sungai lebih baik, tetapi metana masih terlepas',storm:'Heavy rain fills the ponds. The storage pond holds the extra water.|Hujan lebat mengisi kolam. Kolam simpanan menahan air yang berlebihan.',still:'Methane still goes into the air, and the mill gets no energy.|Metana masih terlepas ke udara, dan kilang tidak mendapat tenaga.'},
 '0-':{title:'The storm carried POME into the river|Ribut membawa POME ke sungai',storm:'Heavy rain fills the open ponds. There is nowhere to keep it, so POME runs into the river.|Hujan lebat mengisi kolam terbuka. Tiada ruang simpanan, jadi POME melimpah ke sungai.',still:'The river is dirtier than before, and methane still escapes.|Sungai lebih kotor daripada dahulu, dan metana masih terlepas.'},
 '1+':{title:'A cleaner river, and energy for the mill|Sungai lebih bersih, dan tenaga untuk kilang',storm:'The storm changes what enters the tank. The trained workers see it early and slow the feed.|Ribut mengubah air yang masuk ke tangki. Pekerja terlatih mengesannya awal dan memperlahankan suapan.',still:'The water is not clear yet. It needs a last cleaning step.|Air belum jernih. Ia masih memerlukan langkah pembersihan terakhir.'},
 '1-':{title:'A good tank, but the bacteria were not looked after|Tangki yang baik, tetapi bakterianya tidak dijaga',storm:'The storm changes what enters the tank. Nobody notices that the bacteria are in trouble.|Ribut mengubah air yang masuk ke tangki. Tiada siapa perasan bakteria terganggu.',still:'The treatment is weak for a long time, and only half of the methane is caught.|Rawatan lemah untuk masa yang lama, dan hanya separuh metana ditangkap.'},
 '2+':{title:'A clear river, at the highest cost|Sungai jernih, dengan kos paling tinggi',storm:'The first part was tested before the next one was built. It keeps working through the storm.|Bahagian pertama diuji sebelum bahagian seterusnya dibina. Ia terus berfungsi semasa ribut.',still:'It costs the most, and every part must be looked after each day.|Kosnya paling tinggi, dan setiap bahagian mesti dijaga setiap hari.'},
 '2-':{title:'A big plant that is not finished|Loji besar yang belum siap',storm:'Everything was built at once. The money ran out before the water could be used again.|Semua bahagian dibina serentak. Wang habis sebelum air dapat diguna semula.',still:'It cost the most, but works like a UASB: no water is used again.|Kosnya paling tinggi, tetapi ia berfungsi seperti UASB: tiada air diguna semula.'}};
export const FITS=['storm','staff','stages'];
export function ending(way,support){
 const fit=FITS[way]===support,o=outcome(way,FLOW),id=way+(fit?'+':'-');let outlet=Math.round(o.residual),part=1,gas=o.gas,water=0;
 if(way===0&&!fit)outlet=20000;                                   // raw POME in the rain
 if(way===1&&!fit){outlet=8000;gas/=2}                            // bacteria in trouble
 if(way===2){if(fit){water=o.water;part=1-water/FLOW}else outlet=Math.round(outcome(1,FLOW).residual)} // half of the water never reaches the river
 const down=below(outlet,part);
 return{id,way,support,fit,outlet,down,band:band(down).id,gas:near(gas),water:Math.round(water),spill:id==='0-',change:down<START.down?0:down===START.down?1:2,...END[id]}
}
export const CHANGE=['Cleaner than now|Lebih bersih daripada sekarang','The same as now|Sama seperti sekarang','Dirtier than now|Lebih kotor daripada sekarang'];
const n=v=>v.toLocaleString('en');
export const reasons=e=>[
 [`COD below the outlet went from ${n(START.down)} to ${n(e.down)} mg/L.|COD selepas alur keluar berubah daripada ${n(START.down)} kepada ${n(e.down)} mg/L.`,1,'It names a measurement, before and after, with its unit. Anyone can check it.|Ia menyebut ukuran sebelum dan selepas, bersama unitnya. Sesiapa boleh menyemaknya.'],
 ['The river looks nicer.|Sungai nampak lebih cantik.',0,'That is an opinion. What was measured?|Itu pendapat. Apakah yang diukur?'],
 ['Many mills use this system.|Banyak kilang menggunakan sistem ini.',0,'That does not show what happened to this river.|Itu tidak menunjukkan apa yang berlaku pada sungai ini.']];
export const TOTAL=1+3+1+1+1,STEPS=['sample','test','cause','choose','result'];
/* The steps in order. Every answer is counted once: the first one. */
export function riverCase(){
 let s;const fresh=()=>({page:'sample',taken:[],colour:{},cause:false,way:null,support:null,guess:null,act:0,done:false,first:{},seen:[]});s=fresh();
 const mark=(k,ok)=>{if(!(k in s.first))s.first[k]=!!ok;return ok};
 return{
  get s(){return s},get end(){return s.way===null||!s.support?null:ending(s.way,s.support)},
  get right(){return Object.values(s.first).filter(Boolean).length},
  // null: not possible now. The office tap can be tried, but never fills a bottle.
  sample(id){const p=PLACES.find(x=>x.id===id);if(s.page!=='sample'||!p||s.taken.includes(id))return null;if(p.no){mark('sample',false);return false}s.taken.push(id);if(s.taken.length===3){mark('sample',true);s.page='test'}return true},
  match(id,colour){const p=PLACES.find(x=>x.id===id);if(s.page!=='test'||!s.taken.includes(id)||s.colour[id])return null;const ok=mark('m-'+id,band(p.cod).id===colour);if(ok){s.colour[id]=colour;if(s.taken.every(t=>s.colour[t]))s.page='cause'}return ok},
  cause(i){if(s.page!=='cause'||!CAUSES[i])return null;const ok=mark('cause',CAUSES[i][1]===1);if(ok)s.page='choose';return ok},
  choose(way){if(s.page!=='choose'||!SYSTEMS[way])return null;s.way=way;s.page='support';return true},
  support(id){if(s.page!=='support'||!SUPPORTS.some(x=>x.id===id))return null;s.support=id;s.page='guess';return true},
  guess(i){if(s.page!=='guess'||!CHANGE[i])return null;s.guess=i;s.act=0;s.page='year';return mark('guess',ending(s.way,s.support).change===i)},
  next(){if(s.page!=='year')return null;if(s.act<2)s.act++;else{s.page='end';if(!s.seen.includes(this.end.id))s.seen.push(this.end.id)}return true},
  reason(i){if(s.page!=='end'||s.done)return null;const ok=mark('reason',reasons(this.end)[i]?.[1]===1);if(ok)s.done=true;return ok},
  // The evidence stays; only the decision is made again.
  other(){if(s.page!=='end'||!s.done)return null;Object.assign(s,{page:'choose',way:null,support:null,guess:null,act:0});return true},
  back(){const to={support:'choose',guess:'support'}[s.page];if(!to)return null;if(to==='choose')s.way=null;s.support=null;s.page=to;return true},
  restart(){s=fresh()}}
}
