import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {PEOPLE,TALK,mixed} from './meeting-data.mjs';
import {CHECK} from './quiz-live.mjs';
const two=(t,where)=>{const p=t.split('|');assert.equal(p.length,2,where+': '+t);assert.ok(p.every(x=>x.trim().length>1),where);const holes=x=>(x.match(/\{\w+\}/g)||[]).sort().join();assert.equal(holes(p[0]),holes(p[1]),where+' numbers')};
assert.equal(TALK.length,3);
for(const [w,way] of TALK.entries())for(const [i,p] of PEOPLE.entries()){
 const q=way[p.id];two(q.ask,p.id);assert.equal(q.a.length,3);for(const [say,back] of q.a){two(say,p.id+w);two(back,p.id+w)}
 assert.deepEqual([...mixed(w,i)].sort(),[0,1,2]);
}
// The right reply stands in every place, and no pathway keeps it in one place.
for(let w=0;w<3;w++)assert.equal(new Set([0,1,2].map(i=>mixed(w,i).indexOf(0))).size,3);
// No reply stands out by being much longer than the others in all nine talks.
let longest=0;for(const way of TALK)for(const p of PEOPLE){const n=way[p.id].a.map(a=>a[0].split('|')[0].length);if(n[0]>1.35*Math.max(n[1],n[2]))longest++}assert.ok(longest<=1,'right replies far too long: '+longest);
for(const p of PEOPLE)assert.ok(existsSync(new URL(`../meet-${p.id}.webp`,import.meta.url)),p.id+' picture');
for(const c of CHECK){assert.ok(existsSync(new URL('../'+c.pic,import.meta.url)),c.pic);two(c.q,'quiz');two(c.alt,'quiz');for(const a of c.a)a.forEach(x=>two(x,'quiz'));assert.ok(c.a[c.right])}
console.log('Meeting and picture quiz tests passed');
