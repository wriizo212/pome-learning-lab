/*
 The opening film, "One drop": when it is shown, its chapters, the 3D place behind each part
 and three questions. No page code here, so the rules can be tested on their own.
*/
export const PASSED='pome-film-passed',SEEN='pome-film-seen',LENGTH=120;
// Everybody who opens the site meets the film first, once in each visit. A link to one place, a
// demonstration, the teacher's own checks and a learner in the middle of a lab test go straight on.
export function shows({search='',hash='',passed=false,step=null}={}){
 const q=new URLSearchParams(search);if(q.has('film'))return true;
 if(['debug','demo','go','easy','pintu'].some(k=>q.has(k))||hash.length>1)return false;
 return !passed&&step!==2
}
// to: the real 3D place shown in that part. mill = a station from 1 to 8, way = a treatment pathway.
export const chapters=[
 {at:0,name:'One drop|Setitis air'},
 {at:13,name:'The mill|Kilang'},
 {at:36,name:'What is POME?|Apakah POME?'},
 {at:51.4,name:'Harm to the river|Kesan pada sungai'},
 {at:67.2,name:'Harm to the climate|Kesan pada iklim'},
 {at:81.8,name:'Three ways to treat it|Tiga cara rawatan'},
 {at:106.6,name:'Our project|Projek kami'}
];
export const places=[
 {from:16.2,till:21.6,to:{mill:1},say:'Open the mill in 3D|Buka kilang dalam 3D'},
 {from:21.6,till:24.1,to:{mill:2},say:'Open the steriliser in 3D|Buka pensteril dalam 3D'},
 {from:24.1,till:25.2,to:{mill:4},say:'Open the press in 3D|Buka mesin tekan dalam 3D'},
 {from:25.2,till:27.6,to:{mill:5},say:'Open the oil tank in 3D|Buka tangki minyak dalam 3D'},
 {from:27.6,till:51.4,to:{mill:8},say:'Open the POME tank in 3D|Buka tangki POME dalam 3D'},
 {from:51.4,till:67.2,to:{river:true},say:'Open the river in 3D|Buka sungai dalam 3D'},
 {from:67.2,till:81.8,to:{way:0},say:'Open the ponds in 3D|Buka kolam dalam 3D'},
 {from:86.6,till:92.8,to:{way:0},say:'Open the ponds in 3D|Buka kolam dalam 3D'},
 {from:92.8,till:100.2,to:{way:1},say:'Open the closed tank in 3D|Buka tangki tertutup dalam 3D'},
 {from:100.2,till:106.6,to:{way:2},say:'Open the full system in 3D|Buka sistem penuh dalam 3D'}
];
export const placeAt=t=>places.find(p=>t>=p.from&&t<p.till)||null;
export const chapterAt=t=>{let i=0;while(i<chapters.length-1&&t>=chapters[i+1].at)i++;return i};
// back: where the answer is shown in the film.
export const asks=[
 {at:35.3,back:21.6,q:'Where does POME come from?|Dari manakah datangnya POME?',
  a:[['The river beside the mill|Sungai di sebelah kilang'],['The work inside the mill|Kerja di dalam kilang',1],['Rain on the oil palm trees|Hujan pada pokok sawit']],
  yes:'Yes. Steam water, oil tank sludge and wash water leave the mill together.|Betul. Air stim, enap cemar tangki minyak dan air basuhan keluar dari kilang bersama-sama.',
  no:'Not that one. Look at the three coloured pipes again.|Bukan yang itu. Lihat semula tiga paip berwarna.'},
 {at:66.3,back:55.2,q:'Why could the fish not breathe?|Mengapakah ikan tidak dapat bernafas?',
  a:[['Microbes used up the oxygen|Mikrob menghabiskan oksigen',1],['The water became too brown|Air menjadi terlalu perang'],['The fish ate the waste|Ikan memakan sisa itu']],
  yes:'Yes. More waste means more feeding, and less oxygen for the fish.|Betul. Lebih banyak sisa bermaksud mikrob lebih banyak makan, dan oksigen untuk ikan berkurang.',
  no:'Not that one. Watch the oxygen bar again.|Bukan yang itu. Lihat semula bar oksigen.'},
 {at:105.9,back:86.6,q:'Which way lets the gas escape into the air?|Cara manakah membiarkan gas terlepas ke udara?',
  a:[['Open ponds|Kolam terbuka',1],['The closed tank|Tangki tertutup'],['The full system with membranes|Sistem penuh dengan membran']],
  yes:'Yes. Open ponds are simple, but nothing covers them to catch the gas.|Betul. Kolam terbuka ringkas, tetapi tiada penutup untuk memerangkap gas.',
  no:'Not that one. That way has a closed tank that traps the gas.|Bukan yang itu. Cara itu mempunyai tangki tertutup yang memerangkap gas.'}
];
// A question comes only when the film plays past it, never after a jump, and once in each showing.
export function due(before,now,done){
 if(!(now>before)||now-before>1.2)return -1;
 return asks.findIndex((a,i)=>!done.has(i)&&before<a.at&&now>=a.at)
}
export const clock=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// The smaller file is enough for a telephone, a small picture, a very slow line or a learner who saves data. Chrome guesses "3g" on a fast line too, so a computer starts sharp and gives way only when the film really stops.
export const small=({width=1280,ratio=1,save=false,line='4g'}={})=>save||/2g/.test(line)||width<=950||width*ratio<=1100;
