// Nadia's short interview. Every question is answered from two records: the
// learner's own when it is finished, or an example that is labelled as one.
import {scenarios} from './settling-state.mjs?v=lab49';
import {lightCase} from './light-state.mjs?v=lab49';
import {recordCase} from './records-state.mjs?v=lab49';
import {rotate} from './bag.mjs?v=lab55';
export const pairs=[['A','B'],['C','D']],maxTries=3;
const byName=n=>scenarios.find(s=>s.name===n);
export function example(names){
 const {rows}=recordCase(lightCase(...names.map(byName)));
 return {id:null,real:false,names,values:{settle:rows.map(r=>r.end),light:rows.map(r=>r.percent),cod:rows.map(r=>r.cod)},prediction:null}
}
export function fromRecord(record,names){
 if(!record)return example(names);
 const flip=record.names[0]!==names[0],get=s=>flip?record.items[s].values.slice().reverse():record.items[s].values.slice();
 const p=record.items.cod.prediction;
 return {id:record.id,real:true,names,values:{settle:get('settle'),light:get('light'),cod:get('cod')},prediction:names.includes(p)?p:null}
}
const low=v=>v[0]<v[1]?0:1;
export function questions(ev,index){
 const {names,values}=ev,lowest=names[low(values.cod)],clear=1-low(values.light),clearLower=clear===low(values.cod);
 const first=ev.prediction?{
  topic:'predict',line:2,station:'cod',options:[
   {text:'Yes, it matched|Ya, sepadan',ok:ev.prediction===lowest},{text:'No, the other sample was lower|Tidak, sampel satu lagi lebih rendah',ok:ev.prediction!==lowest},
   {text:'The reports cannot show this|Laporan tidak boleh menunjukkannya',ok:false,why:'Both COD numbers are in the record, so you can check.|Kedua-dua nombor COD ada dalam rekod, jadi anda boleh menyemaknya.'}],
  hint:10,note:`You predicted ${ev.prediction}.|Anda meramalkan ${ev.prediction}.`
 }:{
  topic:'predict',line:3,station:'cod',options:[...names.map(n=>({text:`Sample ${n}|Sampel ${n}`,ok:n===lowest})),{text:'We cannot tell|Tidak dapat dipastikan',ok:false,why:'Both COD numbers are in the record, so you can compare them.|Kedua-dua nombor COD ada dalam rekod, jadi anda boleh membandingkannya.'}],hint:10
 };
 first.explain=`COD ${names[0]} = ${values.cod[0]}, ${names[1]} = ${values.cod[1]} mg O₂/L. ${lowest} was lower.|COD ${names[0]} = ${values.cod[0]}, ${names[1]} = ${values.cod[1]} mg O₂/L. ${lowest} lebih rendah.`;
 const c=names[clear],d=names[1-clear];
 const read={topic:'read',line:index?5:4,station:'light',hint:11,options:[
   {text:'Its COD was higher|CODnya lebih tinggi',ok:!clearLower,why:'Check the COD row again.|Semak baris COD semula.'},
   {text:'Its COD was lower|CODnya lebih rendah',ok:clearLower,why:'Check the COD row again.|Semak baris COD semula.'},
   {text:'Its COD must equal its light reading|CODnya mesti sama dengan bacaan cahaya',ok:false,why:'They are two tests with different units.|Itu dua ujian dengan unit yang berbeza.'}],
  explain:`${c}: ${values.light[clear]}% light, COD ${values.cod[clear]}. ${d}: ${values.light[1-clear]}% light, COD ${values.cod[1-clear]}.|${c}: cahaya ${values.light[clear]}%, COD ${values.cod[clear]}. ${d}: cahaya ${values.light[1-clear]}%, COD ${values.cod[1-clear]}.`};
 const limit=index?{topic:'limit',line:7,station:'cod',hint:12,options:[
   {text:'C was lower than D in this practice pair|C lebih rendah daripada D dalam pasangan latihan ini',ok:true},
   {text:'Clear water always has low COD|Air jernih sentiasa mempunyai COD rendah',ok:false,why:'A and B showed the opposite.|A dan B menunjukkan sebaliknya.'},
   {text:'C is safe to discharge|C selamat untuk dilepaskan',ok:false,why:'No discharge limit or other test was used here.|Tiada had pelepasan atau ujian lain digunakan di sini.'}],
  explain:'We can compare these two samples. We cannot make a rule for every sample, or say that C is safe.|Kita boleh membandingkan dua sampel ini. Kita tidak boleh membuat peraturan untuk semua sampel, atau mengatakan C selamat.'
 }:{topic:'limit',line:6,station:'cod',hint:12,options:[
   {text:'It is not always true|Itu tidak sentiasa benar',ok:true},
   {text:'It is proven true|Itu terbukti benar',ok:false,why:'B was clearer, but which one had the higher COD?|B lebih jernih, tetapi yang mana mempunyai COD lebih tinggi?'},
   {text:'Clear water always has high COD|Air jernih sentiasa mempunyai COD tinggi',ok:false,why:'One pair cannot give a rule for every sample.|Satu pasangan tidak boleh memberi peraturan untuk semua sampel.'}],
  explain:'B was clearer and had higher COD, so the statement is not always true.|B lebih jernih tetapi CODnya lebih tinggi, jadi kenyataan itu tidak sentiasa benar.'};
 return [first,read,limit].map((q,i)=>({...q,key:names.join('')+'-'+q.topic,names,options:rotate(q.options,(i+index)%3)}))
}
export const topicNames={
 predict:'Checking a prediction|Menyemak ramalan',read:'Reading two tests|Membaca dua ujian',limit:'Limits of a conclusion|Batas kesimpulan'
};
export function createViva(records){
 const evidence=pairs.map((names,i)=>fromRecord(records?.[i]??null,names)),list=evidence.flatMap((e,i)=>questions(e,i));
 const results=[];let at=0,tries=0;
 return {
  evidence,list,get index(){return at},get question(){return list[at]},get tries(){return tries},get done(){return at>=list.length},results,
  // Wrong answers bring a hint, then a clearer one, then the explanation.
  answer(n){
   const q=list[at],o=q?.options[n];if(!o)return null;
   if(o.ok){results.push({key:q.key,topic:q.topic,names:q.names,station:q.station,clear:tries<2,tries});at++;tries=0;return {state:'right',question:q}}
   tries++;
   if(tries<maxTries)return {state:'hint',level:tries,line:tries===1?9:q.hint,why:o.why??'',question:q};
   results.push({key:q.key,topic:q.topic,names:q.names,station:q.station,clear:false,tries});at++;tries=0;return {state:'explain',line:13,question:q}
  },
  summary(){
   const strong=Object.keys(topicNames).filter(t=>{const r=results.filter(x=>x.topic===t);return r.length&&r.every(x=>x.clear)});
   const seen=new Set(),again=results.filter(r=>!r.clear).filter(r=>{const k=r.names.join('')+r.station;return seen.has(k)?false:seen.add(k)}).map(({names,station})=>({names,station}));
   return {clear:results.filter(r=>r.clear).length,of:list.length,strong,again}
  }
 }
}
