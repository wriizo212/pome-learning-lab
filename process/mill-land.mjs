import * as T from './three.module.min.js';
import {texture,grass,gravel,asphalt} from './life.mjs?v=lab102';
import {outerGrove} from './pond-grove.mjs?v=lab102';
import {hash} from './mill-parts.mjs?v=lab102';
// The land around the mill: a gravel yard, the road from the plantation and rows of oil palms.
const YARD=[-37,38,-8.6,13.5],SLAB=[-20.2,19.6,-4.75,5.6],END=[19.6,33,-2.9,3.6];
export function millLand({scene,nature:N,TS,hi}){
 const uv=10,rects=(list,y)=>{const pos=[],nor=[],at=[],idx=[];for(const [x0,x1,z0,z1] of list){const o=pos.length/3;for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]]){pos.push(x,y,z);nor.push(0,1,0);at.push(x/uv,-z/uv)}idx.push(o,o+2,o+1,o+1,o+2,o+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(at,2));g.setIndex(idx);return g};
 const [x0,x1,z0,z1]=YARD,F=130,put=(g,m,name)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.name=name;scene.add(o);return o};
 const stone=N?N.ground('gravel',uv,uv,.8):texture(gravel(TS,'#9a8f7d'),{repeat:[6,6]}),turf=N?N.ground('estate',uv,uv,1):texture(grass(TS),{repeat:[4,4]});stone.anisotropy=turf.anisotropy=hi?8:4;
 const yard=new T.MeshLambertMaterial({map:stone,color:N?N.tint.gravel.clone().multiplyScalar(1.1):0xcfc4ae}),estate=new T.MeshLambertMaterial({map:turf,color:N?N.tint.estate:0xe9f0cf});
 put(rects([[x0,SLAB[0],z0,z1],[SLAB[0],SLAB[1],z0,SLAB[2]],[SLAB[0],SLAB[1],SLAB[3],z1],[END[0],END[1],z0,END[2]],[END[0],END[1],END[3],z1],[END[1],x1,z0,z1]],-.025),yard,'yard');
 put(rects([[-F,x0,-F,F],[x1,F,-F,F],[x0,x1,-F,z0],[x0,x1,z1,F]],-.03),estate,'estate');
 const road=texture(asphalt(TS),{repeat:[3,3]});put(rects([[-120,-32.1,-1.6,1.6]],-.012),new T.MeshLambertMaterial({map:road,color:0xb9b6ae}),'road');
 // Old palms stand behind, a block of half their age on the left, and the front was planted again two years ago.
 const o=new T.Object3D(),rows=[],age=(x,z,i)=>z>18?.30+hash(i+31)*.16:x<-41&&z>-10?.62+hash(i+31)*.22:z<-30?1.35+hash(i+31)*.4:1.05+hash(i+31)*.4;
 for(let z=20;z<34;z+=3.3)for(let x=-62;x<62;x+=3.5)rows.push([x+(Math.round(z/3.3)%2)*1.7,z]);
 for(let z=-13;z>-46;z-=3.9)for(let x=-66;x<68;x+=4.5)rows.push([x+(Math.round(-z/3.9)%2)*2.2,z]);
 for(let x=-42;x>-68;x-=4.4)for(let z=-9;z<16;z+=3.9)if(Math.abs(z)>3.2)rows.push([x,z]);
 for(let x=43;x<68;x+=4.4)for(let z=-9;z<16;z+=3.9)rows.push([x,z]);
 const at=rows.map(([x,z],i)=>{o.position.set(x+(hash(i)-.5)*.9,-.03,z+(hash(i+99)-.5)*.9);o.rotation.set(0,hash(i+7)*6.28,0);const k=age(x,z,i);o.scale.set(k*(.94+.12*hash(i+5)),k*(x>43||z<-30?1.22:1),k);o.updateMatrix();return o.matrix.clone()});
 return outerGrove(scene,at,N)
}
