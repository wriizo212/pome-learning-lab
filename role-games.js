/*
 POME Lab · Mill Arcade role challenges. Three short jobs, one learning goal each:
  - Sample Courier (water sampler): the place, time and label make a sample useful
  - Flow Tracker (shift operator): where water, gas and sludge go after each stop
  - Evidence Match (investigator): pick evidence that supports a claim, or say none does
 Each job is a list of small decisions. The first correct try earns 2 points, a corrected
 try earns 1, and a shown answer earns 0. Clues are free. The optional clock is reported
 apart and never changes the points. All readings and times are invented class data.
 Text is written once as 'English|Bahasa Melayu'.
*/
(() => {
 'use strict';
 const NAMES={intake:'Intake|Takungan masuk',digester:'Digester|Tangki pencerna',polish:'Polishing basin|Kolam penggilapan',gas:'Gas engine|Enjin gas',sludge:'Sludge yard|Laman enap cemar',river:'River|Sungai'};
 const list=[
  {id:'courier',group:'role',icon:'🧪',spot:'intake',title:'Sample Courier|Penghantar Sampel',role:'Water sampler|Pengambil sampel air',
   subtitle:'Fly to the right spot and bring back a sample the lab can use.|Terbang ke tempat yang betul dan bawa balik sampel yang boleh digunakan makmal.',
   goal:'A result only helps if we know where and when the sample was taken.|Keputusan hanya berguna jika kita tahu di mana dan bila sampel diambil.',
   how:['Read what the lab needs.|Baca apa yang diperlukan makmal.','Choose a numbered marker. Your drone collects the sample there.|Pilih penanda bernombor. Dron anda mengambil sampel di situ.','Put the right label on the bottle.|Letakkan label yang betul pada botol.']},
  {id:'flow',group:'role',icon:'🧭',spot:'digester',title:'Flow Tracker|Penjejak Aliran',role:'Shift operator|Operator syif',
   subtitle:'Follow water, gas and sludge from one stop to the next.|Ikut air, gas dan enap cemar dari satu hentian ke hentian seterusnya.',
   goal:'Treatment splits POME into water, gas and sludge. Each one goes somewhere different.|Rawatan mengasingkan POME kepada air, gas dan enap cemar. Setiap satu pergi ke tempat berbeza.',
   how:['Look at the glowing drop. It shows where you are.|Lihat titisan bercahaya. Itu kedudukan anda.','Choose the marker for the next stop.|Pilih penanda bagi hentian seterusnya.','Say what changed there.|Nyatakan apa yang berubah di situ.']},
  {id:'evidence',group:'role',icon:'📓',spot:'river',title:'Evidence Match|Padanan Bukti',role:'Investigator|Penyiasat',
   subtitle:'Find the slip that supports the claim. Sometimes there isn’t one.|Cari slip yang menyokong dakwaan. Kadang-kadang tiada langsung.',
   goal:'A claim needs evidence about the same thing, not just something that looks right.|Dakwaan memerlukan bukti tentang perkara yang sama, bukan sekadar nampak betul.',
   how:['Read the claim.|Baca dakwaan.','Choose a marker to read its slip. Choose it again to use it.|Pilih penanda untuk membaca slipnya. Pilih sekali lagi untuk menggunakannya.','If no slip is enough, say so.|Jika tiada slip yang mencukupi, nyatakan begitu.']}
 ];
 const mix=(a,rng)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

 /* ---------- Sample Courier ---------- */
 const orders=[
  {spot:'intake',ask:'“Bring me the wastewater as it leaves the mill, before any treatment.”|“Bawakan air sisa yang baru keluar dari kilang, sebelum sebarang rawatan.”',hint:'Nothing has been removed yet. Look for the very first stop.|Belum ada apa-apa disingkirkan. Cari hentian paling awal.',why:'The intake holds untreated wastewater.|Takungan masuk menyimpan air sisa yang belum dirawat.'},
  {spot:'digester',ask:'“I need water that microbes have worked on without any air.”|“Saya perlukan air yang telah diproses mikrob tanpa udara.”',hint:'Which stop is a closed tank?|Hentian manakah yang merupakan tangki tertutup?',why:'The digester is covered, so its microbes work without oxygen.|Tangki pencerna bertutup, jadi mikrobnya bekerja tanpa oksigen.'},
  {spot:'polish',ask:'“I need water that has had air bubbled through it.”|“Saya perlukan air yang telah dialirkan gelembung udara.”',hint:'Look for rows of bubbles.|Cari barisan gelembung.',why:'Pipes on the floor of the polishing basin send bubbles through the water.|Paip di dasar kolam penggilapan mengalirkan gelembung melalui air.'},
  {spot:'river',ask:'“I want to know about the water the fish are living in.”|“Saya mahu tahu tentang air tempat ikan hidup.”',hint:'Where do the fish live?|Di manakah ikan hidup?',why:'To learn about the river, we sample the river itself.|Untuk mengetahui keadaan sungai, kita ambil sampel dari sungai itu sendiri.'},
  {spot:'intake',ask:'“I already have the ‘after treatment’ bottle. Bring me the ‘before’.”|“Saya sudah ada botol ‘selepas rawatan’. Bawakan botol ‘sebelum’.”',hint:'‘Before’ means the water has not been through any tank.|‘Sebelum’ bermaksud air belum melalui mana-mana tangki.',why:'A before-and-after comparison starts at the intake.|Perbandingan sebelum dan selepas bermula di takungan masuk.'},
  {spot:'digester',ask:'“The polishing basin’s result looks odd. Bring me the water that flows into it.”|“Keputusan kolam penggilapan nampak pelik. Bawakan air yang mengalir masuk ke dalamnya.”',hint:'Go one stop back from the polishing basin.|Undur satu hentian dari kolam penggilapan.',why:'Water reaches the polishing basin from the digester.|Air sampai ke kolam penggilapan dari tangki pencerna.'}
 ];
 const places=['intake','digester','polish','river'];
 const both=(a,f)=>{const [e,m]=a.split('|');return f(e,0)+'|'+f(m,1)};
 function courierSteps(rng,count=4){
  const seen=new Set(),chosen=mix(orders,rng).filter(o=>!seen.has(o.spot)&&seen.add(o.spot)).slice(0,count);
  return chosen.flatMap((o,i)=>{
   const time='10:'+String(10+i*15),other=mix(places.filter(p=>p!==o.spot),rng)[0];
   return [
    {id:'go'+i,round:i,act:'fetch',ask:o.ask,hint:o.hint,done:o.why,options:mix(places,rng).map(p=>({spot:p,text:NAMES[p],ok:p===o.spot,why:p===o.spot?o.why:both(NAMES[p],(n,m)=>m?n+' bukan tempat yang diminta. Baca permintaan itu sekali lagi.':n+' is not the place they asked for. Read the request again.')}))},
    {id:'tag'+i,round:i,act:'label',at:o.spot,ask:both(NAMES[o.spot],(n,m)=>m?'Sampel daripada: '+n+'. Jam permainan: '+time+'. Label manakah yang sesuai pada botol ini?':'Sample from: '+n+'. Game clock: '+time+'. Which label belongs on this bottle?'),
     hint:'The label needs both the place and the time.|Label memerlukan tempat dan masa.',done:'Now the lab knows where and when this sample was taken.|Kini makmal tahu di mana dan bila sampel ini diambil.',
     options:mix([
      {ok:true,text:both(NAMES[o.spot],n=>n+' · '+time),why:'Now the lab knows where and when this sample was taken.|Kini makmal tahu di mana dan bila sampel ini diambil.'},
      {ok:false,text:both(NAMES[o.spot],(n,m)=>n+(m?' · tiada masa':' · no time')),why:'Without a time, we can’t match this bottle to the right run.|Tanpa masa, kita tidak dapat memadankan botol ini dengan proses yang betul.'},
      {ok:false,text:both(NAMES[other],n=>n+' · '+time),why:'That label names another place. The result would describe the wrong water.|Label itu menamakan tempat lain. Keputusannya akan menerangkan air yang salah.'}
     ],rng)}
   ]});
 }

 /* ---------- Flow Tracker ---------- */
 const say=(text,ok,why)=>({text,ok,why});
 const wrongWay={water:['The water here doesn’t go straight to: ','Air di sini tidak terus ke: '],gas:['The gas doesn’t go to: ','Gas ini tidak pergi ke: '],sludge:['The solids aren’t taken to: ','Pepejal ini tidak dibawa ke: ']},wrongTip={water:['Look where the pipe goes.','Lihat ke mana paip pergi.'],gas:['Follow the yellow pipe.','Ikut paip kuning.'],sludge:['They need somewhere to drain and dry.','Ia perlu ditoskan dan dikeringkan.']};
 function hop(id,round,matter,from,to,ask,hint,done,others,rng){
  return {id,round,act:'hop',matter,at:from,to,ask,hint,done,options:mix([to,...others],rng).map(p=>({spot:p,text:NAMES[p],ok:p===to,why:p===to?done:both(NAMES[p],(n,m)=>wrongWay[matter][m]+n+'. '+wrongTip[matter][m])}))}}
 function flowSteps(rng){
  const water=[
   hop('w1',0,'water','intake','digester','Untreated POME is waiting here. Where does it go first?|POME yang belum dirawat menunggu di sini. Ke manakah ia pergi dahulu?','Follow the short pipe to the round tank.|Ikut paip pendek ke tangki bulat.','The covered tank comes first. Microbes there break down much of the waste.|Tangki bertutup didahulukan. Mikrob di situ menguraikan banyak bahan buangan.',['polish','river','sludge'],rng),
   hop('w2',0,'water','digester','polish','The digester has done its part. Where does the water go now?|Tangki pencerna sudah selesai. Ke manakah air pergi sekarang?','Some waste is still left. Which stop adds air?|Masih ada bahan buangan. Hentian manakah yang menambah udara?','In the polishing basin, other microbes use oxygen to break down more of what is left.|Di kolam penggilapan, mikrob lain menggunakan oksigen untuk menguraikan lagi baki bahan buangan.',['river','gas','intake'],rng),
   {id:'w3',round:0,act:'ask',matter:'water',at:'polish',ask:'What do the bubbles in this basin bring to the microbes?|Apakah yang dibawa oleh gelembung kepada mikrob di kolam ini?',hint:'What do we take in when we breathe?|Apakah yang kita ambil semasa bernafas?',done:'Yes. These microbes need oxygen to break down the waste.|Ya. Mikrob ini memerlukan oksigen untuk menguraikan bahan buangan.',options:mix([
    say('Oxygen|Oksigen',true,'Yes. These microbes need oxygen to break down the waste.|Ya. Mikrob ini memerlukan oksigen untuk menguraikan bahan buangan.'),
    say('Biogas|Biogas',false,'Biogas comes from the covered digester, not from these bubbles.|Biogas datang dari tangki pencerna yang bertutup, bukan daripada gelembung ini.'),
    say('Palm oil|Minyak sawit',false,'The pipes blow air, not oil.|Paip ini meniup udara, bukan minyak.')],rng)}
  ];
  const gas=[
   hop('g1',1,'gas','digester','gas','Gas collects under the dome. Where does its pipe go?|Gas terkumpul di bawah kubah. Ke manakah paipnya pergi?','Follow the yellow pipe over the top.|Ikut paip kuning di bahagian atas.','The engine burns the biogas.|Enjin membakar biogas itu.',['polish','sludge','river'],rng),
   {id:'g2',round:1,act:'ask',matter:'gas',at:'gas',ask:'What does the mill get from this engine?|Apakah yang diperoleh kilang daripada enjin ini?',hint:'The engine turns a generator.|Enjin ini memutarkan penjana.',done:'The generator makes electricity that the mill can use.|Penjana menghasilkan elektrik yang boleh digunakan kilang.',options:mix([
    say('Electricity|Elektrik',true,'The generator makes electricity that the mill can use.|Penjana menghasilkan elektrik yang boleh digunakan kilang.'),
    say('Clean drinking water|Air minuman bersih',false,'An engine doesn’t make drinking water.|Enjin tidak menghasilkan air minuman.'),
    say('More palm fruit|Lebih banyak buah sawit',false,'Fruit grows on the palms. The engine burns gas.|Buah tumbuh pada pokok sawit. Enjin membakar gas.')],rng)}
  ];
  const sludge=[
   hop('s1',2,'sludge','digester','sludge','Thick solids settle in the tank. Where are they taken?|Pepejal pekat mendap di dalam tangki. Ke manakah ia dibawa?','Look for the brown heaps beside the tank.|Cari longgokan coklat di sebelah tangki.','The solids drain and dry in the sludge yard.|Pepejal itu ditoskan dan dikeringkan di laman enap cemar.',['river','gas','intake'],rng),
   {id:'s2',round:2,act:'ask',matter:'sludge',at:'sludge',ask:'The heap is dry. What comes before using it on the palms?|Longgokan ini sudah kering. Apakah yang perlu dibuat sebelum digunakan pada pokok sawit?',hint:'Dry doesn’t always mean ready.|Kering tidak semestinya sedia digunakan.',done:'Right. A check tells us whether this heap suits that use.|Betul. Semakan memberitahu kita sama ada longgokan ini sesuai digunakan.',options:mix([
    say('Check its quality|Semak kualitinya',true,'Right. A check tells us whether this heap suits that use.|Betul. Semakan memberitahu kita sama ada longgokan ini sesuai digunakan.'),
    say('Wash it into the river|Basuh ke dalam sungai',false,'That would move the waste into the river.|Itu akan memindahkan bahan buangan ke sungai.'),
    say('Nothing. Use it now|Tiada. Guna sekarang',false,'We can’t tell from dryness alone.|Kita tidak boleh menilai berdasarkan kering sahaja.')],rng)}
  ];
  const last=[hop('b1',3,'water','river','polish','The river reading looks unusual. Go back one stop along the discharge pipe. Where do we check first?|Bacaan sungai nampak luar biasa. Undur satu hentian mengikut paip pelepasan. Di manakah kita semak dahulu?','Find where the pipe to the river begins.|Cari tempat bermulanya paip ke sungai.','The pipe starts at the polishing basin, so we check there first. The cause could still be somewhere else.|Paip itu bermula di kolam penggilapan, jadi kita semak di situ dahulu. Puncanya masih mungkin di tempat lain.',['digester','gas','sludge'],rng)];
  const [a,b]=mix([gas,sludge],rng);[a,b].forEach((g,i)=>g.forEach(s=>s.round=i+1));
  return [...water,...a,...b,...last];
 }

 /* ---------- Evidence Match ---------- */
 const none='None of these is enough|Tiada yang mencukupi';
 const cases=[
  {claim:'“Treatment lowered the COD of this batch.”|“Rawatan menurunkan COD kelompok ini.”',hint:'To show a change, we need a before and an after.|Untuk menunjukkan perubahan, kita perlukan bacaan sebelum dan selepas.',slips:[
   ['polish','Same batch. COD before: 800 mg/L. COD after: 240 mg/L.|Kelompok sama. COD sebelum: 800 mg/L. COD selepas: 240 mg/L.',true,'Two readings from one batch show the change.|Dua bacaan daripada satu kelompok menunjukkan perubahan itu.'],
   ['intake','COD before: 800 mg/L. No reading after treatment.|COD sebelum: 800 mg/L. Tiada bacaan selepas rawatan.',false,'One reading can’t show a change.|Satu bacaan tidak dapat menunjukkan perubahan.'],
   ['river','A photo. The water looks clear.|Sekeping foto. Air nampak jernih.',false,'We can’t read COD from a photo.|Kita tidak boleh membaca COD daripada foto.']]},
  {claim:'“The engine made electricity from biogas this hour.”|“Enjin menghasilkan elektrik daripada biogas pada jam ini.”',hint:'Look for gas going in and power coming out, at the same time.|Cari gas yang masuk dan elektrik yang keluar pada masa yang sama.',slips:[
   ['gas','Same hour. Biogas used: 40 m³. Electricity made: 80 kWh.|Jam yang sama. Biogas digunakan: 40 m³. Elektrik dihasilkan: 80 kWh.',true,'It records the gas used and the electricity made in the same hour.|Slip ini merekodkan gas yang digunakan dan elektrik yang dihasilkan pada jam yang sama.'],
   ['digester','The dome is full of gas.|Kubah penuh dengan gas.',false,'Stored gas hasn’t made any electricity yet.|Gas yang disimpan belum menghasilkan elektrik.'],
   ['river','The village lights are on.|Lampu di kampung menyala.',false,'Those lights could be using another power supply.|Lampu itu mungkin menggunakan bekalan elektrik lain.']]},
  {claim:'“At 10:00, there was less oxygen downstream than upstream.”|“Pada jam 10:00, oksigen di hilir kurang daripada di hulu.”',hint:'We need both places at the same time.|Kita perlukan kedua-dua tempat pada masa yang sama.',slips:[
   ['river','10:00. Oxygen upstream: 7 mg/L. Downstream: 5 mg/L.|10:00. Oksigen di hulu: 7 mg/L. Di hilir: 5 mg/L.',true,'Both places were measured at the same time. It doesn’t tell us the cause.|Kedua-dua tempat diukur pada masa yang sama. Slip ini tidak memberitahu puncanya.'],
   ['polish','10:00. The basin has many bubbles.|10:00. Kolam mempunyai banyak gelembung.',false,'This is about the basin, not the river.|Ini tentang kolam, bukan sungai.'],
   ['sludge','An angler says fishing was slow today.|Seorang pemancing berkata hari ini kurang ikan.',false,'Many things can change a day’s fishing. This isn’t an oxygen reading.|Banyak perkara boleh mempengaruhi hasil memancing. Ini bukan bacaan oksigen.']]},
  {claim:'“Heap 2 is ready to use on the palms.”|“Longgokan 2 sedia digunakan pada pokok sawit.”',hint:'Check which heap each slip is about.|Semak setiap slip adalah tentang longgokan yang mana.',slips:[
   ['sludge','Heap 2, checked today. Result: passed for use on palms.|Longgokan 2, disemak hari ini. Keputusan: lulus untuk pokok sawit.',true,'It’s the right heap, and it was checked for this use.|Ini longgokan yang betul, dan ia disemak untuk kegunaan ini.'],
   ['intake','Heap 1, checked last week. Result: passed.|Longgokan 1, disemak minggu lepas. Keputusan: lulus.',false,'That’s a different heap.|Itu longgokan yang lain.'],
   ['digester','Heap 2 looks dark and dry.|Longgokan 2 nampak gelap dan kering.',false,'Looks don’t replace a check.|Rupa tidak menggantikan semakan.']]}
 ];
 const empty=[
  {claim:'“The water from the basin is safe to drink.”|“Air dari kolam ini selamat diminum.”',hint:'Did any slip test it for drinking?|Adakah mana-mana slip mengujinya untuk minuman?',done:'Right. Nobody tested this water for drinking, so we can’t make that claim.|Betul. Tiada siapa menguji air ini untuk minuman, jadi kita tidak boleh membuat dakwaan itu.',slips:[
   ['polish','COD after treatment: 240 mg/L.|COD selepas rawatan: 240 mg/L.',false,'One COD reading can’t tell us that water is safe to drink.|Satu bacaan COD tidak dapat menunjukkan air selamat diminum.'],
   ['river','The water is clear and has no smell.|Air jernih dan tidak berbau.',false,'Clear water can still contain harmful things.|Air jernih masih boleh mengandungi bahan berbahaya.'],
   ['intake','A worker says it’s fine.|Seorang pekerja berkata air itu elok.',false,'An opinion isn’t a test.|Pendapat bukan ujian.']]},
  {claim:'“The darkest water has the highest COD.”|“Air paling gelap mempunyai COD paling tinggi.”',hint:'Is there a COD reading on any slip?|Adakah bacaan COD pada mana-mana slip?',done:'Right. These slips only describe colour. We’d need COD readings to compare.|Betul. Slip ini hanya menerangkan warna. Kita perlukan bacaan COD untuk membandingkannya.',slips:[
   ['intake','The intake water is dark brown.|Air di takungan masuk berwarna coklat gelap.',false,'Colour alone doesn’t give us COD.|Warna sahaja tidak memberi kita nilai COD.'],
   ['polish','The basin water is pale.|Air di kolam berwarna cerah.',false,'Colour alone doesn’t give us COD.|Warna sahaja tidak memberi kita nilai COD.'],
   ['river','The river looks green.|Sungai nampak hijau.',false,'This doesn’t compare COD at all.|Ini langsung tidak membandingkan COD.']]}
 ];
 function evidenceSteps(rng){
  const chosen=mix([...mix(cases,rng).slice(0,3),mix(empty,rng)[0]],rng);
  return chosen.map((c,i)=>{const noneRight=!c.slips.some(s=>s[2]),done=noneRight?c.done:c.slips.find(s=>s[2])[3];
   return {id:'case'+i,round:i,act:'match',ask:c.claim,hint:c.hint,done,options:[...mix(c.slips,rng).map(([spot,slip,ok,why])=>({spot,text:NAMES[spot],slip,ok,why})),
    {text:none,none:true,ok:noneRight,why:noneRight?done:'One slip does support this claim. Read them once more.|Ada satu slip yang menyokong dakwaan ini. Baca semuanya sekali lagi.'}]}});
 }

 /* ---------- a short practice that never counts ---------- */
 const practice={
  courier:()=>({id:'try',act:'fetch',practice:true,ask:'Practice: “Bring me water from the river.”|Latihan: “Bawakan air dari sungai.”',hint:'Choose the marker above the river.|Pilih penanda di atas sungai.',done:'That’s how you send the drone. Now for a real request.|Begitulah cara menghantar dron. Sekarang permintaan sebenar.',options:['river','intake'].map(p=>({spot:p,text:NAMES[p],ok:p==='river',why:p==='river'?'That’s how you send the drone. Now for a real request.|Begitulah cara menghantar dron. Sekarang permintaan sebenar.':'That’s the intake. Try the marker above the river.|Itu takungan masuk. Cuba penanda di atas sungai.'}))}),
  flow:()=>({id:'try',act:'hop',matter:'water',at:'polish',to:'river',practice:true,ask:'Practice: follow the pipe from the polishing basin. Where does it end?|Latihan: ikut paip dari kolam penggilapan. Di manakah ia berakhir?',hint:'It runs under the ground and stops at the river bank.|Paip itu berada di bawah tanah dan berhenti di tebing sungai.',done:'You followed the water to the river. Now start from the beginning.|Anda mengikut air hingga ke sungai. Sekarang mula dari awal.',options:['intake','river'].map(p=>({spot:p,text:NAMES[p],ok:p==='river',why:p==='river'?'You followed the water to the river. Now start from the beginning.|Anda mengikut air hingga ke sungai. Sekarang mula dari awal.':'The pipe goes the other way.|Paip itu menghala ke arah lain.'}))}),
  evidence:()=>({id:'try',act:'match',practice:true,ask:'Practice: “It rained at the mill today.”|Latihan: “Hari ini hujan di kilang.”',hint:'Read both slips, then choose the right one again.|Baca kedua-dua slip, kemudian pilih slip yang betul sekali lagi.',done:'That slip is about the same place and the same day. Now try a real case.|Slip itu tentang tempat dan hari yang sama. Sekarang cuba kes sebenar.',options:[
   {spot:'intake',text:NAMES.intake,slip:'Rain gauge at the mill, today: 12 mm.|Tolok hujan di kilang, hari ini: 12 mm.',ok:true,why:'That slip is about the same place and the same day. Now try a real case.|Slip itu tentang tempat dan hari yang sama. Sekarang cuba kes sebenar.'},
   {spot:'river',text:NAMES.river,slip:'It rained in another town.|Hujan turun di bandar lain.',ok:false,why:'That’s a different place.|Itu tempat lain.'}]})
 };
 const steps={courier:courierSteps,flow:flowSteps,evidence:evidenceSteps};
 const build=(id,rng=Math.random)=>steps[id](rng);

 // Two tries are scored. After the second miss the answer is shown and explained.
 class Tally{
  constructor(steps){this.max=steps.filter(s=>!s.practice).length*2;this.log=new Map()}
  answer(step,option){
   const e=this.log.get(step.id)||{tries:0,points:null,practice:!!step.practice};if(e.points!==null)return {again:true,points:e.points};
   e.tries++;const ok=!!option.ok,shown=!ok&&!step.practice&&e.tries>=2;
   if(ok)e.points=e.tries===1?2:1;else if(shown)e.points=0;
   this.log.set(step.id,e);return {ok,shown,points:e.points,tries:e.tries};
  }
  get total(){let n=0;for(const e of this.log.values())if(!e.practice)n+=e.points||0;return n}
  get first(){let n=0;for(const e of this.log.values())if(!e.practice&&e.points===2)n++;return n}
  get stars(){const r=this.total/this.max;return r>=.85?3:r>=.6?2:1}
 }
 globalThis.RoleGames={list,NAMES,build,practice,Tally,none};
})();
