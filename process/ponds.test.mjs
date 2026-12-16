import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {pondTalk,shifts,fieldNotes} from './pond-voices.mjs';
import {voiceURL} from './voice-index.mjs';

import {layers} from './pond-layers.mjs';
const scripts=new Set();
function expectAudio(line){
 const url=voiceURL(line);
 assert.ok(url,'No audio for '+line);
 assert.ok(statSync(url).size>3000);
 scripts.add(url.href)
}
for(const stage of layers){assert.equal(stage.length,3);for(const row of stage)expectAudio(row.join('. '))}
let dirty=false,rendered=0;
const quests=Object.fromEntries(shifts.filter(s=>s.job).map(s=>[s.job,{}]));
const trees=pondTalk({quests,renderQuests(){rendered++},isPolluted:()=>dirty});
assert.equal(trees.length,7);
for(const [i,tree] of trees.entries()){
 const role=shifts[i];
 dirty=false;expectAudio(tree.start());dirty=true;expectAudio(tree.start());
 assert.notEqual(role.hello,role.rain);
 for(const k of ['question','yes','no','work','passing','bye'])expectAudio(tree[k]);
 const answers=tree.options('question');
 assert.equal(answers[role.correct][1],'yes');
 assert.equal(answers[1-role.correct][1],'no');
 for(const [,id] of [...answers,...tree.options('start')])assert.ok(id==='end'||tree[id],id);
 if(role.job){
  expectAudio(tree.task());assert.ok(quests[role.job].on);
  quests[role.job].done=true;expectAudio(tree.thanks);
  assert.ok(tree.options().some(([,id])=>id==='thanks'))
 }
}
assert.equal(rendered,5);
for(const note of Object.values(fieldNotes))expectAudio(note.join('. '));
const scene=readFileSync(new URL('./ponds3d.mjs',import.meta.url),'utf8');
const play=readFileSync(new URL('./play.mjs',import.meta.url),'utf8');
for(const [,title,body] of play.matchAll(/'ponds:[^']+':\['([^']+)','([^']+)'\]/g))expectAudio(title+'. '+body);
const labels=[...scene.matchAll(/label\('([^']+)'/g)];
for(const [,name] of labels){
 const id='ponds:'+name.toLowerCase();
 assert.ok(fieldNotes[id]||play.includes("'"+id+"':"),'Missing '+id)
}
console.log(labels.length+' stage labels, '+scripts.size+' voice assets, 7 conversations, 5 jobs OK');
