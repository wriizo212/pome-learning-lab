/*
 The trial page. A learner answers the quiz, tries the site, answers again and fills in a
 short form. The teacher's part has the guide, the observer sheet, the printed pages and the
 summary. Rules, files and sums are in trial-state.mjs. Nothing leaves this device.
*/
import {pick} from './words.mjs?v=lab101';
import {QUESTIONS} from './quiz.mjs?v=lab95';
import {learner,store,OWN} from './learner.mjs?v=lab100';
import {learnerReport} from './report.mjs?v=lab104';
import * as T from './trial-state.mjs?v=lab62';
import {printed} from './trial-print.mjs?v=lab95';
const main=document.getElementById('trial'),foot=document.querySelector('footer').appendChild(document.createElement('span'));
const el=(tag,text,cls,...kids)=>{const e=document.createElement(tag);if(text)e.textContent=pick(text);if(cls)e.className=cls;e.append(...kids.filter(Boolean));return e};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const link=(text,href,cls)=>{const a=el('a',text,cls);a.href=href;return a};
const say=el('p',null,'say');say.setAttribute('role','status');let message='';
const note=t=>{message=t;say.textContent=pick(t)};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{note('This device could not save. Check that private browsing is off.|Peranti ini tidak dapat menyimpan. Pastikan mod persendirian ditutup.');return false}};
const at=(k,n)=>k+'@P'+n,FILES='pome-trial-files';
const onDevice=()=>Array.from({length:T.PEOPLE},(_,i)=>T.repair(get(at(T.KEY,i+1),null))).filter(Boolean);
const names=['Quiz 1|Kuiz 1','Try the site|Cuba laman','Quiz 2|Kuiz 2','Your view|Pendapat anda','Save|Simpan'];
let S=learner.trial?T.read(store):null,answers=[],order=[],code=0,agree=false;
const keep=()=>{if(!T.write(store,S))note('This device could not save. Tell your teacher.|Peranti ini tidak dapat menyimpan. Beritahu guru anda.')};
const stamp=k=>{S.at[k]??=new Date().toISOString()};
const go=n=>{S.stage=n;keep();message='';draw();scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true})};
const heading=t=>{const h=el('h1',t);h.tabIndex=-1;return h};
function download(name,type,body){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([body],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}

/* ---------- learner ---------- */
function welcome(){
 const used=new Map(onDevice().map(p=>[p.code,p])),box=el('div',null,'codes');box.setAttribute('role','group');box.setAttribute('aria-label',pick('Participant number|Nombor peserta'));
 const start=button('Start|Mula',()=>{
  const old=used.get(code);learner.choose('P'+code);
  if(old)S=old;else{learner.clear();try{for(const k of ['pome-voyage'])sessionStorage.removeItem(k)}catch{}S=T.fresh(code);keep()}
  message='';draw();scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})},'primary big');
 const check=()=>{start.disabled=!code||!agree;start.textContent=pick(used.has(code)?'Continue|Sambung':'Start|Mula')};
 for(let n=1;n<=T.PEOPLE;n++){const p=used.get(n),b=button(String(n),()=>{code=n;for(const x of box.children)x.setAttribute('aria-pressed',String(+x.dataset.n===n));check()});b.dataset.n=n;b.setAttribute('aria-pressed',String(code===n));
  if(p){b.classList.add('used');b.append(el('small',p.saved?'done|siap':'started|sudah mula'))}if(p?.saved)b.disabled=true;box.append(b)}
 const yes=el('input');yes.type='checkbox';yes.checked=agree;yes.onchange=()=>{agree=yes.checked;check()};
 main.append(heading('Help us improve this site|Bantu kami baiki laman ini'),
  el('p','You will answer five questions, try the site, answer the same questions again and tell us what you think.|Anda akan menjawab lima soalan, mencuba laman, menjawab soalan yang sama sekali lagi dan memberi pendapat.','lead'),
  el('ul',null,'plain',el('li','We are testing the site, not you. There is no mark.|Kami menguji laman ini, bukan anda. Tiada markah.'),el('li','Do not write your name anywhere.|Jangan tulis nama anda di mana-mana.'),el('li','You may stop at any time. You do not need to give a reason.|Anda boleh berhenti bila-bila masa. Tidak perlu beri sebab.'),el('li','Your answers stay on this device until you or your teacher saves the file.|Jawapan anda kekal pada peranti ini sehingga anda atau guru menyimpan failnya.')),
  el('h2','Your number|Nombor anda'),el('p','Your teacher gives you a number.|Guru anda akan memberi nombor.'),box,
  el('label',null,'agree',yes,el('span','I want to take part, and my teacher says I may.|Saya mahu menyertai, dan guru saya membenarkannya.')),el('div',null,'row',start));check()}
