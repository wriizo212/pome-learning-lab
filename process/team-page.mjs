/*
 "Clean the river", the class game on one big screen. The page only draws and listens: the rules
 are in team-game.mjs, the questions in team-bank.mjs, the 3D river in team-river.mjs. A flat
 picture of the river is there from the start, so the game also works where 3D does not.
*/
import {pick} from './words.mjs?v=lab101';
import * as G from './team-game.mjs?v=lab127';
import {LETTERS} from './team-bank.mjs?v=lab124';
import {WAYS} from './think-state.mjs?v=lab116';
import {LEVEL,NOTE} from './river-days.mjs?v=lab104';
import {FACES,label,right as marksOf} from './class-card.mjs?v=lab123';
import * as Rooms from './class-room.mjs?v=lab123';
import {el,put,button,link,still,animal,animalName,river,printSheet} from './class-view.mjs?v=lab123';
import {activities} from './proof.mjs?v=lab104';
import {goals} from './align.mjs?v=lab116';
import {SHORT} from './goal-model.mjs?v=lab107';
import {inArcade} from './goal-go.mjs?v=lab112';
import {sound} from './team-sound.mjs?v=lab124';
import {readAll,rounds} from './activity.mjs?v=lab127';
const main=document.getElementById('game'),board=main.querySelector('.tg-board'),stage=main.querySelector('.tg-stage'),canvas=stage.querySelector('canvas'),labels=stage.querySelector('.tg-names'),bar=document.getElementById('tg-bar'),store=localStorage;
let g=G.read(store),at='setup',water=null,picks=[],clock=null,left=0,running=false,last=null,held=null,shownDays=null,message='';
const flat=river(0);stage.querySelector('.tg-flat').append(flat);
const rooms=Rooms.read(store).rooms.filter(r=>Object.keys(r.results).length>1),choice={faces:FACES.slice(0,4).map(f=>f[0]),length:'short',think:60,room:null,who:[]};
// An activity that the teacher made can take the place of the ready questions.
let own=(()=>{const id=new URLSearchParams(location.search).get('aktiviti'),a=id&&readAll(store).find(e=>e.act.id===id)?.act,l=a?rounds(a):[];return l.length?{title:a.title,rounds:l}:null})();
{const k=new URLSearchParams(location.search).get('kelas'),r=rooms.find(r=>r.code===k);if(r)choice.room=r}
const say=el('p','tg-say');say.setAttribute('role','status');const keep=()=>{if(!G.write(store,g))message='This device could not save the game.|Peranti ini tidak dapat menyimpan permainan.'};
const pic=(name,cls)=>{const i=el('img',cls),n=name.includes('/')?`./process/${name}.webp`:`./${name}.webp`;i.src=n;i.alt='';i.decoding='async';return i};
const go=(text,fn,off)=>{const b=button('cl-go tg-main',text,fn);b.disabled=!!off;return b};
const both=f=>[0,1].map(f).join('|'),name=i=>animalName(g.teams[i].face),nameIn=(i,k)=>name(i).split('|')[k];
const team=(i,size=44)=>put(el('span','tg-team'),animal(g.teams[i].face,size),el('b','',name(i)));
const heading=(t,cls='')=>{const h=el('h1',cls,t);h.tabIndex=-1;return h};
const amount=n=>n===0?'0':n>0?'+'+n:'−'+-n;
function enter(to){at=to;held=null;message='';stop();if(to==='think'){left=g.think;run()}draw();board.querySelector('h1')?.focus({preventScroll:true});board.scrollTop=0;if(innerWidth<760)scrollTo(0,0)}

/* ---------- the river behind the board ---------- */
const level=()=>g?G.share(g):0;
function flow(hard){const v=at==='setup'?.62:level();flat.set(v);water?.set(v,hard);under(hard)}
// The rafts swim just below the board, whatever its height.
function under(hard){if(!water)return;const b=at==='end'?board.querySelector('.tg-end'):board;if(at==='setup'||innerWidth<=760){water.under(null,hard);return}water.under(b.getBoundingClientRect().bottom-stage.getBoundingClientRect().top,hard)}
new ResizeObserver(()=>under()).observe(board);addEventListener('resize',()=>under());
function tags(){const d=g?G.drops(g):[],t=at==='end'&&main.classList.contains('told-end')?G.summary(g).titles:null;water?.names((g?.teams||choice.faces).map((_,i)=>[el('b','',g?name(i):animalName(choice.faces[i])),g?el('span','',String(d[i])+'|'+String(d[i])):'',t?el('em','',t[i]):'']))}
const told=()=>{main.classList.add('told-end');tags()};
let faces='';async function crew(){const f=g?g.teams.map(t=>t.face):choice.faces,k=f.join();if(!water)return;if(k!==faces){faces=k;await water.crew(f)}tags();water.turn(at==='relay'&&!G.finished(g)?G.turn(g):-1)}
function pay(i){const n=G.gains(g,i);n.forEach((v,t)=>setTimeout(()=>{water?.give(t,v);if(v)sound.play(v>0?'drop':'wrong')},t*160))}
async function build(){
 try{const {teamRiver}=await import('./team-river.mjs?v=lab124');const w=await teamRiver({canvas,labels,lost(){water=null;main.classList.remove('deep')}});water=w;flow(true);await crew();w.start();main.classList.add('deep')}catch(e){console.info('3D river not available',e?.message)}main.dataset.water=water?'3d':'flat'}

