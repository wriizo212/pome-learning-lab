/*
 "What works without internet": what is already saved on this device, and an optional
 download of the voices and the hand camera. Saving voices never plays them, and the
 mute setting is not touched. Text is 'English|Bahasa Melayu'.
*/
import {pick} from './words.mjs?v=lab101';
const MB=b=>(b/1e6).toFixed(b<1e7?1:0)+' MB';
const ROWS={
 app:['Pages, 3D models, laboratory and games|Halaman, model 3D, makmal dan permainan','Saved on the first visit.|Disimpan pada lawatan pertama.'],
 voices:['Voices of the guides|Suara pemandu','Without them, captions still show every line.|Tanpa suara, sari kata masih memaparkan setiap ayat.'],
 hands:['Hand camera|Kamera tangan','Only for playing with hand signs. Buttons and keys always work.|Hanya untuk bermain dengan isyarat tangan. Butang dan kekunci sentiasa berfungsi.']};
let dialog=null,plan=null,run=null;const state={};
async function look(){
 plan??=await (await fetch(new URL('../offline-files.json',import.meta.url))).json();
 const names=await caches.keys(),app=names.filter(n=>n.startsWith('pomelab-app-'));state.app={have:0,all:plan.app};
 for(const n of app){const r=await (await caches.open(n)).match(new URL('../__files.json',import.meta.url));if(r)state.app.have=Math.max(state.app.have,Object.keys(await r.json()).length)}
 const has=new Set(names.includes(plan.cache)?(await (await caches.open(plan.cache)).keys()).map(r=>new URL(r.url).pathname):[]);
 for(const k of ['voices','hands'])state[k]={all:plan[k].files.length,left:plan[k].files.filter(f=>!has.has(new URL('../'+f,import.meta.url).pathname))},state[k].have=state[k].all-state[k].left.length}
/** What is saved here now, for the check before a presentation. */
export async function savedNow(){await look();return state}
async function save(kind){
 const mine=run={kind,stop:false,note:''},cache=await caches.open(plan.cache),list=[...state[kind].left];let i=0,bad=0;draw();
 await Promise.all(Array.from({length:4},async()=>{while(i<list.length&&!mine.stop){const url=new URL('../'+list[i++],import.meta.url).href;
  try{const r=await fetch(url);if(!r.ok)throw Error(r.status);if(!await cache.match(url))await cache.put(url,r);state[kind].have++;draw()}catch(e){bad++;if(e?.name==='QuotaExceededError'){mine.stop=true;mine.note='This device has no more space for saved files.|Peranti ini tiada ruang lagi untuk fail simpanan.'}else if(bad>8){mine.stop=true}}}}));
 await look();if(bad&&!mine.note)mine.note='Some files were not saved. Check the internet, then try again.|Beberapa fail belum disimpan. Semak internet, kemudian cuba lagi.';mine.done=true;draw()}
function draw(){if(!dialog)return;const s=dialog.querySelector('.off-rows'),busy=run&&!run.done;
 dialog.querySelector('h2').textContent=pick('What works without internet|Apa yang berfungsi tanpa internet');dialog.querySelector('[data-close]').textContent=pick('Close|Tutup');
 dialog.querySelector('.off-now').textContent=navigator.onLine?pick('You are online now.|Anda dalam talian sekarang.'):pick('You are offline now.|Anda di luar talian sekarang.');
 for(const [k,[name,help]] of Object.entries(ROWS)){let row=s.querySelector(`[data-row="${k}"]`);if(!row){row=document.createElement('section');row.dataset.row=k;row.innerHTML='<h3></h3><p></p><b></b><progress></progress><button type="button"></button>';s.append(row);row.querySelector('button').onclick=()=>{if(run&&!run.done){run.stop=true;return}save(k)}}
  const v=state[k],full=v&&v.have>=v.all,size=plan?.[k]?.bytes,b=row.querySelector('button'),pr=row.querySelector('progress');row.querySelector('h3').textContent=pick(name);row.querySelector('p').textContent=pick(help);
  row.querySelector('b').textContent=!v?'…':full?'✔ '+pick('Saved on this device|Disimpan pada peranti ini'):`${v.have} / ${v.all} `+pick('files saved|fail disimpan');row.classList.toggle('ok',!!full);
  const active=busy&&run.kind===k;pr.hidden=!active;if(v){pr.max=v.all;pr.value=v.have}
  b.hidden=k==='app'||!v||full||(busy&&!active);b.textContent=active?pick('Stop|Henti'):pick('Save|Simpan')+(size?' · '+MB(size*(v?.left?v.left.length/v.all:1)):'')}
 dialog.querySelector('.off-note').textContent=run?.note?pick(run.note):''}
export async function openOffline(){
 if(!dialog){dialog=document.createElement('dialog');dialog.className='off-panel';dialog.dataset.noi18n='';dialog.innerHTML='<h2 id="offT"></h2><p class="off-now" role="status"></p><div class="off-rows"></div><p class="off-note" role="status"></p><button type="button" data-close></button>';dialog.setAttribute('aria-labelledby','offT');document.body.append(dialog);dialog.querySelector('[data-close]').onclick=()=>dialog.close();addEventListener('pome-lang',draw);addEventListener('online',draw);addEventListener('offline',draw)}
 draw();if(!dialog.open)dialog.showModal();try{await look()}catch{dialog.querySelector('.off-note').textContent=pick('Saved files could not be read in this browser.|Fail simpanan tidak dapat dibaca dalam pelayar ini.')}draw()}
