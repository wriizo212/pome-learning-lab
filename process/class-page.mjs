/*
 The learner's class page: a card with a number and an animal, six tasks, missions in 3D, six new
 tasks, three short questions and the result. The rules, the file and the code are in
 class-card.mjs. Nothing leaves this device until the learner saves the file or copies the code.
*/
import {pick} from './words.mjs?v=lab101';
import {learner,SLOTS} from './learner.mjs?v=lab123';
import {SKILLS,TASKS,read as readThink,keep as keepRound} from './think-state.mjs?v=lab116';
import {rounds} from './think.mjs?v=lab128';
import {thenAndNow} from './think-now.mjs?v=lab128';
import {activities,shown,places} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {CORE,SHORT,UNTIL,ORDER,passed} from './goal-model.mjs?v=lab107';
import {inArcade} from './goal-go.mjs?v=lab112';
import * as C from './class-card.mjs?v=lab123';
import {el,put,button,link,still,animal,animalName,save,copy,mark,legend,river,printSheet,PICS,KIND as KINDS} from './class-view.mjs?v=lab123';
const main=document.getElementById('kelas'),foot=document.querySelector('footer').appendChild(el('span')),{store}=learner;
let S=C.read(store),playing=null,message='',from='',answers=false,leaving=null;
const invite=(()=>{const q=new URLSearchParams(location.search);return {code:C.classCode(q.get('kod')),cls:(q.get('kelas')||'').replace(/\s+/g,' ').trim().slice(0,24)}})();
const form={no:'',cls:invite.cls,code:invite.code,face:'',mine:null};
const say=el('p','cl-say');say.setAttribute('role','status');
const note=t=>{message=t;say.textContent=pick(t);if(t)say.scrollIntoView({block:'nearest'})};
const keep=()=>{if(!C.write(store,S))note('This device could not save. Tell your teacher.|Peranti ini tidak dapat menyimpan. Beritahu guru anda.')};
const heading=t=>{const h=el('h1','',t);h.tabIndex=-1;return h};
const top=()=>{scrollTo(0,0);main.querySelector('h1,h2.th-ask')?.focus({preventScroll:true})};
const go=stage=>{S.at[S.stage]??=new Date().toISOString();S.stage=stage;keep();message='';draw();top()};
const inClass=on=>{try{on?sessionStorage.setItem('pome-class-on','1'):sessionStorage.removeItem('pome-class-on')}catch{}};

/* ---------- the card ---------- */
const others=()=>Array.from({length:SLOTS},(_,i)=>{const n=i+1;return {n,used:learner.used(n),card:C.read(learner.peek(n))}});
const work=()=>learner.used(learner.slot)&&(readThink(store).pre||shown(store).some(a=>a.result));
function cardPicture(){
 const f=form.face||'fish',c=el('div','cc-card');c.setAttribute('aria-hidden','true');const no=+form.no;
 return put(c,river(1,false),put(el('div','cc-strip'),el('span','','POME Lab|POME Lab'),el('span','',form.code?'Code '+form.code+'|Kod '+form.code:'')),animal(f,240),put(el('div','cc-name'),el('b','',no>=1&&no<=C.MOST?C.label(no):'M––'),el('span','',form.cls||'Your class|Kelas anda')))}