function quiz(which){
 const first=which==='pre';if(answers.length!==5){answers=Array(5).fill(null);order=QUESTIONS.map(q=>q.a.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]))}
 const done=button(first?'Save and continue|Simpan dan teruskan':'Save my answers|Simpan jawapan saya',()=>{S[which]=answers.map(a=>a===0);stamp(first?'quiz1':'quiz2');answers=[];go(first?1:3)},'primary big'),left=el('p',null,'hint');
 const check=()=>{const n=answers.filter(a=>a===null).length;done.disabled=n>0;left.textContent=n?pick(`${n} left to answer.|${n} soalan lagi.`):''};
 main.append(heading(first?'Quiz 1: before you try the site|Kuiz 1: sebelum mencuba laman':'Quiz 2: the same five questions|Kuiz 2: lima soalan yang sama'),
  el('p',first?'Not sure? Choose “I do not know yet”. That helps us more than a guess.|Tidak pasti? Pilih “Saya belum tahu”. Itu lebih membantu kami daripada meneka.':'Answer from what you know now. You will see the right answers at the end.|Jawab berdasarkan apa yang anda tahu sekarang. Jawapan betul dipaparkan di akhir.','lead'),
  ...QUESTIONS.map((q,i)=>{const f=el('fieldset',null,'question',el('legend',`${i+1}. ${q.en}|${i+1}. ${q.ms}`));for(const a of [...order[i],-1]){const r=el('input');r.type='radio';r.name='q'+i;r.checked=answers[i]===a;r.onchange=()=>{answers[i]=a;check()};f.append(el('label',null,a<0?'unsure':'',r,el('span',a<0?'I do not know yet|Saya belum tahu':q.a[a].join('|'))))}return f}),left,el('div',null,'row',done));check()}
function tryIt(){
 const begin=link(S.at.try?'Back to the site →|Kembali ke laman →':'Open the site →|Buka laman →','index.html','primary big');begin.onclick=()=>{stamp('try');keep()};
 main.append(heading('Try the site|Cuba laman ini'),el('p','Do these in order. If something is not clear, try what you think is right. Your teacher will watch and will help only if you are stuck.|Buat mengikut turutan. Jika ada yang kurang jelas, cuba dahulu apa yang anda rasa betul. Guru akan memerhati dan membantu hanya jika anda tersekat.','lead'),
  el('ol',null,'tasks',...T.tasks.map(t=>el('li',t))),el('p','The tasks stay in a bar at the top of the site. Press “Finish” there when you are ready.|Tugasan ini kekal dalam bar di atas laman. Tekan “Tamat” di situ apabila anda bersedia.'),
  el('div',null,'row',begin,S.at.try&&button('I have finished. Go to quiz 2|Saya sudah tamat. Ke kuiz 2',()=>go(2),'big')))}
function form(){
 const missing=el('p',null,'hint'),done=button('Save and see the answers|Simpan dan lihat jawapan',()=>{stamp('form');go(4)},'primary big');
 const check=()=>{const n=S.rate.filter(r=>r===null).length+(S.device?0:1);done.disabled=n>0;missing.textContent=n?pick(`${n} left to choose. The writing boxes may stay empty.|${n} lagi perlu dipilih. Kotak tulisan boleh dibiarkan kosong.`):''};
 const pickOne=(name,legend,list,now,set)=>{const f=el('fieldset',null,'question rate',el('legend',legend));list.forEach(([v,t])=>{const r=el('input');r.type='radio';r.name=name;r.checked=now===v;r.onchange=()=>{set(v);keep();check()};f.append(el('label',null,'',r,el('span',t)))});return f};
 main.append(heading('What do you think?|Apa pendapat anda?'),el('p','Say what is true for you. A low answer is useful too.|Jawab dengan jujur. Jawapan rendah pun berguna.','lead'),
  ...T.ratings.map((t,i)=>pickOne('r'+i,t,T.scale.map((s,k)=>[k+1,s]),S.rate[i],v=>{S.rate[i]=v})),
  ...Object.entries(T.opens).map(([k,t])=>{const a=el('textarea');a.rows=3;a.maxLength=600;a.value=S.said[k];a.oninput=()=>{S.said[k]=a.value;keep()};return el('label',null,'open',el('b',t),a)}),
  pickOne('device','Which device did you use?|Peranti apakah yang anda guna?',Object.entries(T.devices),S.device,v=>{S.device=v}),
  el('p','Do not write a name or a phone number in the boxes.|Jangan tulis nama atau nombor telefon dalam kotak.','hint'),missing,el('div',null,'row',done));check()}
