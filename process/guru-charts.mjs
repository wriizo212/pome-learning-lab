import {pick} from './words.mjs?v=lab101';
import {el,put,mark,KIND} from './class-view.mjs?v=lab123';
/* The three charts of the teacher's page, drawn with plain boxes. Every number is a count of
   learners, every chart can also be read as a table, and a bar tells its number when touched. */
let tip=null;
const show=(e,t)=>{tip??=document.body.appendChild(el('div','gu-tip'));tip.setAttribute('aria-hidden','true');tip.textContent=pick(t);tip.hidden=false;const r=e.getBoundingClientRect(),w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.x+r.width/2-w/2))+'px';tip.style.top=Math.max(8,r.y-tip.offsetHeight-8)+'px'};
const hide=()=>{if(tip)tip.hidden=true};addEventListener('scroll',hide,{passive:true});
export const tell=(e,t)=>{e.onpointerenter=()=>show(e,t);e.onpointerleave=hide;return e};
export const table=(head,rows)=>{const d=el('details','gu-table');return put(d,el('summary','','See as a table|Lihat sebagai jadual'),put(el('div','gu-wide'),put(el('table'),put(el('thead'),put(el('tr'),head.map(h=>{const c=el('th','',h);c.scope='col';return c}))),put(el('tbody'),rows.map(r=>put(el('tr'),r.map((c,i)=>{const t=el(i?'td':'th','',String(c));if(!i)t.scope='row';return t})))))))};
const key=()=>put(el('p','gu-key'),put(el('span'),el('i','was'),el('span','','Before|Sebelum')),put(el('span'),el('i','now'),el('span','','After|Selepas')));
// Objectives: how many of the learners who did both rounds reached each one, then and now.
export function objectives(s,names){
 const box=el('figure','gu-goals');box.append(key());
 s.goals.forEach((g,i)=>{const row=el('div','gu-goal'),bars=el('div','gu-bars');bars.setAttribute('role','img');bars.setAttribute('aria-label',pick(`${pick(names[i],false)}: ${g.before} before, ${g.after} after, of ${s.both} learners|${pick(names[i],true)}: ${g.before} sebelum, ${g.after} selepas, daripada ${s.both} murid`));
  for(const [k,n,w] of [['was',g.before,'before|sebelum'],['now',g.after,'after|selepas']]){const t=el('div','gu-track'),b=el('i',k);b.style.width=s.both?Math.max(n?1.2:0,n/s.both*100)+'%':'0';t.append(b);bars.append(tell(put(el('div','gu-line'),t,el('b','',String(n))),`${n} of ${s.both} learners ${w.split('|')[0]}|${n} daripada ${s.both} murid ${w.split('|')[1]}`))}
  put(row,el('h3','',names[i]),bars);box.append(row)});
 box.append(table(['Objective|Objektif','Before|Sebelum','After|Selepas','Learners|Murid'],s.goals.map((g,i)=>[pick(names[i]),g.before,g.after,s.both])));return box}
// How many learners had 0 to 6 right.
export function marksChart(s){
 const box=el('figure','gu-marks'),most=Math.max(1,...s.dBefore,...s.dAfter),plot=el('div','gu-plot');box.append(key());
 s.dBefore.forEach((b,i)=>{const a=s.dAfter[i],c=el('div','gu-col'),pair=el('div','gu-pair');pair.setAttribute('role','img');pair.setAttribute('aria-label',pick(`${i} right: ${b} learners before, ${a} after|${i} betul: ${b} murid sebelum, ${a} selepas`));
  for(const [k,n,w] of [['was',b,'before|sebelum'],['now',a,'after|selepas']]){const e=el('span','gu-bar'),bar=el('i',k);bar.style.height=n/most*100+'%';e.append(...(n?[el('b','',String(n))]:[]),bar);pair.append(tell(e,`${n} learners had ${i} right ${w.split('|')[0]}|${n} murid mendapat ${i} betul ${w.split('|')[1]}`))}
  put(c,pair,el('span','',String(i)));plot.append(c)});
 put(box,plot,el('p','gu-axis','Tasks right, of 6|Tugasan betul, daripada 6'),table(['Tasks right|Tugasan betul','Learners before|Murid sebelum','Learners after|Murid selepas'],s.dBefore.map((b,i)=>[i,b,s.dAfter[i]])));return box}
// One task: the five kinds of answer side by side, with the same marks as in the list of learners.
export function answersBar(k,when){
 const c=k[when],bar=el('div','gu-stack');bar.setAttribute('role','img');bar.setAttribute('aria-label',c.of?['a','b','n','x','z'].filter(x=>c[x]).map(x=>pick(KIND[x])+': '+c[x]).join(', '):pick('No answers yet|Belum ada jawapan'));
 if(!c.of){bar.classList.add('none');bar.append(el('span','','No answers yet|Belum ada jawapan'));return bar}
 for(const x of ['a','b','n','x','z'])if(c[x]){const s=el('div','gu-seg k-'+x);s.style.flexGrow=c[x];const m=mark(x);put(s,m,el('b','',String(c[x])));bar.append(tell(s,KIND[x].split('|').map((w,i)=>`${w}: ${c[x]} ${i?'daripada':'of'} ${c.of}`).join('|')))}
 return bar}
