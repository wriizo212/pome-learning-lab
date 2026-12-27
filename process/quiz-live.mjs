import {pick} from './words.mjs?v=lab101';
/*
 "Check your understanding", one question at a time: a picture from the 3D models, the answers, and
 the reason for the answer that was chosen, right or wrong. The first choice counts. The page's own
 form stays underneath and still works out the score for the learning record.
*/
export const CHECK=[
 {pic:'story-river.webp',alt:'The river below the ponds|Sungai di hilir kolam',right:0,q:'The river water has a high BOD. Why is that a problem?|Air sungai mempunyai BOD yang tinggi. Mengapa ini menjadi masalah?',a:[
  ['Bacteria use up the oxygen that fish need.|Bakteria menghabiskan oksigen yang diperlukan ikan.','BOD tells how much oxygen bacteria need to break down the waste. A high BOD leaves little oxygen for fish.|BOD menunjukkan jumlah oksigen yang diperlukan bakteria untuk menguraikan sisa. BOD yang tinggi meninggalkan sedikit oksigen untuk ikan.'],
  ['It shows that all nutrients are gone.|Ia menunjukkan semua nutrien sudah tiada.','BOD is about oxygen, not about nutrients. A high BOD means there is a lot of waste to break down.|BOD berkaitan dengan oksigen, bukan nutrien. BOD tinggi bermakna banyak sisa perlu diuraikan.'],
  ['The water is ready to be used again.|Air itu sedia untuk diguna semula.','It is the other way round. High BOD means the water still carries a lot of waste.|Sebaliknya. BOD tinggi bermakna air itu masih membawa banyak sisa.']]},
 {pic:'compare-uasb.webp',alt:'A closed tank that catches biogas|Tangki tertutup yang menangkap biogas',right:1,q:'This plant catches its biogas. Is the water that leaves it clean enough for the river?|Loji ini menangkap biogasnya. Adakah air yang keluar cukup bersih untuk sungai?',a:[
  ['Yes. Catching the gas is enough.|Ya. Menangkap gas sudah memadai.','The gas and the water are two different things. The gas can be caught while the water is still dirty.|Gas dan air ialah dua perkara berbeza. Gas boleh ditangkap walaupun air masih kotor.'],
  ['We cannot tell until the water is tested.|Kita tidak tahu sehingga air itu diuji.','Only a test of the water, such as COD and BOD, shows how clean it is.|Hanya ujian air, seperti COD dan BOD, menunjukkan sebersih mana air itu.']]},
 {pic:'compare-full.webp',alt:'The plant that also makes compost|Loji yang turut menghasilkan kompos',right:1,q:'The mill wants to put treated sludge on the soil. What must it do first?|Kilang mahu menabur enap cemar terawat pada tanah. Apa yang mesti dibuat dahulu?',a:[
  ['Nothing. All organic sludge is safe.|Tiada. Semua enap cemar organik selamat.','Organic does not mean safe. Sludge can still carry germs or metals.|Organik tidak semestinya selamat. Enap cemar masih boleh membawa kuman atau logam.'],
  ['Test it, and check that it suits the soil and the plants.|Mengujinya, dan menyemak sama ada ia sesuai untuk tanah dan tanaman.','Treatment, a quality test and the right use come first. Then it can feed the plants.|Rawatan, ujian mutu dan kegunaan yang betul didahulukan. Kemudian barulah ia boleh menyuburkan tanaman.']]}
];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const press=(cls,text,act)=>{const b=el('button',cls,text);b.type='button';b.onclick=act;return b};
const form=globalThis.document?.getElementById('quiz');
if(form)build();
function build(){
 const box=el('div','qz');box.dataset.noi18n='';form.hidden=true;form.after(box);const out=document.getElementById('quizfeedback');if(out)out.hidden=true;
 let at=0,first=[],open=null;
 function score(){for(const [i,k] of first.entries()){const r=form.querySelector(`[name=q${i+1}][value="${k}"]`);if(r)r.checked=true}form.dispatchEvent(new Event('submit',{cancelable:true}))}
 function draw(focus){
  if(at===CHECK.length){const n=first.filter((k,i)=>k===CHECK[i].right).length,end=el('div','qz-end');end.append(el('b','qz-score',`${n} / ${CHECK.length}`),el('p','',n===3?'All three were right the first time.|Ketiga-tiga betul pada cubaan pertama.':'Right the first time. Try again to use what you have just read.|Betul pada cubaan pertama. Cuba lagi untuk menggunakan apa yang baru anda baca.'),press(n===3?'':'primary','Try again|Cuba lagi',()=>{at=0;first=[];open=null;draw(true)}));box.replaceChildren(end);if(focus)end.querySelector('button').focus({preventScroll:true});return}
  const q=CHECK[at],card=el('div','qz-card'),im=el('img'),side=el('div','qz-side'),list=el('div','qz-answers');im.src='./'+q.pic;im.alt=pick(q.alt);im.width=960;im.height=540;im.loading='lazy';im.decoding='async';
  side.append(el('small','qz-at',`Question ${at+1} of ${CHECK.length}|Soalan ${at+1} daripada ${CHECK.length}`),el('p','qz-q',q.q));
  q.a.forEach(([t],k)=>{const b=press(open===k?(k===q.right?'right':'miss'):'',t,()=>{first[at]??=k;open=k;draw(true)});b.setAttribute('aria-pressed',String(open===k));list.append(b)});side.append(list);
  if(open!==null){const w=el('p','qz-why'+(open===q.right?' right':''));w.setAttribute('role','status');w.append(el('b','',open===q.right?'Right. |Betul. ':'Not yet. |Belum tepat. '),el('span','',q.a[open][1]));side.append(w);
   if(open===q.right)side.append(press('primary qz-next',at<CHECK.length-1?'Next question|Soalan seterusnya':'See my score|Lihat skor saya',()=>{at++;open=null;if(at===CHECK.length)score();draw(true)}))}
  card.append(im,side);box.replaceChildren(card);if(focus)(box.querySelector('.qz-next')??box.querySelector('[aria-pressed=true]')??list.firstChild)?.focus({preventScroll:true})
 }
 draw();addEventListener('pome-lang',()=>draw())
}
