/*
 The teacher's page: one class on the river, its learners, its questions, its groups and the class
 itself. Results come from files, from pasted codes and from learners on this same computer.
 Everything stays on this device. Counting is done in class-room.mjs.
*/
import {pick} from './words.mjs?v=lab101';
import {learner,SLOTS} from './learner.mjs?v=lab123';
import {SETS,SKILLS,TASKS,SURE,inWords,best} from './think-state.mjs?v=lab116';
import {activities} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {SHORT,passed} from './goal-model.mjs?v=lab107';

import * as C from './class-card.mjs?v=lab123';
import * as R from './class-room.mjs?v=lab123';
import {sampleRoom} from './class-sample.mjs?v=lab123';
import {el,put,button,link,animal,save,copy,mark,legend,river,printSheet,KIND,PICS} from './class-view.mjs?v=lab123';
import {gamesPanel} from './guru-games.mjs?v=lab127';
import {actsPanel} from './guru-acts.mjs?v=lab127';
import {objectives,marksChart,answersBar} from './guru-charts.mjs?v=lab123';
const main=document.getElementById('guru'),foot=document.querySelector('footer').appendChild(el('span')),TEACH=C.TEACH;
let all=R.read(localStorage),demo=null,tab='all',names=false,sort='no',when='post',message='',asking=null,making=false,opened=null,clash=[],coached=false,naming=null;
const room=()=>demo||all.rooms.find(r=>r.code===all.now)||null,goalNames=goals.map(g=>SHORT[g.id]),act=id=>activities.find(a=>a.id===id);
const say=el('p','cl-say');say.setAttribute('role','status');const note=t=>{message=t;say.textContent=pick(t)};
const keep=()=>{if(demo||coached)return true;const ok=R.write(localStorage,all);if(!ok)note('This device could not save. Save the class file now.|Peranti ini tidak dapat menyimpan. Simpan fail kelas sekarang.');return ok};
const who=p=>p.tag+(names&&p.name?' '+p.name:'');
const heading=(t,cls)=>{const h=el('h1',cls,t);h.tabIndex=-1;return h};

/* ---------- a new name for the class ---------- */
// The code stays the same, so every result still finds its class. What is typed survives a redraw.
const rename=r=>button('gu-rename','Rename|Tukar nama',()=>{naming={code:r.code,text:r.name};message='';draw();const i=main.querySelector('#gu-newname');i.focus();i.select()});
function renamer(){
 const f=el('form','gu-naming'),l=el('label','','New class name|Nama kelas baharu'),i=el('input'),err=el('p','gu-wrong'),go=el('button','cl-go','Save|Simpan'),end=()=>{naming=null;draw();main.querySelector('.gu-rename')?.focus({preventScroll:true})};
 f.noValidate=true;go.type='submit';l.htmlFor=i.id='gu-newname';err.id='gu-newname-e';err.setAttribute('aria-live','polite');Object.assign(i,{type:'text',maxLength:24,autocomplete:'off',value:naming.text});i.setAttribute('aria-describedby',err.id);
 i.oninput=()=>{naming.text=i.value;err.textContent='';i.removeAttribute('aria-invalid')};f.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();end()}};
 f.onsubmit=e=>{e.preventDefault();const n=i.value.replace(/\s+/g,' ').trim(),r=all.rooms.find(x=>x.code===naming.code);if(!n){err.textContent=pick('Write the class first.|Tulis nama kelas dahulu.');i.setAttribute('aria-invalid','true');i.focus();return}
  if(!r||r.name===n){end();return}r.name=n;const ok=keep();end();if(ok)note('The class has a new name. The code and the results stay the same.|Nama kelas sudah ditukar. Kod dan keputusan kekal sama.')};
 return put(f,l,i,go,button('','Cancel|Batal',end),err)}

/* ---------- results that come in ---------- */
function told(o,bad=0){
 const n=o.added.length+o.newer.length,part=(l,en,ms)=>l.length?[`${l.length} ${en}`,`${l.length} ${ms}`]:null,t=l=>l.map(r=>C.label(r.no)).join(', '),out=[];
 if(n)out.push([`${n} added: ${t([...o.added,...o.newer])}.`,`${n} ditambah: ${t([...o.added,...o.newer])}.`]);
 const s=part([...o.same,...o.older],'already here.','memang sudah ada.');if(s)out.push(s);if(o.other.length)out.push([`${t(o.other)}: from another class code, not added.`,`${t(o.other)}: daripada kod kelas lain, tidak ditambah.`]);
 if(o.clash.length)out.push([`${t(o.clash)}: another learner has this number. Choose below.`,`${t(o.clash)}: nombor ini sudah digunakan murid lain. Pilih di bawah.`]);if(bad)out.push([`${bad} could not be read. Ask for it again.`,`${bad} tidak dapat dibaca. Minta sekali lagi.`]);
 return [0,1].map(i=>out.map(x=>x[i]).join(' ')).join('|')||'Nothing new was found.|Tiada keputusan baharu.'}
function bring(list,bad=0){const o=R.take(room(),list);clash=[...clash,...o.clash];keep();draw();note(told(o,bad))}
async function files(l){
 const list=[];let bad=0;
 for(const f of l){let raw='';try{if(f.size<3e6)raw=await f.text()}catch{}const moved=R.readRoom(raw);if(moved){if(all.rooms.some(r=>r.code===moved.code)){note('This class is already on this device.|Kelas ini memang sudah ada pada peranti ini.');continue}all.rooms.push(moved);all.now=moved.code;keep();draw();note('The class is here.|Kelas sudah dibuka.');return}
  const r=R.fromText(raw);list.push(...r.list);bad+=r.bad}
 // Before there is a class, learners' results have no place to go.
 if(!room()){if(list.length||bad)note(list.length?'These are results of learners. Make the class first, then add them.|Ini keputusan murid. Buat kelas dahulu, kemudian tambah keputusan itu.':'This is not a class file. Its name starts with POME-kelas.|Ini bukan fail kelas. Nama fail kelas bermula dengan POME-kelas.');return}
 if(list.length||bad)bring(list,bad)}
