import assert from 'node:assert/strict';import fs from 'node:fs';
import {STATIONS} from './mill-model.mjs';
globalThis.Missions=undefined;const src=fs.readFileSync(new URL('../mill-games.js',import.meta.url),'utf8');
try{new Function(src)()}catch(e){if(!globalThis.MillGames)throw e}
const G=globalThis.MillGames,two=t=>{const p=t.split('|');assert.equal(p.length,2,t);assert.ok(p[0].trim()&&p[1].trim(),t);assert.ok(!/[—–]/.test(t),t)};
let seed=7;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
assert.equal(G.BINS.length,4);G.BINS.forEach(b=>{two(b.name);two(b.use)});assert.equal(G.ITEMS.length,9);
for(const x of G.ITEMS){[x.name,x.from,x.why].forEach(two);assert.ok(G.BINS[x.bin],x.id);const others=[0,1,2,3].filter(i=>i!==x.bin);assert.deepEqual(Object.keys(x.no).map(Number).sort(),others,x.id);Object.values(x.no).forEach(two)}
assert.deepEqual(G.ITEMS.filter(x=>x.bin===3).map(x=>x.id),['cond','sludge','wash'],'POME has the same three sources as the mill model');
for(let n=0;n<400;n++){const d=G.deal(rng);assert.equal(new Set(d).size,9);assert.notEqual(d[0].bin,3);for(let i=2;i<9;i++)assert.ok(!(d[i].bin===d[i-1].bin&&d[i].bin===d[i-2].bin))}
assert.equal(G.STREAMS.length,3);for(const s of G.STREAMS){[s.name,s.machine,s.sign,s.ask].forEach(two);assert.ok(s.wrong>s.normal+2);assert.equal(s.fix.length,3);s.fix.flat().forEach(two)}
// Two samples always settle it: at most one jar differs from a normal day, and the third follows.
G.STREAMS.forEach(w=>{const off=G.STREAMS.filter(s=>G.reading(s,w.id)!==s.normal);assert.equal(off.length,1);assert.equal(off[0],w)});assert.equal(G.JARS,2);
// Every card of the mill has its English clip, and the overview too.
for(let i=0;i<=STATIONS.length;i++){const f=new URL(`./cast/mill-${i}.mp3`,import.meta.url);assert.ok(fs.statSync(f).size>2e4,'mill-'+i)}
console.log('mill games ok');
