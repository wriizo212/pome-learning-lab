// The learner's evidence book. Everything here is invented practice data, kept in
// this browser only. A Field Shift ticket never shares an entry with a practice pair.
export const KEY='pome.evidence.v1',BACKUP='pome.evidence.backup',VERSION=1;
export const steps=['settle','light','cod'],units={settle:'mL',light:'%',cod:'mg O₂/L'};
export const benches=['tune','check','flow','viva'];
const LIMIT=60,known=new Set(['A','B','C','D']);
const text=(v,n=80)=>typeof v==='string'?v.slice(0,n):'',whole=v=>Number.isInteger(v)&&v>=0?v:0;
const empty=()=>({version:VERSION,next:1,pairs:[],tickets:[],benches:[]});
const pairKey=names=>[...names].sort().join('');

// Keep what is usable from an older or damaged record and report what was dropped.
export function repair(raw){
 const data=empty();let dropped=0;
 if(raw==null||typeof raw!=='object'||Array.isArray(raw))return {data,dropped:raw==null?0:1};
 const ids=new Set();
 for(const p of Array.isArray(raw.pairs)?raw.pairs:[]){
  const names=Array.isArray(p?.names)?p.names:[];
  if(names.length!==2||names[0]===names[1]||!names.every(n=>known.has(n))||typeof p.id!=='string'||ids.has(p.id)){dropped++;continue}
  ids.add(p.id);const items={};
  for(const s of steps){
   const it=p.items?.[s];if(!it||typeof it!=='object')continue;
   const values=Array.isArray(it.values)&&it.values.length===2&&it.values.every(Number.isFinite)?it.values.slice():null;
   items[s]={prediction:known.has(it.prediction)||it.prediction==='none'?it.prediction:null,values,answer:Number.isFinite(it.answer)?it.answer:null,
    tries:whole(it.tries),done:it.done===true&&!!values,comment:text(it.comment,24),at:text(it.at,30)}
  }
  data.pairs.push({id:p.id.slice(0,16),names:names.slice(),at:text(p.at,30),items})
 }
 for(const t of Array.isArray(raw.tickets)?raw.tickets:[]){
  if(typeof t?.id!=='string'||typeof t.answer!=='string'){dropped++;continue}
  if(data.tickets.some(x=>x.id===t.id&&x.answer===t.answer&&x.linked===(t.linked===true)))continue;
  data.tickets.push({id:text(t.id,16),answer:text(t.answer,40),linked:t.linked===true,tries:whole(t.tries),comment:text(t.comment,24),at:text(t.at,30)})
 }
 for(const b of Array.isArray(raw.benches)?raw.benches:[]){
  if(!benches.includes(b?.kind)||typeof b.id!=='string'){dropped++;continue}
  if(data.benches.some(x=>x.kind===b.kind&&x.id===b.id))continue;
  data.benches.push({kind:b.kind,id:text(b.id,24),result:text(b.result,120),tries:whole(b.tries),prediction:text(b.prediction,24),runs:Math.max(1,whole(b.runs)),at:text(b.at,30)})
 }
 // Numbers never repeat, even when an older file lost its counter.
 data.next=Math.max(whole(raw.next),1,...data.pairs.map(p=>(parseInt(p.id.replace(/\D/g,''),10)||0)+1));
 return {data,dropped}
}

