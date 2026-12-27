import {pick,malay} from './words.mjs?v=lab101';
import {parts,plans} from './demo-plan.mjs?v=lab92';
/*
 Getting ready for the presentation: a check of this computer, a plan for when something goes
 wrong, a printed cue card, and pictures that stand in for the 3D parts. Text is
 'English|Bahasa Melayu'. The check reads this browser only and sends nothing.
*/
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),p=t=>esc(pick(t));
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export const pictures={
 mill:{file:'mill',alt:'The palm oil mill with its eight stations and the POME tank|Kilang sawit dengan lapan stesen dan tangki POME',points:['Fruit bunches come in on the left. Palm oil and kernels go out.|Tandan buah masuk dari kiri. Minyak sawit dan isirong keluar.','Stations 2, 5 and 6 send dirty water to the POME tank.|Stesen 2, 5 dan 6 menghantar air kotor ke tangki POME.','Oil that escapes makes the POME harder to treat.|Minyak yang terlepas menjadikan POME lebih sukar dirawat.']},
 ponds:{file:'ponds',alt:'The open ponds seen from above, with the mill, the sludge beds and the river|Kolam terbuka dari atas, dengan kilang, tapak enap cemar dan sungai',points:['The water passes from one pond to the next.|Air mengalir dari satu kolam ke kolam seterusnya.','Gas leaves the open water and goes into the air.|Gas keluar dari air terbuka dan masuk ke udara.','The ponds need a lot of land.|Kolam memerlukan tanah yang luas.']},
 uasb:{file:'uasb',alt:'The treatment plant with the closed UASB tank cut open|Loji rawatan dengan tangki UASB tertutup yang dibuka keratannya',points:['Water enters at the bottom and rises.|Air masuk dari bawah dan naik.','It passes through a bed of microbes.|Ia melalui lapisan mikrob.','The closed top collects the gas for an engine.|Bahagian atas yang tertutup mengumpul gas untuk enjin.']},
 lab:{file:'lab',alt:'The laboratory bench with the COD test|Meja makmal dengan ujian COD',points:['Water can look clear and still contain dissolved waste.|Air boleh kelihatan jernih tetapi masih mengandungi sisa terlarut.','COD shows how much waste can be oxidised.|COD menunjukkan banyaknya sisa yang boleh dioksidakan.','A judgement needs a number with its unit.|Penilaian memerlukan nombor bersama unitnya.']},
 recovery:{file:'recovery',alt:'The plant with the extra recovery units|Loji dengan unit pemulihan tambahan',points:['Gas becomes electricity.|Gas menjadi elektrik.','Cleaned water is used again.|Air yang dibersihkan digunakan semula.','Sludge becomes compost.|Enap cemar menjadi kompos.']}
};
export const pictureFor={mill:'mill',ponds:'ponds',incident:'ponds',uasb:'uasb',lab:'lab',book:'lab',recovery:'recovery'};
const src=(k,ms=malay())=>new URL(`./demo/${pictures[k].file}-${ms?'ms':'en'}.webp`,import.meta.url).href;
export const backup=[
 ['There is no internet|Tiada internet','Carry on. The pages, the 3D models and the lab were saved on the first visit. Without voices, the captions still show every line.|Teruskan. Halaman, model 3D dan makmal telah disimpan pada lawatan pertama. Tanpa suara, sari kata masih memaparkan setiap ayat.'],
 ['The movement is slow|Pergerakan perlahan','Plug in the charger and close other programs. If it is still slow, choose Balanced under Quality.|Sambung pengecas dan tutup program lain. Jika masih perlahan, pilih Seimbang di bawah Kualiti.'],
 ['The 3D view does not open|Paparan 3D tidak terbuka','Press Backup picture in the demo bar and use the three points on it.|Tekan Gambar sandaran pada bar demo dan gunakan tiga isi pada gambar itu.'],
 ['The text is too small on the screen|Tulisan terlalu kecil di skrin','Press Ctrl and + in the browser. Press Ctrl and 0 to go back.|Tekan Ctrl dan + dalam pelayar. Tekan Ctrl dan 0 untuk kembali.'],
 ['This computer stops working|Komputer ini gagal','Open the same page on a phone or another computer that has opened it before.|Buka laman yang sama pada telefon atau komputer lain yang pernah membukanya.'],
 ['Time is running out|Masa hampir tamat','Press the last number in the demo bar and read the summary.|Tekan nombor terakhir pada bar demo dan baca rumusan.']
];

