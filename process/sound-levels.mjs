import {pick} from './words.mjs?v=lab101';
/*
 Three loudness settings shared by every scene on this device: people talking, the plant
 around you, and the sound of what you do. Stored locally, no personal data.
*/
export const NAMES=['voice','world','action'],START={voice:1,world:1,action:1};
const KEY='pome-sound',clean=v=>Number.isFinite(+v)?Math.max(0,Math.min(1,+v)):1;
export function readLevels(text){let o={};try{o=JSON.parse(text)||{}}catch{}return Object.fromEntries(NAMES.map(n=>[n,n in o?clean(o[n]):START[n]]))}
let shared=null;const watchers=new Set();
export function levels(){if(!shared){let t='';try{t=localStorage.getItem(KEY)||''}catch{}shared=readLevels(t)}return shared}
export function setLevel(name,value){if(!NAMES.includes(name))return;levels()[name]=clean(value);try{localStorage.setItem(KEY,JSON.stringify(shared))}catch{}for(const f of watchers)f(name)}
export const watchLevels=f=>{watchers.add(f);return()=>watchers.delete(f)};
// Loudness is heard roughly as the square of the slider position.
export const gainOf=name=>levels()[name]**2;

const TEXT={open:'Sound levels|Aras bunyi',voice:'Voices|Suara orang',world:'Plant around you|Persekitaran loji',action:'Your actions|Tindakan anda',mute:'Mute all|Senyapkan semua',unmute:'Turn sound on|Hidupkan bunyi',test:'Try|Cuba'};
export function levelPanel({sound,setSound}){
 const button=document.createElement('button'),panel=document.createElement('section');
 button.className='sound-levels-btn';button.dataset.noi18n='';button.setAttribute('aria-expanded','false');
 panel.className='sound-levels';panel.hidden=true;panel.dataset.noi18n='';panel.setAttribute('role','group');
 const rows=NAMES.map(name=>{
  const label=document.createElement('label'),text=document.createElement('span'),input=document.createElement('input'),out=document.createElement('output');
  input.type='range';input.min=0;input.max=100;input.step=5;label.append(text,input,out);panel.append(label);
  input.oninput=()=>{setLevel(name,input.value/100);out.textContent=input.value+'%'};
  // Hear the new level as soon as the slider is let go.
  input.onchange=()=>{if(sound.enabled&&name!=='voice')sound.sample(name)};
  return {name,text,input,out}
 });
 const mute=document.createElement('button');panel.append(mute);
 mute.onclick=()=>{setSound(!sound.enabled);paint()};
 function paint(){
  button.textContent=pick(TEXT.open);panel.setAttribute('aria-label',pick(TEXT.open));
  for(const r of rows){r.text.textContent=pick(TEXT[r.name]);r.input.value=Math.round(levels()[r.name]*100);r.out.textContent=r.input.value+'%'}
  mute.textContent=pick(sound.enabled?TEXT.mute:TEXT.unmute);mute.setAttribute('aria-pressed',String(!sound.enabled))
 }
 function show(on){if(on)paint();panel.hidden=!on;button.setAttribute('aria-expanded',String(on))}
 button.onclick=()=>show(panel.hidden);
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){show(false);button.focus()}});
 addEventListener('pome-lang',paint);watchLevels(()=>{if(!panel.hidden)paint()});paint();
 return {button,panel,paint}
}