// Learners on this same computer appear by themselves, also while they work in another tab.
function here(){const r=room();if(!r||demo||coached)return false;const o=R.take(r,R.onDevice(Array.from({length:SLOTS},(_,i)=>learner.peek(i+1)),r.code));for(const c of o.clash)if(!clash.some(x=>x.id===c.id))clash.push(c);if(o.added.length+o.newer.length)keep();return o.added.length+o.newer.length+o.clash.length>0}

/* ---------- first visit, and a new class ---------- */
function maker(first){
 const f=el('form','gu-new');f.noValidate=true;const field=(id,t,v,attrs)=>{const i=el('input'),l=el('label','',t);l.htmlFor=i.id=id;Object.assign(i,attrs);i.value=v;return put(el('div'),l,i)},err=el('p','gu-wrong');err.setAttribute('aria-live','polite');
 const name=field('gn-name','Class|Kelas','',{type:'text',maxLength:24,autocomplete:'off'}),size=field('gn-size','Learners|Bilangan murid','30',{type:'number',min:1,max:C.MOST}),go=el('button','cl-go','Make the class|Buat kelas');go.type='submit';
 f.onsubmit=e=>{e.preventDefault();const n=name.querySelector('input'),s=size.querySelector('input');if(!n.value.trim()){err.textContent=pick('Write the class first.|Tulis nama kelas dahulu.');n.focus();return}if(!(+s.value>=1&&+s.value<=C.MOST&&Number.isInteger(+s.value))){err.textContent=pick(`Use a number from 1 to ${C.MOST}.|Guna nombor 1 hingga ${C.MOST}.`);s.focus();return}
  if(all.rooms.length>=R.ROOMS){err.textContent=pick(`This device keeps ${R.ROOMS} classes. Delete one first.|Peranti ini menyimpan ${R.ROOMS} kelas. Padam satu dahulu.`);return}
  const r=R.freshRoom(n.value,+s.value,all.rooms.map(x=>x.code));all.rooms.push(r);all.now=r.code;making=false;tab='class';keep();draw();main.querySelector('h1')?.focus();note('The class is ready. Give your learners the link or the code.|Kelas sudah sedia. Beri murid pautan atau kod.')};
 return put(f,name,size,go,!first&&button('','Cancel|Batal',()=>{making=false;draw()}),err)}
// A class from another computer: the first page opens it, no empty class is needed.
function carried(){
 const file=el('input');file.type='file';file.accept='.json,application/json';file.id='gn-file';file.hidden=true;
 file.onchange=async()=>{const l=[...file.files];file.value='';await files(l);if(room()){scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true})}};
 return put(el('div','gu-have'),el('h3','','Already have a class file?|Sudah ada fail kelas?'),el('p','','Open the class that you saved on another computer, with its names and results.|Buka kelas yang anda simpan pada komputer lain, lengkap dengan nama dan keputusan.'),button('','Open a class file|Buka fail kelas',()=>file.click()),file)}
function welcome(){
 const sample=button('','See an example class|Lihat kelas contoh',()=>{demo=sampleRoom();tab='all';message='';draw();scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})}),pics=put(el('div','gu-shoal'),C.FACES.map(([id])=>animal(id,120)));pics.setAttribute('aria-hidden','true');
 put(main,put(el('section','gu-hello'),river(1),pics,put(el('div'),heading('See how your class is doing|Lihat perkembangan kelas anda'),el('p','','Marks, skills, objectives and who needs help first. Make a class, then learners join with a code.|Markah, kemahiran, objektif dan murid yang perlu dibantu dahulu. Buat kelas, kemudian murid masuk dengan kod.'))),
  put(el('div','gu-start'),put(el('section'),el('h2','','Make your class|Buat kelas anda'),maker(true),!coached&&carried()),put(el('section'),el('h2','','Look around first|Lihat dahulu'),el('p','','An invented class shows every page. Nothing of it is saved.|Kelas rekaan menunjukkan semua halaman. Tiada apa-apa disimpan.'),sample,link('gu-a gu-learn','Watch the teacher tutorial|Tonton tutorial guru','tutorial.html?guru'))),!coached&&actsPanel(),!coached&&gamesPanel(),privacy())}
const privacy=()=>el('p','cl-hint gu-private','Names and results stay in this browser on this device. Nothing is sent to the internet. On a shared computer, delete the class when you finish.|Nama dan keputusan kekal dalam pelayar ini pada peranti ini. Tiada apa-apa dihantar ke internet. Pada komputer yang dikongsi, padam kelas selepas selesai.');

/* ---------- the class on the river ---------- */
function rapids(s){
 const box=el('section','gu-river'),here=s.all.filter(p=>p.r),level=here.length?here.reduce((a,p)=>a+(p.o.after??p.o.before??0),0)/here.length/TASKS:0,flow=el('div','gu-flow');
 const size=s.here>32?40:s.here>20?46:s.here>10?54:64;box.style.setProperty('--a',size+'px');
 s.stages.forEach((l,i)=>{const z=el('div','gu-zone');z.style.flexGrow=Math.max(1,Math.sqrt(l.length)*1.25);put(z,put(el('div','gu-fleet'),l.map((p,k)=>{const b=button('gu-mate',null,()=>profile(p.no));b.dataset.no=p.no;b.style.setProperty('--w',-(k*.7+i)%5+'s');b.setAttribute('aria-label',who(p)+', '+pick(C.PARTS[i]));b.title=who(p);return put(b,animal(p.r.face,96),el('b','',names&&p.name?p.name.split(' ')[0]:String(p.no)))})),put(el('p','gu-stop'),el('b','',C.PARTS[i]),el('span','',String(l.length))));flow.append(z)});
 return put(box,river(level,false),flow)}
