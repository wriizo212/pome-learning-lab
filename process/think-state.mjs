import {NEEDS} from './compare-needs.mjs?v=lab107';
/*
 "What do you think?": six tasks before the lesson and six after it, two for each goal. The two
 sets ask for the same skill about a different river and a different mill, so remembering an answer
 is not enough. With each answer the learner says how sure they are. No drawing here, so it can be
 tested on its own. Text is 'English|Bahasa Melayu'.
*/
export const KEY='pome-think',TASKS=6,LEVELS=6;
export const SURE=['I do not know yet|Saya belum tahu','Guessing|Meneka','Fairly sure|Agak pasti','Sure|Yakin'];
// What each task is about, in the order they are asked. Tables use these names.
export const SKILLS=[
 {goal:'harm',name:'Oxygen and fish|Oksigen dan ikan'},
 {goal:'harm',name:'Cause and effect|Sebab dan akibat'},
 {goal:'systems',name:'Order of treatment|Turutan rawatan'},
 {goal:'systems',name:'Where the methane is|Tempat metana'},
 {goal:'choose',name:'A system for a mill|Sistem untuk kilang'},
 {goal:'choose',name:'Evidence for a choice|Bukti bagi pilihan'}];
export const WAYS=[
 {name:'Open ponds|Kolam terbuka',pic:'compare-ponds.webp'},
 {name:'Closed tank (UASB)|Tangki tertutup (UASB)',pic:'compare-uasb.webp'},
 {name:'Integrated recovery|Pemulihan bersepadu',pic:'compare-full.webp'}];