/* ---------- the bar ---------- */
const DROP='<svg class="tg-drop" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1.5C14 9 22 14 22 21.5a10 9.5 0 0 1-20 0C2 14 10 9 12 1.5z"/></svg>';
const KINDS={ask:'Question|Soalan',relay:'Relay|Giliran',mill:'Last decision|Keputusan akhir'};
function drawBar(){
 bar.replaceChildren();if(g&&at!=='setup'){
  const l=el('ol','tg-rounds');l.setAttribute('aria-label',pick('Rounds|Pusingan'));g.plan.forEach((r,i)=>{const li=el('li',i<g.i?'past':'');if(i===g.i&&at!=='end')li.setAttribute('aria-current','step');li.dataset.kind=r.kind;li.title=pick(KINDS[r.kind]);li.append(el('i','',r.kind==='mill'?'★':String(i+1)));l.append(li)});
  const t=G.total(g),m=el('div','tg-meter');m.innerHTML=DROP;m.style.setProperty('--v',t/G.top(g));m.setAttribute('role','img');m.setAttribute('aria-label',pick(`${t} of ${G.top(g)} clean drops|${t} daripada ${G.top(g)} titisan bersih`));put(m,el('b','',String(t)),el('span','','/ '+G.top(g)),el('i','tg-fill'));put(bar,l,m)}
 const s=button('tg-tool',sound.on?'Sound on|Bunyi hidup':'Sound off|Bunyi mati',()=>{sound.set(!sound.on);drawBar();bar.querySelector('.tg-tool').focus()});s.setAttribute('aria-pressed',String(sound.on));put(bar,s);
 if(document.fullscreenEnabled)put(bar,button('tg-tool full',document.fullscreenElement?'Leave full screen|Keluar skrin penuh':'Full screen|Skrin penuh',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})));
 if(g&&!['setup','end'].includes(at))put(bar,button('tg-tool',at==='leave'?'Keep playing|Terus bermain':'Stop|Henti',()=>{if(at==='leave')enter(resume());else{at='leave';stop();draw()}}))}
document.addEventListener('fullscreenchange',drawBar);