/* ---------- pictures ---------- */
let box=null;
export function showPicture(part,why){
 const k=pictureFor[part];if(!k)return;const pic=pictures[k];
 if(!box){box=el('dialog',null,'demo-dialog demo-picture');box.dataset.noi18n='';document.body.append(box)}
 const head=el('header'),shut=el('button',pick('Close|Tutup')),img=el('img'),list=el('ul');shut.type='button';shut.onclick=()=>box.close();head.append(el('h2',pick(parts[part].title)),shut);img.src=src(k);img.alt=pick(pic.alt);img.width=1600;img.height=k==='ponds'?880:792;for(const t of pic.points)list.append(el('li',pick(t)));
 box.replaceChildren(head);if(why)box.append(el('p',pick('The 3D view is not ready, so here is a picture of it.|Paparan 3D belum sedia, jadi ini gambarnya.'),'demo-note'));box.append(img,list);if(!box.open)box.showModal();box.scrollTop=0}
export const closePicture=()=>box?.open&&box.close();
export const webgl=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return null;const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return n}catch{return null}};
const slow=n=>/swiftshader|llvmpipe|basic render|software/i.test(n);

/* ---------- the check ---------- */
// Each row: [state, name, result, what to do]. State is ok, warn or info.
export async function check(){
 const rows=[],add=(...r)=>rows.push(r);
 try{const {savedNow}=await import('./offline.mjs?v=lab101'),s=await savedNow(),full=s.app.have>=s.app.all,ruled=!!navigator.serviceWorker?.controller;
  add(full&&ruled?'ok':'warn','Works without internet|Berfungsi tanpa internet',`${Math.min(s.app.have,s.app.all)} / ${s.app.all}`,full&&ruled?'Pages, 3D models and the lab are saved here.|Halaman, model 3D dan makmal disimpan di sini.':full?'Saved. Reload the page once so the saved copy is used.|Sudah disimpan. Muat semula laman sekali supaya salinan itu digunakan.':'Still saving. Keep this page open with the internet on, then check again.|Masih menyimpan. Biarkan laman ini terbuka dengan internet, kemudian semak semula.');
  add(s.voices.have>=s.voices.all?'ok':'info','Voices without internet|Suara tanpa internet',`${s.voices.have} / ${s.voices.all}`,s.voices.have>=s.voices.all?'':'Optional. Without them, the captions still show every line. Save them from the offline list.|Pilihan. Tanpa suara, sari kata masih dipaparkan. Simpan melalui senarai luar talian.')
 }catch{add('warn','Works without internet|Berfungsi tanpa internet','','This browser cannot save the site. Use Chrome or Edge with a normal window.|Pelayar ini tidak dapat menyimpan laman. Gunakan Chrome atau Edge dalam tetingkap biasa.')}
 const g=webgl(),chip=g?.match(/(GeForce|Quadro|Radeon|Intel|Iris|UHD|Arc|Adreno|Mali|Apple)[^,(/]*/)?.[0].trim()||'';
 add(!g||slow(g)?'warn':'ok','3D graphics|Grafik 3D',chip,!g?'This browser cannot show 3D. Use the backup pictures or another computer.|Pelayar ini tidak dapat memaparkan 3D. Gunakan gambar sandaran atau komputer lain.':slow(g)?'The graphics chip is not in use, so 3D will be slow. Turn on graphics acceleration in the browser settings.|Cip grafik tidak digunakan, jadi 3D akan perlahan. Hidupkan pecutan grafik dalam tetapan pelayar.':'');
 try{const b=await navigator.getBattery?.();if(b)add(b.charging?'ok':'warn','Charger|Pengecas',Math.round(b.level*100)+'%',b.charging?'':'Plug in the charger. On battery, the browser may hold movement at 30 FPS.|Sambung pengecas. Dengan bateri, pelayar mungkin mengehadkan pergerakan kepada 30 FPS.')}catch{}
 const got=await Promise.all(Object.keys(pictures).flatMap(k=>[true,false].map(ms=>fetch(src(k,ms)).then(r=>r.ok,()=>false)))),n=got.filter(Boolean).length;add(n===got.length?'ok':'warn','Backup pictures|Gambar sandaran',`${n} / ${got.length}`,n===got.length?'':'Open the page once with the internet on.|Buka laman ini sekali dengan internet.');
 const wide=innerWidth>=1000;add(wide?'ok':'info','Window size|Saiz tetingkap',`${innerWidth} × ${innerHeight}`,wide?'':'A wider window shows the notes beside the model.|Tetingkap yang lebih lebar memaparkan nota bersama model.');
 return rows}
export function checkPanel(){
 const wrap=el('section',null,'demo-check'),go=el('button',pick('Check this computer|Semak komputer ini')),out=el('div');go.type='button';go.dataset.demo='check';out.setAttribute('role','status');wrap.append(el('h3',pick('Before you present|Sebelum membentang')),go,out);
 go.onclick=async()=>{go.disabled=true;out.replaceChildren(el('p',pick('Checking…|Menyemak…')));const rows=await check(),list=el('ul');
  const bad=rows.filter(r=>r[0]==='warn').length;for(const [state,name,value,todo] of rows){const li=el('li',null,state);li.append(el('b',{ok:'✔ ',warn:'! ',info:'· '}[state]+pick(name)));if(value)li.append(el('span',value));if(todo)li.append(el('small',pick(todo)));list.append(li)}
  out.replaceChildren(el('p',bad?pick(`${bad} ${bad===1?'thing needs':'things need'} attention.|${bad} perkara perlu diberi perhatian.`):pick('This computer is ready.|Komputer ini sedia.'),bad?'demo-warn':'demo-good'),list);go.disabled=false;go.textContent=pick('Check again|Semak semula')};
 return wrap}

/* ---------- the cue card on paper ---------- */
export function cueCard(n){
 let t=0;const rows=plans[n].map(([id,sec])=>{const at=t;t+=sec;const a=parts[id];return `<tr><td><b>${clock(at)}</b><br>${sec} s</td><td><b>${p(a.title)}</b></td><td>${p(a.say)}</td><td>${p(a.show)}</td></tr>`}).join('');
 const tr=c=>`<tr>${c.map(x=>`<td>${p(x)}</td>`).join('')}</tr>`,th=c=>`<thead><tr>${c.map(x=>`<th scope="col">${p(x)}</th>`).join('')}</tr></thead>`;
 return `<header><h1>POME Lab · ${p(`Cue card, ${n} minutes|Kad demo, ${n} minit`)}</h1><p>SBV60104 · ${p('The lab values are invented for class.|Nilai makmal direka untuk kelas.')}</p></header>
<table class="cue">${th(['Time|Masa','Part|Bahagian','Say|Sebut','Do|Buat'])}<tbody>${rows}</tbody></table>
<h3>${p('If something goes wrong|Jika ada masalah')}</h3><table class="cue-help">${th(['If|Jika','Do this|Buat ini'])}<tbody>${backup.map(tr).join('')}</tbody></table>
<h3>${p('Before class|Sebelum kelas')}</h3><ul class="cue-list">${['Open the site once with the internet on, then press Check this computer.|Buka laman sekali dengan internet, kemudian tekan Semak komputer ini.','Turn the internet off and run the demo once from start to end.|Matikan internet dan jalankan demo sekali dari mula hingga akhir.','Plug in the charger. Close other programs.|Sambung pengecas. Tutup program lain.','Try the projector and the size of the text.|Cuba projektor dan saiz tulisan.','Open the site once on a second device.|Buka laman sekali pada peranti kedua.'].map(x=>`<li>☐ ${p(x)}</li>`).join('')}</ul>`}
