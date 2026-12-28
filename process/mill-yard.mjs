import * as T from './three.module.min.js';
import {canvas,contactShadow} from './life.mjs?v=lab102';
import {hash,mod} from './mill-parts.mjs?v=lab102';
import {pools} from './mill-wet.mjs?v=lab102';
/*
 What the traffic of a mill leaves outside: a road of red earth along the front, the marks of tyres on
 it and on the gravel, water standing in the ruts, and a lorry that passes with fresh bunches and comes
 back empty. The lorry is the one that tips at the ramp, drawn a second time. It only runs while the
 whole mill is in the picture.
*/
const ROAD=[14.3,17.7],LANE=15.7;
// Each track: points it runs through [x,z], how dark it is.
const TRACKS=[[[-95,15.5],[-30,15.35],[20,15.75],[95,15.6]],[[-95,16.5],[-10,16.6],[40,16.35],[95,16.5]],[[-47,15.4],[-41,13.4],[-38.6,8.5],[-40.4,3.2],[-46,.55],[-58,.5]],[[-33,14.6],[-24,12.4],[-8,10.2],[14,9.9],[30,11.2],[37,14.6]],[[-12,10.9],[4,9.0],[19,9.2],[27,7.4],[31,5.2]]],DARK=[1,.85,.8,.62,.42];
const POOLS=[[-21,15.3,3.0,.75,.55],[-9.5,16.55,3.6,.85,.6],[3.5,15.6,2.6,.7,.5],[14.2,16.5,3.3,.8,.6],[26,15.5,2.4,.75,.5],[-16,11.4,2.3,.9,.4],[7.5,9.6,2.8,.8,.35],[24.6,10.2,2.2,.95,.4],[-2.5,12.6,1.7,.8,.3]];
export function millYard({scene,nature:N,works,plain}){
 const root=new T.Group();root.name='yard-traffic';scene.add(root);
 /* the road */
 const [z0,z1]=ROAD,g=new T.PlaneGeometry(240,z1-z0,60,2);g.rotateX(-Math.PI/2);{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),e=p.getZ(i),k=Math.sign(e)*(Math.abs(e)>.5?.32*(Math.sin(x*.9)+Math.sin(x*.37+1)):0);p.setXYZ(i,x,-.016,(z0+z1)/2+e+k);u.setXY(i,x/7,(e+k)/7)}}
 const earth=N?N.ground('laterite',7,7,1):plain;const road=new T.Mesh(g,new T.MeshLambertMaterial({map:earth,color:N?N.tint.laterite.clone().multiplyScalar(.86):0xb07a4c}));road.receiveShadow=true;road.name='road-earth';root.add(road);
 /* tyre marks: two bands of lugs, broken where the ground was hard */
 const lugs=canvas(256,(c,s)=>{c.clearRect(0,0,s,s);for(const x of [.27,.73]){const a=s*(x-.085),w=s*.17;const q=c.createLinearGradient(a-9,0,a+w+9,0);q.addColorStop(0,'rgba(34,22,13,0)');q.addColorStop(.16,'rgba(34,22,13,.5)');q.addColorStop(.84,'rgba(34,22,13,.5)');q.addColorStop(1,'rgba(34,22,13,0)');c.fillStyle=q;c.fillRect(a-9,0,w+18,s);c.strokeStyle='rgba(20,12,7,.62)';c.lineWidth=5;for(let y=-16;y<s+16;y+=16){c.beginPath();c.moveTo(a+3,y+9);c.lineTo(a+w/2,y);c.lineTo(a+w-3,y+9);c.stroke()}}
  const d=c.getImageData(0,0,s,s);for(let i=0;i<s*s;i++){const y=i/s|0,x=i%s,n=.62+.38*Math.sin(y/s*6.283*2+Math.sin(x*.05)*1.2)*Math.sin(y/s*6.283*3+1.7);d.data[i*4+3]*=n*(.72+.28*hash(i))}c.putImageData(d,0,0)});
 const lug=new T.CanvasTexture(lugs);lug.colorSpace=T.SRGBColorSpace;lug.wrapT=T.RepeatWrapping;lug.anisotropy=8;
 const pos=[],uv=[],col=[],idx=[],W=2.3;TRACKS.forEach((pts,k)=>{const line=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),n=Math.ceil(line.getLength()/1.4),L=line.getLength();for(let i=0;i<=n;i++){const p=line.getPointAt(i/n),t=line.getTangentAt(i/n),o=pos.length/3,a=DARK[k]*Math.min(1,i/3,(n-i)/3);for(const s of [-1,1]){pos.push(p.x-t.z*s*W/2,-.006+k*.0006,p.z+t.x*s*W/2);uv.push((s+1)/2,i/n*L/2.3);col.push(1,1,1,a)}if(i<n)idx.push(o,o+1,o+3,o,o+3,o+2)}});
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(pos,3));tg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tg.setAttribute('color',new T.Float32BufferAttribute(col,4));tg.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));tg.setIndex(idx);
 const marks=new T.Mesh(tg,new T.MeshLambertMaterial({map:lug,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));marks.receiveShadow=true;marks.name='tyre-marks';marks.renderOrder=0;root.add(marks);
 /* rain that stayed in the ruts */
 pools(root,POOLS,{y:-.012,ink:[0x3a2c1e,0x57371c],name:'ruts'});
 /* the lorry that passes */
 const lorry=new T.Group(),bed=new T.Group();lorry.name='passing-lorry';root.add(lorry);for(const [n,to,x] of [['tip-D',lorry,0],['bed-D',bed,.835]]){const m=new T.Mesh(works.parts.shapes[n],works.of.D);m.position.x=x;m.receiveShadow=true;to.add(m)}bed.position.set(-1.36,.64,0);lorry.add(bed);
 const fruit=new T.InstancedMesh(works.ripe.shape,works.ripe.material,34),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(let i=0;i<34;i++){const l=Math.floor(i/15),k=i%15;m4.compose(new T.Vector3(.16+(k%5)*.36+(l%2)*.12+.06*hash(i),.17+l*.21+.05*hash(i+2),(Math.floor(k/5)-1)*.33+.06*(hash(i+4)-.5)),q.setFromEuler(e.set(hash(i)*6,hash(i+5)*6,hash(i)*4)),new T.Vector3(1,1,1));fruit.setMatrixAt(i,m4);fruit.setColorAt(i,new T.Color(1.12,1,.94))}fruit.computeBoundingSphere();bed.add(fruit);
 const shade=contactShadow(root,0,.0,LANE,3.7,2.0,.5);let on=false,x=0,way=1,speed=6;
 works.steam.add({at:()=>[x-way*2.0,.18,lorry.position.z],n:18,life:2.6,rise:.28,wind:[0,0,.12],from:.35,to:1.9,wide:.35,alpha:.30,tint:0xb98d62,far:80,on:()=>on?1:0});
 const LONG=78,ROUND=2*(2*LONG/speed+5);
 function step(t,wide){
  const u=mod(t+7,ROUND),half=ROUND/2,v=mod(u,half),run=v<2*LONG/speed;way=u<half?1:-1;on=wide&&run;lorry.visible=shade.visible=on;if(!on)return;
  x=way*(-LONG+v*speed);const z=way>0?LANE-.35:LANE+.75;lorry.position.set(x,-.015+.012*Math.sin(t*17)+.008*Math.sin(t*29+1),z);lorry.rotation.set(.012*Math.sin(t*5.3),way>0?0:Math.PI,.008*Math.sin(t*7.1));fruit.visible=way>0;shade.position.set(x,-.003,z)
 }
 return {step,root,lorry}
}
