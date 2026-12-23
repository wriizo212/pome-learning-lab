/*
 One incident for each treatment route. A crew member saw something, the plant shows
 something and the lab measured something. All values are invented for class.
 The rules live here, apart from the screen, so they can be tested.
 Text is written as 'English|Bahasa Melayu'.
*/
export const EVIDENCE=['witness','field','lab'];
export const cases={
 'ponds-brown-outlet':{route:'ponds',title:'Brown water at the outlet|Air perang di saluran keluar',
  call:'The water leaving the last pond turned brown this morning. Find out why.|Air yang keluar dari kolam terakhir menjadi perang pagi ini. Cari puncanya.',
  witness:{kit:'operator',ask:[
   ['What did you see, and when?|Apakah yang anda lihat, dan bila?',true,'It rained hard all night. At 6 a.m. the first pond was full to the top of its bank.|Hujan lebat sepanjang malam. Pada pukul 6 pagi, kolam pertama penuh hingga ke atas tebing.'],
   ['Who did this?|Siapa yang buat ini?',false,'I did not see anyone, so I will not guess. Ask me what I saw.|Saya tidak nampak sesiapa, jadi saya tidak mahu meneka. Tanya apa yang saya lihat.'],
   ['Is the water dangerous?|Adakah air itu berbahaya?',false,'I cannot tell by looking. Only a test can answer that. Ask me what I saw.|Saya tidak tahu dengan melihat sahaja. Ujian yang boleh menjawabnya. Tanya apa yang saya lihat.']],
   note:'Heavy rain all night. First pond full at 6 a.m.|Hujan lebat semalaman. Kolam pertama penuh pada pukul 6 pagi.'},
  field:{spots:[
   ['Bank of the first pond|Tebing kolam pertama',true,'The bank is wet and there is dark mud on top. Water went over it.|Tebing basah dan ada lumpur gelap di atasnya. Air telah melimpah.'],
   ['Oil trap|Perangkap minyak',false,'The trap is working and was skimmed yesterday. Nothing unusual here.|Perangkap berfungsi dan sudah dikaut semalam. Tiada yang luar biasa.'],
   ['Air paddles|Kincir udara',false,'The paddles are turning as usual. This is not where it started.|Kincir berpusing seperti biasa. Bukan di sini puncanya.']],
   note:'Water went over the bank of the first pond.|Air melimpah di tebing kolam pertama.'},
  lab:{metric:'COD',want:'outlet, today|saluran keluar, hari ini',slips:[
   ['Outlet · today 08:00|Saluran keluar · hari ini 08:00',true,720,'Usual result here: about 350 mg/L|Keputusan biasa di sini: kira-kira 350 mg/L'],
   ['First pond · today 08:00|Kolam pertama · hari ini 08:00',false,9400,'Right day, but the wrong place. We need the water that leaves.|Hari betul, tetapi tempat salah. Kita perlukan air yang keluar.'],
   ['Outlet · last week|Saluran keluar · minggu lepas',false,350,'Right place, but before the rain. We need today.|Tempat betul, tetapi sebelum hujan. Kita perlukan hari ini.']],
   units:[['mg/L',true],['m³/day|m³/hari',false],['pH',false]],unitWhy:'COD tells how much oxygen the waste in one litre would use, so its unit is mg/L.|COD memberitahu banyaknya oksigen yang diperlukan oleh sisa dalam satu liter, jadi unitnya mg/L.',
   note:'Outlet COD today 720 mg/L. Usual: about 350 mg/L.|COD saluran keluar hari ini 720 mg/L. Biasa: kira-kira 350 mg/L.'},
  causes:[
   ['Rain pushed half-treated water out too soon|Hujan menolak keluar air yang belum siap dirawat',true],
   ['The air paddles stopped|Kincir udara berhenti',false,'field','You saw the paddles turning. That does not fit.|Kincir masih berpusing. Ini tidak sepadan.'],
   ['The oil trap is blocked|Perangkap minyak tersumbat',false,'field','The trap was working. Look at what the bank showed.|Perangkap berfungsi. Lihat semula apa yang ada di tebing.']],
  sureWhy:'Three pieces of evidence agree, but we have one lab result. Test the outlet again before we call it certain.|Tiga bukti sepadan, tetapi hanya ada satu keputusan makmal. Uji semula saluran keluar sebelum kita kata pasti.',
  next:'Hold the water, lower the pond level and test the outlet again.|Tahan air, rendahkan paras kolam dan uji semula saluran keluar.'},
 'uasb-less-gas':{route:'uasb',title:'Less biogas than usual|Biogas kurang daripada biasa',
  call:'The plant makes less biogas since yesterday. Find out why.|Loji menghasilkan kurang biogas sejak semalam. Cari puncanya.',
  witness:{kit:'tech',ask:[
   ['When did it start, and what did you check?|Bila ia bermula, dan apa yang anda semak?',true,'Since yesterday morning. I tested the gas meter and it is correct. The feed pump runs as usual.|Sejak pagi semalam. Saya uji meter gas dan ia betul. Pam suapan berjalan seperti biasa.'],
   ['Is the engine broken?|Adakah enjin rosak?',false,'That is a guess. The engine only burns the gas it gets. Ask me when it started.|Itu tekaan. Enjin hanya membakar gas yang diterimanya. Tanya bila ia bermula.'],
   ['Can you fix it today?|Boleh baiki hari ini?',false,'I must know the cause first. Ask me what I checked.|Saya perlu tahu puncanya dahulu. Tanya apa yang saya semak.']],
   note:'Started yesterday morning. Gas meter and feed pump are fine.|Bermula pagi semalam. Meter gas dan pam suapan dalam keadaan baik.'},
  field:{spots:[
   ['Gas gauge on the reactor|Tolok gas pada reaktor',true,'The needle is low here, before the engine. The reactor itself makes less gas.|Jarum rendah di sini, sebelum enjin. Reaktor itu sendiri menghasilkan kurang gas.'],
   ['Air bubbles in the aerobic basin|Gelembung udara dalam kolam aerobik',false,'The bubbles look normal. This stage does not make biogas.|Gelembung kelihatan biasa. Peringkat ini tidak menghasilkan biogas.'],
   ['Biogas engine|Enjin biogas',false,'The engine runs, but it is short of gas. The problem is before this point.|Enjin berjalan, tetapi kurang gas. Masalahnya sebelum tempat ini.']],
   note:'The gauge is already low at the reactor.|Tolok sudah rendah pada reaktor.'},
  lab:{metric:'pH',want:'inside the UASB, today|di dalam UASB, hari ini',slips:[
   ['UASB reactor · today 08:00|Reaktor UASB · hari ini 08:00',true,5.8,'Usual result here: about 7.1|Keputusan biasa di sini: kira-kira 7.1'],
   ['Aerobic basin · today 08:00|Kolam aerobik · hari ini 08:00',false,7.4,'Right day, but the wrong tank. Biogas is made in the UASB.|Hari betul, tetapi tangki salah. Biogas dihasilkan dalam UASB.'],
   ['UASB reactor · last week|Reaktor UASB · minggu lepas',false,7.1,'Right tank, but before the change. We need today.|Tangki betul, tetapi sebelum perubahan. Kita perlukan hari ini.']],
   units:[['No unit|Tiada unit',true],['mg/L',false],['°C',false]],unitWhy:'pH is a number on a scale from 0 to 14. It has no unit.|pH ialah nombor pada skala 0 hingga 14. Ia tiada unit.',
   note:'UASB pH today 5.8. Usual: about 7.1.|pH UASB hari ini 5.8. Biasa: kira-kira 7.1.'},
  causes:[
   ['The reactor became too acidic for the methane microbes|Reaktor menjadi terlalu berasid untuk mikrob metana',true],
   ['The gas meter is wrong|Meter gas salah',false,'witness','Ravi tested the meter and it was correct.|Ravi sudah menguji meter dan ia betul.'],
   ['The engine used too much gas|Enjin menggunakan terlalu banyak gas',false,'field','The gauge was already low before the engine.|Tolok sudah rendah sebelum enjin.']],
  sureWhy:'The clues agree, but one pH reading is not enough. Test again and watch the trend.|Petunjuk sepadan, tetapi satu bacaan pH belum cukup. Uji semula dan lihat perubahannya.',
  next:'Tell the process team, feed the reactor more slowly and test the pH again.|Maklumkan pasukan proses, perlahankan suapan dan uji pH semula.'},
 'recovery-salty-water':{route:'recovery',title:'Clear water, failed check|Air jernih, tetapi gagal semakan',
  call:'The recycled water looks clear, but the mill cannot use it. Find out why.|Air kitar semula kelihatan jernih, tetapi kilang tidak boleh menggunakannya. Cari puncanya.',
  witness:{kit:'sampler',ask:[
   ['What changed, and when?|Apakah yang berubah, dan bila?',true,'The salt alarm came on at noon. The water still looked clear in my bottle.|Penggera garam berbunyi pada tengah hari. Air dalam botol saya masih kelihatan jernih.'],
   ['Clear water is clean, right?|Air jernih itu bersih, bukan?',false,'Not always. Dissolved salt is invisible. Ask me what changed.|Tidak semestinya. Garam terlarut tidak kelihatan. Tanya apa yang berubah.'],
   ['Did somebody add salt?|Adakah seseorang menambah garam?',false,'I did not see that. Ask me what changed, and when.|Saya tidak nampak begitu. Tanya apa yang berubah, dan bila.']],
   note:'Salt alarm at noon. The water still looks clear.|Penggera garam berbunyi tengah hari. Air masih jernih.'},
  field:{spots:[
   ['Fine filter unit (RO)|Unit penapis halus (RO)',true,'There is a puddle under one filter and its lamp is orange. A seal is leaking.|Ada lopak di bawah satu penapis dan lampunya jingga. Penutupnya bocor.'],
   ['Clean water tank|Tangki air bersih',false,'The tank only stores the water. It is dry around it.|Tangki hanya menyimpan air. Kawasan sekelilingnya kering.'],
   ['Aerobic basin|Kolam aerobik',false,'The bubbles look normal. This stage removes waste, not salt.|Gelembung kelihatan biasa. Peringkat ini membuang sisa, bukan garam.']],
   note:'One RO filter leaks at its seal.|Satu penapis RO bocor pada penutupnya.'},
  lab:{metric:'Conductivity|Kekonduksian',want:'after the RO filter, today|selepas penapis RO, hari ini',slips:[
   ['After RO filter · today 13:00|Selepas penapis RO · hari ini 13:00',true,1450,'Usual result here: about 120 µS/cm. More dissolved salt gives a higher number.|Keputusan biasa di sini: kira-kira 120 µS/cm. Lebih banyak garam terlarut, lebih tinggi nombornya.'],
   ['Before RO filter · today 13:00|Sebelum penapis RO · hari ini 13:00',false,2600,'Right time, but before the filter. We need the water that comes out.|Masa betul, tetapi sebelum penapis. Kita perlukan air yang keluar.'],
   ['After RO filter · yesterday|Selepas penapis RO · semalam',false,120,'Right place, but before the alarm. We need today.|Tempat betul, tetapi sebelum penggera. Kita perlukan hari ini.']],
   units:[['µS/cm',true],['kWh',false],['m³',false]],unitWhy:'Conductivity shows how well water carries electricity. Its unit is µS/cm.|Kekonduksian menunjukkan sejauh mana air mengalirkan elektrik. Unitnya µS/cm.',
   note:'After RO: 1,450 µS/cm today. Usual: about 120 µS/cm.|Selepas RO: 1,450 µS/cm hari ini. Biasa: kira-kira 120 µS/cm.'},
  causes:[
   ['A leaking filter seal lets salty water through|Penutup penapis bocor dan air bergaram terlepas',true],
   ['The water is dirty with mud|Air kotor kerana lumpur',false,'witness','Mei Ling saw clear water. Mud would make it cloudy.|Mei Ling melihat air jernih. Lumpur akan menjadikannya keruh.'],
   ['The clean water tank is leaking|Tangki air bersih bocor',false,'field','It was dry around the tank. The puddle was somewhere else.|Kawasan sekeliling tangki kering. Lopak itu di tempat lain.']],
  sureWhy:'The clues agree, but nobody has tested the water after a new seal. Fix it, then test again.|Petunjuk sepadan, tetapi belum ada ujian selepas penutup diganti. Baiki, kemudian uji semula.',
  next:'Keep this water out of the boiler, change the seal and test again.|Jangan guna air ini dalam dandang, tukar penutup dan uji semula.'}
};
export const caseFor=route=>Object.keys(cases).find(id=>cases[id].route===route)||null;
export const SURE=['Certain. No more tests|Pasti. Tidak perlu ujian lagi','Very likely. Test again to be sure|Berkemungkinan besar. Uji semula untuk pasti','Just a guess|Tekaan sahaja'];
export const endings={
 solid:'Case closed with evidence|Kes selesai dengan bukti',
 corrected:'Case closed after a second look|Kes selesai selepas semakan semula',
 waiting:'You waited for more evidence|Anda menunggu bukti lanjut',
 guess:'Sent back: not enough evidence|Dikembalikan: bukti belum cukup'
};
const KEY='pome.route-case.v1',fresh=()=>({got:[],slips:{ask:0,field:0,lab:0,unit:0,cause:0,sure:0},slip:false,cause:false,ending:null,guesses:0,shown:{}});
const count=v=>Number.isInteger(v)&&v>=0?Math.min(v,99):0;
// Rebuild a saved record. Unknown cases and impossible combinations are dropped, never guessed.
export function clean(raw){
 const out={v:1,runs:{}};if(!raw||typeof raw!=='object'||typeof raw.runs!=='object'||!raw.runs)return out;
 for(const id of Object.keys(cases)){const r=raw.runs[id];if(!r||typeof r!=='object')continue;const n=fresh();
  n.got=EVIDENCE.filter(e=>Array.isArray(r.got)&&r.got.includes(e));
  for(const k in n.slips)n.slips[k]=count(r.slips?.[k]);
  n.slip=r.slip===true&&!n.got.includes('lab');n.guesses=count(r.guesses);
  n.cause=r.cause===true&&n.got.length===3;n.ending=n.cause&&['solid','corrected'].includes(r.ending)?r.ending:null;
  const best=['solid','corrected'].includes(r.best)?r.best:n.ending;if(best)n.best=best;
  // What the learner has shown stays shown when a case is played again.
  n.shown={};for(const k of ['unit','evidence','sure'])if(['first','later'].includes(r.shown?.[k]))n.shown[k]=r.shown[k];
  n.runs=count(r.runs);if(n.ending&&!n.runs)n.runs=1;
  out.runs[id]=n}
 return out
}
export function routeCases(storage){
 let data=clean((()=>{try{return JSON.parse(storage?.getItem(KEY)||'null')}catch{return null}})()),saved=true;
 const keep=()=>{try{storage?.setItem(KEY,JSON.stringify(data));saved=!!storage}catch{saved=false}},run=id=>data.runs[id]??=fresh();
 const show=(r,k,wrong)=>{if(r.shown[k]!=='first')r.shown[k]=wrong?'later':'first'};
 const missing=id=>EVIDENCE.filter(e=>!run(id).got.includes(e));
 const got=(id,e)=>{const r=run(id);if(!r.got.includes(e))r.got=EVIDENCE.filter(x=>x===e||r.got.includes(x));if(r.got.length===3)show(r,'evidence',r.slips.ask+r.slips.field+r.slips.lab)};
 return {
  get saved(){return saved},get data(){return data},run,missing,
  started:id=>!!data.runs[id],
  ask(id,n){const a=cases[id].witness.ask[n];if(!a||run(id).ending)return null;if(a[1])got(id,'witness');else run(id).slips.ask++;keep();return a[1]},
  look(id,n){const s=cases[id].field.spots[n];if(!s||run(id).ending)return null;if(s[1])got(id,'field');else run(id).slips.field++;keep();return s[1]},
  slip(id,n){const s=cases[id].lab.slips[n];if(!s||run(id).ending)return null;if(s[1])run(id).slip=!run(id).got.includes('lab');else run(id).slips.lab++;keep();return s[1]},
  unit(id,n){const r=run(id),u=cases[id].lab.units[n];if(!u||!r.slip)return null;if(u[1]){r.slip=false;show(r,'unit',r.slips.unit);got(id,'lab')}else r.slips.unit++;keep();return u[1]},
  // A cause named before the evidence is complete never closes the case, even when it is right.
  conclude(id,n){const r=run(id),c=cases[id].causes[n];if(!c||r.ending)return null;
   if(missing(id).length){r.guesses++;keep();return 'guess'}
   if(c[1]){r.cause=true;keep();return 'right'}r.slips.cause++;keep();return 'wrong'},
  wait(id){return missing(id).length?'waiting':'ready'},
  sure(id,n){const r=run(id);if(!r.cause||r.ending)return null;if(n!==1){r.slips.sure++;keep();return false}
   const s=r.slips;show(r,'sure',s.sure+r.guesses);r.ending=s.cause||s.sure?'corrected':'solid';r.runs=count((r.runs||0)+1);if(r.best!=='solid')r.best=r.ending;keep();return true},
  again(id){const {best,runs,shown}=run(id);data.runs[id]={...fresh(),shown,...(best?{best}:{}),runs:runs||0};keep()},
  clear(){data={v:1,runs:{}};try{storage?.removeItem(KEY)}catch{}},
  rows(){return Object.entries(data.runs).filter(([,r])=>r.runs).map(([id,r])=>({id,best:r.best,runs:r.runs,slips:Object.values(r.slips).reduce((a,b)=>a+b,0)}))}
 }
}
