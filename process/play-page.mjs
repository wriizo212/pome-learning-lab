/*
 The learner's page of an activity that a teacher made. The activity comes out of the link; the
 rules, the marks and the code are in activity.mjs. An animal swims from stop to stop, and the
 water behind it turns clean. Nothing leaves this device until the learner hands in the code.
*/
import {pick} from './words.mjs?v=lab101';
import {store,learner} from './learner.mjs?v=lab123';
import * as A from './activity.mjs?v=lab127';
import {svg} from './qr.mjs?v=lab127';
import {goals} from './align.mjs?v=lab116';
import {SHORT,UNTIL,passed} from './goal-model.mjs?v=lab107';
import {inArcade} from './goal-go.mjs?v=lab112';
import {activities,places} from './proof.mjs?v=lab104';
import {FACES,MOST,label,read as readCard} from './class-card.mjs?v=lab123';
import {el,put,button,link,still,animal,copy,mark,river,PICS,KIND} from './class-view.mjs?v=lab123';
const main=document.getElementById('play'),foot=document.querySelector('footer').appendChild(el('span')),local=localStorage,LETTERS=['A','B','C','D'];
let act=null,run=null,invite={code:'',cls:''},error='',message='',choice=null,last=null,clock=0,told=false,form={no:'',face:''};
const say=el('p','cl-say');say.setAttribute('role','status');
const note=t=>{message=t;say.textContent=pick(t)},both=f=>[0,1].map(f).join('|'),heading=(t,c='')=>{const h=el('h1',c,t);h.tabIndex=-1;return h};
const keep=()=>{if(!A.writeRun(local,run))note('This device could not save. Tell your teacher.|Peranti ini tidak dapat menyimpan. Beritahu guru anda.')};
const top=()=>{scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true})};
const on=k=>{try{k?sessionStorage.setItem(A.ON,k):sessionStorage.removeItem(A.ON)}catch{}},onNow=()=>{try{return sessionStorage.getItem(A.ON)}catch{return null}};
const image=(src,cls)=>{const i=el('img',cls);i.src=src;i.alt='';i.decoding='async';i.draggable=false;return i};
const picOf=x=>x.kind==='mission'?PICS[x.id]:A.photo(x.pic),mins=n=>both(j=>[`about ${n} minutes`,`kira-kira ${n} minit`][j]);
const go=(t,f)=>button('cl-go pl-go',t,f);

/* ---------- the stream with a stop for every part ---------- */
function stream(){
 const n=run.act.parts.length,box=el('div','pl-stream'),l=el('ol'),at=Math.min(run.i,n),pos=k=>(k+.5)/(n+1)*100;l.setAttribute('aria-label',pick('Parts of the activity|Bahagian aktiviti'));box.style.setProperty('--n',n+1);
 const m=A.marks(run.act,run.got);run.act.parts.forEach((p,k)=>{const li=el('li',k<at?'past':'');if(k===at)li.setAttribute('aria-current','step');const ok=m.parts[k].ok;put(li,el('i','',k<at?null:String(k+1)));if(k<at){li.querySelector('i').className=ok?'ok':'';li.querySelector('i').append(el('span','cl-sr',ok?'right|betul':'done|siap'))}l.append(li)});
 l.append(put(el('li','end'),image('./process/think/fish-0.webp')));const water=el('span','pl-water'),me=animal(run.face,76);me.classList.add('pl-me');const from=box.from=Math.max(0,at-(told?0:1));const swim=k=>{water.style.transform=`translateX(${pos(k)-100}%)`;me.style.transform=`translateX(${pos(k)}cqw)`};swim(from);put(box,put(el('div','pl-line'),water),l,me);
 if(from!==at)requestAnimationFrame(()=>requestAnimationFrame(()=>swim(at)));told=true;return box}
