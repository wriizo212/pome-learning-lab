import assert from 'node:assert/strict';
import {activities,record,read,shown,places,question,KEY} from './proof.mjs';
import {goals,rubric,kssm} from './align.mjs';
import {learnerReport,reportHTML} from './report.mjs';
import {row,fromFile,fromStore,again,classCSV} from './class-state.mjs';
import {learners,OWN} from './learner.mjs';
import {starts} from './first-path-state.mjs';
import {gather} from './skills.mjs';
import fs from 'node:fs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
const two=s=>{assert.equal(s.split('|').length,2,s);assert.ok(s.split('|').every(t=>t.trim()),s)};
// Every activity has exactly one goal, one place and one check, in both languages.
assert.equal(new Set(activities.map(a=>a.id)).size,activities.length);
for(const a of activities){two(a.name);two(question(a));assert.ok(goals.some(g=>g.id===a.goal),a.id);two(places[a.place]);assert.ok(!!a.check!==!!a.ask,a.id+' has one check');
 if(a.check){two(a.check.why);assert.equal(a.check.a.length,3);two(a.check.a[0][0]);assert.equal(a.check.a[0].length,1);a.check.a.slice(1).forEach(([t,w])=>{two(t);two(w)})}}
goals.forEach(g=>{assert.ok(activities.filter(a=>a.goal===g.id).length>=4,g.id);g.kssm.forEach(k=>two(kssm[k]))});
rubric.forEach(r=>{two(r[3]);assert.ok(['map','lab','easy','offline','demo'].includes(r[4]))});
// Every game in the Arcade is in the list, and every lab task named here exists.
{const src=fs.readFileSync(new URL('../missions.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../role-games.js',import.meta.url),'utf8')+fs.readFileSync(new URL('../mill-games.js',import.meta.url),'utf8');for(const id of ['rescue','train','biogas','manager','arena','courier','flow','evidence','sorter','leak']){assert.ok(src.includes("{id:'"+id+"'"));assert.equal(activities.find(a=>a.id===id)?.place,'arcade',id)}
 const known=gather(mem());activities.flatMap(a=>a.tasks||[]).forEach(t=>assert.ok(t in known,t))}
// The first result is kept; bad or strange data is ignored.
{const s=mem();record(s,'courier',0,1);record(s,'courier',1,1,true);assert.deepEqual(read(s).courier,{first:0,last:1,of:1,runs:1});record(s,'courier',1,1);assert.deepEqual(read(s).courier,{first:0,last:1,of:1,runs:2});
 assert.equal(record(s,'nothing',1,1),null);assert.equal(record(s,'tour',4,3),null);assert.equal(record(s,'tour',-1,3),null);
 s.setItem(KEY,JSON.stringify({v:1,done:{tour:{first:9,last:1,of:3,runs:1},flow:{first:1,last:1,of:1,runs:1},'<img>':{first:1,last:1,of:1,runs:1}}}));assert.deepEqual(Object.keys(read(s)),['flow']);
 s.setItem(KEY,'{broken');assert.deepEqual(read(s),{});assert.equal(record({getItem(){throw 1},setItem(){throw 1}},'flow',1,1),null)}
// Learners are kept apart, can be read without being changed, and are erased whole.
{const l=mem(),a=learners(l,mem()),b=learners(l,mem());b.choose(2);assert.ok(OWN.includes(KEY));record(a.store,'flow',1,1);record(b.store,'flow',0,1);const n=l.m.size;
 assert.equal(fromStore(a.peek(2),'x').done.get('flow').first,0);assert.equal(fromStore(a.peek(3),'x').any,false);assert.equal(l.m.size,n,'reading writes nothing');assert.equal(a.peek('x').getItem(KEY),null);
 b.clear();assert.equal(fromStore(a.peek(2),'x').any,false);assert.equal(fromStore(a.peek(1),'x').done.get('flow').first,1)}
// A learner who only played the Arcade still gets the four first steps.
{const s=mem();record(s,'flow',1,1);assert.equal(starts({store:s,own:OWN}),true);s.setItem('pome-lesson','{}');assert.equal(starts({store:s,own:OWN}),false)}
// The record shows results under their goal and the next one to try, with no estimates.
{const s=mem();record(s,'clues',3,5);record(s,'decision',4,4);const r=learnerReport(s,{preA:[true,false,false,true,false,false],postA:[true,true,true,true,false,false]});
 for(const i of [0,1]){const h=reportHTML(r,t=>t.split('|')[i]??t);assert.ok(/3 \/ 5/.test(h)&&/4 \/ 4/.test(h));assert.ok(!/undefined|NaN|\|/.test(h));assert.equal((h.match(/rp-next/g)||[]).length,3)}
 const file=JSON.stringify({title:'POME Lab learning record',learner:'Learner 2',recommendation:'my words',report:r}),f=fromFile(file,1);assert.equal(f.row.label,'File 1 · Learner 2|Fail 1 · Pelajar 2');
 assert.deepEqual(f.row.goals.map(g=>[g.before,g.after,g.first,g.of]),[[1,2,3,5],[1,2,0,0],[0,0,0,0]]);assert.deepEqual(f.row.decision,{first:4,last:4,of:4});assert.ok(!JSON.stringify(f).includes('my words'));
 const csv=classCSV([f.row]);assert.equal(csv.trim().split('\r\n').length,4);assert.ok(!/undefined|null/.test(csv))}
// Files that are wrong, old, empty or hostile.
for(const x of ['','{}','null','[1]','{"title":"POME Lab learning record"}','{"kind":"pome-trial-learner"}','{"title":"POME Lab learning record","report":{"proof":[]}}'])two(fromFile(x,1).error);
{const f=fromFile(JSON.stringify({title:'POME Lab learning record',learner:'<b>x</b>',report:{goals:[{before:'<img>',after:99}],proof:[null,{id:'flow',result:{first:1,last:1,of:1}},{id:'tour',result:{first:'<i>',last:1,of:3}}]}}),3);assert.equal(f.row.label,'File 3|Fail 3');assert.deepEqual([...f.row.done.keys()],['flow']);assert.equal(f.row.goals[0].before,null);assert.equal(f.row.goals[0].after,null)}
// Worth going over again: only below half, hardest first, never the part the teacher reads.
{const r=(id,first,of)=>row({proof:[{id,result:{first,last:of,of}}]},'x');assert.deepEqual(again([r('tour',1,3),r('versus',0,5),r('flow',1,1),r('decision',0,4)]).map(x=>x.id),['versus','tour']);assert.deepEqual(again([]),[])}
console.log('PASS: activities, first results, separate learners, record, class table and files');
