import {keep} from './proof-card.mjs?v=lab101';
import {pick} from './words.mjs?v=lab101';
import {panelCover} from './guide-kit.mjs?v=lab58';
import {lines,rising} from './plant-route.mjs?v=lab56';
import {balance,changes,start,ASSUME} from './recovery-model.mjs?v=lab56';

/*
 Follow the resources: where the water, the energy and the nitrogen go in the integrated
 plant. The learner makes one choice at a time and sees which arrows and which numbers move.
 One arrow leaves the site, two arrows go round again, a diamond is something recovered.
*/
const X=-1.4,P=k=>lines[k].path,
 // Through the reactor: from the feed pipe, up between the hoods and out over the weir.
 climb=[[X,.57,.48],...rising[3].slice(1),[X+1.17,3.35,0]],up=(x,y,z,h=1)=>[[x,y,z],[x,y+h,z]];
const toFuel=[...P('gasEngine').slice(0,3),...P('gasFuel')];
export const resources={
 water:{name:'Water|Air',unit:'m³ a day|m³ sehari',key:'water',color:0x8fe6ff,css:'#8fe6ff',
  text:'Where does the treated water go?|Ke manakah air terawat pergi?',choice:{release:'Release all of it|Lepaskan semuanya',reuse:'Reuse %% of it|Guna semula %%'},
  view:{at:[5.6,.55,1],dist:8.6,yaw:.16,pitch:.62},
  trail:(c,b)=>{const on=c.water==='reuse'&&b.water.parts[0].value>0,out=b.water.parts[1].value>0;return [
   {points:P('feed')},{points:climb},{points:P('overflow')},{points:P('toOutlet')},{points:P('out').slice(0,2),lift:.1},
   ...(out?[{points:P('drain')}]:[]),...(on?[{points:[[6.15,.34,.7],...P('polish')]},{points:P('permeate'),role:'product',gap:.62},{points:P('reject'),role:'loop'}]:[])]},
  glow:c=>c.water==='reuse'?[{cyl:[8.45,.76,1.75,.9,2.14]}]:[]},
 energy:{name:'Energy|Tenaga',unit:'kWh a day|kWh sehari',key:'gas',color:0xffe06a,css:'#ffe06a',
  text:'What do we make from the biogas?|Apakah yang dihasilkan daripada biogas?',choice:{power:'Electricity|Elektrik',fuel:'Vehicle fuel|Bahan api kenderaan'},
  view:{at:[-.4,1.7,-2.9],dist:10.6,yaw:2.86,pitch:.44},
  trail:(c,b)=>{const got=b.energy.parts[0].value+b.energy.parts[1].value>0,lost=b.energy.parts[3].value>0;return [
   ...(got?[{points:P('gasStore')},{points:P('gasClean')}]:[]),
   ...(!got?[]:c.gas==='fuel'?[{points:toFuel.slice(0,4)},{points:toFuel.slice(3),role:'product',gap:.62}]:[{points:P('gasEngine')},{points:P('power'),role:'product',gap:.55},{points:up(-.4,1.15,-2.2,.9),color:0xffb08a}]),
   ...(lost?[{points:up(X+.55,4.4,.3,1),color:0xffb08a}]:[])]},
  glow:c=>c.gas==='fuel'?[{box:[3.8,.05,-3.95,2.1,.75,.8]}]:[{box:[-.4,.55,-2.18,1.95,.95,1.05]}]},
 nutrient:{name:'Nutrients|Nutrien',unit:'kg of nitrogen a day|kg nitrogen sehari',key:'cake',color:0xb9e86a,css:'#b9e86a',
  text:'Where does the dried sludge go?|Ke manakah enap cemar kering?',choice:{store:'Keep it on the bed|Simpan di lapisan pengering',compost:'Make compost|Jadikan kompos'},
  view:{at:[4.7,.45,-2.3],dist:9.6,yaw:2.95,pitch:.56},
  trail:(c,b)=>[{points:P('feed')},{points:climb},{points:P('overflow')},{points:P('sludge')},{points:up(1.8,1.2,.5,.9),color:0xe8f6ff},{points:P('toOutlet')},...(b.nutrient.parts[3].value>0?[{points:P('drain')}]:[]),
   ...(c.cake==='compost'?[{points:P('cake')},{points:P('compost'),role:'product',gap:.5}]:[])],
  glow:c=>c.cake==='compost'?[{box:[7.7,.1,-3.75,2.4,.8,1.4]}]:[{box:[3.2,.42,-1.95,2,.6,1.1]}]}
};
const names={reused:'Reused on site|Diguna semula di kilang',released:'Treated and released|Dirawat dan dilepaskan',vapour:'Lost: vapour and sludge|Hilang: wap dan enap cemar',reject:'Back to aeration (same water)|Balik ke tangki (air sama)',
 power:'Electricity|Elektrik',fuel:'Vehicle fuel|Bahan api kenderaan',heat:'Heat and losses|Haba dan kehilangan',escaped:'Methane that escaped|Metana yang terlepas',
 compost:'In compost|Dalam kompos',stored:'In dried sludge|Dalam enap cemar kering',nReused:'In reused water|Dalam air guna semula',nReleased:'In released water|Dalam air yang dilepaskan',nAir:'Into the air|Ke udara'};
