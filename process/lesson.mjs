/*
 40-minute lesson mode and a pre/post test, for SMK learners and their teacher.
  - A sticky step bar: Investigate 5 · Explore 10 · Experiment 8 · Decide 10 · Reflect 7 min.
    Each step takes the class to the right tab and section, with a countdown the teacher
    can pause; it never moves on by itself.
  - Six tasks before ("What do you think?") and six after (Reflect) about another river and mill.
  - One learning record that gathers the prediction, saved runs, decision, quiz, pre/post
    scores and lesson progress; it can be printed for the teacher or downloaded.
 Bilingual: uses window.pomeLang() from i18n.mjs and re-renders on the "pome-lang" event.
*/
import {learnerReport,reportHTML,summaryHTML,teacherHTML} from './report.mjs?v=lab117';
import {classPanels} from './class-panel.mjs?v=lab123';
import {sourcePanels} from './sources-panel.mjs?v=lab123';
import {sheet,printPage} from './print.mjs?v=lab118';
import {read as proofs} from './proof.mjs?v=lab104';
import {pick} from './words.mjs?v=lab101';
import {parts,plans} from './demo-plan.mjs?v=lab92';
import {TASKS,scores,keep as keepRound} from './think-state.mjs?v=lab116';
import {chooseDemo} from './demo.mjs?v=lab123';
import {open as openLetter} from './letter-state.mjs?v=lab118';
import {letterHTML} from './letter-page.mjs?v=lab123';
import {passed as pass} from './goal-model.mjs?v=lab107';
import {learner,store,tab as brief,demo} from './learner.mjs?v=lab123';
const $=id=>document.getElementById(id);
const L=()=>window.pomeLang?.()==='en'?'en':'ms';
const tx=(en,ms)=>L()==='en'?en:ms;
const KEY='pome-lesson';
let S;try{S=JSON.parse(store.getItem(KEY))}catch{}S=Object.assign({on:false,step:0,left:null,running:false,started:null},S||{});
// What the learner thought before and after is kept on its own, in think-state.mjs.
const fresh=()=>Object.assign(S,scores(store));fresh();
const save=()=>{try{const {pre,post,preA,postA,...own}=S;store.setItem(KEY,JSON.stringify(own))}catch{}};

const STEPS=[
 {en:'Investigate',ms:'Siasat',min:5,goEn:'Say what you think in six tasks, then read the Start-here briefing and make a prediction.',goMs:'Tunjukkan apa yang anda fikir dalam enam tugasan, kemudian baca taklimat Mula di sini dan buat ramalan.',go(){tab('studio');if(S.pre===null)openTest('pre',null,openBrief);else openBrief();}},
 {en:'Explore',ms:'Teroka',min:10,goEn:'Answer three questions in the palm oil mill and follow one bunch to the POME tank. Then choose a pathway there and follow the pipe into the treatment plant.',goMs:'Jawab tiga soalan di kilang sawit dan ikut satu tandan ke tangki POME. Kemudian pilih satu laluan di situ dan ikut paip ke loji rawatan.',go(){tab('studio');window.pomeMill?.(document.querySelector('.mill-entry button'))}},
 {en:'Experiment',ms:'Eksperimen',min:8,goEn:'Predict first, then change one slider at a time and watch the 3D picture. Save three runs.',goMs:'Ramal dahulu, kemudian ubah satu gelangsar pada satu masa dan lihat gambar 3D. Simpan tiga larian.',go(){tab('studio');scrollTo('.stage')}},
 {en:'Decide',ms:'Putuskan',min:10,goEn:'Answer the mill manager with your partner: two reasons, one problem, one condition.',goMs:'Jawab pengurus kilang bersama rakan: dua sebab, satu masalah, satu syarat.',go(){tab('challenge')}},
 {en:'Reflect',ms:'Refleksi',min:7,goEn:'Answer the three mill questions again. Do six new tasks, compare then and now, and write your letter. Then save your learning record.',goMs:'Jawab semula tiga soalan kilang. Buat enam tugasan baharu, banding dulu dan kini, dan tulis surat anda. Kemudian simpan rekod pembelajaran.',go(){tab('challenge');if(S.post===null)openTest('post');else if(!openLetter(store).letter&&window.pomeLetter)window.pomeLetter();else showRecord()}}
];

