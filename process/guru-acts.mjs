import {pick} from './words.mjs?v=lab101';
import {el,put,link} from './class-view.mjs?v=lab123';
import * as A from './activity.mjs?v=lab127';
/* The teacher's own activities on the teacher's page: the way in, and how each one went in this class. */
export function actsPanel(code=''){
 const list=A.readAll(localStorage),q=code?'?kelas='+encodeURIComponent(code):'',both=f=>[0,1].map(f).join('|');for(const r of A.readRuns(localStorage))if(r.at.end)A.take(list,A.decode(A.encode(r)));
 const rows=list.map(e=>{const mine=code?e.results.filter(r=>r.code===code).length:e.results.length,c=mine?A.classOf(e,code||null):null,im=el('img');im.src=A.cover(e.act)||'./story-river.webp';im.alt='';im.loading='lazy';
  return put(el('li'),im,put(el('div'),el('b','',e.act.title||'Untitled activity|Aktiviti tanpa tajuk'),el('small','',mine?both(j=>`${mine} ${j?'keputusan, purata':mine===1?'result, average':'results, average'} ${Math.round(c.average*100)}% ${j?'betul pada kali pertama':'right the first time'}`):code?'No results from this class yet|Belum ada keputusan daripada kelas ini':'No results yet|Belum ada keputusan')),
   link('',mine?'See the results|Lihat keputusan':e.act.parts.length?'Share|Kongsi':'Put together|Susun','bina.html'+q+'#'+e.act.id+'/'+(mine?'results':e.act.parts.length?'share':'make')))});
 const im=el('img');im.src='./process/doors/guru-s.webp';im.alt='';im.width=640;im.height=240;
 return put(el('section','gu-play gu-acts'),im,put(el('div'),el('h2','','Your own activities|Aktiviti anda sendiri'),el('p','','Choose questions, cards and 3D missions, or write your own questions. Learners open them with a link or a QR code.|Pilih soalan, kad dan misi 3D, atau tulis soalan sendiri. Murid membukanya dengan pautan atau kod QR.'),link('gu-open',list.length?'All activities|Semua aktiviti':'Make an activity|Bina aktiviti','bina.html'+q),rows.length?put(el('ul','gu-actlist'),rows):null))
}