function card(){
 const list=others(),here=list.filter(x=>x.card),shape=el('div','cc-side'),redraw=()=>shape.replaceChildren(cardPicture());redraw();
 const field=(id,name,hint,attrs)=>{const w=el('div','cc-field'),l=el('label','',name),i=el('input'),e=el('p','cc-wrong');l.htmlFor=i.id='cc-'+id;Object.assign(i,attrs);i.value=form[id];i.autocomplete='off';e.id=i.id+'-e';e.setAttribute('aria-live','polite');i.setAttribute('aria-describedby',e.id);i.oninput=()=>{form[id]=i.value;e.textContent='';i.removeAttribute('aria-invalid');redraw()};put(w,l,i,hint&&el('small','',hint),e);w.wrong=t=>{e.textContent=pick(t);i.setAttribute('aria-invalid','true');return i};return w};
 const no=field('no','Your number in class|Nombor anda dalam kelas','Your teacher knows which number is yours. Do not write your name.|Guru tahu nombor anda. Jangan tulis nama.',{type:'number',min:1,max:C.MOST,inputMode:'numeric'}),cls=field('cls','Class|Kelas','For example 2 Amanah|Contohnya 2 Amanah',{type:'text',maxLength:24}),code=field('code','Class code|Kod kelas','Four numbers from your teacher. No code? Leave it empty.|Empat nombor daripada guru. Tiada kod? Biarkan kosong.',{type:'text',maxLength:4,inputMode:'numeric'});
 const faces=el('fieldset','cc-faces'),fe=el('p','cc-wrong');fe.setAttribute('aria-live','polite');put(faces,el('legend','','Choose your animal|Pilih haiwan anda'),put(el('div'),C.FACES.map(([id,name])=>{const l=el('label'),r=el('input');r.type='radio';r.name='face';r.value=id;r.checked=form.face===id;r.onchange=()=>{form.face=id;fe.textContent='';redraw()};return put(l,r,animal(id,92),el('span','',name))})),fe);
 // Work that is already here may belong to somebody else.
 let own=null,oe=null;
 if(!here.some(x=>x.n===learner.slot)&&work()){own=el('fieldset','cc-own');oe=el('p','cc-wrong');oe.setAttribute('aria-live','polite');put(own,el('legend','','There is saved work on this device. Is it yours?|Ada kerja yang disimpan pada peranti ini. Itu kerja anda?'),[[true,'Yes, keep my work|Ya, simpan kerja saya'],[false,'No, start new|Bukan, mula baharu']].map(([v,t])=>{const l=el('label'),r=el('input');r.type='radio';r.name='mine';r.checked=form.mine===v;r.onchange=()=>{form.mine=v;oe.textContent=''};return put(l,r,el('span','',t))}),oe)}
 const start=e=>{e.preventDefault();const bad=[],n=Number(form.no);
  if(!Number.isInteger(n)||n<1||n>C.MOST)bad.push(no.wrong(form.no===''?'Write your number first.|Tulis nombor anda dahulu.':`Use a number from 1 to ${C.MOST}.|Guna nombor 1 hingga ${C.MOST}.`));
  if(form.code.trim()&&!C.classCode(form.code))bad.push(code.wrong('A class code has four numbers.|Kod kelas ada empat nombor.'));
  if(!form.face){fe.textContent=pick('Choose one animal.|Pilih satu haiwan.');bad.push(faces.querySelector('input'))}
  if(own&&form.mine===null){oe.textContent=pick('Choose one answer.|Pilih satu jawapan.');bad.push(own.querySelector('input'))}
  if(bad.length){bad[0].focus();return}
  // A new learner on a shared computer gets a place of their own.
  if(here.some(x=>x.n===learner.slot)||own&&!form.mine){const free=list.find(x=>!x.used);if(!free){full=true;draw();top();return}learner.choose(free.n)}
  S=C.fresh({no:n,cls:form.cls,code:form.code,look:form.face});if(readThink(store).pre){S.stage='mission';S.at.pre=readThink(store).pre.at||S.at.start}keep();Object.assign(form,{no:'',face:'',mine:null});message='';inClass(true);draw();top()};
 const f=el('form','cc-form');f.noValidate=true;f.onsubmit=start;const b=el('button','cl-go','Start|Mula');b.type='submit';
 put(f,put(el('div','cc-two'),no,cls),code,faces,own,put(el('div','cl-row'),b,el('small','','Your answers stay on this device until you hand them in.|Jawapan anda kekal pada peranti ini sehingga anda menghantarnya.')));
 put(main,heading(invite.cls?`Welcome, ${invite.cls}|Selamat datang, ${invite.cls}`:'Make your class card|Buat kad kelas anda'),el('p','cl-lead','Six short tasks, missions in 3D, then six new tasks. At the end you see your result.|Enam tugasan pendek, misi 3D, kemudian enam tugasan baharu. Akhir sekali, anda melihat keputusan anda.'),
  put(el('p','cc-first'),link('','First time here? Watch the tutorial|Kali pertama di sini? Tonton tutorial','tutorial.html')),
  here.length>0&&put(el('section','cc-back'),el('h2','','Already started on this computer?|Sudah mula pada komputer ini?'),put(el('div','cc-people'),here.map(x=>{const b=button('cc-person',null,()=>{learner.choose(x.n);S=C.read(store);message='';inClass(S.stage!=='done');draw();top()});return put(b,animal(x.card.face,64),put(el('span'),el('b','',C.label(x.card.no)+(x.card.cls?' · '+x.card.cls:'')),el('small','',C.PARTS[C.STAGES.indexOf(x.card.stage)])))}))),
  put(el('div','cc'),f,shape))}
