/*
 Three questions about where POME comes from, asked before the mill and again after it. The first time
 nothing says what was right, so the second time shows what was learned. Text is 'English|Bahasa Melayu'.
 The first answer of each question is the right one; the page mixes them.
*/
export const ASK=[
 {q:'Where does POME start?|Di manakah POME bermula?',a:['In three machines inside the mill|Pada tiga mesin di dalam kilang','In the oil palm plantation|Di ladang kelapa sawit','In the treatment ponds|Di dalam kolam rawatan'],
  why:'Steriliser condensate, oily sludge and wash water meet in the POME tank. The ponds only treat it.|Air kondensat pensteril, enap cemar berminyak dan air cucian bertemu di tangki POME. Kolam hanya merawatnya.'},
 {q:'What makes POME stronger and harder to treat?|Apakah yang menjadikan POME lebih pekat dan lebih sukar dirawat?',a:['Oil that escapes with the sludge|Minyak yang terlepas bersama enap cemar','Kernels that are sold|Isirong yang dijual','Smoke from the boiler|Asap daripada dandang'],
  why:'Every bit of oil left in the water needs a lot of oxygen to break down, so the COD goes up.|Setiap titik minyak yang tinggal di dalam air memerlukan banyak oksigen untuk terurai, jadi nilai COD meningkat.'},
 {q:'What comes back to the mill from integrated recovery?|Apakah yang kembali ke kilang daripada pemulihan bersepadu?',a:['Energy, heat and cleaned water|Tenaga, haba dan air terawat','Only smoke|Asap sahaja','Nothing at all|Tiada apa-apa'],
  why:'Open ponds give nothing back. Integrated recovery returns energy, heat and water, and compost goes to the palms.|Kolam terbuka tidak memulangkan apa-apa. Pemulihan bersepadu memulangkan tenaga, haba dan air, dan kompos dihantar kepada pokok sawit.'}
];
export const KEY='pome.mill.check';
export const read=store=>{try{const v=JSON.parse(store.getItem(KEY)||'{}');return {before:Number.isInteger(v.before)?v.before:null,after:Number.isInteger(v.after)?v.after:null}}catch{return {before:null,after:null}}};
// The first try before the mill stays as it was. The one after it can be done again.
export function save(store,when,right){const v=read(store);if(when==='before'&&v.before!==null)return v;v[when]=right;try{store.setItem(KEY,JSON.stringify(v))}catch{}return v}
// Asked before anything was visited, then after one of the two activities.
export const due=(v,visited)=>!visited?(v.before===null?'before':null):v.after===null?'after':null;
export const mixed=(i,turn)=>[[1,0,2],[2,1,0],[0,2,1]][(i+turn)%3];
export const line=v=>v.before!==null&&v.after!==null?`Before the mill: ${v.before} of 3. After: ${v.after} of 3.|Sebelum kilang: ${v.before} daripada 3. Selepas: ${v.after} daripada 3.`:'';
