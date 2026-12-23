/*
 The three printed pages of the trial: teacher guide, observer sheet and learner form. The
 text comes from the same lists as the screen, so paper and screen never differ.
*/
import {QUESTIONS} from './quiz.mjs?v=lab62';
import {tasks,marks,ratings,scale,opens,limits} from './trial-state.mjs?v=lab62';
// A fixed order, so every paper form is the same and the right answer is not always first.
export const ORDER=[[2,0,3,1],[0,3,1,2],[3,1,2,0],[1,2,0,3],[2,0,1,3]],letters='ABCD';
export const key=ORDER.map(o=>letters[o.indexOf(0)]);
export function printed(kind,l,steps){
 const ms=l==='ms',p=t=>t.split('|')[ms?1:0],x=(tag,html,cls='')=>`<${tag}${cls?` class="${cls}"`:''}>${html}</${tag}>`,rule=n=>'<div class="rule"></div>'.repeat(n);
 const list=(items,tag='ol')=>x(tag,items.map(i=>x('li',i)).join('')),s=document.createElement('article');s.className='print-sheet '+kind;
 const top=(t,who)=>x('h1','POME Lab · '+p(t))+(who?x('p',p('Participant number: ______   Date: ______________|Nombor peserta: ______   Tarikh: ______________')+'<br>'+p('Do not write your name.|Jangan tulis nama.'),'who'):'');
 const quiz=t=>x('section',top(t,true)+x('p',p('Circle one letter for each question. Not sure? Circle “?”.|Bulatkan satu huruf bagi setiap soalan. Tidak pasti? Bulatkan “?”.'))+QUESTIONS.map((q,i)=>x('div',x('h3',`${i+1}. `+(ms?q.ms:q.en))+x('p',ORDER[i].map((a,k)=>`<b>${letters[k]}</b> ${q.a[a][ms?1:0]}`).join('<br>')+'<br><b>?</b> '+p('I do not know yet|Saya belum tahu')),'q')).join(''),'page');
 if(kind==='guide')s.innerHTML=top('Teacher guide for the trial|Panduan guru untuk percubaan')+x('p',p('Three to five Form 2 learners. About 30 to 40 minutes each (our estimate).|Tiga hingga lima murid Tingkatan 2. Kira-kira 30 hingga 40 minit setiap murid (anggaran kami).'))
  +x('h2',p('Steps|Langkah'))+list(steps.map(([a,b])=>x('b',p(a)+'.')+' '+p(b)))
  +x('h2',p('Order for each learner|Turutan bagi setiap murid'))+list(['Quiz 1|Kuiz 1','Five tasks on the site|Lima tugasan pada laman','Quiz 2|Kuiz 2','Short form|Borang ringkas'].map(p))
  +x('h2',p('Tasks|Tugasan'))+list(tasks.map(p))+x('p',p('Address: wriizo212.github.io/pome-learning-lab/trial.html (teacher: add #guru)|Alamat: wriizo212.github.io/pome-learning-lab/trial.html (guru: tambah #guru)'))
  +x('h2',p('Answers for the paper quiz|Jawapan kuiz kertas'))+x('p',key.map((k,i)=>`${i+1} = ${k}`).join(' · '))+x('p',p('Keep this page away from the learners.|Jauhkan helaian ini daripada murid.'))
  +x('h2',p('Limits|Had'))+list(limits.map(p),'ul');
 if(kind==='watch')s.innerHTML=top('Observer sheet|Helaian pemerhati')+x('p',p('Date: ______________   Device: ______________|Tarikh: ______________   Peranti: ______________'))+list(tasks.map(p))
  +x('p',Object.entries(marks).map(([k,t])=>`<b>${k}</b> = ${p(t)}`).join(' · '))
  +`<table><thead><tr><th>${p('No.|No.')}</th>${tasks.map((_,i)=>`<th>${i+1}</th>`).join('')}<th>${p('Where did they stop? What did they say?|Di mana mereka berhenti? Apa kata mereka?')}</th></tr></thead><tbody>${[1,2,3,4,5].map(n=>`<tr><td>P${n}</td>${tasks.map(()=>'<td></td>').join('')}<td class="wide"></td></tr>`).join('')}</tbody></table>`
  +x('h2',p('After the last learner|Selepas murid terakhir'))+x('p',p('Where did most learners stop?|Di manakah kebanyakan murid tersekat?'))+rule(3)+x('p',p('What will we change first?|Apakah yang akan kami ubah dahulu?'))+rule(3);
 if(kind==='learner')s.innerHTML=quiz('Quiz 1, before|Kuiz 1, sebelum')
  +x('section',top('Tasks|Tugasan',true)+x('p',p('Do these on the site, in order. Your teacher will help only if you are stuck.|Buat pada laman mengikut turutan. Guru membantu hanya jika anda tersekat.'))+list(tasks.map(t=>p(t)))+x('h2',p('My notes|Catatan saya'))+rule(8),'page')
  +quiz('Quiz 2, after|Kuiz 2, selepas')
  +x('section',top('Your view|Pendapat anda',true)+x('p',scale.map((t,i)=>`<b>${i+1}</b> ${p(t)}`).join(' · '))+`<table><thead><tr><th>${p('Circle one number|Bulatkan satu nombor')}</th><th></th></tr></thead><tbody>${ratings.map(t=>`<tr><td>${p(t)}</td><td class="nums">1&emsp;2&emsp;3&emsp;4&emsp;5</td></tr>`).join('')}</tbody></table>`+Object.values(opens).map(t=>x('h3',p(t))+rule(3)).join(''),'page');
 return s
}
