import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {papers,kinds,figures,licences,licenceState,ai,aiNot,aiGroup} from './sources.mjs';
import {pictures,pictureFor,backup,cueCard} from './demo-ready.mjs';
import {plans,parts} from './demo-plan.mjs';
const both=t=>{const i=t.indexOf('|');assert.ok(i>0&&i<t.length-1&&t.indexOf('|',i+1)<0,t)};
test('every figure has both languages, a kind and a source when it claims one',()=>{
 for(const f of figures){both(f.say);both(f.where);if(f.note)both(f.note);assert.ok(kinds[f.kind],f.kind);for(const k of f.by)assert.ok(papers[k],k);if(f.kind==='src')assert.ok(f.by.length,f.say)}
 const used=new Set(figures.flatMap(f=>f.by));for(const k of Object.keys(papers))assert.ok(used.has(k),k+' is listed but not used');
 for(const r of Object.values(papers))assert.match(r.url,/^https:\/\//)});
test('licences and AI text are complete',()=>{for(const [a,,s] of licences){both(a);both(licenceState[s])}for(const [,u] of ai)both(u);for(const t of [...aiNot,...aiGroup])both(t)});
test('the site no longer says a mill could avoid an amount it releases',()=>{for(const f of ['poster.mjs','i18n.mjs','../index.html','guide-page.mjs'])assert.doesNotMatch(fs.readFileSync(new URL(f,import.meta.url),'utf8'),/45,000/)});
test('each 3D part of the demo has pictures in both languages',()=>{
 for(const [id,k] of Object.entries(pictureFor)){assert.ok(parts[id]);for(const l of ['ms','en'])assert.ok(fs.statSync(new URL(`./demo/${pictures[k].file}-${l}.webp`,import.meta.url)).size>2e4);both(pictures[k].alt);assert.equal(pictures[k].points.length,3);pictures[k].points.forEach(both)}
 for(const p of ['ponds','uasb','lab'])assert.ok(pictureFor[p]);for(const r of backup)r.forEach(both)});
test('the cue card has every part in order',()=>{for(const n of Object.keys(plans)){const h=cueCard(n);assert.equal((h.match(/<tr>/g)||[]).length,plans[n].length+1+backup.length+1);assert.doesNotMatch(h,/undefined|\|/)}});