// Four learners fit on one computer. A place is freed only after a clear yes.
let full=false,free=0;
function crowded(){
 put(main,heading('This computer is full|Komputer ini sudah penuh'),el('p','cl-lead','Four learners are saved here. Your teacher can free one place. Save the result file first.|Empat murid disimpan di sini. Guru anda boleh mengosongkan satu tempat. Simpan fail keputusan dahulu.'),
  put(el('ul','cc-slots'),others().map(x=>{const row=el('li'),name=x.card?C.label(x.card.no)+(x.card.cls?' · '+x.card.cls:''):`Learner ${x.n}, no class card|Pelajar ${x.n}, tiada kad kelas`;
   put(row,x.card&&animal(x.card.face,64),put(el('span'),el('b','',name),x.card&&el('small','',C.PARTS[C.STAGES.indexOf(x.card.stage)])));
   if(free===x.n)put(row,el('p','','This erases this learner’s work from this computer. It cannot be undone.|Ini memadam kerja murid ini daripada komputer. Ia tidak boleh dibuat asal.'),button('cl-danger','Yes, free this place|Ya, kosongkan tempat ini',()=>{learner.choose(x.n);learner.clear();S=null;full=false;free=0;draw();note('The place is free. Make your card.|Tempat sudah kosong. Buat kad anda.')}),button('','Keep it|Jangan padam',()=>{free=0;draw()}));
   else put(row,x.card&&button('','Save the file|Simpan fail',()=>{const p=learner.peek(x.n),r=C.result(p,x.card);save(C.fileName(r),'application/json',JSON.stringify(C.file(r)))}),button('','Free this place|Kosongkan tempat',()=>{free=x.n;draw();main.querySelector('.cl-danger').focus()}));return row})),
  put(el('div','cl-row'),button('','Back|Kembali',()=>{full=false;free=0;draw();top()})))}

/* ---------- six tasks ---------- */
function tasks(when){
 const host=el('div','cl-think');host.dataset.when=when;main.append(host);playing?.close();
 playing=rounds(host,{when,shelf:sessionStorage,draft:'K'+S.id,done(r){playing=null;keepRound(store,when,r);S=C.read(store)??S;go(when==='pre'?'mission':'reflect')}})}

