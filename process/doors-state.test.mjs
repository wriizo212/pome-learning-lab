import assert from 'node:assert/strict';import fs from 'node:fs';
import {shows,doors,doorOf} from './doors-state.mjs';
import {shows as film} from './film-state.mjs';
assert(!shows());assert(shows({waiting:true}));assert(shows({search:'?pintu'}));assert(shows({search:'?pintu',waiting:false}));
for(const q of ['?debug=1','?demo=5','?go=lab','?easy','?film'])assert(!shows({search:q,waiting:true}),q);
assert(!shows({hash:'#lab',waiting:true}));
// The film and the doors never ask for the page at the same time.
for(const q of ['','?pintu','?film'])for(const passed of [true,false])assert(!(film({search:q,passed})&&shows({search:q,waiting:passed})),q+passed);
assert.deepEqual(doors.map(d=>d.id),['murid','guru','teroka']);assert.equal(doorOf('guru').name,'Teacher|Guru');assert.equal(doorOf('x'),null);
const here=['easy','lesson','plant','mill','river'];
for(const d of doors){assert(d.ways.length>=2&&d.ways.length<=4);assert.equal(new Set(d.ways.map(w=>w.id)).size,d.ways.length);
 for(const t of [d.name,d.say,d.ask,...d.ways.flatMap(w=>[w.name,w.say])]){const p=t.split('|');assert.equal(p.length,2,t);assert(p.every(x=>x.trim()&&x.length<=56),t)}
 for(const w of d.ways)assert(here.includes(w.to)||fs.existsSync(new URL('../'+w.to.split('?')[0],import.meta.url)),w.to);
 for(const k of ['','-s','-w','-ws'])assert(fs.existsSync(new URL(`./doors/${d.id}${k}.webp`,import.meta.url)),d.id+k)}
console.log('doors-state ok');
