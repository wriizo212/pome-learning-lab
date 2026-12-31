/*
 The tutorial for teachers: its eight steps, where each one is in the video, and what is practised
 on the real teacher's page. Only words and numbers here, so they can be tested on their own.
 Text is 'English|Bahasa Melayu'.
*/
export const LENGTH=169.9;
export const STEPS=[
 {id:'open',at:5.4,till:19,name:'Open the teacher’s page|Buka pusat guru',say:'Teacher, then Teacher’s page.|Guru, kemudian Pusat guru.'},
 {id:'make',at:20.9,till:32.7,name:'Make your class|Buat kelas anda',say:'You get a code with four numbers.|Anda mendapat kod empat nombor.',do:'Practise making a class|Latihan membuat kelas'},
 {id:'invite',at:34.6,till:50.6,name:'Bring learners in|Jemput murid masuk',say:'Share the link. Names stay with you.|Kongsi pautan. Nama kekal pada anda.'},
 {id:'watch',at:52.6,till:66.4,name:'Watch while they learn|Perhati semasa mereka belajar',say:'Five parts on every learner’s page.|Lima bahagian pada halaman setiap murid.'},
 {id:'add',at:68.3,till:85.9,name:'Collect the results|Kumpul keputusan',say:'Files or codes, all at once.|Fail atau kod, sekali gus.',do:'Practise adding results|Latihan menambah keputusan'},
 {id:'read',at:87.8,till:107,name:'Read the class|Baca keputusan kelas',say:'The river, the charts and Do this first.|Sungai, graf dan Lakukan ini dahulu.'},
 {id:'help',at:109,till:133.4,name:'Find who needs help|Cari murid yang perlu dibantu',say:'One learner, wrong answers, groups.|Seorang murid, jawapan salah, kumpulan.',do:'Practise finding who needs help|Latihan mencari murid yang perlu dibantu'},
 {id:'reflect',at:135.3,till:163.9,name:'Close with a reflection|Tutup dengan refleksi',say:'Their questions, before and after, then save.|Soalan murid, sebelum dan selepas, kemudian simpan.',do:'Practise the reflection|Latihan sesi refleksi'}
];
export const LESSONS=STEPS.filter(s=>s.do).map(s=>s.id);
// The steps that were practised travel in the address only: ?guru&siap=make,add
export const doneFrom=text=>[...new Set(String(text||'').split(','))].filter(x=>LESSONS.includes(x));
const ticks=done=>[...done].length?'&siap='+[...done].join(','):'';
export const practiceLink=(id,done=[])=>`guru.html?latihan=${id}${ticks(done)}`;
export const videoLink=(id,done=[])=>`tutorial.html?guru&ke=${id}${ticks(done)}`;