function timer(){
 clearInterval(clock);const s=A.left(run);if(s===null)return null;const t=put(el('span','pl-time'),el('span','','Time left|Masa berbaki'),el('b')),b=t.querySelector('b');t.setAttribute('role','timer');
 const tick=()=>{const v=A.left(run);b.textContent=Math.floor(v/60)+':'+String(v%60).padStart(2,'0');t.classList.toggle('short',v<=60);if(!v){clearInterval(clock);b.textContent=pick('Time is up|Masa tamat');note('Time is up. Finish this part, then see your result.|Masa tamat. Siapkan bahagian ini, kemudian lihat keputusan.')}};tick();if(s)clock=setInterval(tick,1000);return t}
const late=()=>A.left(run)===0;

/* ---------- before the start ---------- */
const mine=()=>A.readRuns(local).filter(r=>!A.over(r)&&(!act||r.act.id===act.id&&A.sum(r.act)===A.sum(act)));
const waiting=list=>list.length?put(el('section','pl-old'),el('h2','','Go on where you stopped|Sambung kerja anda'),put(el('div','cl-row'),list.map(r=>put(button('pl-person',null,()=>{run=r;act=r.act;told=false;on(A.keyOf(r));keep();draw();top()}),animal(r.face,56),put(el('span'),el('b','',label(r.no)),el('small','',both(j=>`${r.act.title} · ${r.i} / ${r.act.parts.length}`))))))):null;
function open(){
 const i=el('input'),l=el('label','','Link from your teacher|Pautan daripada guru');i.id='pl-link';l.htmlFor=i.id;i.autocomplete='off';const f=el('form','pl-open'),b=el('button','cl-go','Open|Buka');b.type='submit';f.onsubmit=e=>{e.preventDefault();load(i.value)};
 put(main,put(el('section','pl-none'),river(1),put(el('div'),heading('Open an activity|Buka aktiviti'),el('p','cl-lead','Scan the QR code, or press the link that your teacher sent.|Imbas kod QR, atau tekan pautan yang dihantar guru.'),error&&el('p','pl-wrong',error),put(f,l,put(el('div','cl-row'),i,b)))),waiting(mine()))}
function cover(){
 const card=readCard(store);if(!form.no&&card){form.no=String(card.no);form.face=card.face}
 const n=act.parts.length,no=el('input'),nl=el('label','','Your number in class|Nombor anda dalam kelas'),e1=el('p','pl-wrong'),e2=el('p','pl-wrong');Object.assign(no,{type:'number',min:1,max:MOST,inputMode:'numeric',id:'pl-no',value:form.no,autocomplete:'off'});nl.htmlFor=no.id;no.setAttribute('aria-describedby','pl-e1');e1.id='pl-e1';for(const e of [e1,e2])e.setAttribute('aria-live','polite');no.oninput=()=>{form.no=no.value;e1.textContent=''};
 const faces=put(el('fieldset','pl-faces'),el('legend','','Choose your animal|Pilih haiwan anda'),put(el('div'),FACES.map(([id,t])=>{const l=el('label'),r=el('input');r.type='radio';r.name='face';r.value=id;r.checked=form.face===id;r.onchange=()=>{form.face=id;e2.textContent=''};return put(l,r,animal(id,80),el('span','',t))})),e2);
 const f=el('form','pl-form'),b=el('button','cl-go pl-go','Start|Mula');b.type='submit';f.noValidate=true;f.onsubmit=e=>{e.preventDefault();const v=Number(form.no),bad=[];if(!Number.isInteger(v)||v<1||v>MOST){e1.textContent=pick(form.no===''?'Write your number first.|Tulis nombor anda dahulu.':`Use a number from 1 to ${MOST}.|Guna nombor 1 hingga ${MOST}.`);bad.push(no)}if(!form.face){e2.textContent=pick('Choose one animal.|Pilih satu haiwan.');bad.push(faces.querySelector('input'))}if(bad.length){bad[0].focus();return}
  const before=A.readRuns(local).find(r=>r.act.id===act.id&&r.no===v&&r.face===form.face);if(before&&!A.over(before)&&A.sum(before.act)===A.sum(act))run=before;else run=A.begin(act,{no:v,face:form.face,cls:invite.cls||card?.cls||'',code:invite.code||card?.code||'',tries:Math.min(31,(before?.tries||0)+1)});
  told=false;message='';on(A.keyOf(run));keep();draw();top()};
 const facts=[both(j=>`${n} ${j?'bahagian':n===1?'part':'parts'}`),act.minutes?both(j=>[`${act.minutes} minutes`,`${act.minutes} minit`][j]):mins(A.estimate(act)),A.LEVELS[act.level][0]];
 put(main,put(el('section','pl-cover'),image(A.cover(act)||'./story-river.webp'),put(el('div'),heading(act.title||'Activity|Aktiviti','pl-title'),act.note&&el('p','pl-note',act.note),put(el('ul'),facts.map(t=>el('li','',t))))),waiting(mine()),
  put(f,put(el('div','pl-no'),nl,no,el('small','','Do not write your name.|Jangan tulis nama anda.'),e1),faces,put(el('div','cl-row'),b,el('small','',A.again({act})?'You may try once more when an answer is not right.|Anda boleh cuba sekali lagi jika jawapan belum betul.':'One try for each question, so think first.|Satu cubaan bagi setiap soalan, jadi fikir dahulu.'))))}