/* ---------- before the game ---------- */
const radio=(id,title,list,value,on)=>{const f=el('fieldset','tg-set');return put(f,el('legend','',title),put(el('div','tg-seg'),list.map(([v,t])=>{const l=el('label'),r=el('input');r.type='radio';r.name=id;r.checked=v===value;r.onchange=()=>on(v);return put(l,r,el('span','',t))})))};
function share(){if(!choice.room){choice.who=[];return}const p=Rooms.people(choice.room).filter(x=>x.r).map(x=>({no:x.no,mark:x.o.after??x.o.before}));choice.who=G.deal(p,choice.faces.length,Math.random)}
function setup(){
 const old=g&&!G.over(g)?g:null,pickFace=put(el('div','tg-faces'),FACES.map(([id,t])=>{const n=choice.faces.indexOf(id),b=button('',null,()=>{if(n>=0){if(choice.faces.length<=2){message='The game needs at least two teams.|Permainan memerlukan sekurang-kurangnya dua pasukan.';draw();return}choice.faces.splice(n,1)}else{if(choice.faces.length>=6){message='Six teams at most.|Paling banyak enam pasukan.';draw();return}choice.faces.push(id)}message='';share();faces='';draw();board.querySelector(`[data-face=${id}]`).focus()});b.dataset.face=id;b.setAttribute('aria-pressed',String(n>=0));return put(b,animal(id,92),el('span','',t))}));
 const lists=choice.who.length?put(el('div','tg-who'),choice.who.map((w,i)=>put(el('div'),animal(choice.faces[i],36),el('span','',w.map(label).join(', ')||'–')))):null;
 const roomSel=rooms.length?(()=>{const s=el('select');s.id='tg-room';s.append(new Option(pick('Make our own teams|Bentuk pasukan sendiri'),''),...rooms.map(r=>new Option(r.name,r.code,false,choice.room===r)));s.onchange=()=>{choice.room=rooms.find(r=>r.code===s.value)||null;share();draw();board.querySelector('#tg-room').focus()};const l=el('label','','Learners|Murid');l.htmlFor=s.id;return put(el('div','tg-set'),l,put(el('div','tg-row'),s,choice.room&&button('','Mix again|Campur semula',()=>{share();draw()})),lists)})():null;
 put(board,put(el('div','tg-hello'),heading('Clean the river|Pulihkan Sungai'),el('p','cl-lead','One class, one river. Teams talk, hold up their answers together, and every right answer clears the water.|Satu kelas, satu sungai. Pasukan berbincang, mengangkat jawapan serentak, dan setiap jawapan betul menjernihkan air.')),
  old&&put(el('div','tg-old'),el('p','',`A game is waiting at round ${old.i+1} of ${old.plan.length}.|Ada permainan yang belum tamat, pusingan ${old.i+1} daripada ${old.plan.length}.`),button('','Go on with it|Sambung',()=>enter(resume()))),
  put(el('fieldset','tg-set'),el('legend','',`Teams: ${choice.faces.length}|Pasukan: ${choice.faces.length}`),pickFace),
  put(el('div','tg-opts'),own?put(el('div','tg-set tg-own'),el('b','','Activity|Aktiviti'),el('span','',both(j=>`${own.title}, ${own.rounds.length} ${j?'pusingan':own.rounds.length===1?'round':'rounds'}`)),button('','Use the ready questions|Guna soalan sedia ada',()=>{own=null;draw();board.querySelector('.tg-opts input')?.focus()})):radio('len','Length|Panjang permainan',[['short','5 rounds|5 pusingan'],['full','9 rounds|9 pusingan']],choice.length,v=>{choice.length=v}),radio('think','Time to talk|Masa berbincang',G.THINK.map(t=>[t,`${t} seconds|${t} saat`]),choice.think,v=>{choice.think=v}),roomSel),
  put(el('div','tg-foot'),go('Start the game|Mula permainan',()=>{const r=choice.room;g=G.fresh({...choice,cls:r?.name||'',code:r?.code||'',seen:G.seen(store),rounds:own?.rounds});keep();sound.play('beat');enter('how')}),button('','Print answer cards|Cetak kad jawapan',cards),link('','Cards on a phone|Kad pada telefon','kad.html')))}
function how(){
 const step=(art,t,s)=>put(el('li'),art,el('h2','',t),el('p','',s)),card=(l,up)=>{const c=el('span','tg-mini kd-'+l+(up?' up':''),l+'|'+l);return c};
 put(board,heading('How to play|Cara bermain'),put(el('ol','tg-how'),
  step(put(el('div','tg-art'),g.teams.slice(0,3).map(t=>animal(t.face,84))),'Talk together|Bincang bersama','Everyone in the team says one idea.|Setiap ahli memberi satu idea.'),
  step(put(el('div','tg-art'),card('A'),card('B',1),card('C')),'Hold up one card|Angkat satu kad','All teams at the same time, when you hear the bell. Not sure? Turn the card round.|Semua pasukan serentak, apabila loceng berbunyi. Kurang pasti? Pusingkan kad.'),
  step((()=>{const a=el('div','tg-art');a.innerHTML=DROP+DROP;return a})(),'Clear the water|Jernihkan air','Right and sure: 2 drops. Right: 1. Sure but wrong: 1 drop is lost.|Betul dan yakin: 2 titisan. Betul: 1. Yakin tetapi salah: hilang 1 titisan.')),
  el('p','tg-soft','Being fast gives nothing. Thinking does.|Menjawab cepat tidak memberi markah tambahan. Fikir dahulu.'),
  put(el('div','tg-foot'),go('Start round 1|Mula pusingan 1',()=>enter(open()))))}
const open=()=>{const r=G.now(g);return !r?'end':r.kind==='relay'?'relay':'think'};
function resume(){const r=G.now(g);if(!r)return 'end';if(!g.log[g.i])return open();return r.kind==='relay'?'relay':r.kind==='mill'?'verdict':'reveal'}
const forward=()=>{G.next(g);keep();last=null;picks=[];if(G.over(g))G.keep(store,g);enter(open())};

