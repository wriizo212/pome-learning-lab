import assert from 'node:assert/strict';
import {PLACES,CHART,band,below,START,CAUSES,SYSTEMS,SUPPORTS,FITS,ending,reasons,CHANGE,TOTAL,riverCase} from './river-case-state.mjs';
const two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0].trim()&&p[1].trim()&&p[0]!==p[1],t)};
for(const p of PLACES){two(p.name);two(p.yes||p.no)}CHART.forEach(c=>two(c.name));CAUSES.forEach(c=>{two(c[0]);two(c[2])});[...SYSTEMS,...SUPPORTS].forEach(x=>{two(x.name);two(x.facts)});CHANGE.forEach(two);
// The three bottles have three different colours, and the river is worse below the outlet.
assert.deepEqual(PLACES.slice(0,3).map(p=>band(p.cod).id),['clear','brown','deep']);assert.equal(START.down,460);
// Nine choices, six endings, none the same as another; the numbers follow the simulator.
const all=SYSTEMS.flatMap(w=>SUPPORTS.map(s=>ending(w.id,s.id)));assert.equal(new Set(all.map(e=>e.id)).size,6);assert.equal(new Set(all.map(e=>e.title)).size,6);
all.forEach(e=>{two(e.title);two(e.storm);two(e.still);reasons(e).forEach(r=>{two(r[0]);two(r[2])});assert.equal(band(e.down).id,e.band)});
const E=(w,s)=>ending(w,s);assert.deepEqual([E(0,'storm').down,E(0,'staff').down,E(1,'staff').down,E(1,'storm').down,E(2,'stages').down,E(2,'staff').down],[240,900,130,372,42,130]);
assert.deepEqual([E(0,'storm').outlet,E(1,'staff').outlet,E(2,'stages').outlet],[5000,2500,1000]);
assert.equal(E(0,'storm').gas,0);assert.equal(E(1,'staff').gas,2360);assert.equal(E(1,'storm').gas,1180);assert.equal(E(2,'stages').water,150);assert.equal(E(2,'storm').water,0);
assert.equal(E(0,'staff').change,2);assert.equal(E(1,'storm').change,0);assert.ok(E(0,'stages').spill&&!E(0,'storm').spill);
FITS.forEach((s,w)=>assert.ok(E(w,s).fit));
// A clean run.
const c=riverCase();assert.equal(c.match('up','clear'),null);for(const id of ['down','up'])assert.equal(c.sample(id),true);assert.equal(c.sample('up'),null);assert.equal(c.sample('out'),true);assert.equal(c.s.page,'test');
assert.equal(c.match('up','clear'),true);assert.equal(c.match('out','deep'),false);assert.equal(c.match('out','brown'),true);assert.equal(c.match('down','deep'),true);assert.equal(c.s.page,'cause');
assert.equal(c.cause(1),false);assert.equal(c.cause(0),true);assert.equal(c.choose(1),true);assert.equal(c.back(),true);assert.equal(c.s.way,null);c.choose(1);c.support('staff');assert.equal(c.guess(0),true);
assert.equal(c.reason(0),null);c.next();c.next();assert.equal(c.s.page,'year');c.next();assert.equal(c.s.page,'end');assert.equal(c.other(),null);assert.equal(c.reason(1),false);assert.equal(c.reason(0),true);
// First answers count: a wrong colour, a wrong cause and a wrong reason cost one each.
assert.equal(Object.keys(c.s.first).length,TOTAL);assert.equal(c.right,TOTAL-3);
assert.equal(c.other(),true);c.choose(0);c.support('staff');c.guess(2);c.next();c.next();c.next();assert.deepEqual(c.s.seen,['1+','0-']);assert.equal(c.right,TOTAL-3);
c.restart();assert.equal(c.sample('tap'),false);c.sample('up');c.sample('out');c.sample('down');assert.equal(c.s.first.sample,false);
console.log('river-case-state.test.mjs ok');