function tab(id){window.tab?.(id)}
// The lesson bar stays at the top of the page: stop below it, so it covers nothing.
function scrollTo(sel){setTimeout(()=>{const e=document.querySelector(sel),b=document.querySelector('.lesson-bar');if(!e)return;e.style.scrollMarginTop=S.on&&b&&getComputedStyle(b).position==='sticky'?b.offsetHeight+6+'px':'';e.scrollIntoView({behavior:'smooth',block:'start'})},120)}
function openBrief(){const b=document.querySelector('.brief');if(b?.classList.contains('folded'))b.querySelector('.brief-fold')?.click();scrollTo('.brief')}

/* ---------- step bar ---------- */
const bar=document.createElement('div');bar.className='lesson-bar';bar.setAttribute('role','region');
// During a demonstration the demo has its own bar in this place.
// While no lesson runs, its buttons sit in the cover of the simulator, so that the 3D model is on the first screen.
const studio=document.getElementById('studio'),cover=studio?.querySelector('.field-cover');
function place(){if(demo)return;const rest=!S.on&&cover&&!studio.classList.contains('hidden'),to=rest?cover:document.querySelector('header');
 bar.classList.toggle('at-rest',!!rest);if(rest?bar.parentElement!==cover:bar.previousElementSibling!==to)rest?cover.append(bar):to?.after(bar)}