const kinds={product:'Recovered|Dipulihkan',loop:'Recycled inside|Dikitar semula',out:'Leaves the site|Keluar dari tapak',hold:'Kept in the plant|Disimpan di loji'};
const shape={product:'<path d="M6 1l5 7-5 7-5-7zM13 5l3 3-3 3z"/>',loop:'<path d="M1 2h3l5 6-5 6H1l4-6zM7 2h3l5 6-5 6H7l4-6z"/>',out:'<path d="M3 2h4l6 6-6 6H3l5-6z"/>',hold:'<path d="M2 3h12v10H2z" fill="none" stroke="currentColor" stroke-width="2"/>'};
const symbol=k=>`<svg class="sign" viewBox="0 0 16 16" aria-hidden="true">${shape[k]}</svg>`;
export const quiz=[
 {r:'energy',q:'Can the same biogas make electricity and vehicle fuel?|Bolehkah biogas yang sama menghasilkan elektrik dan bahan api kenderaan?',a:['Yes, count both|Ya, kira kedua-duanya','No, it is used once|Tidak, ia digunakan sekali'],right:1,why:'Gas burned in the engine is gone. We count it once.|Gas yang dibakar dalam enjin sudah habis. Kita mengiranya sekali sahaja.'},
 {r:'water',q:'Water goes back to aeration from the membrane. Is it extra water?|Air dari membran kembali ke tangki berudara. Adakah ini air tambahan?',a:['No, it is the same water|Tidak, ini air yang sama','Yes, add it to the total|Ya, tambahkan pada jumlah'],right:0,why:'It only goes round inside the plant, so we leave it out of the total.|Air ini hanya berpusing di dalam loji, jadi kita tidak memasukkannya dalam jumlah.'}
];
const fmt=n=>Math.round(n).toLocaleString('en');

