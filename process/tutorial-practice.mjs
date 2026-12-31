/*
 The practice tasks of the tutorial: the same kinds of task as in the lesson, about things that
 everybody knows, so no answer of the real tasks is given away. Text is 'English|Bahasa Melayu'.
*/
const order=(ask,cards,first)=>({kind:'order',ask,cards,first});
export const PRACTICE=[
 {kind:'levels',start:3,want:{oxygen:4,fish:5},ask:'Move both sliders. Show a lot of oxygen and ten fish.|Gerakkan kedua-dua gelangsar. Tunjukkan banyak oksigen dan sepuluh ekor ikan.'},
 order('How does an oil palm grow? Tap the pictures in order.|Bagaimanakah pokok sawit membesar? Tekan gambar mengikut turutan.',[
  ['grow-a','A fruit falls on the soil|Buah jatuh ke tanah'],['grow-b','A small plant comes up|Anak pokok tumbuh'],['grow-c','The young palm gets bigger|Pokok muda membesar'],['grow-d','A tall palm with a trunk|Pokok tinggi yang berbatang']],[2,0,3,1]),
 {kind:'spot',pic:'animals',ask:'Where is the snail? Tap the place.|Di manakah siput? Tekan tempat itu.',right:'snail',spots:[
  ['frog','Green animal|Haiwan hijau',.283,.53],['snail','Purple shell|Cangkerang ungu',.612,.385],['crab','Red animal|Haiwan merah',.725,.6],['bird','Blue animal|Haiwan biru',.485,.4]]},
 {kind:'facts',way:0,look:{pic:'process/doors/murid-ws.webp',name:'Your lesson in the POME lab|Pelajaran anda dalam makmal POME'},right:['device','number'],ask:'What do you need for this lesson? Choose two.|Apakah yang anda perlukan untuk pelajaran ini? Pilih dua.',facts:[
  ['coat','A raincoat|Baju hujan'],['device','A phone, a tablet or a computer|Telefon, tablet atau komputer'],['ball','A football|Bola sepak'],['number','Your number in class|Nombor anda dalam kelas'],['fish','A fishing net|Jala ikan']]}
];
export function good(t,a){
 if(!a)return false;if(t.want)return Object.keys(t.want).every(k=>a[k]===t.want[k]);
 if(t.kind==='order')return t.cards.every((c,i)=>a[i]===c[0]);if(t.kind==='facts')return t.right.every(x=>a.includes(x));return a===t.right
}