/* ---------- missions ---------- */
function open(id){inClass(true);location.href=(inArcade(id)?'./arcade.html':'./index.html')+'?go='+id}
function missions(){
 const list=shown(store),done=new Map(list.map(a=>[a.id,a.result])),ok=id=>passed(done.get(id)),core=goals.flatMap(g=>CORE[g.id]),n=core.filter(ok).length,some=list.filter(a=>passed(a.result)).length;
 // One mission of every goal first, then the second round.
 const next=[0,1,2].flatMap(i=>goals.map(g=>CORE[g.id][i])).find(id=>!ok(id)),name=id=>activities.find(a=>a.id===id),ready=goals.every(g=>list.some(a=>a.goal===g.id&&passed(a.result)));
 const tile=id=>{const a=name(id),r=done.get(id),b=button('cm-tile'+(ok(id)?' ok':'')+(id===next?' now':''),null,()=>open(id)),i=el('img');i.src=PICS[id];i.alt='';i.loading='lazy';i.decoding='async';return put(b,put(el('span','cm-pic'),i,ok(id)&&mark('a')),put(el('span','cm-text'),el('b','',a.name),el('small','',r?`${r.last} of ${r.of} right|${r.last} daripada ${r.of} betul`:places[a.place])))};
 const big=next&&(()=>{const i=el('img');i.src=PICS[next];i.alt='';const a=name(next);return put(el('section','cm-next'),i,put(el('div'),el('h2','',a.name),el('p','',goals.find(g=>g.id===a.goal).goal),el('p','cm-until',[0,1].map(i=>['Done when ','Siap apabila '][i]+UNTIL[next].split('|')[i]+'.').join('|')),button(ready?'':'cl-go',n?'Start this mission|Mula misi ini':'Start the first mission|Mula misi pertama',()=>open(next))))})();
 const more=el('details','cm-more');put(more,el('summary','','More missions|Misi lain'),put(el('div','cm-grid'),goals.flatMap(g=>ORDER[g.id].slice(3,6)).map(tile)));
 put(main,heading(n===core.length?'All nine missions are done|Sembilan misi sudah siap':some?'Choose your next mission|Pilih misi seterusnya':'Now learn it in 3D|Sekarang belajar dalam 3D'),el('p','cl-lead','Do at least one mission from each objective. The class bar at the top of the page brings you back here.|Buat sekurang-kurangnya satu misi bagi setiap objektif. Bar kelas di atas halaman membawa anda kembali ke sini.'),
  big,put(el('div','cm-goals'),goals.map((g,i)=>{const h=el('h2','',SHORT[g.id]),c=CORE[g.id].filter(ok).length;return put(el('section'),put(el('div','cm-head'),h,el('span','',`${c} of ${CORE[g.id].length}|${c} daripada ${CORE[g.id].length}`)),CORE[g.id].map(tile))})),more,
  readThink(store).post?put(el('section','cm-on'),put(el('div'),el('h2','','Your six tasks are done|Enam tugasan anda sudah siap'),el('p','','New missions are added to your result.|Misi baharu ditambah pada keputusan anda.')),button('cl-go',S.at.reflect?'Back to my result|Kembali ke keputusan saya':'Look back|Imbas kembali',()=>go(S.at.reflect?'done':'reflect'))):put(el('section','cm-on'),put(el('div'),el('h2','','Ready for the last six tasks?|Sedia untuk enam tugasan akhir?'),el('p','',ready?'You have done a mission from every objective.|Anda sudah membuat misi bagi setiap objektif.':'You can go on now, but one mission from each objective will help you.|Anda boleh teruskan sekarang, tetapi satu misi bagi setiap objektif akan membantu anda.')),button(ready?'cl-go':'','Go to the last tasks|Ke tugasan akhir',()=>go('post'))))}

