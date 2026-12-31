/*
 The four practice stops of the tutorial: a class card, four practice tasks, one 3D model and
 looking back. They look and work like the real lesson, but what is typed stays in the memory
 of this page only: nothing is kept on the device and nothing is sent.
*/
import {pick} from './words.mjs?v=lab101';
import {FACES,TEACH,label,classCode} from './class-card.mjs?v=lab123';
import {el,put,button,link,animal,animalName,mark,legend,river,KIND} from './class-view.mjs?v=lab123';
import {rounds} from './think.mjs?v=lab128';
import {PRACTICE,good} from './tutorial-practice.mjs?v=lab128';
import {cardFaults,NUMBERS} from './tutorial-state.mjs?v=lab128';
const letter=(t,it)=>it.a===null?'n':good(t,it.a)?it.s===1?'b':'a':it.s===3?'z':'x';

export function open(host,step,{memory:M,back,done}){
 let ok=done.has(step.id),clean=()=>{};
 const quit=button('',null,()=>back(ok,false)),name=el('b'),top=put(el('div','tt-top'),quit,name),body=el('div','tt-body');host.append(top,body);
 const label_=()=>{quit.textContent=pick('Back to the steps|Kembali ke langkah');name.textContent=pick('Practice|Latihan')};label_();
 const finish=()=>{ok=true};
 // The way on is the same in all four: the video goes on, or the learner tries again.
 const onward=(again)=>put(el('div','cl-row'),button('cl-go','Go on with the video|Sambung video',()=>back(true,true)),again&&button('','Try again|Cuba lagi',again));
 const head=(t,lead)=>{const h=el('h2','tt-h',t);h.tabIndex=-1;return [h,lead&&el('p','cl-lead',lead)]};
 const show=(...kids)=>{clean();clean=()=>{};body.replaceChildren();put(body,kids);const h=body.querySelector('h2');h?.focus({preventScroll:true});scrollTo(0,0)};

 /* ---------- the class card ---------- */
 function card(){
  const f=M.card??={no:'',cls:'',code:'',face:''},shape=el('div','cc-side'),wrong={};
  const picture=()=>{const n=+f.no,c=el('div','cc-card');c.setAttribute('aria-hidden','true');const code=classCode(f.code);return put(c,river(1,false),put(el('div','cc-strip'),el('span','','Practice|Latihan'),el('span','',code?'Code '+code+'|Kod '+code:'')),animal(f.face||'fish',240),put(el('div','cc-name'),el('b','',n>=1&&n<=60?label(n):'M––'),el('span','',f.cls||'Your class|Kelas anda')))},redraw=()=>shape.replaceChildren(picture());redraw();
  const field=(id,title,hint,attrs)=>{const w=el('div','cc-field'),l=el('label','',title),i=el('input'),e=el('p','cc-wrong');l.htmlFor=i.id='tt-'+id;Object.assign(i,attrs);i.value=f[id];i.autocomplete='off';e.id=i.id+'-e';e.setAttribute('aria-live','polite');i.setAttribute('aria-describedby',e.id);i.oninput=()=>{f[id]=i.value;e.textContent='';i.removeAttribute('aria-invalid');redraw()};wrong[id]=t=>{e.textContent=pick(t);i.setAttribute('aria-invalid','true');return i};return put(w,l,i,el('small','',hint),e)};
  const faces=el('fieldset','cc-faces'),fe=el('p','cc-wrong');fe.setAttribute('aria-live','polite');put(faces,el('legend','','Choose your animal|Pilih haiwan anda'),put(el('div'),FACES.map(([id,n])=>{const l=el('label'),r=el('input');r.type='radio';r.name='tt-face';r.value=id;r.checked=f.face===id;r.onchange=()=>{f.face=id;fe.textContent='';redraw()};return put(l,r,animal(id,92),el('span','',n))})),fe);wrong.face=t=>{fe.textContent=pick(t);return faces.querySelector('input')};
  const form=el('form','cc-form'),b=el('button','cl-go','Start|Mula');b.type='submit';form.noValidate=true;form.onsubmit=e=>{e.preventDefault();const bad=Object.entries(cardFaults(f)).map(([k,t])=>wrong[k](t));if(bad.length){bad[0].focus();return}made()};
  put(form,put(el('div','cc-two'),field('no','Your number in class|Nombor anda dalam kelas','Your teacher knows which number is yours. Do not write your name.|Guru tahu nombor anda. Jangan tulis nama.',{type:'number',min:1,max:60,inputMode:'numeric'}),field('cls','Class|Kelas','For example 2 Amanah|Contohnya 2 Amanah',{type:'text',maxLength:24})),field('code','Class code|Kod kelas','Four numbers from your teacher. For practice, use 1234 or leave it empty.|Empat nombor daripada guru. Untuk latihan, guna 1234 atau biarkan kosong.',{type:'text',maxLength:4,inputMode:'numeric'}),faces,put(el('div','cl-row'),b));
  function made(){finish();again=made;show(...head('Your practice card is ready|Kad latihan anda sudah siap'),put(el('div','tt-made'),put(el('div','cc-side'),picture()),put(el('div'),el('p','cl-lead',`You are ${label(+f.no)}${f.cls?' in '+f.cls:''}, the ${animalName(f.face).split('|')[0].toLowerCase()}.|Anda ${label(+f.no)}${f.cls?' dalam '+f.cls:''}, ${animalName(f.face).split('|')[1].toLowerCase()}.`),el('p','cl-hint','On the real page, this card shows your number and never your name. You will fill it in again there.|Pada halaman sebenar, kad ini menunjukkan nombor anda dan tidak sekali-kali nama anda. Anda akan mengisinya semula di sana.'),onward(card))))}
  again=card;show(...head('Make a practice card|Buat kad latihan','Fill it in as you will in class. Press Start when it is ready.|Isi seperti dalam kelas nanti. Tekan Mula apabila siap.'),put(el('div','cc'),form,shape))
 }

 /* ---------- four practice tasks ---------- */
 function tasks(){
  again=()=>{};const box=el('div','tt-think');show(...head('Four practice tasks|Empat tugasan latihan'),box);
  const r=rounds(box,{when:'pre',own:PRACTICE,say:'Practice|Latihan',done:v=>{M.tasks=v.items;finish();r.close();scores()}});clean=()=>r.close()
 }
 function scores(){
  again=scores;const L=PRACTICE.map((t,i)=>letter(t,M.tasks[i])),n=L.filter(c=>c==='a'||c==='b').length;
  show(...head(`${n} of ${PRACTICE.length} right|${n} daripada ${PRACTICE.length} betul`,'In the real lesson you see your answers at the end, after the missions.|Dalam pelajaran sebenar, anda melihat jawapan pada akhir, selepas misi.'),
   put(el('ol','tt-marks'),PRACTICE.map((t,i)=>put(el('li'),mark(L[i],KIND[L[i]]),put(el('span'),el('b','',t.ask.split('|').map(s=>s.split(/(?<=[.?]) /)[0]).join('|')),el('small','',KIND[L[i]]))))),el('p','cl-hint','“Sure, but not right” is the most useful mark: it shows what to look at again.|“Yakin, tetapi salah” ialah tanda paling berguna: ia menunjukkan apa yang perlu dilihat semula.'),onward(tasks))
 }

 /* ---------- one 3D model ---------- */
 function model(){
  const say=el('p','tt-say'),view=el('div','tt-view'),cv=el('canvas'),keys=el('div','tt-keys'),list=el('ol','tt-todo'),pickOne=el('div','tt-pick'),number=NUMBERS[Math.floor(Math.random()*NUMBERS.length)];let api=null,gone=false,state={turned:false,close:false,right:false},wrong=false,failed=false;
  cv.tabIndex=0;view.append(cv);say.setAttribute('aria-live','polite');
  const TODO=[['turned','Drag to turn the otter round.|Seret untuk memusing memerang.'],['close','Scroll, or pinch with two fingers, to go closer.|Skrol, atau cubit dengan dua jari, untuk melihat lebih dekat.'],['right','Read the number on its back.|Baca nombor di belakangnya.']];
  const rows=TODO.map(([k,t])=>{const li=el('li'),m=el('span','tt-tick'),s=el('span');put(li,m,s);list.append(li);return {k,t,li,m,s}}),all=()=>state.turned&&state.close&&state.right;
  const K=[['left','Turn left|Pusing kiri',()=>api?.turn(-.5)],['right','Turn right|Pusing kanan',()=>api?.turn(.5)],['in','Closer|Lebih dekat',()=>api?.near(.75)],['out','Farther|Lebih jauh',()=>api?.near(1.33)]].map(([,t,f])=>{const b=button('',null,f);keys.append(b);return {b,t}});
  const after=el('div');
  const draw=()=>{for(const r of rows){r.li.classList.toggle('ok',state[r.k]);r.m.replaceChildren(...(state[r.k]?[mark('a')]:[]));r.s.textContent=pick(r.t)}for(const k of K)k.b.textContent=pick(k.t);cv.setAttribute('aria-label',pick('3D model of an otter on a stone. Use the arrow keys to turn it, plus and minus to go closer or farther.|Model 3D memerang di atas batu. Guna kekunci anak panah untuk memusing, tambah dan tolak untuk dekat atau jauh.'));
   pickOne.replaceChildren(el('p','','Which number is it?|Nombor yang manakah?'),put(el('div','cl-row'),NUMBERS.map(n=>{const b=button(state.right&&n===number?'cl-go':'',String(n),()=>{if(n===number){state={turned:true,close:true,right:true};wrong=false;finish()}else wrong=true;draw()});b.disabled=!api||state.right;return b})));
   say.textContent=pick(failed?'This device cannot show the 3D model. Go on with the video.|Peranti ini tidak dapat memaparkan model 3D. Sambung video.':!api?'Getting the model ready…|Menyediakan model…':all()?`Yes, it is ${number}. You turn and look closer in the same way in the missions.|Ya, nombor ${number}. Cara memusing dan melihat dekat ini sama dalam misi.`:wrong?'Not that one. Turn the otter and look again.|Bukan yang itu. Pusing memerang dan lihat semula.':'The otter carries a sign on its back.|Memerang ini membawa papan tanda di belakangnya.');
   after.replaceChildren(...(all()||failed?[onward()]:[]))};
  again=draw;show(...head('Turn a 3D model|Pusing model 3D'),put(el('div','tt-model'),view,put(el('div','tt-side'),say,list,pickOne,after,keys)));draw();
  import('./tutorial-model.mjs?v=lab128').then(m=>m.otter({canvas:cv,number,see:s=>{if(s.turned&&!state.turned||s.close&&!state.close){state.turned||=s.turned;state.close||=s.close;draw()}},lost:()=>{failed=true;api=null;finish();draw()}})).then(a=>{if(gone){a?.close();return}api=a;view.classList.add('on');draw()}).catch(e=>{console.warn(e);failed=true;finish();draw()});
  clean=()=>{gone=true;api?.close();api=null}
 }

 /* ---------- looking back ---------- */
 function look(){
  const s=M.look??={idea:null,teach:null,ask:''},errors={};
  const ask=(k,title,list,pics)=>{const f=el('fieldset','cr-ask '+k),e=errors[k]=el('p','cc-wrong');e.setAttribute('aria-live','polite');return put(f,el('legend','',title),put(el('div'),list.map((t,i)=>{const l=el('label'),r=el('input');r.type='radio';r.name='tt-'+k;r.checked=s[k]===i;r.onchange=()=>{s[k]=i;e.textContent=''};const p=pics&&el('img');if(p){p.src=pics[i];p.alt='';p.width=760;p.height=427}return put(l,r,p,el('span','',t))})),e)};
  const t=el('textarea');t.rows=2;t.maxLength=200;t.value=s.ask;t.id='tt-text';t.oninput=()=>{s.ask=t.value};const l=el('label','','What do you still want to know?|Apakah yang masih anda ingin tahu?');l.htmlFor=t.id;
  again=look;show(...head('Look back at this tutorial|Imbas kembali tutorial ini','Two choices and one short question of your own, as in the real lesson.|Dua pilihan dan satu soalan pendek daripada anda, seperti dalam pelajaran sebenar.'),
   ask('idea','Which step is clearer now?|Langkah manakah yang lebih jelas sekarang?',['Making a class card|Membuat kad kelas','Doing the six tasks|Membuat enam tugasan','Using a 3D model|Menggunakan model 3D'],['./process/doors/murid-ws.webp','./process/think/river-a.webp','./process/think/plant.webp']),ask('teach','Could you show a friend how to start?|Bolehkah anda menunjukkan cara mula kepada kawan?',TEACH),
   put(el('div','cr-text'),l,t,el('small','','You can leave this empty. Do not write a name.|Ini boleh dibiarkan kosong. Jangan tulis nama.')),
   put(el('div','cl-row'),button('cl-go','See an example result|Lihat contoh keputusan',()=>{const miss=['idea','teach'].filter(k=>s[k]===null);for(const k of ['idea','teach'])errors[k].textContent=miss.includes(k)?pick('Choose one answer.|Pilih satu jawapan.'):'';if(miss.length){body.querySelector(`[name=tt-${miss[0]}]`).focus();return}result(true)})))
 }
 function result(first){
  finish();again=()=>result(false);const w=river(first?.33:.83);if(first)setTimeout(()=>w.set(.83),700);
  const flip=el('div','co-flip'),b=button('','Before|Sebelum',()=>turn(0)),a=button('','After|Selepas',()=>turn(1)),turn=i=>{w.set(i?.83:.33);a.setAttribute('aria-pressed',String(!!i));b.setAttribute('aria-pressed',String(!i))};a.setAttribute('aria-pressed','true');b.setAttribute('aria-pressed','false');put(flip,b,a);
  const ways=[['Result file|Fail keputusan','Press “Save my file” and give the file to your teacher.|Tekan “Simpan fail saya” dan beri fail itu kepada guru.'],['Result code|Kod keputusan','Press “Copy the code” and paste it where your teacher asks.|Tekan “Salin kod” dan tampal di tempat yang diminta guru.'],['Printed card|Kad bercetak','Press “Print my card” for one page on paper.|Tekan “Cetak kad saya” untuk satu halaman kertas.']];
  show(...head('An example result|Contoh keputusan','These numbers are an example, not your marks. A clearer river means more right answers.|Nombor ini ialah contoh, bukan markah anda. Sungai yang lebih jernih bermaksud lebih banyak jawapan betul.'),
   put(el('div','tt-hero'),w,flip,put(el('p','tt-score'),el('b','','5|5'),el('span','','of 6 right|daripada 6 betul'),el('small','','Example|Contoh'))),el('h3','tt-sub','Three ways to hand in|Tiga cara menghantar'),
   put(el('ol','tt-ways'),ways.map(([t,s])=>put(el('li'),el('b','',t),el('span','',s)))),onward(look),put(el('p','cl-hint'),link('','Or start the real lesson now|Atau mula pelajaran sebenar sekarang','kelas.html')))
 }
 let again=()=>{};const lang=()=>{label_();again()};addEventListener('pome-lang',lang);
 ({card,before:()=>M.tasks?scores():tasks(),mission:model,look})[step.id]();
 return {close(){clean();removeEventListener('pome-lang',lang)}}
}
