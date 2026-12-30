import assert from 'node:assert/strict';
import {matrix,room,fits,repairBytes,formatBits,versionBits,places,MASKS} from './qr.mjs';
// Published example: HELLO WORLD, version 1-M, ten repair bytes.
assert.deepEqual(repairBytes([32,91,11,120,209,114,220,77,67,64,236,17,236,17,236,17],10),[196,35,39,119,235,215,231,226,93,23]);
// Published values: format L/0, M/0, M/5; version 7; places of the small squares; bytes that fit.
assert.equal(formatBits('L',0).toString(2),'111011111000100');assert.equal(formatBits('M',0).toString(2),'101010000010010');assert.equal(formatBits('M',5).toString(2).padStart(15,'0'),'100000011001110');
assert.equal(versionBits(7).toString(2).padStart(18,'0'),'000111110010010100');
assert.deepEqual([places(2),places(7),places(14),places(22)],[[6,18],[6,22,38],[6,26,46,66],[6,26,50,74,98]]);
for(const [v,l,n] of [[1,'M',14],[1,'L',17],[5,'M',84],[5,'L',106],[10,'M',213],[10,'L',271],[15,'L',520],[15,'M',412],[20,'L',858],[22,'L',1003],[22,'M',779]]){assert.ok(fits(n,v,l),v+l);assert.ok(!fits(n+1,v,l),v+l+' is full')}
// Read it back with a reader that knows only the standard, not how it was drawn.
const EC={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28],M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28]};
function read(m){
 const n=m.length,v=(n-17)/4;let f=0;[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]].forEach(([x,y],i)=>{f|=(m[y][x]?1:0)<<i});
 let g=0;for(let i=0;i<8;i++)g|=(m[8][n-1-i]?1:0)<<i;for(let i=8;i<15;i++)g|=(m[n-15+i][8]?1:0)<<i;assert.equal(f,g,'both format marks agree');assert.ok(m[n-8][8]);
 let l,k;for(const a of ['L','M'])for(let b=0;b<8;b++)if(formatBits(a,b)===f){l=a;k=b}assert.ok(l);
 const a=places(v),near=(x,y)=>a.some((cy,i)=>a.some((cx,j)=>!(i+j===0||i===0&&j===a.length-1||j===0&&i===a.length-1)&&Math.abs(x-cx)<3&&Math.abs(y-cy)<3));
 const fixed=(x,y)=>x===6||y===6||x<9&&y<9||x>n-9&&y<9||x<9&&y>n-9||near(x,y)||v>6&&(x>n-12&&y<6||y>n-12&&x<6),bits=[];let up=true;
 for(let r=n-1;r>0;r-=2){if(r===6)r--;for(let i=0;i<n;i++)for(const x of [r,r-1]){const y=up?n-1-i:i;if(!fixed(x,y))bits.push(+(m[y][x]!==(MASKS[k](x,y)===0)))}up=!up}
 const words=[];for(let i=0;i+8<=bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
 const e=EC[l][v-1],data=room(v,l),count=(words.length-data)/e;assert.ok(Number.isInteger(count));const short=count-data%count,len=Math.floor(data/count),b=Array.from({length:count},()=>[]);let p=0;
 for(let i=0;i<=len;i++)for(let j=0;j<count;j++)if(i<len||j>=short&&data%count)b[j].push(words[p++]);assert.equal(p,data);const r=b.map(()=>[]);for(let i=0;i<e;i++)for(let j=0;j<count;j++)r[j].push(words[p++]);b.forEach((d,j)=>assert.deepEqual(repairBytes(d,e),r[j]));
 const s=b.flat().map(x=>x.toString(2).padStart(8,'0')).join('');assert.equal(s.slice(0,4),'0100');const c=v<10?8:16,size=parseInt(s.slice(4,4+c),2),out=[];for(let i=0;i<size;i++)out.push(parseInt(s.slice(4+c+i*8,12+c+i*8),2));return {text:new TextDecoder().decode(new Uint8Array(out)),v,l}
}
for(const n of [1,14,15,60,106,150,213,260,300,412,520,640,858,1003]){const t='https://x.test/a#'.slice(0,n).padEnd(n,'aB3-_zQ9');const r=read(matrix(t));assert.equal(r.text,t,'length '+n)}
assert.equal(read(matrix('Sungai jernih, 5 µg/L · ikan')).text,'Sungai jernih, 5 µg/L · ikan');
assert.equal(matrix('x'.repeat(1004)),null);console.log('qr ok');
