import assert from 'node:assert/strict';
import {goals,rubric,byGoal} from './align.mjs';
import {learnerReport,reportHTML,limits} from './report.mjs';
import {evidenceBook} from './evidence.mjs';
import {routeCases,cases} from './route-cases.mjs';
import {parts,plans,lesson,links,outcome} from './demo-plan.mjs';
import {learners,shadow,OWN} from './learner.mjs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
const two=s=>{assert.equal(s.split('|').length,2,s);assert.ok(s.split('|').every(t=>t.trim()),s)};
// Every goal has a task and a check, and every quiz question belongs to exactly one goal.
goals.forEach(g=>[g.goal,g.tasks,g.shows].forEach(two));assert.deepEqual(goals.flatMap(g=>g.quiz).sort(),[0,1,2,3,4]);
assert.equal(rubric.reduce((n,r)=>n+r[1],0),20,'Rubric B totals 20');rubric.forEach(r=>{two(r[0]);two(r[2])});limits.forEach(two);
assert.equal(byGoal([true,false,true,true,false],[2,3,4]),2);assert.equal(byGoal(undefined,[0]),null,'an older record is not guessed');assert.equal(byGoal([true],[]),null);
// An empty report is a real report, and says so.
{const r=learnerReport(mem()),h=reportHTML(r,t=>t.split('|')[0]);assert.equal(r.lab.length,0);assert.ok(/No lab result saved yet/.test(h));assert.ok(!/undefined|null|NaN/.test(h))}
// Tries, units and values come through unchanged.
{const s=mem(),b=evidenceBook({storage:s});b.begin(['B','A']);b.predict('cod','B');b.miss('cod');b.miss('cod');b.finish('cod',{names:['A','B'],values:[420,680],answer:260,comment:''});b.bench('viva',{id:'v1',result:'5/6',tries:2});b.ticket({id:'<img>',answer:'x',tries:1});
 const g=routeCases(s);g.ask('uasb-less-gas',cases['uasb-less-gas'].witness.ask.findIndex(a=>!a[1]));g.ask('uasb-less-gas',cases['uasb-less-gas'].witness.ask.findIndex(a=>a[1]===true));
 const r=learnerReport(s,{preA:[true,false,false,false,true],postA:[true,true,true,true,true]});
 assert.deepEqual(r.goals.map(g=>[g.before,g.after]),[[1,2],[1,3],[null,null]]);
 assert.deepEqual(r.lab,[{record:'PR-001',station:'10',test:'COD|COD',unit:'mg O₂/L',samples:['B','A'],values:[680,420],prediction:'B',wrong:2}]);
 assert.equal(r.incidents[0].evidence,1);assert.equal(r.incidents[0].ending,null);assert.equal(r.incidents[0].wrong,1);
 for(const i of [0,1]){const h=reportHTML(r,t=>t.split('|')[i]??t);assert.ok(h.includes('B 680 · A 420')&&h.includes('mg O₂/L')&&!h.includes('<img>'));assert.ok(!/undefined|NaN|\|/.test(h))}}
// Demo: totals, both languages, numbers from the station rules, and a separate store.
for(const [n,p] of Object.entries(plans)){assert.equal(p.reduce((a,x)=>a+x[1],0),n*60,n+' minutes');assert.equal(p.at(-1)[0],'close');assert.ok(p.some(([id])=>id==='lab'));p.forEach(([id])=>assert.ok(parts[id]))}
for(const p of Object.values(parts))[p.title,p.say,p.show].forEach(two);links.flat().forEach(two);two(outcome);
assert.deepEqual([lesson(0),lesson(1)].map(l=>[l.agrees,...l.rows.map(r=>r.cod)]),[[false,420,680],[true,260,870]]);two(lesson(0).text);two(lesson(1).text);
{const s=mem();s.setItem('pome-lesson','real');const d=learners(shadow(s),null);for(const k of OWN)d.store.setItem(k,'demo');assert.equal(s.getItem('pome-lesson'),'real');d.clear();assert.deepEqual([...s.m.keys()].filter(k=>!k.startsWith('demo:')),['pome-lesson'])}
console.log('PASS: goals, rubric, report values and units, older records, demo timing and separate storage');
