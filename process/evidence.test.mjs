import assert from 'node:assert/strict';
import {evidenceBook,repair,evidenceCSV,KEY,BACKUP} from './evidence.mjs';
const store=(init={})=>{const m=new Map(Object.entries(init));return {m,fail:false,getItem(k){if(this.fail)throw Error('blocked');return m.get(k)??null},setItem(k,v){if(this.fail)throw Error('quota');m.set(k,v)}}};
let clock=0;const now=()=>'2026-12-22T00:00:'+String(clock++%60).padStart(2,'0');
const run=(book,names,values={settle:[300,550],light:[45,75],cod:[420,680]})=>{
 book.begin(names);for(const s of ['settle','light','cod']){book.predict(s,names[0]);book.finish(s,{names,values:values[s],answer:1,comment:s+'-1'})}
};
{// One pair keeps one identity through 08, 09 and 10.
 const s=store(),b=evidenceBook({storage:s,now});b.open();
 const r=b.begin(['A','B']);assert.equal(r.id,'PR-001');
 b.predict('settle','B');b.miss('settle');b.miss('settle');
 assert.equal(b.finish('settle',{names:['A','B'],values:[300,550],answer:250,comment:'settle-10'}),true);
 assert.equal(b.begin(['B','A']).id,'PR-001');
 // Light was opened the other way round. The entry keeps its own order.
 b.finish('light',{names:['B','A'],values:[75,45],answer:75,comment:'light-7'});
 assert.deepEqual(b.current.items.light.values,[45,75]);
 assert.equal(b.nextStep(b.current),'cod');assert.equal(b.latest(['A','B']),null);
 // Reload: the unfinished pair is still there and can be resumed.
 const c=evidenceBook({storage:s,now});c.open();
 const u=c.unfinished();assert.equal(u.id,'PR-001');assert.equal(u.items.settle.tries,2);assert.equal(u.items.settle.prediction,'B');
 c.resume(u.id);c.finish('cod',{names:['A','B'],values:[420,680],answer:260,comment:'records-6'});
 assert.equal(c.unfinished(),null);assert.equal(c.score().pairs,1);
 // Repeating a finished step changes nothing, and a second run adds no second mark.
 assert.equal(c.finish('cod',{names:['A','B'],values:[1,2],answer:1,comment:'x'}),false);
 c.miss('cod');assert.equal(c.current.items.cod.tries,0);assert.deepEqual(c.current.items.cod.values,[420,680]);
 run(c,['B','A'],{settle:[550,300],light:[75,45],cod:[680,420]});
 assert.equal(c.data.pairs.length,2);assert.equal(c.data.pairs[1].id,'PR-002');assert.equal(c.score().pairs,1);
 run(c,['C','D']);assert.equal(c.score().pairs,2);
 assert.equal(c.finish('cod',{names:['A','B'],values:[1,2],answer:1}),false,'another pair cannot write here');
 assert.throws(()=>c.begin(['A','A']));assert.throws(()=>c.begin(['A','Z']))
}
{// Tickets stay apart, and only a real Field Shift ticket is linked.
 const b=evidenceBook({storage:store(),now});b.open();run(b,['A','B']);
 assert.equal(b.ticket({id:'AB–21',answer:'DO  3.4 mg/L'}),true);assert.equal(b.score().tickets,0);
 assert.equal(b.ticket({id:'AB–01',answer:'pH  7.1',linked:true}),true);assert.equal(b.ticket({id:'AB–01',answer:'pH  7.1',linked:true}),false);
 assert.equal(b.score().tickets,1);assert.ok(b.data.pairs.every(p=>!('ticket' in p)));
 b.bench('tune',{id:'T-8',result:'ok'});b.bench('tune',{id:'T-8',result:'ok'});assert.equal(b.score().benches.tune,1);assert.equal(b.data.benches[0].runs,2);
 assert.equal(b.bench('nope',{id:'x',result:''}),false);
 const csv=b.csv(v=>v&&'note, "'+v+'"');const lines=csv.trim().split('\r\n');
 assert.equal(lines.length,1+6+2+1);assert.match(lines[1],/PR-001,practice pair,08,A,A,300,mL,0,"note, ""settle-1""",/);
 assert.match(csv,/field shift ticket,07/);assert.ok(lines.slice(1).every(l=>l.endsWith('simulated practice')));
 // Clearing practice leaves the field ticket alone.
 assert.equal(b.clearPractice(),2);assert.equal(b.data.pairs.length,0);assert.deepEqual(b.data.tickets.map(t=>t.id),['AB–01']);
 b.begin(['A','C']);assert.equal(b.current.id,'PR-002','numbers are never used twice')
}
{// Storage refused from the start, or full half way through.
 const s=store();s.fail=true;const b=evidenceBook({storage:s,now});b.open();assert.equal(b.saved,false);
 run(b,['A','B']);assert.equal(b.saved,false);assert.equal(b.score().pairs,1);assert.match(b.csv(),/PR-001/);
 s.fail=false;b.begin(['A','C']);assert.equal(b.saved,true);assert.equal(JSON.parse(s.m.get(KEY)).pairs.length,2,'work is written once storage returns');
 s.fail=true;b.predict('settle','A');assert.equal(b.saved,false);assert.equal(b.current.items.settle.prediction,'A');
 const none=evidenceBook({storage:null,now});none.open();none.begin(['A','B']);assert.equal(none.saved,false)
}
{// Damaged, foreign and older data.
 for(const raw of ['{bad','[]','7','"x"','null','{}'])assert.doesNotThrow(()=>{const s=store({[KEY]:raw}),b=evidenceBook({storage:s,now});b.open();b.begin(['A','B']);assert.equal(b.data.pairs.length,1);if(raw==='{bad'){assert.equal(s.m.get(BACKUP),raw);assert.equal(b.notice,'repaired')}});
 const old=JSON.stringify({pairs:[{id:'PR-009',names:['A','B'],items:{settle:{values:[300,550],done:true,tries:-4,prediction:'Q'},light:{done:true}}},{id:'PR-009',names:['C','D']},{id:'x',names:['A','A']},null],tickets:[{id:'AB–1',answer:'pH 7'},{id:3}],benches:[{kind:'tune',id:'a'},{kind:'hack',id:'b'}]});
 const s=store({[KEY]:old}),b=evidenceBook({storage:s,now});b.open();
 assert.equal(b.data.pairs.length,1);assert.equal(b.data.pairs[0].items.settle.tries,0);assert.equal(b.data.pairs[0].items.settle.prediction,null);
 assert.equal(b.data.pairs[0].items.light.done,false,'a step without readings is not finished');
 assert.equal(s.m.get(BACKUP),old);b.begin(['C','D']);assert.equal(b.current.id,'PR-010');
 assert.equal(repair({version:99,pairs:[]}).dropped,0)
}
{// Two tabs: neither loses the other's record.
 const s=store(),a=evidenceBook({storage:s,now}),b=evidenceBook({storage:s,now});a.open();b.open();
 a.begin(['A','B']);b.begin(['C','D']);a.predict('settle','A');b.predict('settle','D');
 const d=JSON.parse(s.m.get(KEY));assert.equal(d.pairs.length,2);assert.equal(new Set(d.pairs.map(p=>p.id)).size,2);assert.deepEqual(d.pairs.map(p=>p.items.settle.prediction),['A','D']);
 a.clearPractice();b.miss('settle');assert.equal(JSON.parse(s.m.get(KEY)).pairs.length,1)
}
{// Many runs stay bounded, and a formula never leaves in the CSV.
 const b=evidenceBook({storage:store(),now});b.open();for(let i=0;i<70;i++)run(b,['A','B']);assert.equal(b.data.pairs.length,60);assert.equal(b.notice,'trimmed');
 assert.match(evidenceCSV({pairs:[],benches:[],tickets:[{id:'=1+1',answer:'@x',linked:false,tries:0,comment:'',at:''}]}),/'=1\+1,practice ticket,07,,,'@x/)
}
console.log('PASS: evidence identity, resume, tickets, storage failure, old data, two tabs, no double marks, CSV')
