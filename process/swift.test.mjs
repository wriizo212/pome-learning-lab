import assert from 'node:assert/strict';
globalThis.self??=globalThis;
const T=await import('./three.module.min.js');
// Building a piece early must not change what chance gives the pieces after it.
{const {ahead,rand}=await import('./life.mjs').then(m=>({ahead:m.ahead,rand:m.chance}));
 const first=[rand(),rand()];assert(first.every(x=>x>=0&&x<1));
 let inside;const skip=ahead(()=>{inside=[rand(),rand(),rand()]});const between=rand();assert.equal(between,inside[0]);
 // Used where the piece was before, it leaves the same numbers for the rest.
 let other;const again=ahead(()=>{other=[rand(),rand(),rand()]});again();const next=rand();assert(!other.includes(next));skip()}
// One stand-in for each kind of shadow, with the side Three.js would choose.
{const {shadowKinds}=await import('./rehearse.mjs'),s=new T.Scene(),box=new T.BoxGeometry(),plain=new T.MeshStandardMaterial(),both=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.5,map:new T.Texture()});
 const put=(m,cast=true)=>{m.castShadow=cast;s.add(m);return m};
 put(new T.Mesh(box,plain));put(new T.Mesh(box,plain));put(new T.Mesh(box,plain),false);put(new T.InstancedMesh(box,plain,2));put(new T.Mesh(box,both));
 const k=shadowKinds(s);assert.equal(k.length,3);assert.equal(k[0].material.side,T.BackSide);assert(k[1].isInstancedMesh);assert.equal(k[2].material.side,T.DoubleSide);assert.equal(k[2].material.map,both.map);assert.equal(s.children[0].material,plain)}
// Two worlds at once: the one on screen goes first, the other waits and then carries on.
{const {order,myTurn}=await import('./build-steps.mjs');order.front='ponds';order.busy=new Set(['ponds','reactor']);let passed=false;await myTurn('ponds');const w=myTurn('reactor').then(()=>passed=true);await new Promise(go=>setTimeout(go,90));assert(!passed);order.busy.delete('ponds');await new Promise(go=>setTimeout(go,90));assert(!passed);order.asked.add('reactor');await w;assert(passed);order.asked.clear();order.front='reactor';order.busy=new Set(['reactor']);await myTurn('ponds')}
// The quick crust picture picks the same two nearest cells as trying them all.
{const s=256,cells=Array.from({length:60},(_,i)=>[(i*97.3)%s,(i*61.7+i*i*3.1)%s,i]),per=s>>4,near=Array.from({length:per*per},(_,k)=>{const x0=k%per*16,y0=(k/per|0)*16,far=v=>Math.max(Math.abs(v),Math.abs(v-15)),off=v=>v<0?-v:v>15?v-15:0,all=cells.map(c=>[off(c[0]-x0)**2+off(c[1]-y0)**2,far(c[0]-x0)**2+far(c[1]-y0)**2,c]),limit=all.map(q=>q[1]).sort((p,q)=>p-q)[1];return all.filter(q=>q[0]<=limit).map(q=>q[2])});
 const two=(list,x,y)=>{let a=1e9,b=1e9,t=0;for(const [cx,cy,c] of list){const u=(x-cx)**2+(y-cy)**2;if(u<a){b=a;a=u;t=c}else if(u<b)b=u}return [a,b,t].join()};
 for(let y=0;y<s;y++)for(let x=0;x<s;x++)assert.equal(two(near[(y>>4)*per+(x>>4)],x,y),two(cells,x,y));
 const {readFile}=await import('node:fs/promises');assert((await readFile(new URL('./ponds3d.mjs',import.meta.url),'utf8')).includes('limit=all.map(q=>q[1]).sort((p,q)=>p-q)[1];return all.filter(q=>q[0]<=limit).map(q=>q[2])'))}
console.log('Swift start: chance kept, shadow kinds, order of worlds and crust cells are right.');
