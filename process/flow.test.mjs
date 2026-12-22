import assert from 'node:assert/strict';
import {count,flowCase,change,rule,ruleOptions} from './flow-state.mjs';
const kinds=new Set();let first=0;
for(let i=0;i<count;i++){
 const t=flowCase(i),r=t.result;kinds.add(r.ok?r.kind:r.why);first+=t.inlet===0;
 if(t.same){assert.equal(t.cards[t.inlet].value,t.in);assert.equal(t.cards[1-t.inlet].value,t.out)}
 else{assert.equal(t.inlet,-1);assert.deepEqual(t.cards.map(c=>c.end),['A','B'],'slips from station 10 carry no direction')}
 assert.ok(ruleOptions(t).includes(rule(t)));
 if(r.ok){
  assert.ok(Math.abs(t.percent-(t.in-t.out)/t.in*100)<.05);assert.equal(new Set(t.options).size,3,JSON.stringify(t.options));
  assert.ok(t.options.includes(t.percent)&&t.options.every(Number.isFinite));if(t.out>t.in)assert.ok(t.percent<0)
 }else{assert.equal(t.percent,undefined);assert.equal(t.options,undefined)}
}
for(const k of ['less','more','missing','zero','unrelated'])assert.ok(kinds.has(k),k);
assert.ok(first>1&&first<count-1);
assert.deepEqual(change(0,0),{ok:false,why:'zero'});assert.equal(change(5,5).percent,0);assert.equal(change(5,5).kind,'same');
assert.equal(change(undefined,5).why,'missing');assert.equal(change(5,NaN).why,'missing');assert.equal(change('5',1).why,'missing');assert.equal(change(-5,1).why,'invalid');assert.equal(change(420,680,false).why,'unrelated');
assert.equal(change(1200,300).percent,75);assert.equal(change(400,500).percent,-25);
console.log('PASS: paired readings, drop, increase, zero, blank, unrelated A/B')
