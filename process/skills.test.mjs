import assert from 'node:assert/strict';
import {learners,OWN,SLOT} from './learner.mjs';
import {tasks,skills,steps,progress,gather,level,skillCSV} from './skills.mjs';
import {evidenceBook} from './evidence.mjs';
import {routeCases,cases} from './route-cases.mjs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m}};
// Texts in both languages, every skill can reach the top rank.
for(const t of tasks){assert.ok(skills[t.skill]);for(const s of [t.how,t.fix])assert.equal(s.split('|').length,2,s)}
assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
for(const s of steps.slice(1))for(const k of Object.keys(skills))assert.ok((s[k]||0)<=tasks.filter(t=>t.skill===k).length);
for(let i=2;i<steps.length;i++)for(const k of Object.keys(skills))assert.ok((steps[i][k]||0)>=(steps[i-1][k]||0),'later ranks ask for at least as much');
assert.equal(level({units:0,evidence:0,uncertainty:0}),0);assert.equal(level({units:9,evidence:9,uncertainty:0}),2);assert.equal(level({units:9,evidence:9,uncertainty:9}),6);
// Two learners on one computer, in two tabs.
{const local=mem(),a=learners(local,mem()),b=learners(local,mem());assert.equal(a.slot,1);assert.ok(b.choose(2));assert.ok(!b.choose(9));assert.equal(a.slot,1,'the other tab keeps its learner');
 const solve=(store,id)=>{const g=routeCases(store),c=cases[id],r=l=>l.findIndex(x=>x[1]===true),w=l=>l.findIndex(x=>x[1]!==true);g.ask(id,w(c.witness.ask));g.ask(id,r(c.witness.ask));g.look(id,r(c.field.spots));g.slip(id,r(c.lab.slips));g.unit(id,r(c.lab.units));g.conclude(id,r(c.causes));g.sure(id,1);return g};
 const g=solve(a.store,'uasb-less-gas');let p=progress(a.store),q=progress(b.store);
 assert.deepEqual(p.count,{units:1,evidence:1,uncertainty:1});assert.equal(p.points,5,'2 + 1 after a wrong question + 2');assert.equal(p.rank,3);assert.equal(q.rank,0);assert.equal(q.points,0);
 g.again('uasb-less-gas');assert.deepEqual(progress(a.store).count,p.count,'playing again keeps the skill');solve(a.store,'uasb-less-gas');assert.deepEqual(progress(a.store).count,p.count,'and never counts it twice');
 solve(b.store,'ponds-brown-outlet');const before=[...local.m].filter(([k])=>!k.endsWith('@2'));local.setItem('pome-sound','{}');assert.ok(b.used(2));assert.ok(b.clear()>0);assert.ok(!b.used(2));
 for(const [k,v] of before)assert.equal(local.getItem(k),v,'reset leaves learner 1 alone');assert.equal(local.getItem('pome-sound'),'{}');
 // A new tab opens with the last learner chosen on this computer.
 assert.equal(learners(local,mem()).slot,2)}
// Older progress: cases solved before skills existed keep the rank, once.
{const s=mem();s.setItem('pome.field-shift.v1',JSON.stringify({name:'Aina',history:[{id:0,errors:0},{id:1,errors:2},{id:2,errors:0},{id:3,errors:0}]}));let p=progress(s);
 assert.equal(p.rank,4);assert.ok(p.kept);assert.equal(p.done['shift:1'],'first');assert.equal(p.done['shift:2'],'first');
 s.setItem('pome.field-shift.v1',JSON.stringify({history:Array.from({length:8},(_,id)=>({id,errors:0}))}));assert.equal(progress(s).rank,4,'new cases alone do not raise it');
 const csv=skillCSV(p,1);assert.ok(!/Aina/.test(csv));assert.ok(!/20\d\d-/.test(csv));assert.equal(csv.trim().split('\r\n').length,tasks.length+2)}
// The evidence book feeds the skills.
{const s=mem(),b=evidenceBook({storage:s});b.begin(['A','B']);b.miss('settle');b.finish('settle',{names:['A','B'],values:[1,2],answer:1});b.ticket({id:'AB-1',answer:'pH 7'});b.bench('viva',{id:'V-01',result:'4/6'},true);b.bench('check',{id:'x',result:'ok'});
 const d=gather(s);assert.equal(d['08'],'later');assert.equal(d['09'],null);assert.equal(d['07'],'first');assert.equal(d['14'],'later');assert.equal(d['12'],'first');b.bench('viva',{id:'V-01',result:'6/6'},true);assert.equal(gather(s)['14'],'first')}
// Damaged or blocked storage.
{const s=mem();for(const k of OWN)s.setItem(k,'{broken');assert.equal(progress(s).rank,0);assert.equal(progress({getItem(){throw 1},setItem(){throw 1}}).rank,0);assert.equal(learners({getItem(){throw 1},setItem(){throw 1}},null).slot,1);assert.equal(learners(mem(),(()=>{const m=mem();m.setItem(SLOT,'77');return m})()).slot,1)}
console.log('skills ok');