/* ---------- look back ---------- */
function reflect(){
 const done=button('cl-go','See my result|Lihat keputusan saya',()=>{const miss=[];if(S.said.idea===null)miss.push('idea');if(S.said.teach===null)miss.push('teach');for(const k of ['idea','teach'])main.querySelector(`[data-e=${k}]`).textContent=miss.includes(k)?pick('Choose one answer.|Pilih satu jawapan.'):'';if(miss.length){main.querySelector(`[name=${miss[0]}]`).focus();return}from='result';go('done')});
 const ask=(k,title,list,pics)=>{const f=el('fieldset','cr-ask '+k),e=el('p','cc-wrong');e.dataset.e=k;e.setAttribute('aria-live','polite');return put(f,el('legend','',title),put(el('div'),list.map((t,i)=>{const l=el('label'),r=el('input');r.type='radio';r.name=k;r.checked=S.said[k]===i;r.onchange=()=>{S.said[k]=i;keep();e.textContent=''};const p=pics&&el('img');if(p){p.src=`./process/think/${pics[i]}.webp`;p.alt='';p.loading='lazy'}return put(l,r,p,el('span','',t))})),e)};
 const t=el('textarea');t.rows=2;t.maxLength=200;t.value=S.said.ask;t.id='cr-text';t.oninput=()=>{S.said.ask=t.value;keep()};const l=el('label','','What do you still want to know?|Apakah yang masih anda ingin tahu?');l.htmlFor=t.id;
 put(main,heading('Look back at what you learned|Imbas kembali pelajaran anda'),el('p','cl-lead','Two choices and one short question of your own.|Dua pilihan dan satu soalan pendek daripada anda.'),
  ask('idea','Which idea did you understand better today?|Idea manakah yang anda lebih faham hari ini?',SKILLS.map(k=>k.name),['gasp','eat','deep','ponds','plant','test']),ask('teach','Could you explain it to a friend?|Bolehkah anda menerangkannya kepada kawan?',C.TEACH),
  put(el('div','cr-text'),l,t,el('small','','You can leave this empty. Do not write a name.|Ini boleh dibiarkan kosong. Jangan tulis nama.')),put(el('div','cl-row'),done))}