place();if(studio)new MutationObserver(place).observe(studio,{attributes:true,attributeFilter:['class']});
let tick=0;
function fmtTime(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
// Everything a teacher or lecturer needs stands in one list.
const item=(cls,name,say)=>`<button type="button" class="${cls}"><b>${name}</b><small>${say}</small></button>`;
const teach=()=>`<details class="teach"><summary>${tx('More ways','Cara lain')}</summary><div class="teach-list">${document.getElementById('doors')?item('doors-start',tx('The three doors','Tiga pintu masuk'),tx('Learner, teacher or explore','Murid, guru atau teroka')):''}${document.getElementById('film')?item('film-start',tx('Watch the film','Tonton filem'),tx('Two minutes, with three questions','Dua minit, dengan tiga soalan')):''}${item('class-start',tx('My class','Kelas saya'),tx('Card, missions and your result','Kad, misi dan keputusan anda'))}${item('lesson-start',tx('40-minute lesson','Pelajaran 40 minit'),tx('Five steps with a timer','Lima langkah dengan pemasa'))}${(S.post!==null?item('think-start',tx('Then and now','Dulu dan kini'),tx('What you thought before, and what you think now','Fikiran anda sebelum ini dan sekarang')):S.pre!==null?item('think-start',tx('What do you think now?','Apa anda fikir sekarang?'),tx('Six new tasks, after you have learned','Enam tugasan baharu, selepas belajar')):item('think-start',tx('What do you think?','Apa anda fikir?'),tx('Six short tasks, before you learn','Enam tugasan pendek, sebelum belajar')))}${item('letter-start',tx('Letter in a bottle','Surat dalam botol'),tx('Look back and write to yourself','Imbas kembali dan tulis kepada diri anda'))}${item('easy-start',tx('Easy path','Laluan mudah'),tx('One short step at a time','Satu langkah pendek pada satu masa'))}${item('brief-start',tx('What is POME?','Apa itu POME?'),tx('Four short cards with pictures','Empat kad pendek bergambar'))}${item('mill-start',tx('Enter the mill','Masuk kilang'),tx('Where the dirty water begins','Tempat air kotor bermula'))}${item('river-start',tx('The river over 14 days','Sungai selama 14 hari'),tx('Watch oxygen and fish day by day','Lihat oksigen dan ikan hari demi hari'))}<div class="teach-sub">${tx('For teachers','Untuk guru')}</div>${[['room','Teacher’s page','Pusat guru','Your learners, graphs and groups','Murid anda, graf dan kumpulan'],['game','Game for the class','Permainan kelas','Teams answer together on the big screen','Pasukan menjawab serentak pada skrin besar'],['guide','Teacher’s guide','Panduan guru','Rubric, class results and sources','Rubrik, keputusan kelas dan sumber'],['demo','Lecturer demo','Demo pensyarah','5, 8 or 10 minutes, with notes','5, 8 atau 10 minit, dengan nota'],['check','Check this computer','Semak komputer ini','Before a class or a demo','Sebelum kelas atau demo'],['offline','Use without internet','Guna tanpa internet','Save the voices and see what is stored','Simpan suara dan lihat apa yang disimpan'],['trial','Trial with learners','Percubaan dengan murid','Form and tasks for 3 to 5 learners','Borang dan tugasan untuk 3 hingga 5 murid'],['print','Print the mill process','Cetak proses kilang','One page, with the three pathways','Satu halaman, dengan tiga laluan'],['blank','Print the worksheet','Cetak lembaran kerja','The same page with blanks','Halaman yang sama dengan tempat kosong']].map(([k,en,ms,a,b])=>`<button type="button" data-teach="${k}"${k==='demo'||k==='check'?' aria-haspopup="dialog"':''}${k==='demo'?' class="demo-start"':''}><b>${tx(en,ms)}</b><small>${tx(a,b)}</small></button>`).join('')}</div></details>`;
const teachDo={room(){location.href='./guru.html'},game(){location.href='./permainan.html'},guide(){tab('learn');document.getElementById('guideTabTeacher')?.click();scrollTo('#guideTeacher')},demo:from=>chooseDemo(from),check(from){chooseDemo(from);const go=document.querySelector('.demo-dialog [data-demo=check]');go?.scrollIntoView({block:'nearest'});go?.click()},offline:()=>import('./offline.mjs?v=lab101').then(m=>m.openOffline()),trial(){location.href='./trial.html'},print:()=>window.pomeSheet?.(false),blank:()=>window.pomeSheet?.(true)};
const shut=()=>{const d=bar.querySelector('.teach[open]');if(d)d.open=false};
document.addEventListener('click',e=>{if(!e.target.closest?.('.teach'))shut()});
bar.addEventListener('keydown',e=>{const d=bar.querySelector('.teach[open]');if(e.key==='Escape'&&d){d.open=false;d.querySelector('summary').focus()}});
function render(){
 document.documentElement.classList.toggle('in-lesson',!!S.on);place();if(!S.on){bar.innerHTML=`${teach()}${S.pre!==null||S.post!==null||Object.keys(proofs(store)).length?`<button class="lesson-rec">📄 ${tx('Learning record','Rekod pembelajaran')}</button>`:''}`;bar.setAttribute('aria-label',tx('Lesson mode','Mod pelajaran'));return}
 const st=STEPS[S.step],left=S.left??st.min*60,low=left<=60;
 bar.innerHTML=`<ol class="lesson-steps">${STEPS.map((s,i)=>`<li><button data-step="${i}" class="${i<S.step?'past':''}" aria-current="${i===S.step?'step':'false'}"><span>${i+1}</span>${tx(s.en,s.ms)}<small>${s.min} min</small></button></li>`).join('')}</ol>
  <div class="lesson-now"><p><b>${tx('Now','Sekarang')}:</b> ${tx(st.goEn,st.goMs)}</p>
  <div class="lesson-ctl"><span class="lesson-time ${low?'low':''}" aria-live="off">⏱ ${fmtTime(left)}</span><button data-act="pause">${S.running?tx('Pause','Jeda'):tx('Resume','Sambung')}</button><button data-act="go">${tx('Take me there','Bawa saya ke sana')}</button>${S.step<4?`<button class="primary" data-act="next">${tx('Next step','Langkah seterusnya')} →</button>`:`<button class="primary" data-act="record">📄 ${tx('Learning record','Rekod pembelajaran')}</button>`}<button data-act="end" title="${tx('End lesson mode','Tamat mod pelajaran')}">✕</button></div></div>`;
 bar.setAttribute('aria-label',tx('Lesson mode','Mod pelajaran'));
}
function goStep(i){S.step=Math.max(0,Math.min(4,i));S.left=STEPS[S.step].min*60;S.running=true;save();render();STEPS[S.step].go()}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('lesson-start')){S.on=true;S.started=Date.now();save();goStep(0);return}
 if(b.classList.contains('class-start')){location.href='./kelas.html';return}
 if(b.classList.contains('easy-start')){shut();window.pomeEasy?.();return}
 if(b.classList.contains('doors-start')){const from=bar.querySelector('.teach summary');shut();window.pomeDoors?.(from);return}
 if(b.classList.contains('film-start')){const from=bar.querySelector('.teach summary');shut();window.pomeFilm?.(from);return}
 if(b.classList.contains('think-start')){const from=bar.querySelector('.teach summary');shut();if(S.post!==null)openNow(from);else openTest(S.pre===null?'pre':'post',from);return}
 if(b.classList.contains('brief-start')){shut();tab('studio');openBrief();return}
 if(b.classList.contains('mill-start')){const from=bar.querySelector('.teach summary');shut();window.pomeMill?.(from);return}
 if(b.classList.contains('letter-start')){const from=bar.querySelector('.teach summary');shut();window.pomeLetter?.(from);return}
 if(b.classList.contains('river-start')){const from=bar.querySelector('.teach summary');shut();window.pomeRiver?.(from);return}
 if(b.dataset.teach){const from=bar.querySelector('.teach summary');shut();teachDo[b.dataset.teach](from);return}
 if(b.classList.contains('lesson-rec')){showRecord();return}
 if(b.dataset.step){goStep(+b.dataset.step);return}
 const a=b.dataset.act;if(a==='pause'){S.running=!S.running;save();render()}if(a==='go')STEPS[S.step].go();if(a==='next')goStep(S.step+1);if(a==='record')showRecord();if(a==='end'){S.on=false;save();render()}});
