/*
 Builds the offline files for POME Lab: icons, manifest and sw.js.
 Run after changing files or bumping the ?v= version:  node tools/build-pwa.cjs
 The service worker precaches every page, script, style and image (except the large
 gesture-camera models and voice clips, which are cached on first use).
*/
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execSync}=require('child_process');
const root=path.join(__dirname,'..');process.chdir(root);

/* ---- icons: a small PNG encoder, lime droplet on dark green ---- */
function png(size){
 const px=Buffer.alloc(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4;let r=12,g=38,b=32,a=255;
  // rounded square background
  const m=.18,cx=Math.min(Math.max(u,m),1-m),cy=Math.min(Math.max(v,m),1-m);if(Math.hypot(u-cx,v-cy)>m){a=0}
  // droplet: circle + triangle tip
  const dx=u-.5,dy=v-.58,inCircle=Math.hypot(dx,dy)<.24,inTip=v>.16&&v<.42&&Math.abs(dx)<(v-.16)*.85;
  if(a&&(inCircle||inTip)){r=217;g=245;b=138}
  // leaf highlight
  if(a&&Math.hypot(u-.42,v-.6)<.07){r=20;g=52;b=43}
  px[i]=r;px[i+1]=g;px[i+2]=b;px[i+3]=a}
 const raw=Buffer.alloc(size*(size*4+1));for(let y=0;y<size;y++){raw[y*(size*4+1)]=0;px.copy(raw,y*(size*4+1)+1,y*size*4,(y+1)*size*4)}
 const crcT=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
 const crc=b=>{let c=0xffffffff;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
 const chunk=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}
fs.mkdirSync('icons',{recursive:true});
for(const s of [192,512])fs.writeFileSync(`icons/icon-${s}.png`,png(s));

/* ---- manifest ---- */
fs.writeFileSync('manifest.webmanifest',JSON.stringify({
 name:'POME Lab — Effluent to opportunity',short_name:'POME Lab',lang:'ms',
 description:'Interactive palm oil mill effluent treatment lab for secondary-school learners.',
 start_url:'./index.html',scope:'./',display:'standalone',background_color:'#0d1717',theme_color:'#102b24',
 icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]
},null,1));

