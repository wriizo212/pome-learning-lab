import {stationPanel} from './station.mjs?v=lab101';
import {base,knobAt,bandPoint,port,parks,capHeight} from './tune-model.mjs?v=lab101';
import {count,tuneCase,reading,judge,within,gapOptions,needle,turn,tolerance,trimLimit,clampTrim,direction} from './tune-state.mjs?v=lab55';
import {shuffleBag} from './bag.mjs?v=lab55';
import {ease} from './bench-kit.mjs?v=lab55';

const carryTime=1.7,arc=[.03,.05,0];
export function tuneLesson(host){
 const {reception,quiet,exit,go,evidence,play}=host,model=reception.tuner,st=stationPanel(host,'tune','11  /  CALIBRATION|11  /  PENENTUKURAN');
 const next=shuffleBag(count,Math.random,0),dial={value:0,speed:0};
 let task,trim=0,load='',guess='',tries=0,moving=null,light=0,glow=0,shown=null,moved=false;
 const line=st.make('div',null,'st-reading'),label=st.make('span','Control label|Label kawalan'),want=st.make('strong','—'),meter=st.make('span','Needle|Jarum'),got=st.make('strong','—'),band=st.make('span','Allowed|Dibenarkan'),limit=st.make('strong','± '+tolerance);
 for(const [a,b] of [[label,want],[meter,got],[band,limit]]){const d=st.make('div');d.append(a,b);line.append(d)}
 const track=st.make('label',null,'st-track'),range=document.createElement('input');range.type='range';range.min=-trimLimit;range.max=trimLimit;range.step=1;
 const caption=st.make('span','Trim knob|Tombol laras'),output=st.make('output','0');track.append(caption,output,range);st.text(range,'Trim knob|Tombol laras','aria-label');
 const nudge=st.make('div',null,'st-nudge'),less=st.make('button','− 1'),more=st.make('button','+ 1');less.type=more.type='button';less.onclick=()=>set(trim-1);more.onclick=()=>set(trim+1);nudge.append(less,more);
 st.text(less,'Turn down one step|Turunkan satu langkah','aria-label');st.text(more,'Turn up one step|Naikkan satu langkah','aria-label');
 // In place from the start, so their first paint is rehearsed while the plant loads.
 st.keep(line,track,nudge);st.body.append(line,track,nudge);
 // The knob in the model is a slider: drag round it, or use the arrow keys.
 const grip=st.spot('tn-knob','Trim knob. Drag round it or use the arrow keys.|Tombol laras. Seret mengelilinginya atau guna kekunci anak panah.',['tune-adjust'],[knobAt[0],base+knobAt[1],knobAt[2]+.028],[.13,.13]),el=grip.el;
 el.setAttribute('role','slider');el.setAttribute('aria-valuemin',-trimLimit);el.setAttribute('aria-valuemax',trimLimit);
 let last=0,part=0,box=null;const at=e=>Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2);
 el.onpointerdown=e=>{e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);box=el.getBoundingClientRect();last=at(e);part=trim};
 el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId))return;const a=at(e);part=Math.max(-trimLimit,Math.min(trimLimit,part+turn(last,a)));last=a;set(part)};
 const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5};
 el.onkeydown=e=>{const d=step[e.key];if(!d)return;e.preventDefault();e.stopPropagation();set(trim+d)};
 range.oninput=()=>set(+range.value);range.onkeydown=e=>{if(step[e.key])e.stopPropagation()};
 function set(v){
  v=clampTrim(v);if(st.phase!=='tune-adjust'||v===trim)return;trim=v;moved=true;play.sound.fx.click();
  range.value=trim;output.textContent=(trim>0?'+':'')+trim;el.setAttribute('aria-valuenow',trim);if(st.menu.querySelector('.miss')){st.menu.querySelector('.miss').classList.remove('miss');st.tell('');rest()}
 }
 // Step in to point at the dial, and back so the knob stays in view.
 const show=()=>{st.stand(.2);st.point(bandPoint)},rest=()=>{st.stand(.36);st.point(null)};
 const target=()=>load==='second'?task.second:load==='control'?task.control:0;
 function table(){want.textContent=load?target():'0';st.text(label,load?'Control label|Label kawalan':'Beam blocked|Cahaya dihalang')}
 function begin(){
  task=tuneCase(next());trim=0;load='';tries=0;guess='';moving=null;light=glow=0;moved=false;shown=null;dial.value=task.error;dial.speed=0;
  range.value=0;output.textContent='0';el.setAttribute('aria-valuenow',0);model.reset(task,0);st.body.replaceChildren(line);table();
  st.stage('tune-predict','Predict the reading|Ramalkan bacaan');st.say(0);rest();
  for(const [k,t] of [['high',`Above ${task.control}|Lebih daripada ${task.control}`],['inside',`Within ±${tolerance} of ${task.control}|Dalam ±${tolerance} daripada ${task.control}`],['low',`Below ${task.control}|Kurang daripada ${task.control}`]])
   st.button(t,()=>{guess=k;carry([{i:0,out:false,then:'control'}],reveal)});
  st.tell('Your prediction is not scored.|Ramalan anda tidak diberi markah.')
 }
 function carry(list,then){st.stage('tune-moving','Loading the control|Memasukkan kawalan');if(list[0].out===false&&!load)st.say(1);rest();st.stand(.2);moving={list,at:0,t:0,then}}
 function reveal(){
  const real=direction(task.error);model.dial(task.control);st.stage('tune-reveal','What did the needle do?|Apa yang berlaku pada jarum?');
  st[guess===real?'right':'miss'](...(guess===real?[2]:[null,3]));
  show();st.tell(`Label ${task.control}. Needle ${task.control+task.error}.|Label ${task.control}. Jarum ${task.control+task.error}.`);
  st.button('Adjust the meter|Laras meter',adjust,'st-main')
 }
 function adjust(){
  st.stage('tune-adjust','Set the meter|Laras meter');st.body.replaceChildren(line,track,nudge);rest();st.say(4);
  st.button('Check the needle|Semak jarum',b=>{
   const j=judge(task,trim);
   if(j!=='ok'){tries++;show();st.miss(b,5,j==='lower'?'It reads too high. Turn the knob down.|Bacaan terlalu tinggi. Pusing tombol ke bawah.':'It reads too low. Turn the knob up.|Bacaan terlalu rendah. Pusing tombol ke atas.');return}
   st.right(moved?6:10);const settled=moved;st.stage('tune-inside','Inside the band|Dalam jalur');st.body.replaceChildren(line);
   st.tell(settled?'':'No adjustment was needed.|Pelarasan tidak diperlukan.');
   st.button('Load a second control|Masukkan kawalan kedua',()=>carry([{i:0,out:true,then:''},{i:1,out:false,then:'second'}],second),'st-main')
  },'st-main');
  st.tell(`Drag the knob, use − and +, or press the arrow keys.|Seret tombol, guna − dan +, atau tekan anak panah.`)
 }
 function second(){
  model.dial(task.second);st.stage('tune-gap','Check a second control|Semak kawalan kedua');st.say(7);show();
  const gap=Math.abs(task.error+trim);
  for(const n of gapOptions(task,trim))st.button(`${n} ${n===1?"unit":"units"}|${n} unit`,b=>{if(n!==gap){tries++;st.miss(b,9);return}finish(gap)})
 }
 function finish(gap){
  if(!within(task,trim))return;
  st.stage('tune-complete','Meter checked|Meter disemak');st.right(8);rest();
  const result=`${task.second+task.error+trim} / ${task.second} · ±${gap}`;
  evidence.bench('tune',{id:task.id,result,tries,prediction:guess});
  st.tell(`Second control: label ${task.second}, needle ${task.second+task.error+trim}, difference ${gap}. Saved in the evidence book.|Kawalan kedua: label ${task.second}, jarum ${task.second+task.error+trim}, beza ${gap}. Disimpan dalam buku bukti.`);
  st.button('Try another meter|Cuba meter lain',begin,'st-main');st.leave(()=>go('book'),exit)
 }
 const hold={at:[0,0,0],fit:reception.capFit,arc};
 return {
  open(){reception.settling(true);reception.column.stand.visible=false;st.stand(.36);st.show('11','VIRTUAL CALIBRATION|PENENTUKURAN MAYA','Virtual calibration|Penentukuran maya');st.repaint=()=>{model.words(task);model.dial(load==='second'?task.second:st.phase==='tune-predict'||st.phase==='tune-moving'?0:task.control);table()};begin()},
  close(){moving=null;model.root.visible=false;model.carry(0,0);model.carry(1,0);st.hide();reception.settling(false)},
  update(dt,clock){
   let share=0,active=null;
   if(moving){
    moving.t+=dt*(quiet.matches?2:1)/carryTime;const job=moving.list[moving.at],t=Math.min(1,moving.t),k=(t-.24)/.52,f=job.out?1-k:k;
    share=ease(t/.22)*ease((1-t)/.22);const p=model.carry(job.i,Math.max(0,Math.min(1,f)));hold.at[0]=p.x;hold.at[1]=base+p.y+capHeight;hold.at[2]=p.z;active=hold;
    if(job.out&&t>.24&&load){load='';model.dial(0);table()}if(!job.out&&t>.76&&load!==job.then){load=job.then;play.sound.fx.beep();table()}
    if(t>=1){moving.at++;moving.t=0;if(moving.at>=moving.list.length){const then=moving.then;moving=null;active=null;share=0;then()}}
   }
   light+=((load?1:0)-light)*(1-Math.exp(-dt*8));
   needle(dial,reading(task,load,trim),dt,quiet.matches?40:9);
   glow+=((st.phase==='tune-adjust'?1:0)-glow)*(1-Math.exp(-dt*8));model.guide(glow*(quiet.matches?.8:.66+.22*Math.sin(clock*4)));
   model.set({needle:dial.value,trim,power:light});const n=Math.round(dial.value);if(n!==shown){got.textContent=shown=n}
   st.attend(dt,clock,{hold:active,share,look:1})
  },
  resize:st.resize,get active(){return st.active},get phase(){return st.phase},pick:st.pick
 }
}
