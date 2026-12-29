import * as T from './three.module.min.js';
import {texture,canvas} from './life.mjs?v=lab102';
import {seeds} from './molecules.mjs?v=lab102';
import {CUT,BANK} from './river-world.mjs?v=lab115';
/*
 What a learner's own river keeps for each goal that is reached: water lilies, dragonflies, and a
 jetty with a boat. Every kind is drawn in one or two goes. Nothing is made until "My river" is
 opened, and what is not reached yet is not drawn at all.
*/
const up=new T.Vector3(0,1,0),smooth=t=>t*t*(3-2*t);
function join(list){// [geometry, matrix, colour]
 const p=[],n=[],u=[],c=[],i=[],v=new T.Vector3(),k=new T.Matrix3(),col=new T.Color();
 for(const [g,m,colour=0xffffff] of list){const o=p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;k.getNormalMatrix(m);col.set(colour);
  for(let j=0;j<P.count;j++){v.fromBufferAttribute(P,j).applyMatrix4(m);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,j).applyMatrix3(k).normalize();n.push(v.x,v.y,v.z);u.push(U?U.getX(j):0,U?U.getY(j):0);const A=g.attributes.color;c.push(col.r*(A?A.getX(j):1),col.g*(A?A.getY(j):1),col.b*(A?A.getZ(j):1))}
  const I=g.index?.array;if(I)for(const q of I)i.push(q+o);else for(let j=0;j<P.count;j++)i.push(j+o)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);return g
}
const at=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,sy,sz));
/* ---- lilies ---- */
function pad(){// A round leaf with one cut, a rim that turns up and veins from the middle.
 const R=7,S=44,p=[],u=[],i=[],cut=.17;for(let r=0;r<=R;r++)for(let s=0;s<=S;s++){const f=r/R,a=cut+(Math.PI*2-2*cut)*s/S,w=1+.025*Math.sin(a*7)*f;p.push(Math.cos(a)*f*w,.012+.055*Math.pow(f,7)+.010*Math.sin(a*5)*f,Math.sin(a)*f*w);u.push(.5+Math.cos(a)*f*.49,.5+Math.sin(a)*f*.49);if(r<R&&s<S){const q=r*(S+1)+s,b=q+S+1;i.push(q,q+1,b,b,q+1,b+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.computeVertexNormals();return g
}
const leafMap=px=>canvas(px,(g,s)=>{const c=s/2,q=g.createRadialGradient(c,c,0,c,c,c);q.addColorStop(0,'#a9bf5e');q.addColorStop(.25,'#6f9440');q.addColorStop(.86,'#4d7a34');q.addColorStop(1,'#7a5a36');g.fillStyle=q;g.fillRect(0,0,s,s);
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2+.1;g.strokeStyle='rgba(205,222,140,.55)';g.lineWidth=s/170;g.beginPath();g.moveTo(c,c);g.lineTo(c+Math.cos(a)*c*.72,c+Math.sin(a)*c*.72);for(const k of [-1,1]){g.moveTo(c+Math.cos(a)*c*.72,c+Math.sin(a)*c*.72);g.lineTo(c+Math.cos(a+k*.09)*c*.95,c+Math.sin(a+k*.09)*c*.95)}g.stroke()}
 for(let i=0;i<900;i++){g.fillStyle=i%3?'rgba(30,58,20,.10)':'rgba(225,235,170,.10)';g.beginPath();g.arc(Math.random()*s,Math.random()*s,s/500+Math.random()*s/160,0,7);g.fill()}});
function bloom(){// Four rings of petals, each a hollow leaf with a point, round a yellow heart.
 const petal=(()=>{const R=8,S=6,p=[],c=[],i=[],col=new T.Color(),tip=new T.Color(0xf29ac0),root=new T.Color(0xfff6f2);for(let r=0;r<=R;r++)for(let s=0;s<=S;s++){const f=r/R,w=.30*Math.pow(Math.sin(Math.PI*Math.min(1,.10+f*.90)),.8)*(1-.35*f),k=s/S*2-1;p.push(k*w,.10*k*k*Math.sin(f*Math.PI)+.10*f*f,f);col.copy(root).lerp(tip,smooth(f)*.9);c.push(col.r,col.g,col.b);if(r<R&&s<S){const q=r*(S+1)+s,b=q+S+1;i.push(q,b,q+1,b,b+1,q+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals();return g})();
 const list=[];[[9,.20,1],[8,.55,.92],[7,.92,.78],[5,1.22,.58]].forEach(([n,lift,size],r)=>{for(let k=0;k<n;k++)list.push([petal,new T.Matrix4().makeRotationY((k+r*.5)/n*Math.PI*2).multiply(new T.Matrix4().makeRotationX(-lift)).multiply(new T.Matrix4().makeScale(size,size,size))])});
 const bud=new T.SphereGeometry(.13,14,9),hair=new T.CapsuleGeometry(.014,.15,3,6);list.push([bud,at(0,.10,0,0,0,0,1,.7,1),0xf2c230]);for(let k=0;k<22;k++){const a=k*2.4;list.push([hair,at(Math.cos(a)*.12,.20,Math.sin(a)*.12,Math.sin(a)*.35,0,-Math.cos(a)*.35),0xffd95a])}
 return join(list)
}
/* ---- dragonflies ---- */
const wingMap=()=>canvas(256,(g,s)=>{g.clearRect(0,0,s,s);const shape=()=>{g.beginPath();g.moveTo(0,s*.5);g.bezierCurveTo(s*.2,s*.32,s*.8,s*.24,s*.97,s*.42);g.bezierCurveTo(s,s*.60,s*.72,s*.78,s*.36,s*.72);g.bezierCurveTo(s*.16,s*.68,s*.06,s*.58,0,s*.5);g.closePath()};
 shape();g.fillStyle='rgba(226,244,250,.34)';g.fill();g.save();shape();g.clip();g.strokeStyle='rgba(28,44,48,.85)';g.lineWidth=1.6;for(let i=0;i<7;i++){g.beginPath();g.moveTo(0,s*.5);g.quadraticCurveTo(s*.5,s*(.30+i*.07),s,s*(.34+i*.085));g.stroke()}g.lineWidth=.8;for(let i=0;i<34;i++){const x=s*(.08+i*.028);g.beginPath();g.moveTo(x,s*.28);g.lineTo(x+s*.02*((i%3)-1),s*.80);g.stroke()}g.fillStyle='rgba(40,30,22,.95)';g.fillRect(s*.80,s*.325,s*.085,s*.035);g.restore();shape();g.strokeStyle='rgba(24,38,42,.95)';g.lineWidth=2.4;g.stroke()});
function insect(){const round=new T.SphereGeometry(1,20,14),l=[[round,at(.055,0,0,0,0,0,.062,.050,.044),0x2f8f8a],[round,at(.012,.018,0,0,0,0,.040,.034,.034),0x5cc0a4]];for(const s of [-1,1])l.push([round,at(.128,.012,s*.024,0,0,0,.027,.030,.026),0x8c2f1c]);l.push([round,at(.126,-.006,0,0,0,0,.020,.024,.022),0xd8c25a]);
 for(let k=0;k<9;k++)l.push([round,at(-.045-k*.034,.004-.0006*k*k,0,0,0,0,.021,k===0?.022:.0135+(k>6?.003:0),k===0?.022:.0135+(k>6?.004:0)),k%2?0x1f5f72:0x3aa6b4]);
 const leg=new T.CapsuleGeometry(.0028,.055,2,5);for(let k=0;k<6;k++)l.push([leg,at(.07-.016*(k>>1),-.045,(k%2?1:-1)*.022,0,0,(k%2?1:-1)*.2+.35),0x20190f]);return join(l)}
/* ---- the jetty and the boat ---- */
const woodMap=px=>canvas(px,(g,s)=>{g.fillStyle='#b9a07c';g.fillRect(0,0,s,s);for(let i=0;i<260;i++){const y=Math.random()*s,h=.5+Math.random()*2.2,v=Math.random();g.fillStyle=v<.55?`rgba(78,56,34,${.08+.2*Math.random()})`:`rgba(232,214,180,${.06+.14*Math.random()})`;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(s*.3,y+Math.random()*7-3,s*.7,y+Math.random()*7-3,s,y);g.lineTo(s,y+h);g.lineTo(0,y+h);g.fill()}for(let i=0;i<7;i++){const x=Math.random()*s,y=Math.random()*s;for(let r=6;r>0;r--){g.strokeStyle='rgba(66,42,22,.34)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,r*3.2,r*1.5,0,0,7);g.stroke()}}});
function jetty(X,rand){
 const l=[],cube=new T.BoxGeometry(1,1,1),L=2.35,Z=BANK-.35,top=.40,W=.98,tones=[0xffffff,0xe6dac8,0xd3c4ad,0xf2e8da];
 for(let k=0;k<17;k++){const z=Z+(k+.5)*L/17;l.push([cube,at(X+.012*(rand()-.5),top+.006*(rand()-.5),z,0,.012*(rand()-.5),0,W+.05*rand(),.040,L/17-.014),tones[k%4]])}
 for(const s of [-1,1]){l.push([cube,at(X+s*W*.36,top-.062,Z+L/2,0,0,0,.085,.085,L-.05),0xb39c7d]);for(const z of [.55,1.38,2.22]){const h=z>2?1.02:.44,low=-1.95;l.push([new T.CylinderGeometry(.062,.070,h-low+top-.4,16),at(X+s*(W*.5+.015),(h+low+top-.4)/2,Z+z),0x97805f]);if(h>1)l.push([new T.SphereGeometry(.066,14,8,0,7,0,1.6),at(X+s*(W*.5+.015),h+top-.4,Z+z,0,0,0,1,.55,1),0x8a7453])}}
 // A rope hangs between the two last posts and the bank.
 const rope=(a,b,sag)=>{const c=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(t=>new T.Vector3().lerpVectors(a,b,t).addScaledVector(up,-sag*4*t*(1-t))));l.push([new T.TubeGeometry(c,22,.014,7),at(0,0,0),0xd9c79c])};
 for(const s of [-1,1])rope(new T.Vector3(X+s*(W*.5+.015),.93,Z+2.22),new T.Vector3(X+s*(W*.5+.015),.52,Z+.55),.16);
 return join(l)
}
function boat(){// Seventeen ribs from stern to bow, planked on both sides, with two benches and an oar.
 const l=[],N=26,M=9,L=1.55,p=[],u=[],i=[],half=t=>.36*Math.pow(Math.sin(Math.PI*(.13+.80*t)),.72)*(t>.93?1-(t-.93)*9:1),keel=t=>-.17+.30*Math.pow(Math.max(0,t-.62)/.38,2.1)+.10*Math.pow(Math.max(0,.18-t)/.18,2),gun=t=>.155+.15*Math.pow(Math.max(0,t-.55)/.45,2)+.05*Math.pow(Math.max(0,.2-t)/.2,2);
 const skin=(inset,flip)=>{const o=p.length/3;for(let r=0;r<=N;r++)for(let s=0;s<=M*2;s++){const t=r/N,k=s/M-1,a=Math.abs(k),w=Math.max(.004,half(t)-inset),y0=keel(t)+inset*1.3,y=y0+(gun(t)-y0)*Math.pow(a,2.1);p.push((t-.5)*L,y,Math.sign(k)*w*Math.pow(a,.62));u.push(t*1.7,s/(M*2)*1.2);if(r<N&&s<M*2){const q=o+r*(2*M+1)+s,b=q+2*M+1;flip?i.push(q,b,q+1,b,b+1,q+1):i.push(q,q+1,b,b,q+1,b+1)}}};skin(0,false);skin(.022,true);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.computeVertexNormals();l.push([g,at(0,0,0),0xffffff]);
 for(const s of [-1,1]){const pts=[];for(let r=0;r<=N;r++){const t=r/N;pts.push(new T.Vector3((t-.5)*L,gun(t)+.006,s*(half(t)-.008)))}l.push([new T.TubeGeometry(new T.CatmullRomCurve3(pts),52,.019,8),at(0,0,0),0x7d5f3e])}
 const cube=new T.BoxGeometry(1,1,1);for(const [x,w] of [[-.36,.52],[.16,.60]])l.push([cube,at(x,.085,0,0,0,0,.17,.024,w),0xd8c4a2]);for(const x of [-.55,-.12,.36])l.push([cube,at(x,-.085,0,0,0,0,.028,.05,.44),0x9a8160]);
 l.push([new T.CylinderGeometry(.014,.016,1.15,10),at(-.02,.175,.10,0,.16,Math.PI/2-.05),0xc9ae82],[new T.SphereGeometry(1,16,10),at(.60,.205,.0,0,.16,-.05,.16,.012,.062),0xc9ae82]);
 return join(l)
}
export function riverGifts({scene,tier,sharp,hi,sunk}){
 const root=new T.Group();root.name='gifts';scene.add(root);let s=seeds(200,4,53),k=0;const rand=()=>s[k%200][k++%4],o=new T.Object3D(),px=sharp?512:256;
 const kinds={},grown={lily:0,dragonfly:0,jetty:0},want={...grown};
 /* lilies: the leaves float in three groups, stems go down to the bed and show where the river is cut */
 {const g=new T.Group(),leaf=new T.MeshStandardMaterial({map:texture(leafMap(px)),roughness:.42,side:T.DoubleSide}),petals=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide,emissive:0x2a1218});
  const spots=[[3.0,1.25,9],[-2.6,.75,7],[6.3,-.7,7],[.2,-2.7,6]],pads=[],flowers=[];for(const [x,z,n] of spots){for(let i=0;i<n;i++)for(let t=0;t<30;t++){const a=rand()*6.28,r=.25+rand()*.95,q=[x+Math.cos(a)*r*1.35,Math.min(CUT-.40,z+Math.sin(a)*r*.8),.23+.17*rand(),rand()*6.28];if(pads.every(b=>Math.hypot(b[0]-q[0],b[1]-q[1])>(b[2]+q[2])*.93)){pads.push(q);break}}flowers.push([x+.12,Math.min(CUT-.34,z+.10),.27,rand()*6],[x-.72,z-.22,.21,rand()*6])}
  const leaves=new T.InstancedMesh(pad(),leaf,pads.length),flower=new T.InstancedMesh(bloom(),petals,flowers.length),stem=new T.InstancedMesh(new T.CylinderGeometry(.011,.014,1,6,5).translate(0,-.5,0),sunk(new T.MeshStandardMaterial({color:0x6f8a44,roughness:.7})),pads.length+flowers.length);
  leaves.castShadow=flower.castShadow=leaves.receiveShadow=flower.receiveShadow=true;for(const m of [leaves,flower,stem]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}g.add(leaves,flower,stem);
  kinds.lily={g,step(f,time){const ride=(x,z,i)=>.028+.010*Math.sin(x*2.1-time*1.5)+.005*Math.sin(time*.9+i);
   pads.forEach(([x,z,r,a],i)=>{const h=Math.max(.001,smooth(Math.min(1,Math.max(0,f*1.8-i/pads.length*.8))));o.position.set(x+.03*Math.sin(time*.4+i),ride(x,z,i),z);o.rotation.set(.015*Math.sin(time+i),a,.015*Math.cos(time*.8+i));o.scale.setScalar(r*h);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);o.rotation.set(.10*Math.sin(i*3),0,.10*Math.cos(i*2));o.scale.set(1,2.1*h,1);o.updateMatrix();stem.setMatrixAt(i,o.matrix)});
   flowers.forEach(([x,z,r,a],i)=>{const h=Math.max(.001,smooth(Math.min(1,Math.max(0,f*2-1))));o.position.set(x,ride(x,z,i)+.05,z);o.rotation.set(0,a,.02*Math.sin(time*.7+i));o.scale.setScalar(r*h);o.updateMatrix();flower.setMatrixAt(i,o.matrix);o.rotation.set(0,0,0);o.scale.set(1.3,2.1*h,1.3);o.updateMatrix();stem.setMatrixAt(pads.length+i,o.matrix)});
   for(const m of [leaves,flower,stem])m.instanceMatrix.needsUpdate=true}}}
 /* dragonflies: they hover, dart to the next place and hover again */
 {const g=new T.Group(),n=hi?6:4,homes=[[2.3,.62,1.2],[-2.2,.74,.8],[5.9,.80,-.4],[.6,1.02,-1.6],[3.9,1.10,.1],[-.6,.58,1.5]],body=new T.InstancedMesh(insect(),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.25}),n),plane=new T.PlaneGeometry(.21,.105,6,1).translate(.105,0,0).rotateX(-Math.PI/2),wings=new T.InstancedMesh(plane,new T.MeshStandardMaterial({map:texture(wingMap()),transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.2,metalness:.1}),n*4);
  for(const m of [body,wings]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}wings.renderOrder=7;g.add(body,wings);const all=homes.slice(0,n).map((h,i)=>({h,p:new T.Vector3(...h),to:new T.Vector3(...h),v:new T.Vector3(),turn:i*1.3,wait:i*.7})),base=new T.Matrix4(),one=new T.Matrix4(),gap=new T.Vector3();
  kinds.dragonfly={g,step(f,time,dt){all.forEach((d,i)=>{d.wait-=dt;if(d.wait<0){d.wait=1.2+2.6*Math.abs(Math.sin(time*3+i));d.to.set(d.h[0]+1.1*Math.sin(time*1.9+i*2),d.h[1]+.20*Math.sin(time*2.3+i),d.h[2]+.6*Math.cos(time*1.3+i*3))}
    gap.subVectors(d.to,d.p);d.v.lerp(gap.multiplyScalar(2.6),1-Math.exp(-dt*5));d.p.addScaledVector(d.v,dt);const go=Math.hypot(d.v.x,d.v.z);if(go>.12){let a=Math.atan2(-d.v.z,d.v.x)-d.turn;a=Math.atan2(Math.sin(a),Math.cos(a));d.turn+=a*(1-Math.exp(-dt*6))}
    const h=.95*smooth(Math.min(1,Math.max(0,f*1.6-i*.1)));o.position.set(d.p.x,d.p.y+.02*Math.sin(time*2.7+i),d.p.z);o.rotation.set(0,d.turn,-Math.min(.35,go*.18),'YXZ');o.scale.setScalar(Math.max(.001,h));o.updateMatrix();body.setMatrixAt(i,o.matrix);base.copy(o.matrix);
    for(let w=0;w<4;w++){const side=w%2?1:-1,back=w>1,beat=dt?Math.sin(time*46+i+(back?1.5:0))*.42:.12;one.copy(base).multiply(at(back?.022:.062,.044,side*.014,0,side*(back?-1.42:-1.62)+(side<0?0:0),0).multiply(new T.Matrix4().makeRotationZ(.08+beat)));wings.setMatrixAt(i*4+w,one)}});
   body.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true}}}
 /* the jetty stands on the far bank, the boat rides beside it */
 {const g=new T.Group(),map=texture(woodMap(px),{repeat:[1,1]});map.anisotropy=8;const wood=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.6,vertexColors:true,roughness:.78,side:T.DoubleSide}),pier=new T.Mesh(jetty(1.15,rand),sunk(wood)),ship=new T.Mesh(boat(),new T.MeshStandardMaterial({map,vertexColors:true,color:0xb98a5a,roughness:.55,side:T.DoubleSide}));
  for(const m of [pier,ship])m.castShadow=m.receiveShadow=true;ship.position.set(2.75,.10,BANK+1.55);ship.rotation.y=.16;ship.scale.setScalar(1.12);const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[1.66,.62,BANK+1.86],[1.80,.40,BANK+1.80],[1.95,.34,BANK+1.70]].map(p=>new T.Vector3(...p))),18,.011,7),new T.MeshStandardMaterial({color:0xd9c79c,roughness:.9}));g.add(pier,ship,line);
  kinds.jetty={g,still:true,step(f,time){const h=smooth(Math.min(1,f));pier.position.y=(1-h)*-1.6;pier.visible=line.visible=f>.02;line.visible=f>.98;ship.position.set(2.75+(1-h)*7,.10+.014*Math.sin(time*1.1),BANK+1.55+.02*Math.sin(time*.6));ship.rotation.set(.020*Math.sin(time*.9),.16+.02*Math.sin(time*.5),.016*Math.sin(time*1.2))}}}
 for(const id in kinds){kinds[id].g.visible=false;kinds[id].g.name='gift-'+id;root.add(kinds[id].g)}
 return {root,kinds,grown,
  // ids: the gifts that are reached. hard: there at once, without growing.
  set(ids,hard){for(const id in want){want[id]=ids.includes(id)?1:0;if(hard||!want[id])grown[id]=want[id];kinds[id].g.visible=grown[id]>0||want[id]>0}},
  // Says true while something still moves that throws a shadow on land.
  step(dt,time,still){let busy=false;for(const id in kinds){if(!kinds[id].g.visible)continue;if(grown[id]<want[id]){grown[id]=still?1:Math.min(1,grown[id]+dt/2.4);busy=true}kinds[id].step(grown[id],time,still?0:dt)}return busy},
  hide(){root.visible=false},show(){root.visible=true}}
}
