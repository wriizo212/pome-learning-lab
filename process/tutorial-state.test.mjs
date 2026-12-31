import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {STEPS,LENGTH,stops,stepAt,passed,cardFaults,turned,NUMBERS} from './tutorial-state.mjs';
import {PRACTICE,good} from './tutorial-practice.mjs';
import {SETS} from './think-state.mjs';
const both=t=>typeof t==='string'&&t.split('|').length===2&&t.split('|').every(x=>x.trim());
test('eight steps in order, inside the video, in two languages',()=>{
 assert.equal(STEPS.length,8);STEPS.forEach((s,i)=>{assert.ok(both(s.name)&&both(s.say),s.id);assert.ok(s.at<s.till&&s.till<=LENGTH);if(i)assert.ok(s.at>STEPS[i-1].till);if(s.do)assert.ok(both(s.do))});
 assert.deepEqual(stops.map(s=>s.id),['card','before','mission','look']);assert.equal(stepAt(0),0);assert.equal(stepAt(60),3);assert.equal(stepAt(149),7)});
test('a stop opens once, when the video passes it, and not after a jump',()=>{
 const s=stops[0],done=new Set();assert.equal(passed(s.till-.2,s.till+.05,done),s);assert.equal(passed(5,s.till+3,done),null);assert.equal(passed(s.till+1,s.till-1,done),null);done.add('card');assert.equal(passed(s.till-.2,s.till+.05,done),null)});
test('the practice card says what is missing',()=>{
 assert.deepEqual(Object.keys(cardFaults({})),['no','face']);assert.deepEqual(cardFaults({no:'12',code:'4821',face:'otter'}),{});assert.deepEqual(cardFaults({no:'12',code:'',face:'otter'}),{});
 assert.deepEqual(Object.keys(cardFaults({no:'61',code:'48',face:'otter'})),['no','code']);for(const t of Object.values(cardFaults({no:'0',code:'x'})))assert.ok(both(t))});
test('the practice tasks have one right answer each and are not tasks of the lesson',()=>{
 const right=[{oxygen:4,fish:5},['grow-a','grow-b','grow-c','grow-d'],'snail',['number','device']],wrong=[{oxygen:3,fish:5},['grow-b','grow-a','grow-c','grow-d'],'frog',['coat','device']];
 PRACTICE.forEach((t,i)=>{assert.ok(both(t.ask));assert.equal(good(t,right[i]),true,t.kind);assert.equal(good(t,wrong[i]),false,t.kind);assert.equal(good(t,null),false)});
 const real=[...SETS.a,...SETS.b].map(t=>t.ask);for(const t of PRACTICE)assert.ok(!real.includes(t.ask))});
test('the back of the model counts from both sides',()=>{assert.equal(turned(0),false);assert.equal(turned(Math.PI),true);assert.equal(turned(-Math.PI*.8),true);assert.equal(turned(Math.PI*2),false);assert.equal(turned(Math.PI*3),true);assert.equal(NUMBERS.length,3)});
test('the captions stay in order and inside the video',()=>{
 for(const l of ['en','ms']){const v=readFileSync(new URL(`./tutorial/${l}.vtt`,import.meta.url),'utf8'),t=[...v.matchAll(/(?:\d+:)?(\d+):(\d+\.\d+) --> (?:\d+:)?(\d+):(\d+\.\d+)/g)].map(m=>[+m[1]*60+ +m[2],+m[3]*60+ +m[4]]);assert.ok(t.length>=30,l);t.forEach(([a,b],i)=>{assert.ok(b>a&&b<=LENGTH+.1);if(i)assert.ok(a>=t[i-1][1]-.001)})}});
