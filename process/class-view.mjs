import {pick} from './words.mjs?v=lab101';
import {PICS as ALL} from './gallery-pics.mjs?v=lab104';
import {FACES,label} from './class-card.mjs?v=lab123';
/* Pieces that the learner's class page and the teacher's page share: the river that clears, the
   animals and the marks for one answer. */
// The river has a better picture here than the pond inlet that stands for it elsewhere.
export const PICS={...ALL,days:'./process/my-river/2.webp'};
export const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
export const put=(e,...kids)=>{e.append(...kids.flat().filter(k=>k!==null&&k!==undefined&&k!==false&&k!==""));return e};
export const button=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
export const link=(cls,text,href)=>{const a=el('a',cls,text);a.href=href;return a};
export const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const animal=(id,size=96)=>{const i=el('img','cl-animal');i.src=`./process/class/${id}.webp`;i.width=i.height=size;i.alt='';i.draggable=false;i.decoding='async';return i};
export const animalName=id=>FACES.find(f=>f[0]===id)[1];
export const badge=(r,size)=>put(el('span','cl-badge'),animal(r.face,size),el('b','',label(r.no)+'|'+label(r.no)));
export const save=(name,type,body)=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([body],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
export async function copy(text,box){try{await navigator.clipboard.writeText(text);return true}catch{if(box){box.focus();box.select?.()}return false}}
// What one letter means. Shape, word and colour say the same thing.
export const KIND={a:'Right and sure|Betul dan yakin',b:'Right, but guessing|Betul, tetapi meneka',n:'Did not know yet|Belum tahu',x:'Not right yet|Belum betul',z:'Sure, but not right|Yakin, tetapi salah'};
const SHAPE={a:'M4 10.5l4 4L16 6',b:'M4 10.5l4 4L16 6',n:'M6 10h8',x:'M6 6l8 8M14 6l-8 8',z:'M10 4.5v6.5M10 15v.6'};
export function mark(c,name){
 const i=el('i','cl-mark k-'+(c||'none'));if(c)i.innerHTML=`<svg class="cl-ink" viewBox="0 0 20 20" aria-hidden="true"><path d="${SHAPE[c]}"/></svg>`;
 if(name){i.setAttribute('role','img');i.setAttribute('aria-label',(pick(name)+': '+pick(c?KIND[c]:'No answer|Tiada jawapan')))}else i.setAttribute('aria-hidden','true');return i}
export const legend=(kinds=['a','b','n','x','z'])=>put(el('ul','cl-legend'),kinds.map(c=>put(el('li'),mark(c),el('span','',KIND[c]))));
// The river of the six tasks: brown with nothing right, clear with fish when all six are.
const SHOAL=[[.46,.6],[.7,.68],[.58,.8],[.86,.58],[.38,.74],[.78,.82],[.52,.52],[.92,.73],[.33,.62],[.65,.58],[.82,.5],[.24,.8]];
const pic=(name,w,h,cls)=>{const i=el('img',cls);i.src=`./process/think/${name}.webp`;i.width=w;i.height=h;i.alt='';i.draggable=false;return i};
export function river(share,fish=true){
 const box=el('div','cl-river'),brown=pic('river-b',1600,600,'cl-brown'),school=el('div','cl-school');box.append(pic('river-a',1600,600),brown);
 if(fish)SHOAL.forEach(([x,y],i)=>{const f=el('span');f.style.cssText=`left:${x*100}%;top:${y*100}%;--s:${.8+.3*((i*5)%7)/7};--t:${5+i%4}s;--w:${-i*.9}s;--d:${i*60}ms`;f.append(pic('fish-'+i%3,360,146));school.append(f)});box.append(school);
 box.set=v=>{brown.style.opacity=1-Math.max(0,Math.min(1,v));[...school.children].forEach((f,i)=>f.classList.toggle('gone',i>=Math.round(v*SHOAL.length)))};box.set(share);return box}
export function printSheet(kind,...kids){document.querySelector('.cl-paper')?.remove();const s=put(el('article','cl-paper '+kind),kids);document.body.append(s);document.body.dataset.print=kind;const pics=[...s.querySelectorAll('img')].map(i=>i.decode?.().catch(()=>{}));Promise.all(pics).then(()=>print())}
addEventListener('afterprint',()=>{delete document.body.dataset.print;document.querySelector('.cl-paper')?.remove()});
