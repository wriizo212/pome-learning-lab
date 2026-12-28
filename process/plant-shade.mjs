import * as T from './three.module.min.js';
/*
 Shade under the oil palms and light under the street lamps. The palms are too many to draw into the
 sun's shadow picture, so each one lays a soft picture of its crown on the grass, on the side away from
 the sun, and a dark foot where the trunk stands. All shade is one drawing and all lamp light another.
*/
const HEIGHT=2.4;
// Where the middle of a crown's shade falls, from the direction of the sun. Never further than the crown is wide.
export function fall(sun,height=HEIGHT,most=2.6){const y=Math.max(.05,sun.y),x=-sun.x/y*height,z=-sun.z/y*height,k=Math.min(1,most/(Math.hypot(x,z)||1));return [x*k,z*k]}
// The yard, its gravel and the road have real shadows; the crowns only shade the grass around them.
export const onGrass=(x,z)=>!(Math.abs(x)<9.6&&z>-6.8&&z<9.4)&&!(z>3.6&&z<9.4);
function picture(){
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');let seed=5;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // Left half: a crown of drooping fronds. Right half: a plain soft foot.
 g.save();g.beginPath();g.rect(0,0,128,128);g.clip();g.filter='blur(1.6px)';g.translate(64,64);
 for(let i=0;i<19;i++){const a=i*2.399,l=40+rnd()*16;g.save();g.rotate(a);g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(0,-2.5);g.quadraticCurveTo(l*.55,-10-rnd()*4,l,0);g.quadraticCurveTo(l*.55,9+rnd()*4,0,2.5);g.fill();g.globalCompositeOperation='destination-out';g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.1;for(let k=.25;k<.95;k+=.09)for(const s of [-1,1]){g.beginPath();g.moveTo(l*k,0);g.lineTo(l*k+7,s*11);g.stroke()}g.restore()}
 const heart=g.createRadialGradient(0,0,0,0,0,26);heart.addColorStop(0,'rgba(255,255,255,.75)');heart.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=heart;g.fillRect(-64,-64,128,128);g.restore();
 const r=g.createRadialGradient(192,64,4,192,64,60);r.addColorStop(0,'#fff');r.addColorStop(.4,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(128,0,128,128);
 const t=new T.CanvasTexture(c);t.anisotropy=4;return t
}
function quads(list){
 const pos=[],uv=[],idx=[];list.forEach(([x,y,z,r,turn,half],i)=>{const c=Math.cos(turn)*r,s=Math.sin(turn)*r;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(x+u*c+v*s,y,z-u*s+v*c);uv.push(half/2+(u+1)/4,(v+1)/2)}idx.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2)});
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
}
export function plantShade(scene,{palms=[],lamps=[],sun,ground=-.278}){
 const map=picture(),trees=[],m=new T.Matrix4(),at=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3();
 for(const set of palms)if(set?.isInstancedMesh)for(let i=0;i<set.count;i++){set.getMatrixAt(i,m);m.decompose(at,q,size);if(Math.hypot(at.x,at.z)<46)trees.push([at.x,at.z,size.x,i*1.7])}
 const flat=o=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,...o}),shade=new T.Mesh(new T.BufferGeometry(),flat({color:0x0b1408,opacity:.85}));
 shade.name='palm shade';shade.renderOrder=0;shade.frustumCulled=false;scene.add(shade);
 function turn(direction){
  const [dx,dz]=fall(direction),list=[];for(const [x,z,s,a] of trees){const cx=x+dx*s,cz=z+dz*s;if(onGrass(cx,cz))list.push([cx,ground,cz,1.95*s,a,0]);list.push([x,ground+.002,z,.62*s,0,1])}
  shade.geometry.dispose();shade.geometry=quads(list)
 }
 turn(sun);
 // Seen only when the lamps are on.
 const pools=new T.Mesh(quads(lamps.flatMap(([x,z,y=-.264])=>[[x,y,z,2.5,0,1],[x,y+.002,z,1.2,0,1]])),flat({color:0xffbf73,opacity:0,blending:T.AdditiveBlending,polygonOffsetFactor:-4,fog:false}));
 pools.name='lamp light';pools.renderOrder=1;pools.visible=false;pools.frustumCulled=false;scene.add(pools);
 return {turn,trees:trees.length,shade,pools,low(v){pools.visible=v>.02;pools.material.opacity=.34*v}}
}
