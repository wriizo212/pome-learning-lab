import {tab} from './learner.mjs?v=lab116';
/*
 Reloading without losing work that is only on the page: saved runs, the written decision,
 the chosen pathway and the sliders. Used when a new version is ready and when a 3D view
 stops. Also shows the notice for a 3D view that stopped or did not load.
*/
const KEY='pome:keep',$=id=>document.getElementById(id),T=(en,ms)=>window.pomeLang?.()==='en'?en:ms;
const sliders=['flow','cod','capture','reuse'];
export function keep(){try{const v={at:Date.now(),reason:$('reason')?.value||'',reflection:$('reflection')?.value||''};if($('flow')&&typeof runs!=='undefined'){v.runs=runs;v.option=option;v.scenario=$('scenario').value;v.set=sliders.map(k=>$(k).value);v.choice=document.querySelector('[data-choice].active')?.dataset.choice}tab.setItem(KEY,JSON.stringify(v))}catch{}}
export function reload(hash){keep();if(hash!==undefined)history.replaceState(null,'',location.pathname+location.search+hash);location.reload()}
export function restore(){let v;try{v=JSON.parse(tab.getItem(KEY)||'null');tab.removeItem(KEY)}catch{}if(!v||Date.now()-v.at>120000)return false;
 for(const k of ['reason','reflection'])if($(k)&&v[k]&&!$(k).value){$(k).value=v[k];$(k).dispatchEvent(new Event('input',{bubbles:true}))}
 if($('flow')&&Array.isArray(v.runs)&&typeof runs!=='undefined'){runs=v.runs;renderRuns();$('scenario').value=v.scenario;sliders.forEach((k,i)=>{$(k).value=v.set[i]});
  if(v.option!==option)document.querySelector(`[data-option="${+v.option}"]`)?.click();$('flow').dispatchEvent(new Event('input',{bubbles:true}));if(v.choice!==undefined)document.querySelector(`[data-choice="${+v.choice}"]`)?.click()}
 return true}
const texts={
 lost:['The 3D view stopped because the device took back its graphics memory.','Paparan 3D berhenti kerana peranti mengambil semula memori grafik.'],
 load:['The 3D view could not be loaded. Check the internet connection.','Paparan 3D tidak dapat dimuatkan. Semak sambungan internet.']};
export function stopped(host,why,hash){
 document.querySelector('.g3-stop')?.remove();if(!host.querySelector('.reactor-view:not([hidden])'))host.classList.remove('has-3d');const box=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button');box.className='g3-stop';box.setAttribute('role','alert');box.dataset.noi18n='';b.type='button';b.className='primary';
 const draw=()=>{p.textContent=T(...texts[why])+' '+T('Your saved work is safe.','Kerja anda yang disimpan selamat.')+(hash==='#arcade'?'':' '+T('The flat diagram still works.','Rajah biasa masih boleh digunakan.'));b.textContent=T('Open 3D again','Buka 3D semula')};draw();addEventListener('pome-lang',draw);
 b.onclick=()=>reload(hash==='#arcade'?'':hash);box.append(p,b);host.prepend(box);return box}