/* ---------- a question ---------- */
const next=()=>go(run.i+1<run.act.parts.length&&!late()?'Next|Seterusnya':'See my result|Lihat keputusan saya',forward);
function forward(){choice=null;last=null;message='';if(late()||run.i+1>=run.act.parts.length){told=false;A.close(run);on(null)}else{run.i++;told=false}keep();draw();top()}
const reason=(good,title,why)=>put(el('div','pl-why '+(good?'ok':'no')),mark(good?'a':'x'),put(el('p'),el('b','',title),why&&el('span','',why)));
function question(x){
 const i=run.i,g=run.got[i],list=A.dealt(run,i),mill=x.kind==='mill',ended=g?.end,retry=g&&!ended,wrong=g&&g.a!==null&&g.a!==x.right?g.a:null;
 const answers=put(el('div','pl-answers'+(mill?' ways':'')),list.map((a,k)=>{const o=x.answers.find(o=>o.i===a),b=button('pl-a kd-'+LETTERS[k],null,()=>{if(ended||retry&&a===wrong)return;choice=a;for(const c of answers.children)c.setAttribute('aria-pressed',String(c===b))});b.dataset.a=a;b.setAttribute('aria-pressed',String(choice===a));
  const state=ended?a===x.right?'right':a===g.a||a===g.b?'wrong':'rest':retry&&a===wrong?'wrong':'';if(state){b.classList.add(state);if(state!=='')b.disabled=true}
  return put(b,mill?image(A.photo(o.pic)):el('b','pl-l',LETTERS[k]),put(el('span'),el('span','',o.text),(state==='right'||state==='wrong')&&o.why&&el('small','',o.why)),state==='right'?mark('a','Right answer|Jawapan betul'):state==='wrong'?mark('x','Not right|Belum betul'):null)}));
 const need=()=>{if(choice===null){note('Choose one answer first.|Pilih satu jawapan dahulu.');answers.querySelector('button:not(:disabled)').focus();return true}},send=sure=>{if(need())return;A.answer(run,i,choice,sure);after()},after=()=>{choice=null;message='';keep();draw();const w=main.querySelector('.pl-why');w?.scrollIntoView({block:'nearest'});main.querySelector('.pl-foot button')?.focus({preventScroll:true})};
 const first=ended&&g.a===x.right,later=ended&&g.b===x.right,feed=!g?null:retry?reason(false,'Not yet. Read the reason, then try once more.|Belum lagi. Baca sebabnya, kemudian cuba sekali lagi.'):first?reason(true,g.s?'Right, and you were sure.|Betul, dan anda yakin.':'Right. Now you can be sure.|Betul. Sekarang anda boleh yakin.'):later?reason(true,'Right on the second try.|Betul pada cubaan kedua.'):reason(false,g.a===null?'Now you know. The right answer is marked.|Sekarang anda tahu. Jawapan betul sudah ditanda.':'The right answer is marked. Read the reason.|Jawapan betul sudah ditanda. Baca sebabnya.');
 const buttons=ended?[next()]:retry?[go('Try again|Cuba sekali lagi',()=>{if(need())return;A.second(run,i,choice);after()})]:[go('Answer, I am sure|Jawab, saya yakin',()=>send(true)),button('pl-go','Answer, not sure|Jawab, kurang pasti',()=>send(false)),button('pl-quiet','I do not know yet|Saya belum tahu',()=>{A.answer(run,i,null);after()})];
 put(main,put(el('section','pl-q'+(mill?' mill':'')),!mill&&image(picOf(x),'pl-pic'),put(el('div','pl-side'),x.own&&el('p','pl-from','From your teacher|Daripada guru anda'),heading(x.ask),mill&&put(el('dl','pl-facts'),x.facts.map(([a,b])=>put(el('div'),el('dt','',a),el('dd','',b)))),answers,feed,put(el('div','pl-foot'),buttons))))}

