import assert from 'node:assert/strict';
import {workOrder,visits,sharedSpots,turnTaking,shiftBoard,passing,givesWay} from './crew-work.mjs';
const plan=[['do','dip',7,[0,0],'a'],['go',[[1,0]],{}],['do','test',9,[1,1],'b']];
const plain=workOrder(plan,'sampler'),round=workOrder(plan,'sampler',[['go',[[2,0]],{}],['do','clipboard',3,[2,1],'c']],2);
assert.deepEqual(plain.map(r=>r.task[1]===plan[1][1]?'go':r.task[1]),['watch','dip','hold','go','watch','test']);
assert.equal(new Set(plain.map(r=>r.key)).size,plain.length);
// Every ordinary step exists, with the same key, in the longer round.
for(const r of plain)assert.ok(round.some(q=>q.key===r.key));
assert.equal(round.filter(r=>r.key===null).length,2);
const v=visits(),a={},b={};
v.at(a);assert.ok(v.once('place'));for(let i=0;i<90;i++){v.at(a);assert.ok(!v.once('place'))}
v.at(b);assert.ok(v.once('place'));v.at(a);assert.ok(v.once('place'));assert.equal(v.number,3);
const at=(x,z)=>({kind:'do',at:[x,z]}),go={kind:'go'};
const one=[at(0,0)],two=[at(.3,0)],far=[at(4,0)];
assert.equal(sharedSpots([one,two,far]).length,1);assert.ok(one[0].spot&&one[0].spot===two[0].spot&&!far[0].spot);
const turns=turnTaking();
assert.ok(turns.ask(0,go,one[0],.9,3));assert.ok(!turns.ask(1,go,two[0],.9,3));assert.ok(turns.ask(1,go,two[0],2,3));
assert.ok(turns.ask(0,one[0],go,0,0));assert.ok(!turns.ask(1,go,two[0],.5,3));
assert.ok(turns.ask(0,go,far[0],3,.2));assert.ok(!turns.ask(1,go,two[0],.5,3));
assert.ok(turns.ask(0,go,far[0],3,.7));assert.ok(turns.ask(1,go,two[0],.5,3));assert.equal(turns.holder(one[0].spot),1);
const s=shiftBoard(['A','B']);
assert.equal(s.take('A'),null);assert.ok(s.post('A','B','x'));assert.equal(s.waiting()[1].text,'x');
assert.equal(s.take('B').from,'A');assert.equal(s.take('B'),null);assert.ok(!s.post('A','Z','x'));
// Two walkers face to face both keep left, so they end on opposite sides of the path.
const meet={along:1,side:0,walking:true,same:false};assert.ok(passing([meet])>0);
assert.ok(passing([{...meet,same:true,first:true}])>0&&passing([{...meet,same:true,first:false}])<0);
// Someone standing on the lane is walked around with full room; a person behind is ignored.
assert.ok(Math.abs(passing([{along:.8,side:0}]))>=.4);assert.equal(passing([{along:-.5,side:0}]),0);
// Less room is needed if they already moved over, and never towards them.
assert.ok(passing([{along:.8,side:-.3}])>=.1&&passing([{along:.8,side:-.3}])<=.2);
// Between two people the nearer one decides, and nobody is pushed into the other.
const gap=passing([{along:.3,side:.1},{along:.4,side:-.75}]);assert.ok(gap<0&&gap>-.45);
const p={x:0,z:0,heading:0,walking:true,order:0},q={x:0,z:-.8,heading:Math.PI,walking:true,order:1};
const near={...q,z:-.4};assert.ok(givesWay(near,p));assert.ok(!givesWay(p,near));assert.ok(!givesWay(near,{...p,walking:false}));
console.log('PASS: work order, one count per visit, turn taking, shift board and passing sides');
