import {stationPanel} from './station.mjs?v=lab101';
import {base,tubes,trays,slots,cardSize,level} from './flow-model.mjs?v=lab101';
import {count,flowCase,rule,ruleOptions} from './flow-state.mjs?v=lab55';
import {shuffleBag,rotate} from './bag.mjs?v=lab55';

const rules={yes:'Yes, both readings can be used|Ya, kedua-dua bacaan boleh digunakan',missing:'No, one reading is missing|Tidak, satu bacaan tiada',zero:'No, the inlet reading is zero|Tidak, bacaan masuk ialah sifar',unrelated:'No, they are not from one process|Tidak, bukan daripada satu proses'};
export function flowLesson(host){
 const {reception,quiet,exit,go,evidence}=host,model=reception.flow,st=stationPanel(host,'flow','13  /  IN AND OUT|13  /  MASUK DAN KELUAR');
 const next=shuffleBag(count,Math.random,0);let task,tries=0,placed=false;
 const near=[0,1].map(i=>st.spot('fl-card',i?'Second card|Kad kedua':'First card|Kad pertama',['flow-match'],[trays[i][0],base+trays[i][1],trays[i][2]],cardSize,()=>inlet(i)));
 const value=v=>v==null?'—':v+' mg O₂/L',tag=(c,i)=>!task.same?`Sample ${c.end}|Sampel ${c.end}`:c.end==='in'?`Pipe into basin ${task.basin}|Paip masuk ke tangki ${task.basin}`:`Pipe out of basin ${task.basin}|Paip keluar dari tangki ${task.basin}`;
 function table(){
  const box=st.make('div',null,'fl-data'),list=placed?[['In|Masuk',task.in],['Out|Keluar',task.out]]:task.cards.map((c,i)=>[tag(c,i),c.value]);
  for(const [k,v] of list){const d=st.make('div');d.append(st.make('span',k),st.make('strong',value(v)));box.append(d)}
  st.body.replaceChildren(box)
 }
 const facts=()=>task.id+' · '+(task.same?`${task.in} → ${task.out??'—'}`:'A | B');
 function begin(){
  task=flowCase(next());tries=0;placed=false;model.reset(task);st.point(null);st.stage('flow-match','Match the flow|Padankan aliran');table();st.say(0);
  task.cards.forEach((c,i)=>st.button(tag(c,i),b=>inlet(i,b)));st.button('The cards do not show this|Kad tidak menunjukkannya',b=>inlet(-1,b));
  st.tell('Tap the card taken before treatment.|Ketik kad yang diambil sebelum rawatan.')
 }
 function inlet(i,b){
  if(st.phase!=='flow-match')return;b??=st.menu.children[i];
  if(i!==task.inlet){tries++;st.miss(b,task.same?1:13);return}
  if(!task.same){st.right(12);complete('No percentage: two separate samples.|Tiada peratus: dua sampel berasingan.');return}
  placed=true;model.match(i);st.stage('flow-rule','Can we calculate?|Bolehkah kita mengira?');table();st.right(2);st.point([tubes[1]+.045,base+.2,-.012]);
  for(const r of rotate(ruleOptions(task),task.basin%3))st.button(rules[r],b=>{
   if(r!==rule(task)){tries++;st.miss(b,3);return}
   if(r==='yes')percent();else{st.right(r==='zero'?11:10);complete(r==='zero'?`Report both: in ${task.in}, out ${task.out} mg O₂/L.|Laporkan kedua-duanya: masuk ${task.in}, keluar ${task.out} mg O₂/L.`:'No percentage until the missing reading arrives.|Tiada peratus sehingga bacaan yang hilang diperoleh.')}
  })
 }
 function percent(){
  st.stage('flow-percent','Work out the change|Kira perubahan');table();st.right(4);const sum=st.make('div',null,'fl-sum');sum.append(st.make('span','(in − out) ÷ in × 100|(masuk − keluar) ÷ masuk × 100'),st.make('strong',`(${task.in} − ${task.out}) ÷ ${task.in} × 100`));st.body.append(sum);
  for(const n of task.options)st.button(String(n).replace('-','−')+'%',b=>{if(n!==task.percent){tries++;st.miss(b,5);return}explain()})
 }
 function explain(){
  const p=Math.abs(task.percent),up=task.percent<0;st.stage('flow-explain','Explain the result|Terangkan keputusan');table();st.right(up?9:6);
  st.point([tubes[1]+.045,base+Math.min(.27,level(task.out)),-.012]);
  const list=[[true,up?`COD rose by ${p}% in this practice process|COD meningkat ${p}% dalam proses latihan ini`:`COD fell by ${p}% in this practice process|COD berkurang ${p}% dalam proses latihan ini`],
   [false,up?`The basin removed ${p}% of the COD|Tangki ini menyingkirkan ${p}% COD`:'The water is now safe to discharge|Air ini kini selamat dilepaskan'],[false,up?'Every basin makes COD rise|Semua tangki meningkatkan COD':`Every basin removes ${p}%|Semua tangki menyingkirkan ${p}%`]];
  for(const [ok,t] of rotate(list,(task.basin+1)%3))st.button(t,b=>{if(!ok){tries++;st.miss(b,7);return}st.right(8);complete(`${up?'Increase':'Reduction'}: ${p}%.|${up?'Peningkatan':'Pengurangan'}: ${p}%.`)})
 }
 function complete(text){
  st.stage('flow-complete','Comparison finished|Perbandingan selesai');table();st.point(null);
  evidence.bench('flow',{id:task.id,result:facts()+(task.result.ok?' · '+task.percent+'%':' · '+rule(task)),tries,prediction:''});
  const [en,ms]=text.split('|');st.tell(`${en} Saved in the evidence book. Practice data only.|${ms} Disimpan dalam buku bukti. Data latihan sahaja.`);
  st.button('Try another pair|Cuba pasangan lain',begin,'st-main');st.leave(()=>go('book'),exit)
 }
 return {
  open(){reception.settling(true);reception.column.stand.visible=false;st.stand(.36);st.show('13','TREATMENT BOARD|PAPAN RAWATAN','Treatment comparison|Perbandingan rawatan');st.repaint=()=>model.repaint();begin()},
  close(){model.root.visible=false;st.hide();reception.settling(false)},
  update(dt,clock){model.update(dt,placed,quiet.matches);st.attend(dt,clock)},
  resize:st.resize,get active(){return st.active},get phase(){return st.phase},pick:st.pick
 }
}