function use(p){const own=k=>{const v=localStorage.getItem(at(k,p.code));return v},r=learnerReport({getItem:own}),sum=l=>l.reduce((a,b)=>a+b.wrong,0);let steps=false;try{steps=JSON.parse(own('pome-easy'))?.done===true}catch{}return {steps,lab:r.lab.length,wrong:sum(r.lab)+sum(r.tickets)+sum(r.benches)+sum(r.incidents)}}
const score=a=>a.filter(Boolean).length;
function finish(){
 const save=button('Save my file|Simpan fail saya',()=>{download(`POME-percubaan-P${S.code}.json`,'application/json',JSON.stringify(T.learnerFile(S,use(S)),null,1));S.saved=true;keep();draw();note('Saved in Downloads. Give the file to your teacher.|Disimpan dalam Muat turun. Beri fail itu kepada guru anda.')},'primary big');
 main.append(heading('Thank you|Terima kasih'),el('p',`Quiz 1: ${score(S.pre)} of 5. Quiz 2: ${score(S.post)} of 5.|Kuiz 1: ${score(S.pre)} daripada 5. Kuiz 2: ${score(S.post)} daripada 5.`,'lead'),
  el('ol',null,'answers',...QUESTIONS.map((q,i)=>el('li',null,S.post[i]?'ok':'no',el('b',q.en+'|'+q.ms),el('span',(S.post[i]?'✔ ':'✖ ')+pick(S.post[i]?'You were right: |Jawapan anda betul: ':'The answer is: |Jawapannya: ')+pick(q.a[0].join('|')))))),
  el('p','If your teacher will collect results on this same device, you do not need the file.|Jika guru mengumpul keputusan pada peranti ini juga, fail itu tidak diperlukan.'),
  el('div',null,'row',save,button('Next participant|Peserta seterusnya',()=>{S.saved=true;keep();leave()},'big')))}
function leave(){learner.leave();S=null;code=0;agree=false;answers=[];message='';draw();scrollTo(0,0)}

