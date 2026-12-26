import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {byTouch,stickAt} from './by-touch.mjs';
test('keys become the names of the buttons, in both languages',()=>{
 assert.equal(byTouch('Walk up to a worker and press E to talk.'),'Walk up to a worker and tap Interact to talk.');
 assert.equal(byTouch('Press F to spray.'),'Tap Use to spray.');
 assert.equal(byTouch('Hampiri seorang pekerja dan tekan E untuk bercakap.'),'Hampiri seorang pekerja dan ketik Buat untuk bercakap.');
 assert.equal(byTouch('Isi di tepi kolam dengan F, kemudian tekan E.'),'Isi di tepi kolam dengan butang Guna, kemudian ketik Buat.');
});
test('other text stays the same',()=>{for(const t of ['Vitamin E','E. coli','Bahagian F siap','Press the button'])assert.equal(byTouch(t),t)});
test('no job or conversation still names a key on a phone',()=>{
 const left=[];for(const f of ['play.mjs','pond-voices.mjs','words-crew.mjs'])for(const m of fs.readFileSync(new URL(f,import.meta.url),'utf8').matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.)*?\b(?:press|tekan|with|dengan) [EFQ]\b(?:(?!\1)[^\\\n]|\\.)*)\1/gi)){const t=byTouch(m[2]);if(/\b(?:press|tekan|with|dengan) [EFQ]\b/i.test(t))left.push(t)}
 assert.deepEqual(left,[])});
test('the stick: rest, half way, edge',()=>{
 assert.deepEqual(stickAt(3,4,50),{x:0,y:0,run:false});
 const half=stickAt(0,-25,50);assert.ok(Math.abs(half.y-.5)<1e-9&&!half.run);
 const far=stickAt(0,-90,50);assert.ok(Math.abs(far.y-1)<1e-9&&far.run);
 const side=stickAt(60,0,50);assert.ok(Math.abs(side.x-1)<1e-9&&Math.abs(side.y)<1e-9)});