const fact=(n,of,t)=>put(el('div'),put(el('b'),document.createTextNode(n),of&&el('small','',of)),el('span','',t));
function overview(s){
 const fix=s.skills.filter(k=>k.post.z||k.pre.z&&!k.post.of).map(k=>({k,n:k.post.of?k.post.z:k.pre.z,of:k.post.of||k.pre.of})).sort((a,b)=>b.n-a.n),weak=[...s.skills].filter(k=>k.post.of).sort((a,b)=>a.post.right/a.post.of-b.post.right/b.post.of)[0],asks=s.all.filter(p=>p.r?.said.ask),ready=[0,0,0];for(const p of s.all)if(p.r?.said.teach!=null)ready[p.r.said.teach]++;
 const first=el('section','gu-first');put(first,el('h2','','Do this first|Lakukan ini dahulu'));
 const step=(t,why,id)=>put(el('div','gu-do'),id&&(()=>{const i=el('img');i.src=PICS[id];i.alt='';return i})(),put(el('div'),el('b','',t),el('p','',why),id&&link('','Open this mission|Buka misi ini',mission(id))));
 if(fix[0]){const {k,n,of}=fix[0],w=(k.post.of?k.wrongPost:k.wrongPre).find(x=>x.sure);first.append(step(`${n} of ${of} learners are sure of a wrong idea: ${pick(k.name,false).toLowerCase()}|${n} daripada ${of} murid yakin dengan idea yang salah: ${pick(k.name,true).toLowerCase()}`,w?[0,1].map(i=>`${i?'Jawapan mereka':'Their answer'}: “${w.say.split('|')[i]}”. ${w.why?w.why.split('|')[i]:''}`).join('|'):'Ask for the result files to see their answers.|Minta fail keputusan untuk melihat jawapan mereka.',k.help))}
 if(weak&&weak!==fix[0]?.k&&weak.post.right<weak.post.of)first.append(step(`The hardest task after the lesson: ${pick(weak.name,false).toLowerCase()}|Tugasan paling sukar selepas pelajaran: ${pick(weak.name,true).toLowerCase()}`,`${weak.post.right} of ${weak.post.of} learners were right.|${weak.post.right} daripada ${weak.post.of} murid menjawab dengan betul.`,weak.help));
 if(first.childElementCount===1)first.append(el('p','gu-calm',s.done?'No wrong idea stands out. Let the class try the big case.|Tiada idea salah yang ketara. Biar kelas mencuba kes besar.':'Advice appears here after learners answer the first tasks.|Cadangan muncul di sini selepas murid menjawab tugasan pertama.'));
 const voice=put(el('section','gu-voice'),el('h2','','What learners say|Suara murid'),ready.some(Boolean)&&put(el('p'),el('span','',`Can explain it to a friend: ${ready[2]} by themselves, ${ready[1]} with help, ${ready[0]} not yet.|Boleh menerangkan kepada kawan: ${ready[2]} sendiri, ${ready[1]} dengan bantuan, ${ready[0]} belum boleh.`)),asks.length?put(el('ul'),asks.map(p=>{const li=el('li');li.append(put(button('gu-tag',null,()=>profile(p.no)),animal(p.r.face,34),el('span','',who(p)+'|'+who(p))),el('q'));li.lastChild.textContent=p.r.said.ask;return li})):el('p','gu-calm','Their questions appear here at the end of the lesson.|Soalan mereka muncul di sini pada akhir pelajaran.'));
 return [put(el('section','gu-facts'),fact(String(s.here),` / ${s.size}`,'have joined|sudah masuk'),fact(String(s.done),` / ${s.size}`,'finished the last tasks|siap tugasan akhir'),fact(s.both?`${s.before} → ${s.after}`:'–',s.both?` / ${TASKS}`:'','average, before and after|purata, sebelum dan selepas'),fact(s.done?String(s.whole):'–',s.done?` / ${s.done}`:'','reached all three objectives|mencapai ketiga-tiga objektif')),
  s.both?put(el('div','gu-two'),put(el('section'),el('h2','','Learners who reached each objective|Murid yang mencapai setiap objektif'),objectives(s,goalNames)),put(el('section'),el('h2','','Tasks right, before and after|Tugasan betul, sebelum dan selepas'),marksChart(s),el('p','cl-hint',`${s.up} went up, ${s.same} stayed the same, ${s.down} went down. ${s.both} learners did both rounds.|${s.up} naik, ${s.same} sama, ${s.down} turun. ${s.both} murid membuat kedua-dua pusingan.`))):el('p','gu-empty','The charts appear when learners have done the tasks before and after the lesson.|Graf muncul apabila murid sudah membuat tugasan sebelum dan selepas pelajaran.'),
  put(el('div','gu-two'),first,voice)]}
const mission=id=>`${['courier','flow','evidence','rescue','train','biogas','manager','arena','sorter','leak','trail-arcade'].includes(id)?'arcade':'index'}.html?go=${id}`;

