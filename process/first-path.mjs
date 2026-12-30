/*
 The first visit on screen: problem, prediction, lab, result. The rules are in
 first-path-state.mjs. The page underneath is the full site; it is only kept out of sight,
 so "Go to the simulator" shows it at once without loading again. calm-home.mjs keeps it quiet.
*/
import {pick} from './words.mjs?v=lab101';
import {store,demo,OWN} from './learner.mjs?v=lab123';
import {recordCase} from './records-state.mjs?v=lab49';
import {lightCase} from './light-state.mjs?v=lab49';
import {scenarios} from './settling-state.mjs?v=lab49';
import {steps,read,write,fresh,reach,starts,finished,ids} from './first-path-state.mjs?v=lab116';

const names=['A','B'],BOOK='pome.evidence.v1',root=document.documentElement,q=s=>document.querySelector(s);
const pair=recordCase(lightCase(...names.map(n=>scenarios.find(s=>s.name===n)))),[a,b]=pair.rows;
const low=pair.rows[pair.low].name,clear=a.percent>b.percent?a.name:b.name;
const titles=['Problem|Masalah','Prediction|Ramalan','Lab|Makmal','Result|Keputusan'];
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=pick(text);if(cls)e.className=cls;return e};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const raw=()=>{try{return store.getItem(BOOK)}catch{return null}};
let S,box,before=[],watch=0,job=0,lab='';

