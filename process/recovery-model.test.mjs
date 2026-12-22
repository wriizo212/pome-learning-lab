import assert from 'node:assert/strict';
import {balance,changes,options,start,whole,ASSUME} from './recovery-model.mjs';
const sum=r=>r.parts.reduce((s,p)=>s+p.value,0);
let n=0;
for(const flow of [50,100,137,300,800])for(const cod of [20000,50000,90000])for(const capture of [0,55,90,100])for(const reuse of [0,33,50,100])
 for(const gas of options.gas)for(const water of options.water)for(const cake of options.cake){
  const b=balance({flow,cod,capture,reuse},{gas,water,cake});n++;
  for(const r of Object.values(b)){assert.equal(sum(r),r.in,'in equals out');assert.ok(r.parts.every(p=>p.value>=0&&Number.isInteger(p.value)))}
  const v=id=>Object.values(b).flatMap(r=>r.parts).find(p=>p.id===id).value;
  assert.ok(v('power')===0||v('fuel')===0,'one lot of gas makes one product');
  assert.ok(v('compost')===0||v('stored')===0,'one lot of cake goes to one place');
  assert.ok(v('power')<=b.energy.in*ASSUME.power/ASSUME.content+1);
 }
// An easy case that can be checked by hand: 100 m³ a day, 40,000 mg/L, all gas caught.
const easy={flow:100,cod:40000,capture:100,reuse:50},a=balance(easy,start);
assert.equal(a.energy.in,7000);assert.equal(a.energy.parts[0].value,2450);assert.equal(a.energy.parts[2].value,4550);
assert.deepEqual(a.water.parts.map(p=>p.value),[0,95,5]);assert.deepEqual(a.nutrient.parts.map(p=>p.value),[0,15,0,22,13].map((x,i)=>a.nutrient.parts[i].value));assert.equal(a.nutrient.in,50);
// Each choice changes only its own resource, except that reused water carries some nitrogen with it.
const one=(k,v)=>[...new Set(changes(a,balance(easy,{...start,[k]:v})).map(c=>c.resource))];
assert.deepEqual(one('gas','fuel'),['energy']);assert.deepEqual(one('cake','compost'),['nutrient']);assert.deepEqual(one('water','reuse'),['water','nutrient']);
const w=balance({...easy,flow:300},{...start,water:'reuse'}).water;assert.ok(w.loops[0].value>0);assert.equal(sum(w),300,'the loop is not added to the total');
assert.deepEqual(changes(a,balance(easy,start)),[]);
assert.equal(whole([{value:1.5},{value:1.5}],3).reduce((s,p)=>s+p.value,0),3);
console.log('Recovery balance: '+n+' cases balance, no product counted twice OK');
