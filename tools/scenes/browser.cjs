// Small headless Chrome kit for Round C checks. Own profile, no physical camera.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const types={'.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:(process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true)};
async function open({root=arg('root',path.join(__dirname,'../..')),w=1330,h=950,mobile=false,quality='high',scale=1,remote=arg('remote',null)}={}){
 root=path.resolve(root);
 const server=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u==='/__blank'){r.setHeader('Content-Type','text/html');r.end('<!doctype html><title>blank</title><body>');return}
  const f=path.join(root,u);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404).end();return}
  r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=remote||'http://127.0.0.1:'+server.address().port;
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'pome-f75-'));
 const c=cp.spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--force_high_performance_gpu','--no-first-run','--no-proxy-server','--disable-background-networking','--autoplay-policy=no-user-gesture-required','--mute-audio','--remote-debugging-port=0',`--window-size=${w},${h}`,'--user-data-dir='+profile,'about:blank'],{windowsHide:true});
 const ws=await new Promise(ok=>c.stderr.on('data',b=>{const m=b.toString().match(/DevTools listening on (ws:\/\/\S+)/);if(m)ok(m[1])}));
 // Only this test's own Chrome: a little more priority, so another busy program does not change the result.
 const boss=new WebSocket(ws);await new Promise(r=>boss.onopen=r);boss.onmessage=e=>{for(const x of JSON.parse(e.data).result?.processInfo||[])try{require('node:os').setPriority(x.id,-7)}catch{}};
 const lift=()=>{try{boss.send(JSON.stringify({id:1,method:'SystemInfo.getProcessInfo'}))}catch{}};lift();const lifting=setInterval(lift,1500);
 const list=await(await fetch(ws.replace(/^ws:/,'http:').replace(/\/devtools\/.*/,'/json'))).json();
 const s=new WebSocket(list.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>s.onopen=r);
 let id=0;const jobs=new Map(),errs=[];
 const subs={};s.onmessage=e=>{const v=JSON.parse(e.data);if(v.method)subs[v.method]?.(v.params);
  if(v.method==='Runtime.exceptionThrown')errs.push(v.params.exceptionDetails.exception?.description?.slice(0,300)||'exception');
  if(v.method==='Runtime.consoleAPICalled'&&/error|warning/.test(v.params.type))errs.push(v.params.type+': '+v.params.args.map(a=>a.value||a.description).join(' ').slice(0,220));
  if(v.method==='Network.responseReceived'&&v.params.response.status>=400)errs.push(v.params.response.status+' '+v.params.response.url);
  if(v.id){jobs.get(v.id)?.(v);jobs.delete(v.id)}};
 const send=(m,p={})=>new Promise(r=>{jobs.set(++id,r);s.send(JSON.stringify({id,method:m,params:p}))});
 await send('Page.setDownloadBehavior',{behavior:'deny'});await send('Runtime.enable');await send('Network.enable');await send('Page.enable');
 if(mobile){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale===1?2:scale,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})}
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.protocol!=='about:'&&!sessionStorage.kit){sessionStorage.kit=1;try{localStorage.setItem('pome-quality','${quality}');localStorage.setItem('pome-3d-tips','1')}catch{}}
  window.W=m=>new Promise(r=>setTimeout(r,m));window.until=async(f,ms=30000)=>{const t=performance.now();while(performance.now()-t<ms){const v=f();if(v)return v;await W(60)}return false};
  window.btn=(re,box=document)=>[...box.querySelectorAll('button')].find(b=>re.test(b.textContent)&&b.offsetParent);`});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text);return r.result?.result?.value};
 const page={on:(m,f)=>subs[m]=f,send,ev,errs,wait,base,
  async go(url){await send('Page.navigate',{url:'about:blank'});await wait(200);errs.length=0;await send('Page.navigate',{url:base+url});await wait(300)},
  async plant(hash='',extra=''){await page.go('/index.html?debug=1'+extra+hash);if(!hash){await ev('until(()=>window.pomeLoad3D)');await wait(300);await ev(`document.querySelector('[data-option="1"]').click()`)}
   const ok=await ev(`until(()=>window.__pome&&!document.querySelector('.reactor-view:not(.ponds-view)')?.hasAttribute('aria-busy'),110000).then(v=>{document.querySelector('.reactor-view:not(.ponds-view)').querySelector('.reactor-frame').scrollIntoView({block:'center'});return !!v})`);if(!ok)throw Error('plant did not load')},
  async ponds(extra=''){await page.go('/index.html?debug=1'+extra);await ev(`until(()=>document.readyState==='complete'&&document.querySelector('.stage')&&window.pomeLoad3D,60000)`);await wait(1200);await ev(`document.querySelector('.stage').scrollIntoView();document.querySelector('[data-option="0"]').click()`);
   const ok=await ev(`until(()=>window.__ponds&&document.querySelector('.ponds-view .reactor-frame'),110000).then(async v=>{await W(700);document.querySelector('.ponds-view .reactor-frame').scrollIntoView({block:'center'});return !!v})`);if(!ok)throw Error('ponds did not load')},
  async shot(file,clip){const p={format:'jpeg',quality:92};if(clip)p.clip={...clip,scale:1};const r=await send('Page.captureScreenshot',p);fs.writeFileSync(path.join(__dirname,'out',file),Buffer.from(r.result.data,'base64'))},
  async frame(file,sel='.reactor-view:not([hidden]) .reactor-frame'){const r=await ev(`(()=>{const b=document.querySelector('${sel}').getBoundingClientRect();return {x:Math.max(0,b.x)+scrollX,y:Math.max(0,b.y)+scrollY,width:b.width,height:Math.min(b.height,innerHeight-Math.max(0,b.y))}})()`);await page.shot(file,r)},
  async key(code,key=code.replace(/^Key/,'').toLowerCase(),hold=40){await send('Input.dispatchKeyEvent',{type:'keyDown',code,key,windowsVirtualKeyCode:code.startsWith('Key')?code.charCodeAt(3):{Space:32,Escape:27,Enter:13,ShiftLeft:16,Tab:9}[code]||0});await wait(hold);await send('Input.dispatchKeyEvent',{type:'keyUp',code,key})},
  async click(x,y){for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})},
  async tap(x,y){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})},
  async close(){clearInterval(lifting);boss.close();s.close();c.kill();server.close();await wait(400);try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}};
 return page}
async function run(fn,opt){const p=await open(opt);try{await fn(p)}catch(e){console.error(e);process.exitCode=1}finally{await p.close()}}
module.exports={open,run,arg,wait};
