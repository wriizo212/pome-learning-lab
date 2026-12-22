import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {LostWatch,Reaction,moodFor} from './mira-guide.mjs';
import {tests,extraLines,recorded} from './voyage.mjs';
for(const hz of [20,60,120]){
 const w=new LostWatch(),dt=1/hz;let events=[];
 for(let t=0;t<6;t+=dt)events.push(w.update(dt,8-t));
 assert.ok(events.every(e=>e===null),'steady progress needs no help');
 events=[];let when=0;
 for(let t=0;t<30;t+=dt){const e=w.update(dt,3);if(e){events.push(e);when=t}}
 assert.deepEqual(events,['lost'],'help is offered once, not every frame');assert.ok(when>10&&when<12);
 assert.equal(w.update(dt,2.2),'found');assert.equal(w.lost,false);
 w.dismiss(5);events=[];for(let t=0;t<14;t+=dt)events.push(w.update(dt,5));assert.ok(events.every(e=>!e),'waits longer after being dismissed');
 w.reset();let away=0,seen=null;for(let t=0;t<12&&!seen;t+=dt){away+=dt;seen=w.update(dt,3+away*1.5)}
 assert.equal(seen,'lost');assert.ok(away<9,'flying away is noticed sooner')
}
const r=new Reaction();r.set('worry',1);r.step(.4);r.set('happy',.5,true);assert.equal(r.step(.1),'happy');assert.equal(r.step(.5),null);assert.ok(r.hop<1);
assert.equal(moodFor('told',{ok:false}),'think');assert.equal(moodFor('told',{ok:true}),'happy');assert.equal(moodFor('done',{score:.3}),'think');
// Every line exists in both languages, and every recording it promises is on disk.
for(const [key,line] of Object.entries(extraLines)){
 const [en,ms]=line.split('|');assert.ok(en&&ms,key+' has both languages');
 for(const lang of recorded(key))assert.ok(statSync(new URL('./mira/'+lang+'/'+key+'.mp3',import.meta.url)).size>4000,key+' '+lang)
}
assert.deepEqual(recorded('intro'),['en','ms']);assert.deepEqual(recorded('lost'),['en']);
for(const t of tests)assert.ok(t[1].length===4);
console.log('PASS: help is offered once and on time at three rates, reactions replace each other, captions exist in both languages.');