/* ---------- learners ---------- */
const ORDERS={no:['Number|Nombor',(a,b)=>a.no-b.no],low:['Lowest marks first|Markah terendah dahulu',(a,b)=>(a.o?.after??a.o?.before??9)-(b.o?.after??b.o?.before??9)||a.no-b.no],need:['Needs help first|Perlu bantuan dahulu',(a,b)=>weight(b)-weight(a)||a.no-b.no],gain:['Biggest rise first|Peningkatan terbesar dahulu',(a,b)=>(b.o?.gain??-9)-(a.o?.gain??-9)||a.no-b.no]};
const weight=p=>{const l=p.r&&(p.r.post||p.r.pre);return l?[...l].reduce((n,c)=>n+R.WEIGHT[c]**2,0):-1};
function people(s){
 const list=s.all.filter(p=>p.r).sort(ORDERS[sort][1]),gone=s.all.filter(p=>!p.r),pickSort=el('select'),lab=el('label','gu-sort');pickSort.append(...Object.entries(ORDERS).map(([k,[t]])=>new Option(pick(t),k,k===sort,k===sort)));pickSort.onchange=()=>{sort=pickSort.value;draw();main.querySelector('.gu-sort select').focus()};put(lab,el('span','','Order|Susunan'),pickSort);
 const flip=put(el('div','gu-flip'),[['pre','Before|Sebelum'],['post','After|Selepas']].map(([k,t])=>{const b=button('',t,()=>{when=k;draw();main.querySelector('.gu-flip [aria-pressed=true]').focus()});b.setAttribute('aria-pressed',String(when===k));return b}));
 const head=put(el('tr'),['Learner|Murid','Part|Bahagian',...SKILLS.map(k=>k.name),'Marks|Markah','Objectives|Objektif','Missions|Misi'].map((h,i)=>{const c=el('th',i>1&&i<8?'sk':'',h);c.scope='col';return c}));
 const rows=list.map(p=>{const tr=el('tr'),l=p.r[when],th=el('th');th.scope='row';const open=()=>profile(p.no);tr.onclick=open;const b=button('gu-name',null,e=>{e.stopPropagation();open()});b.dataset.no=p.no;put(b,animal(p.r.face,42),el('b','',p.tag+'|'+p.tag),names&&p.name&&el('span','',p.name+'|'+p.name));put(th,b);
  const m=el('td','gu-mark');put(m,el('b','',p.o[when==='pre'?'before':'after']===null?'–':String(p.o[when==='pre'?'before':'after'])),el('small','',when==='post'&&p.o.gain!==null?(p.o.gain>0?'+'+p.o.gain:p.o.gain<0?'−'+-p.o.gain:'='):''));
  const g=el('td'),pips=el('span','gu-pips');p.o.goals.forEach((x,i)=>{const e=el('i',x.reached?'on':x.reached===null?'open':'');e.title=pick(SHORT[x.id]);pips.append(e)});const n=p.o.goals.filter(x=>x.reached).length;pips.setAttribute('role','img');pips.setAttribute('aria-label',pick(p.r.post?`${n} of 3 reached|${n} daripada 3 tercapai`:'Not tested yet|Belum diuji'));g.append(pips);
  return put(tr,th,el('td','gu-part',C.PARTS[C.STAGES.indexOf(p.r.stage)]),SKILLS.map((k,i)=>put(el('td','sk'),mark(l?.[i],k.name))),m,g,el('td','',String(p.o.missions)))});
 return [put(el('div','gu-bar-row'),flip,lab),list.length?put(el('div','gu-wide'),put(el('table','gu-people'),put(el('thead'),head),put(el('tbody'),rows))):el('p','gu-empty','No learner has handed in a result yet.|Belum ada murid yang menghantar keputusan.'),legend(),gone.length&&list.length?el('p','cl-hint',`Not here yet: ${gone.map(who).join(', ')}.|Belum ada: ${gone.map(who).join(', ')}.`):null]}

/* ---------- questions ---------- */
function questions(s){
 const wrong=(l,t)=>l.length?put(el('div','gu-wrongs'),el('h4','',t),put(el('ul'),l.slice(0,3).map(w=>{const li=el('li');put(li,el('b','',String(w.who.length)),put(el('span'),el('span','',w.say),w.sure?el('em','',`${w.sure} sure|${w.sure} yakin`):null,el('small','',w.why)));return li}))):null;
 return [legend(),el('p','cl-hint','The second round asks the same skill about another river and another mill.|Pusingan kedua menguji kemahiran yang sama dengan sungai dan kilang yang lain.'),...s.skills.map(k=>{const d=el('details','gu-more');const l=k.post.of?wrong(k.wrongPost,'Wrong answers after the lesson|Jawapan salah selepas pelajaran'):null,b=wrong(k.wrongPre,'Wrong answers before the lesson|Jawapan salah sebelum pelajaran');if(l||b)put(d,el('summary','','See the wrong answers|Lihat jawapan salah'),l,b);
  return put(el('section','gu-q'),put(el('div','gu-qh'),el('span','',SHORT[k.goal]),el('h2','',k.name),el('p','',SETS.b[k.i].ask),el('p','gu-right',[0,1].map(i=>(i?'Jawapan: ':'Answer: ')+inWords(SETS.b[k.i],best(SETS.b[k.i])).split('|')[i]).join('|'))),
   put(el('div','gu-qb'),['pre','post'].map(w=>put(el('div','gu-qr'),el('b','',w==='pre'?'Before|Sebelum':'After|Selepas'),answersBar(k,w))),(l||b)?d:null,k.unseen?el('p','cl-hint',`${k.unseen} came as a code, so their answers are not shown.|${k.unseen} dihantar sebagai kod, jadi jawapan mereka tidak dipaparkan.`):null))})]}