/* ---------- a question for all teams ---------- */
function stop(){clearInterval(clock);clock=null;running=false}
function run(){stop();running=true;const end=Date.now()+left*1000;clock=setInterval(()=>{const n=Math.max(0,Math.ceil((end-Date.now())/1000));if(n===left)return;left=n;if(n<=5&&n>0)sound.play('tick');paint();if(!n){stop();sound.play('beat');draw()}},200)}
const paint=()=>{const t=board.querySelector('.tg-clock');if(!t)return;t.style.setProperty('--v',Math.min(1,left/g.think));t.querySelector('b').textContent=left};
const answersOf=r=>{const x=G.find(r);return r.kind==='mill'?WAYS.map((w,i)=>({i,text:w.name,pic:w.pic.replace('.webp','')})):r.order.map(i=>({i,text:x.answers[i][0],why:x.answers[i][1]}))};
function question(r,extra){
 const x=G.find(r),mill=r.kind==='mill',ask=mill?'Which system suits this mill best?|Sistem manakah paling sesuai untuk kilang ini?':x.ask,opts=answersOf(r),list=put(el('ol','tg-answers'+(mill?' ways':'')),opts.map((o,k)=>{const li=el('li','kd-'+LETTERS[k]);li.dataset.i=o.i;return put(li,el('b','tg-letter',LETTERS[k]+'|'+LETTERS[k]),mill&&pic(o.pic),put(el('div'),el('span','',o.text)))}));
 return put(el('div','tg-q'+(mill?' mill':'')),put(el('div','tg-ask'),heading(ask),mill?put(el('div','tg-mill'),el('b','',x.name),put(el('dl'),x.facts.map(([a,b])=>put(el('div'),el('dt','',a),el('dd','',b))))):null),mill?null:pic(x.pic,'tg-pic'),list,extra)}
function think(){
 const r=G.now(g);const t=el('div','tg-clock');t.append(el('b','',String(left)));t.setAttribute('role','timer');t.setAttribute('aria-label',pick('Seconds left to talk|Saat berbaki untuk berbincang'));
 put(board,question(r),put(el('div','tg-foot'),t,button('',running?'Pause|Jeda':'Go on|Sambung',()=>{if(running)stop();else{if(!left)left=30;run()}draw()}),button('','30 seconds more|Tambah 30 saat',()=>{left=Math.min(180,left+30);run();draw()}),el('span','tg-gap'),go('Hold up the cards|Angkat kad',count)));paint()}
function count(){
 stop();at='count';draw();let n=3;const big=el('div','tg-count');big.setAttribute('role','status');board.append(big);const beat=()=>{if(at!=='count')return;if(n){big.textContent=n--;big.classList.remove('go');void big.offsetWidth;big.classList.add('go');sound.play('beat');setTimeout(beat,still()?500:800)}else{sound.play('up');left=0;picks=g.teams.map(()=>({a:undefined,s:true}));enter('cards')}};beat()}
function cardsIn(){
 const r=G.now(g),opts=answersOf(r);if(picks.length!==g.teams.length)picks=g.teams.map(()=>({a:undefined,s:true}));const ready=()=>picks.every(p=>p.a!==undefined),done=go('Show the answer|Tunjuk jawapan',()=>{if(!ready())return;G.answer(g,picks.map(p=>({a:p.a,s:p.s})));keep();enter(r.kind==='mill'?'days':'reveal');if(r.kind==='ask'){const some=g.log[g.i].got.some(x=>G.isRight(r,x));sound.play(some?'right':'wrong');pay(g.i)}},!ready());
 const rows=g.teams.map((_,t)=>{const p=picks[t],row=el('div','tg-pick'),set=(a,b)=>{p.a=p.a===a?undefined:a;for(const x of row.querySelectorAll('.tg-l'))x.setAttribute('aria-pressed',String(x===b&&p.a!==undefined));row.classList.toggle('in',p.a!==undefined);done.disabled=!ready();sound.play('place')};row.classList.toggle('in',p.a!==undefined);
  const letters=opts.map((o,k)=>{const b=button('tg-l kd-'+LETTERS[k],LETTERS[k]+'|'+LETTERS[k],()=>set(o.i,b));b.setAttribute('aria-pressed',String(p.a===o.i));b.setAttribute('aria-label',pick(both(j=>nameIn(t,j)+': '+LETTERS[k])));return b}),none=button('tg-l none','No card|Tiada kad',()=>set(null,none));none.setAttribute('aria-pressed',String(p.a===null));none.setAttribute('aria-label',pick(both(j=>nameIn(t,j)+': '+['no card','tiada kad'][j])));
  const s=button('tg-sure',p.s?'Sure|Yakin':'Not sure|Kurang pasti',()=>{p.s=!p.s;s.textContent=pick(p.s?'Sure|Yakin':'Not sure|Kurang pasti');s.setAttribute('aria-pressed',String(p.s));s.setAttribute('aria-label',nm())}),nm=()=>pick(both(j=>nameIn(t,j)+': '+(p.s?['sure','yakin']:['not sure','kurang pasti'])[j]));s.setAttribute('aria-pressed',String(p.s));s.setAttribute('aria-label',nm());return put(row,team(t),put(el('div','tg-ls'),letters,none),s)});
 put(board,question(r,put(el('div','tg-picks'),el('h2','','What does each team show?|Kad yang diangkat setiap pasukan'),rows)),put(el('div','tg-foot'),button('','Back to talking|Kembali berbincang',()=>{enter('think');left=30;run();draw()}),el('span','tg-gap'),done))}
