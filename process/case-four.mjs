import {pick} from './words.mjs?v=lab101';
import {store} from './learner.mjs?v=lab118';
import {keep,tried} from './proof-card.mjs?v=lab118';
import {printPage} from './print.mjs?v=lab118';
import {ASK,START,DAYS,WAYS} from './river-days.mjs?v=lab104';
import {ACTS,PLACES,CAUSE,BRIEF,FACTS,CHOICES,REASONS,CONDITIONS,EXPECT,STILL,VERDICT,TOTAL,why,result,returned,caseFour,fresh,reportPage,writeCase} from './case-four-state.mjs?v=lab104';
/*
 The four-part case, told with the 3D river of "The river over 14 days". The river belongs to
 river-time.mjs; this file only decides what is asked, what may be pressed and when the days pass.
*/
const PIC={ponds:'compare-ponds',uasb:'compare-uasb',integrated:'compare-full'},wayName=id=>WAYS.find(w=>w.id===id).name;
export function caseLesson({S,card,view,el,press,go,apply,redraw,focusAt,ended}){
 let game=caseFour(fresh()),reading=false,again=tried('case');const order={};
 const mixed=(k,n)=>order[k]||=(()=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a})();
 const paper=el('section','cf-paper');paper.hidden=true;paper.setAttribute('role','region');view.append(paper);
 const say=(cls,text)=>el('p',cls,text),answers=(label,cls='')=>{const d=el('div','mill-answers '+cls);d.setAttribute('role','group');d.setAttribute('aria-label',pick(label));return d};
 const steps=()=>{const ol=el('ol','cf-steps');ACTS.forEach((a,i)=>{const li=el('li',i<game.s.act?'past':i===game.s.act?'now':''),b=el('b');b.textContent=i<game.s.act?'✓':a.n;li.append(b,el('span','',a.name));if(i===game.s.act)li.setAttribute('aria-current','step');ol.append(li)});return ol};
 const why_=(good,text)=>{const p=say('mill-why rt-verdict'+(good?'':' poor'),text);p.tabIndex=-1;p.setAttribute('role','status');return p};
 const both=(a,b)=>a.split('|').map((t,i)=>t+b.split('|')[i]).join('|');
 function begin(){Object.assign(S,{stage:0,way:null,ways:[],day:0,limit:0,playing:false,next:null});apply(true)}
 function draw(focus){
  const s=game.s,body=el('div','mill-body'),nav=el('nav'),tell=[];let title='';
  // The river the learner chose comes first; the report is opened over it.
  if(s.page!=='end')reading=false;paper.hidden=!reading;view.classList.toggle('cf-done',!paper.hidden);
  if(s.act===0){
   const q=ASK[0],list=answers(q.q),told=s.said!==null;title='What happens to the fish?|Apa yang berlaku kepada ikan?';
   if(!told)tell.push(say('mill-say','This river has 12 fish. A palm oil mill upstream now lets out POME that is not treated.|Sungai ini ada 12 ikan. Sebuah kilang sawit di hulu kini melepaskan POME yang tidak dirawat.'));
   tell.push(say('mill-say mill-question',q.q));for(const k of mixed('first',3)){const over=told&&!S.playing,b=press(over?k===0?'right':k===s.said?'wrong':'':told&&k===s.said?'mine':'',q.a[k],()=>{game.predict(k);S.limit=START;draw();go(0,START,()=>draw(true))});b.disabled=told;list.append(b)}tell.push(list);
   if(told&&!S.playing&&S.day>=START-.01){tell.push(why_(s.said===0,both(s.said===0?'You were right. |Ramalan anda betul. ':'The river shows something else. |Sungai menunjukkan sesuatu yang lain. ',q.why)));nav.append(press('primary','Next: find the cause|Seterusnya: cari punca',()=>{game.search();draw(true)}))}
   else if(!told)nav.append(say('mill-hint','Choose what you think. Then three days pass.|Pilih apa yang anda fikir. Kemudian tiga hari berlalu.'))
  }
  if(s.act===1){
   title='Where does the waste come from?|Dari mana datangnya sisa?';
   if(s.page==='sample')tell.push(say('mill-say','People blame the mill. A good investigator tests first. Take a sample at each place.|Penduduk menyalahkan kilang. Penyiasat yang baik menguji dahulu. Ambil sampel di setiap tempat.'));
   const grid=el('div','cf-samples');for(const p of PLACES){const got=s.taken.includes(p.id),b=press('cf-sample'+(got?' got':''),'',()=>{focusAt(p.spot);game.sample(p.id);draw();(card.querySelector('.cf-sample:not(:disabled)')||card.querySelector('.mill-question+.mill-answers button'))?.focus({preventScroll:true})}),i=el('i'),t=el('span','',p.name);
    i.setAttribute('aria-hidden','true');i.style.setProperty('--water',got?p.cod()>9999?'#4a2a12':p.cod()>500?'#8a5a2a':'#8fd0c2':'transparent');b.append(i,t,el('small','',got?`COD ${p.cod().toLocaleString('en')} mg/L`:'Take a sample|Ambil sampel'));b.disabled=got;grid.append(b)}tell.push(grid);
   if(s.page==='cause'){const list=answers(CAUSE.q),done=s.cause.includes(0),last=s.cause.at(-1);tell.push(say('mill-say mill-question',CAUSE.q));for(const k of mixed('cause',3)){const b=press(done&&k===0?'right':s.cause.includes(k)?'wrong':'',CAUSE.a[k][0],()=>{game.cause(k);draw(true)});b.disabled=done||s.cause.includes(k);list.append(b)}tell.push(list);
    if(last!==undefined)tell.push(why_(last===0,CAUSE.a[last][1]));if(done)nav.append(press('primary','Next: choose a treatment|Seterusnya: pilih rawatan',()=>{game.decide();focusAt(null);draw(true)}))}
   if(!nav.children.length)nav.append(say('mill-hint',s.page==='sample'?`${s.taken.length} of 3 samples taken.|${s.taken.length} daripada 3 sampel diambil.`:'Compare the three numbers.|Bandingkan tiga nombor itu.'))
  }
  if(s.act===2){
   title=s.page==='way'?'Choose a treatment|Pilih satu rawatan':s.page==='reasons'?'Give two reasons|Beri dua sebab':'Set one condition|Tetapkan satu syarat';
   if(s.page==='way'){tell.push(say('mill-say',BRIEF));const list=answers(title,'cf-ways');for(const id of CHOICES){const b=press('','',()=>{game.choose(id);draw(true)}),im=el('img'),t=el('span');im.src=`./${PIC[id]}.webp`;im.alt='';im.width=160;im.height=90;t.append(el('b','',wayName(id)),el('small','',FACTS[id]));b.dataset.way=id;b.append(im,t);if(s.seen.includes(id))t.append(el('em','','Tried|Sudah dicuba'));list.append(b)}tell.push(list);nav.append(say('mill-hint','Your choice decides what happens to the river.|Pilihan anda menentukan apa yang berlaku kepada sungai.'))}
   else tell.push(say('mill-say cf-chosen',both('Your choice: |Pilihan anda: ',wayName(s.way))));
   if(s.page==='reasons'){
    const q='Which two reasons are true for your choice?|Dua sebab manakah benar untuk pilihan anda?',list=answers(q);tell.push(say('mill-say mill-question',q));
    REASONS.forEach(r=>{const on=s.reasons.includes(r.id),ok=r.true.includes(s.way),b=press(s.told&&on?ok?'right':'wrong':'',r.name,()=>{game.reason(r.id);draw();card.querySelector(`[data-reason=${r.id}]`)?.focus({preventScroll:true})});b.dataset.reason=r.id;b.setAttribute('aria-pressed',String(on));b.disabled=s.told||!on&&s.reasons.length>1;list.append(b)});tell.push(list);
    if(!s.told){const b=press('primary','Check my reasons|Semak sebab saya',()=>{game.check();draw(true)});b.disabled=s.reasons.length!==2;nav.append(b)}
    else if(game.wrong.length){tell.push(why_(false,game.wrong.map(r=>r.no).reduce((a,b)=>both(a,b.split('|').map(t=>' '+t).join('|')))));nav.append(press('primary','Choose again|Pilih semula',()=>{game.again();draw(true)}))}
    else{tell.push(why_(true,'Both reasons are true for this treatment.|Kedua-dua sebab benar untuk rawatan ini.'));nav.append(press('primary','Next: one condition|Seterusnya: satu syarat',()=>{game.toCondition();draw(true)}))}
   }
   if(s.page==='condition'){
    const q='What must the mill also do?|Apakah lagi yang kilang mesti buat?',list=answers(q);tell.push(say('mill-say mill-question',q));for(const c of CONDITIONS){const b=press('','',()=>{game.condition(c.id);draw(true)}),t=el('span','',c.name);b.append(t,el('small','',c.facts));b.setAttribute('aria-pressed',String(s.condition===c.id));list.append(b)}tell.push(list);
    if(s.condition){const [a,b]=why(s.way,s.condition);tell.push(why_(a.startsWith('A good'),both(a,b)));nav.append(press('primary','Next: start the treatment|Seterusnya: mulakan rawatan',()=>{game.toEffect();Object.assign(S,{way:s.way,day:START,limit:START});if(!S.ways.includes(s.way))S.ways.push(s.way);apply(false);draw(true)}))}
    else nav.append(say('mill-hint','No treatment works by itself.|Tiada rawatan berfungsi dengan sendirinya.'))
   }
  }
  if(s.act===3){
   title=s.page==='expect'?'What will your choice do?|Apakah kesan pilihan anda?':s.page==='watch'?'Eleven days pass|Sebelas hari berlalu':VERDICT[result(s.way).level];
   tell.push(say('mill-say cf-chosen',both('Your choice: |Pilihan anda: ',wayName(s.way))));
   if(s.page!=='end'){const list=answers(EXPECT.q);tell.push(say('mill-say mill-question',EXPECT.q));for(const a of EXPECT.a){const b=press(s.expect===a.id?'mine':'',a.name,()=>{game.expect(a.id);S.limit=DAYS;draw();go(START,DAYS,()=>{game.arrived();if(s.seen.length===1)keep('case',s.right,TOTAL,again);again=true;writeCase(store,s);draw(true)})});b.disabled=s.page==='watch';list.append(b)}tell.push(list);nav.append(say('mill-hint',s.page==='watch'?'Watch the oxygen and the fish.|Perhatikan oksigen dan ikan.':'Choose what you think. Then eleven days pass.|Pilih apa yang anda fikir. Kemudian sebelas hari berlalu.'))}
   else{
    const r=result(s.way);if(!reading)tell.push(why_(s.expect===returned(s.way),both(s.expect===returned(s.way)?'As you expected: |Seperti jangkaan anda: ':'Not as you expected: |Tidak seperti jangkaan anda: ',`${r.fish} of 12 fish came back, and oxygen is ${r.oxygen.toFixed(1)} mg/L.|${r.fish} daripada 12 ikan kembali, dan oksigen ialah ${r.oxygen.toFixed(1)} mg/L.`)),say('mill-say',both('Still a problem: |Masih menjadi masalah: ',STILL[s.way])));
    if(reading){const label=el('label','cf-advice','Your advice to the manager, in one or two sentences|Nasihat anda kepada pengurus, dalam satu atau dua ayat'),t=el('textarea');t.rows=3;t.maxLength=400;t.value=s.line;t.placeholder=pick('I suggest … because … But the mill must …|Saya mencadangkan … kerana … Tetapi kilang mesti …');t.oninput=()=>{s.line=t.value;writeCase(store,s);const at=paper.querySelector('.cf-line');if(at)at.textContent=s.line};t.onkeydown=e=>e.stopPropagation();label.append(t);tell.push(label)}
    else if(s.seen.length<CHOICES.length)tell.push(press('cf-other','Try another treatment, same river|Cuba rawatan lain, sungai yang sama',()=>{game.other();Object.assign(S,{way:null,day:START,limit:START,playing:false});apply(false);draw(true)}));else tell.push(say('mill-hint','You have seen all three rivers.|Anda sudah melihat ketiga-tiga sungai.'));
    if(reading)nav.append(press('primary cf-print','Print the report|Cetak laporan',()=>printPage(page())),press('back cf-river','See the river|Lihat sungai',()=>{reading=false;draw(true)}));
    else nav.append(press('primary cf-see','See my report|Lihat laporan saya',()=>{reading=true;draw(true)}),press('back','Start again|Mula semula',()=>{game=caseFour(fresh());for(const k in order)delete order[k];begin();focusAt(null);draw(true)}));
    paper.innerHTML=page();paper.setAttribute('aria-label',pick('Case report|Laporan kes'));paper.scrollTop=0
   }
  }
  body.append(...tell);const h=el('h3','',title),held=card.contains(document.activeElement);h.tabIndex=-1;card.replaceChildren(steps(),h,body);if(nav.children.length)card.append(nav);redraw();
  if(focus||held&&!card.contains(document.activeElement)){(focus&&card.querySelector('.rt-verdict')||h).focus({preventScroll:true});const v=focus&&card.querySelector('.rt-verdict');if(v)body.scrollTop=Math.max(0,v.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom+8)}
 }
 const page=()=>reportPage(game.s,pick,{name:store.getItem('pome-learner')||'',date:new Date().toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'ms-MY')});
 begin();
 return {draw,get game(){return game},leave(){paper.remove();view.classList.remove('cf-done');focusAt(null);begin()}}
}
