import {keep} from './proof-card.mjs?v=lab104';
import {pick} from './words.mjs?v=lab101';
import {panelCover} from './guide-kit.mjs?v=lab58';
import {lines,rising,gasRise,airRise,settle,spiral} from './plant-route.mjs?v=lab56';

/*
 Step by step through the UASB reactor, the aerobic basin and the treated-water outlet.
 Each step lights one part, runs arrows along the pipe that is really there and says what
 kind of thing is moving. The learner can pause, go back, filter what is drawn and finish
 with three questions answered on the model.
*/
const X=-1.4,water=0x8fe6ff,brown=0xffc58a,gas=0xffe06a,air=0xe8f6ff,sludge=0xd9a36e;
export const kinds={
 water:{name:'Water|Air',unit:'m³/day|m³/hari',show:['h2o']},
 dissolved:{name:'Dissolved molecules|Molekul terlarut',unit:'mg/L|mg/L',show:['cod','acetate','nh4','no3','o2']},
 gas:{name:'Gas in bubbles|Gas dalam gelembung',unit:'m³/day|m³/hari',show:['bubble','ch4','co2','h2s','steam']},
 solids:{name:'Clumps of solids|Gumpalan pepejal',unit:'mg/L|mg/L',show:['granule','floc','fibre']}
};
export const steps=[
 {kind:'dissolved',title:'1. Wastewater goes in at the bottom|1. Air sisa masuk dari bawah',text:'POME flows from the inlet tank into the lowest part of the reactor. Most of its waste is dissolved, so you cannot sieve it out.|POME mengalir dari tangki masuk ke bahagian paling bawah reaktor. Kebanyakan sisanya terlarut, jadi ia tidak dapat ditapis.',
  at:[-2.5,.95,.5],dist:6.2,yaw:-.12,pitch:.32,glow:[{cyl:[X,.52,0,1.3,.5]}],trail:[{points:lines.feed.path,color:brown}]},
 {kind:'solids',title:'2. The sludge bed|2. Lapisan enap cemar',text:'Microbes live in these dark grains. As the water passes through, they break down the waste.|Mikrob hidup dalam butiran gelap ini. Apabila air melaluinya, mikrob menguraikan sisa itu.',
  at:[X,1.15,0],dist:5.4,yaw:.05,pitch:.3,glow:[{cyl:[X,.72,0,1.28,.92]}],trail:[]},
 {kind:'water',title:'3. The water rises|3. Air bergerak ke atas',text:'More water keeps coming in below, so the water above is pushed up. The U in UASB stands for upflow.|Air terus masuk dari bawah, jadi air di atas ditolak naik. U dalam UASB bermaksud aliran ke atas (upflow).',
  at:[X,1.95,0],dist:6.6,yaw:.05,pitch:.2,glow:[{cyl:[X,2.05,0,1.28,1.95]}],trail:rising.map(points=>({points,color:water,size:1.15,gap:.5}))},
 {kind:'gas',title:'4. The hoods collect the gas|4. Corong mengumpul gas',text:'Gas bubbles rise into the hoods. The grains let go of their bubbles and sink back to the bed.|Gelembung gas naik ke dalam corong. Butiran melepaskan gelembung dan tenggelam semula ke lapisan bawah.',
  at:[X,2.6,0],dist:5.2,yaw:.05,pitch:.16,glow:[-.55,0,.55].map(h=>({cyl:[X+h,2.82,.05,.35,.5,.12],sx:1.7})),trail:[...gasRise.map(points=>({points,color:gas,gap:.5})),...settle.map(points=>({points,color:sludge,gap:.5}))]},
 {kind:'gas',title:'5. The gas goes to the engine|5. Gas pergi ke enjin',text:'A closed pipe carries the biogas away from the reactor. It never mixes with the water again.|Paip tertutup membawa biogas keluar dari reaktor. Gas ini tidak bercampur semula dengan air.',
  at:[-.9,2.4,-.9],dist:7.4,yaw:.55,pitch:.3,glow:[{box:[-.4,.55,-2.18,1.95,.95,1.05]}],trail:[{points:lines.gas.path,color:gas}],
  integrated:{text:'A closed pipe takes the biogas to the holder first. It is cleaned before it reaches the engine.|Paip tertutup membawa biogas ke takungan dahulu. Gas dibersihkan sebelum sampai ke enjin.',at:[-2.2,2,-2.6],dist:9.5,yaw:2.75,pitch:.4,glow:[{cyl:[-4.3,.0,-3.88,.66,.62]},{cyl:[-2.45,.6,-3.9,.28,1.85]}],trail:['gasStore','gasClean','gasEngine'].map(k=>({points:lines[k].path,color:gas}))}},
 {kind:'water',title:'6. The water spills into the next tank|6. Air melimpah ke tangki seterusnya',text:'At the top, water runs over the edge and down this pipe. It is cleaner, but some waste is left.|Di bahagian atas, air melimpah dan turun melalui paip ini. Air lebih bersih, tetapi masih ada sisa.',
  at:[-.2,2.35,.1],dist:7.6,yaw:.22,pitch:.27,glow:[{cyl:[X,3.33,0,1.27,.16]}],trail:[{points:lines.overflow.path,color:water}]},
 {kind:'dissolved',title:'7. Air helps other microbes|7. Udara membantu mikrob lain',text:'Pipes on the floor blow in air. Some of its oxygen dissolves, and these microbes use it to break down the waste that is left.|Paip di dasar meniup udara. Sebahagian oksigennya larut, dan mikrob di sini menggunakannya untuk menguraikan baki sisa.',
  at:[1.8,.85,.5],dist:5.2,yaw:.25,pitch:.42,glow:[{box:[1.8,.68,.5,2.6,.82,2.24]}],trail:[...airRise.map(points=>({points,color:air,gap:.3,size:.85,speed:.32})),{points:lines.air.path,color:air}]},
 {kind:'water',title:'8. On to the outlet|8. Ke ruang keluar',text:'Treated water leaves the aerated tank and turns slowly here, so the last solids can sink.|Air terawat keluar dari tangki berudara dan berpusing perlahan di sini supaya pepejal terakhir tenggelam.',
  at:[4.3,.8,.6],dist:4.8,yaw:.2,pitch:.46,glow:[{cyl:[4.75,.62,.7,.76,.98]}],trail:[{points:lines.toOutlet.path,color:water},{points:spiral,color:water,gap:.36,size:.75,speed:.3,lift:.05}]},
 {kind:'dissolved',title:'9. Treated, then tested|9. Dirawat, kemudian diuji',text:'The water goes to the last tank. We still test a sample, because dissolved waste cannot be seen.|Air pergi ke tangki terakhir. Sampel masih perlu diuji kerana sisa terlarut tidak kelihatan.',
  at:[7,.7,1.2],dist:6.4,yaw:.3,pitch:.4,glow:[{cyl:[8.45,.76,1.75,.9,2.14]}],trail:[{points:lines.out.path,color:water}]}
];
export const quiz=[
 {q:'Which way does the water move inside the UASB reactor?|Ke arah manakah air bergerak di dalam reaktor UASB?',a:['Up|Ke atas','Down|Ke bawah'],right:0,step:2,why:'New water enters at the bottom and pushes the rest up.|Air baharu masuk dari bawah dan menolak air lain ke atas.'},
 {q:'What do the hoods collect?|Apakah yang dikumpulkan oleh corong?',a:['Sludge grains|Butiran enap cemar','Clean water|Air bersih','Gas|Gas'],right:2,step:3,why:'Bubbles rise into the hoods. The grains sink back.|Gelembung naik ke dalam corong. Butiran tenggelam semula.'},
 {q:'Why do we blow air into the next tank?|Mengapakah udara ditiup ke dalam tangki seterusnya?',a:['To cool the water|Untuk menyejukkan air','To give microbes oxygen|Untuk memberi mikrob oksigen'],right:1,step:6,why:'These microbes use dissolved oxygen to break down the waste.|Mikrob di sini menggunakan oksigen terlarut untuk menguraikan sisa.'}
];
const icon={water:'<path d="M8 2c3 4 4.6 6 4.6 8A4.6 4.6 0 0 1 3.4 10C3.4 8 5 6 8 2z"/>',dissolved:'<circle cx="5" cy="9" r="3"/><circle cx="11" cy="6" r="2.2"/><path d="M6 8l4-2" stroke="currentColor"/>',gas:'<circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="1.8"/>',solids:'<path d="M3 9l2-4 4-2 4 3 .6 4-3 3.4-5 .2z"/>'};

