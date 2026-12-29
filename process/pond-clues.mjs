import {keep} from './proof-card.mjs?v=lab116';
import {pick} from './words.mjs?v=lab101';

/*
 "Water clues": spot what the water looks like, then choose the test that can confirm it.
 The last clue shows why looks alone are never enough. Every number is invented class data.
*/
export const places={trap:'Oil trap|Perangkap minyak',anaerobic:'Anaerobic pond|Kolam anaerobik',facultative:'Facultative pond|Kolam fakultatif',aerobic:'Aerobic pond|Kolam aerobik'};
const look={
 trap:'Look at the small concrete tank beside the mill. Gold patches collect between its walls.|Lihat tangki konkrit kecil di sebelah kilang. Tompok keemasan terkumpul di antara dindingnya.',
 anaerobic:'Look at the brown pond. It has floating rafts and gas domes, but no machines.|Lihat kolam perang. Ada rakit kotoran terapung dan kubah gas, tetapi tiada mesin.',
 facultative:'Look at the middle pond. It has green patches and calm water.|Lihat kolam tengah. Ada tompok hijau dan airnya tenang.',
 aerobic:'Look at the last pond. Two paddle machines keep its water moving.|Lihat kolam terakhir. Dua mesin kincir menggerakkan airnya.'
};
const oxygen='Oxygen in the water|Oksigen dalam air',oil='Oil and grease|Minyak dan gris',gas='Methane above the water|Metana di atas air';
export const clues=[
 {at:'trap',clue:'Gold patches float between concrete walls.|Tompok keemasan terapung di antara dinding konkrit.',
  tests:[[oil,true],[oxygen,'Oxygen tells us about living conditions in the water. It does not show what the gold patches are.|Oksigen menerangkan keadaan hidup dalam air. Ia tidak menunjukkan apakah tompok keemasan itu.'],['pH|pH','pH tells us how acidic the water is. Oil has its own test.|pH menunjukkan keasidan air. Minyak ada ujiannya sendiri.']],
  data:{title:'Oil and grease (mg/L)|Minyak dan gris (mg/L)',rows:{trap:6000,anaerobic:900,facultative:150,aerobic:20}},
  end:'The highest reading is in the trap. Most of the oil is held here, before the ponds.|Bacaan tertinggi ialah di perangkap. Kebanyakan minyak ditahan di sini, sebelum masuk ke kolam.'},
 {at:'anaerobic',clue:'Gas domes burst between floating brown rafts.|Kubah gas pecah di antara rakit perang yang terapung.',
  tests:[[gas,true],[oil,'Oil would float as a film. We want to know which gas is coming up.|Minyak terapung sebagai lapisan nipis. Kita mahu tahu gas apa yang keluar.'],['A photo of the colour|Gambar warna air','A photo keeps the look, but it cannot name a gas.|Gambar menyimpan rupa sahaja. Ia tidak dapat mengenal pasti gas.']],
  data:{title:'Methane detector (units)|Pengesan metana (unit)',rows:{trap:0,anaerobic:16,facultative:3,aerobic:0}},
  end:'The detector reads highest here. Microbes that live without oxygen make this methane.|Pengesan memberi bacaan tertinggi di sini. Mikrob yang hidup tanpa oksigen menghasilkan metana ini.'},
 {at:'facultative',clue:'Green patches lie on calm water. No machine is running.|Tompok hijau berada di atas air yang tenang. Tiada mesin berjalan.',
  tests:[['Oxygen at the top and the bottom|Oksigen di atas dan di dasar',true],['Oxygen at the top only|Oksigen di atas sahaja','One depth is not enough. This pond behaves differently at the top and the bottom.|Satu kedalaman tidak cukup. Kolam ini berbeza di bahagian atas dan dasar.'],[oil,'Oil and grease was the clue in the trap. The green is algae, which make oxygen.|Minyak dan gris ialah petunjuk di perangkap. Warna hijau ialah alga, yang menghasilkan oksigen.']],
  data:{title:'Oxygen (mg/L): top, then bottom|Oksigen (mg/L): atas, kemudian dasar',rows:{anaerobic:[0,0],facultative:[1.2,0],aerobic:[3.4,3]}},
  end:'Only this pond has oxygen at the top and none at the bottom. Two kinds of microbes work here.|Hanya kolam ini ada oksigen di atas dan tiada di dasar. Dua jenis mikrob bekerja di sini.'},
 {at:'aerobic',clue:'White foam spreads behind turning paddles.|Buih putih merebak di belakang kincir yang berputar.',
  tests:[[oxygen,true],['The colour of the foam|Warna buih','Foam colour cannot tell us how much oxygen has dissolved.|Warna buih tidak menunjukkan berapa banyak oksigen yang larut.'],[gas,'Methane was the clue in the first pond. Here we want to know what the paddles add.|Metana ialah petunjuk di kolam pertama. Di sini kita mahu tahu apa yang ditambah oleh kincir.']],
  data:{title:'Oxygen near the top (mg/L)|Oksigen berhampiran permukaan (mg/L)',rows:{anaerobic:0,facultative:1.2,aerobic:3.4}},
  end:'The paddles mix in air, so this pond has the most oxygen.|Kincir mencampurkan udara, jadi kolam ini mempunyai oksigen paling banyak.'},
 {at:'outlet',clue:'The water going over the weir looks clear. Can we say it is clean?|Air yang melalui empang kelihatan jernih. Bolehkah kita kata ia bersih?',
  tests:[['Not yet. Test its BOD first|Belum. Uji BOD dahulu',true],['Yes. Clear water is clean|Ya. Air jernih itu bersih','Dissolved waste can be invisible. Clear is only how it looks.|Sisa terlarut mungkin tidak kelihatan. Jernih hanyalah rupanya.'],['Yes. It passed three ponds|Ya. Ia sudah melalui tiga kolam','The ponds may not work the same way every day. We still need a result.|Kolam mungkin tidak berfungsi sama setiap hari. Kita masih perlukan keputusan ujian.']],
  data:{title:'BOD (mg/L) of two bottles that look the same|BOD (mg/L) bagi dua botol yang serupa',rows:{'Bottle 1|Botol 1':45,'Bottle 2|Botol 2':180}},
  end:'The bottles look alike, but one needs four times as much oxygen. Looks give a clue. A test gives evidence.|Botol itu serupa, tetapi satu memerlukan oksigen empat kali lebih banyak. Rupa memberi petunjuk. Ujian memberi bukti.'}
];
// The rules of the task, kept apart from the screen so they can be tested.
export function clueRun(){
 let i=0,step='find',tries=0,first=0,missed=false;
 const start=()=>{step=clues[i].at==='outlet'?'confirm':'find';missed=false};
 start();
 return {
  get index(){return i},get step(){return step},get clue(){return clues[i]},get first(){return first},get tries(){return tries},
  find(at){if(step!=='find')return null;tries++;if(at===clues[i].at){step='confirm';return true}missed=true;return false},
  test(n){if(step!=='confirm')return null;tries++;if(clues[i].tests[n][1]===true){step='data';if(!missed)first++;return true}missed=true;return false},
  next(){if(step!=='data')return false;if(i===clues.length-1){step='done';return true}i++;start();return true}
 }
}