setInterval(()=>{if(!S.on||!S.running||document.hidden)return;const st=STEPS[S.step];S.left=(S.left??st.min*60)-1;if(S.left===0)toast(tx(`Time for ${st.en} is up. Move on when the class is ready.`,`Masa untuk ${st.ms} sudah tamat. Teruskan bila kelas sudah bersedia.`));if(++tick%5===0)save();const t=bar.querySelector('.lesson-time');if(t){t.textContent='⏱ '+fmtTime(S.left);t.classList.toggle('low',S.left<=60)}},1000);

/* ---------- before and after: six tasks ---------- */
const dlg=document.createElement('dialog');dlg.className='th-dialog';dlg.dataset.noi18n='';document.body.append(dlg);
const css=document.createElement('link');css.rel='stylesheet';css.href='./process/think.css?v=lab117';document.head.append(css);
let round=null,opened=null,after=null;
async function openTest(when,from=null,then=null){
 const {rounds}=await import('./think.mjs?v=lab128');round?.close();opened=from??document.activeElement;after=when==='pre'?then:null;dlg.replaceChildren();dlg.classList.remove('over');
 dlg.setAttribute('aria-label',when==='pre'?tx('What do you think?','Apa anda fikir?'):tx('What do you think now?','Apa anda fikir sekarang?'));
 round=rounds(dlg,{when,shelf:brief,draft:String(learner.slot),later:()=>dlg.close(),done(r){keepRound(store,when,r);fresh();refresh();render();ended(when,then)}});
 if(!dlg.open)dlg.showModal()}
dlg.addEventListener('close',()=>{round?.close();round=null;opened?.isConnected&&opened.focus({preventScroll:true});const next=after;after=null;next?.()});
function ended(when,then){
 round?.close();round=null;dlg.replaceChildren();if(when==='post'){openNow(null,then);return}
 const box=document.createElement('section');box.className='th th-end';
 box.innerHTML=`<h2>${tx('Your answers are kept','Jawapan anda disimpan')}</h2><p>${tx('We open them again after you have learned. Then you can see what has changed.','Kita buka semula selepas anda belajar. Ketika itu anda boleh melihat apa yang berubah.')}</p><button type="button" class="th-go">${tx('Start learning','Mula belajar')}</button>`;
 box.querySelector('.th-go').onclick=()=>dlg.close();dlg.append(box);dlg.classList.add('over');dlg.scrollTo(0,0);box.querySelector('h2').tabIndex=-1;box.querySelector('h2').focus()}
