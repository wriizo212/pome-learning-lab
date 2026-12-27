import {stationPanel} from './station.mjs?v=lab101';
import {base,at,size,handle} from './check-model.mjs?v=lab101';
import {count,checkCase,items,verdict,point,reasonOptions,scanTime,stampPose} from './check-state.mjs?v=lab55';
import {shuffleBag} from './bag.mjs?v=lab55';

const names={label:'Bottle label|Label botol',slip1:'Report slip 1|Slip laporan 1',slip2:'Report slip 2|Slip laporan 2',log:'Time log|Log masa'};
const why={code:'The sample code is different|Kod sampel berbeza',unit:'The unit is wrong|Unitnya salah',copy:'The same report appears twice|Laporan yang sama muncul dua kali',time:'It was printed before the sample arrived|Dicetak sebelum sampel diterima'};
const facts={
 label:t=>[t.label.code,`Taken ${t.label.taken}|Diambil ${t.label.taken}`],
 slip1:t=>[t.slip1.code,t.slip1.value+' '+t.slip1.unit,t.slip1.no+' · '+t.slip1.time],
 slip2:t=>[t.slip2.code,t.slip2.value+' '+t.slip2.unit,t.slip2.no+' · '+t.slip2.time],
 log:t=>[t.log.code,`Received ${t.log.received}|Diterima ${t.log.received}`,`${t.log.tests} tests|${t.log.tests} ujian`]
};

const arc=[.02,.03,0];
export function checkLesson(host){
 const {reception,quiet,exit,go,evidence,play}=host,model=reception.checker,st=stationPanel(host,'check','12  /  RECORD CHECK|12  /  SEMAK REKOD');
 const next=shuffleBag(count,Math.random,0),pose={},hold={at:[0,0,0],fit:reception.capFit,arc};
 let task,seen,scanning=null,t=0,stamping=false,pressed=false,choice='',tries=0;
 for(const k of items)st.spot('ck-card',names[k],['check-scan','check-point'],[at[k][0],base+at[k][1],0],[.155,.205],()=>st.phase==='check-scan'?scan(k):accuse(k));
 function table(){
  const grid=st.make('div',null,'ck-grid');st.body.replaceChildren(grid);
  grid.append(...items.map(k=>{
   const on=seen.has(k),b=st.make('button',null,'ck-row'+(on?' done':''));b.type='button';b.append(st.make('b',names[k]),...(on?facts[k](task):['Tap to scan|Ketik untuk imbas']).map(f=>st.make('span',f)));
   b.onclick=()=>st.phase==='check-scan'?scan(k):st.phase==='check-point'?accuse(k,b):0;b.disabled=!['check-scan','check-point'].includes(st.phase)||st.phase==='check-scan'&&on;return b
  }))
 }
 // She points down at the top edge, so her arm passes over the other records.
 const edge=k=>[at[k][0]+size[k][0]*.2,base+at[k][1]+size[k][1]/2+.009,-.017,'top'];
 const show=k=>{st.point(edge(k));st.stand(at[k][0]+.27)};
 function begin(){
  task=checkCase(next());seen=new Set();scanning=null;stamping=pressed=false;tries=0;choice='';model.reset(task);st.point(null);st.stand(.33);
  st.stage('check-scan','Scan four records|Imbas empat rekod');table();st.say(0);st.tell('0 / 4 scanned|0 / 4 diimbas')
 }
 function scan(k){if(st.phase!=='check-scan'||scanning||seen.has(k))return;scanning=k;t=0;model.lamp(k,'scan');play.sound.fx.click()}
 function scanned(){
  const k=scanning;scanning=null;seen.add(k);model.scan(null);model.lamp(k,'done');play.sound.fx.beep();
  if(seen.size<4){table();st.tell(`${seen.size} / 4 scanned|${seen.size} / 4 diimbas`);return}
  st.stage('check-point','Find the mismatch|Cari yang tidak sepadan');table();st.point(null);st.say(1);
  st.button('All four match|Keempat-empatnya sepadan',b=>accuse('none',b));st.tell('Tap the record that does not match.|Ketik rekod yang tidak sepadan.')
 }
 function accuse(k,b){
  if(st.phase!=='check-point')return;
  if(!point(task,k)){
   tries++;b??=st.body.firstChild.children[items.indexOf(k)];if(k!=='none')show(k);
   st.miss(b,2,k==='none'?'One of the four is different.|Satu daripada empat rekod ini berbeza.':task.fault?'This one agrees with the others.|Rekod ini sepadan dengan yang lain.':'Its details agree with the other three.|Butirannya sepadan dengan tiga yang lain.');return
  }
  if(!task.fault){st.right(5);decide();return}
  model.lamp(k,'bad');model.mark(k);show(k);st.right(3);st.stage('check-why','What is wrong?|Apakah yang salah?');table();
  for(const r of reasonOptions(task))st.button(why[r],b=>{if(r!==task.fault){tries++;st.miss(b,4);return}st.right(6);decide()})
 }
 function decide(){
  st.stage('check-decide','Your decision|Keputusan anda');table();st.point(null);st.stand(.33);
  const right=verdict(task);
  for(const [k,label] of [['accept','Accept the result|Terima keputusan'],['recheck','Ask for a check|Minta semakan']])
   st.button(label,b=>{if(k!==right){tries++;st.miss(b,9);return}choice=k;stamping=true;pressed=false;t=0;st.stage('check-stamp','Marking the note|Mengecap nota');table();st.right(k==='accept'?7:8)})
 }
 function finish(){
  stamping=false;st.stage('check-complete','Record checked|Rekod disemak');table();
  evidence.bench('check',{id:task.id,result:task.label.code+' · '+(choice==='accept'?'OK':task.fault),tries,prediction:''});
  st.tell('The four originals are unchanged. Your note is saved separately in the evidence book.|Empat rekod asal tidak berubah. Nota anda disimpan berasingan dalam buku bukti.');
  st.button('Check another record|Semak rekod lain',begin,'st-main');st.leave(()=>go('book'),exit)
 }
 return {
  open(){reception.settling(true);reception.column.stand.visible=false;st.stand(.33);st.show('12','RECORD CHECK|SEMAK REKOD','Record check|Semak rekod');st.repaint=()=>model.repaint();begin()},
  close(){scanning=null;stamping=false;model.scan(null);model.move({carry:0,lift:0});model.root.visible=false;st.hide();reception.settling(false)},
  update(dt,clock){
   const pace=dt*(quiet.matches?2:1);let active=null,share=0;
   if(scanning){t+=pace/scanTime;model.scan(scanning,t);if(t>=1)scanned()}
   if(stamping){
    t+=pace;stampPose(t,pose);const p=model.move(pose);hold.at[0]=p.x;hold.at[1]=base+p.y+handle;hold.at[2]=p.z;active=hold;share=pose.reach;
    if(pose.inked&&!pressed){pressed=true;model.press(choice);play.sound.fx.click()}
    if(pose.done){active=null;share=0;finish()}
   }
   st.attend(dt,clock,{hold:active,share,look:1})
  },
  resize:st.resize,get active(){return st.active},get phase(){return st.phase},pick:st.pick
 }
}
