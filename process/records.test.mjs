import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {pairCase} from './settling-state.mjs';
import {lightCase} from './light-state.mjs';
import {recordCase,recordCSV,pressPose,prompts} from './records-state.mjs';
import parts from './records-mesh.mjs';

const patterns=new Set();
for(let i=0;i<6;i++){
 const {left,right}=pairCase(i);
 for(const [a,b] of [[left,right],[right,left]]){
  const light=lightCase(a,b),task=recordCase(light),rows=task.rows;
  const [first,second]=rows;
  assert.equal(first.end,a.end);
  assert.equal(second.end,b.end);
  assert.equal(first.percent,light.samples[0].percent);
  assert.equal(second.percent,light.samples[1].percent);
  assert.equal(task.low,Number(first.cod>second.cod));
  assert.equal(task.gap,Math.abs(first.cod-second.cod));
  assert.equal(task.agrees,task.low===light.high);
  patterns.add(task.agrees);
  assert.equal(new Set(task.options).size,3);
  assert.ok(task.options.includes(task.gap));
  const csv=recordCSV(task).trim().split('\r\n');
  assert.equal(csv.length,3);
  for(let j=0;j<2;j++)assert.deepEqual(csv[j+1].split(','),[rows[j].name,''+rows[j].end,''+rows[j].percent,''+rows[j].cod,'simulated practice']);
  assert.equal(light.samples[0].cod,undefined)
 }
}
assert.equal(patterns.size,2);
assert.throws(()=>recordCase({samples:[{name:'A'},{name:'A'}]}));
for(const fps of [24,30,60,90,120,144]){
 let feed=0;
 const pose={};
 for(let i=0;i<=fps*3;i++){
  pressPose(i/fps,pose);
  if(pose.drop>0)assert.equal(pose.reach,1);
  assert.ok(pose.feed>=feed&&pose.feed<=1);
  if(pose.feed>0)assert.ok(i/fps>1.02);
  feed=pose.feed
 }
 assert.equal(feed,1);assert.equal(pose.reach,0);assert.equal(pose.look,0);assert.ok(pose.done)
}
for(const [positions,indices] of Object.values(parts)){
 const p=Buffer.from(positions,'base64'),f=Buffer.from(indices,'base64');
 assert.equal(p.length%12,0);assert.equal(f.length%6,0);
 for(let i=0;i<f.length;i+=2)assert.ok(f.readUInt16LE(i)<p.length/12)
}
for(const n of prompts.keys())assert.ok(statSync(new URL('./cast/records-'+n+'.mp3',import.meta.url)).size>8000);
console.log('PASS: COD reports, CSV, pair order, independent results, printer mesh, audio and key travel at 24–144 Hz');
