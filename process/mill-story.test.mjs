import assert from 'node:assert/strict';
import {ASK,read,save,due,mixed,line} from './mill-check.mjs';
import {WAYS,BACK} from './mill-paths.mjs';
import {processSheet} from './mill-print.mjs';
const two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0].trim()&&p[1].trim(),t)};
for(const q of ASK){two(q.q);two(q.why);assert.equal(q.a.length,3);q.a.forEach(two)}
const box=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}}},s=box();
assert.deepEqual(read(s),{before:null,after:null});assert.equal(due(read(s),false),'before');save(s,'before',1);save(s,'before',3);assert.equal(read(s).before,1);assert.equal(due(read(s),false),null);assert.equal(due(read(s),true),'after');assert.equal(line(read(s)),'');save(s,'after',2);save(s,'after',3);assert.equal(read(s).after,3);two(line(read(s)));
const broken=box();broken.setItem('pome.mill.check','{oops');assert.deepEqual(read(broken),{before:null,after:null});
for(let t=0;t<3;t++)assert.equal(new Set(ASK.map((q,i)=>mixed(i,t).indexOf(0))).size,3);
// Open ponds give nothing back, a UASB energy, integrated recovery all four.
assert.deepEqual(WAYS.map(w=>w.back.length),[0,1,4]);for(const w of WAYS){two(w.name);two(w.say);two(w.to);w.back.forEach(k=>{two(BACK[k].name);two(BACK[k].for)})}
for(const i of [0,1]){const say=t=>t.split('|')[i]??t,full=processSheet(WAYS,BACK,say,{score:line(read(s))}),gaps=processSheet(WAYS,BACK,say,{blank:true});for(const h of [full,gaps]){assert.ok(!/undefined|NaN|\|/.test(h));assert.equal((h.match(/<li><b>\d<\/b>/g)||[]).length,8);assert.equal((h.match(/<em>[ABC]<\/em>/g)||[]).length,6)}assert.ok((gaps.match(/mp-gap/g)||[]).length>18);assert.ok((full.match(/mp-gap/g)||[]).length===2)}
console.log('mill story ok');