/* ---------- result ---------- */
export const goalSay=g=>g.reached===null?'Not tested yet|Belum diuji':g.reached?g.sure?'Reached|Tercapai':'Reached, make sure of it|Tercapai, pastikan lagi':`${g.after} of ${g.of} tasks right|${g.after} daripada ${g.of} tugasan betul`;
function outcome(){
 const r=C.result(store,S),o=C.outcome(r),was=o.before??0,water=river((from==='result'?was:o.after)/TASKS),reached=o.goals.filter(g=>g.reached).length;
 const show=(v,b)=>{water.set(v/TASKS);for(const x of flip.children)x.setAttribute('aria-pressed',String(x===b))},flip=el('div','co-flip'),one=button('','Before|Sebelum',()=>show(was,one)),two=button('','After|Selepas',()=>show(o.after,two));if(r.pre)put(flip,one,two);two.setAttribute('aria-pressed','true');one.setAttribute('aria-pressed','false');
 if(from==='result'){from='';setTimeout(()=>water.set(o.after/TASKS),still()?0:900)}
 const line=o.gain===null?'You did not do the six tasks before the lesson.|Anda tidak membuat enam tugasan sebelum pelajaran.':o.gain>0?`${o.gain} more than before the lesson|${o.gain} lebih banyak daripada sebelum pelajaran`:o.gain===0?'The same number as before the lesson|Sama banyak seperti sebelum pelajaran':`${-o.gain} fewer than before. Try the missions below again.|${-o.gain} kurang daripada sebelum. Cuba semula misi di bawah.`;
 const hero=put(el('section','co-hero'),water,put(el('div','co-me'),animal(S.face,150),put(el('div'),el('b','',C.label(S.no)),el('span','',S.cls||animalName(S.face)))),put(el('div','co-score'),put(el('p','co-big'),el('strong','',String(o.after)),el('span','',`of ${TASKS} right|daripada ${TASKS} betul`)),el('p','',line)),flip);
 const nextSkill=[...r.post].map((c,i)=>[{z:4,x:3,n:2,b:1,a:0}[c],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1])[0],help=['days','days','tour','flow','versus','evidence'][nextSkill[1]];
 const skills=put(el('table','co-skills'),el('caption','','Your six skills|Enam kemahiran anda'),(()=>{const t=el('thead'),tr=el('tr');for(const h of ['Skill|Kemahiran','Before|Sebelum','After|Selepas']){const c=el('th','',h);c.scope='col';tr.append(c)}t.append(tr);return t})(),put(el('tbody'),SKILLS.map((k,i)=>{const tr=el('tr'),th=el('th','',k.name);th.scope='row';const cell=l=>{const td=el('td');return put(td,mark(l?.[i],k.name))};return put(tr,th,cell(r.pre),cell(r.post))})));
 const code=C.encode(r),box=el('input','co-code');box.readOnly=true;box.value=code;box.setAttribute('aria-label',pick('Result code|Kod keputusan'));
 put(main,heading(reached===3?'You reached all three objectives|Anda mencapai ketiga-tiga objektif':'Your result|Keputusan anda'),hero,
  put(el('section','co-goals'),o.goals.map(g=>{const s=el('section',g.reached?'ok':''),pips=el('span','co-pips');pips.setAttribute('aria-hidden','true');for(let i=0;i<g.of;i++)pips.append(el('i',i<g.after?'on':''));return put(s,el('h2','',SHORT[g.id]),el('p','co-state',goalSay(g)),pips,el('small','',`${g.missions} ${g.missions===1?'mission':'missions'} passed|${g.missions} misi lulus`))})),
  el('p','cl-hint','An objective is reached when both of its tasks are right after the lesson. Missions are practice.|Objektif tercapai apabila kedua-dua tugasannya betul selepas pelajaran. Misi ialah latihan.'),
  put(el('div','co-two'),put(el('section'),skills,legend()),put(el('section','co-next'),el('h2','','Next step for you|Langkah seterusnya'),el('p','',nextSkill[0]?`Practise “${pick(SKILLS[nextSkill[1]].name,false)}” with this mission.|Latih “${pick(SKILLS[nextSkill[1]].name,true)}” dengan misi ini.`:'Everything is right. Try the big case at the river.|Semuanya betul. Cuba kes besar di sungai.'),(()=>{const id=nextSkill[0]?help:'case',i=el('img');i.src=PICS[id];i.alt='';return put(button('cm-tile',null,()=>open(id)),put(el('span','cm-pic'),i),put(el('span','cm-text'),el('b','',activities.find(a=>a.id===id).name)))})(),o.of?el('p','',`Right first time in missions: ${o.first} of ${o.of}.|Betul kali pertama dalam misi: ${o.first} daripada ${o.of}.`):null,button('','Check my answers|Semak jawapan saya',()=>{answers=true;draw();main.querySelector('.tn h2')?.scrollIntoView({block:'start'})}))),
  answers&&el('section','co-answers'),
  put(el('section','co-hand'),el('h2','','Hand in to your teacher|Hantar kepada guru'),el('p','','Choose one way. If your teacher uses this same computer, the result is already there.|Pilih satu cara. Jika guru menggunakan komputer ini juga, keputusan anda sudah ada.'),
   put(el('div','co-ways'),put(el('div'),el('h3','','Result file|Fail keputusan'),el('p','','Best: your teacher also sees your answers.|Terbaik: guru juga melihat jawapan anda.'),button('cl-go','Save my file|Simpan fail saya',()=>{save(C.fileName(r),'application/json',JSON.stringify(C.file(r)));note('Saved in Downloads. Give the file to your teacher.|Disimpan dalam Muat turun. Beri fail itu kepada guru anda.')})),
    put(el('div'),el('h3','','Result code|Kod keputusan'),el('p','','Paste it into the form or chat your teacher uses.|Tampal dalam borang atau ruang sembang guru anda.'),box,button('','Copy the code|Salin kod',async()=>note(await copy(code,box)?'The code is copied.|Kod sudah disalin.':'Press Ctrl+C to copy.|Tekan Ctrl+C untuk menyalin.'))),
    put(el('div'),el('h3','','Printed card|Kad bercetak'),el('p','','One page with your result.|Satu halaman dengan keputusan anda.'),button('','Print my card|Cetak kad saya',()=>paper(r,o))))),
  put(el('div','cl-row'),button('','More missions|Misi lain',()=>go('mission')),button('','Next learner on this computer|Murid seterusnya pada komputer ini',()=>{S=null;inClass(false);message='';answers=false;draw();top()})));
 if(answers)thenAndNow(main.querySelector('.co-answers'),{store,go:open,done:id=>passed(shown(store).find(a=>a.id===id)?.result),close(){answers=false;draw()},record(){answers=false;draw();top()}})}
