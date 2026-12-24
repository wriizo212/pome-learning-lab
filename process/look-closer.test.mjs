import test from 'node:test';
import assert from 'node:assert/strict';
import {layerOf,sortLayers,steps,jobs,LAYERS} from './open-reactor.mjs';
import {track,stops,START} from './droplet-ride.mjs';
import {topics} from './side-by-side.mjs';
import {inside} from './plant-route.mjs';
const both=t=>{const [en,ms,...more]=t.split('|');assert.ok(en&&ms&&!more.length,t);if(en!=='Gas')assert.notEqual(en,ms,t)};
test('loose pieces of the reactor go to the right layer',()=>{
 assert.equal(layerOf('A',{y0:.43,y1:.91,near:0,cx:0}),'bed');
 assert.equal(layerOf('A',{y0:3.71,y1:4.03,near:.3,cx:0}),'roof');
 assert.equal(layerOf('A',{y0:.43,y1:3.7,near:1.2,cx:0}),'wall');
 assert.equal(layerOf('B',{y0:2.58,y1:3.1,near:0,cx:0}),'hoods');
 assert.equal(layerOf('B',{y0:3.33,y1:4.05,near:0,cx:0}),'hoods');
 assert.equal(layerOf('B',{y0:3.25,y1:3.34,near:1.066,cx:0}),'weir');
 assert.equal(layerOf('B',{y0:2.3,y1:2.47,near:.99,cx:0}),'wall');
 assert.equal(layerOf('B',{y0:.55,y1:.63,near:.1,cx:0}),'feed');
 assert.equal(layerOf('B',{y0:4.2,y1:4.24,near:1.4,cx:-1.5}),'wall','ladder hoops stay on the wall');
});
test('no triangle is lost when a mesh is taken apart',()=>{
 const p=[0,3.8,0, .5,3.8,0, 0,3.9,.5,  1.25,1,0, 1.25,2,0, 1.2,2,.4],{triangles,vertices}=sortLayers('B',p,[0,1,2,3,4,5]);
 assert.deepEqual(triangles.roof,[0,1,2]);assert.deepEqual(triangles.wall,[3,4,5]);assert.equal(vertices.roof.length+vertices.wall.length,6)
});
test('every layer has a step, and every job names a layer once',()=>{
 assert.deepEqual(steps.slice(1).map(s=>s.id).sort(),[...LAYERS].sort());
 assert.equal(new Set(jobs.map(j=>j.id)).size,jobs.length);for(const j of jobs){assert.ok(LAYERS.includes(j.id));both(j.q)}
 for(const s of steps){both(s.name);both(s.text)}
});
test('the droplet passes its stops in order and never gains waste',()=>{
 const w=track();assert.equal(w.marks.length,stops.length);
 for(let i=1;i<stops.length;i++){assert.ok(w.marks[i]>w.marks[i-1]);assert.ok(stops[i].left<=stops[i-1].left)}
 assert.equal(stops[0].left,START);assert.ok(stops.at(-1).left>0,'treated water still holds some waste');
 for(let i=1;i<w.at.length;i++)assert.ok(w.at[i]-w.at[i-1]<.12,'no jumps');
 const near=d=>w.line[w.at.findIndex(v=>v>=d-1e-9)];for(const [i,u] of [[0,'inlet'],[2,'uasb'],[3,'uasb'],[5,'aeration'],[6,'outlet'],[7,'tank']])assert.ok(inside(u,near(w.marks[i])),'stop '+i+' in '+u);
 for(const s of stops){both(s.title);if(s.text)both(s.text);if(s.ask){assert.equal(s.ask.filter(a=>a.ok).length,1);for(const a of s.ask){both(a.t);both(a.say)}}}
});
test('the comparison is fair and complete',()=>{
 for(const t of topics){for(const x of [t.name,t.q,...t.say,t.why,...t.row])both(x);assert.ok([0,1].includes(t.right)&&[0,1].includes(t.better));assert.equal(t.say.length,2);assert.equal(t.row.length,2)}
 assert.ok(topics.some(t=>t.better===0)&&topics.some(t=>t.better===1),'each system is better at something');
 assert.ok(!topics.some(t=>/\d/.test(t.q+t.why+t.say.join()+t.row.join())),'no invented numbers')
});
