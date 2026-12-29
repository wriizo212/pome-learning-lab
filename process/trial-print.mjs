/*
 The three printed pages of the trial: teacher guide, observer sheet and learner form. The
 text comes from the same lists as the screen, so paper and screen never differ.
*/
import {SETS,SURE,WAYS,best} from './think-state.mjs?v=lab116';
import {tasks,marks,ratings,scale,opens,limits} from './trial-state.mjs?v=lab116';
const letters='ABCDE';
// The right answers for the teacher, as letters or numbers.
export const key=(set,p)=>SETS[set].map(t=>t.kind==='levels'?p(t.way<0?'both less|kedua-duanya kurang':'both more|kedua-duanya bertambah'):t.kind==='order'?t.first.map((c,i)=>letters[i]+(c+1)).join(' '):t.kind==='spot'?letters[t.spots.findIndex(s=>s[0]===t.right)]:t.kind==='mill'?letters[t.right]:t.facts.map((f,i)=>t.right.includes(f[0])?letters[i]:'').join(''));
export function printed(kind,l,steps){
 const ms=l==='ms',p=t=>t.split('|')[ms?1:0],x=(tag,html,cls='')=>`<${tag}${cls?` class="${cls}"`:''}>${html}</${tag}>`,rule=n=>'<div class="rule"></div>'.repeat(n);
 const list=(items,tag='ol')=>x(tag,items.map(i=>x('li',i)).join('')),s=document.createElement('article');s.className='print-sheet '+kind;
 const top=(t,who)=>x('h1','POME Lab · '+p(t))+(who?x('p',p('Participant number: ______   Date: ______________|Nombor peserta: ______   Tarikh: ______________')+'<br>'+p('Do not write your name.|Jangan tulis nama.'),'who'):'');
 const shot=(src,r)=>`<img src="./${src}" alt="" style="width:100%;aspect-ratio:${r};object-fit:cover">`;
 const paper=t=>t.kind==='levels'?x('p',['Oxygen|Oksigen','Fish|Ikan'].map(n=>p(n)+': '+p('less / the same / more|kurang / sama / bertambah')).join('&emsp;&emsp;'))
  :t.kind==='order'?x('div',t.first.map((c,i)=>x('div',shot('process/think/'+t.cards[c][0]+'.webp','4/3')+x('p',`${letters[i]} [&emsp;] ${p(t.cards[c][1])}`))).join(''),'four')
  :t.kind==='spot'?x('div',shot('process/think/'+t.pic+'.webp','16/9')+t.spots.map(([,,l,u],i)=>`<b style="left:${l*100}%;top:${u*100}%">${letters[i]}</b>`).join(''),'map')+x('p',t.spots.map((s,i)=>`<b>${letters[i]}</b> ${p(s[1])}`).join('&emsp;'))
  :t.kind==='mill'?x('p',t.facts.map(([a,b])=>p(a)+': <b>'+p(b)+'</b>').join(' · '))+x('p',WAYS.map((w,i)=>`<b>${letters[i]}</b> ${p(w.name)}`).join('&emsp;'))
  :x('p',t.facts.map((f,i)=>`<b>${letters[i]}</b> ${p(f[1])}`).join('<br>'));
 const quiz=(t,set)=>x('section',top(t,true)+SETS[set].map((t,i)=>x('div',x('h3',`${i+1}. `+p(t.ask.replace('Tap the pictures in order.','Write 1 to 4.').replace('Tekan gambar mengikut turutan.','Tulis 1 hingga 4.').replace(' Tap the place.',' Circle one letter.').replace(' Tekan tempat itu.',' Bulatkan satu huruf.')))+paper(t)+x('p',p('How sure are you?|Sejauh mana anda pasti?')+' '+[3,2,1].map(k=>'○ '+p(SURE[k])).join('&emsp;')+'&emsp;○ '+p(SURE[0])),'q')).join(''),'page');
 if(kind==='guide')s.innerHTML=top('Teacher guide for the trial|Panduan guru untuk percubaan')+x('p',p('Three to five Form 2 learners. About 30 to 40 minutes each (our estimate).|Tiga hingga lima murid Tingkatan 2. Kira-kira 30 hingga 40 minit setiap murid (anggaran kami).'))
  +x('h2',p('Steps|Langkah'))+list(steps.map(([a,b])=>x('b',p(a)+'.')+' '+p(b)))
  +x('h2',p('Order for each learner|Turutan bagi setiap murid'))+list(['Six tasks before|Enam tugasan sebelum','Five jobs on the site|Lima kerja pada laman','Six tasks after|Enam tugasan selepas','Short form|Borang ringkas'].map(p))
  +x('h2',p('Tasks|Tugasan'))+list(tasks.map(p))+x('p',p('Address: wriizo212.github.io/pome-learning-lab/trial.html (teacher: add #guru)|Alamat: wriizo212.github.io/pome-learning-lab/trial.html (guru: tambah #guru)'))
  +x('h2',p('Answers for the paper form|Jawapan borang kertas'))+['a','b'].map(s=>x('p','<b>'+p(s==='a'?'Before|Sebelum':'After|Selepas')+':</b> '+key(s,p).map((k,i)=>`${i+1} = ${k}`).join(' · '))).join('')+x('p',p('Keep this page away from the learners.|Jauhkan helaian ini daripada murid.'))
  +x('h2',p('Limits|Had'))+list(limits.map(p),'ul');
 if(kind==='watch')s.innerHTML=top('Observer sheet|Helaian pemerhati')+x('p',p('Date: ______________   Device: ______________|Tarikh: ______________   Peranti: ______________'))+list(tasks.map(p))
  +x('p',Object.entries(marks).map(([k,t])=>`<b>${k}</b> = ${p(t)}`).join(' · '))
  +`<table><thead><tr><th>${p('No.|No.')}</th>${tasks.map((_,i)=>`<th>${i+1}</th>`).join('')}<th>${p('Where did they stop? What did they say?|Di mana mereka berhenti? Apa kata mereka?')}</th></tr></thead><tbody>${[1,2,3,4,5].map(n=>`<tr><td>P${n}</td>${tasks.map(()=>'<td></td>').join('')}<td class="wide"></td></tr>`).join('')}</tbody></table>`
  +x('h2',p('After the last learner|Selepas murid terakhir'))+x('p',p('Where did most learners stop?|Di manakah kebanyakan murid tersekat?'))+rule(3)+x('p',p('What will we change first?|Apakah yang akan kami ubah dahulu?'))+rule(3);
 if(kind==='learner')s.innerHTML=quiz('Before you try the site|Sebelum mencuba laman','a')
  +x('section',top('Tasks|Tugasan',true)+x('p',p('Do these on the site, in order. Your teacher will help only if you are stuck.|Buat pada laman mengikut turutan. Guru membantu hanya jika anda tersekat.'))+list(tasks.map(t=>p(t)))+x('h2',p('My notes|Catatan saya'))+rule(8),'page')
  +quiz('After you tried the site|Selepas mencuba laman','b')
  +x('section',top('Your view|Pendapat anda',true)+x('p',scale.map((t,i)=>`<b>${i+1}</b> ${p(t)}`).join(' · '))+`<table><thead><tr><th>${p('Circle one number|Bulatkan satu nombor')}</th><th></th></tr></thead><tbody>${ratings.map(t=>`<tr><td>${p(t)}</td><td class="nums">1&emsp;2&emsp;3&emsp;4&emsp;5</td></tr>`).join('')}</tbody></table>`+Object.values(opens).map(t=>x('h3',p(t))+rule(3)).join(''),'page');
 return s
}