/* ---------- groups ---------- */
const mate=(p,k)=>put(button('gu-tag',null,()=>profile(p.no)),animal(p.r.face,40),el('span','',who(p)+'|'+who(p)),k&&mark(k));
function teams(){
 const g=R.groups(room()),text=()=>g.groups.map((x,i)=>`${pick('Group|Kumpulan')} ${i+1}: ${pick(x.name)}\n${x.members.map(who).join(', ')}${x.guide?`\n${pick('Can explain|Boleh menerangkan')}: ${who(x.guide)}`:''}\n${pick('Mission|Misi')}: ${pick(act(x.help).name)}`).join('\n\n');
 if(!g.groups.length&&!g.ready.length&&!g.check.length)return [el('p','gu-empty','Groups appear after learners answer the first six tasks.|Kumpulan muncul selepas murid menjawab enam tugasan pertama.')];
 return [el('p','cl-hint','Learners with the same need sit together, five at most. The newest answers are used.|Murid dengan keperluan yang sama duduk bersama, paling ramai lima orang. Jawapan terbaharu digunakan.'),
  put(el('div','gu-groups'),g.groups.map((x,i)=>{const im=el('img');im.src=PICS[x.help];im.alt='';return put(el('section','gu-group'),im,put(el('div'),el('h2','',`Group ${i+1}: ${pick(x.name,false)}|Kumpulan ${i+1}: ${pick(x.name,true)}`),put(el('div','gu-mates'),x.members.map(m=>mate(m,m.kind))),x.guide&&put(el('p','gu-guide'),el('span','','Can explain it:|Boleh menerangkan:'),mate(x.guide)),put(el('p'),el('span','','Mission: |Misi: '),link('',act(x.help).name,mission(x.help)))))})),
  put(el('div','gu-two'),g.check.length?put(el('section'),el('h2','','Right, but guessing|Betul, tetapi meneka'),el('p','cl-hint','Ask them to explain one answer aloud.|Minta mereka menerangkan satu jawapan.'),put(el('div','gu-mates'),g.check.map(p=>mate(p)))):null,g.ready.length?put(el('section'),el('h2','','Ready to go further|Sedia untuk cabaran'),put(el('p'),el('span','','Mission: |Misi: '),link('',act('case').name,mission('case'))),put(el('div','gu-mates'),g.ready.map(p=>mate(p)))):null),
  g.waiting.length?el('p','cl-hint',`No answers yet: ${g.waiting.map(who).join(', ')}.|Belum menjawab: ${g.waiting.map(who).join(', ')}.`):null,
  put(el('div','cl-row'),button('','Copy the groups|Salin kumpulan',async()=>note(await copy(text())?'The groups are copied.|Kumpulan sudah disalin.':'This browser did not allow copying.|Pelayar ini tidak membenarkan salinan.')))]}

/* ---------- the class itself ---------- */
const invite=r=>new URL(`kelas.html?kod=${r.code}&kelas=${encodeURIComponent(r.name)}`,location.href).href;
function setup(){
 const r=room(),url=el('input','gu-url');url.readOnly=true;url.value=invite(r);url.setAttribute('aria-label',pick('Link for learners|Pautan untuk murid'));
 const file=el('input');file.type='file';file.multiple=true;file.accept='.json,application/json,.txt,.csv';file.id='gu-file';file.onchange=()=>files([...file.files]);const fl=el('label','gu-drop');fl.htmlFor=file.id;put(fl,el('b','','Choose result files|Pilih fail keputusan'),el('span','','or drop them here|atau lepaskan di sini'),file);fl.ondragover=e=>{e.preventDefault();fl.classList.add('over')};fl.ondragleave=()=>fl.classList.remove('over');fl.ondrop=e=>{e.preventDefault();files([...e.dataTransfer.files])};
 const codes=el('textarea');codes.rows=3;codes.id='gu-codes';codes.placeholder='POME1-…';const cl=el('label','','Paste result codes|Tampal kod keputusan');cl.htmlFor=codes.id;
 const nm=el('textarea');nm.rows=8;nm.id='gu-names';nm.value=R.writeNames(r.names);nm.placeholder=pick('1 Aina\n2 Badrul|1 Aina\n2 Badrul');const nl=el('label','','Names, one on each line|Nama, satu pada setiap baris');nl.htmlFor=nm.id;
 const size=el('input');size.type='number';size.min=1;size.max=C.MOST;size.value=r.size;size.id='gu-size';const sl=el('label','','Learners in this class|Bilangan murid');sl.htmlFor=size.id;const title=el('input');title.type='text';title.maxLength=24;title.value=r.name;title.id='gu-title';const tl=el('label','','Class|Kelas');tl.htmlFor=title.id;
 return [put(el('section','gu-code'),put(el('div'),el('h2','','Learners join with this code|Murid masuk dengan kod ini'),el('p','gu-big',r.code)),put(el('div'),el('p','','Share the link in your class chat, or ask learners to open kelas.html and type the code.|Kongsi pautan dalam ruang sembang kelas, atau minta murid membuka kelas.html dan menaip kod.'),url,put(el('div','cl-row'),button('cl-go','Copy the link|Salin pautan',async()=>note(await copy(url.value,url)?'The link is copied.|Pautan sudah disalin.':'Press Ctrl+C to copy.|Tekan Ctrl+C untuk menyalin.')),link('gu-a','Open the learner page|Buka halaman murid',url.value)))),
  demo?el('p','gu-empty','This is the example class. Make your own class to add results and names.|Ini kelas contoh. Buat kelas anda sendiri untuk menambah keputusan dan nama.'):null,
  demo?null:put(el('div','gu-two'),put(el('section'),el('h2','','Add results|Tambah keputusan'),el('p','cl-hint','Learners on this computer appear by themselves. For other devices, collect files or codes.|Murid pada komputer ini muncul sendiri. Bagi peranti lain, kumpulkan fail atau kod.'),fl,put(el('div','gu-field'),cl,codes,el('small','','You can paste a whole column from a form or a chat.|Anda boleh menampal satu lajur penuh daripada borang atau ruang sembang.')),button('','Add these codes|Tambah kod ini',()=>{if(!codes.value.trim()){note('Paste at least one code first.|Tampal sekurang-kurangnya satu kod dahulu.');codes.focus();return}const x=R.fromText(codes.value);bring(x.list,x.bad)})),
   put(el('section'),el('h2','','Names of the learners|Nama murid'),el('p','cl-hint','Names are typed here only and stay on this device. They are hidden until you press “Show names”.|Nama ditaip di sini sahaja dan kekal pada peranti ini. Nama disembunyikan sehingga anda menekan “Tunjuk nama”.'),put(el('div','gu-field'),nl,nm),button('','Save the names|Simpan nama',()=>{const n=R.readNames(nm.value);r.names=n.names;const top=Math.max(0,...Object.keys(n.names).map(Number));if(top>r.size)r.size=top;keep();draw();note(`${n.count} ${n.count===1?"name":"names"} saved.|${n.count} nama disimpan.`)}))),
  demo?null:put(el('section','gu-keep'),el('h2','','This class|Kelas ini'),put(el('div','gu-fields'),put(el('div','gu-field'),tl,title),put(el('div','gu-field'),sl,size),button('','Save|Simpan',()=>{const n=+size.value,top=Math.max(1,...Object.keys(r.results).map(Number));if(!title.value.trim())return note('Write the class first.|Tulis nama kelas dahulu.');if(!Number.isInteger(n)||n<top||n>C.MOST)return note(`Use a number from ${top} to ${C.MOST}.|Guna nombor ${top} hingga ${C.MOST}.`);r.name=title.value.replace(/\s+/g,' ').trim();r.size=n;keep();draw();note('Saved.|Disimpan.')})),
   put(el('div','cl-row'),button('','Save the class file|Simpan fail kelas',()=>{save(`POME-kelas-${r.name.replace(/[^\p{L}\p{N}]+/gu,'')}.json`,'application/json',JSON.stringify(R.roomFile(r)));note('Saved in Downloads. It holds the names, so keep it safe.|Disimpan dalam Muat turun. Fail ini mengandungi nama, jadi simpan dengan selamat.')}),button('','Open a class file|Buka fail kelas',()=>file.click()),asking==='room'?null:button('','Delete this class|Padam kelas ini',()=>{asking='room';draw();main.querySelector('.cl-danger').focus()})),
   asking==='room'?put(el('div','gu-ask'),el('p','',`This deletes ${r.name}, its names, notes and ${Object.keys(r.results).length} results from this device. It cannot be undone.|Ini memadam ${r.name}, semua nama, nota dan ${Object.keys(r.results).length} keputusan daripada peranti ini. Ia tidak boleh dibuat asal.`),button('cl-danger','Yes, delete|Ya, padam',()=>{all.rooms=all.rooms.filter(x=>x!==r);all.now=all.rooms[0]?.code??null;asking=null;clash=[];tab='all';keep();draw();note('The class is deleted.|Kelas sudah dipadam.')}),button('','Keep it|Jangan padam',()=>{asking=null;draw()})):null),privacy()]}

