import {pick} from './words.mjs?v=lab101';
import {panelCover} from './guide-kit.mjs?v=lab58';
import {keep,tried} from './proof-card.mjs?v=lab118';
import {numberFace} from './route-shift.mjs?v=lab118';
import {riverBuild,VIEWS} from './river-build.mjs?v=lab102';
import {PLACES,CHART,CAUSES,SYSTEMS,SUPPORTS,CHANGE,START,TOTAL,STEPS,reasons,riverCase} from './river-case-state.mjs?v=lab98';
/*
 The big case, played in the ponds: take samples, test them, find the cause, choose a system
 and one thing to go with it, then watch a year pass. Every choice has its own ending.
*/
const NAMES=['Samples|Sampel','Test|Uji','Cause|Punca','Choice|Pilihan','Result|Akibat'];
const stepOf={sample:0,test:1,cause:2,choose:3,support:3,guess:3,year:4,end:4};
const num=n=>n.toLocaleString('en');
export function riverRescue({view,scene,visitor,play,camera,home,labels}){
 const frame=view.querySelector('.reactor-frame'),ui=document.createElement('section'),button=document.createElement('button');
 button.dataset.noi18n='';button.dataset.river='';button.setAttribute('aria-pressed','false');
 ui.className='guide river-case';ui.hidden=true;ui.dataset.noi18n='';ui.setAttribute('role','group');
 ui.innerHTML='<header><b></b><button data-close></button></header><div class="body" tabindex="-1"><ol class="rc-steps"></ol><p class="lead"></p><div class="rc-lab"></div><p class="ask"></p><p class="say" aria-live="polite"></p><nav></nav><small class="made"></small></div>';
 frame.append(ui);const q=s=>ui.querySelector(s),nav=q('nav'),cover=panelCover(ui,frame),fx=play.sound.fx,game=riverCase(),built=riverBuild({scene,number:numberFace});
 const order={};let note='',good=null,test=null,seenAt='',asked=false;
 // The answers keep one mixed order until the case starts again.
 const mixed=(name,n)=>order[name]||=(()=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a})();
 const add=(text,fn,{cls='',facts='',data={},colour=''}={})=>{const b=document.createElement('button');b.type='button';if(cls)b.className=cls;Object.assign(b.dataset,data);if(colour){const i=document.createElement('i');i.className='rc-dot';i.style.background=colour;b.append(i)}const s=document.createElement('span');s.textContent=pick(text);b.append(s);if(facts){const f=document.createElement('small');f.textContent=pick(facts);b.append(f)}b.onclick=fn;nav.append(b);return b};
 const bottle=(id,number)=>{const p=PLACES.find(x=>x.id===id),c=CHART.find(c=>p.cod<=c.max),d=document.createElement('figure');d.className='rc-bottle';d.style.setProperty('--water',c.color);d.innerHTML='<i aria-hidden="true"></i><figcaption></figcaption>';d.lastChild.textContent=pick(p.name);if(number){const b=document.createElement('b');b.textContent=num(p.cod)+' mg/L';d.lastChild.append(b)}return d};
 const row=(name,a,b,unit,better)=>{const r=document.createElement('div');r.className='rc-row'+(better?' '+better:'');for(const t of [pick(name),a+' → ',b,' '+unit])r.append(Object.assign(document.createElement('span'),{textContent:t}));return r};

 /* ---- the 3D picture for each step ---- */
 function stage(){
  const s=game.s,e=game.end,late=['year','end'].includes(s.page);built.show(!ui.hidden);if(ui.hidden)return;
  built.pin(s.page==='sample'?PLACES.map(p=>p.id).filter(id=>!s.taken.includes(id)):[]);
  built.bottle(['sample','test','cause'].includes(s.page)?s.taken:[]);
  const act=late?s.page==='end'?3:s.act:-1;
  built.build(act>=0?s.way:null,act>=0?s.support:null);
  built.river(act<1?'deep':act===1&&e.spill?'brown':act===1?'light':e.band);
  built.energy(act<1||!s.way?0:e.gas/2360*(act===1&&!e.fit?.5:1));
  const at=act===0&&s.way?'plant':act>0?'year':['test','cause'].includes(s.page)?'river':'all';if(at!==seenAt){seenAt=at;const v=VIEWS[at],w=frame.clientWidth/Math.max(1,frame.clientHeight);camera(w<1&&v.tall||{...v,dist:Math.min(34,v.dist*Math.max(1,1.25/w))})}
 }
 /* ---- the card ---- */
 function show(){
  button.textContent=pick('Big case: save the river|Kes besar: selamatkan sungai');ui.setAttribute('aria-label',button.textContent);
  if(ui.hidden)return;const s=game.s,e=game.end,lab=q('.rc-lab'),lead=q('.lead'),ask=q('.ask');
  q('header b').textContent=pick('Save the river|Selamatkan sungai');q('[data-close]').textContent=pick('Close|Tutup');nav.replaceChildren();lab.replaceChildren();lead.textContent=ask.textContent='';ui.dataset.page=s.page;
  q('.rc-steps').replaceChildren(...STEPS.map((_,i)=>{const li=document.createElement('li');li.textContent=pick(NAMES[i]);if(i<stepOf[s.page])li.className='past';if(i===stepOf[s.page]){li.className='now';li.setAttribute('aria-current','step')}return li}));
  if(s.page==='sample'){
   lead.textContent=pick('Fish are gone from the river beside the mill. People ask if the mill is the cause.|Ikan sudah hilang dari sungai di sebelah kilang. Penduduk bertanya adakah kilang puncanya.');
   ask.textContent=pick(`Choose three places to fill a bottle. ${s.taken.length} of 3 filled.|Pilih tiga tempat untuk mengisi botol. ${s.taken.length} daripada 3 sudah diisi.`);
   PLACES.forEach((p,i)=>{if(!s.taken.includes(p.id))add(p.name.split('|').map(t=>`${i+1} · ${t}`).join('|'),()=>sample(p.id),{data:{id:p.id}})})
  }
  if(s.page==='test'){
   test=PLACES.map(p=>p.id).filter(id=>s.taken.includes(id)&&!s.colour[id])[0];lab.className='rc-lab';for(const p of PLACES)if(s.taken.includes(p.id)){const b=bottle(p.id,!!s.colour[p.id]);if(p.id===test)b.classList.add('now');lab.append(b)}
   ask.textContent=pick('Which colour on the chart matches the marked bottle?|Warna manakah pada carta sepadan dengan botol yang ditanda?');CHART.forEach(c=>add(c.name,()=>match(c.id),{colour:c.color,data:{colour:c.id}}))
  }
  if(s.page==='cause'){for(const p of PLACES)if(s.taken.includes(p.id))lab.append(bottle(p.id,true));ask.textContent=pick('Where does the pollution join the river?|Di manakah pencemar masuk ke sungai?');for(const n of mixed('cause',3))add(CAUSES[n][0],()=>cause(n),{data:{n}})}
  if(s.page==='choose'){lead.textContent=pick('This mill has a small budget, wants energy and gets heavy storms.|Kilang ini mempunyai bajet kecil, mahukan tenaga dan sering dilanda ribut.');ask.textContent=pick('Choose a system.|Pilih satu sistem.');SYSTEMS.forEach(x=>add(x.name,()=>choose(x.id),{facts:x.facts,data:{way:x.id}}))}
  if(s.page==='support'){lead.textContent=pick(SYSTEMS[s.way].name)+'. '+pick(SYSTEMS[s.way].facts);ask.textContent=pick('Choose one thing to go with it.|Pilih satu perkara untuk menyokongnya.');SUPPORTS.forEach(x=>add(x.name,()=>support(x.id),{facts:x.facts,data:{support:x.id}}))}
  if(s.page==='guess'){lead.textContent=pick(SYSTEMS[s.way].name)+' + '+pick(SUPPORTS.find(x=>x.id===s.support).name).toLowerCase()+'.';ask.textContent=pick('One year passes, with one big storm. The river below the outlet will be…|Setahun berlalu, dengan satu ribut besar. Sungai selepas alur keluar akan menjadi…');CHANGE.forEach((t,n)=>add(t,()=>guess(n),{data:{n}}))}
  if(['support','guess'].includes(s.page))add('Back|Kembali',()=>{game.back();note='';good=null;fx.ui();show();focus()},{cls:'back'});
  if(s.page==='year'){
   ask.textContent=pick(['Month 1: the work is finished|Bulan 1: kerja siap','Month 9: a big storm|Bulan 9: ribut besar','One year later|Setahun kemudian'][s.act]);
   lead.textContent=pick([s.way?'The new plant stands beside the ponds. Look at the picture.|Loji baharu berdiri di sebelah kolam. Lihat gambar.':'The old sludge is out and the ponds work again.|Enap cemar lama sudah dikorek dan kolam berfungsi semula.',e.storm,['The river is cleaner than at the start.|Sungai lebih bersih daripada permulaan.','','The river is dirtier than at the start.|Sungai lebih kotor daripada permulaan.'][e.change]][s.act]);
   add(s.act<2?'Next|Seterusnya':'See the results|Lihat keputusan',next,{cls:'go'})
  }
  if(s.page==='end'){
   lead.textContent=pick(e.title);lab.append(row('COD in the river below|COD di sungai selepas alur',num(START.down),num(e.down),'mg/L',e.change===2?'worse':'better'),...(asked?[]:[row('Methane caught|Metana ditangkap','0',num(e.gas),pick('m³/day|m³/hari'),e.gas?'better':''),row('Water used again|Air diguna semula','0',num(e.water),pick('m³/day|m³/hari'),e.water?'better':'')]));
   if(!asked){const still=document.createElement('p');still.className='rc-still';const b=document.createElement('b');b.textContent=pick('Still a problem: |Masih menjadi masalah: ');still.append(b,pick(e.still));lab.append(still)}
   if(!asked&&!s.done)add('Next: the evidence|Seterusnya: bukti',()=>{asked=true;note='';good=null;fx.ui();show();focus()},{cls:'go'});
   else if(!s.done){ask.textContent=pick('Which sentence is evidence for your report?|Ayat manakah bukti untuk laporan anda?');for(const n of mixed('reason'+e.id,3))add(reasons(e)[n][0],()=>reason(n),{data:{n}})}
   else{ask.textContent=pick(`You were right first time in ${game.right} of ${TOTAL} answers. Endings seen: ${s.seen.length} of 6.|Anda betul pada cubaan pertama dalam ${game.right} daripada ${TOTAL} jawapan. Pengakhiran dilihat: ${s.seen.length} daripada 6.`);
    add('Choose differently|Pilih yang lain',()=>{game.other();asked=false;note='';good=null;fx.ui();show();stage();focus()},{cls:'go',data:{other:''}});add('Start again|Mula semula',()=>{game.restart();asked=false;for(const k in order)delete order[k];note='';good=null;fx.ui();show();stage();focus()},{data:{again:''}});add('Finish|Selesai',()=>close(),{data:{finish:''}})}
  }
  q('.say').textContent=note?pick(note):'';if(good===null)delete q('.say').dataset.good;else q('.say').dataset.good=good;
  q('.made').textContent=pick(s.page==='test'?'Colour gives a first idea. The COD test gives the number. Class data.|Warna memberi gambaran awal. Ujian COD memberi nombornya. Data rekaan untuk kelas.':'A teaching model with class data, not a forecast for a real mill.|Model pengajaran dengan data rekaan, bukan ramalan untuk kilang sebenar.');
  q('.body').scrollTop=0
 }
 const focus=()=>(nav.querySelector('.go')||nav.querySelector('button')||q('.body')).focus({preventScroll:true});
 function result(ok,text,move){if(ok===null)return;good=ok;note=text;ok?fx.success():fx.drop();show();if(ok||move){stage();focus()}else q('.say').scrollIntoView({block:'nearest'})}
 function sample(id){const p=PLACES.find(x=>x.id===id),ok=game.sample(id);if(ok)fx.pickup?.();result(ok,p.yes||p.no)}
 function match(c){const id=test,p=PLACES.find(x=>x.id===id),ok=game.match(id,c);result(ok,ok?`COD ${num(p.cod)} mg/L.|COD ${num(p.cod)} mg/L.`:'Hold the bottle beside the chart. Is it lighter or darker?|Bandingkan botol dengan carta. Adakah ia lebih cerah atau lebih gelap?')}
 const cause=n=>result(game.cause(n),CAUSES[n][2]);
 function choose(w){if(game.choose(w)){note='';good=null;fx.ui();show();focus()}}
 function support(x){if(game.support(x)){note='';good=null;fx.ui();show();focus()}}
 // The guess is answered by the picture, a year later.
 function guess(n){if(game.guess(n)===null)return;note='';good=null;fx.ui();show();stage();focus()}
 function next(){const s=game.s;if(!game.next())return;note='';good=null;if(s.page==='end'){const ok=s.guess===game.end.change;good=ok;note=ok?'Your prediction was right.|Ramalan anda tepat.':`You predicted “${CHANGE[s.guess].split('|')[0].toLowerCase()}”. Look at what happened in the storm.|Anda meramal “${CHANGE[s.guess].split('|')[1].toLowerCase()}”. Lihat apa yang berlaku semasa ribut.`;ok?fx.success():fx.drop()}else fx.ui();show();stage();focus()}
 function reason(n){const e=game.end,ok=game.reason(n);result(ok,reasons(e)[n][2]);if(ok)keep('river',game.right,TOTAL,tried('river')&&game.s.seen.length>1)}
 function open(){
  if(visitor.isWalking())visitor.setMode('orbit');view.dispatchEvent(new CustomEvent('guide-open',{detail:'river'}));
  view.querySelector('.play-talk:not([hidden]) .close')?.click();view.querySelector('.play-card:not([hidden]) .close')?.click();
  ui.hidden=false;view.classList.add('in-guide','in-river');labels(false);button.setAttribute('aria-pressed','true');frame.scrollIntoView({block:'center'});note='';good=null;seenAt='';show();stage();focus()
 }
 function close(back=true){if(ui.hidden)return;ui.hidden=true;stage();view.classList.remove('in-guide','in-river');labels(true);button.setAttribute('aria-pressed','false');if(back!==false){home();button.focus({preventScroll:true})}}
 button.onclick=()=>ui.hidden?open():close();q('[data-close]').onclick=()=>close();
 ui.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}});
 visitor.on('mode',m=>{if(m!=='orbit')close(false)});view.addEventListener('guide-open',e=>{if(e.detail!=='river')close(false)});
 addEventListener('pome-lang',show);show();
 // What the water, the gas and the weather do while the case is open. Same names as live-drive.
 const calm={pace:1,dirt:.45,murk:0,escape:1.5,storm:false,peak:1,fish:false};
 return{button,open,close,game,built,
  get active(){return !ui.hidden},get cover(){return cover.now},get now(){return calm},
  tap(ray){if(game.s.page!=='sample')return;const hit=ray.intersectObjects(built.pins.filter(p=>p.visible),false)[0];if(hit)sample(hit.object.userData.id)},
  // live: the picture of the sliders, used when the case is closed.
  drive(live,dt){
   if(ui.hidden)return live;
   const s=game.s,e=game.end,act=s.page==='end'?3:s.page==='year'?s.act:-1,k=1-Math.exp(-dt*1.6),to=(n,v)=>calm[n]+=(v-calm[n])*k;
   to('dirt',act<0?.45:s.way?-.5:e.fit||act<1?0:.7);to('escape',act<0?1.5:s.way?e.fit||s.way===2?.12:.55:1.2);to('murk',act>1&&e.band==='clear'?-.9:0);
   calm.storm=act===1;calm.peak=act===1&&e.spill?1:.62;calm.fish=act>1&&e.change===0&&e.band!=='deep';return calm
  },
  step(dt,t,eye){built.step(dt,t,eye)}}
}