function paper(r,o){
 const w=river(o.after/TASKS);printSheet('learner',put(el('header'),animal(r.face,120),put(el('div'),el('h1','','My POME Lab result|Keputusan POME Lab saya'),el('p','',[C.label(r.no),r.cls,new Date(r.saved).toLocaleDateString(pick('en-GB|ms-MY'))].filter(Boolean).join(' · ')))),w,
  put(el('p','cp-big'),el('strong','',`${o.after} / ${TASKS}`),el('span','',o.before===null?'after the lesson|selepas pelajaran':`after the lesson, ${o.before} before|selepas pelajaran, ${o.before} sebelum`)),
  put(el('table'),put(el('thead'),put(el('tr'),el('th','','Objective|Objektif'),el('th','','Result|Keputusan'))),put(el('tbody'),o.goals.map(g=>put(el('tr'),el('td','',g.goal),el('td','',goalSay(g)))))),
  put(el('table'),put(el('thead'),put(el('tr'),el('th','','Skill|Kemahiran'),el('th','','Before|Sebelum'),el('th','','After|Selepas'))),put(el('tbody'),SKILLS.map((k,i)=>put(el('tr'),el('td','',k.name),el('td','',r.pre?KINDS[r.pre[i]]:'–'),el('td','',KINDS[r.post[i]]))))),
  r.said.ask&&put(el('p'),el('b','','I still want to know: |Saya masih ingin tahu: '),document.createTextNode(r.said.ask)),el('p','cp-line','Teacher: ____________________|Guru: ____________________'))}

/* ---------- page ---------- */
function path(){
 const now=C.STAGES.indexOf(S.stage),far=C.reached(store,S),l=el('ol','cl-path');l.setAttribute('aria-label',pick('Your lesson|Pelajaran anda'));
 C.PARTS.forEach((n,i)=>{const li=el('li',i<now?'past':''),can=i!==now&&(i===1||i===4)&&i<=far,b=can?button('',null,()=>go(C.STAGES[i])):el('span');put(b,el('i','',String(i+1)),el('b','',n));if(i===now)li.setAttribute('aria-current','step');li.append(b);l.append(li)});
 return put(el('div','cl-top'),put(el('div','cl-me'),animal(S.face,52),el('b','',C.label(S.no)),S.cls&&el('span','',S.cls)),l)}
function draw(){
 playing?.close();playing=null;main.replaceChildren();document.title=pick('POME Lab · My class|POME Lab · Kelas saya');main.dataset.stage=S?S.stage:full?'full':'card';
 if(!S)full?crowded():card();else{main.append(path());({pre:()=>tasks('pre'),mission:missions,post:()=>tasks('post'),reflect,done:outcome})[S.stage]()}
 say.textContent=message?pick(message):'';main.append(say);foot.replaceChildren(link('','POME Lab|POME Lab','index.html'),link('','For teachers|Untuk guru','guru.html'))}
addEventListener('pome-lang',()=>{if(playing)return;draw()});
// The browser brings a page back as it was: read again what the missions saved meanwhile.
addEventListener('pageshow',e=>{if(e.persisted&&S){S=C.read(store);if(!playing)draw()}});
if(S&&S.stage!=='done')inClass(true);draw();
if(new URLSearchParams(location.search).has('debug'))window.__kelas={get S(){return S},C};