/* ---------- one learner ---------- */
const dlg=el('dialog','gu-dialog');dlg.dataset.noi18n='';document.body.append(dlg);dlg.addEventListener('close',()=>{const no=opened;opened=null;asking=null;draw();[...main.querySelectorAll('.gu-name,.gu-mate')].find(b=>b.dataset.no===String(no))?.focus({preventScroll:true})});dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
const goalSay=g=>g.reached===null?'Not tested yet|Belum diuji':g.reached?g.sure?'Reached|Tercapai':'Reached, but guessing|Tercapai, tetapi meneka':`${g.after} of ${g.of} tasks right|${g.after} daripada ${g.of} tugasan betul`;
function profile(no){
 opened=no;const r=room(),list=R.people(r).filter(p=>p.r),i=list.findIndex(p=>p.no===no),p=list[i];if(!p)return;const {o}=p,x=p.r,need=R.need(x),mins=C.minutes(x);
 const head=put(el('header'),animal(x.face,110),put(el('div'),el('h2','',who(p)+'|'+who(p)),el('p','',[0,1].map(k=>[C.PARTS[C.STAGES.indexOf(x.stage)].split('|')[k],mins&&`${mins} ${k?'minit':'minutes'}`].filter(Boolean).join(', ')).join('|'))),put(el('p','gu-score'),el('b','',o.after===null?o.before===null?'–':String(o.before):String(o.after)),el('span','',o.after===null?`of ${TASKS}, before|daripada ${TASKS}, sebelum`:`of ${TASKS} right${o.gain===null?'':`, ${o.gain>=0?'+':'−'}${Math.abs(o.gain)}`}|daripada ${TASKS} betul${o.gain===null?'':`, ${o.gain>=0?'+':'−'}${Math.abs(o.gain)}`}`)));
 const cell=(w,set,k)=>{const l=x[w],it=x.rounds[w]?.items[k],td=el('td');return put(td,put(el('div'),mark(l?.[k],SKILLS[k].name),el('span','',!l?'–':it?it.a===null?SURE[0]:inWords(SETS[set][k],it.a):KIND[l[k]])),it&&it.a!==null&&el('small','',SURE[it.s]))};
 const skills=put(el('table'),put(el('thead'),put(el('tr'),['Skill|Kemahiran','Before|Sebelum','After|Selepas'].map(t=>{const c=el('th','',t);c.scope='col';return c}))),put(el('tbody'),SKILLS.map((k,n)=>{const th=el('th','',k.name);th.scope='row';return put(el('tr'),th,cell('pre','a',n),cell('post','b',n))})));
 const area=el('textarea');area.rows=2;area.maxLength=500;area.value=p.note;area.id='gu-note';area.disabled=!!demo;area.oninput=()=>{const t=area.value.trim();if(t)r.notes[no]=area.value;else delete r.notes[no];keep()};const al=el('label','','Your note about this learner|Nota anda tentang murid ini');al.htmlFor=area.id;
 const move=d=>{asking=null;profile(list[(i+d+list.length)%list.length].no)};
 dlg.replaceChildren();put(dlg,put(el('div','gu-nav'),button('','Previous|Sebelumnya',()=>move(-1)),button('','Next|Seterusnya',()=>move(1)),button('gu-x','Close|Tutup',()=>dlg.close())),head,
  put(el('div','gu-pgoals'),o.goals.map(g=>put(el('div',g.reached?'ok':''),el('b','',SHORT[g.id]),el('span','',goalSay(g)),el('small','',`${g.missions} missions passed|${g.missions} misi lulus`)))),
  need?put(el('p','gu-need'),el('b','','Help first: |Bantu dahulu: '),el('span','',[0,1].map(k=>`${SKILLS[need.i].name.split('|')[k]} (${KIND[need.kind].split('|')[k].toLowerCase()}). ${k?'Misi':'Mission'}: `).join('|')),link('',act(R.groups(r).groups.find(g=>g.skill===need.i)?.help||['days','days','tour','flow','versus','evidence'][need.i]).name,mission(['days','days','tour','flow','versus','evidence'][need.i]))):null,
  put(el('div','gu-wide'),skills),
  x.proof.length?put(el('div','gu-wide'),put(el('table'),put(el('thead'),put(el('tr'),['Mission|Misi','Right first time|Betul kali pertama','Latest|Terkini'].map(t=>{const c=el('th','',t);c.scope='col';return c}))),put(el('tbody'),x.proof.map(m=>{const th=el('th','',act(m.id).name);th.scope='row';return put(el('tr'),th,el('td','',`${m.first} / ${m.of}`),el('td','',`${m.last} / ${m.of}${passed(m)?'':pick(' (not passed)| (belum lulus)')}`))})))):el('p','cl-hint','No missions yet.|Belum ada misi.'),
  x.said.idea!==null||x.said.teach!==null||x.said.ask?put(el('section','gu-said'),el('h3','','Looking back|Refleksi'),x.said.idea!==null&&put(el('p'),el('span','','Understands better: |Lebih faham: '),el('b','',SKILLS[x.said.idea].name)),x.said.teach!==null&&put(el('p'),el('span','','Can explain it to a friend: |Boleh menerangkan kepada kawan: '),el('b','',TEACH[x.said.teach])),x.said.ask&&(()=>{const q=el('q');q.textContent=x.said.ask;return q})()):null,
  put(el('div','gu-field'),al,area),
  demo?null:asking==='one'?put(el('div','gu-ask'),el('p','',`This removes the result of ${p.tag} from this class. It cannot be undone.|Ini membuang keputusan ${p.tag} daripada kelas ini. Ia tidak boleh dibuat asal.`),button('cl-danger','Yes, remove|Ya, buang',()=>{delete r.results[no];keep();dlg.close()}),button('','Keep it|Jangan buang',()=>{asking=null;profile(no)})):button('gu-quiet','Remove this result|Buang keputusan ini',()=>{asking='one';profile(no);dlg.querySelector('.cl-danger').focus()}));
 if(!dlg.open)dlg.showModal();dlg.scrollTo(0,0)}

