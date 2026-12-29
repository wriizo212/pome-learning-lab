/*
 The first visit. A new learner sees one path only: the problem, a prediction, the lab and
 the result. Every other tool stays out of sight until the path is done or the learner asks
 for it. No page code here, so the rules can be tested on their own.
*/
export const KEY='pome-easy';
export const steps=['problem','predict','lab','result'];
export const fresh=()=>({step:0,seen:false,guess:null,done:false,safe:null,pair:null});
export function read(store){
 let v=null;try{v=JSON.parse(store.getItem(KEY))}catch{}
 const s=fresh();if(!v||typeof v!=='object')return s;
 s.guess=v.guess==='A'||v.guess==='B'?v.guess:null;s.seen=v.seen===true;s.done=v.done===true;s.safe=v.safe===0||v.safe===1?v.safe:null;s.pair=typeof v.pair==='string'?v.pair.slice(0,16):null;
 s.step=Number.isInteger(v.step)?Math.max(0,Math.min(reach(s),v.step)):0;return s
}
export const write=(store,s)=>{try{store.setItem(KEY,JSON.stringify(s));return true}catch{return false}};
// How far the learner may go: a prediction comes before the lab, a finished test before the result.
export const reach=s=>s.guess===null?1:s.pair===null?2:3;
// Only a learner with nothing saved starts here. A link to one place, a demonstration and the
// teacher's own checks go straight to the full site. The six tasks of a trial come before the site.
export function starts({store,own,search='',hash='',demo=0}){
 const q=new URLSearchParams(search);if(demo)return false;
 if(q.has('easy'))return true;
 if(q.has('debug')||q.has('go')||hash.length>1)return false;
 let v;try{v=store.getItem(KEY)}catch{return false}
 if(v!==null){const s=read(store);return !s.done}
 try{return !own.some(k=>k!==KEY&&k!=='pome.proof.v1'&&k!=='pome-think'&&store.getItem(k)!==null)}catch{return false}
}
// The newest finished COD test for this pair, made after the lab was opened.
export function finished(raw,names,before){
 let d;try{d=JSON.parse(raw)}catch{return null}
 const list=Array.isArray(d?.pairs)?d.pairs:[];
 for(let i=list.length-1;i>=0;i--){const p=list[i];if(before.includes(p?.id)||!p?.items?.cod?.done)continue;if(names.every(n=>p.names?.includes(n)))return p.id}
 return null
}
export const ids=raw=>{try{return JSON.parse(raw).pairs.filter(p=>p.items?.cod?.done).map(p=>p.id)}catch{return []}};
