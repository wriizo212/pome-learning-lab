import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readGlb} from './asset.mjs';
import {lines,units} from './plant-route.mjs';
const X=-1.4,page=fs.readFileSync(new URL('./reactor.mjs',import.meta.url),'utf8'),[name,plant]=['uasb','plant'].map(n=>new RegExp(`loadModel\\('(${n}\\w+)'`).exec(page)[1]),dir=new URL('./models/',import.meta.url);
const read=n=>{const file=fs.readFileSync(new URL(n+'p.glb',dir));return readGlb(file.buffer.slice(file.byteOffset,file.byteOffset+file.length))};
const parts=read(name),by=Object.fromEntries(parts.map(p=>[p.name,p]));
assert.deepEqual(Object.keys(by).sort(),['feed-B','front-A','front-B','gas-B','glass-glass','glassrail-B','shell-A','shell-B']);
const box=p=>[0,1,2].map(k=>{let lo=1e9,hi=-1e9;for(let i=k;i<p.position.length;i+=3){lo=Math.min(lo,p.position[i]);hi=Math.max(hi,p.position[i])}return [lo,hi]});
const sound=parts=>{let faces=0;for(const p of parts){
 const n=p.position.length/3;faces+=p.index.length/3;assert.equal(p.normal.length/3,n);assert.equal(p.uv.length/2,n);
 assert.ok(p.index.every(i=>i<n),p.name+' index');assert.ok(p.uv.every(v=>v>=0&&v<=1),p.name+' uv');
 for(let i=0;i<n;i+=37){const l=Math.hypot(...p.normal.subarray(i*3,i*3+3));assert.ok(Math.abs(l-1)<.03,p.name+' normal '+l)}
}return faces};
const faces=sound(parts);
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
// The rest of the plant: every part the page asks for is there, and every unit stays in its own block.
const works=read(plant),has=Object.fromEntries(works.map(p=>[p.name,p])),more=sound(works);assert.ok(more<225000,'plant stays light: '+more);
const code=page+fs.readFileSync(new URL('./reactor-scenery.mjs',import.meta.url),'utf8');
for(const m of code.matchAll(/kit\.(?:part|turn)\('([^']+)'|'((?:cut|yard|integ|mill|turner|glass)-(?:C|D|glass))'/g))assert.ok(has[m[1]||m[2]],'part '+(m[1]||m[2]));
// Below chest height every part is in its unit's block or beside a pipe on the route map.
const blocks={u0:'inlet',u2:'aeration',u3:'engine',u4:'bed',u5:'outlet'};
for(const p of works){const unit=units[blocks[p.name.split('-')[0].replace('f','u')]];if(!unit)continue;for(let i=0;i<p.position.length;i+=3){
 const [x,y,z]=p.position.subarray(i,i+3);if(y>.9||x>unit[0]-.2&&x<unit[1]+.2&&z>unit[4]-.2&&z<unit[5]+.2)continue;
 let d=1e9;for(const l of Object.values(lines))for(let k=1;k<l.path.length;k++){const a=l.path[k-1],b=l.path[k],u=b[0]-a[0],w=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*w)/(u*u+w*w||1)));d=Math.min(d,Math.hypot(x-a[0]-u*t,z-a[2]-w*t))}
 assert.ok(d<.3,`${p.name} blocks the way at ${[x,y,z].map(v=>v.toFixed(2))}`)
}}
for(const set of ['c','d'])for(const k of ['col','nor','rm'])for(const e of ['','-2k'])assert.ok(fs.existsSync(new URL(`${plant}-${set}-${k}${e}.webp`,dir)),`${set} ${k}${e}`);
// Ponds and nature: every part the pages ask for is there and the shapes are sound.
const need=(file,parts)=>{const text=fs.readFileSync(new URL(file,import.meta.url),'utf8');for(const m of text.matchAll(/'((?:site|ex|upper|arm|fore|bucket|tip|bed|aer|wheel|raft|fan)-(?:C|D|glass))'/g))assert.ok(parts.has(m[1]),file+' '+m[1])};
const pond=read('ponds1'),wild=read('nature1'),pondParts=new Set(pond.map(p=>p.name)),many=sound(pond),few=sound(wild);assert.ok(many<135000,'ponds stay light: '+many);assert.ok(few<12000,'nature stays light: '+few);
for(const n of ['ponds3d','pond-water','pond-surface'])need(`./${n}.mjs`,pondParts);
const kinds=new Set(wild.map(p=>p.name.split('-')[0]));for(const k of ['trunk','ripe','unripe','rockA','rockB','rockC','cow','egret','egretneck','birdbody','wing','fish','owlbox','owl','stalk'])assert.ok(kinds.has(k),'nature '+k);
for(const n of ['leaf','n-col','n-nor','turf','estate','laterite','gravel','view'])for(const e of ['','-2k'])assert.ok(fs.existsSync(new URL(`nature1-${n}${e}.webp`,dir)),n+e);
for(const set of ['c','d'])for(const k of ['col','nor','rm'])for(const e of ['','-2k'])assert.ok(fs.existsSync(new URL(`ponds1-${set}-${k}${e}.webp`,dir)),`ponds ${set} ${k}${e}`);
// The crew: every part in a near and a far version, faces outward. Near, a figure is about as heavy as the old one; far away, a quarter of it.
const crew=read('crew1'),who=Object.fromEntries(crew.map(p=>[p.name,p]));sound(crew);const people=fs.readFileSync(new URL('./people.mjs',import.meta.url),'utf8'),worn=[...people.match(/const PART=\{([\s\S]*?)\};/)[1].matchAll(/(\w+):\['(\w+)'/g)];assert.equal(worn.length,18);
for(const [,n] of worn){assert.ok(who[n],'crew '+n);if(n!=='laces')assert.ok(who['far-'+n],'crew far '+n)}
for(const n of ['head','far-head','swatch','plain'])assert.ok(who[n],n);
const twice=new Set(['sleeve','boot','sole','laces']),dressed=far=>['head',...worn.map(w=>w[1]).filter(n=>n!=='hat')].reduce((s,n)=>s+(who[(far?'far-':'')+n]?.index.length||0)/3*(twice.has(n)?2:1),0);
assert.ok(dressed(false)<23000&&dressed(true)<5500,'crew stays light '+dressed(false)+' '+dressed(true));
for(const n of ['head','trousers','sleeve','vest','neck','boot','helmet','hat']){const {position:P,index:I}=who[n],c=[0,0,0];for(let i=0;i<P.length;i++)c[i%3]+=P[i]*3/P.length;let s=0;for(let i=0;i<I.length;i+=3){const [a,b,d]=[0,1,2].map(k=>[0,1,2].map(j=>P[I[i+k]*3+j]-c[j]));s+=a[0]*(b[1]*d[2]-b[2]*d[1])+a[1]*(b[2]*d[0]-b[0]*d[2])+a[2]*(b[0]*d[1]-b[1]*d[0])}assert.ok(s>0,n+' faces outward')}
// The face still fits the eyes, lids and lips that face.mjs lays on it.
const front=(x0,y0)=>{const P=who.head.position;let m=9;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x0)<.006&&Math.abs(P[i+1]-y0)<.005)m=Math.min(m,P[i+2]);return m};
assert.ok(Math.abs(front(0,.0395)+.0918)<.007,'lips '+front(0,.0395));assert.ok(front(.034,.1)<-.07&&front(.034,.1)>-.09,'eyes '+front(.034,.1));
for(const k of ['col','nor','rm'])for(const e of ['','-2k'])assert.ok(fs.existsSync(new URL(`crew1-p-${k}${e}.webp`,dir)),'crew '+k+e);
// What one world downloads: its own models plus the shared nature, with one size of each picture.
const weigh=(sets,sharp)=>fs.readdirSync(dir).filter(x=>sets.some(b=>x.startsWith(b))&&(x.endsWith('.glb')||x.includes('-2k')===sharp)).reduce((n,x)=>n+fs.statSync(new URL(x,dir)).size,0);
const worlds={plant:[name,plant,'nature1','crew1'],ponds:['ponds1','nature1','crew1'],arcade:['nature1','crew1']},weights={};
for(const w in worlds){const big=weigh(worlds[w],true),small=weigh(worlds[w],false);assert.ok(big<=15e6,w+' under 15 MB: '+big);assert.ok(small<=big,w);weights[w]=[big,small].map(v=>(v/1e6).toFixed(1))}
// Packed maps: every place the shader is changed must still exist in this version of Three.js, and the three-map version stays whole.
const T=await import('./three.module.min.js');const {finish}=await import('./asset.mjs');
for(const rm of [null,{}]){const color={},normal={},made={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader},m=finish({color,normal,rm});m.onBeforeCompile(made);const f=made.fragmentShader;
 for(const want of rm?['texelRoughness.b','texelRoughness.r','grain.b*.12']:['vec4 second=texture2D(normalMap','sampledDiffuseColor.a','metalness*second.a','ambientOcclusion = second.b','sqrt(max(0.,1.-dot(slope,slope)))','grain.b*.12'])assert.ok(f.includes(want),want);
 assert.ok(!f.includes('#include <metalnessmap_fragment>')&&!f.includes('#include <aomap_fragment>'));assert.equal(!m.roughnessMap,!rm)}
assert.throws(()=>readGlb(new ArrayBuffer(32)));
// Every model is packed, and small once the server has squeezed it.
{const {gzipSync}=await import('node:zlib');const all=fs.readdirSync(dir).filter(n=>n.endsWith('.glb'));assert.ok(all.length>=7&&all.every(n=>n.endsWith('p.glb')),'packed models only: '+all);const sent=all.reduce((s,n)=>s+gzipSync(fs.readFileSync(new URL(n,dir))).length,0);assert.ok(sent<2.2e6,'shapes on the way '+sent)}
console.log('asset ok',faces,'+',more,'faces',many,'+',few,JSON.stringify(weights),'MB')
