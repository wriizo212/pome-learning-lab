/*
 The tutorial page: one video in eight steps, and four places where a learner tries the step
 before the real lesson. The video is asked for only when it is played. The practice is in
 tutorial-try.mjs and the 3D model in tutorial-model.mjs; each is loaded when it is needed.
*/
import {pick} from './words.mjs?v=lab101';
import {clock,small} from './film-state.mjs?v=lab125';
import {el,put,button,link,still} from './class-view.mjs?v=lab123';
import {STEPS,LENGTH,stepAt,passed} from './tutorial-state.mjs?v=lab128';
const main=document.getElementById('tutorial'),nav=document.querySelector('header nav'),foot=document.querySelector('footer').appendChild(el('span'));
const file=n=>new URL('./tutorial/'+n,import.meta.url).href,glyph=d=>`<svg class="tu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const G={play:'M7 4.5v15l12-7.5z',pause:'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',loud:'M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15 8.2a5 5 0 0 1 0 7.6M17.5 5.5a9 9 0 0 1 0 13',mute:'M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15.5 9.5l5 5M20.5 9.5l-5 5',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',tick:'M5 12.5l4.5 4.5L19 7.5'};
const done=new Set(),asked=new Set(),memory={},set={cc:true,stop:true};let ui={},video,last=0,quality='',raf=0,trying=null,stall=0,ended=false,fade=0;

/* ---------- the page ---------- */
function build(){
 nav.replaceChildren(link('tu-class','My class|Kelas saya','kelas.html'));foot.replaceChildren(link('','For teachers|Untuk guru','guru.html'),link('','The three doors|Tiga pintu masuk','index.html?pintu'));
 video=el('video');video.playsInline=true;video.preload='none';video.poster=file('poster.webp');video.tabIndex=-1;video.width=1920;video.height=1080;video.onclick=toggle;
 ui.tracks=['en','ms'].map(l=>{const t=el('track');t.kind='captions';t.srclang=l;t.label=l==='en'?'English':'Bahasa Melayu';t.src=file(l+'.vtt');video.append(t);t.addEventListener('load',caption);t.track.addEventListener('cuechange',caption);return t});
 ui.big=button('tu-big',null,toggle);ui.wait=el('div','tu-wait');ui.wait.hidden=true;ui.over=el('div','tu-over');ui.over.hidden=true;
 ui.screen=put(el('div','tu-screen'),video,ui.big,ui.wait,ui.over);ui.cap=el('p','tu-cap');
 ui.play=button('tu-key',null,toggle);ui.time=el('span','tu-time');ui.seek=el('input');Object.assign(ui.seek,{type:'range',min:0,max:LENGTH,step:.1,value:0});ui.seek.oninput=()=>jump(+ui.seek.value);
 ui.line=put(el('div','tu-line'),ui.seek,STEPS.slice(1).map(s=>{const i=el('i');i.style.left=s.at/LENGTH*100+'%';return i}));
 ui.cc=button('tu-word',null,()=>{set.cc=!set.cc;caption();words()});ui.stops=button('tu-word',null,()=>{set.stop=!set.stop;words()});ui.sound=button('tu-key',null,()=>{video.muted=!video.muted});ui.full=button('tu-key',null,async()=>{try{document.fullscreenElement?await document.exitFullscreen():await ui.box.requestFullscreen()}catch{}});
 ui.box=put(el('section','tu-player'),ui.screen,ui.cap,put(el('div','tu-bar'),ui.play,ui.time,ui.line,ui.cc,ui.stops,ui.sound,ui.full));
 ui.h=el('h1');ui.h.tabIndex=-1;ui.lead=el('p','cl-lead');ui.steps=el('ol','tu-steps');ui.rows=STEPS.map((s,i)=>{
  const go=button('tu-step',null,()=>{jump(s.at+.05);run();ui.box.scrollIntoView({block:'nearest',behavior:still()?'auto':'smooth'})}),n=el('i','',String(i+1)),name=el('b'),say=el('span'),row=put(el('li'),put(go,n,put(el('span','tu-what'),name,say)));let own=null;
  if(s.do){own=button('tu-try',null,()=>attempt(s));put(row,own)}ui.steps.append(row);return {row,go,name,say,own,s}});
 ui.start=put(el('div','tu-start'),ui.ready=el('p'),ui.real=link('tu-go','','kelas.html'));
 ui.watch=put(el('div','tu-watch'),ui.box,put(el('section','tu-side'),ui.steps,ui.start));ui.try=el('section','tu-room');ui.try.hidden=true;
 main.replaceChildren();put(main,put(el('div','tu-head'),ui.h,ui.lead),ui.watch,ui.try);
 const on=(e,f)=>video.addEventListener(e,f);on('play',()=>{ended=false;ui.over.hidden=true;words();loop()});on('pause',words);on('volumechange',words);on('timeupdate',tick);on('seeked',tick);on('ended',finish);
 on('waiting',()=>{ui.wait.hidden=false;clearTimeout(stall);stall=setTimeout(()=>{if(!ui.wait.hidden&&quality==='1080')source('720')},video.currentTime>.3?3500:8000)});for(const e of ['playing','canplay','seeked'])on(e,()=>{ui.wait.hidden=true;clearTimeout(stall)});
 on('error',()=>{if(video.src)trouble()});document.addEventListener('fullscreenchange',words);
 document.addEventListener('keydown',e=>{if(trying||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,button,a'))return;if(e.key===' '||e.key==='k'){e.preventDefault();toggle()}else if(e.key==='ArrowRight')jump(video.currentTime+5);else if(e.key==='ArrowLeft')jump(video.currentTime-5)});
 for(const t of ui.tracks)t.track.mode='hidden';words()
}
function words(){
 ui.h.textContent=pick('Your first lesson, step by step|Pelajaran pertama anda, langkah demi langkah');ui.lead.textContent=pick('Watch the eight steps. The video stops four times so that you can try the step. Practice is not marked or saved.|Tonton lapan langkah. Video berhenti empat kali supaya anda boleh mencuba langkah itu. Latihan tidak dinilai dan tidak disimpan.');
 const name=(b,t)=>{b.setAttribute('aria-label',pick(t));b.title=pick(t)},off=video.paused;ui.play.innerHTML=glyph(off?G.play:G.pause);name(ui.play,off?'Play|Main':'Pause|Jeda');ui.big.innerHTML=glyph(G.play);name(ui.big,'Play the tutorial|Mainkan tutorial');ui.big.hidden=!off||ended||!ui.over.hidden;
 ui.sound.innerHTML=glyph(video.muted?G.mute:G.loud);name(ui.sound,video.muted?'Sound on|Hidupkan bunyi':'Sound off|Matikan bunyi');ui.full.innerHTML=glyph(G.full);name(ui.full,document.fullscreenElement?'Leave full screen|Keluar skrin penuh':'Full screen|Skrin penuh');
 ui.cc.textContent=pick('Captions|Sari kata');ui.cc.setAttribute('aria-pressed',String(set.cc));ui.stops.textContent=pick('Practice stops|Henti untuk latihan');ui.stops.setAttribute('aria-pressed',String(set.stop));ui.seek.setAttribute('aria-label',pick('Place in the video|Kedudukan dalam video'));ui.box.setAttribute('aria-label',pick('Tutorial video|Video tutorial'));
 for(const r of ui.rows){r.name.textContent=pick(r.s.name);r.say.textContent=pick(r.s.say);if(r.own){const ok=done.has(r.s.id);r.own.innerHTML=ok?glyph(G.tick):'';r.own.append(pick(ok?'Done. Try again|Siap. Cuba lagi':r.s.do));r.own.classList.toggle('ok',ok)}}
 ui.ready.textContent=pick(done.size===4?'You have tried every step. Now the real lesson.|Anda sudah mencuba semua langkah. Sekarang pelajaran sebenar.':'Ready? You can start now and come back at any time.|Sudah sedia? Anda boleh mula sekarang dan kembali bila-bila masa.');ui.real.textContent=pick('Start my class|Mula kelas saya');show();caption();if(!ui.over.hidden)ui.over.again?.()
}
function show(){
 const t=video.currentTime,i=stepAt(t);ui.time.textContent=`${clock(t)} / ${clock(LENGTH)}`;if(document.activeElement!==ui.seek||!video.paused)ui.seek.value=t;ui.seek.style.setProperty('--at',t/LENGTH*100+'%');ui.seek.setAttribute('aria-valuetext',`${clock(t)}, ${i+1}. ${pick(STEPS[i].name)}`);
 const on=t>.2;ui.rows.forEach((r,k)=>{const now=on&&k===i;if((r.go.getAttribute('aria-current')==='step')!==now)now?r.go.setAttribute('aria-current','step'):r.go.removeAttribute('aria-current');r.row.classList.toggle('past',on&&k<i)})
}
const caption=()=>{if(!ui.cap)return;const i=window.pomeLang?.()==='en'?0:1,c=ui.tracks[i].track.activeCues?.[0];ui.cap.textContent=set.cc&&c?c.text:'';ui.cap.lang=i?'ms':'en'};

/* ---------- the video ---------- */
function source(kind){if(quality===kind)return;const t=video.currentTime,was=!!quality&&!video.paused;quality=kind;video.src=file(`start-${kind}.mp4?v=lab128`);if(t)video.currentTime=t;if(was)run()}
function run(){ui.over.hidden=true;const c=navigator.connection||{};if(!quality)source(small({width:Math.max(innerWidth,innerHeight),ratio:devicePixelRatio,save:c.saveData,line:c.effectiveType})?'720':'1080');return video.play()?.catch(e=>{if(e.name==='NotAllowedError'){video.muted=true;return video.play().catch(()=>{})}if(e.name!=='AbortError')trouble()})}
function toggle(){video.paused?run():video.pause()}
function jump(t){t=Math.max(0,Math.min(LENGTH-.1,t));ended=false;ui.over.hidden=true;if(!quality){const c=navigator.connection||{};source(small({width:Math.max(innerWidth,innerHeight),ratio:devicePixelRatio,save:c.saveData,line:c.effectiveType})?'720':'1080')}video.currentTime=last=t;show();words()}
function tick(){const t=video.currentTime;show();if(!video.paused&&set.stop){const s=passed(last,t,asked);if(s){asked.add(s.id);offer(s);hush()}}last=t}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(video.paused)return;tick();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
// The sound goes down before a stop, so the music is not cut.
function hush(){const v=video.volume,t=performance.now();cancelAnimationFrame(fade);const f=()=>{const k=Math.min(1,(performance.now()-t)/260);video.volume=v*(1-k);if(k<1&&!video.paused)fade=requestAnimationFrame(f);else{video.pause();video.volume=v}};f()}
const over=(title,text,...keys)=>{const draw=()=>ui.over.replaceChildren(el('h2','',title),el('p','',text),put(el('div','cl-row'),keys.map(k=>k())));draw();ui.over.again=draw;ui.over.hidden=false;ui.big.hidden=true;const h=ui.over.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true})};
function offer(s){over(s.name.split('|').map((t,i)=>(i?'Giliran anda: ':'Your turn: ')+t.toLowerCase().replace('3d','3D')).join('|'),s.do,()=>button('cl-go','Try it now|Cuba sekarang',()=>attempt(s)),()=>button('','Go on with the video|Sambung video',()=>run()))}
function finish(){ended=true;over('Now it is your turn|Sekarang giliran anda','You know all eight steps. Your teacher will tell you when to start.|Anda sudah tahu lapan langkah. Guru anda akan memberitahu bila untuk mula.',()=>link('tu-go','Start my class|Mula kelas saya','kelas.html'),()=>button('','Watch again|Tonton semula',()=>{jump(0);run()}));words()}
function trouble(){ui.wait.hidden=true;over('The video did not load|Video tidak dapat dimuatkan','It needs the internet. The practice works without it.|Video memerlukan internet. Latihan boleh dibuat tanpanya.',()=>button('cl-go','Try again|Cuba lagi',()=>{quality='';source('720');run()}))}

/* ---------- the practice ---------- */
async function attempt(s){
 if(trying)return;trying=s;video.pause();if(document.fullscreenElement)try{await document.exitFullscreen()}catch{}
 const place=scrollY;ui.watch.hidden=true;ui.try.hidden=false;main.classList.add('is-trying');const back=(ok,on)=>{if(ok)done.add(s.id);asked.add(s.id);room?.close?.();trying=null;ui.try.replaceChildren();ui.try.hidden=true;ui.watch.hidden=false;main.classList.remove('is-trying');words();if(on){if(video.currentTime<s.till||video.currentTime>s.till+3)jump(s.till+.02);scrollTo(0,0);run();ui.play.focus({preventScroll:true})}else{scrollTo(0,place);ui.rows.find(r=>r.s===s).own.focus({preventScroll:true})}};let room=null;
 const wait=el('p','cl-hint','Getting the practice ready…|Menyediakan latihan…');ui.try.replaceChildren(wait);scrollTo(0,0);
 try{const m=await import('./tutorial-try.mjs?v=lab128');ui.try.replaceChildren();room=await m.open(ui.try,s,{memory,back,done})}catch(e){console.warn(e);ui.try.replaceChildren(el('p','cl-lead','The practice did not load. Check the connection and try again.|Latihan tidak dapat dimuatkan. Semak sambungan dan cuba lagi.'),button('cl-go','Back to the video|Kembali ke video',()=>back(false,false)))}
}
build();addEventListener('pome-lang',words);
// tutorial.html?langkah=card opens one practice, so a teacher can point at it.
{const id=new URLSearchParams(location.search).get('langkah'),s=STEPS.find(x=>x.id===id);if(s?.do)attempt(s);else if(s)jump(s.at+.05)}