/* ---------- teacher ---------- */
let quit=false,part=0,sure=false,watch={};
const erase=n=>{for(const k of [T.KEY,...OWN])try{localStorage.removeItem(at(k,n))}catch{}};
const imported=()=>{const v=get(FILES,[]);return (Array.isArray(v)?v:[]).map(x=>T.readFile(JSON.stringify(x)).learner).filter(Boolean)};
const people=()=>{const m=new Map(imported().map(p=>[p.code,p]));for(const p of onDevice())m.set(p.code,{...p,use:use(p)});return [...m.values()].sort((a,b)=>a.code-b.code)};
const loadWatch=()=>{watch={};const v=get(T.WATCH,{});for(const r of Object.values(v&&typeof v==='object'?v:{}).map(T.repairRow).filter(Boolean))watch[r.code]=r};
const table=(head,rows,cls)=>el('div',null,'scroll',el('table',null,cls,el('thead',null,'',el('tr',null,'',...head.map(h=>{const c=el('th',h);c.scope='col';return c}))),el('tbody',null,'',...rows.map(r=>el('tr',null,'',...r.map((c,i)=>{const t=document.createElement(i?'td':'th');if(!i)t.scope='row';t.append(c??'–');return t}))))));
function prepare(){
 const steps=[['Ask for permission|Minta kebenaran','Ask your lecturer and the school what permission is needed, including from parents or guardians. Start only when you have it.|Tanya pensyarah dan pihak sekolah tentang kebenaran yang diperlukan, termasuk daripada ibu bapa atau penjaga. Mula hanya selepas mendapatnya.'],
  ['Choose three to five Form 2 learners|Pilih tiga hingga lima murid Tingkatan 2','Choose learners who have not seen the site. Give each one a number from 1 to 12. Do not keep a list of names with the numbers.|Pilih murid yang belum pernah melihat laman ini. Beri setiap murid satu nombor daripada 1 hingga 12. Jangan simpan senarai nama bersama nombor.'],
  ['Open the site once on each device|Buka laman sekali pada setiap peranti','Open this page with internet and wait for “Ready to use without internet”. The button at the bottom of the page shows what is saved. Check the sound and the charge.|Buka halaman ini dengan internet dan tunggu “Sedia digunakan tanpa internet”. Butang di bawah halaman menunjukkan apa yang sudah disimpan. Semak bunyi dan bateri.'],
  ['Read this to the learner|Baca ini kepada murid','“We are testing the site, not you. Please say aloud what you are looking for. I will stay quiet, so you may not get an answer from me. You can stop at any time.”|“Kami menguji laman ini, bukan kamu. Tolong sebut apa yang kamu cari. Saya akan diam, jadi saya mungkin tidak menjawab. Kamu boleh berhenti bila-bila masa.”'],
  ['Watch, and do not teach|Perhati, jangan mengajar','Wait about one minute before helping. If you help, write B. Write where the learner stopped and the words they used.|Tunggu kira-kira satu minit sebelum membantu. Jika anda membantu, tulis B. Catat tempat murid berhenti dan perkataan yang mereka guna.'],
  ['Collect the results|Kumpul keputusan','Results on this device appear under Results. From other devices, add the saved files there.|Keputusan pada peranti ini muncul di bahagian Keputusan. Bagi peranti lain, tambah fail yang disimpan di situ.']];
 return [el('h2','Before, during and after|Sebelum, semasa dan selepas'),el('p','Allow about 30 to 40 minutes for each learner. This is our estimate. Your first learner will show the real time.|Sediakan kira-kira 30 hingga 40 minit bagi setiap murid. Ini anggaran kami. Murid pertama akan menunjukkan masa sebenar.'),
  el('ol',null,'steps',...steps.map(([a,b])=>el('li',null,'',el('b',a),el('span',b)))),el('h2','Printed pages|Helaian bercetak'),
  el('p','Use paper if a device fails. Copy the answers here later with the same number and choose “Paper” as the device.|Guna kertas jika peranti bermasalah. Salin jawapan ke sini kemudian dengan nombor yang sama, dan pilih “Kertas” sebagai peranti.'),
  el('div',null,'row',...[['guide','Teacher guide|Panduan guru'],['watch','Observer sheet|Helaian pemerhati'],['learner','Learner form|Borang murid']].map(([k,t])=>button(t,()=>{const l=pick('en|ms');document.querySelector('.print-sheet')?.remove();const s=printed(k,l,steps);document.body.append(s);document.body.dataset.print=k;print()})))]}
function observe(){
 const rows=Array.from({length:T.PEOPLE},(_,i)=>i+1),known=new Set([1,2,3,4,5,...people().map(p=>p.code),...Object.keys(watch).map(Number)]);
 return [el('h2','What the observer sees|Perkara yang dilihat pemerhati'),el('p','Mark each task for each learner. Leave it empty if you did not see it.|Tandakan setiap tugasan bagi setiap murid. Biarkan kosong jika anda tidak melihatnya.'),
  el('ol',null,'tasks small',...T.tasks.map(t=>el('li',t))),el('p',Object.entries(T.marks).map(([k,t])=>k+' = '+t.split('|')[0]).join(' · ')+'|'+Object.entries(T.marks).map(([k,t])=>k+' = '+t.split('|')[1]).join(' · '),'hint'),
  ...rows.filter(n=>known.has(n)).map(n=>{const r=watch[n]??=T.row(n),box=el('fieldset',null,'watch',el('legend',`Participant ${n}|Peserta ${n}`)),line=el('div',null,'marks');
   T.tasks.forEach((_,i)=>{const s=el('select');s.setAttribute('aria-label',pick(`Participant ${n}, task ${i+1}|Peserta ${n}, tugasan ${i+1}`));s.append(new Option('–',''),...Object.entries(T.marks).map(([k,t])=>new Option(k+' · '+pick(t),k)));s.value=r.marks[i]??'';s.onchange=()=>{r.marks[i]=s.value||null;put(T.WATCH,watch)};line.append(el('label',null,'',el('span',`Task ${i+1}|Tugasan ${i+1}`),s))});
   const t=el('textarea');t.rows=2;t.maxLength=600;t.value=r.note;t.oninput=()=>{r.note=t.value;put(T.WATCH,watch)};box.append(line,el('label',null,'open',el('span','Where did they stop? What did they say?|Di mana mereka berhenti? Apa kata mereka?'),t));return box}),
  el('div',null,'row',button('Save the observer file|Simpan fail pemerhati',()=>{const f=T.observerFile(watch);if(!f.rows.length)return note('Nothing is marked yet.|Belum ada tanda.');download('POME-pemerhati.json','application/json',JSON.stringify(f,null,1));note('Saved in Downloads. Add it under Results on the main device.|Disimpan dalam Muat turun. Tambah fail ini di Keputusan pada peranti utama.')},'primary'))]}