/* ---- service worker ---- */
// The names and contents are those in Git's index, which is what GitHub Pages serves. Run
// "git add" first. Each file keeps its Git blob id, so an update downloads only what changed.
const index=execSync('git ls-files -s',{encoding:'utf8',maxBuffer:1e8}).trim().split('\n').map(l=>{const [,id,f]=l.match(/^\d+ (\w+) \d+\t(.*)$/);return [f,id]}).filter(([f])=>!/^(tools\/|README|CHANGELOG|LICENSES|\.|sw\.js$|offline-files\.json$)/.test(f)&&!/\.test\./.test(f)&&!/-2k\.webp$|\.mp4$/.test(f)); // the film needs the internet; the sharpest maps are saved on first use; offline, the 1024 ones stand in
const media=index.filter(([f])=>f.endsWith('.mp3')||/gesture\/vendor\//.test(f)),app=index.filter(e=>!media.includes(e));
// The exact address each file is asked for, with its ?v=, so nothing is downloaded twice.
const loaderV=/const V='(\w+)'/.exec(fs.readFileSync('process/loader3d.mjs','utf8'))[1],asked=new Map();
for(const [f] of app){if(!/\.(m?js|css|html)$/.test(f))continue;const s=fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 for(const m of s.matchAll(/["'`(]([\w.\/-]+\.(?:m?js|css))\?v=([\w${}-]+)/g)){const t=path.posix.join(path.posix.dirname(f),m[1]),v=m[2]==='${V}'?loaderV:m[2];if(!fs.existsSync(t))continue;if(!asked.has(t))asked.set(t,new Set());asked.get(t).add(v)}}
for(const [f,v] of asked)if(v.size>1){console.error('One file, several versions: '+f+' '+[...v].join(', '));process.exitCode=1}
const list=app.map(([f,id])=>['./'+f+(asked.has(f)?'?v='+[...asked.get(f)][0]:''),id.slice(0,12)]);
const core=/^\.\/(index|arcade)\.html|^\.\/(icons|arcade)\.js|\.css|manifest|^\.\/icons\/|^\.\/process\/(i18n|poster|scenario|lesson|loader3d|decision|pwa|learner|words|demo|demo-plan|demo-ready|print|sources|sources-panel|first-path|first-path-state|report|align|evidence|route-cases|skills|shift-cases|viva-state|settling-state|light-state|records-state|bag)\.mjs/;
const sum=l=>require('crypto').createHash('sha1').update(l.map(e=>e.join(' ')).join('\n')).digest('hex').slice(0,10);
const sizes=l=>l.reduce((n,[f])=>n+fs.statSync(f).size,0),voices=media.filter(([f])=>f.endsWith('.mp3')),hands=media.filter(([f])=>!f.endsWith('.mp3')&&!/nosimd|face_landmarker/.test(f));
// The hand camera needs only the files for this kind of browser. Mira's clips carry a ?v=.
const clip=f=>'./'+f+(f.startsWith('process/mira/')?'?v='+(/\.mp3\?v=(\w+)/.exec(fs.readFileSync('process/adventure.mjs','utf8'))||[])[1]:'');
const version=sum(list),mediaVersion=sum(media);
fs.writeFileSync('offline-files.json',JSON.stringify({app:list.length+1,cache:'pomelab-media-'+mediaVersion,voices:{bytes:sizes(voices),files:voices.map(([f])=>clip(f))},hands:{bytes:sizes(hands),files:hands.map(([f])=>'./'+f)}}));
fs.writeFileSync('sw.js',`/* POME Lab offline cache. Generated by tools/build-pwa.cjs: do not edit by hand.
   APP holds the pages, scripts, styles and pictures of one version. MEDIA holds voices and
   hand-camera files saved on first use, and is kept when only the app changes. */
const APP='pomelab-app-${version}',MEDIA='pomelab-media-${mediaVersion}';
const FILES=${JSON.stringify(list.concat([['./offline-files.json','m-'+mediaVersion]]))};
const CORE=${core};
const LOG='./__files.json',known=new Map(FILES.map(([u,id])=>[new URL(u,self.registration?.scope||location.href).href,id]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// Git's own fingerprint of a file. It shows whether the server sent the right version.
async function matches(res,id){if(id.startsWith('m-'))return true;const b=new Uint8Array(await res.clone().arrayBuffer()),h=new TextEncoder().encode('blob '+b.length+'\\0'),a=new Uint8Array(h.length+b.length);a.set(h);a.set(b,h.length);
 const d=new Uint8Array(await crypto.subtle.digest('SHA-1',a));return [...d].map(x=>x.toString(16).padStart(2,'0')).join('').startsWith(id)}
async function get(url,id,how){for(let n=0;;n++)try{const r=await fetch(new Request(url,{cache:n?'reload':how}));if(!r.ok)throw Error(r.status);const good=await matches(r,id);if(good||n)return {r,good}}catch(e){if(n>1)throw e;await wait(400*(n+1))}}
const readLog=async c=>{try{return await (await c.match(LOG)).json()}catch{return {}}},writeLog=(c,o)=>c.put(LOG,new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}}));
// Save every file that is missing or was not the right version. Unchanged files are copied from
// the older version. One failed file never stops the others; the pages themselves must be there.
async function fill(strict){
 const cache=await caches.open(APP),log=await readLog(cache),old=[];
 if(strict)for(const k of await caches.keys())if(k.startsWith('pomelab-app-')&&k!==APP){const c=await caches.open(k);old.push([c,await readLog(c)])}
 const todo=[...known].filter(([u,id])=>log[u]!==id),failed=[];
 const one=async([u,id])=>{
  for(const [c,l] of old)for(const [v,x] of Object.entries(l))if(x===id){const hit=await c.match(v);if(hit){await cache.put(u,hit);log[u]=id;return}}
  try{const {r,good}=await get(u,id,/\\?v=/.test(u)?'default':'no-cache');await cache.put(u,r);if(good)log[u]=id}catch(e){failed.push(u)}};
 let i=0;await Promise.all(Array.from({length:6},async()=>{while(i<todo.length)await one(todo[i++])}));
 await writeLog(cache,log);
 const bad=failed.filter(u=>CORE.test('./'+u.slice(self.registration.scope.length)));if(strict&&bad.length)throw Error('POME Lab: could not save '+bad[0]);
 return failed.length}
self.addEventListener('install',e=>e.waitUntil(fill(true)));
// Only this app's own older caches are removed. Other apps on the same address keep theirs.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==APP&&k!==MEDIA&&(/^pomelab-(app|media)-[0-9a-f]{10}$/.test(k)||/^pome-[0-9a-f]{10}$/.test(k))).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='take-over')self.skipWaiting();if(e.data==='repair')e.waitUntil(fill(false).catch(()=>{}));if(e.data?.ask==='current')e.ports[0]?.postMessage(e.data.urls.every(u=>known.has(u)))});
const loose={ignoreSearch:true};
async function page(req){try{const res=await fetch(req,{cache:'no-cache'});if(res.ok)return res;throw Error(res.status)}catch(err){const c=await caches.open(APP),hit=await c.match(req,loose);return hit||(new URL(req.url).pathname.endsWith('/')?await c.match('./index.html',loose):null)||(navigator.onLine===false?await c.match('./index.html',loose):null)||fetch(req)}}
async function file(req,url){
 const media=/\\.mp3$|\\/gesture\\/vendor\\//.test(url.pathname),cache=await caches.open(media?MEDIA:APP),hit=await cache.match(req)||(media?await cache.match(req,loose):null);
 if(hit)return hit;
 for(let n=0;;n++)try{const res=await fetch(req.clone());if(res.ok&&res.type==='basic'&&(media||known.has(req.url)||/-2k\\.webp$/.test(url.pathname)))cache.put(req,res.clone()).catch(()=>{});if(res.status>=500&&!n)throw Error(res.status);return res}
 catch(err){const any=media?null:await cache.match(req,loose);if(any)return any;if(n)return Response.error();await wait(500)}}
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('range')||!req.url.startsWith(self.registration.scope))return;e.respondWith(req.mode==='navigate'?page(req):file(req,url))});
`);
console.log('PWA built:',list.length,'files,',asked.size,'with a version. App',version,'media',mediaVersion,'voices',voices.length,(sizes(voices)/1e6).toFixed(1)+' MB, hands',(sizes(hands)/1e6).toFixed(1)+' MB');
