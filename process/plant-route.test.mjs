import assert from 'node:assert/strict';
import {lines,units,inside,onLine,rising,gasRise,spiral} from './plant-route.mjs';
for(const [name,l] of Object.entries(lines)){
 const a=l.path[0],b=l.path.at(-1);
 if(lines[l.from])assert.ok(onLine(l.from,a)<.06,name+' tees off '+l.from);
 else{assert.ok(l.from in units,name);assert.ok(inside(l.from,a),`${name} leaves ${l.from} at ${a}`)}
 assert.ok(l.to in units,name);assert.ok(inside(l.to,b),`${name} reaches ${l.to} at ${b}`)
}
// Follow the water, the gas and the solids from start to finish in both plants.
const chain=(mode,...names)=>names.forEach((n,i)=>{const l=lines[n];assert.ok(!l.in||l.in===mode,n+' exists in mode '+mode);if(i){const p=lines[names[i-1]];assert.ok(p.to===l.from||l.from===names[i-1],names[i-1]+' → '+n)}});
chain(1,'feed','overflow','toOutlet','out');chain(1,'gas','power');
chain(2,'hotFeed','coolFeed','feed','overflow','toOutlet','out','polish','permeate');chain(2,'polish','reject');
chain(2,'gasStore','gasClean','gasEngine','power');chain(2,'gasEngine','gasFuel');chain(2,'sludge','cake','compost');
for(const p of [...rising,...gasRise]){assert.ok(p.every(q=>inside('uasb',q,0)));assert.ok(p.at(-1)[1]>p[0][1],'the reactor flows upwards')}
assert.ok(spiral.every(q=>inside('outlet',q,0)));
console.log('Plant route: '+Object.keys(lines).length+' lines joined end to end OK');