async function add(files){
 const kept=get(FILES,[]),list=Array.isArray(kept)?kept:[],out=[];
 for(const f of files){let raw='';try{if(f.size<2e5)raw=await f.text()}catch{}const r=T.readFile(raw);
  if(r.error){out.push([f.name+': ',r.error]);continue}
  if(r.learner){const p=r.learner,old=people().find(x=>x.code===p.code);
   if(old&&old.at.start!==p.at.start){out.push([f.name+': ',`participant ${p.code} is already here with other answers. This file was not added.|peserta ${p.code} sudah ada dengan jawapan lain. Fail ini tidak ditambah.`]);continue}
   if(!old){list.push(T.learnerFile(p,p.use));if(!put(FILES,list)){list.pop();return}}out.push([f.name+': ',old?`participant ${p.code} was already here.|peserta ${p.code} memang sudah ada.`:`participant ${p.code} added.|peserta ${p.code} ditambah.`]);continue}
  let clash=0;for(const x of r.rows){const w=watch[x.code]??=T.row(x.code);x.marks.forEach((m,i)=>{if(!m)return;if(w.marks[i]&&w.marks[i]!==m)clash++;else w.marks[i]=m});if(x.note&&!w.note.includes(x.note))w.note=(w.note?w.note+' / ':'')+x.note}put(T.WATCH,watch);
  out.push([f.name+': ',`${r.rows.length} observer rows read.${clash?` ${clash} marks were different, so the ones already here were kept.`:''}|${r.rows.length} baris pemerhati dibaca.${clash?` ${clash} tanda berbeza, jadi tanda yang sedia ada dikekalkan.`:''}`])}
 message=out.map(([a,t])=>a+t.split('|')[0]).join(' ')+'|'+out.map(([a,t])=>a+t.split('|')[1]).join(' ');draw()}
