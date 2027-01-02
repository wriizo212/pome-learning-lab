import {pick} from './words.mjs?v=lab101';
import {PASSED,SEEN,LENGTH,shows,chapters,placeAt,chapterAt,asks,due,clock,small} from './film-state.mjs?v=lab125';
import {next as doors,warm} from './doors.mjs?v=lab131';
/*
 "One drop", the two-minute film that opens the site. The picture, the words and the buttons
 share one screen: captions and controls stand below the picture and never cover it. The film
 pauses for three short questions, and the button beside the time opens the real 3D place that
 is on screen. While the film is open the page below it is hidden, so no 3D view is built or drawn.
*/
const root=document.documentElement,q=s=>document.querySelector(s),box=q('#film');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,act)=>{const b=el('button',cls);b.type='button';b.onclick=act;return b};
const get=(s,k)=>{try{return s.getItem(k)}catch{return null}},put=(s,k,v)=>{try{s.setItem(k,v)}catch{}};
const glyph=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const G={play:'M7 4.5v15l12-7.5z',pause:'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',loud:'M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15 8.2a5 5 0 0 1 0 7.6M17.5 5.5a9 9 0 0 1 0 13',mute:'M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5zM15.5 9.5l5 5M20.5 9.5l-5 5',full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',less:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5'};
let on=false,built=false,away=null,video,loop,ui={},done=new Set(),last=0,held=null,raf=0,shut=[],resume=0,ended=false,fade=0,quality='',stalls=0;
const settings={cc:true,ask:true};
const step=()=>{try{const p=sessionStorage.getItem('pome-learner-slot')||localStorage.getItem('pome-learner-slot');const s=JSON.parse(localStorage.getItem('pome-easy'+(p&&p!=='1'?'@'+p:'')));return s&&!s.done?s.step:null}catch{return null}};
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

