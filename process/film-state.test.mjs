import assert from 'node:assert/strict';import fs from 'node:fs';
import {shows,chapters,places,placeAt,chapterAt,asks,due,clock,small,LENGTH} from './film-state.mjs';
assert(shows());assert(!shows({passed:true}));assert(shows({passed:true,search:'?film'}));
for(const q of ['?debug=1','?demo=5','?go=lab','?easy','?pintu'])assert(!shows({search:q}),q);
assert(!shows({hash:'#lab'}));assert(!shows({step:2}));assert(shows({step:1}));
for(let i=1;i<chapters.length;i++)assert(chapters[i].at>chapters[i-1].at);assert.equal(chapters[0].at,0);
for(const p of places){assert(p.from<p.till&&p.till<=LENGTH);if(p.to.mill)assert(p.to.mill>=1&&p.to.mill<=8)}
assert.equal(placeAt(60).to.river,true);assert.equal(placeAt(84),null);assert.equal(placeAt(2),null);
assert.equal(chapterAt(0),0);assert.equal(chapterAt(36),2);assert.equal(chapterAt(119),6);
for(const a of asks){assert.equal(a.a.filter(x=>x[1]).length,1);assert(a.back<a.at);for(const s of [a.q,a.yes,a.no,...a.a.map(x=>x[0])])assert.equal(s.split('|').length,2)}
for(const c of [...chapters.map(c=>c.name),...places.map(p=>p.say)])assert.equal(c.split('|').length,2);
const none=new Set();assert.equal(due(35.2,35.4,none),0);assert.equal(due(35.2,35.4,new Set([0])),-1);assert.equal(due(10,60,none),-1);assert.equal(due(40,35,none),-1);
assert.equal(clock(0),'0:00');assert.equal(clock(119.6),'1:59');
assert(small({width:390,ratio:2}));assert(!small({width:1366}));assert(small({width:1920,save:true}));assert(small({line:'2g'}));assert(small({line:'slow-2g'}));assert(!small({width:1366,line:'3g'}));assert(small({width:932,ratio:3}));assert(!small({width:1180,ratio:2}));
// Both caption files hold the same lines at the same times, inside the film.
const cues=l=>[...fs.readFileSync(new URL(`./film/${l}.vtt`,import.meta.url),'utf8').replace(/\r/g,'').matchAll(/([\d:.]+) --> ([\d:.]+)\n(.+)/g)].map(m=>[m[1],m[2],m[3]]);
const en=cues('en'),ms=cues('ms');assert(en.length>25);assert.deepEqual(en.map(c=>c.slice(0,2)),ms.map(c=>c.slice(0,2)));
const sec=s=>s.split(':').reduce((a,b)=>a*60+ +b,0);let last=0;for(const [a,b] of en){assert(sec(a)>=last-.001&&sec(b)>sec(a)&&sec(b)<=LENGTH);last=sec(b)}
for(const [,,t] of [...en,...ms])assert(t.length<=90,t);
console.log('film-state ok')