export function stageTour({view,trail,glow,camera,setPaused,isPaused,visitor,play,chem,integrated,home,labels}){
 const frame=view.querySelector('.reactor-frame'),button=document.createElement('button'),ui=document.createElement('section');
 button.dataset.noi18n='';button.dataset.tour='';button.setAttribute('aria-pressed','false');
 ui.className='guide stage-tour';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><span class="dots" aria-hidden="true"></span><button data-close></button></header><div class="body" tabindex="-1"><p class="text"></p><p class="say" aria-live="polite"></p><div class="key"></div></div><nav></nav>';
 frame.append(ui);
 const q=s=>ui.querySelector(s),nav=q('nav'),say=q('.say'),fx=play.sound.fx;
 let i=0,ask=-1,first=0,missed=false,before=false,filter=null,done=false,wasOpen=false;
 const cover=panelCover(ui,frame);
 const view3=n=>{const s=steps[n];return integrated()&&s.integrated?{...s,...s.integrated}:s};
 const add=(text,fn,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=pick(text);b.onclick=fn;if(cls)b.className=cls;nav.append(b);return b};
 function only(kind){filter=kind;for(const [k,p] of Object.entries(chem.pools))p.mesh.visible=!kind||kinds[kind].show.includes(k)}
 function aim(s){glow.show(s.glow);trail.show(s.trail);camera(s)}
 function show(focus){
  button.textContent=pick('Step by step|Langkah demi langkah');ui.setAttribute('aria-label',button.textContent);
  // Fill it once while hidden, so the loading screen can rehearse painting it.
  if(ui.hidden&&ui.dataset.ready)return;ui.dataset.ready='1';
  const s=view3(i);nav.replaceChildren();q('[data-close]').textContent=pick('Close|Tutup');
  q('.dots').innerHTML=steps.map((_,n)=>`<i class="${done||ask>=0||n<i?'on':n===i?'now':''}"></i>`).join('');
  q('.key').hidden=ask>=0||done;
  if(done){q('header b').textContent=pick('Tour finished|Lawatan selesai');q('.text').textContent=pick(`You answered ${first} of ${quiz.length} questions correctly the first time.|Anda menjawab ${first} daripada ${quiz.length} soalan dengan betul pada kali pertama.`);say.textContent='';add('Start again|Mula semula',restart,'go')}
  else if(ask>=0){
   const c=quiz[ask];q('header b').textContent=pick(`Quick check ${ask+1} of ${quiz.length}|Semakan ${ask+1} daripada ${quiz.length}`);q('.text').textContent=pick(c.q);
   if(say.dataset.good==='true')add(ask===quiz.length-1?'Finish|Selesai':'Next question|Soalan seterusnya',nextAsk,'go');
   else c.a.forEach((a,n)=>add(a,()=>answer(n)))
  }else{
   q('header b').textContent=pick(s.title);q('.text').textContent=pick(s.text);say.textContent='';delete say.dataset.good;
   const back=add('Back|Kembali',()=>go(i-1));back.disabled=i===0;
   const hold=add(isPaused()?'Resume|Sambung':'Pause|Jeda',()=>{setPaused(!isPaused());fx.ui();hold.textContent=pick(isPaused()?'Resume|Sambung':'Pause|Jeda');hold.setAttribute('aria-pressed',isPaused())});hold.dataset.hold='';hold.setAttribute('aria-pressed',isPaused());
   add(i===steps.length-1?'Quick check|Semakan':'Next|Seterusnya',()=>i===steps.length-1?startAsk():go(i+1),'go');
   const key=q('.key');key.replaceChildren();
   for(const k in kinds){const b=document.createElement('button');b.type='button';b.innerHTML=`<svg class="sign" viewBox="0 0 16 16" aria-hidden="true">${icon[k]}</svg><span></span><small></small>`;b.dataset.kind=k;b.querySelector('span').textContent=pick(kinds[k].name);b.querySelector('small').textContent=pick(kinds[k].unit);
    b.classList.toggle('here',k===s.kind);b.setAttribute('aria-pressed',filter===k);b.onclick=()=>{only(filter===k?null:k);fx.ui();for(const o of key.querySelectorAll('button'))o.setAttribute('aria-pressed',o.dataset.kind===filter)};key.append(b)}
   const note=document.createElement('p');note.textContent=pick('Tap one to see only that kind. Not drawn to scale.|Tekan satu untuk melihat jenis itu sahaja. Bukan mengikut skala.');key.append(note)
  }
  if(focus)(nav.querySelector('.go')||q('.body')).focus({preventScroll:true})
 }
 function go(n){i=Math.max(0,Math.min(steps.length-1,n));ask=-1;done=false;only(filter);aim(view3(i));fx.ui();show(true)}
 function startAsk(){ask=0;first=0;missed=false;only(null);say.textContent='';delete say.dataset.good;aim({...view3(quiz[0].step),glow:[],trail:[]});fx.ui();show(true)}
 function answer(n){
  const c=quiz[ask],ok=n===c.right,s=view3(c.step);say.dataset.good=ok;say.textContent=pick(ok?c.why:'Not that one. Watch the arrows, then try again.|Bukan yang itu. Perhatikan anak panah, kemudian cuba lagi.');
  aim(s);if(ok){if(!missed)first++;fx.success();show(true)}else{missed=true;fx.drop()}
 }
 function nextAsk(){missed=false;say.textContent='';delete say.dataset.good;if(ask===quiz.length-1){keep('tour',first,quiz.length);done=true;ask=-1;glow.show([]);trail.clear();home()}else{ask++;aim({...view3(quiz[ask].step),glow:[],trail:[]})}fx.ui();show(true)}
 function restart(){first=0;filter=null;go(0)}
 function open(){
  if(visitor.isWalking())visitor.setMode('orbit');
  view.dispatchEvent(new CustomEvent('guide-open',{detail:'tour'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  before=isPaused();setPaused(false);wasOpen=chem.root.visible;chem.show(true);
  ui.hidden=false;view.classList.add('in-guide');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});restart()
 }
 function close(back=true){
  if(ui.hidden)return;ui.hidden=true;view.classList.remove('in-guide');labels(true);button.setAttribute('aria-pressed','false');
  only(null);chem.show(wasOpen);glow.show([]);trail.clear();setPaused(before);if(back!==false){home();button.focus({preventScroll:true})}
 }
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}
  else if(ask<0&&!done&&e.code==='ArrowRight'&&i<steps.length-1){e.preventDefault();go(i+1)}else if(ask<0&&!done&&e.code==='ArrowLeft'&&i>0){e.preventDefault();go(i-1)}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='tour')close(false)});
 addEventListener('pome-lang',()=>show());show();
 return {button,close,refresh(){if(!ui.hidden)close(false)},get active(){return !ui.hidden},get cover(){return cover.now},get step(){return ask<0?i:-1},get ask(){return ask},get done(){return done},get first(){return first},
  // Tapping a unit jumps to the step that explains it.
  tap(unit){const n=[0,2,6,4,6,7][unit];if(ask<0&&!done&&n!==undefined)go(n)},glowList:steps.flatMap(s=>[...s.glow,...(s.integrated?.glow||[])])}
}