const chose=(got,i)=>got.map((x,t)=>x.a===i?t:-1).filter(t=>t>=0);
const crowd=(got,i)=>{const l=chose(got,i);return l.length?put(el('div','tg-crowd'),l.map(t=>{const s=put(el('span',got[t].s?'sure':''),animal(g.teams[t].face,52));s.title=pick(name(t));s.setAttribute('role','img');s.setAttribute('aria-label',pick(both(j=>nameIn(t,j)+(got[t].s?[', sure',', yakin'][j]:''))));return s})):null};
const score=i=>{const n=G.gains(g,i);return put(el('div','tg-score'),g.teams.map((_,t)=>{const s=team(t,40),b=el('strong',n[t]>0?'up':n[t]<0?'down':'',amount(n[t])+'|'+amount(n[t]));return put(s,b)}))};
function reveal(){
 const r=G.now(g),got=g.log[g.i].got,q=question(r);q.classList.add('told');for(const li of q.querySelectorAll('.tg-answers li')){const i=+li.dataset.i,x=G.find(r).answers[i],l=chose(got,i);li.classList.add(i===0?'right':l.length?'wrong':'rest');const d=li.querySelector('div');if(i===0||l.length)d.append(el('small','',x[1]));if(i===0)li.querySelector('.tg-letter').setAttribute('aria-label',LETTERS[r.order.indexOf(0)]+', '+pick('right answer|jawapan betul'));put(li,crowd(got,i))}
 put(board,q,put(el('div','tg-foot'),score(g.i),el('span','tg-gap'),go(g.i+1<g.plan.length?'Next round|Pusingan seterusnya':'See our river|Lihat sungai kita',forward)))}

/* ---------- relay ---------- */
function place(card,to){
 const r=G.now(g),m=G.move(g,card,to);if(!m)return;last={...m,card:G.find(r).kind==='order'?m.at:card};held=null;keep();sound.play(m.right?'right':'wrong');if(m.right)setTimeout(()=>{water?.give(m.team,1);sound.play('drop')},250);draw();const b=board.querySelector(G.finished(g)?'.tg-main':'.tg-hand button');b?.focus({preventScroll:true})}
function drag(b,card){
 let from=null,moved=false;b.addEventListener('pointerdown',e=>{if(e.button)return;from=[e.clientX,e.clientY];moved=false;b.setPointerCapture(e.pointerId)});
 const over=e=>{b.style.visibility='hidden';const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to]');b.style.visibility='';return t};
 b.addEventListener('pointermove',e=>{if(!from)return;const x=e.clientX-from[0],y=e.clientY-from[1];if(!moved&&Math.hypot(x,y)<9)return;moved=true;b.classList.add('fly');b.style.transform=`translate(${x}px,${y}px) rotate(-2deg)`;const t=over(e);for(const z of board.querySelectorAll('[data-to]'))z.classList.toggle('near',z===t)});
 const drop=e=>{if(!from)return;from=null;b.classList.remove('fly');b.style.transform='';const t=moved&&e.type==='pointerup'&&over(e);for(const z of board.querySelectorAll('.near'))z.classList.remove('near');if(t){b.dataset.done=1;place(card,+t.dataset.to)}};b.addEventListener('pointerup',drop);b.addEventListener('pointercancel',drop);b.addEventListener('click',e=>{if(moved||b.dataset.done){moved=false;e.preventDefault();return}if(G.find(G.now(g)).kind==='order')place(card,0);else{held=held===card?null:card;for(const x of board.querySelectorAll('.tg-hand button'))x.setAttribute('aria-pressed',String(held!==null&&+x.dataset.card===held));board.classList.toggle('holding',held!==null);if(held!==null)board.querySelector('[data-to]').focus({preventScroll:true})}})}
