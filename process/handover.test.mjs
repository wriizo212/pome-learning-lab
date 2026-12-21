import assert from 'node:assert/strict';
import {cases,initial} from './shift-cases.mjs';
import {challenge,saveHandover,shiftTicket,displayReading,voice} from './handover-state.mjs';
import {statSync} from 'node:fs';
import mesh from './helmet-mesh.mjs';

for(const [raw,tri] of Object.values(mesh)){
 const points=Buffer.from(raw,'base64'),faces=Buffer.from(tri,'base64');
 assert.equal(points.length%6,0);assert.equal(faces.length%6,0);
 for(let j=0;j<faces.length;j+=2)assert.ok(faces.readUInt16LE(j)<points.length/6)
}
assert.equal(voice.length,5);
voice.forEach((line,i)=>{
 assert.ok(line.length>15);
 assert.ok(statSync(new URL('./cast/handover-'+i+'.mp3',import.meta.url)).size>12000)
});
for(const [index,c] of cases.entries()){
 const s=initial();s.index=index;s.history=Array.from({length:index},()=>({}));
 for(const stage of ['brief','sample','bench','lab']){
  s.stage=stage;
  const practice=challenge(shiftTicket(s,cases),index);
  assert.ok(practice.training);assert.equal(saveHandover(s,cases,practice),false);
  assert.equal(s.signoffs,undefined)
 }
 for(const m of [1,0,2]){
  s.lab.push(m);s.stage=s.lab.length===3?'detect':'lab';
  const before=JSON.stringify(s.lab);
  for(let round=0;round<6;round++){
   const task=challenge(shiftTicket(s,cases),round);
   assert.ok(!task.training);assert.equal(task.labels[task.place],task.id);
   assert.equal(task.rows[task.entry],displayReading(m,c.readings[m]));
   assert.equal(new Set(task.rows).size,3);assert.equal(new Set(task.labels).size,3);
   assert.equal(saveHandover(s,cases,{...task,id:'AB–0000'}),false);
   assert.equal(saveHandover(s,cases,task),true);
   assert.equal(s.signoffs.length,s.lab.length);
   assert.equal(JSON.stringify(s.lab),before)
  }
 }
 const current=shiftTicket(s,cases);s.stage='debrief';s.history.push({});
 assert.deepEqual(shiftTicket(s,cases),current)
}
console.log('PASS: reception, all 8 case IDs, 3 meter units, repeat scans, practice separation, crew mesh and audio');
