import assert from 'node:assert/strict';
import * as R from './class-room.mjs';
import * as C from './class-card.mjs';
import {sampleRoom} from './class-sample.mjs';
import {SETS,best,keep} from './think-state.mjs';
import {goals} from './align.mjs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
// names
let n=R.readNames('1 Aina\n2. Chong Wei\n\nM05, Devi\nEmir\n99 Lost\n7\tFarah');assert.deepEqual(n.names,{1:'Aina',2:'Chong Wei',5:'Devi',6:'Emir',7:'Farah'});assert.equal(n.over,1);assert.deepEqual(R.readNames(R.writeNames(n.names)).names,n.names);
// save and read back
const s=mem(),room=R.freshRoom(' 2 Amanah ',28);assert.match(room.code,/^\d{4}$/);R.write(s,{rooms:[room],now:room.code});assert.deepEqual(R.read(s).rooms[0],room);s.setItem(R.KEY,'{"rooms":[{"code":"12"},null,5]}');assert.deepEqual(R.read(s),{rooms:[],now:null});
// a learner on this computer
const L=mem(),card=C.fresh({no:7,cls:'2 Amanah',code:room.code});C.write(L,card);assert.equal(R.onDevice([L,mem()],room.code).length,1);assert.equal(R.onDevice([L],'0001').length,0);
const rd=(set,bad={})=>({v:1,set,at:new Date().toISOString(),items:SETS[set].map((t,i)=>i in bad?bad[i]:{a:best(t),s:3})});
keep(L,'pre',rd('a',{3:{a:'air',s:3}}));C.write(L,{...card,stage:'mission'});const first=R.onDevice([L],room.code)[0];first.saved='2026-12-30T01:00:00.000Z';assert.equal(R.put(room,first),'new');assert.equal(R.put(room,first),'same');
keep(L,'post',rd('b',{4:{a:0,s:1}}));C.write(L,{...card,stage:'done'});const last={...R.onDevice([L],room.code)[0],saved:'2026-12-30T01:30:00.000Z'};
// the code of the same result keeps the answers that the file had
assert.equal(R.put(room,last),'newer');assert.equal(R.put(room,C.decode(C.encode(last))),'same');assert(room.results[7].rounds.post);assert.equal(R.put(room,first),'older');
// someone else with the same number, and someone of another class, are never written over
const twin={...C.repairResult(last),id:'12345678'};assert.equal(R.put(room,twin),'clash');assert.equal(R.put(room,{...last,code:'0001'}),'other');assert.equal(room.results[7].id,last.id);assert.equal(R.put(room,twin,true),'replaced');assert.equal(room.results[7].id,'12345678');
// text: a file, codes in a column, rubbish
assert.equal(R.fromText(JSON.stringify(C.file(last))).list.length,1);const many=R.fromText(`a\t${C.encode(last)}\nb\t${C.encode(twin)}\nc\t${C.encode(last).slice(0,-2)}xx`);assert.equal(many.list.length,2);assert.equal(many.bad,1);assert(R.fromText('hello').error);
// a class that nobody has joined shows no numbers
const none=R.summary(R.freshRoom('x',5));assert.equal(none.before,null);assert.equal(none.goals[0].of,0);assert.equal(none.here,0);assert.equal(R.groups(R.freshRoom('x',5)).waiting.length,5);
// the invented class: same every time, and every count adds up
const demo=sampleRoom();assert.deepEqual(demo,sampleRoom());const z=R.summary(demo);
assert.equal(z.here,z.stages.reduce((a,l)=>a+l.length,0));assert.equal(z.dBefore.reduce((a,b)=>a+b),z.both);assert.equal(z.dAfter.reduce((a,b)=>a+b),z.both);assert.equal(z.up+z.same+z.down,z.both);assert(z.after>z.before);
for(const k of z.skills){for(const w of ['pre','post'])assert.equal(['a','b','n','x','z'].reduce((a,c)=>a+k[w][c],0),k[w].of);assert.equal(k.wrongPost.reduce((a,e)=>a+e.who.length,0),k.post.x+k.post.z);assert(k.wrongPost.every(e=>e.why))}
assert(z.whole<=Math.min(...z.goals.map(g=>g.reached)));assert.equal(z.goals.length,goals.length);
const g=R.groups(demo),all=[...g.groups.flatMap(x=>x.members),...g.check,...g.ready,...g.waiting].map(p=>p.no);assert.equal(new Set(all).size,all.length);assert.equal(all.length,demo.size);assert(g.groups.every(x=>x.members.length<=5&&x.members.every(m=>'zxn'.includes(m.kind)&&m.kind===(m.r.post||m.r.pre)[x.skill])));
for(const x of g.groups)if(x.guide)assert.equal((x.guide.r.post||x.guide.r.pre)[x.skill],'a');
for(const x of g.groups)for(const m of x.members){const l=[...(m.r.post||m.r.pre)];assert.equal(R.WEIGHT[m.kind],Math.max(...l.map(c=>R.WEIGHT[c])))}
// table for a spreadsheet: names only when asked, formulas stay text
demo.names[2]='=1+1';const t=R.csv(demo),u=R.csv(demo,undefined,true);assert(!t.includes('Aina')&&u.includes('Aina')&&u.includes("'=1+1"));const w=t.trim().split('\r\n').map(l=>l.replace(/"[^"]*"/g,'q').split(',').length);assert(w.every(k=>k===w[0]),String(w));const w2=u.trim().split('\r\n').map(l=>l.replace(/"[^"]*"/g,'q').split(',').length);assert(w2.every(k=>k===w2[0]));
assert.equal(R.readRoom(JSON.stringify(R.roomFile(demo))).results[1].id,demo.results[1].id);assert.equal(R.readRoom('{}'),null);
console.log('class room ok',JSON.stringify({here:z.here,done:z.done,before:z.before,after:z.after,whole:z.whole,goals:z.goals.map(x=>[x.before,x.after,x.reached,x.of]),fix:z.skills.map(k=>k.post.z),groups:g.groups.map(x=>x.skill+':'+x.members.length),check:g.check.length,ready:g.ready.length}));