function relay(){
 const r=G.now(g),x=G.find(r),moves=g.log[g.i]?.moves||[],end=G.finished(g),t=G.turn(g),hand=put(el('div','tg-hand'+(r.order.length>6?'':' few')),G.left(g).map(i=>{const b=button('',x.cards[i][0],null);b.dataset.card=i;b.setAttribute('aria-pressed','false');drag(b,i);return b}));
 const chip=m=>{const s=put(el('div','tg-chip '+(m.right?'ok':'no')),animal(g.teams[m.team].face,34),el('span','',x.cards[m.card][0]));if(last&&m===moves.at(-1))s.classList.add('new');return s};
 const field=x.kind==='sort'?put(el('div','tg-bins n'+x.bins.length),x.bins.map((b,i)=>{const z=button('tg-bin',null,()=>{if(held!==null)place(held,i)});z.dataset.to=i;z.disabled=end;return put(z,el('h2','',b),put(el('div'),moves.filter(m=>x.cards[m.card][1]===i).map(chip)))})):put(el('ol','tg-chain'),x.cards.map((c,i)=>{const li=el('li',i<moves.length?'full':i===moves.length?'next':'');li.dataset.to=0;return put(li,el('b','',String(i+1)),moves[i]?chip(moves[i]):null)}));
 const note=last?put(el('p','tg-why '+(last.right?'ok':'no')),put(el('b'),document.createTextNode(pick(last.right?'Right. |Betul. ':x.kind==='sort'?both(j=>['Not there. It goes to: ','Bukan di situ. Ia masuk ke: '][j]+x.bins[last.at].split('|')[j]+'. '):both(j=>['Not yet. First: ','Belum lagi. Dahulu: '][j]+x.cards[last.at][0].split('|')[j]+'. ')))),el('span','',last.why)):el('p','tg-why',x.kind==='sort'?'One card for each team in turn. Tap a card, then a box, or drag it.|Setiap pasukan meletakkan satu kad mengikut giliran. Tekan kad, kemudian kotak, atau seret kad itu.':'One step for each team in turn. Which card comes next?|Setiap pasukan memilih satu langkah mengikut giliran. Kad manakah seterusnya?');
 put(board,put(el('div','tg-relay'),put(el('div','tg-turn'),heading(x.ask),end?null:put(el('p'),el('span','','Now: |Giliran: '),team(t,60))),field,end?null:hand,note),end?put(el('div','tg-foot'),score(g.i),el('span','tg-gap'),go('Next round|Pusingan seterusnya',forward)):null)}

/* ---------- the last decision: two weeks with the system of the class ---------- */
function days(){
 const c=G.chosen(g);if(!c){enter('verdict');return}
 if(c.ways.length>1&&shownDays===null){put(board,put(el('div','tg-tie'),heading('The class is divided|Kelas berbelah bahagi'),el('p','cl-lead','Give one reason each, then agree on one system to try.|Beri satu sebab setiap pasukan, kemudian sepakat memilih satu sistem untuk dicuba.'),put(el('div','tg-ways'),c.ways.map(w=>put(button('',null,()=>{shownDays=w;enter('days')}),pic(WAYS[w].pic.replace('.webp','')),el('b','',WAYS[w].name))))));return}
 const w=shownDays??c.ways[0];shownDays=w;const ids=['ponds','uasb','integrated'],d=el('b','tg-day'),o=el('b'),f=el('b'),s=el('span'),strip=put(el('div','tg-days'),put(el('div','tg-dh'),heading(both(j=>['The mill builds: ','Kilang membina: '][j]+WAYS[w].name.split('|')[j])),d),put(el('div','tg-dn'),put(el('p'),el('span','','Oxygen|Oksigen'),o,s),put(el('p'),el('span','','Fish|Ikan'),f)),el('small','',NOTE));put(board,strip);
 const tick=v=>{const day=Math.floor(v.day);d.textContent=pick(v.day<3?`Day ${day}: raw POME flows in|Hari ${day}: POME mentah masuk`:`Day ${day}: treatment is on|Hari ${day}: rawatan berjalan`);o.textContent=v.oxygen.toFixed(1)+' mg/L';s.textContent=pick(LEVEL[v.level]);s.dataset.l=v.level;f.textContent=pick(`${v.fish} of 12|${v.fish} daripada 12`)};
 const fin=()=>{if(at!=='days')return;put(board,put(el('div','tg-foot'),el('span','tg-gap'),go('Does it suit the mill?|Adakah ia sesuai untuk kilang?',()=>{enter('verdict');const some=G.gains(g,g.i).some(v=>v>0);sound.play(some?'right':'wrong');pay(g.i)})))};
 import('./river-days.mjs?v=lab104').then(({river:run})=>{if(at!=='days'||!strip.isConnected)return;if(water){tick(run(ids[w],0));water.days(ids[w],tick,fin)}else{let day=0;const step=()=>{if(at!=='days'||!strip.isConnected)return;day=still()?14:Math.min(14,day+.25);const v=run(ids[w],day);tick(v);flat.set(1-v.murk);day<14?setTimeout(step,120):fin()};step()}})}
