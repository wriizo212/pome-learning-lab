/*
 Pre-push checks for POME Lab:  node tools/check.cjs
 Catches the kinds of slip that broke the site before:
  - a syntax error in any script;
  - code that grabs "the first svg/canvas" in a panel (icons are svg too);
  - CSS that styles every svg in an area (it would resize the icons);
  - a page asset linked without a ?v= version (browsers would keep the old file);
  - mixed ?v= versions on one page;
  - an import of a file that does not exist;
  - lists of 3D files that are out of date (run tools/preload.cjs);
  - sw.js older than the files it caches (run tools/build-pwa.cjs).
 Exits with code 1 when something needs fixing.
*/
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
process.chdir(path.join(__dirname,'..'));
const files=execSync('git ls-files',{encoding:'utf8'}).split('\n').filter(f=>f&&!f.includes('vendor/'));
const problems=[];
for(const f of files.filter(f=>/\.(m?js|cjs)$/.test(f))){try{execSync(`node --check "${f}"`,{stdio:'pipe'})}catch(e){problems.push(`syntax error in ${f}`)}}
for(const f of files.filter(f=>/\.(m?js|html)$/.test(f))){const s=fs.readFileSync(f,'utf8');
 const m=s.match(/querySelector\(\s*['"]svg['"]\s*\)/g);if(m&&!/icons\.js$/.test(f))problems.push(`${f}: ${m.length}× querySelector('svg') — use a class or svg:not(.ico)`);}
for(const f of files.filter(f=>/\.(css|html)$/.test(f))){const s=fs.readFileSync(f,'utf8');
 const m=s.match(/[^{}]*\bsvg\s*(?=\{)/g)||[];for(const sel of m){if(!/svg\.ico|svg:not\(\.ico\)|svg\.[\w-]|svg\[/.test(sel))problems.push(`${f}: CSS "${sel.trim().slice(-60)}" styles every svg (icons too)`)}}
for(const page of ['index.html','arcade.html','trial.html','kelas.html','guru.html','permainan.html','kad.html','bina.html','aktiviti.html','tutorial.html']){const s=fs.readFileSync(page,'utf8').replace(/<!--3D files-->[\s\S]*?<!--end-->/,'');
 const local=[...s.matchAll(/(?:src|href)="((?:process\/|\.\/)?[\w\/.-]+\.(?:m?js|css))(\?v=([\w]+))?"/g)].filter(m=>!m[1].includes('vendor'));
 for(const m of local)if(!m[2]&&!/camera-support|panel\.css/.test(m[1]))problems.push(`${page}: ${m[1]} has no ?v= version`);
 const vers=new Set(local.filter(m=>!m[1].startsWith('gesture/')).map(m=>m[3]).filter(v=>v&&/^shift/.test(v)));if(vers.size>1)problems.push(`${page}: mixed versions ${[...vers].join(', ')}`);}
for(const f of files.filter(f=>/\.(m?js)$/.test(f)&&f!=='sw.js')){const s=fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 for(const m of s.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*(['"`])(\.\.?\/[^'"`]+)\1/g)){const t=path.join(path.dirname(f),m[2].split('?')[0]);if(!fs.existsSync(t))problems.push(f+': imports '+m[2]+', which does not exist')}}
const sw=fs.statSync('sw.js').mtimeMs;const newer=files.filter(f=>!/^(sw\.js|tools\/|README)/.test(f)&&fs.existsSync(f)&&fs.statSync(f).mtimeMs>sw+1000);
if(newer.length)problems.push(`sw.js is older than ${newer.length} file(s), e.g. ${newer.slice(0,3).join(', ')} — run node tools/build-pwa.cjs`);
try{execSync('node tools/preload.cjs --check',{stdio:'pipe'})}catch{problems.push('the lists of 3D files are out of date — run node tools/preload.cjs')}
if(problems.length){console.log('✖ '+problems.length+' problem(s):\n - '+problems.join('\n - '));process.exit(1)}
console.log('✔ All checks passed ('+files.length+' files).');