/* ---------- on paper ---------- */
function paper(s){
 const r=room(),row=l=>put(el('tr'),l.map((c,i)=>{const t=el(i?'td':'th');t.textContent=c;return t})),tab=(h,l)=>put(el('table'),put(el('thead'),put(el('tr'),h.map(t=>el('th','',t)))),put(el('tbody'),l.map(row))),SIGN={a:'✓',b:'✓?',n:'–',x:'✗',z:'✗!'};
 printSheet('class',el('h1','',`POME Lab, ${r.name}|POME Lab, ${r.name}`),el('p','',new Date().toLocaleDateString(pick('en-GB|ms-MY'))+(demo?pick('. Invented example.|. Contoh rekaan.'):'')),
  el('p','',s.both?`${s.here} of ${s.size} learners joined, ${s.done} finished. The average went from ${s.before} to ${s.after} of ${TASKS} (${s.both} learners). ${s.whole} of ${s.done} reached all three objectives.|${s.here} daripada ${s.size} murid masuk, ${s.done} siap. Purata berubah daripada ${s.before} kepada ${s.after} daripada ${TASKS} (${s.both} murid). ${s.whole} daripada ${s.done} mencapai ketiga-tiga objektif.`:`${s.here} of ${s.size} learners joined.|${s.here} daripada ${s.size} murid masuk.`),
  tab(['Objective|Objektif','Before|Sebelum','After|Selepas'],s.goals.map(g=>[pick(g.goal),`${g.before} / ${s.both}`,`${g.after} / ${s.both}`])),
  tab(['Learner|Murid',...SKILLS.map((_,i)=>`${i+1}|${i+1}`),'Before|Sebelum','After|Selepas','Objectives|Objektif'],s.all.filter(p=>p.r).map(p=>[who(p),...SKILLS.map((_,i)=>p.r.post?SIGN[p.r.post[i]]:''),p.o.before??'',p.o.after??'',p.r.post?`${p.o.goals.filter(g=>g.reached).length} / 3`:''])),
  el('p','',SKILLS.map((k,i)=>`${i+1} ${pick(k.name)}`).join('. ')+'. '+pick('✓ right, ✓? guessing, – did not know, ✗ not right, ✗! sure but not right.|✓ betul, ✓? meneka, – belum tahu, ✗ belum betul, ✗! yakin tetapi salah.')),
  el('p','','A higher mark shows that the answers changed. It does not prove that the lesson was the cause.|Markah lebih tinggi menunjukkan jawapan berubah. Ia tidak membuktikan pelajaran ini puncanya.'))}