export function pondClues({view,surface,inspect,home,visitor,play,labels}){
 const frame=view.querySelector('.reactor-frame'),ui=document.createElement('section'),button=document.createElement('button');
 button.dataset.noi18n='';button.setAttribute('aria-pressed','false');button.dataset.clues='';
 view.querySelector('.reactor-controls').append(button);
 ui.className='pond-clues';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><span class="dots" aria-hidden="true"></span><button data-out></button></header><p class="clue" tabindex="-1"></p><p class="hint"></p><div class="data" hidden></div><p class="say" aria-live="polite"></p><nav></nav>';
 frame.append(ui);
 const q=s=>ui.querySelector(s),nav=q('nav'),say=q('.say'),data=q('.data');
 let run=null,note='',good=null,order=[0,1,2],shuffled=-1;
 const shuffle=()=>{order=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}};
 function show(){
  button.textContent=pick('Water clues|Petunjuk air');ui.setAttribute('aria-label',button.textContent);
  if(!run)return;
  const c=run.clue,done=run.step==='done';
  q('header b').textContent=done?pick('All clues checked|Semua petunjuk disemak'):pick(`Water clue ${run.index+1} of ${clues.length}|Petunjuk air ${run.index+1} daripada ${clues.length}`);
  q('.dots').innerHTML=clues.map((_,i)=>`<i class="${done||i<run.index?'on':i===run.index?'now':''}"></i>`).join('');
  q('[data-out]').textContent=pick('Close|Tutup');
  q('.clue').textContent=done?pick(`You solved ${run.first} of ${clues.length} without a wrong turn.|Anda menyelesaikan ${run.first} daripada ${clues.length} tanpa tersilap.`):pick(c.clue);
  q('.hint').textContent=pick({find:'Where is it? Tap the water or choose a name.|Di manakah ia? Tekan pada air atau pilih nama.',confirm:c.at==='outlet'?'What should we do?|Apa yang patut kita buat?':'You found it. Which test can confirm what you see?|Anda menemuinya. Ujian manakah boleh mengesahkan apa yang anda lihat?',data:'What the test shows. Invented class data.|Keputusan ujian. Data rekaan untuk kelas.',done:'A clue tells you where to look. The test tells you what is there.|Petunjuk memberitahu di mana untuk melihat. Ujian memberitahu apa yang ada.'}[run.step]);
  say.textContent=note?pick(note):'';say.dataset.good=good===null?'':good;
  data.hidden=run.step!=='data';
  if(!data.hidden){
   const rows=Object.entries(c.data.rows),top=Math.max(...rows.flatMap(([,v])=>v));
   data.innerHTML='<b></b><dl></dl>';data.firstChild.textContent=pick(c.data.title);
   for(const [k,v] of rows){const dt=document.createElement('dt'),dd=document.createElement('dd'),values=[v].flat();
    dt.textContent=pick(places[k]||k);dd.innerHTML=values.map(x=>`<i style="width:${x&&Math.max(1.5,x/top*100)}%"></i>`).join('');
    const n=document.createElement('span');n.textContent=values.map(x=>x.toLocaleString('en')).join(' · ');dd.append(n);
    if(k===c.at)dt.className=dd.className='here';data.lastChild.append(dt,dd)}
  }
  nav.replaceChildren();
  const add=(text,fn,cls)=>{const b=document.createElement('button');b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;nav.append(b);return b};
  if(run.step==='find')for(const k in places)add(places[k],()=>find(k));
  if(run.step==='confirm'){if(shuffled!==run.index){shuffled=run.index;shuffle()}for(const n of order)add(c.tests[n][0],()=>test(n))}
  if(run.step==='data')add(run.index===clues.length-1?'Finish|Selesai':'Next clue|Petunjuk seterusnya',next,'go');
  if(done)add('Try again|Cuba semula',begin,'go')
 }
 let cover=0;const measure=()=>{cover=ui.offsetHeight};new ResizeObserver(measure).observe(ui);
 const fx=play.sound.fx,focus=()=>(nav.querySelector('.go')||q('.clue')).focus({preventScroll:true});
 function find(at){
  const ok=run.find(at);if(ok===null)return;
  good=ok;surface.mark(at,ok);
  if(ok){fx.pickup();note='';good=null;inspect(at);show();focus()}
  else{fx.drop();note=look[run.clue.at];say.textContent=pick(note);say.dataset.good='false'}
 }
 function test(n){
  const c=run.clue,ok=run.test(n);if(ok===null)return;good=ok;
  if(ok){fx.success();surface.mark(c.at,true);note=c.end;show();focus()}
  else{fx.drop();note=c.tests[n][1];say.textContent=pick(note);say.dataset.good='false'}
 }
 function next(){run.next();note='';good=null;fx.ui();if(run.step==='done'){keep('clues',run.first,clues.length);home()}else if(run.clue.at==='outlet'){inspect('outlet');surface.mark('outlet',true)}else home();show();focus()}
 function begin(){run=clueRun();shuffled=-1;note='';good=null;home();show();focus()}
 function open(){
  if(visitor.isWalking())visitor.setMode('orbit');view.dispatchEvent(new CustomEvent('guide-open',{detail:'clues'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  ui.hidden=false;view.classList.add('in-clues');button.setAttribute('aria-pressed','true');labels(false);
  frame.scrollIntoView({block:'center'});fx.ui();begin()
 }
 function close(back=true){
  if(ui.hidden)return;
  ui.hidden=true;view.classList.remove('in-clues');button.setAttribute('aria-pressed','false');labels(true);run=null;
  if(back!==false)button.focus({preventScroll:true})
 }
 button.onclick=()=>ui.hidden?open():close();q('[data-out]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='clues')close(false)});
 addEventListener('pome-lang',show);show();
 return {
  // A tap on the water answers the question. Other taps keep their usual meaning.
  tap(stage){if(ui.hidden||run.step!=='find')return !ui.hidden;const key=Object.keys(places)[stage];if(key)find(key);return true},
  close,get active(){return !ui.hidden},get cover(){return cover},get run(){return run}
 }
}
