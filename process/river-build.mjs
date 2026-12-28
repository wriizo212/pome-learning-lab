import * as T from './three.module.min.js';
import {mergeStatic} from './life.mjs?v=lab102';
import {CHART,PLACES} from './river-case-state.mjs?v=lab98';
/*
 What the big case adds to the ponds: the stain that joins the river at the outlet, three
 sample bottles, and the new plant that rises on the free ground beside the road. Everything
 is made once while the view loads and stays hidden until it is needed.
*/
const AT={up:[11.2,.1,7.4],out:[9.95,.45,1.55],down:[11.2,.1,-5.6],tap:[-9.4,1.7,.4]};
export const VIEWS={all:{at:[1.7,.4,1.2],dist:31.5,yaw:.1,pitch:.74,tall:{at:[9.6,.3,.7],dist:31,yaw:.9,pitch:.8}},river:{at:[10.4,.3,.6],dist:13.5,yaw:-.62,pitch:.5},plant:{at:[-.9,1,6.6],dist:11.5,yaw:2.55,pitch:.5},year:{at:[3.4,.4,1.6],dist:23,yaw:-.12,pitch:.95}};
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export function riverBuild({scene,ground,number}){
 const root=new T.Group();root.name='river case';root.visible=false;scene.add(root);
 const mat=(color,roughness=.6,metalness=0,x={})=>new T.MeshStandardMaterial({color,roughness,metalness,...x});
 const M={shell:mat(0x3f8f86,.42,.25),band:mat(0x2b5f5c,.45,.45),steel:mat(0xb4bfbf,.32,.85),dome:mat(0xd9ded2,.5,.15),slab:mat(0xb9b3a4,.92),wall:mat(0xd7cfba,.85),roof:mat(0x9a3f2c,.55,.2),dark:mat(0x20292a,.6,.3),gas:mat(0xe9b83a,.42,.25),pipe:mat(0x3a7fae,.42,.25),wood:mat(0x8a6644,.85),soil:mat(0x3d2b1c,.98),leaf:mat(0x5c9440,.85),liner:mat(0x26323a,.5),white:mat(0xf3f2e6,.7),red:mat(0xc9462f,.6)};
 const g3=()=>{const g=new T.Group();root.add(g);return g};
 const put=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const box=(g,x,y,z,w,h,d,m)=>put(g,new T.BoxGeometry(w,h,d),m,x,y+h/2,z),cyl=(g,x,y,z,r,h,m,n=40,r2=r)=>put(g,new T.CylinderGeometry(r2,r,h,n),m,x,y+h/2,z);
 const line=(g,pts,r,m)=>{const v=pts.map(p=>new T.Vector3(...p)),c=new T.CurvePath();for(let i=1;i<v.length;i++)c.add(new T.LineCurve3(v[i-1],v[i]));
  for(let i=1;i<v.length;i++){const d=v[i].clone().sub(v[i-1]),o=put(g,new T.CylinderGeometry(r,r,d.length(),14),m,0,0,0);o.position.copy(v[i-1]).lerp(v[i],.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());if(i<v.length-1)put(g,new T.SphereGeometry(r*1.18,14,10),m,...v[i].toArray())}};

 /* ---- the stain in the river, from the outlet downstream ---- */
 const stain=(()=>{const N=34,W=6,pos=[],col=[],idx=[];for(let i=0;i<=N;i++)for(let j=0;j<=W;j++){const f=i/N,z=2.1-f*34,s=j/W,wide=smooth(0,.16,f),x=9.62+(1-wide)*s*1.15+wide*s*3.56;pos.push(x,.044,z);const edge=smooth(0,.09,f)*(1-smooth(.55,1,f)*.5)*(1-smooth(.72,1,s)*(1-wide*.75));col.push(1,1,1,edge)}
  for(let i=0;i<N;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j;idx.push(a,a+1,a+W+1,a+1,a+W+2,a+W+1)}
  const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(0x5a3a1c,.22,.02,{transparent:true,opacity:0,vertexColors:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;m.renderOrder=2;root.add(m);return m})();

 /* ---- sample places: a number to press, then the filled bottle ---- */
 const pins=PLACES.map((p,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:number(i+1),depthTest:false,depthWrite:false}));s.center.set(.5,.03);s.renderOrder=9;s.position.set(...AT[p.id]);s.userData.id=p.id;s.visible=false;root.add(s);return s});
 const glass=mat(0xe8f4f2,.08,0,{transparent:true,opacity:.34,depthWrite:false}),bottles={};
 for(const p of PLACES.filter(p=>p.cod!==undefined)){const g=g3(),c=CHART.find(c=>p.cod<=c.max);cyl(g,0,.02,0,.2,.5,mat(new T.Color(c.color),.25),28).castShadow=false;cyl(g,0,0,0,.235,.62,glass,28).renderOrder=3;cyl(g,0,.62,0,.12,.14,M.white,24);g.position.set(...AT[p.id]);g.position.y+=.25;g.scale.setScalar(1.05);g.visible=false;bottles[p.id]=g}

 /* ---- the new plant ---- */
 const tank=g3(),TX=-3.1,TZ=7.1;{const g=tank;
  cyl(g,TX,0,TZ,1.75,.16,M.slab,64);cyl(g,TX,.16,TZ,1.35,2.7,M.shell,72);for(const y of [.5,1.15,1.8,2.45])put(g,new T.TorusGeometry(1.365,.035,10,72),M.band,TX,y,TZ).rotation.x=Math.PI/2;
  put(g,new T.SphereGeometry(1.35,64,20,0,Math.PI*2,0,Math.PI/2),M.dome,TX,2.86,TZ).scale.y=.42;for(const y of [3.05,3.3])put(g,new T.TorusGeometry(1.42,.018,8,72),M.steel,TX,y,TZ).rotation.x=Math.PI/2;
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;cyl(g,TX+1.42*Math.cos(a),2.84,TZ+1.42*Math.sin(a),.015,.47,M.steel,8)}
  for(const x of [-.17,.17])cyl(g,TX+x,0,TZ-1.47,.022,3.35,M.steel,8);for(let i=0;i<14;i++)put(g,new T.CylinderGeometry(.014,.014,.34,8),M.steel,TX,.25+i*.22,TZ-1.47).rotation.z=Math.PI/2;
  line(g,[[-9,.35,1.7],[-9,.35,5.7],[TX-2.1,.35,5.7],[TX-2.1,.35,TZ],[TX-1.3,.35,TZ]],.085,M.pipe);                                // POME in, at the bottom
  line(g,[[TX+1.25,2.35,TZ-.5],[TX+1.9,2.35,TZ-.5],[TX+1.9,.32,TZ-.5],[TX+1.9,.32,2.4],[-1.5,.32,2.05]],.085,M.pipe);              // treated water on to the ponds
  line(g,[[TX,3.4,TZ],[TX,3.75,TZ],[-.2,3.75,TZ],[-.2,1.75,TZ]],.07,M.gas);cyl(g,-.2,0,TZ,.2,1.5,M.gas,24)}                          // gas to the engine
 const shed=g3(),SX=1.5,wheel=new T.Group();{const g=shed;box(g,SX,0,TZ,2.7,.14,2,M.slab);box(g,SX,.14,TZ+.82,2.4,1.45,.1,M.wall);for(const x of [-1.15,1.15])box(g,SX+x,.14,TZ,.1,1.45,1.7,M.wall);
  const r=box(g,SX,1.6,TZ,2.75,.07,2.15,M.roof);r.rotation.x=-.09;box(g,SX-.1,.14,TZ,1.3,.62,.72,M.band);box(g,SX+.75,.14,TZ,.4,.85,.6,M.steel);cyl(g,SX-.55,.76,TZ-.2,.07,1.5,M.steel,18);line(g,[[-.2,1.45,TZ],[.25,1.45,TZ],[.55,.6,TZ]],.05,M.gas)}
 const lamp=new T.MeshBasicMaterial({color:0x2a2416,toneMapped:false}),bulbs=g3();for(const x of [-.8,0,.8])put(bulbs,new T.SphereGeometry(.075,18,12),lamp,SX+x,1.42,TZ-.82).castShadow=false;
 // The flywheel turns when gas arrives.
 wheel.position.set(SX-.1,.52,TZ-.43);root.add(wheel);{const t=put(wheel,new T.TorusGeometry(.27,.045,14,44),M.red,0,0,0);t.castShadow=false;for(let i=0;i<3;i++)put(wheel,new T.CylinderGeometry(.018,.018,.52,8),M.steel,0,0,0).rotation.z=i*Math.PI/3}
 const full=g3();{const g=full; // water to use again, and compost for the palms
  cyl(g,4.6,0,TZ+.2,.95,.12,M.slab,48);cyl(g,4.6,.12,TZ+.2,.8,1.35,M.dome,56);for(const y of [.4,.9,1.36])put(g,new T.TorusGeometry(.81,.022,8,56),M.pipe,4.6,y,TZ+.2).rotation.x=Math.PI/2;
  line(g,[[6.1,.3,1.9],[6.1,.3,TZ+.2],[5.4,.3,TZ+.2]],.075,M.pipe);line(g,[[4.6,.35,TZ+1],[4.6,.35,TZ+1.9],[-9.7,.35,TZ+1.9],[-9.7,.35,2.4]],.075,M.pipe);
  for(let i=0;i<3;i++){const h=put(g,new T.CylinderGeometry(.42,.42,2.2,20,1,false,0,Math.PI),M.soil,7.1+i*.02,.02,5.3+i*1.02);h.rotation.set(0,0,Math.PI/2);h.scale.set(1,1,1)}
  for(let i=0;i<9;i++){const x=6.3+(i%5)*.42,z=8.55+(i>4?.45:0);cyl(g,x,.0,z,.12,.2,M.red,18,.15);const l=put(g,new T.IcosahedronGeometry(.17,1),M.leaf,x,.36,z);l.scale.y=1.25}}
 const aids={storm:g3(),staff:g3(),stages:g3()};{
  let g=aids.storm;const X=-7.2,Z=7.1;put(g,new T.TorusGeometry(1.25,.24,18,56),mat(0x8d7a56,.95),X,.06,Z).rotation.x=Math.PI/2;const w=put(g,new T.CircleGeometry(1.2,48),M.liner,X,.05,Z);w.rotation.x=-Math.PI/2;line(g,[[X+.9,.3,Z-1],[X+.9,.3,4.9],[-5.6,.3,2.2]],.09,M.steel);
  g=aids.staff;const sx=-7.3,sz=7;for(const [x,z] of [[-1,-.7],[1,-.7],[-1,.7],[1,.7]])cyl(g,sx+x,0,sz+z,.05,1.5,M.wood,12);const r=box(g,sx,1.5,sz,2.4,.07,1.8,M.roof);r.rotation.x=.08;box(g,sx,.55,sz+.68,1.25,.75,.05,M.white);box(g,sx-.3,.82,sz+.645,.42,.06,.02,M.band);box(g,sx-.2,.98,sz+.645,.62,.06,.02,M.band);box(g,sx+.32,.72,sz+.645,.24,.4,.02,M.shell);for(const z of [0,-.5])box(g,sx,.0,sz+z,1.5,.3,.22,M.wood);
  for(const [x,c] of [[-.45,M.red],[.1,M.pipe],[.5,M.gas]]){put(g,new T.CapsuleGeometry(.13,.34,6,16),c,sx+x,.62,sz-.05);put(g,new T.SphereGeometry(.095,18,14),M.wood,sx+x,1.0,sz-.05);put(g,new T.SphereGeometry(.115,18,10,0,Math.PI*2,0,Math.PI/2),M.white,sx+x,1.03,sz-.05)}
  g=aids.stages;for(let i=0;i<3;i++){const x=TX+[0,4.6,7.7][i]-1.2,z=5.15;cyl(g,x,0,z,.03,1.5,M.steel,10);const f=put(g,new T.PlaneGeometry(.75,.5),new T.MeshStandardMaterial({map:number(i+1),color:0xffffff,transparent:true,side:T.DoubleSide,roughness:.8}),x+.02,1.38,z+.02);f.scale.set(.9,1.35,1)}}
 // One draw call per material and part. Uneven ground is met by the slabs, so parts stand on zero.
 for(const g of [tank,shed,full,wheel,...Object.values(aids)])mergeStatic(g);
 const parts=[tank,shed,full,...Object.values(aids),bulbs,wheel];parts.forEach(p=>p.visible=false);
 let want=[],grown=0,color=new T.Color(0x5a3a1c),tone=0,run=0,turn=0;
 return{root,pins,bottles,stain,parts,
  show(on){root.visible=on},
  pin(ids){pins.forEach(s=>s.visible=ids.includes(s.userData.id))},
  bottle(ids){for(const k in bottles)bottles[k].visible=ids.includes(k)},
  // The chosen system and what the learner added. Without a system the ground is empty.
  build(way,support,quick){const w=way===null?[]:[...(way>0?[tank,shed,bulbs,wheel]:[]),...(way===2?[full]:[]),...(aids[support]?[aids[support]]:[])];if(w.length!==want.length||w.some((p,i)=>p!==want[i])){want=w;grown=quick?1:0;/* without a tank the free ground is wide: closer to the ponds, clear of the card */for(const k of ['storm','staff'])aids[k].position.x=way===0?8.6:0;parts.forEach(p=>p.visible=!!quick&&w.includes(p))}},
  // colour: CHART id. energy: 0..1 of the gas engine.
  river(id){const c=CHART.find(c=>c.id===id);color.set({clear:0x4d6c5a,light:0x9a9354,deep:0x82622a,brown:0x4a2d14}[c?.id]??0x4a2d14);tone={clear:0,light:.42,deep:.76,brown:.93}[c?.id]??0},
  energy(v){run=v},
  now(){for(const g of want)g.scale.y=1;grown=1;stain.material.color.copy(color);stain.material.opacity=tone},
  step(dt,time,eye){
   if(!root.visible)return;const k=1-Math.exp(-dt*1.5);stain.material.color.lerp(color,k);stain.material.opacity+=(tone-stain.material.opacity)*k;stain.visible=stain.material.opacity>.01;
   if(want.length&&grown<1){grown=Math.min(1,grown+dt/2.6);want.forEach((p,i)=>{const f=smooth(i*.09,.55+i*.09,grown);p.scale.y=Math.max(.001,f);p.visible=f>.02})}
   for(const s of pins)if(s.visible){const d=s.position.distanceTo(eye.position)*.066;s.scale.set(d,d,1)}
   turn+=dt*run*7;wheel.rotation.z=-turn;lamp.color.setRGB(.16+.84*run,.14+.72*run,.09+.36*run)
  }}
}
