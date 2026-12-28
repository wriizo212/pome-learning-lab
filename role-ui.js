/* Panel for the Mill Arcade role challenges (rules: role-games.js, 3D: process/role-view.mjs). */
(() => {
 'use strict';
 const {list,NAMES,build,practice,Tally}=window.RoleGames;
 const ms=()=>{try{return (window.pomeLang?.()||localStorage.getItem('pome-lang')||'ms')==='ms'}catch{return true}};
 const tr=t=>{const i=t.indexOf('|');return i<0?t:ms()?t.slice(i+1):t.slice(0,i)};
 window.roleText=tr;
 // One learner's choices on this page. Cleared when the device is passed on.
 const mine={practised:new Set(),clock:false};let runs=0;
 window.addEventListener('pome-pass',()=>{mine.practised.clear();mine.clock=false});
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

 function mount(info,root,api){
  root.replaceChildren();root.dataset.game=info.id;const box=el('div','role-box');box.dataset.noi18n='';root.append(box);
  let screen='intro',steps=[],i=0,tally=null,step=null,shut=new Set(),read=new Set(),held=null,result=null,clue=false,seconds=0,timer=0,last=0,shift=0,moveId=0,move=null,readyAt=0,over=false;
  const run=++runs,rack=[],board=[],kept=[],lit=[];
  const count=()=>steps.filter(s=>!s.practice).length;
  /* ---- 3D ---- */
  function view(){
   if(screen==='intro'){api.model({role:null,play3d:{id:info.id,run,wait:true}});return}
   const spots=step?.options.filter(o=>o.spot).map(o=>({id:o.spot,n:step.options.indexOf(o)+1,state:result?.done?(o.ok?'right':'wrong'):shut.has(o)?'wrong':held===o?'held':read.has(o)?'read':clue&&step.practice&&o.ok?'hint':'open'}))||[];
   const role={kind:info.id,run,spots:over?[]:spots,locked:!!result?.done||over,rack:rack.slice(),labelled:step?.act==='label'&&!!result?.done,board:board.slice(),lit:lit.slice(),at:result?.done&&step?.act==='hop'?step.to:step?.at,matter:step?.matter,move};
   // The same facts for the game's own place; the desk also needs the words on its slips.
   api.model({role,play3d:{...role,id:info.id,turn:run+'-'+i,ask:step?.ask,kept:kept.slice(),cards:step?.options.filter(o=>o.slip).map(o=>({id:o.spot,name:o.text,text:o.slip,read:read.has(o),held:held===o,state:shut.has(o)||result?.done&&!o.ok?'wrong':result?.done?'right':'open'}))}});
  }
  const go=m=>{move={...m,id:run+'-'+(++moveId)}};
  function act(option,r){
   const s=step;
   if(s.act==='fetch'){if(r.ok||r.shown)go({type:'fetch',to:s.options.find(o=>o.ok).spot});else go({type:'refuse',to:option.spot})}
   else if(s.act==='label'){if(r.ok||r.shown){go({type:'deliver'});rack.push(s.at)}else move=null}
   else if(s.act==='hop'){
    if(r.ok||r.shown){const k=s.at+'-'+s.to,back=s.to+'-'+s.at,rev=s.at==='river';go({type:'hop',key:rev?back:k,back:rev});lit.push(rev?back:k)}
    else go({type:'bounce',to:option.spot})}
   else if(s.act==='match'){if((r.ok||r.shown)&&!s.practice){const right=s.options.find(o=>o.ok);go({type:'pin',to:right.spot,slot:board.length});board.push(right.none?'none':right.spot);kept.push(right.none?{id:null,name:right.text,text:s.ask}:{id:right.spot,name:right.text,text:right.slip})}else move=null}
   else move=null;
  }
  /* ---- flow of one turn ---- */
  function begin(withPractice){
   ArcadeLevel.deal();steps=build(info.id,()=>ArcadeLevel.random());tally=new Tally(steps);if(withPractice)steps.unshift(practice[info.id]());screen='play';i=0;seconds=0;shift=0;api.sound('tick');open();
   last=performance.now();clearInterval(timer);timer=setInterval(()=>{const now=performance.now();if(!document.hidden&&!step?.practice&&!result?.done&&!over){seconds+=(now-last)/1000;shift+=(now-last)/1000}last=now;paintClock()},250);
  }
  function open(){step=steps[i];if(!step.practice)mine.practised.add(info.id);shut=new Set();read=new Set();held=null;result=null;clue=!!step.practice||ArcadeLevel.level===1;shift=0;move=null;readyAt=performance.now()+350;render(true)}
  function choose(n){
   if(screen==='intro'){if(n===0)begin(!mine.practised.has(info.id));return}
   if(over||performance.now()<readyAt)return;
   if(result?.done){if(n===0)next();return}
   const o=step.options[n];if(!o||shut.has(o))return;
   if(step.act==='match'&&!o.none&&held!==o){held=o;read.add(o);result=null;api.sound('tick');render();return}
   if(o.none&&step.options.some(x=>x.slip&&!read.has(x))){result={note:'Read all the slips first.|Baca semua slip dahulu.'};api.sound('tick');render();return}
   answer(o)
  }
  function answer(o){
   const r=tally.answer(step,o);if(r.again)return;
   if(!r.ok)shut.add(o);held=null;result={...r,option:o,done:r.ok||r.shown};act(o,r);readyAt=performance.now()+450;
   api.sound(r.ok?'good':'bad');
   if(result.done&&!step.practice)api.log(tr(step.ask)+' → '+tr(step.options.find(x=>x.ok).text),r.points===2,(r.points===2?tr('First try|Cubaan pertama'):r.points===1?tr('Corrected|Dibetulkan'):tr('Answer shown|Jawapan ditunjukkan'))+' · '+tr(step.done));
   render();
  }
  function next(){if(i+1<steps.length){i++;open()}else end()}
  function skip(){i=1;open()}
  function end(){
   over=true;clearInterval(timer);move=null;screen='over';render();view();const s=tally.stars;api.sound(s>1?'win':'tick');
   const head='★'.repeat(s)+'☆'.repeat(3-s)+' ';
   api.finish(head+tally.total+' / '+tally.max+' points|'+head+tally.total+' / '+tally.max+' mata',
    `Right on the first try: ${tally.first} of ${count()}.${mine.clock?` Time: ${mmss(seconds)}, not counted in your points.`:''} ${info.goal.split('|')[0]}|Betul pada cubaan pertama: ${tally.first} daripada ${count()}.${mine.clock?` Masa: ${mmss(seconds)}, tidak dikira dalam mata.`:''} ${info.goal.split('|')[1]}`);
  }
  /* ---- panel ---- */
  let refs={};
  function render(fresh){
   const had=box.contains(document.activeElement),key=document.activeElement?.dataset?.answer;
   box.replaceChildren();refs={};
   if(screen==='intro'){
    const card=el('div','g-intro role-intro');card.append(el('span','g-intro-icon',info.icon),el('p','role-job',tr('Your job: |Tugas anda: ')+tr(info.role)));
    const goal=el('p','role-goal');goal.append(el('b','',tr('What you’ll learn|Apa yang anda belajar')),document.createTextNode(' '+tr(info.goal)));card.append(goal);
    const ol=el('ol');info.how.forEach(t=>ol.append(el('li','',tr(t))));card.append(ol);
    card.append(el('p','g-tip',tr(ArcadeLevel.level===3?'First try: 2 points. After a correction: 1 point. No clues at this level.|Cubaan pertama: 2 mata. Selepas dibetulkan: 1 mata. Tiada petunjuk pada tahap ini.':'First try: 2 points. After a correction: 1 point. Clues are free.|Cubaan pertama: 2 mata. Selepas dibetulkan: 1 mata. Petunjuk percuma.')));
    const row=el('div','g-row'),start=el('button','g-cta g-start');start.dataset.answer=0;start.append(el('kbd','','1'),document.createTextNode(tr('▶ Start|▶ Mula')));start.onclick=()=>begin(!mine.practised.has(info.id));
    const clock=el('button','g-ghost role-clock',mine.clock?tr('Clock: on|Jam: hidup'):tr('Clock: off|Jam: tutup'));clock.setAttribute('aria-pressed',String(mine.clock));clock.onclick=()=>{mine.clock=!mine.clock;render();box.querySelector('.role-clock').focus()};
    row.append(start,clock);if(mine.practised.has(info.id)){const again=el('button','g-ghost',tr('Practise again|Berlatih semula'));again.onclick=()=>begin(true);row.append(again)}
    card.append(row,el('small','role-note',mine.clock?tr('The clock shows your time. It never changes your points.|Jam menunjukkan masa anda. Ia tidak mengubah mata.'):tr('No time limit. Take as long as you need.|Tiada had masa. Ambil seberapa lama yang anda perlu.')));
    box.append(card);api.progress('Ready|Sedia',1,5);return
   }
   if(screen==='over')return;
   const total=count(),n=steps.slice(0,i+1).filter(s=>!s.practice).length;
   api.progress(step.practice?'Practice|Latihan':`Step ${n} of ${total}|Langkah ${n} daripada ${total}`,Math.max(1,n),total);
   const hud=el('div','g-hud');hud.append(el('span','',step.practice?tr('Practice · not scored|Latihan · tidak dikira'):tr(`${tally.total} of ${tally.max} points|${tally.total} daripada ${tally.max} mata`)));
   if(mine.clock&&!step.practice){refs.clock=el('span','g-clock');hud.append(refs.clock);paintClock()}
   if(step.practice){const b=el('button','g-ghost role-skip',tr('Skip practice|Langkau latihan'));b.onclick=skip;hud.append(b)}
   const ask=el('h3','role-ask',tr(step.ask));ask.tabIndex=-1;
   const opts=el('div','role-opts');
   step.options.forEach((o,k)=>{const b=el('button','role-opt');b.dataset.answer=k;if(o.spot)b.dataset.spot=o.spot;b.append(el('kbd','',String(k+1)),el('span','',tr(o.text)));
    if(o.slip&&read.has(o)&&held!==o)b.append(el('small','',tr('Read|Dibaca')));
    if(held===o)b.setAttribute('aria-pressed','true');
    const show=result?.done;if(show&&o.ok)b.dataset.outcome='success';else if(shut.has(o))b.dataset.outcome='review';
    if(show||shut.has(o))b.disabled=true;if(show)delete b.dataset.answer;b.onclick=()=>choose(k);opts.append(b)});
   box.append(hud,ask,opts);
   if(held){const c=el('div','role-slip');c.append(el('small','',tr(held.text)+tr(' · made-up class data| · data kelas, direka')),el('p','',tr(held.slip)));const use=el('button','g-cta',tr('Use this slip|Guna slip ini'));use.onclick=()=>choose(step.options.indexOf(held));c.append(use);box.append(c)}
   const say=el('p','result role-say');say.setAttribute('role','status');box.append(say);
   if(result?.note)say.textContent=tr(result.note);
   else if(result){const head=result.shown?tr('Here is the answer. |Ini jawapannya. '):result.ok?(step.practice?'':result.points===2?tr('+2 points. |+2 mata. '):tr('+1 point. |+1 mata. ')):tr('Not this one. |Bukan yang ini. ');
    say.className+=result.ok?' good':result.shown?'':' bad';say.textContent=head+tr(result.shown?step.done:result.option.why)}
   else if(clue){say.className+=' clue';say.textContent=tr('Clue: |Petunjuk: ')+tr(step.hint)}
   else say.hidden=true;
   const row=el('div','g-row');
   if(result?.done){const b=el('button','g-cta role-next');b.dataset.answer=0;b.append(el('kbd','','1'),document.createTextNode(i+1<steps.length?(step.practice?tr('Start the challenge|Mula cabaran'):tr('Next|Seterusnya')):tr('See my result|Lihat keputusan saya')));b.onclick=()=>choose(0);row.append(b)}
   else if(!clue&&ArcadeLevel.level<3){const b=el('button','g-ghost role-clue',tr('Show a clue|Tunjuk petunjuk'));b.onclick=()=>{clue=true;if(result&&!result.done)result=null;render()};row.append(b)}
   if(row.childNodes.length)box.append(row);
   view();
   if(had||fresh&&screen==='play'&&i>0){const to=result?.done?box.querySelector('.role-next'):fresh?ask:box.querySelector(`[data-answer="${key}"]:not(:disabled)`)||box.querySelector('.role-slip .g-cta')||ask;to?.focus({preventScroll:true})}
  }
  function paintClock(){if(!refs.clock)return;const left=Math.ceil(45-shift);refs.clock.textContent=mmss(seconds)+' · '+(left>0?left+' s':tr('keep going|teruskan'))}
  api.focus(info.spot);render();view();
  return {key:choose,spot(id){if(screen!=='play'||over||result?.done)return false;const k=step.options.findIndex(o=>o.spot===id);if(k<0)return false;choose(k);return true},
   state:()=>({locked:screen==='play'&&performance.now()<readyAt,finished:over}),lang(){render()},destroy(){over=true;clearInterval(timer);api.model({role:null})},
   get probe(){return {screen,step,i,steps,result,total:tally?.total,held,seconds}}};
 }
 const old=Missions.mount;
 Missions.games.unshift(...list);
 Missions.mount=(id,root,api)=>{const info=list.find(g=>g.id===id);return info?mount(info,root,api):old(id,root,api)};
})();
