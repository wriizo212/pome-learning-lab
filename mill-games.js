/*
 POME Lab · Mill Arcade: two games about the palm oil mill itself.
  - Nothing Wasted: nine things leave the machines; send each one to the place where it is useful.
    What was missed the first time comes back once at the end.
  - Oil Detective: the POME is too oily. Take samples, compare them with a normal day, find the
    machine and choose the repair. Two samples are enough, because the third can be worked out.
 The rules come first and can be tested without a page. Oil depths are invented class data.
 Text is 'English|Bahasa Melayu'.
*/
(() => {
 'use strict';
 const BINS=[
  {id:'boiler',icon:'🔥',name:'Boiler|Dandang',use:'burn it for steam|bakar untuk stim'},
  {id:'field',icon:'🌴',name:'Plantation|Ladang',use:'cover the soil|tutup permukaan tanah'},
  {id:'store',icon:'🛢️',name:'Store|Stor hasil',use:'keep it for sale|simpan untuk dijual'},
  {id:'pome',icon:'💧',name:'POME tank|Tangki POME',use:'send it for treatment|hantar untuk dirawat'}
 ];
 // no: why each of the other places is not the best one.
 const ITEMS=[
  {id:'fibre',bin:0,name:'Dry fibre|Serat kering',from:'from the press cake|daripada kek tekan',why:'Dry fibre burns well. Its heat makes steam for the whole mill.|Serat kering mudah terbakar. Habanya menghasilkan stim untuk seluruh kilang.',
   no:{1:'It could lie there, but then the boiler would run short of fuel.|Boleh juga, tetapi dandang akan kekurangan bahan api.',2:'It holds almost no oil, so it is worth more as fuel.|Ia hampir tiada minyak, jadi ia lebih berguna sebagai bahan api.',3:'Solids in the tank only have to be taken out again later.|Pepejal di dalam tangki perlu dikeluarkan semula kemudian.'}},
  {id:'shell',bin:0,name:'Nut shells|Tempurung',from:'from the cracked nuts|daripada biji yang dipecahkan',why:'Hard, dry shell burns hot. It feeds the boiler together with the fibre.|Tempurung yang keras dan kering terbakar dengan panas. Ia dibakar bersama serat.',
   no:{1:'Shell rots very slowly and feeds the soil very little.|Tempurung mereput sangat perlahan dan kurang menyuburkan tanah.',2:'Some mills do sell shell. In this mill the boiler needs it first.|Ada kilang yang menjual tempurung. Di kilang ini, dandang memerlukannya dahulu.',3:'Shell sinks and blocks the pumps.|Tempurung mendap dan menyumbat pam.'}},
  {id:'empty',bin:1,name:'Empty bunch|Tandan kosong',from:'from the thresher|daripada peleraian',why:'On the soil it keeps the ground moist and feeds the palms as it rots.|Di atas tanah, ia mengekalkan kelembapan dan menyuburkan pokok semasa mereput.',
   no:{0:'It is still wet after the steam, so it burns badly.|Ia masih basah selepas distim, jadi ia sukar terbakar.',2:'The fruit is gone. There is nothing left in it to sell.|Buahnya sudah tiada. Tiada apa lagi yang boleh dijual.',3:'A big solid would only fill the tank.|Pepejal yang besar hanya akan memenuhkan tangki.'}},
  {id:'oil',bin:2,name:'Clean palm oil|Minyak sawit bersih',from:'from the top of the settling tank|dari bahagian atas tangki penjernihan',why:'This is what the mill works for.|Inilah hasil utama kilang.',
   no:{0:'The boiler runs on leftovers. The oil is what the mill sells.|Dandang menggunakan sisa. Minyak ialah hasil yang dijual.',1:'Oil on the soil is a loss, and rain can wash it into a drain.|Minyak di atas tanah membazir, dan hujan boleh membawanya ke longkang.',3:'Oil in the POME is money lost, and it makes the COD go up.|Minyak dalam POME merugikan kilang dan menaikkan COD.'}},
  {id:'kernel',bin:2,name:'Palm kernels|Isirong sawit',from:'from the spinning water|daripada air berpusar',why:'Another factory presses the kernels for palm kernel oil.|Kilang lain memerah isirong untuk mendapatkan minyak isirong.',
   no:{0:'They would burn, but a burnt kernel cannot be sold.|Ia boleh terbakar, tetapi isirong yang terbakar tidak dapat dijual.',1:'Kernels still hold oil. Do not leave them on the ground.|Isirong masih mengandungi minyak. Jangan biarkan di atas tanah.',3:'That would waste the oil in them and add waste to the water.|Itu membazirkan minyaknya dan menambah sisa ke dalam air.'}},
  {id:'saved',bin:2,name:'Oil caught from the sludge|Minyak daripada enap cemar',from:'from the separator|daripada pemisah',why:'The separator spins the last oil out of the sludge. It joins the clean oil.|Pemisah mengeluarkan baki minyak daripada enap cemar. Ia dicampur dengan minyak bersih.',
   no:{0:'Oil is worth much more than fuel.|Nilai minyak jauh lebih tinggi daripada bahan api.',1:'Oil on the soil is a loss, and rain can wash it into a drain.|Minyak di atas tanah membazir, dan hujan boleh membawanya ke longkang.',3:'It came from the sludge, but it is oil. Catching it keeps the COD lower.|Ia datang daripada enap cemar, tetapi ia minyak. Menangkapnya menjadikan COD lebih rendah.'}},
  {id:'cond',bin:3,name:'Steriliser condensate|Air kondensat',from:'from the steriliser|daripada pensteril',why:'Hot, oily water. It is the first part of POME and must be treated.|Air panas berminyak. Ia bahagian pertama POME dan mesti dirawat.',
   no:{0:'Water would put the fire out.|Air akan memadamkan api.',1:'It still carries a lot of waste. It must be treated first.|Ia masih membawa banyak sisa. Ia mesti dirawat dahulu.',2:'It is nearly all water, with only a little oil.|Hampir semuanya air, dengan sedikit minyak sahaja.'}},
  {id:'sludge',bin:3,name:'Sludge water|Air enap cemar',from:'from the bottom of the settling tank|dari dasar tangki penjernihan',why:'Brown water full of fine solids. It is the second part of POME.|Air perang yang penuh dengan pepejal halus. Ia bahagian kedua POME.',
   no:{0:'It is far too wet to burn.|Ia terlalu basah untuk dibakar.',1:'Raw sludge water can reach a river. It must be treated first.|Air enap cemar mentah boleh sampai ke sungai. Ia mesti dirawat dahulu.',2:'The oil has already been taken out of it.|Minyaknya sudah dikeluarkan.'}},
  {id:'wash',bin:3,name:'Used wash water|Air cucian terpakai',from:'from the spinning cones|daripada kon berpusar',why:'It carries bits of shell and kernel. It is the third part of POME.|Ia membawa serpihan tempurung dan isirong. Ia bahagian ketiga POME.',
   no:{0:'Water would put the fire out.|Air akan memadamkan api.',1:'It looks thin, but it has not been treated or tested.|Ia nampak cair, tetapi belum dirawat atau diuji.',2:'Nobody buys dirty water.|Tiada siapa membeli air kotor.'}}
 ];
 const mix=(a,rng=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 // Never three in a row for the same place, and never POME twice at the start.
 function deal(rng=Math.random){for(let n=0;n<60;n++){const d=mix(ITEMS,rng);if(d[0].bin!==3&&d.every((x,i)=>i<2||x.bin!==d[i-1].bin||x.bin!==d[i-2].bin))return d}return ITEMS.slice()}

 /* Oil Detective. mm: the oil on top of a jar of water, on a normal day and when this machine is wrong. */
 const STREAMS=[
  {id:'cond',icon:'🌡️',name:'Condensate|Air kondensat',machine:'Steriliser|Pensteril',normal:2,wrong:7,
   sign:'The clock on the door says 120 minutes.|Jam pada pintu menunjukkan 120 minit.',
   ask:'The bunches stayed in the steam too long, so more oil ran out with the water. What do you change?|Tandan terlalu lama distim, jadi lebih banyak minyak keluar bersama air. Apakah yang anda ubah?',
   fix:[['Steam for 75 to 90 minutes again|Stim semula selama 75 hingga 90 minit','The fruit comes loose, and the oil stays in the fruit.|Buah terlerai, dan minyak kekal di dalam buah.'],
    ['Make the steam hotter|Panaskan lagi stim','More heat drives out even more oil. Time was the problem.|Lebih banyak haba mengeluarkan lebih banyak minyak. Puncanya ialah masa.'],
    ['Add cold water to the pipe|Tambah air sejuk ke dalam paip','Then the oil is spread in more water, but it is all still there.|Minyak hanya tersebar dalam lebih banyak air, tetapi semuanya masih ada.']]},
  {id:'sludge',icon:'🟫',name:'Sludge|Enap cemar',machine:'Settling tank|Tangki penjernihan',normal:4,wrong:13,
   sign:'The yellow ring stands high above the line where the oil begins.|Gelang kuning berada jauh di atas garisan tempat minyak bermula.',
   ask:'The oil under the ring leaves with the sludge. What do you change?|Minyak di bawah gelang keluar bersama enap cemar. Apakah yang anda ubah?',
   fix:[['Lower the ring to the line of the oil|Turunkan gelang ke garisan minyak','Now all the floating oil is taken, and only sludge leaves below.|Kini semua minyak terapung diambil, dan hanya enap cemar keluar di bawah.'],
    ['Let the tank cool down|Biarkan tangki menjadi sejuk','Cold oil is thick and parts more slowly from water.|Minyak sejuk menjadi pekat dan lebih lambat terpisah daripada air.'],
    ['Empty the tank faster|Kosongkan tangki dengan lebih cepat','Then the oil has less time to rise.|Minyak akan kurang masa untuk naik.']]},
  {id:'wash',icon:'🌊',name:'Wash water|Air cucian',machine:'Washing floor|Lantai cucian',normal:0,wrong:3,
   sign:'Oil drips from a valve and is washed into the drain.|Minyak menitis dari injap dan dicuci masuk ke longkang.',
   ask:'This water should have no oil at all. What do you do?|Air ini sepatutnya tiada minyak langsung. Apakah yang anda buat?',
   fix:[['Mend the valve and soak up the oil|Baiki injap dan serap minyak itu','The oil is stopped at its source, before it meets the water.|Minyak dihentikan di puncanya, sebelum bercampur dengan air.'],
    ['Wash the floor with more water|Cuci lantai dengan lebih banyak air','That carries more oil into the POME, and makes more POME.|Itu membawa lebih banyak minyak ke dalam POME dan menambah POME.'],
    ['Close the drain|Tutup longkang','The floor would flood, and the oil would still drip.|Lantai akan banjir, dan minyak tetap menitis.']]}
 ];
 const JARS=2;
 const reading=(stream,cause)=>stream.id===cause?stream.wrong:stream.normal;
 // Three cases, each machine once. The order of the repairs is mixed for every case.
 function cases(rng=Math.random){return mix(STREAMS,rng).map(s=>({cause:s.id,order:mix([0,1,2],rng)}))}
 const starsFor=(right,of)=>right>=of*.85?3:right>=of*.55?2:1;
 const rules={BINS,ITEMS,deal,STREAMS,JARS,reading,cases,starsFor};
 globalThis.MillGames=rules;
 const M=globalThis.window?.Missions;if(!M?.add)return;

 const {h,L,stars,coach}=M.kit;
 for(const b of BINS){b.nameL=L(b.name);b.useL=L(b.use)}
 for(const x of ITEMS){x.nameL=L(x.name);x.fromL=L(x.from);x.whyL=L(x.why);x.noL=Object.fromEntries(Object.entries(x.no).map(([k,v])=>[k,L(v)]))}
 for(const s of STREAMS){for(const k of ['name','machine','sign','ask'])s[k+'L']=L(s[k]);s.fixL=s.fix.map(f=>f.map(L))}
 const tool=(i,icon,name,small,act)=>h('button',{class:'g-tool','data-answer':i,onclick:act},h('kbd',{},String(i+1)),h('span',{class:'g-tool-icon'},icon),h('b',{},name),small&&h('small',{},small));

 /* ---------- Nothing Wasted ---------- */
 function sorter(root,api){
  const queue=deal(()=>ArcadeLevel.random()),missed=[],S={at:0,right:0,sent:null,key:0,levels:[0,0,0,0],over:false,busy:false};let item=null,shut=new Set(),timer=0;
  const card=h('div',{class:'mg-card','aria-live':'polite'}),bins=BINS.map((b,i)=>tool(i,b.icon,b.nameL,b.useL,()=>send(i)));
  const help=coach(root,api,()=>({0:L('Is it dry enough to burn, and not worth more as something else?|Adakah ia cukup kering untuk dibakar, dan tidak lebih berharga sebagai benda lain?'),1:L('It is a wet solid with no oil left. Who could use it?|Ia pepejal basah tanpa minyak. Siapakah yang boleh menggunakannya?'),2:L('Is there still oil in it that somebody would buy?|Adakah masih ada minyak yang ingin dibeli orang?'),3:L('It is dirty water. Can it go anywhere before it is treated?|Ia air kotor. Bolehkah ia ke mana-mana sebelum dirawat?')})[item.bin]);
  root.append(card,h('div',{class:'g-tools'},bins),h('p',{class:'g-tip g-3d'},L('Drag the thing on the belt to its place, or choose a place.|Seret benda di atas tali sawat ke tempatnya, atau pilih tempatnya.')),h('div',{class:'g-row'},help.button));
  const view=()=>api.model({play3d:{id:'sorter',item:item?.id||null,turn:S.at,sent:S.sent,key:S.key,levels:S.levels.slice(),shut:[...shut],over:S.over}});
  function next(){
   S.busy=false;shut=new Set();bins.forEach(b=>{b.disabled=false;b.classList.remove('g-no','g-yes')});
   if(S.at>=queue.length&&missed.length){queue.push(...missed.splice(0).map(x=>({...x,again:true})));api.feedback(L('These came back. Try them once more.|Ini kembali semula. Cuba sekali lagi.'),'clue')}
   if(S.at>=queue.length)return end();
   item=queue[S.at];card.replaceChildren(h('small',{},item.again?L('One more time|Sekali lagi'):L('On the belt|Di atas tali sawat')),h('b',{},item.nameL),ArcadeLevel.level<3&&h('span',{},item.fromL));S.sent=null;view();
   api.progress(L('Sorted {n} / {n}|Diasing {n} / {n}').replace('{n}',Math.min(S.at,ITEMS.length)).replace('{n}',ITEMS.length),Math.min(5,1+Math.floor(S.at/ITEMS.length*4)),5)
  }
  function send(i){
   if(S.over||S.busy||shut.has(i))return;const ok=i===item.bin,first=!shut.size;S.sent={item:item.id,bin:i,ok};S.key++;
   if(ok){
    S.busy=true;if(first&&!item.again)S.right++;S.levels[i]++;bins[i].classList.add('g-yes');bins.forEach(b=>b.disabled=true);
    api.feedback(item.whyL,'good');api.sound('good');api.log(item.nameL,true,item.whyL);view();S.at++;clearTimeout(timer);timer=setTimeout(next,window.__gameSpeed>1?60:2600)
   }else{
    shut.add(i);bins[i].disabled=true;bins[i].classList.add('g-no');if(first&&!item.again)missed.push(item);
    const why=item.noL[i];help.wrong(item.nameL,item.whyL);api.feedback(why,'bad');api.sound('bad');api.log(item.nameL,false,why);view()
   }
  }
  function end(){
   S.over=true;item=null;card.remove();view();help.finish();const n=starsFor(S.right,ITEMS.length);api.sound('win');
   api.finish(stars(n)+' '+L('Everything has a place. Right on the first try: {n} of {n}|Semuanya ada tempat. Betul pada cubaan pertama: {n} daripada {n}').replace('{n}',S.right).replace('{n}',ITEMS.length),
    L('Solids become fuel or soil cover. Oil and kernels are sold. Only the dirty water is POME, and it needs treatment.|Pepejal menjadi bahan api atau sungkupan tanah. Minyak dan isirong dijual. Hanya air kotor menjadi POME, dan ia perlu dirawat.'),{right:S.right,of:ITEMS.length})
  }
  api.focus('intake');next();
  return {key(i){bins[i]?.click()},spot(w){const [a,i]=w.split(':');if(a==='bin')send(+i);return true},state:()=>({locked:S.busy,finished:S.over}),destroy(){S.over=true;clearTimeout(timer)},get probe(){return {item,S}}}
 }

 /* ---------- Oil Detective ---------- */
 function leak(root,api){
  const list=cases(()=>ArcadeLevel.random()),S={n:0,right:0,phase:'sample',jars:{},over:false,key:0,fixed:false};let c=null,shut=new Set(),steps=0,noted=false;
  const box=h('div',{class:'mg-leak'});
  const help=coach(root,api,()=>S.phase==='sample'?L('The biggest number is not always the problem. Which one is far from its normal day?|Nombor terbesar tidak semestinya punca. Yang manakah jauh daripada hari biasa?'):S.phase==='who'?(Object.keys(S.jars).length===2&&Object.keys(S.jars).every(k=>S.jars[k]===STREAMS.find(s=>s.id===k).normal)?L('Both jars are normal. So where must the oil come from?|Kedua-dua balang normal. Jadi, dari manakah minyak itu datang?'):L('Compare each jar with its green line.|Bandingkan setiap balang dengan garisan hijaunya.')):L('Stop the oil before it gets into the water.|Hentikan minyak sebelum ia masuk ke dalam air.'));
  root.append(box,h('div',{class:'g-row'},help.button));
  const at=id=>STREAMS.find(s=>s.id===id),view=()=>api.model({play3d:{id:'leak',case:S.n,phase:S.phase,cause:S.phase==='fix'||S.phase==='done'?c.cause:null,jars:{...S.jars},fixed:S.phase==='done',over:S.over,shut:[...shut],key:S.key}});
  const first=()=>{const f=!noted;noted=true;return f};
  function start(){c=list[S.n];S.phase='sample';S.jars={};shut=new Set();noted=false;api.feedback('');draw()}
  function sample(id){if(S.phase!=='sample'||id in S.jars||Object.keys(S.jars).length>=JARS)return;S.jars[id]=reading(at(id),c.cause);S.key++;api.sound('tick');if(Object.keys(S.jars).length>=JARS){S.phase='who';noted=false}draw()}
  function accuse(id){
   if(S.phase!=='who'||shut.has(id))return;const s=at(id),ok=id===c.cause;
   if(ok){if(first())S.right++;S.phase='fix';shut=new Set();noted=false;api.sound('good');api.log(s.machineL,true,s.signL);api.feedback(s.signL,'good')}
   else{first();shut.add(id);S.key++;const why=id in S.jars?L('This jar is the same as on a normal day.|Balang ini sama seperti pada hari biasa.'):L('One of your jars is already far above its normal line. Look at that one.|Salah satu balang anda sudah jauh melebihi garisan biasanya. Lihat balang itu.');help.wrong(s.machineL,why);api.sound('bad');api.log(s.machineL,false,why);api.feedback(why,'bad')}
   draw()
  }
  function repair(k){
   if(S.phase!=='fix'||shut.has(k))return;const s=at(c.cause),[name,why]=s.fixL[k],ok=k===0;
   if(ok){if(first())S.right++;S.phase='done';S.key++;api.sound('good');api.log(name,true,why);api.feedback(why,'good')}else{first();shut.add(k);help.wrong(name,why);api.sound('bad');api.log(name,false,why);api.feedback(why,'bad')}
   draw()
  }
  function on(){S.n++;S.n<list.length?start():end()}
  function draw(){
   const left=JARS-Object.keys(S.jars).length,s=c&&at(c.cause),kids=[];
   const rows=h('ul',{class:'mg-jars'},STREAMS.map(x=>{const v=S.jars[x.id];return h('li',{class:v===undefined?'':v>x.normal?'high':'same'},h('b',{},x.nameL),h('span',{},L('Normal day|Hari biasa'),' ',h('i',{},x.normal+' mm')),h('span',{},L('Today|Hari ini'),' ',h('i',{},v===undefined?'?':v+' mm')))}));
   if(S.phase==='sample')kids.push(h('p',{class:'mg-ask'},L('The POME is too oily this morning. Take two samples: which water carries the extra oil?|POME terlalu berminyak pagi ini. Ambil dua sampel: air manakah yang membawa minyak berlebihan?')),h('p',{class:'mg-left'},L('Jars left:|Baki balang:'),' ',h('b',{},String(left))),rows,h('div',{class:'g-tools'},STREAMS.map((x,i)=>{const b=tool(i,x.icon,x.nameL,x.id in S.jars?L('taken|sudah diambil'):L('take a sample|ambil sampel'),()=>sample(x.id));b.disabled=x.id in S.jars;return b})));
   else if(S.phase==='who')kids.push(h('p',{class:'mg-ask'},L('Where does the extra oil come from?|Dari manakah minyak berlebihan itu datang?')),rows,h('div',{class:'g-tools'},STREAMS.map((x,i)=>{const b=tool(i,x.icon,x.machineL,x.nameL,()=>accuse(x.id));b.disabled=shut.has(x.id);return b})));
   else kids.push(h('p',{class:'mg-ask'},s.askL),h('div',{class:'g-tools mg-fix'},c.order.map((k,i)=>{const b=h('button',{class:'g-tool'+(S.phase==='done'&&k===0?' g-yes':''),'data-answer':S.phase==='done'?null:i,onclick:()=>repair(k)},h('kbd',{},String(i+1)),h('b',{},s.fixL[k][0]));b.disabled=S.phase==='done'||shut.has(k);return b})),S.phase==='done'&&h('div',{class:'g-row'},h('button',{class:'g-cta','data-answer':0,onclick:on},h('kbd',{},'1'),S.n<list.length-1?L('Next morning|Pagi seterusnya'):L('See my result|Lihat keputusan saya'))));
   const had=box.contains(document.activeElement);box.replaceChildren(...kids.filter(Boolean));if(had)box.querySelector('[data-answer]:not(:disabled)')?.focus({preventScroll:true});
   api.progress(L('Morning {n} / {n}|Pagi {n} / {n}').replace('{n}',S.n+1).replace('{n}',list.length),Math.min(5,1+S.n*2),5);view()
  }
  function end(){
   S.over=true;S.phase='done';box.remove();view();help.finish();const of=list.length*2;api.sound('win');
   api.finish(stars(starsFor(S.right,of))+' '+L('Three leaks found and stopped. Right on the first try: {n} of {n}|Tiga kebocoran ditemui dan dihentikan. Betul pada cubaan pertama: {n} daripada {n}').replace('{n}',S.right).replace('{n}',of),
    L('Oil that gets into the POME is money lost, and each kilogram needs about 2.9 kg of oxygen to break down. Stop it at its source.|Minyak yang masuk ke dalam POME merugikan kilang, dan setiap kilogram memerlukan kira-kira 2.9 kg oksigen untuk diuraikan. Hentikannya di punca.'),{right:S.right,of})
  }
  api.focus('intake');start();
  return {key(i){box.querySelector(`[data-answer="${i}"]:not(:disabled)`)?.click()},spot(w){const [a,id]=w.split(':');if(a==='stream'){if(S.phase==='sample')sample(id);else if(S.phase==='who')accuse(id)}return true},state:()=>({locked:false,finished:S.over}),destroy(){S.over=true},get probe(){return {c,S}}}
 }

 M.add({id:'sorter',group:'mill',icon:'♻️',title:L('Nothing Wasted|Tiada yang Terbuang'),subtitle:L('Nine things leave the machines. Send each one where it is useful.|Sembilan benda keluar dari mesin. Hantar setiap satu ke tempat ia berguna.'),make:sorter,at:'intake',
  job:L('Yard supervisor|Penyelia laman kilang'),goal:L('Tell which leftovers of the mill are useful, and which water becomes POME.|Bezakan sisa kilang yang berguna dan air yang menjadi POME.'),
  how:[L('Look at what comes along the belt and where it is from.|Lihat benda di atas tali sawat dan asalnya.'),L('Send it to the boiler, the plantation, the store or the POME tank.|Hantar ke dandang, ladang, stor atau tangki POME.'),L('What you miss comes back once at the end.|Yang tersilap akan kembali sekali lagi pada akhir permainan.')],
  first:{item:null,turn:0,sent:null,key:0,levels:[0,0,0,0],shut:[]}});
 M.add({id:'leak',group:'mill',icon:'🕵️',title:L('Oil Detective|Detektif Minyak'),subtitle:L('Too much oil in the POME. Find the machine that lets it out.|Terlalu banyak minyak dalam POME. Cari mesin yang melepaskannya.'),make:leak,at:'intake',
  job:L('Process inspector|Pemeriksa proses'),goal:L('Compare a reading with a normal day before you decide the cause.|Bandingkan bacaan dengan hari biasa sebelum menentukan punca.'),
  how:[L('Three kinds of water run into the POME tank. You may test two.|Tiga jenis air mengalir ke tangki POME. Anda boleh menguji dua.'),L('Compare the oil in each jar with its green line, a normal day.|Bandingkan minyak dalam setiap balang dengan garisan hijau, iaitu hari biasa.'),L('Name the machine, then choose the repair. The depths are made-up class data.|Namakan mesinnya, kemudian pilih pembaikan. Bacaan ini data kelas yang direka.')],
  first:{case:0,phase:'sample',cause:null,jars:{},shut:[],key:0}})
})();