// Before and after, side by side. It can be opened again at any time after the second round.
async function openNow(from=null,then=null){
 const {thenAndNow}=await import('./think-now.mjs?v=lab128');round?.close();dlg.replaceChildren();dlg.classList.remove('over');if(!dlg.open)opened=from??document.activeElement;dlg.setAttribute('aria-label',tx('Then and now','Dulu dan kini'));
 const passed=proofs(store);round=thenAndNow(dlg,{store,done:id=>!!passed[id]&&pass(passed[id]),close:()=>dlg.close(),record(){dlg.close();(then||showRecord)()},...(window.pomeLetter?{letter(){opened=null;dlg.close();window.pomeLetter()}}:{}),go(id){opened=null;dlg.close();window.pomeGoals?.start(id)}});
 if(!dlg.open)dlg.showModal();dlg.scrollTo(0,0)}
window.pomeThink=openTest;window.pomeNow=openNow;

/* ---------- one learning record ---------- */
const rec=document.createElement('dialog');rec.className='lesson-test lesson-record';document.body.append(rec);
function gather(){
 let adventure=null;
 try{adventure=JSON.parse(brief.getItem('pome-voyage'))}catch{}
 let poster={};try{poster=JSON.parse(store.getItem('pome-poster'))||{}}catch{}
 const choice=document.querySelector('[data-choice].active')?.textContent||'';
 return {adventure,prediction:{removal:'Just clean the water',recovery:'Clean it and recover resources',depends:'It depends on the mill'}[poster.prediction]||'',missionTasks:Object.values(poster.focus||{}).filter(Boolean).length,
  runs:(typeof runs!=='undefined'?runs:[]).map(v=>({mill:v.scenario,pathway:v.pathway,flow:v.flow,cod:v.cod,residualCOD:Math.round(v.residual),methane:Math.round(v.gas),waterReused:Math.round(v.water)})),
  choice,recommendation:$('reason')?.value||'',letter:openLetter(store).letter,quizScore:typeof lastScore!=='undefined'?lastScore:null,pre:S.pre,post:S.post,report:learnerReport(store),lessonStep:S.on?STEPS[S.step].en:'not started'};
}
function showRecord(){
 const r=gather(),gain=r.pre!==null&&r.post!==null?r.post-r.pre:null;const name=store.getItem('pome-learner')||'';
 rec.innerHTML=`<form method="dialog"><h2>📄 ${tx('Learning record','Rekod pembelajaran')}${demo?' · DEMO':''}</h2>
  <label>${tx('Name','Nama')} <input id="lr-name" value="${name.replace(/"/g,'&quot;')}" placeholder="${tx('Your name','Nama anda')}"></label>
  ${summaryHTML(r.report,pick,{choice:r.choice,reason:r.recommendation,pre:r.pre,post:r.post})}
  ${r.letter?`<div class="rp-say rp-letter"><b>${tx('My letter','Surat saya')}</b>${letterHTML(r.letter)}</div>`:''}
  <table class="rp-work"><tbody>
  <tr><th>${tx('Prediction','Ramalan')}</th><td>${r.prediction||'–'}</td></tr>
  <tr><th>${tx('Mission tasks','Tugasan misi')}</th><td>${r.missionTasks} / 5</td></tr>
  <tr><th>${tx('Saved runs','Larian disimpan')}</th><td>${r.runs.length?r.runs.map((v,i)=>`${i+1}. ${({small:tx('Small mill','Kilang kecil'),medium:tx('Medium mill','Kilang sederhana'),large:tx('Large mill','Kilang besar')})[v.mill]||v.mill} · ${v.pathway} · COD ${v.residualCOD} mg/L · CH₄ ${v.methane} m³/d · ${tx('water','air')} ${v.waterReused} m³/d`).join('<br>'):'–'}</td></tr>
  ${window.pomeGraphHTML?.()?`<tr class="rp-graph"><td colspan="2"><b>${tx('My graph and conclusion','Graf dan kesimpulan saya')}</b>${window.pomeGraphHTML()}</td></tr>`:''}
  <tr data-up><th>${tx('Decision','Keputusan')}</th><td>${r.choice||'–'}</td></tr>
  <tr data-up><th>${tx('Reasons','Hujah')}</th><td>${(r.recommendation||'–').replace(/</g,'&lt;')}</td></tr>
  <tr data-quiz><th>${tx('What I thought','Fikiran saya')}</th><td>${tx('Before','Sebelum')} ${r.pre??'–'} / ${TASKS} → ${tx('After','Selepas')} ${r.post??'–'} / ${TASKS}${gain!==null?` <b>(${gain>0?'+':''}${gain})</b>`:''}${r.post!==null?` <button type="button" class="rp-now" data-now>${tx('Then and now','Dulu dan kini')}</button>`:''}${r.quizScore!=null?` · ${tx('Concept check','Semakan konsep')} ${r.quizScore} / 3`:''}</td></tr>
  ${r.adventure?`<tr><th>Adventure · Aqua One</th><td>${+r.adventure.pre}/3 → ${+r.adventure.post}/3 · ${tx('First scans','Imbasan pertama')} ${+r.adventure.first}/${+r.adventure.total}</td></tr>`:''}
  </tbody></table>
  <div class="rp">${reportHTML(r.report,pick)}</div>
  <p class="lesson-sub">${tx('Your name is only for the printed page. The JSON file has a learner number instead.','Nama anda hanya untuk halaman bercetak. Fail JSON menggunakan nombor pelajar.')}</p>
  <div class="lesson-test-btns"><button value="close" class="ghost">${tx('Close','Tutup')}</button><button type="button" data-dl>${tx('Download (JSON)','Muat turun (JSON)')}</button><button type="button" class="primary" data-print>🖨 ${tx('Print / save as PDF','Cetak / simpan PDF')}</button></div></form>`;
 rec.querySelector('#lr-name').oninput=e=>{try{store.setItem('pome-learner',e.target.value)}catch{}};
 const now=rec.querySelector('[data-now]');if(now)now.onclick=()=>{rec.close();openNow(document.querySelector('.lesson-rec'))};
 rec.querySelector('[data-print]').onclick=()=>window.print();
 rec.querySelector('[data-dl]').onclick=()=>{const blob=new Blob([JSON.stringify({title:'POME Lab learning record',learner:demo?'Demo example':'Learner '+learner.slot,...gather(),assumptions:'Illustrative educational model; not plant predictions or compliance evidence.'},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='pome-learning-record.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 if(!rec.open)rec.showModal();
}
window.pomeRecord=showRecord;
// The printed page is built when printing starts, so Ctrl+P gives the same page as the button.
addEventListener('beforeprint',()=>{if(!rec.open)return;
 const form=rec.querySelector('form').cloneNode(true),name=rec.querySelector('#lr-name').value.trim();form.querySelector('label').remove();form.querySelector('.lesson-test-btns').remove();form.querySelectorAll('.lesson-sub').forEach(p=>p.remove());form.querySelector('h2').remove();form.querySelectorAll('.rp-work tr').forEach(t=>{if('up' in t.dataset||t.cells[1]?.textContent.trim()==='–'||'quiz' in t.dataset&&!/\d/.test(t.cells[1].textContent.replace(/\/ \d/g,'')))t.remove()});if(!form.querySelector('.rp-work tr'))form.querySelector('.rp-work').remove();form.insertAdjacentHTML('beforeend',teacherHTML(pick));
 const top=document.createElement('header'),h=document.createElement('h1'),who=document.createElement('p');h.textContent='POME Lab · '+tx('Learning record','Rekod pembelajaran')+(demo?' · DEMO':'');
 who.textContent=[name||tx('Name: ____________________','Nama: ____________________'),new Date().toLocaleDateString(L()==='en'?'en-GB':'ms-MY'),'SBV60104 · '+tx('Class activity','Aktiviti kelas')].join('  ·  ');top.append(h,who);sheet.replaceChildren(top,...form.childNodes);document.body.classList.add('print-record')});

/* ---------- how the lesson fits together, for the teacher ---------- */
const goTo=(id,sel)=>{tab(id);scrollTo(sel)};
const {fit,results,refresh}=classPanels({
 actions:{lab:()=>goTo('studio','.stage'),easy:()=>window.pomeEasy?.(),offline:()=>import('./offline.mjs?v=lab101').then(m=>m.openOffline()),demo:b=>chooseDemo(b)},
 print:printPage
});
// The demonstration script is the same data as the lecturer demo, so the two never differ.
const script=document.getElementById('demoScript');
function drawScript(){if(!script)return;let t=0;const at=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 script.innerHTML=`<h2>${tx('Demonstration script (8 minutes)','Skrip demonstrasi (8 minit)')}</h2><p>${tx('The lecturer demo opens each place for you and shows these notes. It also has 5 and 10 minute versions.','Demo pensyarah membuka setiap tempat dan memaparkan nota ini. Versi 5 dan 10 minit juga ada.')}</p><ol class="demo">${plans[8].map(([id,sec])=>{const li=`<li><b>${at(t)} · ${pick(parts[id].title)}.</b> ${pick(parts[id].say)} <i>${pick(parts[id].show)}</i></li>`;t+=sec;return li}).join('')}</ol><button type="button" class="primary">${tx('Open the lecturer demo','Buka demo pensyarah')}</button>`;
 script.querySelector('button').onclick=e=>chooseDemo(e.currentTarget)}
drawScript();addEventListener('pome-lang',()=>{drawScript();if(rec.open)showRecord()});
document.getElementById('guideFit')?.replaceWith(fit);fit.after(results);
// The way to a small trial with real learners.
const trial=document.createElement('div');trial.className='panel section';trial.dataset.noi18n='';
function drawTrial(){trial.innerHTML=`<h2>${tx('Trial with 3 to 5 learners','Percubaan dengan 3 hingga 5 murid')}</h2><p>${tx('Six short tasks before and after, five jobs on the site, a short form and an observer sheet. No names are used and nothing leaves the device. The summary uses only real answers.','Enam tugasan pendek sebelum dan selepas, lima kerja pada laman, borang ringkas dan helaian pemerhati. Tiada nama digunakan dan tiada data keluar daripada peranti. Ringkasan hanya menggunakan jawapan sebenar.')}</p><a class="primary" href="trial.html#guru">${tx('Open the trial pack','Buka pek percubaan')}</a>`}
drawTrial();addEventListener('pome-lang',drawTrial);results.after(trial);
// A whole class: learners on the class page, results and graphs on the teacher's page.
const whole=document.createElement('div');whole.className='panel section';whole.dataset.noi18n='';
function drawWhole(){whole.innerHTML=`<h2>${tx('Your whole class','Seluruh kelas anda')}</h2><p>${tx('Learners join with a code and get their own result card. You see who is done, six skills, three objectives and who to help first. Results stay on your device.','Murid masuk dengan kod dan mendapat kad keputusan sendiri. Anda nampak siapa sudah siap, enam kemahiran, tiga objektif dan siapa perlu dibantu dahulu. Keputusan kekal pada peranti anda.')}</p><a class="primary" href="guru.html">${tx('Open the teacher’s page','Buka pusat guru')}</a> <a href="guru.html?contoh" style="display:inline-block;padding:10px 8px">${tx('See an example class','Lihat kelas contoh')}</a> <a href="permainan.html" style="display:inline-block;padding:10px 8px">${tx('Game for the whole class','Permainan seluruh kelas')}</a>`}
drawWhole();addEventListener('pome-lang',drawWhole);fit.after(whole);
// Where the numbers come from, the licences and the use of AI, right after the notes about the model.
document.querySelector('#guideTeacher [data-g="model"]')?.after(...sourcePanels({print:printPage}));
// The old export button now opens the same complete record.
const exp=$('export');if(exp)exp.onclick=showRecord;

/* ---------- toast ---------- */
const toastEl=document.createElement('div');toastEl.className='lesson-toast';toastEl.setAttribute('role','status');document.body.append(toastEl);
function toast(t){toastEl.textContent=t;toastEl.classList.add('show');setTimeout(()=>toastEl.classList.remove('show'),5000)}

window.addEventListener('pome-lang',()=>{render()});
addEventListener('pome-proof',()=>{if(!S.on)render()});
render();
