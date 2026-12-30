import assert from 'node:assert/strict';
import * as C from './class-card.mjs';
import {SETS,best,keep} from './think-state.mjs';
import {activities,record} from './proof.mjs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
// every activity has a place in the code, once
assert.deepEqual([...C.PLACE].sort(),activities.map(a=>a.id).sort());assert(C.PLACE.length<=64);
const s=mem();assert.equal(C.read(s),null);
const card=C.fresh({no:7,cls:' 2  Amanah ',code:'0427',look:'otter'});assert.equal(card.cls,'2 Amanah');C.write(s,{...card,stage:'done'});
assert.equal(C.read(s).stage,'pre','a part cannot open before its answers');
const round=(set,bad={})=>({v:1,set,at:new Date().toISOString(),items:SETS[set].map((t,i)=>i in bad?bad[i]:{a:best(t),s:3})});
keep(s,'pre',round('a',{0:{a:null,s:0},1:{a:['eat','waste','low','gasp'],s:3},3:{a:'river',s:1},4:{a:1,s:1}}));
assert.equal(C.read(s).stage,'post');assert.equal(C.reached(s,card),2);
keep(s,'post',round('b',{4:{a:0,s:3}}));record(s,'days',2,3);record(s,'days',3,3);record(s,'arena',4,10);
const r=C.result(s,{...card,stage:'done',at:{start:'2026-12-30T01:00:00Z',reflect:'2026-12-30T01:38:00Z'},said:{idea:1,teach:2,ask:'  Mengapa   ikan mati? '}});
assert.equal(r.pre,'nzaxba');assert.equal(r.post,'aaaaza');
const f=C.readFile(JSON.stringify(C.file(r))).result;assert.equal(f.said.ask,'Mengapa ikan mati?');assert.equal(f.post,r.post);assert.equal(C.minutes(f),38);
const o=C.outcome(f);assert.equal(o.before,3);assert.equal(o.after,5);assert.equal(o.gain,2);assert.deepEqual(o.goals.map(g=>g.reached),[true,true,false]);assert.deepEqual(o.fix,[4]);assert.equal(o.missions,1,'4 of 10 is not a pass');assert.equal(o.goals[0].core.find(c=>c.id==='days').done,true);
// code: there and back, numbers only
const code=C.encode(f),d=C.decode(code);assert(code.length<90,code.length);for(const k of ['id','no','code','face','stage','pre','post'])assert.deepEqual(d[k],f[k],k);assert.deepEqual(d.mill,f.mill);assert.deepEqual(d.proof,f.proof);assert.equal(d.said.idea,1);assert.equal(d.said.teach,2);assert.equal(d.said.ask,'');assert.equal(C.minutes(d),38);assert.deepEqual(C.outcome(d),o);
// a full one, an empty one
const all={...f,proof:activities.map(a=>({id:a.id,first:0,last:20,of:20}))};assert.equal(C.decode(C.encode(all)).proof.length,activities.length);assert(C.encode(all).length<470);
const none=C.repairResult({...C.fresh({no:60}),saved:null});const e=C.decode(C.encode(none));assert.equal(e.pre,null);assert.equal(e.code,'');assert.equal(e.no,60);assert.equal(C.outcome(e).after,null);assert.equal(C.findCodes(C.encode(none)).length,1);
// one wrong letter is noticed, and a pasted column gives every code once
let miss=0;for(let i=6;i<code.length;i++){const x=code.slice(0,i)+(code[i]==='A'?'B':'A')+code.slice(i+1);const v=C.decode(x);if(v&&JSON.stringify(v)!==JSON.stringify(d))miss++}assert.equal(miss,0);
assert.equal(C.findCodes(`Timestamp\tKod\n1/1\t${code}\n2/1\t"${C.encode(all)}"\n${code}`).length,2);
// damaged input
for(const bad of ['','{','[]','{"kind":"pome-class-result","version":1,"no":99}'])assert(C.readFile(bad).error);
const odd=C.repairResult({...f,no:3,id:'0000000g'});assert.equal(odd,null);const t=C.repairResult({...f,face:'<img>',cls:'a'.repeat(99),proof:[{id:'days',first:9,last:1,of:3},{id:'zz',first:1,last:1,of:1},null],rounds:null,pre:'aaaaaaa',post:'aaaaaa'});assert.equal(t.face,'fish');assert.equal(t.cls.length,24);assert.equal(t.proof.length,0);assert.equal(t.pre,null);assert.equal(t.post,'aaaaaa');
assert.equal(C.fileName(f),'POME-2Amanah-M07.json');
console.log('class card ok');
