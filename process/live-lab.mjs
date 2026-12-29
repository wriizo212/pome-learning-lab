import {pick} from './words.mjs?v=lab101';
import {keep} from './proof-card.mjs?v=lab116';
import {START} from './live-drive.mjs?v=lab83';
/*
 The working lab: the sliders and the results stand directly under the 3D picture, so a learner
 sees the change while making it. The sliders are the page's own (same ids, moved, not copied).
 "Predict first" asks three short questions; the slider then moves and the picture answers.
*/
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// What to look at in the picture: [more than the start value, less than it, in the ponds: more, less].
const SEE={
 flow:['Look at the pipes: the water moves faster and more waste arrives every day.|Lihat paip: air bergerak lebih laju dan lebih banyak sisa masuk setiap hari.','Look at the pipes: the water moves slowly and less waste arrives.|Lihat paip: air bergerak perlahan dan kurang sisa masuk.',
  'Look at the river: more waste reaches it every day, and the water turns brown.|Lihat sungai: lebih banyak sisa sampai setiap hari dan airnya menjadi perang.','Look at the ponds: the water moves slowly and less waste reaches the river.|Lihat kolam: air bergerak perlahan dan kurang sisa sampai ke sungai.'],
 cod:['Look at the tanks: the water is browner and carries more waste.|Lihat tangki: air lebih perang dan membawa lebih banyak sisa.','Look at the tanks: the water is clearer and carries less waste.|Lihat tangki: air lebih jernih dan membawa kurang sisa.',
  'Look at the ponds and the river: the water is browner and more CH₄ rises.|Lihat kolam dan sungai: air lebih perang dan lebih banyak CH₄ naik.','Look at the ponds: the water is clearer and less CH₄ rises.|Lihat kolam: air lebih jernih dan kurang CH₄ naik.'],
 capture:['Look at the gas pipe: more methane reaches the engine.|Lihat paip gas: lebih banyak metana sampai ke enjin.','Look above the tall tank: CH₄ escapes into the air and the engine slows down.|Lihat atas tangki tinggi: CH₄ terlepas ke udara dan enjin menjadi perlahan.'],
 reuse:['Look at the last pipes: more water goes back to the mill, less goes to the river.|Lihat paip terakhir: lebih banyak air kembali ke kilang, kurang ke sungai.','Look at the last pipes: less water goes back to the mill, more goes to the river.|Lihat paip terakhir: kurang air kembali ke kilang, lebih banyak ke sungai.']
};
const GONE=[['It escapes into the air|Ia terlepas ke udara',1],['It stays in the water|Ia kekal di dalam air'],['It disappears|Ia hilang begitu sahaja']];
export const PREDICT=[
 {id:'cod',set:{cod:90000},look:'cod',then:'out',q:'The POME gets much dirtier: COD 50,000 → 90,000 mg/L. The water that leaves will be…|POME menjadi jauh lebih kotor: COD 50,000 → 90,000 mg/L. Air yang keluar akan…',
  a:[['the same|sama sahaja'],['dirtier|lebih kotor',1],['cleaner|lebih bersih']],
  why:'The system removes the same share of the waste. More goes in, so more is left. See how brown the water is now.|Sistem membuang bahagian sisa yang sama. Lebih banyak masuk, jadi lebih banyak yang tinggal. Lihat betapa perang airnya sekarang.'},
 {id:'flow',set:{flow:800},look:'flow',q:'The mill makes more POME: 300 → 800 m³ a day. The methane caught will be…|Kilang mengeluarkan lebih banyak POME: 300 → 800 m³ sehari. Metana yang ditangkap akan…',
  a:[['more|lebih banyak',1],['the same|sama sahaja'],['less|lebih sedikit']],
  why:'More POME brings more food for the bacteria, so they make more gas. See how fast the pipes run.|Lebih banyak POME membawa lebih banyak makanan untuk bakteria, jadi mereka menghasilkan lebih banyak gas. Lihat betapa laju aliran paip.',
  ponds:{look:'out',q:'The mill makes more POME: 300 → 800 m³ a day. The waste that reaches the river each day will be…|Kilang mengeluarkan lebih banyak POME: 300 → 800 m³ sehari. Sisa yang sampai ke sungai setiap hari akan…',
   why:'Each litre is just as dirty, but many more litres arrive. See the colour of the river.|Setiap liter sama kotornya, tetapi lebih banyak liter yang sampai. Lihat warna sungai.'}},
 {id:'capture',set:{capture:20},look:'capture',q:'The cover now catches only 20% of the methane, not 90%. What happens to the rest?|Penutup kini menangkap 20% metana sahaja, bukan 90%. Apakah yang berlaku kepada bakinya?',a:GONE,
  why:'Methane is a strong greenhouse gas. See the CH₄ above the tank, and the engine that turns slowly.|Metana ialah gas rumah hijau yang kuat. Lihat CH₄ di atas tangki dan enjin yang berpusing perlahan.',
  ponds:{set:{},q:'These ponds have no cover. What happens to the methane the bacteria make?|Kolam ini tiada penutup. Apakah yang berlaku kepada metana yang dihasilkan bakteria?',
   why:'With no cover, all of it goes into the air. Methane is a strong greenhouse gas. See the CH₄ over the first pond.|Tanpa penutup, semuanya terlepas ke udara. Metana ialah gas rumah hijau yang kuat. Lihat CH₄ di atas kolam pertama.'}}];
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};

