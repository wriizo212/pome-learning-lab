import assert from 'node:assert/strict';
import '../role-games.js';
const {list,build,practice,Tally}=globalThis.RoleGames;
let seed=1;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const twoLang=(t,at)=>{assert.equal(typeof t,'string',at);const p=t.split('|');assert.equal(p.length,2,at+': '+t);assert.ok(p[0].trim()&&p[1].trim(),at)};
for(const g of list)for(const t of [g.title,g.subtitle,g.goal,g.role,...g.how])twoLang(t,g.id);
let n=0;const maxes={};
for(const g of list)for(let k=0;k<400;k++){
 const steps=build(g.id,rng);assert.equal(new Set(steps.map(s=>s.id)).size,steps.length);
 for(const s of [practice[g.id](),...steps]){
  n++;twoLang(s.ask,s.id);twoLang(s.hint,s.id);twoLang(s.done,s.id);
  assert.ok(s.options.length>=2&&s.options.length<=4,'fits keys 1–4 and fingers');assert.equal(s.options.filter(o=>o.ok).length,1,g.id+' '+s.id+' has one answer');
  for(const o of s.options){twoLang(o.text,s.id);twoLang(o.why,s.id);if(o.slip)twoLang(o.slip,s.id)}
  assert.equal(new Set(s.options.map(o=>o.text)).size,s.options.length,'no repeated option in '+s.id);
  if(s.act==='hop')assert.ok(!s.options.some(o=>o.spot===s.at),'the current stop is not an option')
 }
 // Same number of points for everyone, whatever mix of questions they get.
 const t=new Tally(steps);(maxes[g.id]??=t.max);assert.equal(t.max,maxes[g.id]);
 for(const s of steps){const r=t.answer(s,s.options.find(o=>o.ok));assert.equal(r.points,2);assert.ok(t.answer(s,s.options.find(o=>o.ok)).again,'a second click adds nothing')}
 assert.equal(t.total,t.max);assert.equal(t.stars,3);
 const w=new Tally(steps);const p=practice[g.id]();w.answer(p,p.options.find(o=>!o.ok));w.answer(p,p.options.find(o=>o.ok));assert.equal(w.total,0,'practice never counts');
 for(const s of steps){w.answer(s,s.options.find(o=>!o.ok));w.answer(s,s.options.find(o=>o.ok))}assert.equal(w.total,w.max/2);
 const z=new Tally(steps);for(const s of steps){const bad=s.options.filter(o=>!o.ok);z.answer(s,bad[0]);const r=z.answer(s,bad[1]||bad[0]);assert.ok(r.shown);assert.equal(r.points,0)}assert.equal(z.total,0);assert.equal(z.stars,1);
 if(g.id==='courier')assert.equal(new Set(steps.filter(s=>s.act==='fetch').map(s=>s.options.find(o=>o.ok).spot)).size,4,'each place once');
 if(g.id==='evidence')assert.equal(steps.filter(s=>s.options.at(-1).ok).length,1,'one case has no good evidence')
}
// The right answer does not sit in one position.
for(const g of list){const at=[0,0,0,0];for(let k=0;k<600;k++)for(const s of build(g.id,rng))if(!s.options.at(-1).none||!s.options.at(-1).ok)at[s.options.findIndex(o=>o.ok)]++;const used=at.filter(Boolean);assert.ok(used.length>=3&&Math.min(...at.slice(0,3))>Math.max(...at)*.5,g.id+' '+at)}
console.log('PASS: '+n+' decisions, one answer each, both languages, equal points '+JSON.stringify(maxes)+', no duplicate or practice points.');