function verdict(){
 const r=G.now(g),x=G.find(r),got=g.log[g.i].got,list=put(el('div','tg-verdict'),WAYS.map((w,i)=>{const bad=G.clash(x.mill,i),d=el('section',i===x.right?'right':chose(got,i).length?'wrong':'rest');return put(d,pic(w.pic.replace('.webp','')),put(el('div'),el('h2','',w.name),i===x.right?el('p','','It fits the land, money, staff and needs of this mill.|Sesuai dengan tanah, wang, pekerja dan keperluan kilang ini.'):put(el('ul'),bad.slice(0,3).map(t=>el('li','',t))),crowd(got,i)))}));
 put(board,put(el('div','tg-vq'),heading(both(j=>x.name.split('|')[j]+[': the best fit is ',': paling sesuai ialah '][j]+WAYS[x.right].name.split('|')[j].replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()))),list,el('p','tg-soft','Another mill may need another system. Its water must still be tested.|Kilang lain mungkin memerlukan sistem lain. Airnya masih perlu diuji.')),put(el('div','tg-foot'),score(g.i),el('span','tg-gap'),go('See our river|Lihat sungai kita',forward)))}

/* ---------- the closing at the river ---------- */
const HELP={air:'days',two:'river',eat:'live',heat:'versus',back:'days',fruit:'days',shut:'versus',blow:'tour',smell:'biogas',fuel:'biogas',sludge:'recovery',home:'live',clear:'evidence',same:'versus',cost:'versus',fair:'versus',proof:'evidence',trade:'versus',oxygen:'days',homes:'tour',uses:'sorter',facts:'evidence',power:'flow',method:'clues',village:'versus',town:'versus',dry:'versus'};
let shown=false;
function end(){
 const s=G.summary(g),count=el('strong','',''),title=heading(s.ending),teams=put(el('div','tg-teams'),g.teams.map((t,i)=>{const c=put(el('section'),animal(t.face,120),put(el('div'),el('h2','',name(i)),el('p','',s.titles[i]),put(el('b'),document.createTextNode(String(s.drops[i])+' '),el('span','','drops|titisan'))));c.style.setProperty('--d',i*.18+'s');return c}));
 const again=s.again.length?put(el('section','tg-again'),el('h2','','Look at this again|Untuk diulang bersama'),put(el('ul'),s.again.slice(0,2).map(r=>{const a=activities.find(a=>a.id===HELP[r.id]),l=a&&link('',a.name,(inArcade(a.id)?'arcade':'index')+'.html?go='+a.id);return put(el('li'),put(el('span'),el('b','',r.name),el('small','',`${r.right} of ${r.of} right|${r.right} daripada ${r.of} betul`)),l)}))):el('p','tg-soft',own||g.plan.length>5?'Every round went well.|Semua pusingan berjalan dengan baik.':'Every round went well. Try nine rounds next time.|Semua pusingan berjalan dengan baik. Cuba sembilan pusingan nanti.');
 const more=put(el('div','tg-after'),teams,again,put(el('div','tg-foot'),go(own?'Play it again|Main lagi':'Play again with new questions|Main lagi dengan soalan baharu',()=>{shown=false;const {teams:t,cls,code,think}=g;g=G.fresh({faces:t.map(x=>x.face),who:t.map(x=>x.who),length:g.plan.length>5?'full':'short',think,cls,code,seen:G.seen(store),rounds:own?.rounds});keep();water?.evening(false);enter(open())}),button('','Other teams|Tukar pasukan',()=>{shown=false;g=null;keep();water?.evening(false);faces='';enter('setup')}),button('','Print the summary|Cetak ringkasan',()=>paper(s)),link('','Teacher’s page|Pusat guru','guru.html')));
 const sum=put(el('p','tg-total'),count,el('span','',`of ${s.top} clean drops from the whole class|daripada ${s.top} titisan bersih hasil seluruh kelas`));put(board,put(el('div','tg-end'),title,sum,el('small','','This is the river of our game, not a real measurement.|Ini sungai dalam permainan kita, bukan ukuran sebenar.')),more);
 if(shown||still()){count.textContent=s.total;told();water?.evening(true);return}
 // The river is brown once more, and then the drops of the whole class run into it.
 shown=true;main.classList.remove('told-end');title.style.visibility='hidden';count.textContent='0';flat.set(0);water?.set(0,true);const t0=performance.now()+1300,len=1200+s.share*7600;let k=-1;setTimeout(()=>{if(at!=='end')return;flow();water?.evening(true)},1300);
 const step=()=>{if(at!=='end'||!count.isConnected){told();return}const u=Math.max(0,Math.min(1,(performance.now()-t0)/len)),n=Math.round(u*s.total);if(n!==k){k=n;count.textContent=n;if(n&&n%2===0){water?.give(n/2%g.teams.length,1);sound.play('drop')}}if(u<1)requestAnimationFrame(step);else{title.style.visibility='';sound.play('end');told()}};step()}

