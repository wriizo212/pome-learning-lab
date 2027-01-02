import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab123';
import {read as card,label} from './class-card.mjs?v=lab123';
import {WAIT,LAST,shows,doors,doorOf} from './doors-state.mjs?v=lab127';
import {PASSED} from './film-state.mjs?v=lab125';
/*
 The way in. After the film a visitor chooses one of three doors: learner, teacher or explore.
 The door they press grows into the picture of the next step, with two to four clear ways on.
 The page below stays hidden until then, so no 3D view is built or drawn behind the pictures.
*/
const root=document.documentElement,box=document.getElementById('doors'),q=s=>document.querySelector(s);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,act)=>{const b=el('button',cls);b.type='button';b.onclick=act;return b};
const get=(s,k)=>{try{return s.getItem(k)}catch{return null}},put=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,v)}catch{}};
const file=n=>new URL(`./doors/${n}.webp`,import.meta.url).href;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let on=false,at=null,shut=[],from=null;

// Tall on a computer, where the doors stand side by side; wide on a telephone, where they lie one above the other.
function picture(id,cls,big){
 const p=el('picture',cls),img=el('img'),wide=el('source');wide.media=big?'(max-width:900px),(max-width:1100px) and (orientation:portrait),(min-aspect-ratio:21/10)':'(max-width:760px),(max-width:1100px) and (orientation:portrait)';wide.srcset=`${file(id+'-ws')} 960w, ${file(id+'-w')} 2000w`;wide.sizes='100vw';
 img.srcset=`${file(id+'-s')} 760w, ${file(id)} 1360w`;img.sizes=big?'58vw':'34vw';img.src=file(id+'-s');img.alt='';img.width=1360;img.height=2000;img.decoding='async';p.append(wide,img);return p
}
const lang=()=>{const b=press('doors-plain',()=>q('.lang-switch')?.click());b.dataset.lang='';const l=el('span','dl-long'),k=el('span','dl-short');l.textContent=pick('Bahasa Melayu|English');k.textContent=pick('BM|EN');b.setAttribute('aria-label',pick('BM, Bahasa Melayu|EN, English'));b.append(l,k);return b};
// A first visit starts with the tutorial: how to begin, step by step.
const help=guru=>{const b=press('doors-plain doors-help',()=>{location.href='./tutorial.html'+(guru?'?guru':'')});b.textContent='Tutorial';return b};
function top(...more){const t=el('div','doors-top'),brand=el('div','doors-brand');brand.innerHTML='◈ POME<span>lab</span>';t.append(brand,...more,lang());return t}
// The course and the people who made this, beside the first heading.
const course=()=>{const c=el('div','doors-by');c.append(el('p','doors-course','SBV60104 ENVIRONMENTAL TECHNOLOGY'),el('p','','Created by Sir Eston, Sir Bavanraj, Miss Mona Lisa and Miss Zihan|Dicipta oleh Sir Eston, Sir Bavanraj, Miss Mona Lisa dan Miss Zihan'));return c};
const heading=(text)=>{const h=el('h1','',text);h.tabIndex=-1;return h};

