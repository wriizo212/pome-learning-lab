import {pick} from './words.mjs?v=lab101';
import {changes,start,headline,KINDS} from './think-change.mjs?v=lab117';
import {activities} from './proof.mjs?v=lab104';
import {own} from './think.mjs?v=lab128';
/*
 "Then and now" on the screen: six skills in a row, and for the one that is open the learner's own
 two pictures side by side. What it says about an answer is in think-change.mjs.
*/
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=pick(text);return e};
const button=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
const mark=s=>{const i=el('i','tn-mark '+(!s?'none':s.a===null?'open':s.right?'yes':'no'));i.setAttribute('aria-hidden','true');return i};
const said=s=>!s?'–|–':s.a===null?'not known|belum tahu':s.right?'right|betul':'not right|belum betul';
// host: an empty element. go(id): start an activity. done(id): has it been passed? more: extra buttons for the last row.
export function thenAndNow(host,{store,go,done=()=>false,close,record,letter=null}){
 const list=changes(store);if(!list)return null;const root=el('section','th tn');root.dataset.noi18n='';let n=start(list);
 function panel(s,name){
  const p=el('figure','tn-side'),top=el('figcaption');top.append(el('b','',name));
  if(!s){p.classList.add('empty');p.append(top,el('p','tn-none','You did not do the six tasks before the lesson.|Anda tidak membuat enam tugasan sebelum pelajaran.'));return p}
  if(s.a!==null)top.append(el('span','tn-sure s'+s.s,s.sure));
  const view=s.a===null?el('p','tn-none','“I do not know yet”|“Saya belum tahu”'):own(s.task,s.a);
  const words=el('p','tn-said');if(s.a!==null){words.append(mark(s),el('span','',s.said));const r=el('span','tn-only',s.right?'Right.|Betul.':'Not right.|Belum betul.');words.prepend(r)}
  p.append(top,view);if(s.a!==null)p.append(words);return p}
 function draw(focus){
  const x=list[n],head=el('div','th-head'),right=list.filter(y=>y.now.right).length,was=list.filter(y=>y.was?.right).length;
  head.append(el('b','','Then and now|Dulu dan kini'),el('span','tn-score',list[0].was?`Then ${was}, now ${right} of 6 right|Dulu ${was}, kini ${right} daripada 6 betul`:`${right} of 6 right|${right} daripada 6 betul`),button('th-later','Close|Tutup',()=>close()));
  const strip=el('div','tn-strip');strip.setAttribute('role','group');strip.setAttribute('aria-label',pick('Six skills|Enam kemahiran'));
  for(const y of list){const b=button('tn-tab '+(y.kind==='sure'?'fix':''),null,()=>{n=y.i;draw('tab')}),m=el('span','tn-marks');m.append(mark(y.was),el('i','tn-to'),mark(y.now));b.append(m,el('span','tn-name',y.name));b.setAttribute('aria-pressed',String(y.i===n));b.setAttribute('aria-label',`${pick(y.name)}: ${pick('then |dulu ')}${pick(said(y.was))}, ${pick('now |kini ')}${pick(said(y.now))}`);strip.append(b)}
  const title=el('h2','th-ask',headline(list)),two=el('div','tn-two');title.tabIndex=-1;two.append(panel(x.was,'Then|Dulu'),panel(x.now,'Now|Kini'));
  const box=el('div','tn-say '+x.kind),text=el('div'),h=el('h3','',x.title);h.tabIndex=-1;text.append(h);if(x.tell)text.append(el('p','tn-tell',x.tell));text.append(el('p','',x.why));box.append(text);
  const act=activities.find(a=>a.id===x.help),row=el('div','tn-do');
  if(act&&(x.bad||x.kind==='guess')){const passed=done(act.id),b=button(x.bad?'th-go':'th-plain',null,()=>go(act.id));b.append(el('small','',passed?'Done before. Do it again|Pernah disiapkan. Buat semula':x.bad?'See why in this activity|Lihat sebabnya dalam aktiviti ini':'Make sure with this activity|Pastikan dengan aktiviti ini'),el('span','',act.name));row.append(b)}
  row.append(n<5?button(row.childElementCount?'th-plain':'th-go','Next skill|Kemahiran seterusnya',()=>{n++;draw('say')}):button(row.childElementCount?'th-plain':'th-go','See my learning record|Lihat rekod pembelajaran saya',()=>record()));if(n===5&&letter)row.lastChild.before(button(x.bad?'th-plain':'th-go','Write my letter|Tulis surat saya',()=>letter())),row.lastChild.className='th-plain';box.append(row);
  root.replaceChildren(head,title,strip,two,box);root.dataset.at=n;
  if(focus==='tab')strip.children[n].focus({preventScroll:true});if(focus==='say'){h.focus({preventScroll:true});root.closest('dialog')?.scrollTo(0,0)}if(focus==='open')title.focus({preventScroll:true})}
 const again=()=>{if(root.isConnected)draw()};addEventListener('pome-lang',again);host.append(root);draw('open');
 return {root,list,close(){removeEventListener('pome-lang',again);root.remove()}}
}
export {KINDS};