export function recoveryTrail({view,trail,glow,camera,visitor,play,values,integrated,home,labels}){
 const frame=view.querySelector('.reactor-frame'),button=document.createElement('button'),ui=document.createElement('section');
 button.dataset.noi18n='';button.dataset.recovery='';button.hidden=true;button.setAttribute('aria-pressed','false');
 ui.className='guide recovery-trail';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><div class="tabs" role="group"></div><button data-close></button></header><div class="body" tabindex="-1"><p class="text"></p><div class="pick" role="group"></div><p class="say" aria-live="polite"></p><p class="total"></p><div class="bar" aria-hidden="true"></div><ul class="rows"></ul><p class="marks"></p><p class="values"></p></div><nav></nav>';
 frame.append(ui);
 const q=s=>ui.querySelector(s),fx=play.sound.fx,cover=panelCover(ui,frame);
 let r='water',choice={...start},before=null,last=null,ask=-1,first=0,missed=false,done=false,good=null,tried=false,notes=false;
 const now=()=>balance(values(),choice);
 const add=(box,text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;if(cls)b.className=cls;box.append(b);return b};
 function draw(){const R=resources[r],b=now();glow.show(R.glow(choice));trail.show(R.trail(choice,b).map(l=>({color:l.role==='product'?0xffffff:R.color,size:l.role==='product'?1.35:l.role==='loop'?1.2:1,...l})))}
 function look(){camera(resources[r].view)}
 function show(){
  button.textContent=pick('Follow the resources|Jejak sumber');ui.setAttribute('aria-label',button.textContent);
  // Fill it once while hidden, so the loading screen can rehearse painting it.
  if(ui.hidden&&ui.dataset.ready)return;ui.dataset.ready='1';
  const R=resources[r],b=now()[r],reuse=Math.round(values().reuse),nav=q('nav'),asking=ask>=0||done;
  q('header b').textContent=pick(done?'Finished|Selesai':ask>=0?`Quick check ${ask+1} of ${quiz.length}|Semakan ${ask+1} daripada ${quiz.length}`:'Follow the resources|Jejak sumber');q('[data-close]').textContent=pick('Close|Tutup');
  nav.replaceChildren();for(const s of ['.tabs','.pick','.total','.bar','.rows','.marks','.values'])q(s).hidden=asking;q('header b').hidden=!asking;
  if(done){q('.text').textContent=pick(`You answered ${first} of ${quiz.length} questions correctly the first time.|Anda menjawab ${first} daripada ${quiz.length} soalan dengan betul pada kali pertama.`);q('.say').textContent='';add(nav,pick('Start again|Mula semula'),()=>{restart();focusIn()},'go');return}
  if(ask>=0){const c=quiz[ask];q('.text').textContent=pick(c.q);q('.say').dataset.good=good;q('.say').textContent=good===null?'':pick(good?c.why:'Not that one. Look at the arrows, then try again.|Bukan yang itu. Lihat anak panah, kemudian cuba lagi.');
   if(good)add(nav,pick(ask===quiz.length-1?'Finish|Selesai':'Next question|Soalan seterusnya'),nextAsk,'go');else c.a.forEach((a,n)=>add(nav,pick(a),()=>answer(n)));return}
  const tabs=q('.tabs');tabs.replaceChildren();for(const k in resources){const t=add(tabs,pick(resources[k].name),()=>{r=k;before=last=null;look();draw();fx.ui();show();q(`[data-tab=${k}]`).focus({preventScroll:true})});t.dataset.tab=k;t.style.setProperty('--c',resources[k].css);t.setAttribute('aria-pressed',k===r)}
  q('.text').textContent=pick(R.text);
  const box=q('.pick');box.replaceChildren();for(const k in R.choice){const t=add(box,pick(R.choice[k]).replace('%%',reuse+'%'),()=>choose(k));t.dataset.pick=k;t.setAttribute('aria-pressed',choice[R.key]===k)}
  const moved=before?changes(before,now()):[];
  delete q('.say').dataset.good;
  if(before){const other=[...new Set(moved.map(m=>m.resource))].filter(x=>x!==r).map(x=>pick(resources[x].name).toLowerCase());
   q('.say').textContent=!moved.length?pick('Nothing changed. Check the sliders below the model.|Tiada perubahan. Semak gelangsar di bawah model.'):(other.length?pick(`Also changed: ${other.join(', ')}.|Turut berubah: ${other.join(', ')}.`):'')}
  else q('.say').textContent='';
  q('.total').textContent=pick(`Goes in: ${fmt(b.in)} ${R.unit.split('|')[0]}|Masuk: ${fmt(b.in)} ${R.unit.split('|')[1]}`)+(moved.length?pick(' (same)| (tetap)'):'');
  q('.bar').innerHTML=b.parts.filter(p=>p.value>0).map(p=>`<i class="${p.kind}" style="flex:${p.value} 0 0;--c:${R.css}"></i>`).join('');
  const was=(p,i,loop)=>before?(loop?before[r].loops:before[r].parts)[i].value:p.value,rows=q('.rows');rows.replaceChildren();
  const row=(p,i,loop)=>{const w=was(p,i,loop);if(!p.value&&!w)return;const li=document.createElement('li'),kind=loop?'loop':p.kind;li.className=kind+(w!==p.value?' moved':'');li.dataset.id=p.id;li.style.setProperty('--c',R.css);
   li.innerHTML=symbol(kind)+'<span></span><b></b>';li.children[1].textContent=pick(names[p.id]);li.children[2].textContent=(w!==p.value?fmt(w)+' → ':'')+fmt(p.value);rows.append(li)};
  b.parts.forEach((p,i)=>row(p,i));b.loops.forEach((p,i)=>row(p,i,true));
  q('.marks').innerHTML=Object.keys(kinds).filter(k=>rows.querySelector('.'+k)).map(k=>`<span class="${k}" style="--c:${R.css}">${symbol(k)}${pick(kinds[k])}</span>`).join('');
  const v=values(),pc=x=>Math.round(x*100)+'%';
  for(const s of ['.total','.bar','.rows','.marks'])q(s).hidden=notes;q('.values').hidden=!notes;
  q('.values').textContent=pick('We made these values up for class. |Nilai ini direka untuk kelas. ')+pick({
   water:`${fmt(v.flow)} m³ a day comes from the slider. We assume ${pc(ASSUME.waterLoss)} is lost, and ${pc(ASSUME.membrane)} of the membrane feed comes out clean.|${fmt(v.flow)} m³ sehari datang daripada gelangsar. Kita andaikan ${pc(ASSUME.waterLoss)} hilang, dan ${pc(ASSUME.membrane)} air yang masuk ke membran keluar bersih.`,
   energy:`The sliders set flow, COD and ${v.capture}% gas capture. We assume 1 m³ of methane holds ${ASSUME.content} kWh and gives ${ASSUME.power} kWh of electricity. Making fuel loses ${pc(ASSUME.upgrade)}.|Gelangsar menetapkan aliran, COD dan ${v.capture}% tangkapan gas. Kita andaikan 1 m³ metana mengandungi ${ASSUME.content} kWh dan memberi ${ASSUME.power} kWh elektrik. Penghasilan bahan api kehilangan ${pc(ASSUME.upgrade)}.`,
   nutrient:`We assume 1 m³ of POME holds ${ASSUME.nitrogen} kg of nitrogen. ${pc(ASSUME.nSludge)} goes to sludge and ${pc(ASSUME.nAir)} to the air. The rest stays in the water.|Kita andaikan 1 m³ POME mengandungi ${ASSUME.nitrogen} kg nitrogen. ${pc(ASSUME.nSludge)} masuk ke enap cemar dan ${pc(ASSUME.nAir)} ke udara. Selebihnya kekal dalam air.`}[r]);
  const undo=add(nav,pick('Undo|Undur'),()=>{if(!last)return;choice=last;last=before=null;fx.ui();draw();show();q('.pick [aria-pressed=true]').focus({preventScroll:true})});undo.disabled=!last;
  const info=add(nav,pick('Class values|Nilai rekaan'),()=>{notes=!notes;fx.ui();show();q('[data-notes]').focus({preventScroll:true})});info.dataset.notes='';info.setAttribute('aria-pressed',notes);
  add(nav,pick('Quick check|Semakan'),()=>{ask=0;first=0;missed=false;good=null;before=last=null;r=quiz[0].r;look();draw();fx.ui();show();focusIn()},tried?'go':'')
 }
 function choose(k){const key=resources[r].key;if(choice[key]===k)return;before=now();last={...choice};choice={...choice,[key]:k};tried=true;notes=false;fx.success();draw();show();q(`[data-pick=${k}]`).focus({preventScroll:true})}
 function answer(n){const c=quiz[ask];good=n===c.right;if(good){if(!missed)first++;fx.success()}else{missed=true;fx.drop()}
  // The right answer is shown on the model with the choice that makes it visible.
  if(good&&c.r==='water'&&choice.water!=='reuse')choice={...choice,water:'reuse'};draw();show();focusIn()}
 function nextAsk(){good=null;missed=false;if(ask===quiz.length-1){keep('recovery',first,quiz.length);done=true;ask=-1;glow.show([]);trail.clear();home()}else{ask++;r=quiz[ask].r;if(r==='water')choice={...choice,water:'reuse'};look();draw()}fx.ui();show();focusIn()}
 function restart(){r='water';choice={...start};before=last=null;ask=-1;done=false;good=null;tried=notes=false;first=0;look();draw();show()}
 const focusIn=()=>(q('nav .go')||q('.pick button')&&!q('.pick').hidden&&q('.pick button')||q('.body')).focus({preventScroll:true});
 function open(){
  if(!integrated())return;if(visitor.isWalking())visitor.setMode('orbit');
  view.dispatchEvent(new CustomEvent('guide-open',{detail:'recovery'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  ui.hidden=false;view.classList.add('in-guide');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});restart();q('.tabs button').focus({preventScroll:true})
 }
 function close(back=true){if(ui.hidden)return;ui.hidden=true;view.classList.remove('in-guide');labels(true);button.setAttribute('aria-pressed','false');glow.show([]);trail.clear();if(back!==false){home();button.focus({preventScroll:true})}}
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='recovery')close(false)});
 // The page sliders feed the same balance.
 for(const id of ['flow','cod','capture','reuse','scenario'])document.getElementById(id)?.addEventListener(id==='scenario'?'change':'input',()=>{if(ui.hidden||done)return;before=last=null;draw();show()});
 addEventListener('pome-lang',show);show();
 return {button,close,sync(on){button.hidden=!on;if(!on)close(false)},get active(){return !ui.hidden},get cover(){return cover.now},get state(){return {r,choice:{...choice},ask,done,first}},
  tap(unit){const k=['water','energy','nutrient','energy',null,'water'][unit];if(k&&ask<0&&!done&&k!==r)q(`[data-tab=${k}]`).click()},
  glowList:Object.values(resources).flatMap(R=>Object.keys(R.choice).flatMap(k=>R.glow({...start,[R.key]:k})))}
}
