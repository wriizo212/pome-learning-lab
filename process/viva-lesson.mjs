import {stationPanel} from './station.mjs?v=lab101';
import {rowPoint} from './evidence-model.mjs?v=lab101';
import {steps} from './evidence.mjs?v=lab55';
import {createViva,pairs,topicNames} from './viva-state.mjs?v=lab55';

const base=.598,row={predict:'cod',read:'light',limit:'cod'},number={settle:'08',light:'09',cod:'10'};
export function vivaLesson(host){
 const {reception,quiet,exit,go,evidence}=host,book=reception.book,st=stationPanel(host,'viva','14  /  VIVA|14  /  VIVA');
 let viva,shown=-1,last='';
 // The book needs the same shape for an example and for a saved record.
 const view=e=>{const r=e.real?evidence.data.pairs.find(p=>p.id===e.id):null;return r??{id:null,names:e.names,real:false,items:Object.fromEntries(steps.map(s=>[s,{values:e.values[s],done:true,tries:0,prediction:null}]))}};
 const dots=()=>{const d=st.make('div',null,'vv-dots');viva.list.forEach((q,i)=>{const r=viva.results[i];d.append(st.make('i',null,r?r.clear?'ok':'again':i===viva.index?'now':''))});return d};
 const point=q=>{const [x,y,z]=rowPoint(steps.indexOf(row[q.topic]));st.point([x,base+y,z])};
 function source(e){
  const d=st.make('div',null,'vv-source'+(e.real?'':' sample'));d.append(st.make('b',e.real?e.id:'EXAMPLE|CONTOH'),st.make('span',e.real?`Your record · ${e.names.join(' + ')}|Rekod anda · ${e.names.join(' + ')}`:`${e.names.join(' + ')} · not your result|${e.names.join(' + ')} · bukan keputusan anda`));return d
 }
 st.body.append(...createViva().evidence.map(source));
 function show(q,flip){
  const n=Math.floor(viva.index/3),e=viva.evidence[n];
  if(n!==shown||flip){book.show(view(e),{highlight:row[q.topic],flip:shown>=0&&n!==shown&&!quiet.matches?1:0});shown=n}else book.show(view(e),{highlight:row[q.topic]});
  return e
 }
 function intro(){
  viva=createViva(pairs.map(p=>evidence.latest(p)));shown=-1;st.point(null);
  st.stage('viva-intro','Talk with Nadia|Berbincang dengan Nadia');const missing=viva.evidence.filter(e=>!e.real);
  book.show(view(viva.evidence[0]));shown=0;st.body.replaceChildren(...viva.evidence.map(source));st.say(0);
  st.button('Start, 6 questions|Mula, 6 soalan',()=>ask(),'st-main');
  if(missing.length)st.button('Finish my own pairs first|Siapkan pasangan saya dahulu',()=>host.pair(missing[0].names));
  st.button('Back to lab|Kembali ke makmal',exit);
  st.tell(missing.length?'An example is used where your record is not finished. It is always labelled.|Contoh digunakan jika rekod anda belum siap. Ia sentiasa dilabel.':'Both pairs come from your own records.|Kedua-dua pasangan daripada rekod anda sendiri.')
 }
 function ask(){
  const q=viva.question;if(!q){summary();return}
  const e=show(q),first=viva.index%3===0&&!e.real&&last!==e.names.join('');
  st.stage('viva-ask',topicNames[q.topic]);st.body.replaceChildren(dots(),source(e));
  if(first){
   last=e.names.join('');st.say(1);st.point(null);st.button('Show me the example|Tunjukkan contoh',ask,'st-main');return
  }
  st.say(q.line);point(q);
  q.options.forEach((o,i)=>st.button(o.text,b=>reply(i,b)));if(q.note)st.tell(q.note)
 }
 function reply(i,b){
  const r=viva.answer(i);if(!r)return;
  if(r.state==='hint'){b.disabled=true;st.miss(b,r.line,r.why||undefined);if(r.level===2)point(r.question);return}
  st.stage('viva-why',r.state==='right'?'That fits the evidence|Itu sepadan dengan bukti':'Here is why|Ini sebabnya');st.body.replaceChildren(dots(),source(viva.evidence[pairs.findIndex(p=>p.join('')===r.question.names.join(''))]));
  if(r.state==='right')st.right(8);else st.miss(null,r.line);
  point(r.question);st.tell(r.question.explain);st.button(viva.done?'See my summary|Lihat rumusan saya':'Next question|Soalan seterusnya',ask,'st-main').focus({preventScroll:true})
 }
 function summary(){
  const s=viva.summary(),ok=!s.again.length;st.stage('viva-complete','Your summary|Rumusan anda');st.point(null);
  const box=st.make('div',null,'vv-summary'),score=st.make('strong',`${s.clear} of ${s.of} explained clearly|${s.clear} daripada ${s.of} diterangkan dengan jelas`);box.append(dots(),score);
  if(s.strong.length){box.append(st.make('small','Strengths|Kekuatan'));for(const t of s.strong)box.append(st.make('span',topicNames[t],'good'))}
  if(!ok)box.append(st.make('small','Try these again|Ulang yang ini'));st.body.replaceChildren(box);
  for(const a of s.again)st.button(`${number[a.station]} · Samples ${a.names.join(' and ')}|${number[a.station]} · Sampel ${a.names.join(' dan ')}`,()=>go(a.station,a.names),'st-main');
  st[ok?'right':'miss'](...(ok?[14]:[null,15]));
  evidence.bench('viva',{id:'V-01',result:`${s.clear}/${s.of}`,tries:viva.results.reduce((n,r)=>n+(r.clear&&!r.tries?0:r.tries),0),prediction:''},true);
  const real=viva.evidence.filter(e=>e.real).length;
  st.tell(real===2?'Based on your own records.|Berdasarkan rekod anda sendiri.':`${real} of 2 pairs were your own. The rest was an example.|${real} daripada 2 pasangan ialah rekod anda. Selebihnya contoh.`);
  st.button('Talk again|Bincang semula',intro,ok?'st-main':'');st.leave(()=>go('book'),exit)
 }
 return {
  open(){evidence.refresh();last='';reception.settling(true);reception.column.stand.visible=false;book.root.visible=true;st.stand(.36);st.show('14','TALK WITH NADIA|VIVA BERSAMA NADIA','Talk with Nadia|Viva bersama Nadia');st.repaint=()=>{book.stop();book.repaint()};intro()},
  close(){book.stop();book.root.visible=false;st.hide();reception.settling(false)},
  update(dt,clock){book.step(dt,quiet.matches);st.attend(dt,clock)},
  resize:st.resize,get active(){return st.active},get phase(){return st.phase},pick:st.pick
 }
}