function results(){
 const input=el('input');input.type='file';input.multiple=true;input.accept='.json,application/json';input.onchange=()=>add([...input.files]);
 const all=people(),rows=Object.values(watch).filter(r=>r.marks.some(Boolean)||r.note),r=T.summarise(all,rows),out=[el('h2','Results|Keputusan'),el('label',null,'file',el('b','Add files from other devices|Tambah fail daripada peranti lain'),input)];
 if(!all.length&&!rows.length)return [...out,el('p','No results yet. This page shows nothing until real learners have taken part.|Belum ada keputusan. Halaman ini kekal kosong sehingga murid sebenar menyertai.','empty')];
 const n=(a,b)=>`${a} / ${b}`,of=v=>v===null?'–':String(v);
 out.push(el('p',`Participants: ${r.n}. Both quizzes: ${r.paired}. Watched: ${r.watched}.|Peserta: ${r.n}. Kedua-dua kuiz: ${r.paired}. Diperhatikan: ${r.watched}.`,'lead'));
 if(r.unmatched.length)out.push(el('p',`There is an observer row but no learner record for number ${r.unmatched.join(', ')}. Check the number.|Ada baris pemerhati tetapi tiada rekod murid bagi nombor ${r.unmatched.join(', ')}. Semak nombor itu.`,'warn'));
 if(r.first.length)out.push(el('h3','Look at these first|Lihat perkara ini dahulu'),el('ol',null,'first',...r.first.slice(0,3).map(x=>{const t='task' in x?T.tasks[x.task]:T.ratings[x.rating],[en,ms]=t.split('|');return el('li','task' in x?`${en} ${x.count} of ${x.of} needed help or did not finish.|${ms} ${x.count} daripada ${x.of} memerlukan bantuan atau tidak selesai.`:`“${en}” ${x.count} of ${x.of} disagreed.|“${ms}” ${x.count} daripada ${x.of} tidak setuju.`)})));
 if(r.paired)out.push(el('h3','Quiz score out of 5|Skor kuiz daripada 5'),table(['Participant|Peserta','Before|Sebelum','After|Selepas','Change|Perubahan'],[...r.each.map(e=>['P'+e.code,e.before+'',e.after+'',e.change<0?'−'+-e.change:(e.change?'+':'')+e.change]),[pick('Median|Median'),of(r.before),of(r.after),'']]),
  el('h3','Correct answers for each question|Jawapan betul bagi setiap soalan'),table(['Question|Soalan','Before|Sebelum','After|Selepas'],r.questions.map((q,i)=>[`${i+1}. `+pick(QUESTIONS[i].en+'|'+QUESTIONS[i].ms),n(q.before,r.paired),n(q.after,r.paired)])));
 if(r.watched)out.push(el('h3','Tasks|Tugasan'),table(['Task|Tugasan',...Object.values(T.marks)],r.tasks.map((t,i)=>[`${i+1}. `+pick(T.tasks[i]),...['S','B','T'].map(k=>t.seen?n(t[k],t.seen):'–')])));
 if(r.ratings.some(x=>x.n))out.push(el('h3','Learners’ view|Pendapat murid'),table(['Statement|Pernyataan','1','2','3','4','5','Median|Median'],r.ratings.map((x,i)=>[pick(T.ratings[i]),...x.counts.map(String),of(x.middle)])),el('p','1 = Strongly disagree, 5 = Strongly agree. Each number is a count of learners.|1 = Sangat tidak setuju, 5 = Sangat setuju. Setiap nombor ialah bilangan murid.','hint'));
 for(const s of r.said)if(s.list.length)out.push(el('h3',T.opens[s.k]),el('ul',null,'quotes',...s.list.map(x=>{const li=el('li');li.append(`P${x.code}: ${x.text}`);return li})));
 if(r.notes.length)out.push(el('h3','Observer notes|Catatan pemerhati'),el('ul',null,'quotes',...r.notes.map(x=>{const li=el('li');li.append(`P${x.code}: ${x.text}`);return li})));
 if(r.use.length)out.push(el('h3','Use of the site|Penggunaan laman'),table(['Participant|Peserta','Device|Peranti','Minutes|Minit','First four steps|Empat langkah pertama','Lab tests finished|Ujian makmal siap','Wrong tries|Cubaan salah'],r.use.map(u=>['P'+u.code,u.device?pick(T.devices[u.device]):'–',of(u.minutes),pick(u.steps?'Done|Siap':'Not done|Belum'),of(u.lab),of(u.wrong)])),el('p','Minutes run from opening the site to saving quiz 2, breaks included. Paper has no minutes.|Minit dikira dari laman dibuka hingga kuiz 2 disimpan, termasuk rehat. Kertas tiada minit.','hint'));
 const text=T.sentences(r),area=el('textarea');area.readOnly=true;area.rows=7;area.value=[...text,...T.limits.slice(0,2)].map(t=>pick(t)).join(' ');area.setAttribute('aria-label',pick('Text for your report|Teks untuk laporan'));
 if(text.length)out.push(el('h3','Text for your report|Teks untuk laporan'),el('p','Every number comes from the tables above. Read it and add what you changed because of it.|Setiap nombor datang daripada jadual di atas. Baca dan tambah perkara yang anda ubah kerananya.'),area);
 out.push(el('h3','What this cannot show|Perkara yang tidak boleh ditunjukkan'),el('ul',null,'plain',...T.limits.map(l=>el('li',l))),
  el('div',null,'row',text.length&&button('Copy the text|Salin teks',async()=>{try{await navigator.clipboard.writeText(area.value);note('Copied.|Disalin.')}catch{area.select();note('Press Ctrl+C to copy.|Tekan Ctrl+C untuk menyalin.')}},'primary'),button('Save as a table (CSV)|Simpan sebagai jadual (CSV)',()=>{download('POME-percubaan.csv','text/csv;charset=utf-8',T.toCSV(all,rows));note('Saved in Downloads.|Disimpan dalam Muat turun.')}),button('Print the results|Cetak keputusan',()=>{document.querySelector('.print-sheet')?.remove();const s=el('article',null,'print-sheet');s.append(el('h1','POME Lab · Trial results|POME Lab · Keputusan percubaan'));for(const x of main.querySelectorAll('[data-part]>:not(.row,.file,h2)'))if(x===area)s.append(...text.map(t=>el('p',t)));else s.append(x.cloneNode(true));document.body.append(s);document.body.dataset.print='results';print()})),
  el('div',null,'row erase',...(sure?[el('p',`This erases the trial answers of ${all.length} participants and all observer marks from this device. It cannot be undone. Save the CSV first.|Ini memadam jawapan percubaan ${all.length} peserta dan semua tanda pemerhati daripada peranti ini. Ia tidak boleh dibuat asal. Simpan CSV dahulu.`),button('Yes, erase|Ya, padam',()=>{for(let i=1;i<=T.PEOPLE;i++)erase(i);try{localStorage.removeItem(T.WATCH);localStorage.removeItem(FILES)}catch{}learner.leave();S=null;sure=false;loadWatch();draw();note('Trial data erased from this device.|Data percubaan sudah dipadam daripada peranti ini.')},'danger'),button('Keep it|Jangan padam',()=>{sure=false;draw()})]:[button('Erase the trial data on this device|Padam data percubaan pada peranti ini',()=>{sure=true;draw();main.querySelector('.danger').focus()})])));
 return out}
