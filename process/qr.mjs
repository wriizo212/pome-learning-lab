/*
 A QR code, made on this device. Byte mode, versions 1 to 22, error correction M while the code
 stays small and L after that. ISO/IEC 18004. matrix(text) gives rows of true (dark) and false.
*/
const EC={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28],M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28]};
const BLOCKS={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9],M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17]};
export const MOST=22;
const raw=v=>{let n=(16*v+128)*v+64;if(v>1){const a=Math.floor(v/7)+2;n-=(25*a-10)*a-55;if(v>6)n-=36}return n>>3};
export const room=(v,l)=>raw(v)-EC[l][v-1]*BLOCKS[l][v-1];
const head=v=>v<10?12:20;
export const fits=(n,v,l)=>n*8+head(v)<=room(v,l)*8;
/* ---------- Reed and Solomon, over 0x11d ---------- */
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*0x11d;z^=(y>>>i&1)*x}return z};
export function repairBytes(data,n){
 const g=Array(n).fill(0);g[n-1]=1;let root=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){g[j]=mul(g[j],root);if(j+1<n)g[j]^=g[j+1]}root=mul(root,2)}
 const r=Array(n).fill(0);for(const b of data){const f=b^r.shift();r.push(0);g.forEach((c,i)=>{r[i]^=mul(c,f)})}return r
}
export const places=v=>{if(v===1)return [];const n=Math.floor(v/7)+2,step=Math.floor((v*8+n*3+5)/(n*4-4))*2,l=[6];for(let p=v*4+10;l.length<n;p-=step)l.splice(1,0,p);return l};
export const formatBits=(l,mask)=>{const d=(l==='L'?1:0)<<3|mask;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;return (d<<10|r)^0x5412};
export const versionBits=v=>{let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1f25;return v<<12|r};
export const MASKS=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
function blocks(bytes,v,l){
 const total=raw(v),n=BLOCKS[l][v-1],e=EC[l][v-1],short=n-total%n,len=Math.floor(total/n),list=[];
 for(let i=0,k=0;i<n;i++){const d=bytes.slice(k,k+len-e+(i<short?0:1));k+=d.length;list.push({d,e:repairBytes(d,e)})}
 const out=[];for(let i=0;i<=len-e;i++)for(const b of list)if(i<b.d.length)out.push(b.d[i]);for(let i=0;i<e;i++)for(const b of list)out.push(b.e[i]);return out
}
function penalty(m){
 const n=m.length;let p=0,dark=0;const at=(a,b,t)=>t?m[b][a]:m[a][b];
 for(const t of [false,true])for(let a=0;a<n;a++){let run=0,last=null,bits=0;for(let b=0;b<n;b++){const c=at(a,b,t);if(c===last){run++;if(run===5)p+=3;else if(run>5)p++}else{run=1;last=c}bits=bits<<1&0x7ff|(c?1:0);if(b>=10&&(bits===0x5d0||bits===0x05d))p+=40}}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(m[y][x])dark++;if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])p+=3}
 return p+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10
}
export function matrix(text){
 const bytes=[...new TextEncoder().encode(text)];let v=1,l='M';while(v<=MOST&&!fits(bytes.length,v,'M'))v++;
 // A big code is easier to scan with fewer squares.
 if(v>12){l='L';v=1;while(v<=MOST&&!fits(bytes.length,v,'L'))v++}if(v>MOST)return null;
 const bits=[],add=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>>i&1)};add(4,4);add(bytes.length,v<10?8:16);for(const b of bytes)add(b,8);const all=room(v,l)*8;add(0,Math.min(4,all-bits.length));add(0,(8-bits.length%8)%8);for(let p=0xec;bits.length<all;p^=0xec^0x11)add(p,8);
 const words=[];for(let i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
 const n=v*4+17,m=Array.from({length:n},()=>Array(n).fill(false)),fixed=Array.from({length:n},()=>Array(n).fill(false)),set=(x,y,d)=>{if(x>=0&&y>=0&&x<n&&y<n){m[y][x]=!!d;fixed[y][x]=true}};
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4)}
 const a=places(v);a.forEach((cy,i)=>a.forEach((cx,j)=>{if(!(i===0&&j===0||i===0&&j===a.length-1||i===a.length-1&&j===0))for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!==1)}));
 const format=mask=>{const b=formatBits(l,mask),bit=i=>b>>>i&1;for(let i=0;i<6;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(n-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,n-15+i,bit(i));set(8,n-8,true)};format(0);
 if(v>6){const b=versionBits(v);for(let i=0;i<18;i++){const x=n-11+i%3,y=Math.floor(i/3);set(x,y,b>>>i&1);set(y,x,b>>>i&1)}}
 const data=blocks(words,v,l);let i=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let k=0;k<n;k++)for(let j=0;j<2;j++){const x=right-j,y=(right+1&2)===0?n-1-k:k;if(!fixed[y][x]&&i<data.length*8){m[y][x]=!!(data[i>>3]>>>7-(i&7)&1);i++}}}
 const flip=mask=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fixed[y][x]&&MASKS[mask](x,y)===0)m[y][x]=!m[y][x]};
 let best=0,least=Infinity;for(let k=0;k<8;k++){flip(k);format(k);const p=penalty(m);if(p<least){least=p;best=k}flip(k)}flip(best);format(best);return m
}
// One path, dark on light with the quiet border that a camera needs.
export function svg(text,label){
 const m=matrix(text);if(!m)return null;const n=m.length+8,s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox',`0 0 ${n} ${n}`);s.setAttribute('class','qr-code');s.setAttribute('role','img');s.setAttribute('aria-label',label);s.setAttribute('shape-rendering','crispEdges');
 const back=document.createElementNS(s.namespaceURI,'rect');back.setAttribute('width',n);back.setAttribute('height',n);back.setAttribute('fill','#fff');const p=document.createElementNS(s.namespaceURI,'path');let d='';m.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]){let k=1;while(r[x+k])k++;d+=`M${x+4} ${y+4}h${k}v1h-${k}z`;x+=k}});p.setAttribute('d',d);p.setAttribute('fill','#0a211b');s.append(back,p);return s
}
