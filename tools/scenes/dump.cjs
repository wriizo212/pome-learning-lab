// dump.cjs plant|ponds|arcade [seconds]: writes the live 3D world as plain numbers for Blender: dump/<world>.json + .bin + pictures as raw RGBA
const {open,wait}=require('./browser.cjs'),path=require('path'),fs=require('fs'),http=require('http');const [,,W='plant',secs='4']=process.argv,S={plant:'__pome',ponds:'__ponds',arcade:'__arcade'}[W];
const dir=path.join(__dirname,'dump',W);fs.mkdirSync(dir,{recursive:true});
const sink=http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Methods','PUT');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='OPTIONS')return r.end();const f=fs.createWriteStream(path.join(dir,path.basename(decodeURIComponent(q.url))));q.pipe(f);f.on('finish',()=>r.end('ok'))});
(async()=>{await new Promise(r=>sink.listen(0,'127.0.0.1',r));const to='http://127.0.0.1:'+sink.address().port;const p=await open({w:1600,h:1000,root:path.resolve('../..'),quality:'high'});
try{if(W==='arcade'){await p.go('/arcade.html?debug=1');if(!await p.ev('until(()=>window.__arcade?.roles,100000)'))throw Error('no arcade');await p.ev(`document.querySelector('.layout').scrollIntoView()`)}else await p[W]();await wait(+secs*1000);
console.log(await p.ev(`(async()=>{const P=${S},R=P.renderer,cam=P.camera,V=cam.position.constructor,M4=cam.matrixWorld.constructor;
 const near=V.prototype.distanceToSquared;V.prototype.distanceToSquared=function(v){return v===cam.position||v===wide.position?0:near.call(this,v)};
 const wide=cam.clone();const huge=c=>{c.projectionMatrix.makeOrthographic(-900,900,900,-900,-900,900);c.projectionMatrixInverse.copy(c.projectionMatrix).invert()};huge(wide);wide.updateMatrixWorld(true);
 const real=R.render;R.render=function(){};for(let i=0;i<12;i++){huge(cam);await W(50)}P.scene.userData.lod?.(wide);
 P.scene.updateMatrixWorld(true);
 const parts=[],bins=[];let at=0;const put=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;bins.push(b.slice());const o=at;at+=b.length;if(pad){bins.push(new Uint8Array(pad));at+=pad}return [o,a.length,a.constructor.name]};
 const geo=new Map(),mats=new Map(),tex=new Map(),out=[];
 const flat=(at,n)=>{if(!at)return null;const a=new Float32Array(at.count*n);for(let i=0;i<at.count;i++)for(let k=0;k<n;k++)a[i*n+k]=at.getComponent(i,k);return a};
 const picture=t=>{if(!t)return null;const s=t.source?.uuid||t.uuid,k=t.isRenderTargetTexture?t.uuid:s;if(!tex.has(k))tex.set(k,{id:'t'+tex.size,t});const w=tex.get(k);t.updateMatrix?.();return {id:w.id,m:t.matrix?.elements,srgb:t.colorSpace==='srgb',repeat:t.wrapS===1000}};
 const material=a=>{if(!mats.has(a)){const q=a.customProgramCacheKey?.()||'';const u={};if(a.uniforms)for(const k in a.uniforms){const v=a.uniforms[k].value;u[k]=v?.isColor?v.toArray():typeof v==='number'?v:v?.toArray?.()||null}
  mats.set(a,{id:mats.size,type:a.type,name:a.name,key:q.length<60?q:'',color:a.color?.toArray(),em:a.emissive?.toArray(),ei:a.emissiveIntensity,rough:a.roughness,metal:a.metalness,opacity:a.opacity,tr:a.transparent,cut:a.alphaTest,vc:a.vertexColors,side:a.side,add:a.blending===2,map:picture(a.map),nor:picture(a.normalMap),ns:a.normalScale?.toArray(),rm:picture(a.roughnessMap),emap:picture(a.emissiveMap),alpha:picture(a.alphaMap),u})}return mats.get(a).id};
 const shape=g=>{if(!geo.has(g)){const x=g.index;geo.set(g,{id:geo.size,p:put(flat(g.attributes.position,3)),n:g.attributes.normal?put(flat(g.attributes.normal,3)):null,u:g.attributes.uv?put(flat(g.attributes.uv,2)):null,c:g.attributes.color?put(flat(g.attributes.color,3)):null,i:x?put(Uint32Array.from(x.array)):null,groups:g.groups,range:g.drawRange.count===Infinity?null:[g.drawRange.start,g.drawRange.count]})}return geo.get(g).id};
 const v=new V(),path=o=>{const n=[];for(;o&&n.length<7;o=o.parent)if(o.name)n.push(o.name);return n.join('<')};
 const walk=(o,hide)=>{if(!o.visible&&!(o.parent?.isLOD))return;if(o.parent?.isLOD&&o!==o.parent.levels[0].object)return;
  if(o.isMesh&&!o.isSprite){const m=[o.material].flat();const row={name:o.name,path:path(o),info:o.userData.info?.name||o.userData.info?.title||null,mats:m.map(material),order:o.renderOrder};
   if(o.isSkinnedMesh){const g=o.geometry,n=g.attributes.position.count,p=new Float32Array(n*3),q=new Float32Array(n*3),e=new V(),z=new V(),nn=g.attributes.normal;
     for(let i=0;i<n;i++){v.fromBufferAttribute(g.attributes.position,i);z.fromBufferAttribute(nn,i).multiplyScalar(.001).add(v);
       const w=v.clone();o.applyBoneTransform(i,v);o.applyBoneTransform(i,z);v.applyMatrix4(o.matrixWorld);z.applyMatrix4(o.matrixWorld);z.sub(v).normalize();v.toArray(p,i*3);z.toArray(q,i*3)}
     row.geo=-1;row.skin={p:put(p),n:put(q),u:g.attributes.uv?put(flat(g.attributes.uv,2)):null,c:g.attributes.color?put(flat(g.attributes.color,3)):null,i:put(Uint32Array.from(g.index.array))};row.at=o.parent.getWorldPosition(new V()).toArray()}
   else{row.geo=shape(o.geometry);
    if(o.isInstancedMesh){const n=o.count,a=new Float32Array(n*16),t=new M4(),u=new M4();for(let i=0;i<n;i++){o.getMatrixAt(i,t);u.multiplyMatrices(o.matrixWorld,t);a.set(u.elements,i*16)}row.inst=put(a);row.n=n;if(o.instanceColor)row.ic=put(o.instanceColor.array.slice(0,n*3))}
    else row.m=o.matrixWorld.elements.slice()}
   out.push(row)}
  for(const c of o.children)walk(c)};walk(P.scene);
 // pictures: read back from the graphics chip exactly as the page uses them
 const gl=R.getContext(),list=[];
 for(const [k,{id,t}] of tex){let w=t.image?.width,h=t.image?.height;const f=gl.createFramebuffer(),pr=R.properties.get(t);if(!pr.__webglTexture){try{R.initTexture(t)}catch{}}const g=R.properties.get(t).__webglTexture;if(!g||!w){list.push({id,w:0});continue}
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g,0);const px=new Uint8Array(w*h*4),ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);if(ok)gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.deleteFramebuffer(f);list.push({id,w,h,ok,name:t.name,srgb:t.colorSpace,flip:t.flipY});if(ok)await fetch('${to}/'+id+'.rgba',{method:'PUT',body:px})}
 await fetch('${to}/scene.bin',{method:'PUT',body:new Blob(bins)});
 const roles=P.world?.roles?.map(r=>({name:r.name||r.spec?.person||r.person,at:r.actor?.g.getWorldPosition(new V()).toArray(),ry:r.actor?.g.rotation.y}));
 await fetch('${to}/scene.json',{method:'PUT',body:JSON.stringify({world:'${W}',objects:out,geo:[...geo.values()],mats:[...mats.values()],tex:list,roles})});
 return JSON.stringify({objects:out.length,geo:geo.size,mats:mats.size,tex:list.map(t=>t.id+':'+t.w+(t.ok?'':'!')).join(' '),mb:at/1e6,inst:out.filter(o=>o.n).map(o=>o.n+'x'+geo.size).length,roles})})()`));console.log(p.errs.slice(0,4))}catch(e){console.log('FAIL',e.message.slice(0,600),p.errs.slice(0,4));process.exitCode=1}finally{await p.close();sink.close();process.exit()}})()