export function evidenceBook({storage=null,now=()=>new Date().toISOString()}={}){
 let data=empty(),seen=null,saved=true,notice='',current=null;
 const listeners=new Set();
 function load(first){
  let raw=null;
  try{raw=storage.getItem(KEY);saved=true}catch{saved=false;return}
  if(raw===seen&&!first)return;
  seen=raw;
  if(raw==null){data=empty();return}
  let parsed;try{parsed=JSON.parse(raw)}catch{parsed=undefined}
  const {data:clean,dropped}=repair(parsed),foreign=parsed?.version!==VERSION;
  if(parsed===undefined||dropped||foreign){
   // Put the original aside before anything overwrites it.
   try{storage.setItem(BACKUP,raw)}catch{}
   notice=parsed===undefined||dropped?'repaired':'upgraded'
  }
  data=clean
 }
 function commit(){
  try{const raw=JSON.stringify(data);storage.setItem(KEY,raw);seen=raw;saved=true}catch{saved=false}
  listeners.forEach(f=>f())
 }
 // Another tab may have written since. Read before changing anything.
 function change(fn){
  load();
  if(current){const same=data.pairs.find(p=>p.id===current.id);if(same)current=same;else data.pairs.push(current)}
  const out=fn();commit();return out
 }
 const complete=p=>steps.every(s=>p.items[s]?.done);
 const item=s=>{if(!current)return null;return current.items[s]??={prediction:null,values:null,answer:null,tries:0,done:false,comment:'',at:''}};
 function begin(names){
  names=names.map(String);
  if(names.length!==2||names[0]===names[1]||!names.every(n=>known.has(n)))throw Error('Two different practice samples are needed');
  return change(()=>{
   const key=pairKey(names),last=data.pairs.findLast(p=>pairKey(p.names)===key);
   if(last&&!complete(last))return current=last;
   current={id:'PR-'+String(data.next++).padStart(3,'0'),names:names.slice(),at:now(),items:{}};
   data.pairs.push(current);
   if(data.pairs.length>LIMIT){data.pairs.splice(0,data.pairs.length-LIMIT);notice='trimmed'}
   return current
  })
 }
 // Values arrive in the caller's order. Store them in the order of the entry.
 const ordered=(names,values)=>names[0]===current.names[0]?values.slice():values.slice().reverse();
 return {
  begin,
  get current(){return current},get data(){return data},get saved(){return saved},
  get notice(){return notice},clearNotice(){notice=''},
  predict(step,name){if(current)change(()=>{const it=item(step);if(!it.done)it.prediction=name??'none'})},
  miss(step){if(current)change(()=>{const it=item(step);if(!it.done)it.tries++})},
  // A finished step keeps its first result. Doing it again cannot add another mark.
  finish(step,{names,values,answer,comment}){
   if(!current||pairKey(names)!==pairKey(current.names))return false;
   return change(()=>{const it=item(step);if(it.done)return false;Object.assign(it,{values:ordered(names,values),answer,comment,done:true,at:now()});return true})
  },
  ticket({id,answer,linked=false,tries=0,comment=''}){
   return change(()=>{
    if(data.tickets.some(t=>t.id===id&&t.answer===answer&&t.linked===linked))return false;
    data.tickets.push({id,answer,linked,tries,comment,at:now()});if(data.tickets.length>LIMIT)data.tickets.shift();return true
   })
  },
  bench(kind,{id,result,tries=0,prediction=''},latest=false){
   if(!benches.includes(kind))return false;
   return change(()=>{
    const old=data.benches.find(b=>b.kind===kind&&b.id===id);
    // Another run is counted as practice. Only the viva replaces its last summary.
    if(old){old.runs++;if(latest)Object.assign(old,{result,tries,at:now()});return false}
    data.benches.push({kind,id,result,tries,prediction,runs:1,at:now()});return true
   })
  },
  complete,
  unfinished(){return data.pairs.findLast(p=>!complete(p))??null},
  latest(names){const key=pairKey(names);return data.pairs.findLast(p=>pairKey(p.names)===key&&complete(p))??null},
  nextStep(p){return steps.find(s=>!p.items[s]?.done)??null},
  resume(id){if(saved)load();return current=data.pairs.find(p=>p.id===id)??null},
  leave(){current=null},
  refresh(){if(saved)load(true);if(current)current=data.pairs.find(p=>p.id===current.id)??null},
  // Counted from what is stored, never added up along the way.
  score(){
   const pairs=new Set(data.pairs.filter(complete).map(p=>pairKey(p.names)));
   return {pairs:pairs.size,of:6,benches:Object.fromEntries(benches.map(k=>[k,data.benches.filter(b=>b.kind===k).length])),
    tickets:data.tickets.filter(t=>t.linked).length}
  },
  // Practice pairs and benches only. Tickets belong to the field record.
  clearPractice(){current=null;return change(()=>{const n=data.pairs.length+data.benches.length;data.pairs=[];data.benches=[];data.tickets=data.tickets.filter(t=>t.linked);return n})},
  remove(id){if(current?.id===id)current=null;change(()=>{data.pairs=data.pairs.filter(p=>p.id!==id)})},
  onchange(f){listeners.add(f);return ()=>listeners.delete(f)},
  open(){load(true)},
  csv(note=v=>v){return evidenceCSV(data,note)}
 }
}
// A leading =, +, - or @ would run as a formula in a spreadsheet.
const cell=v=>{v=v==null?'':String(v);if(/^[=+\-@\t]/.test(v)&&!/^-?\d+(\.\d+)?$/.test(v))v="'"+v;return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
export function evidenceCSV(data,note=v=>v){
 const rows=[['record','type','station','sample','prediction','value','unit','wrong_tries','nadia_comment','saved_at','source']];
 const number={settle:'08',light:'09',cod:'10'};
 for(const p of data.pairs)for(const s of steps){
  const it=p.items[s];if(!it)continue;
  p.names.forEach((n,i)=>rows.push([p.id,'practice pair',number[s],n,it.prediction??'',it.values?it.values[i]:'',units[s],it.tries,note(it.comment),it.at,'simulated practice']))
 }
 for(const t of data.tickets)rows.push([t.id,t.linked?'field shift ticket':'practice ticket','07','','',t.answer,'',t.tries,note(t.comment),t.at,'simulated practice']);
 const bench={tune:'11',check:'12',flow:'13',viva:'14'};
 for(const b of data.benches)rows.push([b.id,'practice bench',bench[b.kind],'',b.prediction,b.result,'',b.tries,'',b.at,'simulated practice']);
 return '\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n'
}