// The most of each thing a mill can give, and what it wants back. Same table as the comparison.
const has={cost:0,land:0,staff:0},level=id=>NEEDS.find(n=>n.id===id).level;
export const fits=m=>[0,1,2].filter(w=>Object.keys(has).every(k=>level(k)[w]<=m[k])&&['energy','water'].every(k=>!m[k]||level(k)[w]===3));
const order=(ask,cards,first)=>({kind:'order',ask,cards,first});
export const SETS={
 a:[
  {kind:'levels',pic:'river-a',start:4,way:-1,ask:'A palm oil mill lets POME that is not treated into this river for three days. What happens to the oxygen and the fish?|Sebuah kilang sawit melepaskan POME yang tidak dirawat ke sungai ini selama tiga hari. Apakah yang berlaku kepada oksigen dan ikan?'},
  order('What happens after POME enters the river? Tap the pictures in order.|Apakah yang berlaku selepas POME masuk ke sungai? Tekan gambar mengikut turutan.',[
   ['waste','POME enters the river|POME masuk ke sungai'],['eat','Bacteria eat the waste and multiply|Bakteria memakan sisa itu dan bertambah'],['low','Oxygen in the water goes down|Oksigen dalam air berkurang'],['gasp','Fish cannot get enough air|Ikan tidak cukup udara']],[2,0,3,1]),
  order('POME goes from the mill through these ponds. Tap the pictures in order.|POME mengalir dari kilang melalui kolam ini. Tekan gambar mengikut turutan.',[
   ['trap','Take out oil and solids|Asingkan minyak dan pepejal'],['deep','Deep pond without oxygen|Kolam dalam tanpa oksigen'],['air','Pond with air blown in|Kolam yang diberi udara'],['test','Test the water at the outlet|Uji air di saluran keluar']],[3,1,0,2]),
  {kind:'spot',pic:'ponds',ask:'Where does most methane escape into the air? Tap the place.|Dari manakah paling banyak metana terlepas ke udara? Tekan tempat itu.',right:'deep',spots:[
   ['air','Pond with air|Kolam berudara',.755,.48],['river','River|Sungai',.915,.2],['deep','Deep brown pond|Kolam coklat yang dalam',.225,.48],['mid','Green pond|Kolam hijau',.5,.48]]},
  {kind:'mill',ask:'Which system suits this mill best?|Sistem manakah paling sesuai untuk kilang ini?',mill:{land:1,cost:2,staff:2,energy:true,water:false},right:1,facts:[
   ['Land|Tanah','Very little|Sangat sedikit'],['Money|Wang','Medium|Sederhana'],['Trained staff|Pekerja terlatih','Some|Beberapa orang'],['Electricity from the gas|Elektrik daripada gas','Wanted|Mahu'],['Water to use again|Air guna semula','Not needed|Tidak perlu']]},
  {kind:'facts',way:0,ask:'Another mill chose open ponds. Choose two facts that support this choice.|Sebuah kilang lain memilih kolam terbuka. Pilih dua fakta yang menyokong pilihan itu.',right:['land','cost'],facts:[
   ['clear','The water in the last pond looks clear.|Air di kolam terakhir nampak jernih.'],['land','The mill has a lot of empty land.|Kilang ini ada banyak tanah kosong.'],['gas','Open ponds catch methane for electricity.|Kolam terbuka menangkap metana untuk elektrik.'],['cost','Ponds cost the least to build.|Kolam paling murah untuk dibina.'],['near','The mill next door also has ponds.|Kilang sebelah juga guna kolam.']]}
 ],
 b:[
  {kind:'levels',pic:'river-b',start:2,way:1,ask:'This river was polluted. The mill now treats its water well. What happens to the oxygen and the fish after a few weeks?|Sungai ini pernah tercemar. Kini kilang merawat airnya dengan baik. Apakah yang berlaku kepada oksigen dan ikan selepas beberapa minggu?'},
  order('A food factory lets its wastewater into a river. Tap the pictures in order.|Sebuah kilang makanan melepaskan air sisanya ke sungai. Tekan gambar mengikut turutan.',[
   ['waste','Food waste enters the water|Sisa makanan masuk ke dalam air'],['eat','Bacteria have a lot to eat and multiply|Bakteria mendapat banyak makanan dan bertambah'],['low','The bacteria use up the oxygen|Bakteria menggunakan oksigen dalam air'],['gasp','Fish come to the surface for air|Ikan naik ke permukaan untuk bernafas']],[1,3,0,2]),
  order('POME goes from the mill through these tanks. Tap the pictures in order.|POME mengalir dari kilang melalui tangki ini. Tekan gambar mengikut turutan.',[
   ['inlet','Take out oil and solids|Asingkan minyak dan pepejal'],['tank','Closed tank without oxygen|Tangki tertutup tanpa oksigen'],['aerate','Tank with air blown in|Tangki yang diberi udara'],['sample','Test the water at the outlet|Uji air di ruang keluar']],[2,3,1,0]),
  {kind:'spot',pic:'plant',ask:'Where is methane made and caught? Tap the place.|Di manakah metana terbentuk dan ditangkap? Tekan tempat itu.',right:'tank',spots:[
   ['aerate','Tank with air|Tangki berudara',.53,.56],['inlet','Inlet tank|Tangki masuk',.185,.6],['last','Last tank|Tangki terakhir',.9,.6],['tank','Tall closed tank|Tangki tinggi tertutup',.355,.42]]},
  {kind:'mill',ask:'Which system suits this mill best?|Sistem manakah paling sesuai untuk kilang ini?',mill:{land:2,cost:3,staff:3,energy:true,water:true},right:2,facts:[
   ['Land|Tanah','Medium|Sederhana'],['Money|Wang','A lot|Banyak'],['Trained staff|Pekerja terlatih','Many|Ramai'],['Electricity from the gas|Elektrik daripada gas','Wanted|Mahu'],['Water to use again|Air guna semula','Needed in the dry season|Perlu pada musim kering']]},
  {kind:'facts',way:1,ask:'Another mill chose a closed tank. Choose two facts that support this choice.|Sebuah kilang lain memilih tangki tertutup. Pilih dua fakta yang menyokong pilihan itu.',right:['gas','land'],facts:[
   ['near','The mill next door also has a tank.|Kilang sebelah juga guna tangki.'],['gas','The tank catches methane for electricity.|Tangki menangkap metana untuk elektrik.'],['clear','The water from the tank looks clear.|Air dari tangki nampak jernih.'],['cost','A tank is the cheapest to build.|Tangki paling murah untuk dibina.'],['land','The mill has only a little land.|Kilang ini ada sedikit tanah sahaja.']]}
 ]};
