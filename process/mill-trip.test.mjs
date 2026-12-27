import assert from 'node:assert/strict';
import {STOPS,GOODS,LITRES,POME_L,BUNCH,SHARE,filling,shuffled,glide} from './mill-trip.mjs';
import {STATIONS,STREAMS} from './mill-model.mjs';
const two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0].trim()&&p[1].trim(),t)};
assert.equal(STOPS.length,STATIONS.length);
for(const [i,s] of STOPS.entries()){two(s.ask);two(s.then);assert.equal(s.a.length,3);assert.equal(s.a[0].length,1);two(s.a[0][0]);for(const [t,w] of s.a.slice(1)){two(t);two(w)}
 assert.ok(s.legs.length);for(const l of s.legs){two(l.say);if(l.me)two(l.me);assert.ok(l.secs>=2&&l.secs<=10);assert.ok(l.path||l.yard||l.fill);if(l.path)for(const p of l.path){assert.equal(p.length,3);assert.ok(Math.abs(p[0])<27&&p[1]>0&&p[1]<6)}}
 // A stream of POME is promised by the station where it starts, and nowhere else.
 assert.equal(s.stream?STREAMS[s.stream].from-1:-1,s.stream?i:-1)}
assert.deepEqual(STOPS.map(s=>s.stream).filter(Boolean),Object.keys(STREAMS));assert.deepEqual(STOPS.flatMap(s=>s.give||[]).sort(),GOODS.map(g=>g.id).sort());
for(const g of GOODS){two(g.name);two(g.use)}assert.equal(Object.values(LITRES).reduce((a,b)=>a+b),POME_L);
// 0.5 to 0.75 m3 for a tonne of bunches, the range the site gives elsewhere.
const each=POME_L/BUNCH;assert.ok(each>=.5&&each<=.75);assert.ok(Object.values(SHARE).reduce((a,b)=>a+b)<100);
// The trip lasts about a minute of travel, never more.
const all=STOPS.flatMap(s=>s.legs).reduce((a,l)=>a+l.secs,0);assert.ok(all>45&&all<85,'travel '+all);
assert.ok(filling(0).level<.1&&filling(1).level===1);assert.deepEqual(filling(1).streams,[1,1,1]);assert.deepEqual(filling(.2).streams,[1,0,0]);
for(let t=0;t<4;t++)for(let i=0;i<8;i++)assert.deepEqual([...shuffled(i,t)].sort(),[0,1,2]);assert.ok(new Set(STOPS.map((s,i)=>shuffled(i,0).indexOf(0))).size===3);
assert.equal(glide(0),0);assert.equal(glide(1),1);
console.log('mill trip ok, travel '+all+' s');
