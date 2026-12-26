import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {english,rows} from './words-camera.mjs';
const MS=/\b(yang|dan|untuk|dengan|tangan|kamera|jari|sasaran|tahan|tekan|pilih|wajah|stesen|kad|cubit|semula|latihan|kawalan|tutup|buka|mod|papan|kalibrasi|pelayar|izin|tiada|terus|gerakan|zum|pengesanan|leret|injap)\b/i;
const ID=/^[a-zA-Z0-9_\-#.[\]="*:,() ]*$/;
test('every Malay sentence in the hand controls has English',()=>{
 const gone=[];
 for(const f of ['gesture/camera.js','gesture/camera-support.js','gesture/practice.mjs','gesture/pome.mjs','gesture/board.mjs','gesture/quiz-controls.mjs','gesture/gesture-engine.mjs']){
  const s=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
  for(const m of s.matchAll(/'([^'\n]{4,})'/g)){const t=m[1];if(/^ · | · $/.test(t)||/[<>{}=]|=>|\);|\bconst\b/.test(t)||!MS.test(t)||(ID.test(t)&&!/ /.test(t)))continue;if(english(t)==null)gone.push(f+': '+t)}
  for(const m of s.matchAll(/>([^<>`]{3,}?)</g)){const t=m[1];if(/[={};]|\$|=>/.test(t)||!MS.test(t))continue;if(english(t)==null)gone.push(f+': > '+t)}
 }
 assert.deepEqual([...new Set(gone)],[]);
});
test('changing parts are kept and translated',()=>{
 assert.equal(english('🙌 Zum dua tangan: 120%'),'🙌 Two-hand zoom: 120%');
 assert.equal(english('Kamera aktif · 2 Jari (Telunjuk+Tengah)'),'Camera on · 2 finger(s) (Index+Middle)');
 assert.equal(english('Saringan dipilih. Tekan stesen untuk meletakkan kad.'),'Screen chosen. Press a station to place the card.');
 assert.equal(english('Wajah sedia. Kiri=A · kanan=B · atas=C · bawah=D. Tahan 1.5 saat.'),'Face ready. Left=A · right=B · up=C · down=D. Hold 1.5 seconds.');
 assert.equal(english('Oxygen sample'),null);
});
test('no row is empty or doubled',()=>{const k=rows.map(r=>r[0]);assert.equal(new Set(k).size,k.length);for(const [a,b] of rows){assert.ok(a&&b);assert.equal((a.match(/\{n?\}/g)||[]).length,(b.match(/\{n?\}/g)||[]).length,a)}});
