import {pick} from './words.mjs?v=lab101';
import {store,tab as visit} from './learner.mjs?v=lab118';
import {goals} from './align.mjs?v=lab116';
import {shown} from './proof.mjs?v=lab104';
import {own} from './think.mjs?v=lab117';
import {riverGifts} from './river-gifts.mjs?v=lab115';
import {riverBottle} from './river-bottle.mjs?v=lab118';
import {lookAt,water,myRiver,FISH} from './my-river-state.mjs?v=lab115';
import {PARTS,LONG,MOST,moments,levels,evidence,lacking,open,keepDraft,send,agree,isBack,days} from './letter-state.mjs?v=lab118';
import {letterPage} from './letter-page.mjs?v=lab118';
/*
 "Letter in a bottle" on the learner's own river: look back, write, send, and read it again on a
 later visit. The river belongs to river-time.mjs and the rules are in letter-state.mjs. What the
 learner types is always put on the page as plain text.
*/
export function letterLesson({card,view,el,press,refresh,redraw,stage,lookTo,photo}){
 const me=myRiver(shown(store),goals),list=moments(store),stops=levels(list.length,me.level),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,tall=()=>view.clientWidth<=720,home=()=>tall()?-1.15:.2;
 const gifts=stage.gifts??=riverGifts(stage),bottle=stage.bottle??=riverBottle(stage);gifts.show();gifts.set(me.goals.filter(g=>g.done).map(g=>g.gift.id),true);bottle.set('away');
 const back=isBack(store,visit),kept=open(store);let part=back?'back':kept.letter?'read':list.length?'look':'empty',n=0,level=part==='look'?stops[0]:me.level,to=level,d=kept.draft,picture='';
 if(!list.some(m=>m.id===d.moment))d.moment=null;view.classList.add('rv-mine','rv-letter');
 const saveDraft=()=>keepDraft(store,d),plain=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e},say=t=>el('p','mill-say',t);
 const river=l=>{to=l;if(calm){level=l;refresh(true)}};
 function moment(m,big){
  const box=el('div','lt-moment');box.append(el('b','',m.head),el('p','',m.text));
  if(big&&m.task&&m.a!==null){const w=el('div','th lt-own');w.append(own(m.task,m.a));box.prepend(w)}return box}
 // The letter itself: the words of the learner on paper.
 function paper(l){const p=el('div','lt-paper');for(const [k,label] of PARTS){const q=el('p');q.append(el('b','',label),plain('span','lt-ink',' '+l[k].trim()));p.append(q)}
  if(l.evidence.length){const u=el('ul');for(const e of l.evidence)u.append(el('li','',e.text));p.append(el('b','lt-proof','My evidence|Bukti saya'),u)}return p}
 const when=l=>{const t=days(l.at);return t===0?'You wrote this earlier today.|Anda menulis ini pada hari ini.':t===1?'You wrote this yesterday.|Anda menulis ini semalam.':`You wrote this ${t} days ago.|Anda menulis ini ${t} hari lalu.`};
 const PAGES={
  empty(body,nav){body.append(say('A letter looks back at what you did here. There is nothing to look back at yet.|Surat ini mengimbas kembali apa yang anda buat di sini. Belum ada apa-apa untuk diimbas.'),say('Start with the six short tasks or one activity. Then come back.|Mulakan dengan enam tugasan pendek atau satu aktiviti. Kemudian kembali ke sini.'));
   nav.append(press('primary','Do the six tasks|Buat enam tugasan',()=>{view.closest('dialog')?.close();window.pomeThink?.('pre')}));return 'Letter in a bottle|Surat dalam botol'},
  look(body,nav){const m=list[n],dots=el('ol','lt-dots');list.forEach((x,i)=>{const li=el('li',i===n?'now':i<n?'done':'',x.name);dots.append(li)});river(stops[n]);
   body.append(dots,moment(m,true),say(n<list.length-1?'Watch your river while you go on.|Lihat sungai anda berubah apabila anda meneruskan.':'This is your river today. Which moment will your letter be about?|Inilah sungai anda hari ini. Saat manakah yang akan anda tulis dalam surat?'));
   if(n)nav.append(press('back','Back|Kembali',()=>{n--;draw(true)}));nav.append(n<list.length-1?press('primary','Next moment|Saat seterusnya',()=>{n++;draw(true)}):press('primary','Write my letter|Tulis surat saya',()=>{d.moment??=list[0].id;part='write';draw(true)}));return m.name},
  write(body,nav){
   const pickOne=el('div','lt-pick');pickOne.setAttribute('role','group');pickOne.setAttribute('aria-label',pick('About which moment?|Tentang saat yang mana?'));
   for(const m of list){const b=press('',m.head,()=>{d.moment=m.id;d.evidence=[];saveDraft();draw()});b.prepend(el('small','',m.name));b.setAttribute('aria-pressed',String(m.id===d.moment));pickOne.append(b)}
   if(list.length>1)body.append(el('p','lt-label','My letter is about|Surat saya tentang'),pickOne);
   const m=list.find(x=>x.id===d.moment)??list[0],proof=evidence(store,m.skill),sheet=el('div','lt-paper lt-edit'),go=press('primary','Put it in the bottle|Masukkan ke dalam botol',seal),tell=el('p','lt-tell');tell.setAttribute('role','status');
   const check=()=>{const l=lacking(d,proof.length>0);go.disabled=l.length>0;tell.textContent=pick(!l.length?'Your letter is ready.|Surat anda sudah siap.':l[0]==='evidence'?'Choose the evidence.|Pilih buktinya.':'Finish all three sentences.|Lengkapkan ketiga-tiga ayat.')};
   for(const [k,label] of PARTS){const id='lt-'+k,l=el('label','',label),t=document.createElement('textarea');l.htmlFor=id;t.id=id;t.rows=2;t.maxLength=LONG;t.value=d[k];t.lang=pick('en|ms');t.oninput=()=>{d[k]=t.value;saveDraft();check()};sheet.append(l,t);
    if(k==='then'&&m.said&&m.id!=='work'){const old=pick(m.said),said=/^\p{Lu}\p{Ll}/u.test(old)?old[0].toLowerCase()+old.slice(1):old,b=press('lt-use','Use my old answer|Guna jawapan lama saya',()=>{t.value=d[k]=(d[k].trim()?d[k].trim()+' ':'')+said;saveDraft();check();t.focus()});sheet.append(b)}}
   body.append(sheet);
   if(proof.length){const g=el('div','lt-facts');g.setAttribute('role','group');g.setAttribute('aria-label',pick('My evidence|Bukti saya'));const show=()=>{for(const b of g.children)b.setAttribute('aria-pressed',String(d.evidence.some(e=>e.id===b.dataset.id)))};
    for(const e of proof){const b=press('',null,()=>{const i=d.evidence.findIndex(x=>x.id===e.id);if(i>=0)d.evidence.splice(i,1);else{if(d.evidence.length===MOST)d.evidence.shift();d.evidence.push(e)}show();saveDraft();check()});b.dataset.id=e.id;b.append(el('i'),el('span','',e.text));g.append(b)}
    body.append(el('p','lt-label','My evidence: choose one or two of your own results|Bukti saya: pilih satu atau dua keputusan anda sendiri'),g);show()}
   body.append(el('p','mill-note','There is no mark for your sentences. Your teacher may read them.|Ayat anda tidak diberi markah. Guru anda mungkin membacanya.'),tell);check();
   nav.append(press('back','Back|Kembali',()=>{part='look';n=list.length-1;draw(true)}),go);return 'Write to yourself|Tulis kepada diri anda'},
  sent(body,nav){const l=open(store).letter;body.append(say('Your letter is on its way down the river. It will come back on your next visit and ask if you still agree.|Surat anda sedang dihanyutkan sungai. Ia akan kembali pada lawatan anda yang seterusnya dan bertanya adakah anda masih bersetuju.'),paper(l));actions(nav,l,true);return 'Off it goes|Surat sudah dihantar'},
  back(body,nav){const l=open(store).letter;body.append(say(when(l)),say('Your bottle has come back. What did you write to yourself?|Botol anda sudah kembali. Apakah yang anda tulis kepada diri anda?'));nav.append(press('primary','Open the letter|Buka surat',()=>{part='ask';draw(true)}));return 'A bottle for you|Ada botol untuk anda'},
  ask(body,nav){const l=open(store).letter;body.append(paper(l),el('p','mill-say mill-question','Do you still agree with this?|Adakah anda masih bersetuju?'));
   nav.append(press('back','Change it|Ubah',()=>{d={...l,evidence:l.evidence.slice()};delete d.at;if(!list.some(m=>m.id===d.moment))d.moment=list[0]?.id??null;saveDraft();part=list.length?'write':'read';bottle.set('away');lookTo?.(null);draw(true)}),press('primary','Yes, I agree|Ya, saya setuju',()=>{agree(store);tellBar();part='read';bottle.set('leave',undefined,calm);lookTo?.(null);draw(true)}));return 'Your letter|Surat anda'},
  read(body,nav){const v=open(store),l=v.letter;body.append(say(when(l)));if(v.agreed.length)body.append(el('p','mill-why','You read it again and still agree.|Anda membacanya semula dan masih bersetuju.'));body.append(paper(l));
   if(v.old.length){const det=document.createElement('details'),s=document.createElement('summary');s.textContent=pick(`Earlier letters (${v.old.length})|Surat terdahulu (${v.old.length})`);det.className='lt-old';det.append(s,...[...v.old].reverse().map(paper));body.append(det)}
   actions(nav,l,false);return 'My letter|Surat saya'}};
 function actions(nav,l,first){if(!first&&list.length)nav.append(press('back','Write a new one|Tulis surat baharu',()=>{part='look';n=0;level=stops[0];refresh(true);bottle.set('away');lookTo?.(null);draw(true)}));nav.append(press(first?'back':'primary','Print a postcard|Cetak poskad',()=>letterPage(l,{picture:picture||photo?.(),level:me.level}))) ;if(first)nav.append(press('primary','Done|Selesai',()=>view.closest('dialog')?.close()))}
 const tellBar=()=>dispatchEvent(new Event('pome-letter'));
 function seal(){
  if(lacking(d,evidence(store,list.find(x=>x.id===d.moment)?.skill).length>0).length||!send(store,visit,d))return;d=open(store).draft;river(me.level);level=me.level;refresh(true);const sheet=card.querySelector('.lt-edit');
  const go=()=>{part='sent';picture='';bottle.set('drop',home(),calm);focusBottle();draw(true);tellBar();clearTimeout(timer);timer=setTimeout(()=>{if(part==='sent'){picture=photo?.()??'';bottle.set('leave',undefined,calm);lookTo?.(null)}},calm?50:6500)};
  if(calm||!sheet?.animate)go();else{for(const b of card.querySelectorAll('button,textarea'))b.disabled=true;sheet.animate([{transform:'none',opacity:1},{transform:'scale(1,.06)',opacity:1,offset:.7},{transform:'translate(60%,-30px) scale(.4,.05)',opacity:0}],{duration:850,easing:'ease-in'}).onfinish=go}}
 let timer=0,near=false;const focusBottle=()=>lookTo?.(home(),-.12,1.2,tall()?.5:.42);
 function draw(focus){const body=el('div','mill-body'),nav=el('nav'),h=el('h3','',PAGES[part](body,nav));h.tabIndex=-1;const held=card.contains(document.activeElement);redraw();card.replaceChildren(h,body);if(nav.children.length)card.append(nav);top();if(focus||held)h.focus({preventScroll:true})}
 /* what the river shows, above the picture */
 const bar=el('div','mr-now');bar.setAttribute('role','group');view.append(bar);let told='';
 function top(){const s=lookAt(level),key=water(level)+s.fish+pick('e|m');if(key===told)return;told=key;const cell=(name,value,part)=>{const p=el('p','mr-cell'),i=el('i','mr-bar'),q=document.createElement('i');q.style.transform=`scaleX(${part.toFixed(3)})`;i.append(q);p.append(el('span','',name),el('b','',value),i);return p};bar.setAttribute('aria-label',pick('My river|Sungai saya'));bar.replaceChildren(cell('Water|Air',water(level),1-s.murk),cell('Fish|Ikan',`${s.fish} of ${FISH}|${s.fish} daripada ${FISH}`,s.fish/FISH))}
 if(back)bottle.set('back',home(),calm);else if(kept.letter&&kept.state==='kept')bottle.set('hold',home());
 return {draw,name:'Letter in a bottle|Surat dalam botol',lift:.72,bottle,get part(){return part},get level(){return level},state:()=>lookAt(level),
  tick(dt,time,still){if(level!==to){level=to>level?Math.min(to,level+dt*1.6):Math.max(to,level-dt*4);refresh(false);top()}const a=gifts.step(dt,time,still),b=bottle.step(dt,time,still);if(part==='back'&&!near&&bottle.mode==='hold'){near=true;focusBottle()}return a||b},
  leave(){clearTimeout(timer);bar.remove();view.classList.remove('rv-mine','rv-letter');gifts.set([],true);gifts.hide();bottle.set('away')}}
}
