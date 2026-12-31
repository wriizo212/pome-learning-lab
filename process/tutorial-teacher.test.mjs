import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {STEPS,LENGTH,LESSONS,doneFrom,practiceLink,videoLink} from './tutorial-teacher.mjs';
import {stepAt,passed} from './tutorial-state.mjs';
const both=t=>typeof t==='string'&&t.split('|').length===2&&t.split('|').every(x=>x.trim());
test('eight steps for the teacher, in order and in two languages',()=>{
 assert.equal(STEPS.length,8);STEPS.forEach((s,i)=>{assert.ok(both(s.name)&&both(s.say),s.id);assert.ok(s.at<s.till&&s.till<=LENGTH);if(i)assert.ok(s.at>STEPS[i-1].till);if(s.do)assert.ok(both(s.do))});
 assert.deepEqual(LESSONS,['make','add','help','reflect']);assert.equal(stepAt(0,STEPS),0);assert.equal(stepAt(169,STEPS),7)});
test('the teacher’s stops open once each',()=>{for(const id of LESSONS){const s=STEPS.find(x=>x.id===id),done=new Set();assert.equal(passed(s.till-.2,s.till+.05,done,STEPS),s);done.add(id);assert.equal(passed(s.till-.2,s.till+.05,done,STEPS),null)}});
test('the address keeps only the names of known practices',()=>{
 assert.deepEqual(doneFrom('make,make,<b>,help'),['make','help']);assert.deepEqual(doneFrom(null),[]);
 assert.equal(practiceLink('add',['make']),'guru.html?latihan=add&siap=make');assert.equal(videoLink('make',new Set(['make'])),'tutorial.html?guru&ke=make&siap=make')});
test('the teacher’s captions stay in order and inside the video',()=>{
 for(const l of ['en','ms']){const v=readFileSync(new URL(`./tutorial/teach-${l}.vtt`,import.meta.url),'utf8'),t=[...v.matchAll(/(?:\d+:)?(\d+):(\d+\.\d+) --> (?:\d+:)?(\d+):(\d+\.\d+)/g)].map(m=>[+m[1]*60+ +m[2],+m[3]*60+ +m[4]]);assert.ok(t.length>=40,l);t.forEach(([a,b],i)=>{assert.ok(b>a&&b<=LENGTH+.1);if(i)assert.ok(a>=t[i-1][1]-.001)})}});