const whole=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
// An answer that could really have been given in this task, or null.
export function clean(t,a){
 if(a===null||a===undefined)return null;
 if(t.kind==='levels')return whole(a.oxygen,0,LEVELS)&&whole(a.fish,0,LEVELS)?{oxygen:a.oxygen,fish:a.fish}:null;
 if(t.kind==='order')return Array.isArray(a)&&a.length===4&&t.cards.every(c=>a.includes(c[0]))?a.slice():null;
 if(t.kind==='spot')return t.spots.some(s=>s[0]===a)?a:null;
 if(t.kind==='mill')return whole(a,0,2)?a:null;
 return Array.isArray(a)&&a.length===2&&a[0]!==a[1]&&a.every(x=>t.facts.some(f=>f[0]===x))?a.slice():null
}
export function isRight(t,a){
 a=clean(t,a);if(a===null)return false;
 if(t.kind==='levels')return ['oxygen','fish'].every(k=>Math.sign(a[k]-t.start)===t.way);
 if(t.kind==='order')return t.cards.every((c,i)=>a[i]===c[0]);
 if(t.kind==='facts')return t.right.every(x=>a.includes(x));
 return a===t.right
}
/* ---------- what is kept ---------- */
// One round: {v,set,at,items:[{a,s}]}. a null means "I do not know yet", and then s is 0.
export function repair(v){
 if(v?.v!==1||!(v.set in SETS)||!Array.isArray(v.items)||v.items.length!==TASKS)return null;
 const items=SETS[v.set].map((t,i)=>{const a=clean(t,v.items[i]?.a),s=v.items[i]?.s;return a===null?{a:null,s:0}:{a,s:whole(s,1,3)?s:1}});
 return {v:1,set:v.set,at:typeof v.at==='string'&&Number.isFinite(Date.parse(v.at))?v.at:null,items}
}
export const marks=r=>r?r.items.map((x,i)=>isRight(SETS[r.set][i],x.a)):null;
export const sures=r=>r?r.items.map(x=>x.s):null;
export const total=r=>r?marks(r).filter(Boolean).length:null;
export function read(store){let v=null;try{v=JSON.parse(store.getItem(KEY))}catch{}return {pre:repair(v?.pre),post:repair(v?.post)}}
export function keep(store,when,round){const all=read(store);all[when]=repair(round);try{store.setItem(KEY,JSON.stringify(all));return true}catch{return false}}
// The shape the report, the class table and the lesson read: totals, and right or not for each task.
export function scores(store){const {pre,post}=read(store);return {pre:total(pre),post:total(post),preA:marks(pre),postA:marks(post)}}
/* ---------- an answer in words ---------- */
const both=(a,join)=>[0,1].map(i=>a.map(t=>t.split('|')[i]).join(join)).join('|');
const moves=n=>n<0?'less|kurang':n>0?'more|bertambah':'the same|sama';
export function inWords(t,a){
 a=clean(t,a);if(a===null)return SURE[0];
 if(t.kind==='levels'){const [oe,om]=moves(a.oxygen-t.start).split('|'),[fe,fm]=moves(a.fish-t.start).split('|');return `Oxygen ${oe}, fish ${fe}|Oksigen ${om}, ikan ${fm}`}
 if(t.kind==='order')return both(a.map(id=>t.cards.find(c=>c[0]===id)[1]),' → ');
 if(t.kind==='spot')return t.spots.find(s=>s[0]===a)[1];
 if(t.kind==='mill')return WAYS[a].name;
 return both(t.facts.filter(f=>a.includes(f[0])).map(f=>f[1]),' ')
}
export const best=t=>t.kind==='levels'?{oxygen:t.start+t.way,fish:t.start+t.way}:t.kind==='order'?t.cards.map(c=>c[0]):t.right;
// One short reason for each task, the same for both sets.
export const WHY=[
 'Bacteria use oxygen while they eat the waste. Without waste, the oxygen comes back first and the fish follow.|Bakteria menggunakan oksigen semasa memakan sisa. Tanpa sisa, oksigen kembali dahulu, kemudian ikan.',
 'The waste is food for bacteria. More bacteria use more oxygen, so less is left for the fish.|Sisa itu makanan bakteria. Lebih banyak bakteria menggunakan lebih banyak oksigen, jadi kurang untuk ikan.',
 'Oil and solids come out first. Bacteria without oxygen break down most of the waste, bacteria with air finish it, then the water is tested.|Minyak dan pepejal diasingkan dahulu. Bakteria tanpa oksigen mengurai kebanyakan sisa, bakteria dengan udara menghabiskannya, kemudian air diuji.',
 'Methane is made where there is no oxygen. An open pond lets it escape. A closed tank catches it.|Metana terbentuk di tempat tanpa oksigen. Kolam terbuka melepaskannya. Tangki tertutup menangkapnya.',
 'Start from what the mill has and needs: land, money, staff, electricity and water.|Mulakan dengan apa yang kilang ada dan perlukan: tanah, wang, pekerja, elektrik dan air.',
 'Good evidence is true and fits this mill. Clear water is not proof that it is clean, and a neighbour’s choice is not a reason.|Bukti yang baik mestilah benar dan sepadan dengan kilang ini. Air jernih bukan bukti ia bersih, dan pilihan jiran bukan alasan.'];
