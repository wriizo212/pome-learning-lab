export const voice=[
 "Welcome to sample reception. Check the bottle code against your field ticket. Which one should I scan?",
 "Take another look. Both the letters and the number need to match.",
 "That's the one. Now check the meter record. Which entry belongs in the notebook?",
 "Nearly there. Check the instrument, the number, and the units.",
 "All checked. A good record links each result to the right sample."
];
export function sampleCode(n){return 'AB–'+String(n).padStart(2,'0')}
export const meters=['DO','pH','COD'];
export function displayReading(i,value){return meters[i]+'  '+value+(i===1?'':' mg/L')}
export function shiftTicket(s,cases){
 const active=['bench','lab','detect','respond','debrief'].includes(s.stage);
 if(!active)return null;
 const n=s.history.length+(s.stage==='debrief'?0:1),metric=s.lab.at(-1);
 return {n,id:sampleCode(n),metric,value:metric===undefined?null:cases[s.index].readings[metric]}
}
export function challenge(ticket,round){
 const training=ticket?.value==null,n=training?21+round:ticket.n;
 const id=sampleCode(n),m=training?round%3:ticket.metric,v=training?[3.4,7.1,210][m]:ticket.value;
 const place=(n+round)%3,entry=(2*n+1+round)%3;
 const labels=[id,'IN'+id.slice(2),sampleCode(n+1)];
 const answer=displayReading(m,v);
 const other=m===1?answer+' mg/L':meters[m]+'  '+v+' g/L';
 const rows=[answer,other,displayReading(m,m===1?+(v+.3).toFixed(1):+(v+1).toFixed(1))];
 return {training,n,id,answer,place,entry,
  labels:labels.map((_,i)=>labels[(3+i-place)%3]),
  rows:rows.map((_,i)=>rows[(3+i-entry)%3])}
}
export function saveHandover(s,cases,task){
 const t=shiftTicket(s,cases);
 if(task.training||!t||t.value==null||task.id!==t.id||task.answer!==displayReading(t.metric,t.value))return false;
 s.signoffs??=[];
 if(!s.signoffs.some(r=>r.id===t.id&&r.metric===t.metric))s.signoffs.push({id:t.id,metric:t.metric,value:t.value});
 return true
}
