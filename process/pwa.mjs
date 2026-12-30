/*
 Offline support: registers the service worker (sw.js), offers an "Install" button where
 the browser allows it, shows when the page is offline, and tells the user when a newer
 version has been downloaded so one reload picks it up.
*/
import {reload,restore} from './keep.mjs?v=lab123';
const T=(en,ms)=>window.pomeLang?.()==='en'?en:ms;
const headTools=()=>document.querySelector('.head-tools')||document.querySelector('header');
const css=document.createElement('style');css.textContent=`.pwa-install{margin-left:8px;padding:6px 12px;border-radius:999px;background:var(--lime,#d7f88e);color:#14342b;border:0;font-weight:800}
.pwa-banner{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:70;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:#0f2620;border:1px solid #d7f88e;color:#eff5df;box-shadow:0 12px 30px #0008;font-size:14px}
.pwa-banner button{padding:6px 12px;border-radius:999px;background:#d7f88e;color:#14342b;border:0;font-weight:800}.pwa-off{border-color:#ffd39b}`;
document.head.append(css);
function banner(text,action,cls=''){document.querySelector('.pwa-banner'+(cls?'.'+cls:''))?.remove();const b=document.createElement('div');b.className='pwa-banner '+cls;b.setAttribute('role','status');b.textContent=text;if(action){const btn=document.createElement('button');btn.textContent=action[0];btn.onclick=action[1];b.append(btn)}document.body.append(b);return b}
// The check for a newer version below reads this list; the 3D views load more than the usual 250 files.
performance.setResourceTimingBufferSize?.(1000);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 const hadController=!!navigator.serviceWorker.controller;let quiet=!hadController;
 // Does this page already use the files of that version? Pages are always fetched new when
 // there is internet, so most updates need no reload.
 const current=w=>new Promise(done=>{const c=new MessageChannel(),t=setTimeout(()=>done(false),1500);c.port1.onmessage=e=>{clearTimeout(t);done(e.data===true)};w.postMessage({ask:'current',urls:performance.getEntriesByType('resource').map(r=>r.name).filter(u=>/\?v=/.test(u)&&!/\.mp[34]|\/vendor\//.test(u))},[c.port2])});
 const ready=async w=>{if(await current(w)){quiet=true;w.postMessage('take-over');return}banner(T('A newer version is ready. Your work is kept.','Versi baharu sudah tersedia. Kerja anda disimpan.'),[T('Update','Kemas kini'),()=>{quiet=false;asked=true;w.postMessage('take-over')}])};let asked=false;
 // On a first visit the film has the line to itself: the offline files are saved once it is closed or over.
 const calm=new Promise(go=>{const c=document.documentElement.classList;if(hadController||!c.contains('film-wait')&&!c.contains('film-on'))return go();addEventListener('pome-film-rest',()=>go(),{once:true});setTimeout(()=>{if(!c.contains('film-on'))go()},9000)});
 calm.then(()=>navigator.serviceWorker.register('./sw.js')).then(reg=>{
  if(reg.waiting&&hadController)ready(reg.waiting);
  // Save anything the first visit could not save.
  setTimeout(()=>navigator.serviceWorker.controller?.postMessage('repair'),8000);
  let seen=null;const watch=()=>{const w=reg.installing;if(!w||w===seen)return;seen=w;w.addEventListener('statechange',()=>{
   if(w.state==='installed'&&hadController)ready(w);
   if(w.state==='activated'&&!hadController)readyNote()
  })};reg.addEventListener('updatefound',watch);watch();
 }).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',async()=>{if(asked)return reload();if(quiet){quiet=false;return}
  // Another tab made the change. This page asks before it reloads.
  const w=navigator.serviceWorker.controller;if(w&&!await current(w))banner(T('A newer version is ready. Your work is kept.','Versi baharu sudah tersedia. Kerja anda disimpan.'),[T('Reload','Muat semula'),()=>reload()])});
 // A lasting way to see what is saved.
 const foot=document.querySelector('footer')||document.querySelector('main');if(foot){const b=document.createElement('button');b.type='button';b.className='pwa-what';b.dataset.noi18n='';const name=()=>b.textContent=T('What works without internet','Apa yang berfungsi tanpa internet');name();addEventListener('pome-lang',name);b.onclick=details()[1];foot.append(b)}
}
// Good news that needs no answer: a line in the footer, so it never covers what a learner is reading.
function readyNote(){const p=document.createElement('p');p.className='pwa-ready';p.setAttribute('role','status');p.dataset.noi18n='';const say=()=>p.textContent='✓ '+T('Ready to use without internet','Sedia digunakan tanpa internet');say();addEventListener('pome-lang',say);const what=document.querySelector('.pwa-what');if(what)what.before(p);else (document.querySelector('footer')||document.querySelector('main')||document.body).append(p)}
function details(){return [T('Details','Butiran'),()=>import('./offline.mjs?v=lab101').then(m=>m.openOffline())]}
restore();
// Install button where the browser supports it.
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(headTools()&&!document.querySelector('.pwa-install')){const b=document.createElement('button');b.className='pwa-install';b.type='button';b.dataset.noi18n='';const name=()=>{b.textContent='📲 '+T('Install','Pasang');b.title=T('Install POME Lab so it opens without internet','Pasang POME Lab supaya boleh dibuka tanpa internet');};name();addEventListener('pome-lang',name);b.onclick=async()=>{deferred?.prompt();await deferred?.userChoice;deferred=null;b.remove()};(document.querySelector('.pwa-what')||headTools().lastChild).after(b)}});
// Offline / online notice.
window.addEventListener('offline',()=>banner(T('You are offline: saved pages still work.','Anda di luar talian: halaman yang disimpan masih berfungsi.'),details(),'pwa-off'));
window.addEventListener('online',()=>document.querySelector('.pwa-banner.pwa-off')?.remove());