function hall(){
 const last=get(localStorage,LAST),film=press('doors-plain',()=>{close(true);window.pomeFilm?.()});film.textContent=pick('Watch the film|Tonton filem');
 const row=el('div','doors-row');
 for(const d of doors){
  const b=press('door',()=>go(d.id)),t=el('span','door-text');b.dataset.door=d.id;t.append(el('b','',d.name),el('span','',d.say));if(d.id===last)t.append(el('em','','You came in here last time|Anda masuk di sini kali lepas'));b.append(picture(d.id,'door-pic'),t);row.append(b)
 }
 box.replaceChildren(top(help(),film),heading('Choose your way in|Pilih pintu masuk anda'),course(),row)
}
function room(d,here){
 const back=press('doors-plain doors-back',()=>go(null)),side=el('div','room-side'),list=el('div','room-ways'),mine=d.id==='murid'?card(store):null;back.textContent=pick('Back to the three doors|Kembali ke tiga pintu');
 d.ways.forEach((w,i)=>{
  const b=press('room-way'+(i?'':' first'),()=>enter(d,w)),going=w.id==='class'&&mine&&mine.stage!=='done';b.dataset.way=w.id;
  b.append(el('b','',going?'Go on with my class|Sambung kelas saya':w.name),el('span','',going?`You are ${label(mine.no)}${mine.cls?' in '+mine.cls:''}.|Anda ${label(mine.no)}${mine.cls?' dalam '+mine.cls:''}.`:w.say));list.append(b)});
 side.append(el('p','room-name',d.name),heading(d.ask),list,back);const body=el('div','room');const pic=el('div','room-pic');if(here){here.className='room-here';here.style.viewTransitionName='';pic.append(here)}pic.append(picture(d.id,'room-big',true));body.append(pic,side);box.replaceChildren(top(...(d.id==='teroka'?[]:[help(d.id==='guru')])),body)
}
// The picture of the door is already here: it stands in until the larger one has arrived.
function draw(){const here=at?box.querySelector(`[data-door="${at}"] picture,.room-here`):null;box.classList.toggle('is-room',!!at);box.setAttribute('aria-label',pick('Way in|Pintu masuk'));at?room(doorOf(at),here):hall()}
// The picture of the door grows into the picture of the room, and back, where the browser can do that.
function go(id){
 const was=at,swap=()=>{at=id;draw();box.scrollTop=0;const f=id?box.querySelector('h1'):box.querySelector(`[data-door="${was}"]`);f?.focus({preventScroll:true})};
 if(!document.startViewTransition||calm()||document.hidden)return swap();
 const name=(sel,v)=>{const p=box.querySelector(sel);if(p)p.style.viewTransitionName=v};
 name(id?`[data-door="${id}"] .door-pic`:'.room-pic','door-pic');
 const t=document.startViewTransition(async()=>{swap();name(id?'.room-pic':`[data-door="${was}"] .door-pic`,'door-pic');const p=box.querySelector(id?'.room-big img':`[data-door="${was}"] img`);await Promise.race([p?.decode().catch(()=>{}),new Promise(r=>setTimeout(r,350))])});
 t.finished.finally(()=>{for(const p of box.querySelectorAll('picture,.room-pic'))p.style.viewTransitionName=''})
}
// A place on this page may still be loading on a slow line.
const ready=async f=>{for(let i=0;i<150;i++){const v=f();if(v)return v;await new Promise(r=>setTimeout(r,100))}return null};
const places={
 async easy(){if(!q('.easy-path'))(await ready(()=>window.pomeEasy))?.()},
 // A lesson that is already running simply goes on.
 async lesson(){const b=await ready(()=>q('.lesson-start')||q('.lesson-now'));if(b?.matches('.lesson-start'))b.click()},
 plant(){window.tab?.('studio')},
 async mill(){(await ready(()=>window.pomeMill))?.(q('.teach summary'))},
 async river(){(await ready(()=>window.pomeRiver))?.(q('.teach summary'))}
};
function enter(d,w){
 // The choice is made: neither the film nor the doors come again in this visit.
 put(localStorage,LAST,d.id);put(sessionStorage,WAIT,null);put(sessionStorage,PASSED,'1');
 if(w.to.startsWith('./')){location.href=w.to;return}
 if(w.to!=='easy')window.pomeEasyLeave?.();close(true);places[w.to]();scrollTo(0,0);
 const h=q('.easy-path h1')||q('#studio h1');if(h&&(w.to==='easy'||w.to==='plant')){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function keys(e){if(on&&e.key==='Escape'&&!q('dialog[open]')){if(at)go(null);else if(from)close()}}
export function open(back=null){
 if(!box||on)return;on=true;at=null;from=back?.nodeType?back:null;box.dataset.noi18n='';box.setAttribute('role','region');draw();box.hidden=false;root.classList.add('doors-on');root.classList.remove('doors-wait');
 shut=[...document.body.children].filter(e=>e!==box&&!/^(SCRIPT|STYLE|DIALOG|LINK)$/.test(e.tagName)&&!e.inert);for(const e of shut)e.inert=true;
 box.querySelector('h1').focus({preventScroll:true})
}
export function close(quiet){
 if(!on)return;on=false;for(const e of shut)e.inert=false;shut=[];root.classList.remove('doors-on');box.hidden=true;box.replaceChildren();
 if(/[?&]pintu\b/.test(location.search))history.replaceState(null,'',location.pathname);dispatchEvent(new Event('resize'));
 if(!quiet&&from?.isConnected)from.focus({preventScroll:true})
}
// The film is over or left: the doors are next, also after a reload in the middle of the choice.
export const next=()=>{put(sessionStorage,WAIT,'1');open()};
// The three pictures are fetched while the visitor reads the first page of the film.
export const warm=()=>{for(const d of doors){const p=picture(d.id);p.querySelector('img').fetchPriority='low'}};
if(box){
 window.pomeDoors=open;document.addEventListener('keydown',keys);
 addEventListener('pome-lang',()=>{if(on){draw();box.querySelector('[data-lang]').focus({preventScroll:true})}});
 if(shows({search:location.search,hash:location.hash,waiting:get(sessionStorage,WAIT)==='1'}))open();else root.classList.remove('doors-wait')
}
