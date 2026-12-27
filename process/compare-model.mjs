/*
 The numbers behind the comparison picture. They use the simulator's own teaching model, so a run
 saved with the start settings gives the same answer here.
*/
export const START={cod:50000,capture:90,reuse:50};
export const MILLS=[{id:'small',flow:100,name:'Small mill|Kilang kecil'},{id:'medium',flow:300,name:'Medium mill|Kilang sederhana'},{id:'large',flow:800,name:'Large mill|Kilang besar'}];
export const WAYS=[{id:0,key:'ponds',name:'Conventional ponds|Kolam konvensional'},{id:1,key:'uasb',name:'UASB + biogas|UASB + biogas'},{id:2,key:'full',name:'Integrated recovery|Pemulihan bersepadu'}];
export function outcome(way,flow,{cod,capture,reuse}=START){
 const residual=cod*(1-[.9,.95,.98][way]);
 return{residual,left:flow*residual/1000,gas:way?flow*cod/1000*.7*.25*capture/100:0,water:way===2?flow*reuse/100:0}
}
export const MEASURES=[
 {id:'left',unit:'kg COD/day|kg COD/hari',name:'Pollution still leaving|Pencemar yang masih keluar',best:'Shorter is better|Lebih pendek lebih baik',max:4000},
 {id:'gas',unit:'m³/day|m³/hari',name:'Methane caught for energy|Metana ditangkap untuk tenaga',best:'Longer is better|Lebih panjang lebih baik',max:6300},
 {id:'water',unit:'m³/day|m³/hari',name:'Water used again|Air diguna semula',best:'Longer is better|Lebih panjang lebih baik',max:400}];
export const RUN_MEASURES=[
 {id:'residual',unit:'mg/L',name:'COD in the water leaving|COD dalam air keluar',best:'Shorter is better|Lebih pendek lebih baik'},
 MEASURES[1],MEASURES[2]];
// What is different from the run before. One change is a fair test.
const CHANGE=[['scenario','mill size|saiz kilang'],['pathway','treatment|cara rawatan'],['flow','POME flow|aliran POME'],['cod','dirtiness (COD)|kekotoran (COD)'],['capture','methane capture|tangkapan metana'],['reuse','water reuse|guna semula air']];
const differ=(a,b)=>a?CHANGE.filter(([k])=>a[k]!==b[k]&&!(k==='flow'&&a.scenario!==b.scenario)&&!((k==='capture'||k==='reuse')&&a.pathway!==b.pathway)):[];
export const changes=(a,b)=>differ(a,b).map(([,n])=>n);
export const changedKeys=(a,b)=>differ(a,b).map(([k])=>k);
// A sentence made from a saved run is evidence, not yet a reason: the answer check reads only the learner's own words.
export const evidenceLine=/(?:In run|Dalam percubaan) \d+,[^.]*\.\s?/g;
export const wayOf=name=>/UASB/i.test(name)?1:/Integrated/i.test(name)?2:0;
