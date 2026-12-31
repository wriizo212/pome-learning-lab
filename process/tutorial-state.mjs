/*
 The tutorial for a first visit: its eight steps, where each one is in the video, and the four
 stops where a learner tries the step. Only rules here, so they can be tested on their own.
 Nothing that is typed in the practice is kept or sent. Text is 'English|Bahasa Melayu'.
*/
export const LENGTH=149.2;
// at: where the step begins in the video. till: where it ends.
export const STEPS=[
 {id:'open',at:5.4,till:22.8,name:'Open the link|Buka pautan',say:'Watch the short film, or skip it.|Tonton filem pendek, atau langkau.'},
 {id:'door',at:24.4,till:34.3,name:'Choose your door|Pilih pintu anda',say:'Learner, then My class.|Murid, kemudian Kelas saya.'},
 {id:'card',at:35.9,till:50.2,name:'Make your class card|Buat kad kelas',say:'Your number, class, code and animal.|Nombor, kelas, kod dan haiwan anda.',do:'Fill in a practice card|Isi kad latihan'},
 {id:'before',at:51.8,till:79.1,name:'Six tasks before|Enam tugasan awal',say:'Show what you think now. It is not an exam.|Tunjukkan apa yang anda fikir. Ini bukan peperiksaan.',do:'Try four practice tasks|Cuba empat tugasan latihan'},
 {id:'mission',at:80.9,till:103.8,name:'Missions in 3D|Misi 3D',say:'Turn the model, look closer, then answer.|Pusing model, lihat dekat, kemudian jawab.',do:'Turn a 3D model|Pusing model 3D'},
 {id:'after',at:105.6,till:115.2,name:'Six new tasks|Enam tugasan baharu',say:'Use what you learned in the missions.|Guna apa yang anda belajar dalam misi.'},
 {id:'look',at:116.9,till:129.9,name:'Look back|Imbas kembali',say:'Two choices and one question of your own.|Dua pilihan dan satu soalan anda sendiri.',do:'Practise looking back|Latihan imbas kembali'},
 {id:'result',at:131.9,till:149.2,name:'Your result|Keputusan anda',say:'See your river, then hand in.|Lihat sungai anda, kemudian hantar.'}
];
export const stops=STEPS.filter(s=>s.do);
export const stepAt=(t,steps=STEPS)=>{let i=0;while(i<steps.length-1&&t>=steps[i+1].at)i++;return i};
// The stop that was just passed while the video played. A jump over a stop does not count.
export const passed=(before,now,done,steps=STEPS)=>now>before&&now-before<1.5?steps.find(s=>s.do&&!done.has(s.id)&&before<s.till&&now>=s.till)||null:null;
// The practice card asks for the same things as the real one and says what is missing in the same words.
export function cardFaults({no='',code='',face=''},most=60){
 const n=Number(no),bad={};
 if(String(no).trim()==='')bad.no='Write your number first.|Tulis nombor anda dahulu.';
 else if(!Number.isInteger(n)||n<1||n>most)bad.no=`Use a number from 1 to ${most}.|Guna nombor 1 hingga ${most}.`;
 if(String(code).trim()&&!/^\d{4}$/.test(String(code).trim()))bad.code='A class code has four numbers.|Kod kelas ada empat nombor.';
 if(!face)bad.face='Choose one animal.|Pilih satu haiwan.';
 return bad
}
// The 3D practice: turned means that the back of the otter was seen, close means that the sign can be read.
export const BACK=Math.PI*.72,CLOSE=3.6;
export const turned=angle=>{const a=Math.abs(((angle%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI);return a>=BACK};
export const NUMBERS=[4,7,9];