/* ---------- stop? ---------- */
function leave(){put(board,put(el('div','tg-tie'),heading('Stop this game?|Hentikan permainan ini?'),el('p','cl-lead','The rounds are kept on this device. You can go on later.|Pusingan ini disimpan pada peranti ini. Anda boleh menyambungnya nanti.'),put(el('div','tg-foot'),go('Keep playing|Terus bermain',()=>enter(resume())),button('','Go on later|Sambung nanti',()=>{enter('setup')}))))}

/* ---------- paper ---------- */
// One card is read from two sides: held up one way it says "sure", turned round it says "not sure".
function cards(){
 const half=(id,l,t,s)=>put(el('div','tc-half '+s),put(el('p'),animal(id,54),el('b','',t)),el('strong','',l+'|'+l)),f=g&&at!=='setup'?g.teams.map(t=>t.face):choice.faces;
 printSheet('cards',...f.flatMap(id=>LETTERS.map(l=>put(el('section','tc kd-'+l),half(id,l,'Sure|Yakin','sure'),half(id,l,'Not sure|Kurang pasti','not')))))}
function paper(s){
 const rows=l=>put(el('table'),put(el('thead'),put(el('tr'),l[0].map(t=>el('th','',t)))),put(el('tbody'),l.slice(1).map(r=>put(el('tr'),r.map(c=>el('td','',c))))));
 printSheet('game',el('h1','','Clean the river: summary|Pulihkan Sungai: ringkasan'),el('p','',both(j=>[g.cls,new Date(g.at).toLocaleDateString(j?'ms-MY':'en-GB'),[`${s.total} of ${s.top} drops`,`${s.total} daripada ${s.top} titisan`][j]].filter(Boolean).join(', '))),
  rows([['Team|Pasukan','Learners|Murid','Drops|Titisan','Title|Gelaran'],...g.teams.map((t,i)=>[name(i),t.who.length?both(()=>t.who.map(label).join(', ')):'–|–',both(()=>String(s.drops[i])),s.titles[i]])]),
  rows([['Round|Pusingan','Right|Betul','Sure but wrong|Yakin tetapi salah'],...s.rounds.map((r,i)=>[both(j=>`${i+1}. ${r.name.split('|')[j]}`),both(()=>`${r.right} / ${r.of}`),both(()=>String(r.sureWrong))])]))}

/* ---------- page ---------- */
function draw(){
 document.title=pick('POME Lab · Clean the river|POME Lab · Pulihkan Sungai');if(g&&G.over(g)&&!['setup','end'].includes(at))at='end';
 main.dataset.at=at;board.className='tg-board';board.replaceChildren();if(at!=='end')main.classList.remove('told-end');
 ({setup,how,think,count:think,cards:cardsIn,reveal,relay,days,verdict,end,leave})[at]();say.textContent=message?pick(message):'';board.append(say);drawBar();if(at!=='days'&&!(at==='end'&&!main.classList.contains('told-end')&&!still()))flow();if(at!=='days'&&water)water.stopDays?.();crew();under()}
// A presenter's remote and the keyboard: the next step is always the one green button.
addEventListener('keydown',e=>{if(!['ArrowRight','PageDown','Enter',' '].includes(e.key)||e.repeat||e.target.closest?.('button,a,input,select,summary'))return;const b=board.querySelector('.tg-main:not(:disabled)');if(b){e.preventDefault();b.click()}});
addEventListener('pome-lang',()=>{if(at==='days'){tags();return}if(at==='count')return;draw()});
if(g&&G.over(g))g=null;share();draw();build();
if(new URLSearchParams(location.search).has('debug'))window.__team={get g(){return g},set g(v){g=v},G,enter,get at(){return at},get water(){return water},open};