function build(){
 built=true;box.dataset.noi18n='';box.setAttribute('role','region');
 const top=el('div','film-top'),brand=el('div','film-brand');brand.innerHTML='◈ POME<span>lab</span>';
 ui.lang=press('film-plain',()=>q('.lang-switch')?.click());ui.skip=press('film-plain film-skip',()=>close());top.append(brand,ui.lang,ui.skip);
 ui.cover=el('div','film-cover');ui.h=el('h1');ui.p=el('p');ui.go=press('primary film-go',()=>start(resume));ui.lab=press('film-second',()=>close());const r=el('div','film-row');r.append(ui.go,ui.lab);ui.cover.append(ui.h,ui.p,r);
 ui.screen=el('div','film-screen');video=el('video');video.playsInline=true;video.preload='none';video.tabIndex=-1;video.onclick=toggle;
 ui.tracks=['en','ms'].map(l=>{const t=el('track');t.kind='captions';t.srclang=l;t.label=l==='en'?'English':'Bahasa Melayu';t.src=new URL(`./film/${l}.vtt`,import.meta.url).href;video.append(t);t.addEventListener('load',caption);return t});
 ui.big=press('film-big',toggle);ui.ask=el('div','film-ask');ui.ask.hidden=true;ui.end=el('div','film-end');ui.end.hidden=true;ui.wait=el('div','film-wait-ring');ui.wait.hidden=true;ui.screen.append(video,ui.big,ui.wait,ui.ask,ui.end);
 ui.cap=el('p','film-cap');
 ui.bar=el('div','film-bar');ui.play=press('film-key',toggle);ui.time=el('span','film-time');
 ui.line=el('div','film-line');ui.seek=el('input');ui.seek.type='range';ui.seek.min=0;ui.seek.max=LENGTH;ui.seek.step=.1;ui.seek.value=0;ui.seek.oninput=()=>jump(+ui.seek.value);
 ui.marks=chapters.slice(1).map(c=>{const i=el('i');i.style.left=c.at/LENGTH*100+'%';return i});ui.line.append(ui.seek,...ui.marks);
 ui.place=press('film-place',visit);ui.cc=press('film-word',()=>{settings.cc=!settings.cc;caption();words()});ui.qs=press('film-word',()=>{settings.ask=!settings.ask;words()});
 ui.sound=press('film-key',()=>{video.muted=!video.muted;words()});ui.full=press('film-key',full);
 ui.bar.append(ui.play,ui.time,ui.line,ui.place,ui.cc,ui.qs,ui.sound,ui.full);
 ui.list=el('ol','film-list');ui.parts=chapters.map((c,i)=>{const li=el('li'),b=press('',()=>{jump(c.at+(i?.4:0));if(video.paused&&!held)run()});li.append(b);ui.list.append(li);return b});
 ui.stage=el('div','film-stage');ui.stage.append(ui.screen,ui.cap,ui.bar,ui.list);
 box.append(top,ui.cover,ui.stage);
 video.addEventListener('timeupdate',tick);video.addEventListener('play',()=>{ended=false;ui.end.hidden=true;words();loopTick();wake()});video.addEventListener('pause',()=>{words();wake()});video.addEventListener('volumechange',words);
 video.addEventListener('waiting',()=>{ui.wait.hidden=false;clearTimeout(ui.slow);ui.slow=setTimeout(()=>{if(!ui.wait.hidden&&quality==='1080'&&++stalls>=1)source('720')},video.currentTime>.3?3500:8000)});for(const e of['playing','canplay','seeked'])video.addEventListener(e,()=>{ui.wait.hidden=true;clearTimeout(ui.slow)});
 video.addEventListener('seeked',tick);video.addEventListener('ended',finish);video.addEventListener('error',()=>{if(video.src)trouble()});
 for(const t of ui.tracks)t.track.mode='hidden',t.track.addEventListener('cuechange',caption);
 document.addEventListener('fullscreenchange',()=>{if(on)words()});document.addEventListener('keydown',keys);
 addEventListener('pome-lang',()=>{words();caption();if(held!==null)question(held)});
 for(const e of['pointermove','pointerdown','focusin','wheel'])box.addEventListener(e,wake,{passive:true});document.addEventListener('keydown',()=>on&&wake());addEventListener('resize',()=>on&&wake());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&on&&!video.paused)video.pause()})
}
function words(){
 if(!built)return;const seen=get(localStorage,SEEN),label=(b,t)=>{b.setAttribute('aria-label',pick(t));b.title=pick(t)};
 box.setAttribute('aria-label',pick('Film: One drop|Filem: Setitis air'));ui.lang.textContent=pick('Bahasa Melayu|English');
 // Opened from the menu the film leads back to the page; on the way in it leads to the three doors.
 const skip=away?'Back to the page|Kembali ke halaman':'Skip the film|Langkau filem',end=away?skip:'Next|Seterusnya';ui.skip.textContent=ui.lab.textContent=pick(skip);
 ui.h.textContent=pick('One drop|Setitis air');ui.p.textContent=pick('Where does POME come from, how can it harm a river, and how can we treat it? A two-minute film with three short questions.|Dari mana datangnya POME, bagaimana ia boleh merosakkan sungai, dan bagaimana kita merawatnya? Filem dua minit dengan tiga soalan ringkas.');
 ui.go.innerHTML=glyph(G.play);ui.go.append(pick(resume>1?'Continue the film|Sambung filem':seen?'Watch again|Tonton semula':'Watch the film|Tonton filem'));
 ui.go.classList.toggle('primary',!seen||resume>1);ui.lab.classList.toggle('primary',!!seen&&!(resume>1));
 const p=video.paused;ui.play.innerHTML=glyph(p?G.play:G.pause);label(ui.play,p?'Play|Main':'Pause|Jeda');ui.big.innerHTML=glyph(G.play);label(ui.big,'Play|Main');ui.big.hidden=!p||held!==null||ended;
 ui.sound.innerHTML=glyph(video.muted?G.mute:G.loud);label(ui.sound,video.muted?'Turn the sound on|Hidupkan bunyi':'Turn the sound off|Matikan bunyi');
 const f=!!document.fullscreenElement;ui.full.innerHTML=glyph(f?G.less:G.full);label(ui.full,f?'Leave full screen|Keluar dari skrin penuh':'Full screen|Skrin penuh');ui.full.hidden=!box.requestFullscreen;
 ui.cc.textContent=pick('Captions|Sari kata');ui.cc.setAttribute('aria-pressed',String(settings.cc));ui.qs.textContent=pick('Questions|Soalan');ui.qs.setAttribute('aria-pressed',String(settings.ask));
 label(ui.seek,'Place in the film|Kedudukan dalam filem');ui.list.setAttribute('aria-label',pick('Parts of the film|Bahagian filem'));ui.parts.forEach((b,i)=>b.textContent=pick(chapters[i].name));
 ui.end.replaceChildren();const a=press('primary',()=>close());a.textContent=pick(end);const b=press('',()=>{done.clear();jump(0);run()});b.textContent=pick('Watch again|Tonton semula');ui.end.append(a,b);show()
}
function caption(){
 if(!built)return;const i=window.pomeLang?.()==='en'?0:1,c=ui.tracks[i].track.activeCues?.[0];ui.cap.textContent=settings.cc&&c?c.text:'';ui.cap.lang=i?'ms':'en'
}
function show(){
 const t=video.currentTime||0;ui.time.textContent=clock(t)+' / '+clock(LENGTH);ui.seek.value=t;ui.seek.style.setProperty('--at',t/LENGTH*100+'%');ui.seek.setAttribute('aria-valuetext',clock(t));
 const p=placeAt(t);if(p){const s=pick(p.say);if(ui.place.textContent!==s)ui.place.textContent=s}ui.place.classList.toggle('off',!p);ui.place.disabled=!p;
 const n=chapterAt(t);ui.parts.forEach((b,i)=>{if(i===n){if(b.getAttribute('aria-current')!=='true'){b.setAttribute('aria-current','true');if(ui.list.scrollWidth>ui.list.clientWidth)ui.list.scrollTo({left:b.parentElement.offsetLeft-20,behavior:still()?'auto':'smooth'})}}else b.removeAttribute('aria-current')})
}
function tick(){
 const t=video.currentTime;show();if(!video.paused&&settings.ask&&held===null){const i=due(last,t,done);if(i>=0){done.add(i);question(i);hush()}}last=t
}
function loopTick(){cancelAnimationFrame(raf);const f=()=>{if(video.paused||!on)return;tick();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
// The sound goes down before a stop, so the music is not cut.
function hush(){const v=video.volume,t=performance.now();cancelAnimationFrame(fade);const f=()=>{const k=Math.min(1,(performance.now()-t)/260);video.volume=v*(1-k);if(k<1&&!video.paused)fade=requestAnimationFrame(f);else{video.pause();video.volume=v}};f()}
function source(kind){
 const file=new URL(`./film/one-drop-${kind}.mp4?v=lab120`,import.meta.url).href;if(quality===kind)return;const t=video.currentTime,was=quality&&!video.paused;quality=kind;video.poster=new URL('./film/poster.webp',import.meta.url).href;video.src=file;if(t)video.currentTime=t;if(was)run()
}
// While the film plays and the mouse rests, the controls step aside and the picture grows; the captions stay below it.
const mouse=matchMedia('(hover:hover) and (pointer:fine) and (min-width:701px) and (min-aspect-ratio:1/1)');let spot='';
function wake(e){
 // Chrome sends a move without a movement when something changes under the pointer.
 if(e?.type==='pointermove'){const p=e.clientX+' '+e.clientY;if(p===spot)return;spot=p}
 clearTimeout(ui.calm);box.classList.remove('is-idle');if(on&&!video.paused&&held===null&&mouse.matches&&!still())ui.calm=setTimeout(widen,2600)
}
function widen(){
 if(!on||video.paused||held!==null)return;if(ui.bar.matches(':hover')||ui.list.matches(':hover')||q('dialog[open]'))return wake();
 const v=video.getBoundingClientRect(),c=ui.cap.getBoundingClientRect(),low=settings.cc?c.height+16:0,h=innerHeight-low,k=Math.min(innerWidth/v.width,h/v.height);if(!(k>1.04))return;
 box.style.setProperty('--grow',`translate(${innerWidth/2-v.left-v.width/2}px,${h/2-v.top-v.height/2}px) scale(${k})`);box.style.setProperty('--sink',innerHeight-8-c.bottom+'px');box.classList.add('is-idle')
}
function run(){return video.play()?.catch(e=>{if(e.name==='NotAllowedError'){video.muted=true;return video.play().catch(()=>{})}if(e.name!=='AbortError')trouble()})}
function trouble(){ui.wait.hidden=true;ui.ask.hidden=false;ui.ask.replaceChildren(el('h2','','The film did not load|Filem tidak dapat dimuatkan'),el('p','','It needs the internet. The rest works without it.|Filem ini memerlukan internet. Bahagian lain boleh digunakan tanpanya.'));const b=press('primary',()=>close());b.textContent=pick(away?'Back to the page|Kembali ke halaman':'Next|Seterusnya');const r=press('',()=>{ui.ask.hidden=true;quality='';source('720');run()});r.textContent=pick('Try again|Cuba lagi');const w=el('div','film-row');w.append(b,r);ui.ask.append(w)}
function start(at=0){
 box.classList.add('is-playing');const c=navigator.connection||{};if(!quality)source(small({width:Math.max(innerWidth,innerHeight),ratio:devicePixelRatio,save:c.saveData,line:c.effectiveType})?'720':'1080');
 loop?.pause();if(at)jump(at);run();ui.play.focus({preventScroll:true})
}
function toggle(){if(held!==null)return;if(!video.paused)return video.pause();if(ended){done.clear();jump(0)}run()}
function jump(t){if(held!==null){held=null;ui.ask.hidden=true}ended=false;ui.end.hidden=true;last=t;video.currentTime=t;show();words()}
const free=()=>dispatchEvent(new Event('pome-film-rest')); // pwa.mjs waits for this
function finish(){free();ended=true;resume=0;put(localStorage,SEEN,'1');ui.end.hidden=false;words();ui.end.querySelector('button').focus({preventScroll:true})}
function question(i){
 held=i;const k=asks[i],say=el('p','film-why');say.setAttribute('role','status');const set=el('div','film-answers'),h=el('h2','',k.q),end=el('div','film-row');h.tabIndex=-1;
 const go=press('',()=>{held=null;ui.ask.hidden=true;last=video.currentTime;run();ui.play.focus({preventScroll:true})});go.textContent=pick('Continue the film|Sambung filem');
 const back=press('',()=>{held=null;ui.ask.hidden=true;done.delete(i);jump(k.back);run();ui.play.focus({preventScroll:true})});back.textContent=pick('See that part again|Lihat semula bahagian itu');back.hidden=true;
 k.a.forEach(([t,right])=>{const b=press('',()=>{for(const x of set.children)x.classList.remove('is-right','is-wrong');b.classList.add(right?'is-right':'is-wrong');say.textContent=pick(right?k.yes:k.no);back.hidden=!!right;go.classList.toggle('primary',!!right)});b.textContent=pick(t);set.append(b)});
 end.append(go,back);ui.ask.replaceChildren(h,set,say,end);ui.ask.hidden=false;words();h.focus({preventScroll:true})
}
function keys(e){
 if(!on||!box.classList.contains('is-playing')||q('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,onButton=e.target.closest?.('button,input');
 if(k===' '&&!onButton||k==='k'){e.preventDefault();toggle()}else if((k==='ArrowRight'||k==='ArrowLeft')&&!e.target.closest?.('input')){e.preventDefault();jump(Math.max(0,Math.min(LENGTH-.1,video.currentTime+(k==='ArrowRight'?5:-5))))}else if(k==='f')full();else if(k==='m')ui.sound.click();else if(k==='c')ui.cc.click()
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await box.requestFullscreen()}catch{}words()}
// The real 3D place behind the picture. The mill and the river open over the film and give it back when they close.
async function visit(){
 const p=placeAt(video.currentTime)?.to;if(!p)return;video.pause();
 if(p.mill)return window.pomeMill?.(ui.place,p.mill);if(p.river)return window.pomeRiver?.(ui.place);
 window.pomeEasyLeave?.();close(true);window.tab?.('studio');q(`[data-option="${p.way}"]`)?.click();
 try{await window.pomeLoad3D?.(p.way?'reactor':'ponds')}catch{return}
 q(p.way?'.reactor-view:not(.ponds-view):not([hidden]) .reactor-frame':'.ponds-view:not([hidden]) .reactor-frame')?.scrollIntoView({block:'center'})
}
const rest=()=>[...document.body.children].filter(e=>e!==box&&!/^(SCRIPT|STYLE|DIALOG|LINK)$/.test(e.tagName)&&!e.inert);
export function open(from=null){
 if(!box||on)return;if(!built)build();on=true;away=from;box.hidden=false;root.classList.add('film-on');root.classList.remove('film-wait');shut=rest();for(const e of shut)e.inert=true;box.classList.remove('is-playing');words();
 if(!loop&&!still()&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType)){loop=el('video','film-loop');loop.muted=loop.loop=loop.playsInline=true;loop.autoplay=true;loop.setAttribute('aria-hidden','true');loop.tabIndex=-1;loop.src=new URL('./film/loop.mp4?v=lab120',import.meta.url).href;loop.addEventListener('playing',()=>loop.classList.add('on'),{once:true});box.querySelector('.film-poster').after(loop)}else loop?.play().catch(()=>{});
 if(!from)(window.requestIdleCallback||setTimeout)(warm);
 if(from)(ui.go.classList.contains('primary')?ui.go:ui.lab).focus({preventScroll:true})
}
export function close(quiet){
 if(!on)return;resume=ended?0:video.currentTime;video.pause();loop?.pause();held=null;ui.ask.hidden=true;on=false;put(sessionStorage,PASSED,'1');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 for(const e of shut)e.inert=false;shut=[];root.classList.remove('film-on');box.hidden=true;dispatchEvent(new Event('resize'));free();
 if(/[?&]film\b/.test(location.search))history.replaceState(null,'',location.pathname);
 if(quiet)return;if(away?.isConnected)away.focus({preventScroll:true});else{scrollTo(0,0);doors()}
}
if(box){
 window.pomeFilm=open; // the way back stands in "More ways", lesson.mjs
 if(shows({search:location.search,hash:location.hash,passed:!!get(sessionStorage,PASSED),step:step()}))open();else{root.classList.remove('film-wait');box.hidden=true}
}
