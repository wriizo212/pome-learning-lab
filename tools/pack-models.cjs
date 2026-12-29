/*
 node tools/pack-models.cjs process/models/plant1.glb ...   writes plant1p.glb beside each model.

 The same shapes, bit for bit, in an order that shrinks far better on the way to the browser: every
 number becomes its difference from the one before it, and the low and high bytes stand apart. The
 server's own gzip then makes the file about five times smaller. asset.mjs puts the numbers back.
 Run it after each export from Blender. It reads its own work again and stops if one number differs.
*/
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),{pathToFileURL}=require('node:url');
const SIZE={5120:1,5123:2,5125:4},COUNT={SCALAR:1,VEC2:2,VEC3:3};
function pack(file){
 const size=file.readUInt32LE(12),json=JSON.parse(file.toString('utf8',20,20+size)),start=28+size,out=[];let at=0;
 if(json.extras?.packed)throw Error('already packed');
 for(const a of json.accessors){
  const v=json.bufferViews[a.bufferView],w=SIZE[a.componentType],n=COUNT[a.type],step=v.byteStride||n*w,from=start+(v.byteOffset||0)+(a.byteOffset||0),wide=w*8,planes=Buffer.alloc(a.count*n*w);
  for(let c=0;c<n;c++){let last=0;for(let j=0;j<a.count;j++){
   const p=from+j*step+c*w,x=w===1?file.readInt8(p):w===2?file.readUInt16LE(p):file.readUInt32LE(p),d=(x-last)<<(32-wide)>>(32-wide);last=x;
   const z=(d<<1^d>>31)>>>0;for(let b=0;b<w;b++)planes[(c*w+b)*a.count+j]=z>>>8*b&255
  }}
  out.push(planes);delete a.byteOffset;a.bufferView=out.length-1;v.at=at;at+=planes.length
 }
 json.bufferViews=out.map(p=>({buffer:0,byteLength:p.length}));let o=0;for(const v of json.bufferViews){v.byteOffset=o;o+=v.byteLength}
 json.buffers=[{byteLength:o}];json.extras={...json.extras,packed:1};
 let head=Buffer.from(JSON.stringify(json));head=Buffer.concat([head,Buffer.alloc((4-head.length%4)%4,32)]);const body=Buffer.concat([...out,Buffer.alloc((4-o%4)%4)]),pre=Buffer.alloc(20),mid=Buffer.alloc(8);
 pre.write('glTF',0);pre.writeUInt32LE(2,4);pre.writeUInt32LE(28+head.length+body.length,8);pre.writeUInt32LE(head.length,12);pre.write('JSON',16);mid.writeUInt32LE(body.length,0);mid.write('BIN\0',4);
 return Buffer.concat([pre,head,mid,body])
}
(async()=>{
 const {readGlb}=await import(pathToFileURL(path.join(__dirname,'../process/asset.mjs')).href),whole=b=>readGlb(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
 for(const name of process.argv.slice(2)){
  const old=fs.readFileSync(name),made=pack(old),a=whole(old),b=whole(made);
  if(a.length!==b.length)throw Error(name+': parts');
  a.forEach((p,i)=>{for(const k of ['position','normal','uv','index'])if(p.name!==b[i].name||p[k].constructor!==b[i][k].constructor||!bytes(p[k]).equals(bytes(b[i][k])))throw Error(`${name}: ${p.name} ${k} differs`)});
  fs.writeFileSync(name.replace(/\.glb$/,'p.glb'),made);const t=performance.now();for(let i=0;i<5;i++)whole(made);const ms=(performance.now()-t)/5,u=performance.now();for(let i=0;i<5;i++)whole(old);
  console.log(path.basename(name),'same in every number;',(zlib.gzipSync(old).length/1e6).toFixed(2),'->',(zlib.gzipSync(made).length/1e6).toFixed(2),'MB on the way; read in',ms.toFixed(0),'ms, was',((performance.now()-u)/5).toFixed(0))
 }
})().catch(e=>{console.error(e.message);process.exit(1)});
