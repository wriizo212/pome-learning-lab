/*
 Tells the browser early which files a 3D view needs:  node tools/preload.cjs
 A module names the next module only after it has arrived, so 170 small files used to come in
 a long chain. This tool follows the imports once and writes
  - the list for the plant into index.html, between the two "3D files" marks;
  - the lists for the ponds and the mill into process/near.mjs, asked for when they are chosen.
 Run it after a change of imports or of ?v= numbers. With --check it only says whether it is up to date.
*/
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const deps=file=>{const s=fs.readFileSync(file,'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');return [...s.matchAll(/^\s*(?:import|export)\s*(?:[^'"`;()]*?from\s*)?['"](\.\.?\/[^'"]+)['"]/gm)].map(m=>m[1])};
function graph(starts){const seen=new Map();const walk=(url)=>{const [f,q='']=url.split('?');if(seen.has(url)||!fs.existsSync(f))return;seen.set(url,1);for(const d of deps(f)){const [p,v]=d.split('?');walk(path.posix.join(path.posix.dirname(f),p)+(v?'?'+v:''))}};starts.forEach(walk);return [...seen.keys()]}
function once(check){
const page=fs.readFileSync('index.html','utf8'),V=fs.readFileSync('process/loader3d.mjs','utf8').match(/^const V='(\w+)'/m)[1];
const own=[...page.replace(/<!--3D files-->[\s\S]*?<!--end-->/,'').matchAll(/<script type="module" src="([^"]+)"/g)].map(m=>m[1]);
const first=graph([...own,`process/reactor.mjs?v=${V}`]),known=new Set(first),rest=url=>graph([url]).filter(u=>!known.has(u));
const mill=fs.readFileSync('process/mill-open.mjs','utf8').match(/import\('\.\/(mill3d\.mjs\?v=\w+)'\)/)[1];
const stream=fs.readFileSync('process/river-open.mjs','utf8').match(/import\('\.\/(river-time\.mjs\?v=\w+)'\)/)[1];
const links=first.filter(u=>!own.includes(u)).map(u=>`<link rel="modulepreload" href="${u}" fetchpriority="low">`).join('');
const models=['uasb1','plant1','crew1','nature1','lab1'].map(n=>`<link rel="preload" as="fetch" crossorigin href="process/models/${n}p.glb" fetchpriority="low">`).join('');
const next=page.replace(/<!--3D files-->[\s\S]*?<!--end-->/,()=>`<!--3D files-->${links}${models}<!--end-->`);
const lines=u=>JSON.stringify(u.map(x=>x.replace(/^process\//,''))).replaceAll('"',"'").replaceAll("','","',\n '");
const near=`/* Written by tools/preload.cjs: the files of a 3D view that the page does not have yet. */
export const NEAR={
 ponds:${lines(rest(`process/ponds3d.mjs?v=${V}`))},
 mill:${lines(rest('process/'+mill))},
 river:${lines(rest('process/'+stream))}
};
const asked=new Set();
export function near(kind){
 if(asked.has(kind)||!NEAR[kind])return;asked.add(kind);
 for(const f of NEAR[kind]){const l=document.createElement('link');l.rel='modulepreload';l.href=new URL('./'+f,import.meta.url).href;document.head.append(l)}
}
`;
const nl=page.includes('\r\n'),old=fs.existsSync('process/near.mjs')?fs.readFileSync('process/near.mjs','utf8').replaceAll('\r\n','\n'):'';
const same=next===page&&old===near;if(check||same)return {same,say:`${first.length-own.length} files for the plant, ${rest(`process/ponds3d.mjs?v=${V}`).length} more for the ponds, ${rest('process/'+mill).length} more for the mill`};
if(next!==page)fs.writeFileSync('index.html',next);if(old!==near)fs.writeFileSync('process/near.mjs',near);return {same:false}
}
if(process.argv.includes('--check')){const r=once(true);console.log(r.same?'3D file lists are up to date':'3D file lists are old: run node tools/preload.cjs');process.exit(r.same?0:1)}
let r;for(let i=0;i<5&&!(r=once()).same;i++);console.log('3D file lists:',r.say);