function teacher(){
 const tabs=['Prepare|Sediakan','Watch|Perhatikan','Results|Keputusan'];
 main.append(heading('Trial with 3 to 5 learners|Percubaan dengan 3 hingga 5 murid'),el('nav',null,'tabs',...tabs.map((t,i)=>{const b=button(t,()=>{part=i;sure=false;message='';draw()});if(i===part)b.setAttribute('aria-current','page');return b})),el('section',null,'',...[prepare,observe,results][part]()));main.lastChild.dataset.part=part}

/* ---------- page ---------- */
const isTeacher=()=>location.hash==='#guru';
function draw(){
 main.replaceChildren();document.title=pick('POME Lab · Learner trial|POME Lab · Percubaan murid');
 if(isTeacher())teacher();
 else if(!S)welcome();
 else{main.append(el('ol',null,'path',...names.map((n,i)=>{const li=el('li',null,'',el('i',String(i+1)),el('span',n));if(i<S.stage)li.className='past';if(i===S.stage)li.setAttribute('aria-current','step');return li})));[()=>quiz('pre'),tryIt,()=>quiz('post'),form,finish][S.stage]();
  // Taking part is a choice, so leaving also removes what was answered.
  if(S.stage<4)main.append(el('div',null,'row erase',...(quit?[el('p','This erases your answers and your work in this trial. It cannot be undone.|Ini memadam jawapan dan kerja anda dalam percubaan ini. Ia tidak boleh dibuat asal.'),button('Yes, stop and erase|Ya, berhenti dan padam',()=>{const n=S.code;quit=false;leave();erase(n);draw();note('Your answers are erased.|Jawapan anda sudah dipadam.')},'danger'),button('Carry on|Teruskan',()=>{quit=false;draw()})]:[button('I want to stop|Saya mahu berhenti',()=>{quit=true;draw();main.querySelector('.danger').focus()})])))}
 say.textContent=message?pick(message):'';main.append(say);
 foot.replaceChildren(isTeacher()?link('Learner page|Halaman murid','trial.html#'):link('For the teacher|Untuk guru','trial.html#guru'),link('POME Lab|POME Lab','index.html'))}
addEventListener('hashchange',()=>{message='';sure=false;if(isTeacher())loadWatch();draw();scrollTo(0,0)});
addEventListener('pome-lang',draw);addEventListener('afterprint',()=>{delete document.body.dataset.print;document.querySelector('.print-sheet')?.remove()});
loadWatch();draw();
