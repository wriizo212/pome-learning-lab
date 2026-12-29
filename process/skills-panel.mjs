import {pick} from './words.mjs?v=lab101';
import {learner,store,tab,demo,SLOTS} from './learner.mjs?v=lab118';
import {tasks,skills,progress,skillCSV} from './skills.mjs?v=lab75';

/* My skills: what the learner has shown, why it earned points, what fixes a mistake, and
   whose progress this is. One dialog serves every 3D view. */
let dlg=null,sure=false,opener=null,said='';
const rankName={Intern:'Pelatih','Lab assistant':'Pembantu makmal','Plant operator':'Operator loji','Environmental officer':'Pegawai alam sekitar','Process engineer':'Jurutera proses','Sustainability manager':'Pengurus kelestarian','Plant director':'Pengarah loji'};
export const rankText=n=>pick(n+'|'+(rankName[n]||n));
export const learnerText=(n=learner.slot)=>demo?pick('Demo example|Contoh demo'):pick(`Learner ${n}|Pelajar ${n}`);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function draw(){
 const p=progress(store),box=el('div',null,'sk-body'),opened=new Set([...dlg.querySelectorAll('details[open]')].map(d=>d.dataset.skill));
 const head=el('header'),shut=el('button',pick('Close|Tutup'));shut.dataset.close='';shut.onclick=()=>dlg.close();head.append(el('h2',pick('My skills|Kemahiran saya')),shut);
 const who=el('label',null,'sk-who'),list=document.createElement('select');who.hidden=!!demo;who.append(el('span',pick('Learner on this computer|Pelajar pada komputer ini')),list);
 for(let n=1;n<=SLOTS;n++){const o=el('option',learnerText(n)+(n===learner.slot?'':learner.used(n)?pick(' · has saved work| · ada kerja disimpan'):pick(' · empty| · kosong')));o.value=n;o.selected=n===learner.slot;list.append(o)}
 if(learner.trial){const o=el('option',pick(`Trial participant ${learner.trial}|Peserta percubaan ${learner.trial}`));o.value=learner.slot;o.selected=true;list.prepend(o)}
 list.onchange=()=>{if(learner.choose(+list.value))restart()};
 const top=el('section',null,'sk-rank');top.append(el('small',pick('Rank|Pangkat')),el('strong',rankText(p.name)),el('span',pick(`${p.points} points|${p.points} mata`)));
 const next=el('div',null,'sk-next');
 if(p.next){next.append(el('b',pick(`Next: ${p.next.name}|Seterusnya: ${rankName[p.next.name]}`)));const ul=el('ul');
  for(const n of p.next.need){const li=el('li',(n.skill==='any'?pick('Any skill|Mana-mana kemahiran'):pick(skills[n.skill].name))+` ${n.have} / ${n.of}`,n.have>=n.of?'ok':'');ul.append(li)}next.append(ul)}
 else next.append(el('b',pick('This is the highest rank.|Ini pangkat tertinggi.')));
 if(p.kept)next.append(el('p',pick('You keep the rank you earned before skills were counted.|Anda mengekalkan pangkat yang diperoleh sebelum kemahiran dikira.')));
 box.append(who,top,next,el('p',pick('A task gives 2 points when it is right first time, and 1 point after you correct it. Do it again to turn 1 into 2.|Tugasan memberi 2 mata jika betul pada cubaan pertama, dan 1 mata selepas anda membetulkannya. Ulang untuk menukar 1 kepada 2.'),'sk-rule'));
 for(const k in skills){
  const mine=tasks.filter(t=>t.skill===k),n=mine.filter(t=>p.done[t.id]).length,d=el('details'),s=el('summary');d.dataset.skill=k;d.open=opened.has(k);
  s.append(el('b',pick(skills[k].name)),el('span',`${n} / ${mine.length}`));const bar=el('i');bar.style.setProperty('--k',n/mine.length);bar.setAttribute('aria-hidden','true');s.append(bar);
  d.append(s,el('p',pick(skills[k].why)));const ul=el('ul');
  for(const t of mine){const state=p.done[t.id],li=el('li',null,state||'open');li.append(el('b',pick(t.how)),el('span',state==='first'?pick('Right first time · 2 points|Betul pada cubaan pertama · 2 mata'):state?pick('Right after a correction · 1 point|Betul selepas pembetulan · 1 mata'):pick('Not yet|Belum')));
   if(state==='later')li.append(el('em',pick('Tip: |Petua: ')+pick(t.fix)));ul.append(li)}
  d.append(ul);box.append(d)
 }
 const row=el('div',null,'sk-row'),save=el('button',pick('Save as CSV|Simpan CSV'));save.dataset.csv='';
 save.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([skillCSV(p,learner.slot,pick)],{type:'text/csv;charset=utf-8'}));a.download=`POME-skills-${learner.slot}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);said='Saved. The file has a learner number and no name.|Disimpan. Fail ini ada nombor pelajar dan tiada nama.';draw()};row.append(save);
 if(sure){const yes=el('button',pick(`Yes, erase ${learnerText()}|Ya, padam ${learnerText()}`),'warn'),no=el('button',pick('Keep it|Jangan padam'));yes.dataset.yes='';yes.onclick=()=>{learner.clear();restart()};no.onclick=()=>{sure=false;draw();dlg.querySelector('[data-erase]').focus()};row.append(yes,no)}
 else{const erase=el('button',pick('Erase my progress|Padam kemajuan saya'));erase.dataset.erase='';erase.onclick=()=>{sure=true;draw();dlg.querySelector('[data-yes]').focus()};row.append(erase)}
 const out=el('p',sure?pick(`This erases all saved work of ${learnerText()} on this computer. Other learners keep theirs. It cannot be undone.|Ini memadam semua kerja ${learnerText()} pada komputer ini. Kerja pelajar lain kekal. Ia tidak boleh dibuat asal.`):said?pick(said):pick('Saved only on this computer. Class data is invented.|Disimpan pada komputer ini sahaja. Data kelas adalah rekaan.'),'sk-say');out.setAttribute('role','status');
 box.append(row,out);dlg.replaceChildren(head,box);dlg.setAttribute('aria-label',pick('My skills|Kemahiran saya'))
}
// Every part of the page reads its progress at the start, so a new learner starts a fresh page.
function restart(){try{tab.removeItem('pome-voyage')}catch{}location.reload()}
export function openSkills(from){
 if(!dlg){dlg=document.createElement('dialog');dlg.className='skills-dialog';dlg.dataset.noi18n='';document.body.append(dlg);
  dlg.addEventListener('close',()=>{sure=false;said='';opener?.focus({preventScroll:true})});dlg.addEventListener('keydown',e=>e.stopPropagation());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  addEventListener('pome-lang',()=>{if(dlg.open)draw()})}
 opener=from;draw();if(!dlg.open)dlg.showModal();dlg.querySelector('.sk-body').scrollTop=0;dlg.querySelector('[data-close]').focus()
}
export function skillsButton(){
 const b=document.createElement('button');b.dataset.noi18n='';b.dataset.skills='';b.setAttribute('aria-haspopup','dialog');const name=()=>b.textContent=pick('My skills|Kemahiran saya');name();addEventListener('pome-lang',name);b.onclick=()=>openSkills(b);return b
}