/* ---------- cards ---------- */
// A card travels from where it was to its place.
function fly(to,from){if(!to||!from||still())return;const r=to.getBoundingClientRect();to.animate([{transform:`translate(${from.left-r.left}px,${from.top-r.top}px)`,zIndex:3},{transform:'none',zIndex:3}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
function cards(x){
 const i=run.i,g=run.got[i]||{ok:[],done:[]},list=A.dealt(run,i),end=A.complete(run,i),free=list.filter(k=>!g.done.includes(k)),chip=(k,n)=>{const c=put(el('div','pl-chip '+(g.ok[n]?'ok':'no')),mark(g.ok[n]?'a':'x',g.ok[n]?'Right|Betul':'Moved to its place|Dialihkan ke tempatnya'),el('span','',x.cards[k][0]));if(last?.card===k)c.classList.add('new');return c};
 const place=(k,to,b)=>{const from=(b||main.querySelector('.pl-card')).getBoundingClientRect(),o=A.put(run,i,k,to);if(!o)return;last=o;keep();draw();fly(main.querySelector('.pl-chip.new'),from);main.querySelector(A.complete(run,i)?'.pl-foot button':x.kind==='sort'?'.pl-bin':'.pl-hand button')?.focus({preventScroll:true})};
 const why=last?reason(last.right,last.right?'Right.|Betul.':x.kind==='sort'?both(j=>['It belongs to: ','Tempatnya: '][j]+x.bins[last.at].split('|')[j]+'.'):both(j=>['First comes: ','Yang dahulu: '][j]+x.cards[last.at][0].split('|')[j]+'.'),last.why):null;
 const n=both(j=>`${g.done.length} ${j?'daripada':'of'} ${list.length}`);let field;
 if(x.kind==='sort')field=[!end&&put(el('div','pl-deck'),el('p','pl-count',n),el('div','pl-card',x.cards[free[0]][0]),el('p','pl-tip','Where does this card go?|Ke manakah kad ini?')),put(el('div','pl-bins n'+x.bins.length),x.bins.map((t,b)=>{const z=button('pl-bin',null,()=>place(free[0],b));z.disabled=end;return put(z,el('b','',t),put(el('div'),g.done.map((k,m)=>x.cards[k][1]===b&&chip(k,m))))}))];
 else{const given=x.cards.map((_,k)=>k).filter(k=>!list.includes(k)),order=x.cards.map((_,k)=>k),want=order.find(k=>!given.includes(k)&&!g.done.includes(k));
  field=[put(el('ol','pl-chain'),order.map((k,m)=>{const d=g.done.indexOf(k),li=el('li',k===want?'next':d>=0||given.includes(k)?'full':'');return put(li,el('i','',String(m+1)),d>=0?chip(k,d):given.includes(k)?el('div','pl-chip given',x.cards[k][0]):null)})),!end&&put(el('div','pl-hand'),free.map(k=>{const b=button('',x.cards[k][0],()=>place(k,0,b));return b})),!end&&el('p','pl-tip','Which step comes next? Tap its card.|Langkah manakah seterusnya? Tekan kadnya.')]}
 put(main,put(el('section','pl-cards'),put(el('div','pl-head'),image(picOf(x),'pl-small'),put(el('div'),x.own&&el('p','pl-from','From your teacher|Daripada guru anda'),heading(x.ask))),field,why,end&&put(el('div','pl-foot'),el('p','pl-sum',both(j=>`${g.ok.filter(Boolean).length} ${j?'daripada':'of'} ${g.ok.length} ${j?'betul pada kali pertama':'right the first time'}`)),next())))}

/* ---------- a mission in 3D ---------- */
function mission(x){
 const i=run.i,g=run.got[i],a=activities.find(a=>a.id===x.id),ok=passed(g),done=g&&g.of,visit=()=>{A.setOut(run,i,store);keep();on(A.keyOf(run));location.href=(inArcade(x.id)?'./arcade.html':'./index.html')+'?go='+x.id};
 put(main,put(el('section','pl-mission'),image(PICS[x.id]),put(el('div'),el('p','pl-from',places[a.place]),heading(x.ask),el('p','cl-lead',goals.find(q=>q.id===x.goal).goal),UNTIL[x.id]&&!done&&el('p','',both(j=>['Done when ','Siap apabila '][j]+UNTIL[x.id].split('|')[j]+'.')),
  done?reason(ok,ok?'Mission done.|Misi siap.':'Good try. You can do it again, or go on.|Cubaan yang baik. Anda boleh ulang, atau teruskan.',both(j=>`${g.last} ${j?'daripada':'of'} ${g.of} ${j?'betul':'right'}`)):run.open?.i===i?reason(false,'This mission is not finished yet.|Misi ini belum siap.','Open it again, or go on without it.|Buka semula, atau teruskan tanpanya.'):null,
  put(el('div','pl-foot'),done?[next(),!ok&&button('pl-go','Do the mission again|Ulang misi',()=>{run.open=null;visit()})]:[go(run.open?.i===i?'Open the mission again|Buka semula misi':'Open the mission|Buka misi',visit),button('pl-quiet',run.open?.i===i?'Go on without it|Teruskan tanpanya':'Skip this mission|Langkau misi ini',()=>{A.skip(run,i);forward()})]),
  !done&&el('small','','The bar at the top of the 3D page brings you back here.|Bar di atas halaman 3D membawa anda kembali ke sini.'))))}

/* ---------- the result ---------- */
function result(){
 const m=A.marks(run.act,run.got),share=m.of?m.right/m.of:m.missionsOf?m.missions/m.missionsOf:0,code=A.encode(run),water=river(told?share:0);if(!told)setTimeout(()=>water.set(share),still()?0:700);told=true;
 const gone=m.all-m.reached,title=share>=.8?'The river is clear again|Sungai jernih semula':share>=.5?'The fish are coming back|Ikan mula kembali':'The river has started to recover|Sungai mula pulih';
 const list=put(el('ol','pl-list'),m.parts.map((p,i)=>{const {x,g}=p,right=x.answers?.find(a=>a.i===x.right),li=el('li');const state=!g?'Not reached|Belum sempat':x.kind==='mission'?g.of?both(j=>`${g.last} ${j?'daripada':'of'} ${g.of} ${j?'betul':'right'}`):'Skipped|Dilangkau':x.cards?both(j=>`${p.right} ${j?'daripada':'of'} ${p.of} ${j?'kad betul':'cards right'}`):KIND[p.letter];
  return put(li,image(picOf(x)),put(el('div'),el('b','',x.ask),right&&g&&!p.ok?el('p','',both(j=>['Right answer: ','Jawapan betul: '][j]+right.text.split('|')[j]+(right.why?'. '+right.why.split('|')[j]:''))):null,!g&&right?el('p','','You did not reach this one.|Anda belum sempat menjawab soalan ini.'):null),put(el('span','pl-state'),x.answers?mark(p.letter,state):mark(!g?null:p.ok?'a':'x',state),el('small','',state)))}));
 const url=new URL('bina.html',location.href);url.search='';url.hash='r='+code;const qr=svg(url.href,pick('QR code with my result|Kod QR dengan keputusan saya')),box=el('input','pl-code');box.readOnly=true;box.value=code;box.setAttribute('aria-label',pick('Result code|Kod keputusan'));
 put(main,put(el('section','pl-end'),water,put(el('div','pl-end-me'),animal(run.face,150),el('b','',label(run.no))),put(el('div','pl-end-say'),heading(title),put(el('p','pl-big'),el('strong','',String(m.right)),el('span','',both(j=>`${j?'daripada':'of'} ${m.of} ${j?'betul pada kali pertama':'right the first time'}`))),m.missionsOf?el('p','',both(j=>`${m.missions} ${j?'daripada':'of'} ${m.missionsOf} ${j?'misi siap':'missions done'}`)):null,gone?el('p','',both(j=>j?`${gone} bahagian belum sempat dibuat`:`${gone} ${gone===1?'part':'parts'} not reached`)):null,run.tries>1?el('p','',both(j=>`${j?'Cubaan':'Attempt'} ${run.tries}`)):null)),
  put(el('section','pl-give'),put(el('div'),el('h2','','Hand in to your teacher|Hantar kepada guru'),el('p','','Show this screen. Your teacher scans the QR code with a phone.|Tunjukkan skrin ini. Guru mengimbas kod QR dengan telefon.'),el('p','','Or copy the code and send it the way your teacher asks. It holds your number and marks, no name.|Atau salin kod dan hantar mengikut cara guru anda. Kod ini mengandungi nombor dan markah, tanpa nama.'),put(el('div','cl-row'),box,button('cl-go','Copy the code|Salin kod',async()=>note(await copy(code,box)?'The code is copied.|Kod sudah disalin.':'Press Ctrl+C to copy.|Tekan Ctrl+C untuk menyalin.'))),el('small','','If your teacher uses this same computer, the result is already there.|Jika guru menggunakan komputer ini juga, keputusan anda sudah ada.')),qr),
  el('h2','pl-h','Look at your answers|Semak jawapan anda'),list,put(el('div','cl-row'),button('','Try the activity again|Cuba aktiviti ini semula',()=>{const {no,face,cls,code,tries}=run;run=A.begin(run.act,{no,face,cls,code,tries:Math.min(31,tries+1)});told=false;message='';on(A.keyOf(run));keep();draw();top()}),button('','Next learner on this computer|Murid seterusnya pada komputer ini',()=>{act=run.act;invite={code:run.code,cls:run.cls};run=null;on(null);form={no:'',face:''};message='';draw();top()})))}

/* ---------- page ---------- */
function draw(){
 clearInterval(clock);main.replaceChildren();document.title=pick('POME Lab · Activity|POME Lab · Aktiviti');const over=run&&A.over(run);main.dataset.at=!run?act?'cover':'open':over?'end':'part';
 if(!run)act?cover():open();else if(over)result();else{if(run.open)if(A.back(run,store))keep();const x=A.look(run.act.parts[run.i]);main.dataset.kind=x.kind;put(main,put(el('div','pl-top'),el('b','pl-name',run.act.title||'Activity|Aktiviti'),timer()),stream());x.kind==='mission'?mission(x):x.cards?cards(x):question(x)}
 say.textContent=message?pick(message):'';main.append(say);foot.replaceChildren(link('','POME Lab|POME Lab','index.html'),link('','For teachers|Untuk guru','guru.html'))}
async function load(text){
 const l=A.fromLink(text);if(!l.a){error='This is not an activity link.|Ini bukan pautan aktiviti.';draw();return}const r=await A.unpack(l.a);error=r.error||'';invite={code:l.code,cls:l.cls};act=r.act||null;run=null;
 // A learner who comes back from a mission, or loads the page again, goes on where they were.
 if(act){const k=onNow();run=mine().find(r=>A.keyOf(r)===k)||null}draw();top()}
addEventListener('pome-lang',()=>{told=true;draw()});addEventListener('hashchange',()=>{if(location.hash.includes('a='))load(location.hash)});
addEventListener('pageshow',e=>{if(e.persisted&&run){run=A.readRuns(local).find(r=>A.keyOf(r)===A.keyOf(run))||run;draw()}});
if(location.hash.includes('a='))load(location.hash);else{const k=onNow();run=A.readRuns(local).find(r=>A.keyOf(r)===k)||null;act=run?.act||null;draw()}
if(new URLSearchParams(location.search).has('debug'))window.__play={A,get run(){return run},draw};
