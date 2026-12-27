/*
 The palm oil mill as data: eight stations in the order the fruit meets them, the three streams that
 make POME, and when each moving part is where. No drawing here, so it can be tested on its own.
 Text is 'English|Bahasa Melayu'. The sources of the figures are listed in sources.mjs.
*/
export const STREAMS={
 cond:{name:'Steriliser condensate|Air kondensat',short:'Condensate|Kondensat',color:0xe2a03c,from:2},
 sludge:{name:'Oily sludge|Enap cemar berminyak',short:'Sludge|Enap cemar',color:0xa9693f,from:5},
 wash:{name:'Wash water|Air cucian',short:'Wash water|Air cucian',color:0x58a9dc,from:6}
};
/* at: what the camera looks at. wide, high: what has to fit in the picture. walk: where a visitor stands.
   into, out: what goes in and comes out; a third word marks a stream of POME. */
export const STATIONS=[
 {n:1,id:'gate',name:'Reception|Penerimaan',at:[-21.6,1.15,.1],wide:9.4,high:4.2,yaw:.30,pitch:.27,walk:[-19.0,4.2],
  say:'Lorries bring fresh fruit bunches from the plantation. The bunches slide into a hopper, and a gate drops them into cages on rails.|Lori membawa tandan buah segar dari ladang. Tandan menggelongsor ke dalam corong, dan pintu corong menjatuhkannya ke dalam sangkar di atas rel.',
  why:'The bunches should be processed soon after harvest. Fruit that waits too long makes poorer oil.|Tandan perlu diproses segera selepas dituai. Buah yang lama menunggu menghasilkan minyak yang kurang baik.',
  into:[['Fresh fruit bunches|Tandan buah segar']],out:[['Cages full of bunches|Sangkar penuh tandan']]},
 {n:2,id:'steam',name:'Steriliser|Pensteril',at:[-14.0,1.35,0],wide:8.0,high:4.0,yaw:-.16,pitch:.16,walk:[-14.2,3.8],
  say:'The door is locked and steam at about 140 °C cooks the bunches for 75 to 90 minutes. The heat loosens the fruit and stops the enzymes that spoil the oil.|Pintu dikunci dan stim kira-kira 140 °C memasak tandan selama 75 hingga 90 minit. Haba melonggarkan buah dan menghentikan enzim yang merosakkan minyak.',
  why:'Steam that touches the cooler fruit turns back into water. That hot, oily water is the first part of POME.|Stim yang menyentuh buah yang lebih sejuk bertukar menjadi air semula. Air panas berminyak itu ialah bahagian pertama POME.',
  into:[['Bunches|Tandan'],['Steam|Stim']],out:[['Cooked bunches|Tandan yang dimasak'],['Condensate|Air kondensat','cond']]},
 {n:3,id:'thresh',name:'Thresher|Peleraian',at:[-7.5,1.95,.35],wide:6.6,high:4.4,yaw:.14,pitch:.13,walk:[-7.9,3.9],
  say:'A turning drum lifts the bunches and lets them fall. The fruit breaks loose and drops between the bars. The empty bunches leave at the other end.|Dram yang berputar mengangkat tandan dan menjatuhkannya semula. Buah terlerai lalu jatuh melalui celah bar. Tandan kosong keluar di hujung dram.',
  why:'Empty bunches are not thrown away. They can go back to the plantation as mulch or be turned into compost.|Tandan kosong tidak dibuang. Ia boleh kembali ke ladang sebagai sungkupan atau dijadikan kompos.',
  into:[['Cooked bunches|Tandan yang dimasak']],out:[['Loose fruit|Buah lerai'],['Empty bunches|Tandan kosong']]},
 {n:4,id:'press',name:'Digester and press|Pelumat dan penekan',at:[-2.55,2.0,0],wide:5.8,high:4.7,yaw:-.12,pitch:.12,walk:[-2.2,3.8],
  say:'Turning arms mash the hot fruit in the digester. Two screws then squeeze the mash, and crude oil runs out through small holes.|Lengan yang berputar melumatkan buah panas di dalam pelumat. Dua skru kemudian memerah lumatan itu, dan minyak mentah keluar melalui lubang kecil.',
  why:'What stays behind is press cake: a mix of fibre and nuts.|Yang tinggal ialah kek tekan, iaitu campuran serat dan biji.',
  into:[['Loose fruit|Buah lerai'],['Hot water|Air panas']],out:[['Crude oil|Minyak mentah'],['Fibre and nuts|Serat dan biji']]},
 {n:5,id:'settle',name:'Clarification|Penjernihan',at:[2.75,1.85,.1],wide:6.4,high:4.4,yaw:.10,pitch:.12,walk:[2.8,4.2],
  say:'The crude oil stands in a hot tank at about 90 °C. Oil is lighter than water, so it floats and is skimmed off. Water and solids sink as sludge.|Minyak mentah dibiarkan di dalam tangki panas pada kira-kira 90 °C. Minyak lebih ringan daripada air, jadi ia terapung dan disauk keluar. Air dan pepejal mendap sebagai enap cemar.',
  why:'A spinning separator takes more oil out of the sludge. The oily water that is left is the second part of POME.|Pemisah yang berputar laju mengambil lagi minyak daripada enap cemar. Air berminyak yang tinggal ialah bahagian kedua POME.',
  into:[['Crude oil|Minyak mentah']],out:[['Crude palm oil|Minyak sawit mentah'],['Oily sludge|Enap cemar berminyak','sludge']]},
 {n:6,id:'nuts',name:'Nut and kernel separation|Pemisahan biji dan isirong',at:[9.15,1.95,-.3],wide:5.9,high:4.5,yaw:-.06,pitch:.13,walk:[9.0,3.8],
  say:'Air lifts the light fibre away from the nuts. The nuts are cracked, then spinning water parts the light kernels from the heavy shells.|Udara mengangkat serat yang ringan daripada biji. Biji dipecahkan, kemudian air yang berpusar memisahkan isirong yang ringan daripada tempurung yang berat.',
  why:'The used water from the spinning cones is the third part of POME.|Air terpakai daripada kon berpusar itu ialah bahagian ketiga POME.',
  into:[['Fibre and nuts|Serat dan biji'],['Water|Air']],out:[['Palm kernels|Isirong sawit'],['Fibre and shell|Serat dan tempurung'],['Wash water|Air cucian','wash']]},
 {n:7,id:'boiler',name:'Boiler and turbine|Dandang dan turbin',at:[14.9,2.25,-.5],wide:6.4,high:5.0,yaw:-.18,pitch:.10,walk:[14.4,4.0],
  say:'Fibre and shell are burnt in the boiler. The heat turns water into steam, and the steam spins a turbine that makes electricity.|Serat dan tempurung dibakar di dalam dandang. Haba menukarkan air kepada stim, dan stim memutarkan turbin yang menjana elektrik.',
  why:'The used steam goes on to the steriliser and the hot tanks, so the mill runs mostly on its own leftovers.|Stim yang telah digunakan dihantar ke pensteril dan tangki panas, jadi kilang banyak bergantung pada sisanya sendiri.',
  into:[['Fibre and shell|Serat dan tempurung'],['Water|Air']],out:[['Steam|Stim'],['Electricity|Elektrik']]},
 {n:8,id:'pome',name:'POME tank|Tangki POME',at:[23.4,.75,.1],wide:9.8,high:4.0,yaw:-.30,pitch:.36,walk:[22.4,3.9],
  say:'Condensate, sludge and wash water meet here. Together they are POME: hot, brown water with a lot of dissolved waste and a little oil.|Air kondensat, enap cemar dan air cucian bertemu di sini. Ketiga-tiganya membentuk POME: air panas berwarna perang yang mengandungi banyak bahan buangan terlarut dan sedikit minyak.',
  why:'From here a mill sends its POME to one treatment pathway: open ponds, a UASB tank with aeration, or integrated recovery.|Dari sini kilang menghantar POME ke satu laluan rawatan: kolam terbuka, tangki UASB dengan pengudaraan, atau pemulihan bersepadu.',
  into:[['Condensate|Air kondensat','cond'],['Oily sludge|Enap cemar berminyak','sludge'],['Wash water|Air cucian','wash']],out:[['POME, ready for treatment|POME, sedia untuk dirawat']]}
];
export const WHOLE={at:[7.2,1.9,1.6],wide:47,high:9,yaw:.40,pitch:.17};
// A narrow picture looks along the hall from the POME end instead.
export const ALONG={at:[6,1.7,.4],wide:17,high:9,yaw:.92,pitch:.20};

