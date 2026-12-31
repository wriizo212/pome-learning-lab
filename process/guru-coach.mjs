/*
 Practice for a teacher, on the real teacher's page: guru.html?latihan=make, add, help or reflect.
 A panel says what to press and a ring shows where. The class is invented and lives in memory
 only: nothing is read from or written to this device, and no window opens for files or printing.
*/
import {pick} from './words.mjs?v=lab101';
import {el,put,button,link,still} from './class-view.mjs?v=lab123';
import {SKILLS} from './think-state.mjs?v=lab116';
import {sampleRoom} from './class-sample.mjs?v=lab123';
import {STEPS,LESSONS,doneFrom,videoLink} from './tutorial-teacher.mjs?v=lab129';
const HERE=[5,9,14,23],CODES=[17,19,20,22],$=s=>document.querySelector(s),nth=n=>()=>$(`.gu-tabs button:nth-child(${n})`);
const typed=(s,n)=>o=>($(s)?.value.trim().length||0)>=n&&o.quiet>900;
// aim: what to press. ok: when the task is done (by itself: after a press on the aim). take: what a press does here instead.
// also: other things that may be pressed. ask: a question about what is on the page. back: where to go on when the window was closed.
function lesson(id,api){
 const C=api.C,R=api.R,full=()=>{const r=sampleRoom();delete r.sample;r.notes={};return r},sum=()=>R.summary(api.room());
 if(id==='make')return {all:{rooms:[],now:null},tab:'all',tasks:[
  {aim:()=>$('#gn-name'),say:'Write the name of your class|Tulis nama kelas anda',tip:'For example: 2 Amanah|Contohnya: 2 Amanah',ok:typed('#gn-name',2)},
  {aim:()=>$('.gu-new .cl-go'),also:'.gu-new input',say:'Check the number of learners, then press “Make the class”|Semak bilangan murid, kemudian tekan “Buat kelas”',ok:()=>!!api.room()},
  {aim:()=>$('.gu-code .cl-go'),say:'This is your class code. Press “Copy the link”|Ini kod kelas anda. Tekan “Salin pautan”',tip:'Learners open the link, or type the code.|Murid membuka pautan itu, atau menaip kodnya.',take:()=>api.note('In your real class the link is copied now.|Dalam kelas sebenar, pautan disalin sekarang.')},
  {aim:()=>$('#gu-names'),say:'Type one number and one name|Taip satu nombor dan satu nama',tip:'For example: 1 Aina. Invent a name for this practice.|Contohnya: 1 Aina. Reka satu nama untuk latihan ini.',ok:typed('#gu-names',3)},
  {aim:()=>$('#gu-names')?.closest('section').querySelector('button'),also:'#gu-names',say:'Press “Save the names”|Tekan “Simpan nama”',tip:'In a real lesson the names stay on this device.|Dalam pelajaran sebenar, nama kekal pada peranti ini.'},
  {aim:()=>$('.gu-names'),say:'Names are hidden. Press “Show names” to see them|Nama disembunyikan. Tekan “Tunjuk nama” untuk melihatnya',tip:'Hide them again before you use the projector.|Sembunyikan semula sebelum menggunakan projektor.'}],
  end:'You made a class, shared the link and typed a name.|Anda sudah membuat kelas, berkongsi pautan dan menaip nama.'};
 if(id==='add'){const r=full(),keep=r.results;r.results=Object.fromEntries(HERE.map(n=>[n,keep[n]]));const rest=Object.values(keep).filter(x=>!HERE.includes(x.no)&&!CODES.includes(x.no)),n=Object.keys(keep).length;
  return {all:{rooms:[r],now:r.code},tab:'class',tasks:[
  {aim:()=>$('.gu-drop'),say:'Press “Choose result files”|Tekan “Pilih fail keputusan”',tip:`In a real lesson a window opens and you choose the files. Here ${rest.length} practice files come in by themselves.|Dalam pelajaran sebenar, satu tetingkap dibuka untuk anda memilih fail. Di sini ${rest.length} fail latihan masuk sendiri.`,take:()=>api.files(rest.map(x=>new File([JSON.stringify(C.file(x))],C.fileName(x)))),ok:()=>sum().here>=HERE.length+rest.length},
  {aim:()=>$('#gu-codes'),say:'Four learners sent a code. Press this box|Empat murid menghantar kod. Tekan kotak ini',tip:'The practice codes are pasted for you.|Kod latihan akan ditampal untuk anda.',take:()=>{const t=$('#gu-codes');t.value=CODES.map(k=>C.encode(keep[k])).join('\n');t.focus({preventScroll:true})},ok:()=>/POME1/.test($('#gu-codes')?.value||'')},
  {aim:()=>$('#gu-codes')?.closest('section').querySelector('button'),say:'Press “Add these codes”|Tekan “Tambah kod ini”',ok:()=>sum().here>=n},
  {aim:nth(1),say:'Everything is here. Press “Overview”|Semuanya sudah ada. Tekan “Ringkasan”'},
  {see:()=>$('.gu-facts'),say:'Read the numbers. How many learners have joined?|Baca angkanya. Berapa murid sudah masuk?',ask:()=>{const s=sum();return [[String(s.done),0,'That is how many finished the last tasks.|Itu bilangan yang siap tugasan akhir.'],[String(s.here),1],[String(s.size),0,'That is the size of the class.|Itu bilangan murid dalam kelas.']]}}],
  end:'You added files and codes, and read who has joined.|Anda sudah menambah fail dan kod, dan membaca siapa yang sudah masuk.'}}
 const r=full(),all={rooms:[r],now:r.code};
 if(id==='help')return {all,tab:'all',tasks:[
  {aim:nth(2),say:'Press “Learners”|Tekan “Murid”'},
  {aim:()=>$('.gu-sort select'),say:'Change the order to “Needs help first”|Tukar susunan kepada “Perlu bantuan dahulu”',ok:()=>$('.gu-sort select')?.value==='need'},
  {aim:()=>$('.gu-people tbody tr:nth-child(2) .gu-name'),also:'.gu-people tbody tr',say:'Press one learner near the top|Tekan seorang murid di bahagian atas',ok:()=>api.dlg.open},
  {see:()=>$('.gu-dialog .gu-need')||$('.gu-dialog'),back:2,say:'What does this learner need first?|Apakah yang murid ini perlukan dahulu?',ask:()=>{const x=api.room().results[api.opened()],need=x&&R.need(x),i=need?need.i:0;return [0,1,2].map(k=>(i+[2,0,4][k])%6).map(k=>[SKILLS[k].name,+(k===i),'Read the line that starts with “Help first”.|Baca baris yang bermula dengan “Bantu dahulu”.'])}},
  {aim:()=>$('#gu-note'),back:2,say:'Write a short note for yourself|Tulis nota ringkas untuk anda sendiri',tip:'For example: Start with cause and effect.|Contohnya: Mula dengan sebab dan akibat.',ok:typed('#gu-note',4)},
  {aim:()=>$('.gu-dialog .gu-x'),say:'The note is kept. Press “Close”|Nota disimpan. Tekan “Tutup”',ok:()=>!api.dlg.open},
  {aim:nth(3),say:'Press “Questions”|Tekan “Soalan”'},
  {aim:()=>$('.gu-q summary'),also:'.gu-q summary',say:'Press “See the wrong answers”|Tekan “Lihat jawapan salah”',ok:()=>!!$('.gu-q details[open]')},
  {aim:nth(4),say:'See which answer many learners gave. Then press “Groups”|Lihat jawapan yang ramai murid beri. Kemudian tekan “Kumpulan”'},
  {aim:()=>$('main>.cl-row button'),say:'Each group has one need, a friend who can explain and a mission. Press “Copy the groups”|Setiap kumpulan ada satu keperluan, rakan yang boleh menerangkan dan satu misi. Tekan “Salin kumpulan”',take:()=>api.note('In your real class the groups are copied now.|Dalam kelas sebenar, senarai kumpulan disalin sekarang.')}],
  end:'You found one learner, one wrong idea and the groups for the next lesson.|Anda sudah menemui seorang murid, satu idea salah dan kumpulan untuk pelajaran seterusnya.'};
 return {all,tab:'all',tasks:[
  {see:()=>$('.gu-voice'),say:'How many learners say they can explain it by themselves?|Berapa murid berkata mereka boleh menerangkannya sendiri?',ask:()=>{const n=[0,0,0];for(const p of sum().all)if(p.r?.said.teach!=null)n[p.r.said.teach]++;return [[String(n[0]),0,'Those learners said “not yet”.|Murid itu berkata “belum boleh”.'],[String(n[0]+n[1]+n[2]),0,'That is everyone who answered.|Itu semua murid yang menjawab.'],[String(n[2]),1]]}},
  {aim:()=>$('.gu-voice ul button'),also:'.gu-voice ul button',say:'Pick one question for the class. Press the learner who asked it|Pilih satu soalan untuk kelas. Tekan murid yang bertanya',ok:()=>api.dlg.open},
  {aim:()=>$('.gu-dialog .gu-x'),say:'Read the question aloud, without a name. Then press “Close”|Baca soalan itu dengan kuat, tanpa nama. Kemudian tekan “Tutup”',ok:()=>!api.dlg.open},
  {see:()=>$('.gu-plot')?.closest('section'),say:'More tasks are right after the lesson. What can you tell the class?|Lebih banyak tugasan betul selepas pelajaran. Apakah yang boleh anda katakan kepada kelas?',ask:()=>[['The lesson is the only reason|Pelajaran ini satu-satunya sebab',0,'Other things can change an answer too.|Perkara lain juga boleh mengubah jawapan.'],['Our answers changed. What changed your mind?|Jawapan kita berubah. Apa yang mengubah fikiran anda?',1],['Everyone understands everything now|Semua murid sudah faham semuanya',0,'Some learners still have wrong answers.|Masih ada murid yang salah menjawab.']]},
  {aim:()=>$('.gu-names+button'),say:'Press “Print” for your records|Tekan “Cetak” untuk rekod anda',tip:'The print window stays closed in this practice.|Tetingkap cetak tidak dibuka dalam latihan ini.',take(){}},
  {aim:nth(6),say:'Press “Class”|Tekan “Kelas”'},
  {aim:()=>$('.gu-keep .cl-row button'),say:'Press “Save the class file”|Tekan “Simpan fail kelas”',tip:'No file is made in this practice. The real file holds the names, so keep it safe.|Tiada fail dibuat dalam latihan ini. Fail sebenar mengandungi nama, jadi simpan dengan selamat.',take(){}},
  {aim:()=>$('.gu-keep .cl-row button:nth-of-type(3)'),say:'On a shared computer, delete the class at the end. Press “Delete this class”|Pada komputer yang dikongsi, padam kelas pada akhirnya. Tekan “Padam kelas ini”',ok:()=>!!$('.gu-keep .cl-danger')},
  {aim:()=>$('.gu-keep .cl-danger'),say:'This is only the invented class. Press “Yes, delete”|Ini hanya kelas rekaan. Tekan “Ya, padam”',ok:()=>!api.room()}],
  end:'You closed a lesson: the questions, the change, the file and a clean computer.|Anda sudah menutup satu pelajaran: soalan murid, perubahan, fail dan komputer yang bersih.'}
}
export const known=id=>LESSONS.includes(id);
export function begin(id,api){
 const css=el('link');css.rel='stylesheet';css.href=new URL('./guru-coach.css?v=lab129',import.meta.url).href;document.head.append(css);
 const L=lesson(id,api),q=new URLSearchParams(location.search),before=doneFrom(q.get('siap')),after=[...new Set([...before,id])],step=STEPS.find(s=>s.id===id);api.set(L.all,L.tab);
 const box=el('section','gc-box'),ring=el('div','gc-ring');box.dataset.noi18n='';box.setAttribute('role','region');box.setAttribute('aria-live','polite');ring.setAttribute('aria-hidden','true');document.body.append(ring,box);document.body.classList.add('is-coached');
 let n=0,last=performance.now(),hit=false,said='',shown=-1,options=null,over=false,gone=0,follow=0,sided=-1,was=-1;
 const T=()=>L.tasks[n],aim=()=>over?null:(T().aim||T().see)?.()||null;
 function words(){
  const t=T(),bar=el('ol','gc-path');bar.setAttribute('aria-hidden','true');L.tasks.forEach((_,i)=>bar.append(el('li',over||i<n?'past':i===n?'now':'')));box.setAttribute('aria-label',pick('Practice|Latihan'));
  const top=put(el('div','gc-top'),el('b','',`Practice: ${step.name.split('|')[0].toLowerCase()}|Latihan: ${step.name.split('|')[1].toLowerCase()}`),link('gc-leave','Leave|Keluar',videoLink(id,before)));
  if(over){const next=LESSONS[LESSONS.indexOf(id)+1],nx=STEPS.find(s=>s.id===next);const h=el('p','gc-say','Well done|Syabas');h.tabIndex=-1;box.replaceChildren(top,bar,h,el('p','gc-tip',L.end),put(el('div','gc-row'),link('gc-go','Go on with the video|Sambung video',videoLink(id,after)),nx?link('gc-alt',nx.do,`guru.html?latihan=${next}&siap=${after.join(',')}`):link('gc-alt','Make my real class|Buat kelas sebenar saya','guru.html')));h.focus({preventScroll:true});return}
  const say=el('p','gc-say',t.say);const tip=el('p','gc-tip'+(said?' no':''),said||t.tip||'Nothing is saved. Every learner here is invented.|Tiada apa-apa disimpan. Semua murid di sini rekaan.');
  box.replaceChildren(top,bar,say,tip);
  if(t.ask){options??=t.ask();put(box,put(el('div','gc-row gc-ask'),options.map(([text,right,why])=>button('',text.includes('|')?text:text+'|'+text,()=>{if(right)go();else{said=why;words()}}))))}
  document.body.style.setProperty('--coach',box.offsetHeight+'px')}
 function go(){if(over)return;said='';hit=false;options=null;n++;if(n>=L.tasks.length){over=true;n=L.tasks.length-1;ring.classList.remove('on')}shown=-1;last=performance.now();look()}
 // The panel must be inside an open window: the rest of the page cannot be pressed then.
 function look(){
  const home=api.dlg.open?api.dlg:document.body;if(box.parentNode!==home||!box.isConnected)home.append(ring,box);
  if(!over){const t=T();if(t.back!==undefined&&!api.dlg.open){n=t.back;options=null;said='';shown=-1}
   else if(t.ok?t.ok({quiet:performance.now()-last}):hit)return go()}
  if(shown!==n+(over?.5:0)){shown=n+(over?.5:0);words();follow=0}
  const a=aim();if(!a){gone++;ring.classList.remove('on');return}
  if(!follow){follow=1;const r=a.getBoundingClientRect(),low=innerHeight-(innerWidth<=760?box.offsetHeight:0)-16;if(r.top<70||r.bottom>low)a.scrollIntoView({block:r.height>low*.7?'start':'center',behavior:still()?'auto':'smooth'})}
  settle(a);place(a)}
 // The panel stands where it hides least of the place it speaks about, and a short message never lies on it.
 const cover=(p,r)=>Math.max(0,Math.min(p.right,r.right)-Math.max(p.left,r.left))*Math.max(0,Math.min(p.bottom,r.bottom)-Math.max(p.top,r.top));
 function settle(a){
  const r=a.getBoundingClientRect(),note=$('.cl-say');if(note)note.classList.toggle('gc-off',cover(note.getBoundingClientRect(),r)>0);
  if(sided===n||Math.abs(r.top-was)>1){was=r.top;return}sided=n;const b=box.getBoundingClientRect(),w=b.width,at=x=>cover({left:x,right:x+w,top:b.top,bottom:b.bottom},r),R0=at(innerWidth-22-w),L0=at(22);box.classList.toggle('left',innerWidth>760&&R0>r.width*r.height*.06&&L0<R0*.6)}
 function place(a=aim()){if(!a?.isConnected){ring.classList.remove('on');return}const r=a.getBoundingClientRect(),g=7;ring.classList.add('on');ring.classList.toggle('see',!T().aim);ring.style.cssText=`left:${r.left-g}px;top:${r.top-g}px;width:${r.width+2*g}px;height:${r.height+2*g}px`}
 const inside=(e,a)=>a&&(a===e||a.contains(e));
 function press(e){
  if(over||box.contains(e.target)||e.target.closest?.('.lang-switch'))return;const t=T(),a=t.aim?.(),on=inside(e.target,a);
  if(on){if(t.take){e.preventDefault();e.stopPropagation();t.take()}hit=true;last=performance.now();setTimeout(look,30);return}
  if(t.also&&e.target.closest(t.also)){setTimeout(look,30);return}
  if(!e.target.closest('a,button,summary,select,label,input,textarea,tr[class],tbody tr'))return;
  e.preventDefault();e.stopPropagation();said=t.ask?'Answer in this panel first.|Jawab dalam panel ini dahulu.':'Not that one yet. Press the place with the ring.|Belum lagi. Tekan tempat yang bergelang.';words();box.classList.remove('nudge');void box.offsetWidth;box.classList.add('nudge')}
 document.addEventListener('click',press,true);document.addEventListener('mousedown',e=>{if(!over&&e.target.closest?.('select')&&!inside(e.target,T().aim?.()))press(e)},true);
 document.addEventListener('input',()=>{last=performance.now()},true);document.addEventListener('submit',e=>{if(!over&&n===0&&id==='make'){e.preventDefault();e.stopPropagation()}},true);
 addEventListener('scroll',()=>place(),{capture:true,passive:true});addEventListener('resize',()=>place());addEventListener('pome-lang',()=>setTimeout(()=>{options=null;words();place()},0));
 setInterval(look,150);css.onload=()=>{shown=-1;look()};look();window.__coach={get n(){return n},get over(){return over},aim,L}
}