// Water colour follows the light reading: less light through the sample, darker water.
function bottle(row,value){
 const w=1-row.percent/100,f=el('figure',null,'easy-bottle'),mix=(x,y)=>Math.round(x+(y-x)*w);
 f.innerHTML=`<svg class="easy-glass" viewBox="0 0 90 130" aria-hidden="true"><path d="M33 8h24v20c0 6 17 12 17 28v58a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10V56c0-16 17-22 17-28z" fill="#dff3ea22" stroke="#bfe3d6" stroke-width="2.5"/><path d="M19 58h52v55a8 8 0 0 1-8 8H27a8 8 0 0 1-8-8z" fill="rgb(${mix(214,96)} ${mix(222,64)} ${mix(176,28)})"/><rect x="30" y="3" width="30" height="9" rx="3" fill="#d9f58a"/><path d="M26 62v46" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></svg>`;
 const c=el('figcaption');c.append(el('b','Sample '+row.name+'|Sampel '+row.name),el('span',row.percent+'% light passes through|'+row.percent+'% cahaya menembusi'));
 if(value){const n=el('strong','COD '+row.cod+' ');n.append(el('small','mg O₂/L'));c.append(n)}f.append(c);return f
}
const parts=[
 body=>{
  body.append(el('div',null,'easy-cover'),el('h1','Clear water. Is it clean water?|Air jernih. Adakah airnya bersih?'),
   el('p','A palm oil mill makes brown wastewater called POME. When untreated POME enters a river, microbes break down its waste and use up oxygen. Fish need that oxygen.|Kilang kelapa sawit menghasilkan air sisa perang yang dipanggil POME. Apabila POME yang tidak dirawat masuk ke sungai, mikrob menguraikan sisanya dan menggunakan oksigen. Ikan memerlukan oksigen itu.'),
   el('p','The mill treats its water first. Nadia, the lab analyst, has two treated samples. Your job: find out if we can judge them by looking.|Kilang merawat airnya dahulu. Nadia, juruanalisis makmal, mempunyai dua sampel air terawat. Tugas anda: cari sama ada kita boleh menilainya dengan melihat sahaja.'));
  const next=button('Look at the samples →|Lihat sampel itu →',()=>go(1),'primary');body.append(el('p','Four short steps.|Empat langkah ringkas.','easy-small'),row(next))
 },
 body=>{
  body.append(el('h1','Which sample has the lower COD?|Sampel manakah mempunyai COD lebih rendah?'),
   el('p','COD shows how much waste in the water can be oxidised. A lower number means less of this waste.|COD menunjukkan banyaknya sisa dalam air yang boleh dioksidakan. Nombor lebih rendah bermaksud sisa ini kurang.'));
  const set=el('div',null,'easy-pair');set.setAttribute('role','group');set.setAttribute('aria-label',pick('Your prediction|Ramalan anda'));
  for(const r of [a,b]){const c=button(null,()=>{S.guess=r.name;save();draw();box.querySelector(`[data-guess="${r.name}"]`)?.focus()},'easy-choice');c.dataset.guess=r.name;c.setAttribute('aria-pressed',String(S.guess===r.name));c.append(bottle(r));set.append(c)}
  const next=button('Test it in the lab →|Uji di makmal →',()=>go(2),'primary');next.disabled=S.guess===null;
  const note=el('p',S.guess?'You predict sample '+S.guess+'. A prediction is not marked right or wrong.|Anda meramalkan sampel '+S.guess+'. Ramalan tidak diberi markah.':'Choose one sample. A guess is fine.|Pilih satu sampel. Agak dahulu pun boleh.','easy-small');note.setAttribute('role','status');
  body.append(set,note,row(next,button('← Back|← Kembali',()=>go(0))))
 },
 body=>{
  body.append(el('h1',{table:'Read both reports|Baca kedua-dua laporan',done:'Test finished|Ujian selesai',left:'The test is not finished yet|Ujian belum selesai'}[lab]||'Print both COD reports|Cetak kedua-dua laporan COD'));
  const say=el('p',{load:'The 3D lab is opening. This can take a little while the first time.|Makmal 3D sedang dibuka. Kali pertama mungkin mengambil sedikit masa.',table:'The 3D lab did not open here, so read the same numbers from these cards.|Makmal 3D tidak dapat dibuka di sini, jadi baca nombor yang sama pada kad ini.',
   done:'Your readings are saved in the evidence book.|Bacaan anda disimpan dalam buku bukti.',left:'Open the station again to finish it.|Buka semula stesen untuk menyiapkannya.'}[lab]||'Follow Nadia: print A and B, then answer her three questions.|Ikut Nadia: cetak A dan B, kemudian jawab tiga soalannya.');say.setAttribute('role','status');body.append(say);
  if(lab==='table'){const set=el('div',null,'easy-pair');set.append(bottle(a,true),bottle(b,true));body.append(set)}
  const ready=S.pair!==null||lab==='table',more=[];
  if(ready)more.push(button('See the result →|Lihat keputusan →',()=>{if(S.pair===null){S.pair='table';save()}go(3)},'primary'));
  if(lab==='left')more.push(button('Open the station again|Buka semula stesen',enter,ready?'':'primary'));
  more.push(button('← Back|← Kembali',()=>go(1)));body.append(row(...more))
 },
 body=>{
  const right=S.guess===low;
  body.append(el('h1',`Sample ${low} has the lower COD|Sampel ${low} mempunyai COD lebih rendah`),
   el('p',right?`Your prediction matches the reading: sample ${S.guess}.|Ramalan anda sepadan dengan bacaan: sampel ${S.guess}.`:`You predicted sample ${S.guess}. The reading shows sample ${low}. That is why we test.|Anda meramalkan sampel ${S.guess}. Bacaan menunjukkan sampel ${low}. Sebab itulah kita menguji.`));
  const set=el('div',null,'easy-pair'),top=Math.max(a.cod,b.cod);
  for(const r of [a,b]){const f=bottle(r,true),bar=el('div',null,'easy-bar');bar.style.setProperty('--n',r.cod/top);bar.setAttribute('aria-hidden','true');f.append(bar);set.append(f)}
  body.append(set,el('p',clear===low?`Sample ${clear} is clearer and its COD is also lower. Another pair can show the opposite.|Sampel ${clear} lebih jernih dan CODnya juga lebih rendah. Pasangan lain boleh menunjukkan sebaliknya.`:`Sample ${clear} is clearer, but its COD is higher. Dissolved waste can stay in clear water where we cannot see it.|Sampel ${clear} lebih jernih, tetapi CODnya lebih tinggi. Sisa terlarut boleh kekal dalam air jernih tanpa kita nampak.`));
  body.append(el('h2',`Can we now say that sample ${low} is safe to release into a river?|Bolehkah kita kata sampel ${low} selamat dilepaskan ke sungai?`));
  const ask=el('div',null,'easy-row');[['Yes, its COD is lower|Ya, CODnya lebih rendah',0],['Not yet, we need more tests|Belum, kita perlukan ujian lain',1]].forEach(([t,i])=>{const c=button(t,()=>{S.safe=i;save();draw();box.querySelectorAll('.easy-row button')[i]?.focus()});c.setAttribute('aria-pressed',String(S.safe===i));ask.append(c)});
  const why=el('p',S.safe===null?'':S.safe?'Correct. COD is one test. A real decision also needs other tests and the limits set for that mill.|Betul. COD ialah satu ujian. Keputusan sebenar juga memerlukan ujian lain dan had yang ditetapkan untuk kilang itu.':'Not quite. “Lower” only compares the two samples. It does not tell us if the water is safe. Try the other answer.|Belum tepat. “Lebih rendah” hanya membandingkan dua sampel. Ia tidak memberitahu sama ada air itu selamat. Cuba jawapan satu lagi.','easy-why');why.setAttribute('role','status');
  body.append(ask,why);
  if(S.safe===1){body.append(el('h2','What next?|Apa seterusnya?'),row(button('Compare three treatment systems|Bandingkan tiga sistem rawatan',()=>leave(true,'.grid'),'primary'),button('Play Mill Arcade|Main Mill Arcade',()=>{leave(true);location.href='./arcade.html'}),button('Go to the simulator|Terus ke simulator',()=>leave(true))))}
  body.append(el('p','All values are invented for class. They are not plant measurements.|Semua nilai direka untuk kelas. Ini bukan ukuran loji.','easy-small'))
 }
];
const row=(...list)=>{const r=el('div',null,'easy-row');r.append(...list);return r};
const save=()=>write(store,S);
function draw(){
 const far=reach(S),head=el('div',null,'easy-head'),list=el('ol');list.setAttribute('aria-label',pick('Your path|Laluan anda'));
 titles.forEach((t,i)=>{const li=el('li'),c=button(null,()=>go(i));c.append(el('i',String(i+1)),el('span',t));c.disabled=i>far;if(i===S.step)c.setAttribute('aria-current','step');li.append(c);list.append(li)});
 head.append(list,button('Go to the simulator|Terus ke simulator',()=>leave(false),'easy-skip'));
 const body=el('div',null,'easy-body');box.setAttribute('aria-label',pick('First steps|Langkah pertama'));box.replaceChildren(head,body);root.dataset.easy=steps[S.step];parts[S.step](body)
}
const heading=()=>{const h=box.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
function go(i){
 if(i===S.step||i>reach(S))return;const from=S.step;S.step=i;save();if(from===2)stop();
 if(i===2)enter();else draw();window.scrollTo(0,0);heading()
}
function stop(){job++;clearInterval(watch);const x=q('.handover:not([hidden]) .ho-close');x?.click();const back=q('.lab-leave');if(back&&!back.closest('[hidden]'))back.click()}
const until=async(f,ms,mine)=>{const t=performance.now();while(performance.now()-t<ms&&mine===job){const v=f();if(v)return v;await new Promise(r=>setTimeout(r,120))}return null};
async function enter(){
 const mine=++job;clearInterval(watch);lab='load';draw();before=ids(raw());window.tab?.('studio');
 if(!q('[data-option="1"]')?.classList.contains('active'))q('[data-option="1"]')?.click();
 try{await window.pomeLoad3D?.('reactor')}catch{}
 const ready=await until(()=>window.pomeStage&&q('.reactor-view:not(.ponds-view):not([aria-busy])'),20000,mine);if(mine!==job)return;
 if(!ready||!window.pomeStage.station('cod',names)){lab='table';draw();heading();return}
 // The learner has already predicted, so Nadia can go straight to the printer.
 if(q('.handover')?.dataset.phase==='predict-cod')q('.records-panel .ho-choices')?.children[names.indexOf(S.guess)]?.click();
 lab='open';draw();q('.reactor-frame')?.scrollIntoView({block:'nearest'});
 watch=setInterval(()=>{
  const id=S.pair===null||S.pair==='table'?finished(raw(),names,before):null,open=!!q('.handover:not([hidden])');let next=lab;
  if(id){S.pair=id;save()}
  if(S.pair!==null&&(open||id))next='done';else if(!open)next=S.pair===null?'left':'done';else next='open';
  if(next!==lab||id){lab=next;draw()}
 },400)
}
function leave(done,to){
 if(S.step===2)stop();if(done)S.done=true;else{S=fresh();S.done=true}
 save();box.remove();box=null;root.classList.remove('easy');delete root.dataset.easy;window.dispatchEvent(new Event('resize'));
 window.scrollTo(0,0);const h=q(to||'.brief');if(to)h?.scrollIntoView({block:'start'});if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function open(again){
 if(box)return;S=again?fresh():read(store);box=el('section',null,'easy-path');box.dataset.noi18n='';q('header').after(box);root.classList.add('easy');root.classList.remove('easy-wait');
 if(again)save();if(S.step===2)enter();else draw();window.scrollTo(0,0);if(again)heading()
}
addEventListener('pome-lang',()=>{if(box)draw()});
if(q('#studio')){
 window.pomeEasy=()=>open(true);
 // The film opens a 3D place on the full page.
 window.pomeEasyLeave=()=>{if(box)leave(false)};
 if(starts({store,own:OWN,search:location.search,hash:location.hash,demo}))open(false)
}
root.classList.remove('easy-wait');
