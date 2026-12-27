// The levels, the challenge of the day and the saved stars of the Mill Arcade.
import assert from 'node:assert/strict';import '../arcade-level.js';import {ORDER} from './goal-model.mjs';import fs from 'node:fs';
const A=globalThis.ArcadeLevel,mem={},store={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}};A.use(store);
assert.deepEqual(A.LEVELS.map(l=>l.n),[1,2,3]);for(const l of A.LEVELS)for(const t of [l.name,l.say])assert.equal(t.split('|').length,2);
// Every game of the pool gets its day, and two days in a row never have the same game.
const days=[...Array(28)].map((_,i)=>A.dayOf(new Date(2027,1,1+i)));assert.equal(days[0],'2027-02-01');assert.deepEqual([...new Set(days.map(A.gameOf))].sort(),[...A.POOL].sort());for(let i=1;i<28;i++)assert.notEqual(A.gameOf(days[i]),A.gameOf(days[i-1]));
// The same day deals the same numbers, another day does not.
const deal=d=>{A.play(d);A.deal();return [...Array(30)].map(()=>A.random())};assert.deepEqual(deal('2027-02-01'),deal('2027-02-01'));assert.notDeepEqual(deal('2027-02-01'),deal('2027-02-02'));assert.ok(deal('2027-02-03').every(x=>x>=0&&x<1));
{const r=A.row('x'),n=[0,0,0,0];for(let i=0;i<4000;i++)n[Math.floor(r()*4)]++;assert.ok(n.every(v=>v>850&&v<1150),String(n))}
// The day is always played at the usual level; the level that was chosen comes back after it.
A.level=3;A.play('2027-02-01');assert.equal(A.level,2);A.play(null);assert.equal(A.level,3);A.deal();assert.ok(A.random()!==A.random());A.level=9;assert.equal(A.level,3);
A.keep('leak',2);assert.equal(A.read().best.leak,32);A.level=2;A.keep('leak',3);assert.equal(A.read().best.leak,32);A.level=3;A.keep('leak',3);assert.equal(A.read().best.leak,33);A.keep('leak',0);assert.equal(A.read().best.leak,33);
A.play('2027-02-01');A.keep('arena',1);A.keep('arena',3);assert.deepEqual(A.read().day,{at:'2027-02-01',stars:1});assert.equal(A.read().best.arena,23);A.play(null);
for(const bad of ['{','null','{"v":2}','{"v":1,"best":{"leak":99,"x y":12,"arena":"33"},"day":{"at":"<b>","stars":3}}']){mem[A.KEY]=bad;assert.deepEqual(A.read(),{v:1,best:{},day:null})}
// The page groups its ten games under the goals they count for.
const src=fs.readFileSync(new URL('../arcade.js',import.meta.url),'utf8');let n=0;for(const [goal,ids] of [...src.matchAll(/(harm|choose|systems): \['[^']+', \[([^\]]+)\]\]/g)].map(m=>[m[1],m[2].match(/\w+/g)]))for(const id of ids){n++;assert.ok(ORDER[goal].includes(id),goal+' '+id);assert.ok(fs.existsSync(new URL('./games/'+id+'.webp',import.meta.url)),id)}assert.equal(n,10);
console.log('PASS: levels, a fair challenge of the day, saved stars and ten games under their goals');
