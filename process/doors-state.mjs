/*
 The way in: three doors after the film, and what stands behind each one. No page code here, so
 the rules can be tested on their own.
*/
export const WAIT='pome-doors',LAST='pome-door';
// The doors come once in each visit, right after the film. ?pintu opens them again. A link to one
// place, a demonstration and the teacher's own checks go straight on.
export function shows({search='',hash='',waiting=false}={}){
 const q=new URLSearchParams(search);if(q.has('pintu'))return true;
 if(['debug','demo','go','easy','film'].some(k=>q.has(k))||hash.length>1)return false;
 return waiting===true
}
// to: a page of its own, or the name of a place on this page (doors.mjs knows how to open it).
export const doors=[
 {id:'murid',name:'Learner|Murid',say:'Answer, do missions and see your result.|Jawab, buat misi dan lihat keputusan anda.',ask:'How do you want to learn?|Bagaimana anda mahu belajar?',ways:[
  {id:'class',name:'My class|Kelas saya',say:'Your teacher gives you a number and a code.|Guru memberi anda nombor dan kod.',to:'./kelas.html'},
  {id:'alone',name:'On my own|Belajar sendiri',say:'Four short steps with two bottles of water.|Empat langkah ringkas dengan dua botol air.',to:'easy'}]},
 {id:'guru',name:'Teacher|Guru',say:'Run a lesson and see how the class is doing.|Jalankan pelajaran dan lihat kemajuan kelas.',ask:'What do you want to do?|Apa yang anda mahu lakukan?',ways:[
  {id:'room',name:'Teacher’s page|Pusat guru',say:'Results, groups and your own activities.|Keputusan, kumpulan dan aktiviti anda sendiri.',to:'./guru.html'},
  {id:'game',name:'Game for the class|Permainan kelas',say:'Teams answer together on the big screen.|Pasukan menjawab serentak pada skrin besar.',to:'./permainan.html'},
  {id:'lesson',name:'40-minute lesson|Pelajaran 40 minit',say:'Five steps with a timer.|Lima langkah dengan pemasa.',to:'lesson'},
  {id:'sample',name:'Try an example class|Cuba kelas contoh',say:'Made-up learners, so you can look around first.|Murid rekaan, supaya anda boleh melihat dahulu.',to:'./guru.html?contoh'}]},
 {id:'teroka',name:'Explore|Teroka',say:'Go straight to the 3D places and the games.|Terus ke tempat 3D dan permainan.',ask:'Where do you want to go?|Anda mahu ke mana?',ways:[
  {id:'plant',name:'Treatment plant|Loji rawatan',say:'Change the plant and watch the water.|Ubah loji dan lihat airnya.',to:'plant'},
  {id:'mill',name:'Palm oil mill|Kilang sawit',say:'See where POME comes from.|Lihat dari mana datangnya POME.',to:'mill'},
  {id:'river',name:'The river|Sungai',say:'Watch oxygen and fish for 14 days.|Lihat oksigen dan ikan selama 14 hari.',to:'river'},
  {id:'arcade',name:'Mill Arcade|Mill Arcade',say:'Ten short games.|Sepuluh permainan pendek.',to:'./arcade.html'}]}
];
export const doorOf=id=>doors.find(d=>d.id===id)||null;
