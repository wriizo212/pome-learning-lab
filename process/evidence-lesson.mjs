import {stationPanel} from './station.mjs?v=lab101';
import {rowPoint} from './evidence-model.mjs?v=lab101';
import {steps,units} from './evidence.mjs?v=lab55';
import {pick,comments} from './words.mjs?v=lab101';

const base=.598,number={settle:'08',light:'09',cod:'10'};
const names={settle:'Settled volume|Isi padu enapan',light:'Light through|Cahaya tembus',cod:'COD report|Laporan COD'};
export function evidenceLesson(host){
 const {ui,reception,quiet,exit,go,evidence}=host,book=reception.book;
 const st=stationPanel(host,'book','EVIDENCE BOOK  /  B|BUKU BUKTI  /  B');
 let at=0,tab='pairs',step='';
 const pairs=()=>evidence.data.pairs,record=()=>pairs()[at]??null;
 const focusRow=s=>{step=s;const [x,y,z]=rowPoint(steps.indexOf(s));st.point([x,base+y,z])};
 st.spot('bk-turn','Previous record|Rekod sebelumnya',['book'],[-.25,base+.2,.03],[.2,.27],()=>flip(-1));
 st.spot('bk-turn next','Next record|Rekod seterusnya',['book'],[-.02,base+.2,.03],[.2,.27],()=>flip(1));
 function status(){
  if(!evidence.saved)st.tell('This browser is not saving. Download the CSV before you leave.|Pelayar ini tidak dapat menyimpan. Muat turun CSV sebelum keluar.','warn');
  else if(evidence.notice){
   st.tell({repaired:'Part of an older record could not be read. A copy of the original was kept.|Sebahagian rekod lama tidak dapat dibaca. Salinan asalnya disimpan.',upgraded:'An older record was brought up to date.|Rekod lama telah dikemas kini.',trimmed:'Only the latest 60 pairs are kept.|Hanya 60 pasangan terkini disimpan.'}[evidence.notice],'warn');evidence.clearNotice()
  }else st.tell('Saved on this device only · practice data|Disimpan pada peranti ini sahaja · data latihan')
 }
 function flip(d){
  const n=pairs().length;if(n<2)return;const next=(at+d+n)%n;at=next;host.play.sound.fx.click();
  book.show(record(),{highlight:step,flip:quiet.matches?0:d});list();fit()
 }
 function card(s,r){
  const it=r.items[s],box=st.make('div',null,'bk-step'+(it?.done?' done':''));
  const title=st.make('button',null,'bk-row');title.type='button';title.append(st.make('i',number[s]),st.make('b',names[s]),st.make('span',it?.done?r.names.map((n,i)=>n+' '+it.values[i]).join(' · ')+' '+units[s]:'not done yet|belum dibuat'));
  title.onclick=()=>{focusRow(s);book.show(record(),{highlight:s});list()};title.setAttribute('aria-expanded',String(step===s));box.append(title);
  if(step===s){
   const more=st.make('div',null,'bk-more'),p=it?.prediction;
   if(s!=='light')more.append(st.make('span',p==null?'No prediction|Tiada ramalan':p==='none'?'Prediction: needed the report|Ramalan: perlu laporan':`Prediction: ${p} is lower|Ramalan: ${p} lebih rendah`));
   more.append(st.make('span',`Wrong tries: ${it?.tries??0}|Cubaan salah: ${it?.tries??0}`));
   if(comments[it?.comment])more.append(st.make('q',comments[it.comment]));box.append(more)
  }
  return box
 }
 function list(){
  st.body.replaceChildren();const {data}=evidence,score=evidence.score(),tabs=st.make('div',null,'bk-tabs');tabs.setAttribute('role','group');
  for(const [k,t,n] of [['pairs','Samples 08–10|Sampel 08–10',data.pairs.length],['tickets','Tickets 07|Tiket 07',data.tickets.length],['benches','11–14|11–14',data.benches.length]]){
   const b=st.make('button',t.split('|')[0]+' · '+n+'|'+t.split('|')[1]+' · '+n);b.type='button';b.setAttribute('aria-pressed',String(tab===k));b.onclick=()=>{tab=k;list();tabs.isConnected||st.body.querySelector('.bk-tabs [aria-pressed=true]')?.focus({preventScroll:true})};tabs.append(b)
  }
  st.body.append(tabs);
  if(tab==='pairs'){
   const r=record();
   if(!r)st.body.append(st.make('p','No sample pair yet.|Belum ada pasangan sampel.','bk-empty'));
   else{
    const top=st.make('div',null,'bk-head'),prev=st.make('button','‹'),next=st.make('button','›');prev.type=next.type='button';prev.onclick=()=>flip(-1);next.onclick=()=>flip(1);prev.disabled=next.disabled=pairs().length<2;
    st.text(prev,'Previous record|Rekod sebelumnya','aria-label');st.text(next,'Next record|Rekod seterusnya','aria-label');
    top.append(prev,st.make('strong',`${r.id} · ${r.names.join(' + ')}`),st.make('span',`${at+1} / ${pairs().length}`),next);st.body.append(top,...steps.map(s=>card(s,r)));
    st.body.append(st.make('p',`Different pairs finished: ${score.pairs} of ${score.of}|Pasangan berbeza siap: ${score.pairs} daripada ${score.of}`,'bk-score'))
   }
  }else if(tab==='tickets'){
   if(!data.tickets.length)st.body.append(st.make('p','No checked tickets yet. They stay separate from samples A to D.|Belum ada tiket disemak. Tiket diasingkan daripada sampel A hingga D.','bk-empty'));
   for(const t of data.tickets.slice().reverse()){const d=st.make('div',null,'bk-item'+(t.linked?' done':''));d.append(st.make('b',t.id),st.make('span',t.answer),st.make('em',t.linked?'Linked to a Field Shift ticket|Dipautkan dengan tiket Field Shift':'Practice ticket, not linked|Tiket latihan, tiada pautan'));st.body.append(d)}
  }else{
   if(!data.benches.length)st.body.append(st.make('p','Nothing from stations 11 to 14 yet.|Belum ada rekod dari stesen 11 hingga 14.','bk-empty'));
   const no={tune:'11',check:'12',flow:'13',viva:'14'};
   for(const b of data.benches.slice().reverse()){const d=st.make('div',null,'bk-item done');d.append(st.make('b',no[b.kind]+' · '+b.id),st.make('span',b.result),st.make('em',`Wrong tries: ${b.tries} · Runs: ${b.runs}|Cubaan salah: ${b.tries} · Ulangan: ${b.runs}`));st.body.append(d)}
  }
 }
 function download(){
  const url=URL.createObjectURL(new Blob([evidence.csv(k=>comments[k]?pick(comments[k]):k)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download='POME-evidence-book.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  st.tell('CSV downloaded.|CSV dimuat turun.')
 }
 function main(line){
  st.stage('book','Evidence book|Buku bukti');list();status();
  const open=evidence.unfinished();
  if(open){const next=evidence.nextStep(open);st.button(`Continue ${open.id} at ${number[next]}|Sambung ${open.id} di ${number[next]}`,()=>host.resume(open.id),'st-main')}
  st.button(open?'Start 08 with a new pair|Mula 08 dengan pasangan baharu':'Start at 08|Mula di 08',()=>go('settle'),open?'':'st-main');
  const more=st.make('div',null,'st-grid');st.menu.append(more);
  for(const [k,t] of [['tune','11 · Calibration|11 · Penentukuran'],['check','12 · Check records|12 · Semak rekod'],['flow','13 · In and out|13 · Masuk dan keluar'],['viva','14 · Talk with Nadia|14 · Viva Nadia']])more.append(st.button(t,()=>go(k)));
  const tools=st.make('div',null,'st-grid');st.menu.append(tools);
  tools.append(st.button('Download CSV|Muat turun CSV',download,'quiet'),st.button('Delete practice|Padam latihan',ask,'quiet'));
  if(line!=null)st.say(line)
 }
 function ask(){
  const n=pairs().length+evidence.data.benches.length+evidence.data.tickets.filter(t=>!t.linked).length;
  if(!n){st.tell('There is nothing to delete.|Tiada apa-apa untuk dipadam.');return}
  st.stage('book-clear','Delete practice records?|Padam rekod latihan?');st.body.replaceChildren();
  st.tell(`${n} practice records will be removed from this device. This cannot be undone. Field Shift tickets stay.|${n} rekod latihan akan dipadam daripada peranti ini. Tindakan ini tidak boleh dibatalkan. Tiket Field Shift kekal.`,'warn');
  st.button('Keep my records|Simpan rekod saya',()=>main(),'st-main').focus({preventScroll:true});
  st.button('Yes, delete them|Ya, padam',()=>{evidence.clearPractice();at=0;step='';st.point(null);book.show(null);main(3)},'danger')
 }
 function fit(){if(step)focusRow(step)}
 return {
  open(){
   evidence.refresh();tab='pairs';step='';at=Math.max(0,pairs().length-1);const u=evidence.unfinished();if(u)at=pairs().indexOf(u);
   // Asked for one pair: open the book at its page.
   const want=evidence.current;if(want){const k=pairs().findIndex(p=>p.id===want.id);if(k>=0)at=k;evidence.leave()}
   reception.settling(true);reception.column.stand.visible=false;book.root.visible=true;book.show(record());st.stand(.36);
   st.show('07–14','EVIDENCE|BUKTI','Evidence book|Buku bukti');st.repaint=()=>{book.stop();book.show(record(),{highlight:step});list()};
   main(!pairs().length?2:u?1:0)
  },
  close(){book.stop();book.root.visible=false;st.hide();reception.settling(false)},
  update(dt,clock){book.step(dt,quiet.matches);st.attend(dt,clock)},
  resize:st.resize,get active(){return st.active},get phase(){return st.phase},pick:st.pick
 }
}