/* ---------- the clock of the mill ---------- */
// Two cages take turns. A round takes 48 seconds here; in a mill the cooking alone takes over an hour.
export const ROUND=48,HALF=24,CAGES=2;
export const PLACE={load:-19.9,cook:-14.2,lift:-10.86,high:3.36};
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{const k=clamp(v);return k*k*(3-2*k)},part=(t,a,b)=>ease((t-a)/(b-a)),wrap=(t,n)=>((t%n)+n)%n;
export function cage(t,i=0){
 const p=wrap(t+i*HALF,ROUND);let x=PLACE.load,y=0,tilt=0;
 x+=(PLACE.cook-PLACE.load)*part(p,5,9.6)+(PLACE.lift-PLACE.cook)*part(p,27.6,30.2);
 y=PLACE.high*(part(p,30.6,33.4)-part(p,43,46.6));
 tilt=-2.05*(part(p,33.8,35.2)-part(p,36.4,37.4));
 x+=(PLACE.load-PLACE.lift)*part(p,37.4,43);
 const full=p<30?clamp((p-.6)/3.8):1-clamp((p-34.3)/1.7),heat=clamp((p-11)/9)*(p<40?1:0);
 return {p,x,y,tilt,full:p>=36?0:full,heat,on:p<5?'load':p<9.6?'roll':p<27.6?'cook':p<30.2?'out':p<34?'lift':p<37.4?'tip':p<46.6?'back':'wait'}
}
// The hoist carries one cage, then goes back for the next.
export function hoist(t){
 for(let i=0;i<CAGES;i++){const c=cage(t,i);if(c.p>=30.4&&c.p<46.8)return {x:c.x,y:c.y,held:i,tilt:c.tilt}}
 const p=Math.min(...[0,1].map(i=>wrap(cage(t,i).p-46.8,ROUND))),k=clamp(p/7.6),x=PLACE.load+(PLACE.lift-PLACE.load)*part(p,1.6,6);
 return {x,y:PLACE.high*(part(k*7.6,0,1.6)-part(k*7.6,6,7.6)),held:-1,tilt:0}
}
// Doors: 0 shut, 1 open. The two doors are never both shut while a cage moves through.
export function doors(t){const u=wrap(t,HALF);return {front:part(u,3,4.4)-part(u,9.7,10.9),far:part(u,2,3.2)-part(u,6.5,7.7)}}
// Steam pressure in the steriliser, 0 to 1.
export function pressure(t){const u=wrap(t,HALF);return u>=11?part(u,11,13.5):1-part(u,.2,1.8)}
// The lorry comes once in a round: it reverses up, tips, and leaves.
export function lorry(t){const p=wrap(t+16,ROUND);return {p,x:-24.2-30*(1-part(p,0,12)+part(p,26,38)),bed:part(p,12.6,15.4)-part(p,21.5,24),load:1-clamp((p-14.4)/5.2),here:p<38}}
// How fast each stream of POME runs now. Condensate comes with the steam, the other two all the time.
export function flows(t){return {cond:.18+.82*pressure(t),sludge:1,wash:1}}
// A distance that shows a width and a height with this lens and picture.
export function reach(s,fov,aspect){const k=Math.tan(fov*Math.PI/360);return Math.max(s.wide/2/(k*Math.max(.2,aspect)),s.high/2/k)+.9}
export const nearest=x=>STATIONS.reduce((a,s)=>Math.abs(s.walk[0]-x)<Math.abs(a.walk[0]-x)?s:a);
