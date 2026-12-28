/*
 Three goals, one way of counting. A goal is reached after three different activities that the
 learner passed; everything already saved counts. Nothing is added up along the way, so doing an
 activity twice never counts twice. Text is 'English|Bahasa Melayu'.
*/
export const NEED=3;
export const SHORT={harm:'Harm to the river|Kesan kepada sungai',systems:'How the systems work|Cara sistem berfungsi',choose:'Choose with reasons|Pilih dengan alasan'};
// One word each, for a narrow phone.
export const WORD={harm:'River|Sungai',systems:'Systems|Sistem',choose:'Choice|Pilihan'};
// "Done when": the end of every activity, in one short line.
export const UNTIL={
 clues:'you answer 5 clues|anda menjawab 5 petunjuk',
 days:'you make 3 predictions and see the river change|anda buat 3 ramalan dan lihat sungai berubah',
 lab:'you finish three readings with their units|anda siapkan tiga bacaan dengan unitnya',
 trust:'you check the ticket, the instrument and the records|anda semak tiket, alat dan rekod',
 incident:'you find 3 pieces of evidence and choose the cause|anda jumpa 3 bukti dan pilih puncanya',
 courier:'you deliver the samples and answer 1 question|anda hantar sampel dan jawab 1 soalan',
 rescue:'the storm ends and you answer 1 question|ribut berakhir dan anda jawab 1 soalan',
 tour:'you see 8 steps and answer 3 questions|anda lihat 8 langkah dan jawab 3 soalan',
 recovery:'you follow the resources and answer 2 questions|anda jejak sumber dan jawab 2 soalan',
 'trail-ponds':'you visit every stop and answer its question|anda singgah di semua hentian dan jawab soalannya',
 'trail-reactor':'you visit every stop and answer its question|anda singgah di semua hentian dan jawab soalannya',
 'trail-arcade':'you visit every stop and answer its question|anda singgah di semua hentian dan jawab soalannya',
 treated:'you compare the water before and after treatment|anda banding air sebelum dan selepas rawatan',
 shift:'you solve two cases|anda selesaikan dua kes',
 adventure:'you finish the trip and answer 3 questions|anda tamatkan perjalanan dan jawab 3 soalan',
 millshift:'you finish seven jobs in the mill|anda siapkan tujuh kerja di kilang',
 bunch:'you follow one bunch through 8 stations|anda ikut satu tandan melalui 8 stesen',
 flow:'you follow the water and the gas, then answer 1 question|anda ikut air dan gas, kemudian jawab 1 soalan',
 train:'the plant runs and you answer 1 question|loji berjalan dan anda jawab 1 soalan',
 biogas:'the shift ends and you answer 1 question|syif tamat dan anda jawab 1 soalan',
 sorter:'you sort nine things and answer 1 question|anda asingkan sembilan benda dan jawab 1 soalan',
 leak:'you stop three leaks and answer 1 question|anda hentikan tiga kebocoran dan jawab 1 soalan',
 arena:'you answer 10 questions|anda menjawab 10 soalan',
 versus:'you make 5 predictions and see the results|anda buat 5 ramalan dan lihat keputusannya',
 live:'you make 3 predictions and see the 3D picture answer|anda buat 3 ramalan dan gambar 3D menjawabnya',
 runs:'you save 3 runs and answer 1 question|anda simpan 3 larian dan jawab 1 soalan',
 conclude:'your claim, two runs and a reason fit together|dakwaan, dua larian dan sebab anda sepadan',
 evidence:'you judge every claim and answer 1 question|anda nilai setiap dakwaan dan jawab 1 soalan',
 manager:'three years pass and you answer 1 question|tiga tahun berlalu dan anda jawab 1 soalan',
 viva:'you explain what your results show and cannot show|anda terangkan apa yang keputusan anda tunjukkan dan tidak',
 river:'you see what your choice does to the river|anda melihat kesan pilihan anda kepada sungai',
 case:'you finish the four parts and read your report|anda siapkan empat babak dan baca laporan anda',
 meeting:'you answer the manager, the resident and the engineer|anda menjawab pengurus, penduduk dan jurutera',
 decision:'your answer has a choice, two reasons, one problem and one condition|jawapan anda ada pilihan, dua sebab, satu masalah dan satu syarat'
};
// Which activity is offered first for each goal: short and easy ones before long ones.
export const ORDER={
 harm:['clues','days','courier','incident','millshift','leak','rescue','lab','trust'],
 systems:['live','bunch','sorter','tour','train','flow','recovery','trail-ponds','biogas','trail-reactor','arena','trail-arcade','treated','shift','adventure'],
 choose:['versus','runs','conclude','meeting','manager','evidence','decision','viva','river','case']
};
// The core: the first three of each goal. They are enough to reach all three goals.
export const CORE=Object.fromEntries(Object.entries(ORDER).map(([k,v])=>[k,v.slice(0,NEED)]));
export const isCore=id=>Object.values(CORE).some(l=>l.includes(id));
// The closing mission, offered when all three goals are reached. It can be opened at any time.
export const FINALE='case';
export const passed=r=>!!r&&r.of>0&&r.last/r.of>=.6;
// list: shown(store) from proof.mjs. goals: align.mjs, in their order.
export function standing(list,goals){
 return goals.map(g=>{const mine=list.filter(a=>a.goal===g.id),have=mine.filter(a=>passed(a.result)).length;return{id:g.id,goal:g.goal,have:Math.min(NEED,have),passed:have,done:have>=NEED,mine}})
}
// The weakest goal decides, then the first activity of it that is not passed yet.
export function advise(list,goals){
 const open=standing(list,goals).filter(g=>!g.done);if(!open.length){const last=list.find(a=>a.id===FINALE);return last&&!passed(last.result)?last:null}
 const g=open.reduce((a,b)=>b.have<a.have?b:a),left=ORDER[g.id].map(id=>g.mine.find(a=>a.id===id)).filter(a=>a&&!passed(a.result));
 return left.find(a=>!a.result)||left[0]||null
}
