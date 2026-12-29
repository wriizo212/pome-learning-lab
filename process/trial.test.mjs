import assert from 'node:assert/strict';
import {KEY,fresh,repair,read,write,learnerFile,observerFile,readFile,row,summarise,sentences,toCSV,minutes,middle} from './trial-state.mjs';
import {SETS,best} from './think-state.mjs';
const mem=(o={})=>({getItem:k=>k in o?o[k]:null,setItem:(k,v)=>{o[k]=v}}),T=true,F=false;
// Test values only. They are not results from learners.
const made=(set,list)=>list&&{v:1,set,at:null,items:[...list,false].map((ok,i)=>({a:ok?best(SETS[set][i]):i===2?SETS[set][i].cards.map(c=>c[0]).reverse():null,s:3}))};
const person=(n,pre,post,rate,said={})=>readFile(JSON.stringify(learnerFile({...fresh(n),pre:made('a',pre),post:made('b',post),rate,said:{lost:'',help:'',change:'',...said},device:'phone',at:{try:'2026-01-01T00:00:00Z',quiz2:'2026-01-01T00:12:30Z'}},{steps:true,lab:3,wrong:1}))).learner;
{const s=mem();assert.equal(read(s),null);const a=fresh(3);a.pre=made('a',[T,F,F,T,F]);a.stage=1;write(s,a);assert.equal(read(s).stage,1);s.setItem(KEY,'{"code":3,"stage":4}');assert.equal(read(s).stage,0,'no step is skipped');s.setItem(KEY,'{broken');assert.equal(read(s),null);assert.equal(repair({code:99}),null);assert.equal(repair({code:1.5}),null)}
for(const [raw,re] of [['x',/not a trial/],['{}',/not a trial/],['null',/not a trial/],['{"title":"POME Lab learning record"}',/learning record/],['{"kind":"pome-trial-learner","version":9}',/another version/],['{"kind":"pome-trial-learner","version":2}',/number is missing/]])assert.match(readFile(raw).error,re,raw);
{const p=person(1,[T,F,F,F,F],[T,T,T,F,F],[4,5,9,2,null]);assert.deepEqual(p.rate,[4,5,null,2,null],'an impossible rating is dropped, not guessed');assert.deepEqual(p.use,{steps:true,lab:3,wrong:1});assert.equal(p.name,undefined)}
{const r=summarise([],[]);assert.equal(r.n,0);assert.equal(r.before,null);assert.deepEqual(sentences(r),[],'nothing is written without data')}
{const a=person(1,[T,F,F,F,F],[T,T,T,F,F],[4,4,4,4,4],{lost:'=cmd, "x"'}),b=person(2,[T,T,T,F,F],[T,T,F,F,F],[2,3,4,5,5]),c=person(3,[T,T,F,F,F],null,[5,5,5,5,5]);
 const rows=readFile(JSON.stringify(observerFile({1:{...row(1),marks:['S','B','T',null,'S'],note:'n'},2:{...row(2),marks:['S','S','B',null,null]},7:{...row(7),marks:['S',null,null,null,null]},9:row(9)}))).rows;assert.equal(rows.length,3,'empty rows are left out');
 const r=summarise([b,c,a],rows);assert.equal(r.n,3);assert.equal(r.paired,2,'only people with both quizzes are compared');assert.deepEqual([r.up,r.same,r.down],[1,0,1]);assert.equal(r.before,2);assert.equal(r.after,2.5);
 assert.deepEqual(r.questions[2],{before:1,after:1,learned:1,lost:1,sureBefore:1,sureAfter:1});assert.deepEqual(r.tasks[2],{S:0,B:1,T:1,seen:2});assert.equal(r.tasks[3].seen,0);assert.equal(r.first[0].task,2);assert.ok(!r.first.some(x=>x.of===0));assert.deepEqual(r.unmatched,[7]);assert.equal(r.ratings[0].agree,2);assert.equal(r.use[0].minutes,12.5);
 const s=sentences(r);assert.match(s[0],/3 learners.*2 did six tasks/);assert.match(s[1],/1 scored higher, 0 the same and 1 lower/);assert.match(s[2],/0 of 2/);
 const csv=toCSV([a,b,c],rows).split('\r\n');assert.equal(csv.length,6);const cols=csv[0].split(',').length;assert.equal(csv[2].split(',').length,cols);assert.ok(csv[1].includes(`"'=cmd, ""x"""`),'a formula is not run by a spreadsheet')}
assert.equal(minutes(null,'2026-01-01T00:00:00Z'),null);assert.equal(middle([3,1,2,4]),2.5);
console.log('PASS: trial steps, files, summary and table')
import {learners,SLOT} from './learner.mjs';
{const bag=()=>{const o={};return {o,getItem:k=>k in o?o[k]:null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]}}},local=bag(),session=bag();let l=learners(local,session);l.choose(3);l.store.setItem('pome-poster','class');
 assert.ok(l.choose('P2'));assert.equal(l.trial,2);l.store.setItem('pome-poster','trial');assert.equal(local.o['pome-poster@3'],'class');assert.equal(local.o['pome-poster@P2'],'trial');assert.equal(local.o[SLOT],'3','the class learner of this computer stays');
 l=learners(local,session);assert.equal(l.trial,2,'the same tab stays in the trial');assert.equal(learners(local,bag()).slot,3,'a new tab does not');l.leave();assert.equal(l.slot,3);assert.equal(l.trial,0);for(const bad of ['P0','P13','P2x','p2'])assert.equal(l.choose(bad),false,bad)}
