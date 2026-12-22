import assert from 'node:assert/strict';
import {createViva,example,fromRecord,questions,pairs,maxTries,topicNames} from './viva-state.mjs';
import {evidenceBook} from './evidence.mjs';
import {lines,pick,comments,caption} from './words.mjs';
const right=v=>v.question.options.findIndex(o=>o.ok),wrong=v=>v.question.options.findIndex(o=>!o.ok);
const both=t=>{assert.equal(t.split('|').length,2,t);const [en,ms]=t.split('|');assert.ok(en.trim()&&ms.trim(),t);assert.equal(pick(t,false),en);assert.equal(pick(t,true),ms)};
for(const group of Object.values(lines))group.forEach(both);Object.values(comments).forEach(both);Object.values(topicNames).forEach(both);
{// Nothing recorded: both examples are labelled as examples and never claim a prediction.
 const v=createViva();assert.ok(v.evidence.every(e=>!e.real&&e.id===null&&e.prediction===null));
 assert.deepEqual(v.evidence.map(e=>e.values.cod),[[420,680],[260,870]]);assert.equal(v.list.length,6);
 for(const q of v.list){assert.equal(q.options.length,3);assert.equal(q.options.filter(o=>o.ok).length,1,q.key);q.options.forEach(o=>{both(o.text);if(o.why)both(o.why)});both(q.explain);assert.ok(lines.viva[q.line]&&lines.viva[q.hint])}
 assert.ok(new Set(v.list.map(q=>q.options.findIndex(o=>o.ok))).size>1,'the right answer moves');
 while(!v.done)assert.equal(v.answer(right(v)).state,'right');
 const s=v.summary();assert.equal(s.clear,6);assert.deepEqual(s.again,[]);assert.equal(s.strong.length,3)
}
{// Hints get clearer, then the answer is explained and the experiment is listed once.
 const v=createViva(),states=[];
 for(let i=0;i<maxTries;i++)states.push(v.answer(wrong(v)));
 assert.deepEqual(states.map(s=>s.state),['hint','hint','explain']);assert.notEqual(states[0].line,states[1].line);
 v.answer(right(v));for(let i=0;i<maxTries;i++)v.answer(wrong(v));
 while(!v.done)v.answer(right(v));
 const s=v.summary();assert.equal(s.clear,4);assert.deepEqual(s.again,[{names:['A','B'],station:'cod'}]);assert.ok(!s.strong.includes('predict')&&s.strong.includes('read'));
 assert.equal(v.answer(0),null);assert.equal(v.results.length,6)
}
{// Real records, whichever way round they were made.
 const m=new Map(),b=evidenceBook({storage:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}});b.open();
 b.begin(['B','A']);b.predict('cod','B');
 for(const [s,v] of [['settle',[550,300]],['light',[75,45]],['cod',[680,420]]])b.finish(s,{names:['B','A'],values:v,answer:1,comment:''});
 const v=createViva([b.latest(['A','B']),b.latest(['C','D'])]);
 assert.equal(v.evidence[0].real,true);assert.equal(v.evidence[0].id,'PR-001');assert.deepEqual(v.evidence[0].values,{settle:[300,550],light:[45,75],cod:[420,680]});
 assert.equal(v.evidence[1].real,false);
 // Predicted B, but A was lower: "it matched" is the wrong answer.
 assert.equal(v.question.line,2);assert.match(v.question.options.find(o=>o.ok).text,/^No/);
 assert.equal(questions({...v.evidence[0],prediction:'A'},0)[0].options.find(o=>o.ok).text.startsWith('Yes'),true);
 // A learner who chose "need the reports" is asked to read them instead.
 assert.equal(fromRecord({...b.latest(['A','B']),items:{...b.latest(['A','B']).items,cod:{prediction:'none',values:[680,420]}}},['A','B']).prediction,null)
}
assert.deepEqual(pairs.map(p=>example(p).names),pairs);assert.equal(caption('the C O D row'),'the COD row');
console.log('PASS: viva from real and example records, branches, hints, explanations, repeat list, BM and EN text')
