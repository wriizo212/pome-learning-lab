/*
 Proof of learning. Every activity has one goal and one check, and the result of the check is
 kept: how many answers were right the first time ever, and how many the last time. Most
 checks were already part of the activity. The games and the saved runs get one question.
 Nothing is estimated: an activity that was not tried has no result. Text is 'English|Bahasa Melayu'.
*/
import {gather} from './skills.mjs?v=lab75';
export const KEY='pome.proof.v1';
const count=(v,of)=>Number.isInteger(v)&&v>=0&&v<=of;
const good=r=>!!r&&Number.isInteger(r.of)&&r.of>0&&r.of<=20&&count(r.first,r.of)&&count(r.last,r.of)&&Number.isInteger(r.runs)&&r.runs>0;
export function read(store){
 let v=null;try{v=JSON.parse(store.getItem(KEY))}catch{}
 const out={};if(v?.v===1&&v.done&&typeof v.done==='object')for(const a of activities)if(good(v.done[a.id])){const {first,last,of,runs}=v.done[a.id];out[a.id]={first,last,of,runs}}
 return out
}
// The first result is never replaced, so practice does not hide where the learner began.
export function record(store,id,right,of,again=false){
 if(!activities.some(a=>a.id===id)||!(of>0)||!count(right,of))return null;
 const done=read(store),old=done[id]?.of===of?done[id]:null;
 done[id]=old?{...old,last:right,runs:old.runs+(again?0:1)}:{first:right,last:right,of,runs:1};
 try{store.setItem(KEY,JSON.stringify({v:1,done}));return done[id]}catch{return null}
}
const game=(id,goal,name,q,a,why)=>({id,goal,name,place:'arcade',check:{q,a,why}});
/* place: where it is. tasks: results already kept by the lab, the incidents and Field Shift.
   ask: what the check asks, for the teacher. The first answer of a check is the right one. */
