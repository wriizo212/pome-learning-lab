import assert from 'node:assert/strict';
import {count,checkCase,audit,verdict,point,items,reasons,reasonOptions,stampPose} from './check-state.mjs';
const kinds={};
for(let i=0;i<count;i++){
 const t=checkCase(i),found=audit(t);kinds[t.fault]=(kinds[t.fault]??0)+1;
 // The documents alone lead to the stated fault, and to nothing else.
 assert.equal(found.length,t.fault?1:0,t.id+' '+JSON.stringify(found));
 if(t.fault){
  assert.equal(found[0][1],t.fault);assert.ok(t.accepts.includes(found[0][0]));assert.equal(verdict(t),'recheck');assert.equal(point(t,'none'),false);
  assert.ok(items.some(k=>!point(t,k)));const o=reasonOptions(t);assert.equal(o.length,3);assert.equal(new Set(o).size,3);assert.ok(o.includes(t.fault)&&o.every(r=>reasons.includes(r)))
 }else{assert.equal(verdict(t),'accept');assert.equal(point(t,'none'),true);assert.ok(items.every(k=>!point(t,k)))}
 // Originals cannot be edited by the lesson.
 const before=JSON.stringify(t);
 assert.throws(()=>{t.slip1.value=1});assert.throws(()=>{t.accepts.push('log')});assert.throws(()=>{t.label={}});
 assert.equal(JSON.stringify(t),before);assert.equal(JSON.stringify(checkCase(i)),before)
}
assert.deepEqual(Object.keys(kinds).sort(),['code','copy','null','time','unit']);assert.equal(kinds.null,2);
for(const fps of [24,60,144]){
 const p={};let carried=0,ink=false;
 for(let i=0;i<=fps*2.4;i++){
  stampPose(i/fps,p);
  assert.ok(p.reach>=0&&p.reach<=1&&p.lift<=1.0001);
  // The stamp never moves without the hand on it, and inks while it is down.
  if(p.lift>.02||p.carry>.02&&p.carry<.98)assert.ok(p.reach>.85,'hand '+p.reach+' at '+i/fps);
  if(p.inked&&!ink){ink=true;assert.ok(p.lift<.12);assert.ok(p.carry>.97)}
  carried=Math.max(carried,p.carry)
 }
 assert.ok(ink&&p.done&&p.reach===0&&p.lift===0&&p.carry===0&&carried>.99)
}
console.log('PASS: 2 sound and 6 faulty records, one fault each, frozen originals, stamp at 24–144 Hz')
