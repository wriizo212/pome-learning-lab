import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readGlb} from './asset.mjs';
import {lines,units} from './plant-route.mjs';
const X=-1.4,name=/loadModel\('(\w+)'/.exec(fs.readFileSync(new URL('./reactor.mjs',import.meta.url),'utf8'))[1],dir=new URL('./models/',import.meta.url);
const file=fs.readFileSync(new URL(name+'.glb',dir)),parts=readGlb(file.buffer.slice(file.byteOffset,file.byteOffset+file.length)),by=Object.fromEntries(parts.map(p=>[p.name,p]));
assert.deepEqual(Object.keys(by).sort(),['feed-B','front-A','front-B','gas-B','glass-glass','glassrail-B','shell-A','shell-B']);
const box=p=>[0,1,2].map(k=>{let lo=1e9,hi=-1e9;for(let i=k;i<p.position.length;i+=3){lo=Math.min(lo,p.position[i]);hi=Math.max(hi,p.position[i])}return [lo,hi]});
let faces=0;
for(const p of parts){
 const n=p.position.length/3;faces+=p.index.length/3;assert.equal(p.normal.length/3,n);assert.equal(p.uv.length/2,n);
 assert.ok(p.index.every(i=>i<n),p.name+' index');assert.ok(p.uv.every(v=>v>=0&&v<=1),p.name+' uv');
 for(let i=0;i<n;i+=37){const l=Math.hypot(...p.normal.subarray(i*3,i*3+3));assert.ok(Math.abs(l-1)<.03,p.name+' normal '+l)}
}
assert.ok(faces<90000,'stays light: '+faces);
// Nobody walks into it: below head height it stays inside the block the visitor walks around.
const s=by['shell-B'];for(let i=0;i<s.position.length;i+=3)if(s.position[i+1]<1.25)assert.ok(s.position[i]+X>-2.95&&(s.position[i]+X<.14||s.position[i]+X>.05&&s.position[i+1]>.9)&&Math.abs(s.position[i+2])<1.55,'clear of the walkway');
// The pipes still start and end where the water, the light bands and the tours expect them.
const near=(p,q,r)=>{let best=1e9;for(let i=0;i<p.position.length;i+=3)best=Math.min(best,Math.hypot(p.position[i]+X-q[0],p.position[i+1]-q[1],p.position[i+2]-q[2]));return best<=r+.02};
for(const [line,part] of [['feed','feed-B'],['overflow','shell-B'],['gas','gas-B']])for(const q of [lines[line].path.at(-1),lines[line].path[1]])assert.ok(near(by[part],q,lines[line].r*2.4),line+' at '+q);
assert.ok(box(by['shell-A'])[1][1]<=units.uasb[3],'roof height');
// The lifted-off front covers exactly the open side.
const angle=(p)=>{let lo=9,hi=0;for(let i=0;i<p.position.length;i+=3){let a=Math.atan2(p.position[i],p.position[i+2]);if(a<Math.PI)a+=2*Math.PI;lo=Math.min(lo,a);hi=Math.max(hi,a)}return [lo/Math.PI,hi/Math.PI]};
const f=angle(by['front-A']);assert.ok(Math.abs(f[0]-1.71)<.01&&Math.abs(f[1]-2.45)<.01,'front '+f);
for(const set of ['a','b'])for(const k of ['col','nor','rm'])for(const e of ['','-2k'])assert.ok(fs.existsSync(new URL(`${name}-${set}-${k}${e}.webp`,dir)),`${set} ${k}${e}`);
const total=fs.readdirSync(dir).reduce((n,x)=>n+fs.statSync(new URL(x,dir)).size,0);assert.ok(total<15e6,'under 15 MB: '+total);
assert.throws(()=>readGlb(new ArrayBuffer(32)));
console.log('asset ok',faces,'faces',(total/1e6).toFixed(1)+' MB')
