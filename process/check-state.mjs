// Station 12. Invented labels, slips and times. The task is to find the item that
// does not match before anyone relies on the result.
import {rotate} from './bag.mjs?v=lab55';
export const items=['label','slip1','slip2','log'],reasons=['code','unit','copy','time'];
const freeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&freeze(v));return Object.freeze(o)};
const swap=code=>code.slice(0,-2)+code.at(-1)+code.at(-2);
const seeds=[
 {code:'QC-14',value:420,fault:'code',at:'slip2'},{code:'QC-25',value:680,fault:null},
 {code:'QC-36',value:260,fault:'unit',at:'slip1'},{code:'QC-47',value:870,fault:'copy',at:'slip2'},
 {code:'QC-58',value:350,fault:'time',at:'slip1'},{code:'QC-69',value:540,fault:null},
 {code:'QC-71',value:730,fault:'code',at:'label'},{code:'QC-82',value:490,fault:'unit',at:'slip2'}
];
export const count=seeds.length;
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export function checkCase(i){
 const {code,value,fault,at}=seeds[i],start=545+i*7,no=101+i*2;
 const slip=(n,v,t)=>({no:'R-'+n,code,value:v,unit:'mg O₂/L',time:clock(t)});
 const task={id:'I-'+String(i+1).padStart(2,'0'),fault,label:{code,taken:clock(start)},
  slip1:slip(no,value,start+55),slip2:slip(no+1,value+4,start+63),log:{code,received:clock(start+20),tests:2}};
 let accepts=[];
 if(fault){
  accepts=[at];
  if(fault==='code')task[at].code=swap(code);
  if(fault==='unit')task[at].unit='g O₂/L';
  // The same report printed twice: same number, reading and time.
  if(fault==='copy'){task.slip2={...task.slip1};accepts=['slip1','slip2']}
  if(fault==='time'){task[at].time=clock(start+8);accepts=[at,'log']}
 }
 task.accepts=accepts;return freeze(task)
}
// The rules a careful reader applies, worked out from the documents alone.
export function audit(t){
 const found=[],codes=items.map(k=>t[k].code),main=codes.find(c=>codes.filter(x=>x===c).length>1);
 items.forEach(k=>{if(t[k].code!==main)found.push([k,'code'])});
 for(const k of ['slip1','slip2']){if(t[k].unit!=='mg O₂/L')found.push([k,'unit']);if(t[k].time<t.log.received)found.push([k,'time'])}
 if(t.slip1.no===t.slip2.no)found.push(['slip2','copy']);
 return found
}
export const verdict=t=>t.fault?'recheck':'accept';
export const point=(t,k)=>t.fault?t.accepts.includes(k):k==='none';
export const reasonOptions=t=>rotate(reasons.filter(r=>r===t.fault||reasons.indexOf(r)!==(reasons.indexOf(t.fault)+2)%4),t.label.code.charCodeAt(3)%3);
export const scanTime=.95;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
// Reach, press and lift. Ink appears only while the stamp is down.
export function stampPose(t,out={}){
 out.reach=ease((t-.05)/.5)*ease((2.15-t)/.45);
 out.lift=ease((t-.55)/.3)*ease((1.16-t)/.16)+ease((t-1.32)/.22)*ease((1.72-t)/.2);
 out.carry=ease((t-.62)/.38)*ease((1.8-t)/.38);
 out.inked=t>=1.18;out.done=t>=2.2;return out
}