export function liveLab({change,live,inputs}){
 const stage=document.querySelector('.stage'),dock=el('section','live-dock controls'),foot=el('div','ld-foot');
 dock.setAttribute('aria-labelledby','sc-change-title');change.querySelector('.sc-step').id='sc-change-title';change.classList.remove('sc-part');
 foot.dataset.noi18n='';dock.append(change,live,foot);
 const way=()=>+(document.querySelector('[data-option].active')?.dataset.option??1);
 // The dock follows the 3D view that is shown. Without 3D it stays under the flat diagram.
 const watch=new MutationObserver(place);
 function place(){
  const view=stage.querySelector(':scope>.reactor-view:not([hidden])'),frame=view?.querySelector(':scope>.reactor-frame');
  if(frame){if(frame.nextElementSibling!==dock)frame.after(dock)}else if(dock.parentElement!==stage)stage.append(dock);
  watch.disconnect();watch.observe(stage,{childList:true});for(const v of stage.querySelectorAll(':scope>.reactor-view'))watch.observe(v,{childList:true,attributes:true,attributeFilter:['hidden']})
 }
 place();

 /* ---- the line below the results: what to look at, or a prediction ---- */
 let see=null,turn=-1,given=null,score=0,moving=0,plays=0,saved=null;
 const task=()=>{const t=PREDICT[turn];return t&&way()===0&&t.ponds?{...t,...t.ponds}:t};
 const look=k=>dispatchEvent(new CustomEvent('pome-look',{detail:k}));
 function move(to,done){
  const from=Object.fromEntries(Object.keys(to).map(k=>[k,+inputs[k].value])),run=++moving,t0=performance.now(),long=calm()?1:950;
  live.setAttribute('aria-live','off');
  const tick=now=>{if(run!==moving)return;const f=Math.min(1,Math.max(0,(now-t0)/long)),e=f*f*(3-2*f);for(const k in to){inputs[k].value=from[k]+(to[k]-from[k])*e;inputs[k].dispatchEvent(new Event('input',{bubbles:true}))}
   if(f<1)requestAnimationFrame(tick);else{live.setAttribute('aria-live','polite');done?.()}};
  requestAnimationFrame(tick)
 }
 const button=(text,cls,act)=>{const b=el('button',cls);b.type='button';b.textContent=text;b.onclick=act;return b};
 function next(){turn++;given=null;see=null;
  if(turn>=PREDICT.length){turn=PREDICT.length;saved=keep('live',score,PREDICT.length,plays>0);plays++;move(START);look('home')}
  else move(START,()=>look(task().look));
  draw(true)}
 function answer(i){if(given!==null)return;given=i;const t=task();if(t.a[i][1])score++;move(t.set);if(t.then)look(t.then);draw(true)}
 function stop(){moving++;turn=-1;given=null;score=0;live.setAttribute('aria-live','polite');move(START);look('home');draw(true)}
 function draw(focus){
  const t=task(),say=el('p','ld-say'),row=el('div','ld-row');say.tabIndex=-1;dock.toggleAttribute('data-ask',!!t);for(const [k,i] of Object.entries(inputs))i.closest('.sc-row').toggleAttribute('data-on',!!t&&t.id===k);foot.dataset.state=t?given===null?'ask':t.a[given][1]?'right':'wrong':'';
  if(turn>=PREDICT.length){
   say.textContent=pick(`${score} of 3 predictions were right. Now change a slider yourself and look at the picture.|${score} daripada 3 ramalan betul. Sekarang ubah gelangsar sendiri dan lihat gambarnya.`)+(saved?pick(' Saved in your learning record.| Disimpan dalam rekod pembelajaran anda.'):'');
   row.append(button(pick('Predict again|Ramal semula'),'ld-again',()=>{turn=-1;score=0;next()}))
  }else if(t){
   const n=el('b','ld-n');n.textContent=`${turn+1}/3`;say.append(n,' ');
   if(given===null){say.append(pick(t.q));t.a.forEach(([text],i)=>row.append(button(pick(text),'ld-pick',()=>answer(i))))}
   else{const right=t.a[given][1];const b=el('b');b.textContent=pick(right?'Right. |Betul. ':'Not quite. |Belum tepat. ');say.append(b,pick(t.why));row.append(button(pick(turn<2?'Next prediction|Ramalan seterusnya':'See your score|Lihat skor'),'ld-go',next))}
   row.append(button(pick('Stop|Henti'),'ld-stop',stop))
  }else{
   say.textContent=pick(see||'Move a slider and watch the 3D picture change.|Gerakkan gelangsar dan lihat gambar 3D berubah.');
   row.append(button(pick('Predict first (3 questions)|Ramal dahulu (3 soalan)'),'ld-go ld-first',()=>{score=0;next()}))
  }
  const note=el('small','ld-note');note.textContent=pick('A teaching model. It does not predict a real plant.|Model pendidikan. Ia bukan ramalan loji sebenar.');
  say.setAttribute('role','status');foot.replaceChildren(say,row,note);
  if(focus)(row.querySelector('button')).focus({preventScroll:true})
 }
 for(const [id,input] of Object.entries(inputs))input.addEventListener('input',e=>{
  if(!e.isTrusted||turn>=0&&turn<PREDICT.length)return;
  const more=+input.value-START[id],s=SEE[id],k=(way()===0&&s.length>2?2:0)+(more<0?1:0),was=see;see=more?s[k]:null;if(turn>=0)turn=-1;if(see!==was||foot.dataset.state)draw()});
 // Another treatment: the open question is about the old picture, so it closes.
 document.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>queueMicrotask(()=>{place();if(turn>=0){moving++;turn=-1;live.setAttribute('aria-live','polite')}see=null;draw()})));
 addEventListener('pome-lang',()=>draw());draw();
 return dock
}