/* ---------- page ---------- */
const TABS=[['all','Overview|Ringkasan'],['people','Learners|Murid'],['ask','Questions|Soalan'],['teams','Groups|Kumpulan'],['acts','Activities|Aktiviti'],['class','Class|Kelas']];
function draw(){
 const r=room(),y=scrollY;if(naming&&(demo||making||naming.code!==r?.code))naming=null;main.replaceChildren();document.title=pick("POME Lab · Teacher's page|POME Lab · Pusat guru");main.dataset.tab=r?tab:'hello';
 if(!r||making){if(making)put(main,heading('New class|Kelas baharu'),maker(false));else welcome()}
 else{
  const s=R.summary(r),show=button('',names?'Hide names|Sembunyi nama':'Show names|Tunjuk nama',()=>{names=!names;draw();main.querySelector('.gu-names').focus()});show.classList.add('gu-names');show.setAttribute('aria-pressed',String(names));
  if(demo)put(main,put(el('div','gu-demo'),el('p','','Example class. Every name and answer here is invented.|Kelas contoh. Semua nama dan jawapan di sini ialah rekaan.'),button('','Leave the example|Keluar daripada contoh',()=>{demo=null;tab='all';clash=[];message='';draw();scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})})));
  const many=all.rooms.length>0&&!demo,sel=el('select');sel.setAttribute('aria-label',pick('Choose a class|Pilih kelas'));sel.append(...all.rooms.map(x=>new Option(x.name+' · '+x.code,x.code,false,x.code===r.code)),new Option(pick('New class…|Kelas baharu…'),'new'));sel.onchange=()=>{message='';clash=[];if(sel.value==='new')making=true;else{all.now=sel.value;keep();here()}draw();(making?main.querySelector('#gn-name'):main.querySelector('.gu-top select')).focus()};
  put(main,put(el('div','gu-top'),naming?renamer():put(el('div','gu-title'),heading(r.name+'|'+r.name),!demo&&!coached&&rename(r)),put(el('p','gu-kod'),el('span','','Code|Kod'),el('b','',r.code)),put(el('div','gu-tools'),many&&sel,show,button('','Print|Cetak',()=>paper(s)),button('','Save as CSV|Simpan CSV',()=>{save(`POME-${r.name.replace(/[^\p{L}\p{N}]+/gu,'')||'kelas'}.csv`,'text/csv;charset=utf-8',R.csv(r,pick,names));note(names?'Saved in Downloads, with names.|Disimpan dalam Muat turun, dengan nama.':'Saved in Downloads, without names.|Disimpan dalam Muat turun, tanpa nama.')}))));
  const nav=el('nav','gu-tabs');nav.setAttribute('aria-label',pick('Parts of this page|Bahagian halaman'));for(const [k,t] of TABS){const b=button('',t,()=>{tab=k;asking=null;message='';draw();main.querySelector('.gu-tabs [aria-current]').focus()});if(k===tab)b.setAttribute('aria-current','page');nav.append(b)}main.append(nav);
  for(const c of clash){const old=r.results[c.no];if(!old||old.id===c.id)continue;main.append(put(el('div','gu-ask'),el('p','',`Two learners used ${C.label(c.no)}. Keep the one that is here, or use the new one? Ask the other learner to change their number.|Dua murid menggunakan ${C.label(c.no)}. Kekalkan yang sedia ada, atau guna yang baharu? Minta murid seorang lagi menukar nombor.`),button('','Keep the old one|Kekalkan yang lama',()=>{clash=clash.filter(x=>x!==c);draw()}),button('','Use the new one|Guna yang baharu',()=>{R.put(r,c,true);clash=clash.filter(x=>x!==c);keep();draw()})))}
  if(!s.here&&tab!=='class'&&tab!=='acts')put(main,put(el('section','gu-wait'),rapids(s),el('h2','','Waiting for the first learner|Menunggu murid pertama'),el('p','cl-lead',`Learners open the class page and type the code ${r.code}.|Murid membuka halaman kelas dan menaip kod ${r.code}.`),button('cl-go','Share the link, add results|Kongsi pautan, tambah keputusan',()=>{tab='class';draw();main.querySelector('.gu-tabs [aria-current]').focus()})));
  else{if(tab==='all')main.append(rapids(s));put(main,{all:()=>overview(s),people:()=>people(s),ask:()=>questions(s),teams:teams,acts:()=>coached?[]:[actsPanel(demo?'':r.code),gamesPanel(demo?'':r.code)],class:setup}[tab]())}
 }
 say.textContent=message?pick(message):'';main.append(say);foot.replaceChildren(link('','POME Lab|POME Lab','index.html'),link('','Learner page|Halaman murid','kelas.html'),link('','Teacher tutorial|Tutorial guru','tutorial.html?guru'),link('','Make an activity|Bina aktiviti','bina.html'),link('','Game for the whole class|Permainan kelas','permainan.html'),link('','Guide for the lesson|Panduan pelajaran','index.html#learn'));scrollTo(0,y)}
addEventListener('pome-lang',()=>{draw();if(opened)profile(opened)});
let wait=0;const look=()=>{clearTimeout(wait);wait=setTimeout(()=>{const busy=document.activeElement?.matches?.('textarea,input')||dlg.open||making||naming;if(here()&&!busy)draw()},400)};
addEventListener('storage',e=>{if(coached)return;if(e.key===R.KEY){all=R.read(localStorage);if(!dlg.open&&!making&&!naming)draw()}else if(e.key)look()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!coached)look()});
if(new URLSearchParams(location.search).has('contoh'))demo=sampleRoom();
// guru.html?latihan=make, add, help or reflect: a practice with an invented class that is never kept.
{const id=new URLSearchParams(location.search).get('latihan');if(id&&!demo){const m=await import('./guru-coach.mjs?v=lab129');if(m.known(id)){coached=true;m.begin(id,{R,C,room,files,note,dlg,opened:()=>opened,set(a,t){all=a;tab=t;draw()}})}}}
if(!coached){here();draw()}
if(new URLSearchParams(location.search).has('debug'))window.__guru={get all(){return all},room,R,C,tab(t){tab=t;draw()},profile};