export const activities=[
 {id:'clues',goal:'harm',place:'ponds',name:'Water clues|Petunjuk air',ask:'Five clues: where is it, and which test can confirm it?|Lima petunjuk: di manakah ia, dan ujian manakah dapat mengesahkannya?'},
 {id:'days',goal:'harm',place:'river',name:'The river over 14 days|Sungai selama 14 hari',ask:'Three predictions: what goes first, what comes back last, and why one river recovers better.|Tiga ramalan: apa yang hilang dahulu, apa yang pulih paling akhir, dan mengapa satu sungai pulih lebih baik.'},
 {id:'lab',goal:'harm',place:'lab',name:'Stations 08 to 10|Stesen 08 hingga 10',tasks:['08','09','10'],ask:'Read three tests with the right unit.|Baca tiga ujian dengan unit yang betul.'},
 {id:'trust',goal:'harm',place:'lab',name:'Stations 07, 11 and 12|Stesen 07, 11 dan 12',tasks:['07','11','12'],ask:'Can this sample, instrument and record be trusted?|Bolehkah sampel, alat dan rekod ini dipercayai?'},
 {id:'incident',goal:'harm',place:'incident',name:'Investigate an incident|Siasat kejadian',tasks:['ponds-brown-outlet','uasb-less-gas','recovery-salty-water'].flatMap(c=>[c+':unit',c+':evidence',c+':sure']),ask:'Three cases: unit, evidence and how sure you are.|Tiga kes: unit, bukti dan tahap keyakinan.'},
 game('courier','harm','Sample Courier|Penghantar Sampel','A bottle label says only “water”. Why is its result not useful?|Label botol hanya tertulis “air”. Mengapa keputusannya tidak berguna?',
  [['We do not know where and when the sample was taken|Kita tidak tahu tempat dan masa sampel diambil'],['That water must be dirty|Air itu mesti kotor','A label does not tell us how clean the water is.|Label tidak memberitahu kebersihan air itu.'],['The lab cannot test it|Makmal tidak boleh mengujinya','The lab can test it, but we would not know which water the number is about.|Makmal boleh mengujinya, tetapi kita tidak tahu nombor itu tentang air yang mana.']],
  'A number only helps when we know its place and time.|Nombor hanya berguna apabila kita tahu tempat dan masanya.'),
 game('leak','harm','Oil Detective|Detektif Minyak','A jar shows 4 mm of oil. Is that too much?|Satu balang menunjukkan 4 mm minyak. Adakah itu terlalu banyak?',
  [['I must compare it with a normal day|Saya mesti membandingkannya dengan hari biasa'],['Yes, any oil is a leak|Ya, sebarang minyak ialah kebocoran','Sludge always carries a little oil. Only a change from normal shows a leak.|Enap cemar sentiasa membawa sedikit minyak. Hanya perubahan daripada biasa menunjukkan kebocoran.'],['No, 4 mm is a small number|Tidak, 4 mm ialah nombor kecil','For wash water, which should have none, even 3 mm is a leak.|Bagi air cucian yang sepatutnya tiada minyak, 3 mm pun ialah kebocoran.']],
  'A number means little alone. Compare it with a normal day at the same place.|Satu nombor sahaja tidak bermakna. Bandingkan dengan hari biasa di tempat yang sama.'),
 game('rescue','harm','POME Rescue|Selamatkan POME','A pond is almost full in a storm. Why must its water be held back?|Kolam hampir penuh ketika ribut. Mengapa airnya perlu ditahan?',
  [['So raw POME does not use up the oxygen in the river|Supaya POME mentah tidak menghabiskan oksigen dalam sungai'],['So rainwater is not wasted|Supaya air hujan tidak terbuang','The problem is the raw POME that flows out with the rain.|Masalahnya ialah POME mentah yang mengalir keluar bersama air hujan.'],['So the pond stays full|Supaya kolam sentiasa penuh','A full pond overflows more easily.|Kolam yang penuh lebih mudah melimpah.']],
  'Bacteria use oxygen to break the waste down. Fish need that oxygen.|Bakteria menggunakan oksigen untuk menguraikan sisa. Ikan memerlukan oksigen itu.'),
 {id:'tour',goal:'systems',place:'plant',name:'Step by step in the UASB plant|Langkah demi langkah di loji UASB',ask:'Three questions about water, gas and air in the tanks.|Tiga soalan tentang air, gas dan udara di dalam tangki.'},
 {id:'recovery',goal:'systems',place:'whole',name:'Follow the resources|Jejak sumber',ask:'Two questions: count each resource only once.|Dua soalan: kira setiap sumber sekali sahaja.'},
 {id:'millshift',goal:'harm',place:'mill',name:'One shift in the mill|Satu syif di kilang',ask:'Seven jobs: which mistakes make the POME stronger?|Tujuh kerja: kesilapan manakah menjadikan POME lebih pekat?'},
 {id:'bunch',goal:'systems',place:'mill',name:'Follow one bunch|Ikut satu tandan',ask:'Eight stations in the mill: what comes out, and which part becomes POME?|Lapan stesen di kilang: apakah yang keluar, dan bahagian manakah menjadi POME?'},
 {id:'trail-ponds',goal:'systems',place:'ponds',name:'POME trail at the ponds|Jejak POME di kolam',ask:'One question at every stop.|Satu soalan di setiap hentian.'},
 {id:'trail-reactor',goal:'systems',place:'plant',name:'POME trail at the plant|Jejak POME di loji',ask:'One question at every stop.|Satu soalan di setiap hentian.'},
 {id:'trail-arcade',goal:'systems',place:'arcade',name:'POME trail in the Arcade|Jejak POME di Arcade',ask:'One question at every stop.|Satu soalan di setiap hentian.'},
 {id:'treated',goal:'systems',place:'lab',name:'Station 13: before and after|Stesen 13: sebelum dan selepas',tasks:['13'],ask:'How much did the treatment change?|Berapa banyakkah perubahan selepas rawatan?'},
 {id:'shift',goal:'systems',place:'plant',name:'Field Shift|Field Shift',tasks:['shift:1','shift:2'],ask:'Two cases: find the cause from the crew and the readings.|Dua kes: cari punca daripada kru dan bacaan.'},
 {id:'adventure',goal:'systems',place:'plant',name:'Adventure with Mira|Pengembaraan bersama Mira',ask:'Three questions at the end of the trip.|Tiga soalan di akhir perjalanan.'},
 game('flow','systems','Flow Tracker|Penjejak Aliran','Where does the biogas go after the digester?|Ke manakah biogas pergi selepas pencerna?',
  [['To the gas engine, to make electricity|Ke enjin gas, untuk menghasilkan elektrik'],['To the river, with the water|Ke sungai, bersama air','Treated water goes to the river. The gas has its own pipe.|Air terawat pergi ke sungai. Gas mempunyai paipnya sendiri.'],['To the compost yard|Ke kawasan kompos','That is where the sludge goes.|Di situlah enap cemar dihantar.']],
  'Treatment splits POME into water, gas and sludge. Each one has its own path.|Rawatan mengasingkan POME kepada air, gas dan enap cemar. Setiap satu ada laluannya sendiri.'),
 game('sorter','systems','Nothing Wasted|Tiada yang Terbuang','Which of these becomes POME?|Yang manakah menjadi POME?',
  [['Condensate from the steriliser|Air kondensat daripada pensteril'],['Empty bunches|Tandan kosong','They are solid and go back to the plantation to cover the soil.|Ia pepejal dan kembali ke ladang untuk menutup tanah.'],['Dry fibre|Serat kering','It is burnt in the boiler to make steam.|Ia dibakar di dalam dandang untuk menghasilkan stim.']],
  'POME is the dirty water: condensate, sludge and wash water.|POME ialah air kotor: air kondensat, enap cemar dan air cucian.'),
 game('train','systems','Build the Treatment Train|Bina Turutan Rawatan','Why does the closed digester come before the tank with air bubbles?|Mengapa pencerna tertutup diletakkan sebelum tangki berbuih udara?',
  [['It removes most of the waste, then air cleans what is left|Ia membuang kebanyakan sisa, kemudian udara membersihkan bakinya'],['Air is needed to cool the POME|Udara diperlukan untuk menyejukkan POME','Cooling comes earlier. The air gives bacteria oxygen.|Penyejukan dibuat lebih awal. Udara memberi oksigen kepada bakteria.'],['The order does not matter|Turutannya tidak penting','The other way round, the tank with air would get too much waste.|Jika diterbalikkan, tangki berudara menerima terlalu banyak sisa.']],
  'Heavy work without air first, then polishing with air.|Kerja berat tanpa udara dahulu, kemudian penggilapan dengan udara.'),
 game('biogas','systems','Biogas Mission|Misi Biogas','Biogas contains some H₂S. What must happen before it reaches the engine?|Biogas mengandungi sedikit H₂S. Apakah yang perlu dibuat sebelum ia masuk ke enjin?',
  [['Clean the gas to take out the H₂S|Bersihkan gas untuk membuang H₂S'],['Heat the gas|Panaskan gas itu','Heat does not take out the H₂S. It would still damage the engine.|Haba tidak membuang H₂S. Ia masih merosakkan enjin.'],['Let the gas out into the air|Lepaskan gas itu ke udara','That wastes the energy, and methane is a strong greenhouse gas.|Itu membazirkan tenaga, dan metana ialah gas rumah hijau yang kuat.']],
  'H₂S eats away metal, so the gas is cleaned first.|H₂S mengakis logam, jadi gas dibersihkan dahulu.'),
 {id:'arena',goal:'systems',place:'arcade',name:'Quiz Arena|Arena Kuiz',ask:'Ten questions. The score is the answers that were right first time.|Sepuluh soalan. Skor ialah jawapan yang betul pada cubaan pertama.'},
 {id:'versus',goal:'choose',place:'plant',name:'Compare two systems|Banding dua sistem',ask:'Five predictions: gas, land, time, rain and cost.|Lima ramalan: gas, tanah, masa, hujan dan kos.'},
 {id:'live',goal:'systems',place:'design',name:'Predict, then look|Ramal, kemudian lihat',ask:'Three predictions. The slider moves and the 3D picture answers.|Tiga ramalan. Gelangsar bergerak dan gambar 3D menjawab.'},
 {id:'runs',goal:'choose',place:'design',name:'Save three runs|Simpan tiga larian',check:{q:'You change the flow and the COD together, and the result changes. What can you say?|Anda menukar aliran dan COD serentak, lalu keputusannya berubah. Apakah yang boleh anda kata?',
  a:[['I cannot tell which change caused it|Saya tidak tahu perubahan mana puncanya'],['The COD caused it|COD ialah puncanya','It could be, but the flow changed too.|Mungkin, tetapi aliran juga berubah.'],['The flow caused it|Aliran ialah puncanya','It could be, but the COD changed too.|Mungkin, tetapi COD juga berubah.']],
  why:'Change one thing at a time. Then the cause is clear.|Ubah satu perkara pada satu masa. Barulah puncanya jelas.'}},
 {id:'case',goal:'choose',place:'river',name:'One case, four parts|Satu kes, empat babak',ask:'Predict, find the cause, give two true reasons and expect the effect of the own choice.|Ramal, cari punca, beri dua sebab yang benar dan jangka kesan pilihan sendiri.'},
 {id:'conclude',goal:'choose',place:'design',name:'Write a conclusion|Tulis kesimpulan',ask:'A claim, two of your own runs that prove it, and a reason. The teacher reads the reason.|Satu dakwaan, dua larian anda sendiri sebagai bukti, dan satu sebab. Guru membaca sebabnya.'},
 game('evidence','choose','Evidence Match|Padanan Bukti','Claim: “This river is safe.” The slip is about water in the digester. What do you decide?|Dakwaan: “Sungai ini selamat.” Slip pula tentang air di dalam pencerna. Apakah keputusan anda?',
  [['This claim has no evidence yet|Dakwaan ini belum ada bukti'],['Accept it, because the slip has a number|Terima, kerana slip itu ada nombor','That number is about another place.|Nombor itu tentang tempat lain.'],['Reject it, the river must be dirty|Tolak, sungai itu mesti kotor','We have no evidence for that either.|Kita juga belum ada bukti untuk itu.']],
  'Evidence must be about the same thing as the claim.|Bukti mesti tentang perkara yang sama dengan dakwaan.'),
 game('manager','choose','POME Manager Challenge|Cabaran Pengurus POME','You recommend one system to a mill. What must you say besides your reasons?|Anda mencadangkan satu sistem kepada kilang. Selain sebab, apakah yang perlu anda nyatakan?',
  [['One problem that remains and what the mill must do first|Satu masalah yang tinggal dan perkara yang kilang perlu buat dahulu'],['Only the price|Harganya sahaja','Cost matters, but so do the river, the climate and the workers.|Kos penting, tetapi sungai, iklim dan pekerja juga penting.'],['That it has no weakness|Bahawa ia tiada kelemahan','Every system gives up something.|Setiap sistem ada kekurangannya.']],
  'An honest recommendation gives reasons, one problem and one condition.|Cadangan yang jujur memberi sebab, satu masalah dan satu syarat.'),
 {id:'viva',goal:'choose',place:'lab',name:'Station 14: explain to Nadia|Stesen 14: terangkan kepada Nadia',tasks:['14'],ask:'What do your results show, and what can they not show?|Apakah yang ditunjukkan oleh keputusan anda, dan apa yang tidak?'},
 {id:'river',goal:'choose',place:'ponds',name:'Big case: save the river|Kes besar: selamatkan sungai',ask:'Seven answers: where to sample, three colours, the cause, a prediction and the evidence.|Tujuh jawapan: tempat sampel, tiga warna, punca, ramalan dan bukti.'},
 {id:'meeting',goal:'choose',place:'decide',name:'Meeting at the mill|Mesyuarat di kilang',ask:'Three people ask about your choice. The score is the questions answered at the first try.|Tiga orang bertanya tentang pilihan anda. Skor ialah soalan yang dijawab pada cubaan pertama.'},
 {id:'decision',goal:'choose',place:'decide',name:'Your decision for the mill manager|Keputusan anda untuk pengurus kilang',read:true,ask:'A choice, two reasons, one problem, one condition. The teacher reads the reasons.|Satu pilihan, dua sebab, satu masalah, satu syarat. Guru membaca sebabnya.'}
];
export const places={mill:'Palm oil mill|Kilang sawit',river:'3D river|Sungai 3D',ponds:'3D ponds|Kolam 3D',plant:'3D plant|Loji 3D',whole:'3D plant, Integrated recovery|Loji 3D, Pemulihan bersepadu',lab:'Lab|Makmal',incident:'Any 3D model|Mana-mana model 3D',design:'Design your scenario|Reka senario',arcade:'Mill Arcade|Mill Arcade',decide:'Your decision|Keputusan anda'};
export const question=a=>a.check?.q||a.ask;
// What this learner has shown for each activity. null: not tried yet.
export function shown(store){
 const kept=read(store);let lab={};try{lab=gather(store)}catch{}
 return activities.map(a=>{
  if(!a.tasks)return {...pickOut(a),result:kept[a.id]||null};
  const v=a.tasks.map(t=>lab[t]).filter(Boolean);
  return {...pickOut(a),result:v.length?{first:v.filter(x=>x==='first').length,last:v.length,of:a.tasks.length,runs:1}:null}
 })
}
const pickOut=({id,goal,name,place,read:teacher})=>({id,goal,name,place,teacher:!!teacher});
