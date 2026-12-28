import {whole,inParts} from './build-steps.mjs?v=lab101';
import {twoViews} from './sign-far.mjs?v=lab106';
import * as T from './three.module.min.js';
import {plaque,repaint} from './board.mjs?v=lab78';
import {lines as plantLines} from './plant-route.mjs?v=lab56';
import {aged} from './surface.mjs?v=lab70';
import {wind,windify,texture,concrete,grass,gravel,asphalt,corrugated,sign,platformDecal,blobShadow,mergeStatic,sky,oilPalm,palmMaterial} from './life.mjs?v=lab102';
import {fauna} from './fauna.mjs?v=lab102';

/*
 Surroundings for the main UASB + aerobic simulator: ground, road and plantation,
 the support buildings a real effluent plant needs (control room, aeration blowers,
 reuse tank, nutrient dosing), safety furniture, and moving life (wind, lorry, birds,
 butterflies, chimney smoke). Static pieces are merged per material; moving pieces
 stay separate. Counts scale with the quality tier.
*/
function* reactorSceneryParts(scene,{steel,brass,dark,cement,teal,tier,kit=null,nature=null,emit=()=>{}}){
 const bare=!kit; // without the Blender model the plain shapes stand in

 const q=tier.scenery,texSize=tier.texture;let seed=2024;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 yield 2;
 const finishes=new Map();
 yield 3;
 const mat=(color,r=.7,m=.05,extra)=>{
  if(extra)return new T.MeshStandardMaterial({color,roughness:r,metalness:m,...extra});
  const key=color+'-'+r+'-'+m;
  if(!finishes.has(key))finishes.set(key,new T.MeshStandardMaterial({color,roughness:r,metalness:m}));
  return finishes.get(key)
 };
 yield 9;
 const stat=new T.Group();scene.add(stat);
 yield 10;
 function add(geo,m,x,y,z,parent=stat,shadow=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o}
 yield 11;
 const box=(x,y,z,w,h,d,m,p)=>add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z,p);
 yield 12;
 const cyl=(x,y,z,r,h,m,p,r2=r,n=16)=>add(new T.CylinderGeometry(r,r2,h,n),m,x,y+h/2,z,p);
 yield 13;
 function pipe(a,b,r,m,p){const s=new T.Vector3(...a),e=new T.Vector3(...b),d=e.clone().sub(s);const o=add(new T.CylinderGeometry(r,r,d.length(),12),m,...s.clone().lerp(e,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 yield 14;
 const run=(pts,r,m,p)=>pts.slice(1).forEach((q,i)=>pipe(pts[i],q,r,m,p));
 yield 15;
 function plane(w,d,m,x,y,z,p=stat){const o=add(new T.PlaneGeometry(w,d),m,x,y,z,p,false);o.rotation.x=-Math.PI/2;return o}
 yield 16;
 function label(text,x,y,z,w,color='#e3ead9'){const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d',{willReadFrequently:true});g.scale(2,2);let s,fit=1;const draw=()=>{fit=plaque(g,text,{color});if(s)s.userData.fit=fit};draw();const t=repaint(new T.CanvasTexture(c),draw);t.colorSpace=T.SRGBColorSpace;s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));s.renderOrder=3;s.userData.fit=fit;s.position.set(x,y,z);s.scale.set(w,w*96/512,1);s.userData.info=text.toLowerCase();scene.add(s);return s}
 yield 17;
 function signPost(spec,x,z,face=0,h=.78){const t=sign(spec);const g=new T.Group();g.position.set(x,.09,z);g.rotation.y=face;g.scale.setScalar(1.28);scene.add(g);
  add(new T.CylinderGeometry(.022,.022,h,8),steel,0,h/2,0,g);const p=add(new T.PlaneGeometry(.56,.35),new T.MeshStandardMaterial({map:t,roughness:.6}),0,h,.026,g);p.castShadow=false;p.userData.info=spec.title.toLowerCase();twoViews(p,spec);add(new T.BoxGeometry(.58,.37,.02),dark,0,h,.012,g);return g}
 yield 19;
 const dynamic=[];
 // Units that exist only in the integrated resource-recovery pathway (Part A poster, stages 1-5).
 yield 21;
 const integ=new T.Group();integ.visible=false;scene.add(integ);
 // The mill stands behind the inlet, so that a learner sees where the hot POME comes from. byMill: a place in the model's own numbers, on this site.
 const MILL={k:kit?.72:1,turn:kit?.35:0,at:kit?[-11.3,-9.7]:[22,-24]},byMill=(x,z)=>{const c=Math.cos(MILL.turn),s=Math.sin(MILL.turn),u=x-22,w=z+24;return [MILL.at[0]+MILL.k*(u*c+w*s),MILL.at[1]+MILL.k*(w*c-u*s)]};
 const plainRoute=new T.Group();scene.add(plainRoute);if(kit){for(const n of ['yard-C','yard-D'])kit.part(n,scene);clearFront(kit.part('yard-D',new T.Group()).geometry);{const far=kit.part('mill-C',scene);far.castShadow=false;far.scale.setScalar(MILL.k);far.rotation.y=MILL.turn;const [x,z]=byMill(0,0);far.position.set(x,-.29+.29*MILL.k,z);far.frustumCulled=false;for(const [a,b] of [[[-9.35,2.2,-7.6],[-9.05,2.2,1.45]],[[-9.05,2.2,1.45],[-6.2,2.2,1.45]],[[-6.2,2.2,1.45],[-6.2,1.28,1.45]]])pipe(a,b,.07,mat(0xc4632c,.45,.25),stat);for(const [px,pz] of [[-9.29,-5.6],[-9.18,-2.4],[-9.05,1.45]])pipe([px,-.29,pz],[px,2.2,pz],.035,dark,stat);}for(const n of ['integ-C','integ-D'])kit.part(n,integ);kit.part('mode1-D',plainRoute)}
 yield 22;
 const hitBox=(key,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.userData.info=key;return m};

 yield 24;
 /* ---------- sky, ground, road ---------- */
 yield 25;
 const atmosphere=sky(scene,{sunDir:new T.Vector3(-6,11,8)});scene.background=null;scene.fog=new T.FogExp2(0xb3c5bd,.0105);
 yield 26;
 const N=nature,grassMat=N?new T.MeshStandardMaterial({map:N.ground('estate',150,150),color:N.tint.estate,roughness:.95}):new T.MeshStandardMaterial({map:texture(grass(texSize),{repeat:[46,46]}),roughness:.95});if(N)scene.add(N.view(78,-.8));
 yield 27;
 const lawn=plane(150,150,grassMat,0,-.284,0);lawn.renderOrder=70;
 // Broad variations of soil moisture break up a repeating grass tile. Bake them
 // as vertex colours once instead of sampling another large texture each frame.
 yield 30;
 lawn.geometry.dispose();lawn.geometry=new T.PlaneGeometry(150,150,66,66);
 yield 31;
 const terrain=lawn.geometry.attributes.position,tones=[];
 yield 32;
 for(let k=0;k<terrain.count;k++){
  const x=terrain.getX(k),z=terrain.getY(k),s=.82+.1*Math.sin(x*.51+Math.cos(z))+.09*Math.cos((x+z)*.72)+.08*Math.sin(z*.38-x*.3);
  tones.push(s*.92,s,s*1.04)
 }
 yield 36;
 lawn.geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3));grassMat.vertexColors=true;
 yield 37;
 const gravelMat=N?new T.MeshStandardMaterial({map:N.ground('gravel',16.5,11.2),color:N.tint.gravel,roughness:.95}):new T.MeshStandardMaterial({map:texture(gravel(texSize),{repeat:[9,6]}),roughness:.95});plane(16.5,11.2,gravelMat,0,-.278,.2).renderOrder=60;
 yield 38;
 const road=new T.MeshStandardMaterial({map:texture(asphalt(texSize),{repeat:[38,1]}),roughness:.88});aged(road,{dirt:.18,moss:0,runs:.2,floor:-.4,pools:.4,ruts:1});plane(150,2.5,road,0,-.272,6.45).renderOrder=55;
 yield 39;
 const kerb=mat(0xc9c4b4,.8);box(0,-.29,5.17,150,.07,.1,kerb);box(0,-.29,7.73,150,.07,.1,kerb);
 // Drain channel along the platform front, with flowing water.
 yield 41;
 box(0,-.29,3.55,12.4,.07,.32,cement);const drainWater=mat(0x6f9e94,.12,.1,{transparent:true,opacity:.85});const drain=plane(12.2,.2,drainWater,0,-.215,3.55,scene);
 yield 42;
 const drainTex=texture(gravel(64,'#7aa79c'),{repeat:[40,1]});drainWater.map=drainTex;dynamic.push(t=>{drainTex.offset.x=-t*.15});
 // Painted platform top.
 yield 44;
 const decal=plane(12.4,6.5,new T.MeshStandardMaterial({map:platformDecal(texSize*2,{keepouts:[[-5.75,-.05,-3.35,1.85],[1.95,-2.55,4.45,-1.35]]}),roughness:.88,polygonOffset:true,polygonOffsetFactor:-1}),0,.0915,0,scene);decal.receiveShadow=true;
 // Damp patches follow the tank walls and drains. The same shapes darken the
 // concrete albedo and reduce roughness towards the middle of a wet patch.
 yield 47;
 const damp=document.createElement('canvas');damp.width=512;damp.height=268;
 yield 48;
 const wet=damp.getContext('2d',{willReadFrequently:true}),paving=decal.material.map.image,paint=paving.getContext('2d',{willReadFrequently:true});
 yield 49;
 wet.fillStyle='#fff';wet.fillRect(0,0,512,268);
 yield 50;
 for(const [x,z,size] of [[-5.23,1.85,.6],[-4.2,1.83,.39],[-2.16,1.27,.32],[1.65,1.68,.57],[4.92,1.45,.42],[5.59,.75,.35]]){
  const X=(6.2+x)*512/12.4,Y=(3.25+z)*268/6.5;
  for(let j=0;j<14;j++){
   const px=X+Math.cos(j*5)*size*34,py=Y+Math.sin(j*2.4)*size*13,r=size*(8+j*.95);
   const gr=wet.createRadialGradient(px,py,0,px,py,r);
   gr.addColorStop(0,'#303030');gr.addColorStop(.8,'#555555aa');gr.addColorStop(1,'#ffffff00');
   wet.fillStyle=gr;wet.fillRect(px-r,py-r,2*r,2*r)
  }
 }
 yield 59;
 paint.save();paint.globalCompositeOperation='multiply';paint.globalAlpha=.56;paint.drawImage(damp,0,0,paving.width,paving.height);paint.restore();
 yield 60;
 decal.material.roughnessMap=new T.CanvasTexture(damp);

 yield 62;
 /* ---------- oil palm plantation (instanced, sways in the wind) ---------- */
 yield 63;
 function palmGeometry(){
  const parts=[],c=new T.Color();
  const trunk=new T.CylinderGeometry(.13,.2,3.2,8,6);trunk.translate(0,1.6,0);
  const tp=trunk.attributes.position;for(let i=0;i<tp.count;i++){const y=tp.getY(i);tp.setX(i,tp.getX(i)*(1+.12*Math.sin(y*9)));tp.setZ(i,tp.getZ(i)*(1+.12*Math.sin(y*9)))}
  parts.push([trunk,0x6e5a40]);
  for(let j=0;j<11;j++){const a=j*.571+.2*Math.sin(j*3),L=1.7+.4*Math.sin(j*1.7),verts=[];
   const pt=(t,side,drop)=>[Math.cos(a)*L*t-Math.sin(a)*side,3.15+Math.sin(Math.PI*t)*.5-t*t*.95-drop,Math.sin(a)*L*t+Math.cos(a)*side];
   for(let i=1;i<=9;i++){const t=i/10,w=.28*Math.sin(Math.PI*t)+.05;for(const s of [-1,1])verts.push(...pt(t,0,0),...pt(t+.08,0,0),...pt(t+.16,s*w,.12))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();parts.push([g,j%3?0x4f7a34:0x63883c])}
  const pos=[],nor=[],col=[];for(const [g0,color] of parts){const g=g0.index?g0.toNonIndexed():g0;c.set(color);pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b)}
  const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pos,3));out.setAttribute('normal',new T.Float32BufferAttribute(nor,3));out.setAttribute('color',new T.Float32BufferAttribute(col,3));return out;
 }
 yield 75;
 const spots=[];
 // Keep the camera's line of sight (in front of the plant) clear of trees.
 yield 77;
 const free=(x,z)=>!(x>-21&&x<-11&&z>-7.5&&z<6.6)&&!(x>12.5&&x<28&&z>-19&&z<-4.5)&&!(x>11&&x<16.5&&z>-1.5&&z<5.4)&&!(Math.abs(x)<11.5&&z>-9&&z<9)&&!(Math.abs(x)<30&&z>4)&&!(z>4.6&&z<8.4)&&!(Math.abs(x)<19&&z>-17.5&&z<-9.5)&&!(x>-17&&x<-6&&z>-13&&z<-6);
 yield 78;
 for(let gx=-46;gx<=46;gx+=4.6)for(let gz=-40;gz<=34;gz+=4.6){const x=gx+(rnd()-.5)*1.6+(Math.round(gz/4.6)%2)*2.3,z=gz+(rnd()-.5)*1.6;if(free(x,z)&&Math.hypot(x,z)<52)spots.push([x,z])}
 yield 79;
 spots.sort(()=>rnd()-.5);const palmCount=Math.round(spots.length*Math.min(1,.25+.75*q));
 // Realistic oil palms; frond and leaflet counts follow the quality tier.
 // Two levels of detail: fuller palms in the first rows, very light ones further out.
 yield 82;
 const nearSpots=[],farSpots=[];for(let i=0;i<palmCount;i++)(Math.hypot(spots[i][0],spots[i][1]*1.3)<20?nearSpots:farSpots).push(spots[i]);
 yield 83;
 const pm=palmMaterial(.006),o=new T.Object3D(),palmSets=[];
 yield 84;
 for(const [list,opts] of [[nearSpots,{fronds:Math.round(14+8*tier.detail),leaflets:Math.round(8+6*tier.detail),lod:1,boots:tier.detail>.6,bunches:2}],[farSpots,{fronds:10,leaflets:5,lod:2,boots:false,bunches:1}]]){
  if(!list.length)continue;const m=N?new T.InstancedMesh(N.palm(opts.lod,{height:3.2,seed:9}),N.palmMaterial(opts.lod,{tone:.78,vary:true}),list.length):new T.InstancedMesh(oilPalm({height:3.4,seed:9,...opts}),pm,list.length);m.userData.info='palm';
  list.forEach(([x,z],i)=>{o.position.set(x,-.29,z);o.rotation.set((rnd()-.5)*.06,rnd()*6.28,(rnd()-.5)*.06);o.scale.setScalar(.85+rnd()*.45);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  m.castShadow=false;m.receiveShadow=true;scene.add(m);palmSets.push(m)}
 yield 88;
 const palmSpots=[...nearSpots,...farSpots];
 // Grass tufts around the yard.
 yield 90;
 const tuftGeo=new T.ConeGeometry(.035,.22,4,1,true);tuftGeo.translate(0,.11,0);
 yield 91;
 const tuftMat=windify(new T.MeshStandardMaterial({color:0x6f8f45,roughness:.9,side:T.DoubleSide}),{strength:1.1,base:-.29});
 yield 92;
 const tuftCount=Math.round((N?420:900)*q),wild=[],tufts=new T.InstancedMesh(tuftGeo,tuftMat,tuftCount);let placed=0;
 yield 93;
 while(placed<tuftCount){const x=(rnd()-.5)*40,z=(rnd()-.5)*30;if((Math.abs(x)<8.3&&z>-5.4&&z<5.8)||(z>5.1&&z<7.8)||(x>3.72&&x<11.4&&z>7.7&&z<16))continue;if(N){wild.push([x,-.285,z,.55+rnd()*.7]);placed++;continue}o.position.set(x,-.29,z);o.rotation.set((rnd()-.5)*.4,rnd()*6,(rnd()-.5)*.4);o.scale.set(1,.6+rnd()*.9,1);o.updateMatrix();tufts.setMatrixAt(placed++,o.matrix)}
 yield 94;
 if(N){N.sow(scene,'grass',.62,.36,wild.filter((_,i)=>i%5>1),2,.85);N.sow(scene,'weed',.34,.34,wild.filter((_,i)=>i%5===1),2,.85);N.sow(scene,'fern',.62,.52,wild.filter((p,i)=>i%5===0&&Math.abs(p[2])>7),2,.85)}else scene.add(tufts);

 yield 96;
 /* ---------- fences, gate and street lights ---------- */
 // Front fence stays low so it never hides the plant from the default camera.
 yield 98;
 const fencePost=new T.CylinderGeometry(.03,.03,1,6),posts=[];
 yield 99;
 if(bare){for(let x=-10.5;x<=10.5;x+=1.5)if(x<6.3||x>8.8)posts.push([x,4.45]);for(let z=-4.6;z<=4.45;z+=1.5)posts.push([-10.5,z],[10.5,z]);}
 yield 100;
 if(bare){const postMesh=new T.InstancedMesh(fencePost,steel,posts.length);posts.forEach(([x,z],i)=>{o.position.set(x,.21,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();postMesh.setMatrixAt(i,o.matrix)});postMesh.castShadow=true;scene.add(postMesh)}
 yield 101;
 if(bare){for(const y of [.2,.5,.68]){box(-2.1,y-.29,4.45,16.8,.025,.025,steel);box(9.65,y-.29,4.45,1.7,.025,.025,steel);box(-10.5,y-.29,-.08,.025,.025,9.05,steel);box(10.5,y-.29,-.08,.025,.025,9.05,steel)}}
 yield 102;
 const gateMat=mat(0xe8c440,.5,.3);for(const gx of [6.3,8.8])box(gx,-.29,4.45,.09,1.55,.09,dark);box(7.55,.35,4.45,2.4,.32,.05,mat(0x1f4d3f,.6));add(new T.PlaneGeometry(2.3,.27),new T.MeshStandardMaterial({map:sign({title:'POME TREATMENT PLANT',band:'#1f4d3f',lines:[],symbol:''},1024,120)}),7.55,.51,4.48,stat,false);
 yield 103;
 box(6.95,-.1,4.6,1.2,.04,.04,gateMat);
 yield 104;
 const lampHead=mat(0xfff6d8,.4,0,{emissive:0xfff1c4,emissiveIntensity:.6});
 yield 105;
 for(let i=-3;i<=3;i++){const x=i===1?POST:i*6;if(bare){cyl(x,-.29,7.95,.045,2.6,dark);box(x,2.25,7.7,.06,.05,.5,dark)}box(x,2.17,7.48,.22,.06,.13,lampHead)}

 yield 107;
 /* ---------- control room container ---------- */
 yield 108;
 const clad=new T.MeshStandardMaterial({map:texture(corrugated(texSize,'#7f97a3'),{repeat:[3,1]}),roughness:.55,metalness:.35});
 yield 109;
 const cr=new T.Group();cr.position.set(-8.55,-.29,-.4);scene.add(cr);
 yield 110;
 if(bare){box(0,0,0,2.7,.12,1.3,cement,cr);box(0,.12,0,2.6,1.15,1.15,clad,cr);box(0,1.27,0,2.7,.06,1.25,dark,cr);}
 yield 111;
 const glass=mat(0x9fd8e6,.15,.4,{emissive:0x5ab4c8,emissiveIntensity:.35});if(bare)for(const x of [-.75,.15])box(x,.62,.585,.62,.42,.02,glass,cr);
 yield 112;
 if(bare){box(.85,.12,.585,.42,.88,.025,mat(0x435a62,.5,.3),cr);box(.85,0,.95,.6,.12,.5,steel,cr);box(.85,0,1.25,.6,.06,.3,steel,cr);}
 yield 113;
 const crSign=add(new T.PlaneGeometry(1.2,.19),new T.MeshStandardMaterial({map:sign({title:'CONTROL ROOM',band:'#1f4d3f',lines:[],symbol:''},512,80)}),-.3,bare?1.16:1.19,.6,cr,false);if(kit)crSign.scale.setScalar(.7);
 yield 114;
 if(bare)box(1.42,.5,-.2,.18,.42,.55,mat(0xdfe3de,.6),cr);const acFan=new T.Group();acFan.position.set(1.52,.71,-.2);cr.add(acFan);if(kit)kit.turn('acfan-D',acFan,[-7.03,.42,-.6]);
 yield 115;
 if(bare){for(let k=0;k<3;k++){const b=add(new T.BoxGeometry(.012,.3,.06),dark,0,0,0,acFan,false);b.rotation.x=k*2.09}}
 yield 116;
 if(bare)cyl(-1.1,1.3,-.4,.015,.7,steel,cr);const beacon=add(new T.SphereGeometry(.035,8,6),mat(0xff3b2f,.3,0,{emissive:0xff2a1a,emissiveIntensity:1}),-1.1,2.02,-.4,cr,false);
 // Parked motorbike.
 yield 118;
 const bike=new T.Group();bike.position.set(-7.2,-.29,.95);bike.rotation.y=.4;scene.add(bike);
 yield 119;
 for(const z of [-.32,.32]){const w=add(new T.TorusGeometry(.14,.04,6,16),mat(0x1d2222,.9),0,.15,z,bike);w.rotation.y=Math.PI/2}
 yield 120;
 box(0,.22,0,.12,.14,.55,mat(0xb33b2e,.4,.3),bike);box(0,.35,.05,.1,.06,.32,dark,bike);pipe([0,.3,-.25],[0,.5,-.32],.015,steel,bike);pipe([-.18,.52,-.32],[.18,.52,-.32],.012,steel,bike);
 yield 121;
 box(0,0,0,.4,.02,.9,mat(0x000000,1,0,{transparent:true,opacity:.18}),bike);

 yield 123;
 /* ---------- aeration blowers with the air main to the basin ---------- */
 yield 124;
 const bh=new T.Group();bh.position.set(7.55,-.29,-1.75);scene.add(bh);
 yield 125;
 if(bare){box(0,0,0,2.2,.12,1.5,cement,bh);for(const s of [-1,1])box(s*1.02,.12,0,.08,1.15,1.4,clad,bh);box(0,1.27,0,2.3,.06,1.55,dark,bh);}
 yield 126;
 const fans=[];for(const dx of [-.45,.45]){if(kit){const f=new T.Group();f.position.set(dx,.6,-.37);bh.add(f);fans.push(f);kit.turn('impeller-D',f,[7.1,.31,-2.12]);continue}
  box(dx,.12,.1,.62,.3,.7,mat(0x3e6a8a,.45,.4),bh);cyl(dx,.42,.25,.13,.34,mat(0x2f4e65,.4,.5),bh);
  const housing=add(new T.CylinderGeometry(.2,.2,.08,18),steel,dx,.6,-.32,bh);housing.rotation.x=Math.PI/2;const f=new T.Group();f.position.set(dx,.6,-.37);bh.add(f);
  for(let k=0;k<5;k++){const b=add(new T.BoxGeometry(.03,.17,.012),dark,0,.08,0,f,false);b.position.set(Math.sin(k*1.257)*.08,Math.cos(k*1.257)*.08,0);b.rotation.z=-k*1.257}fans.push(f);
  pipe([dx,.42,-.1],[dx,.7,-.1],.06,steel,bh);}
 yield 130;
 if(bare){pipe([-.45,.7,-.1],[.45,.7,-.1],.07,steel,bh);label('AIR BLOWERS',7.55,1.62,-1.75,1.4);}
 yield 131;
 const airMain=[[6.95,.41,-1.85],[6.95,1.62,-1.85],[3.62,1.62,-1.85],[3.62,1.62,-.7],[3.09,1.62,-.7],[3.09,1.52,-.7]];if(bare)run(airMain,.055,mat(0x8fb2c4,.4,.5));
 yield 132;
 if(bare){for(const [x,z] of [[5.4,-1.85],[3.62,-1.25]]){cyl(x,.09,z,.035,1.5,steel);box(x,1.55,z,.3,.04,.08,steel)}}

 yield 134;
 /* ---------- treated-water reuse tank and nutrient dosing ---------- */
 yield 135;
 const tankMat=new T.MeshStandardMaterial({map:texture(concrete(texSize,{base:'#9fb4b0'})),roughness:.6,metalness:.2});
 yield 136;
 if(bare){cyl(8.45,-.29,1.75,.85,2.1,tankMat,stat,.85,28);cyl(8.45,1.81,1.75,.88,.08,dark);}
 yield 137;
 if(bare)box(8.45,-.25,2.62,.08,1.9,.02,mat(0x223030,.5),stat);const level=box(8.45,-.25,2.64,.05,1.4,.02,mat(0x6fd3e0,.3,0,{emissive:0x2c8da0,emissiveIntensity:.6}),scene);
 yield 138;
 if(bare){for(let k=0;k<12;k++)box(7.58,-.2+k*.17,1.75,.03,.02,.3,steel);for(const s of [-1,1])box(7.58,-.29,1.75+s*.15,.025,2.15,.025,steel);}
 yield 139;
 integ.add(label('REUSE WATER',8.45,2.35,1.75,1.35));const holdLabel=label('FINAL EFFLUENT',8.45,2.35,1.75,1.35);if(bare)run([[6.15,.34,.7],[7.25,.34,.7],[7.25,.34,1.75],[7.6,.34,1.75]],.06,teal);
 yield 140;
 const tote=mat(0xf2f2ea,.3,0,{transparent:true,opacity:.78}),cage=mat(0x9aa49f,.4,.6);
 yield 141;
 if(bare){for(const x of [6.75,7.55]){box(x,-.29,3.1,.62,.12,.62,cage);box(x,-.17,3.1,.56,.6,.56,tote);box(x,-.17,3.1,.5,.38,.5,mat(0xd9e6b8,.3,0));
  for(const dx of [-.3,.3])for(const dz of [-.3,.3])box(x+dx,-.17,3.1+dz,.02,.62,.02,cage);cyl(x,.45,3.1,.08,.06,mat(0x2d6fb0,.5),stat)}}
 yield 143;
 signPost({title:'NUTRIENTS',band:'#2d6fb0',lines:['Urea + phosphate','dosed to aeration'],symbol:'+'},7.15,3.55,0,.55);

 yield 145;
 /* ---------- safety furniture ---------- */
 yield 146;
 signPost({title:'DANGER',lines:['BIOGAS','NO NAKED FLAMES'],symbol:'!'},-1.4,3.17);
 yield 147;
 signPost({title:'CAUTION',band:'#e0a321',fg:'#1d2221',lines:['HOT EFFLUENT','about 80 °C'],symbol:'!'},-4.55,3.17);
 yield 148;
 signPost({title:'SAMPLE POINT',band:'#1f6fb0',lines:['WEAR GLOVES','AND GOGGLES'],symbol:'i'},1.8,3.17);
 yield 149;
 signPost({title:'PPE REQUIRED',band:'#1f6fb0',lines:['HELMET · BOOTS','GLOVES · VEST'],symbol:'✓'},4.7,3.17);
 yield 150;
 signPost({title:'CONFINED SPACE',lines:['PERMIT TO ENTER','GAS TEST FIRST'],symbol:'!'},-2.95,-.95,-Math.PI/2,.9);
 yield 151;
 const green=mat(0x2c9c5a,.5,.3);const sh=new T.Group();sh.position.set(6.0,.09,-2.9);scene.add(sh);
 yield 152;
 if(bare){for(const dx of [-.22,.22])box(dx,0,0,.05,1.9,.05,green,sh);box(0,1.85,0,.5,.05,.05,green,sh);cyl(0,1.62,0,.1,.06,steel,sh,.05);box(0,.75,-.05,.26,.04,.2,green,sh);}
 yield 153;
 add(new T.PlaneGeometry(.36,.22),new T.MeshStandardMaterial({map:sign({title:'SAFETY SHOWER',band:'#2c9c5a',lines:['EYE WASH'],symbol:'+'})}),0,1.25,bare?.03:-.02,sh,false);
 yield 154;
 const red=mat(0xc8291f,.35,.3);if(bare)for(const [x,z] of [[-2.85,-2.95],[5.95,2.9]]){cyl(x,.09,z,.07,.42,red);cyl(x,.51,z,.035,.06,dark);box(x,.09,z+.09,.14,.65,.02,mat(0xf4f1e6,.6))}
 // Windsock on a mast: points downwind and flutters.
 yield 156;
 cyl(-6.0,.09,-3.0,.03,3.1,mat(0xdfe5e0,.4,.4));const sock=new T.Group();sock.position.set(-6.0,3.12,-3.0);scene.add(sock);
 yield 157;
 const sockTex=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=128;c.height=32;const g=c.getContext('2d',{willReadFrequently:true});for(let k=0;k<5;k++){g.fillStyle=k%2?'#f4f1e6':'#e8642c';g.fillRect(k*25.6,0,25.6,32)}return c})());
 yield 158;
 const sockBody=new T.Mesh(new T.CylinderGeometry(.07,.13,.7,12,4,true),new T.MeshStandardMaterial({map:sockTex,side:T.DoubleSide,roughness:.8}));sockBody.rotation.z=Math.PI/2;sockBody.position.x=.38;sock.add(sockBody);

 yield 160;
 /* ---------- distant mill with a smoking boiler chimney ---------- */
 yield 161;
 const millWall=new T.MeshStandardMaterial({map:texture(corrugated(texSize,'#a7b0a4'),{repeat:[6,2]}),roughness:.6,metalness:.3});
 yield 162;
 if(bare){box(22,-.29,-24,10,5,6,millWall);box(22,4.71,-24,10.4,.3,6.4,dark);box(16,-.29,-21,3,3.2,3,millWall);cyl(26,-.29,-22,.55,11,mat(0x7d7f78,.8),stat,.7,14);cyl(26,10.71,-22,.6,.4,mat(0xa3412d,.7));}
 yield 163;
 if(bare)for(let k=0;k<3;k++)cyl(18+k*2,-.29,-28.5,1,3.5,mat(0xb6bcb3,.5,.4),stat,1,18);{const [x,z]=byMill(22,-24);label('PALM OIL MILL',x,6.1*MILL.k,z,kit?2.3:4.5)}const [chimX,chimZ]=byMill(26,-22);
 yield 164;
 const puffTex=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(235,235,230,.9)');gr.addColorStop(1,'rgba(235,235,230,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c})());
 yield 165;
 const puffs=Array.from({length:Math.round(14*Math.max(.5,q))},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false}));s.userData.o=i/14;scene.add(s);return s});

 yield 167;
 /* ---------- moving life: lorry, birds, butterflies ---------- */
 yield 168;
 const lorry=new T.Group();lorry.userData.info='lorry';scene.add(lorry);
 yield 169;
 const cabPaint=mat(0x2f6fa6,.4,.4);box(1.35,.25,0,.95,.85,1.05,cabPaint,lorry);box(1.83,.6,0,.02,.36,.9,glass,lorry);box(-.55,.25,0,2.9,.12,1.1,dark,lorry);
 yield 170;
 for(const s of [-1,1])box(-.55,.37,s*.53,2.9,.5,.04,mat(0x8c6a3b,.8),lorry);box(-1.98,.37,0,.04,.5,1.1,mat(0x8c6a3b,.8),lorry);
 yield 171;
 const ffb=new T.InstancedMesh(new T.IcosahedronGeometry(.17,1),mat(0x6a1f15,.7),36);for(let k=0;k<36;k++){o.position.set(-1.8+(k%9)*.38,.62+Math.floor(k/18)*.18+(rnd()-.5)*.06,-.32+(Math.floor(k/9)%2)*.64);o.rotation.set(rnd()*3,rnd()*3,0);o.scale.setScalar(.9+rnd()*.3);o.updateMatrix();ffb.setMatrixAt(k,o.matrix)}ffb.castShadow=false;lorry.add(ffb);
 yield 172;
 const wheels=[];for(const x of [1.3,-.3,-1.4])for(const s of [-1,1]){const w=add(new T.CylinderGeometry(.24,.24,.18,14),mat(0x1b1d1d,.9),x,.24,s*.55,lorry,false);w.rotation.x=Math.PI/2;wheels.push(w)}
 yield 173;
 const lorryBlob=blobShadow(1.9,.35);lorryBlob.scale.set(1,.42,1);lorryBlob.position.y=.01;lorry.add(lorryBlob);lorry.traverse(m=>{if(m.isMesh)m.castShadow=false});
 yield 174;
 const birdGeo=new T.BufferGeometry();birdGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.07,0,0,.07,.3,0,0],3));birdGeo.computeVertexNormals();const birdMat=mat(0x2a3330,.8,0,{side:T.DoubleSide});
 yield 175;
 const birds=Array.from({length:Math.round(7*Math.max(.45,q))},(_,i)=>{const g=new T.Group();if(N){const b=new T.Mesh(N.shape('birdbody'),N.solid),l=new T.Mesh(N.shape('wing'),N.solid),r=new T.Mesh(N.shape('wing'),N.solid);r.scale.x=-1;g.add(b,l,r);scene.add(g);return {g,l,r,modelled:true,a:rnd()*6.28,R:7+rnd()*6,h:5+rnd()*3,s:.18+rnd()*.12}}const l=new T.Mesh(birdGeo,birdMat),r=new T.Mesh(birdGeo,birdMat);r.rotation.y=Math.PI;g.add(l,r);scene.add(g);return {g,l,r,a:rnd()*6.28,R:7+rnd()*6,h:5+rnd()*3,s:.18+rnd()*.12}});
 yield 176;
 const flyMat=mat(0xf2b93a,.6,0,{side:T.DoubleSide});const wingGeo=new T.PlaneGeometry(.06,.05);wingGeo.translate(.03,0,0);
 yield 177;
 const flies=Array.from({length:Math.round(5*Math.max(.4,q))},()=>{const g=new T.Group();const l=new T.Mesh(wingGeo,flyMat),r=new T.Mesh(wingGeo,flyMat);r.rotation.y=Math.PI;g.add(l,r);scene.add(g);return {g,l,r,cx:(rnd()-.5)*14,cz:4+rnd()*.3,ph:rnd()*9}});

 // Steps down from the platform to the yard on both sides and at the front.
 yield 180;
 const stepMat=mat(0xb9b3a4,.85);if(bare)for(const [x,z,ax] of [[-6.38,.7,'x'],[6.38,-.4,'x'],[-2.2,3.42,'z'],[2.6,3.42,'z']])for(let k=0;k<3;k++){const o2=(k+.5)*.12;const w=ax==='x'?.12:.9,d=ax==='x'?.9:.12;box(x+(ax==='x'?Math.sign(x)*(o2-.18):0),-.29,z+(ax==='z'?Math.sign(z)*(o2-.18):0),w,.38-k*.12,d,stepMat)}
 yield 181;
 /* ---------- integrated resource recovery units ---------- */
 yield 182;
 const ia=(geo,m,x,y,z)=>add(geo,m,x,y,z,integ),ib=(x,y,z,w,h,d,m)=>ia(new T.BoxGeometry(w,h,d),m,x,y+h/2,z),ic=(x,y,z,r,h,m,r2=r,n=18)=>ia(new T.CylinderGeometry(r,r2,h,n),m,x,y+h/2,z);
 yield 183;
 function ipipe(a,b,r,m){const s0=new T.Vector3(...a),e=new T.Vector3(...b),d=e.clone().sub(s0);const o2=ia(new T.CylinderGeometry(r,r,d.length(),10),m,...s0.clone().lerp(e,.5).toArray());o2.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o2}
 yield 184;
 const irun=(pts,r,m)=>pts.slice(1).forEach((q2,i)=>ipipe(pts[i],q2,r,m));
 yield 185;
 const ilabel=(text,x,y,z,w,color)=>integ.add(label(text,x,y,z,w,color));
 yield 186;
 const white=mat(0xeef0ea,.35,.2),orange=mat(0xd9772a,.45,.3),skid=mat(0x3f7f55,.5,.3),gasPipe=mat(0xd99a45,.45,.4),membrane=mat(0x2f6fa6,.4,.3),hot=mat(0xc96a3a,.5,.3);
 // Stage 1: plate heat exchanger + cooling tower (about 85 -> 37 °C) and technical CPO recovery.
 yield 188;
 if(bare){ib(-7.05,-.29,1.95,.7,.75,.42,mat(0x9aa7a0,.4,.6));for(let k=0;k<8;k++)ib(-7.36+k*.088,-.2,1.95,.03,.6,.44,steel);}
 yield 189;
 if(bare)ic(-8.05,-.29,2.75,.36,1.05,mat(0x8a9c95,.6,.2),.42);const coolFan=new T.Group();coolFan.position.set(-8.05,.8,2.75);integ.add(coolFan);if(kit)kit.turn('coolfan-D',coolFan,[-8.05,.8,2.75]);
 yield 190;
 if(bare)for(let k=0;k<4;k++){const b=add(new T.BoxGeometry(.06,.012,.3),dark,Math.sin(k*Math.PI/2)*.14,0,Math.cos(k*Math.PI/2)*.14,coolFan);b.rotation.y=k*Math.PI/2}
 yield 191;
 if(bare){irun([[-6.2,2.05,1.45],[-7.05,2.05,1.45],[-7.05,2.05,1.95],[-7.05,.46,1.95]],.05,hot);irun([[-7.4,.2,1.95],[-8.05,.2,2.4]],.045,teal);irun([[-6.7,-.15,1.95],[-6.25,-.15,1.95]],.045,hot);}
 yield 192;
 ilabel('HEAT RECOVERY',-7.5,1.65,2.35,1.5,'#ffd39b');
 yield 193;
 if(bare){ic(-5.0,.09,-1.25,.3,.72,orange);ic(-5.0,.81,-1.25,.31,.05,dark);irun([[-5.0,.86,-.2],[-5.0,.86,-1.25]],.03,orange)}ilabel('TECHNICAL CPO',-5.0,1.3,-1.25,1.25,'#ffd39b');
 // Stages 2-3: biogas holder, H2S scrubber, CHP engine (already on the platform) and BioCNG compression.
 yield 195;
 const dome=kit?new T.Group():ia(new T.SphereGeometry(.58,28,14,0,Math.PI*2,0,Math.PI/2),mat(0x2f4f3f,.6,.1),-4.3,-.29,-3.88);if(kit){dome.position.set(-4.3,-.19,-3.88);integ.add(dome);kit.turn('dome-D',dome,[-4.3,-.19,-3.88])}else{dome.scale.y=.8;ic(-4.3,-.29,-3.88,.6,.08,cement)}
 yield 196;
 if(bare){ic(-2.45,-.29,-3.9,.22,1.75,mat(0x7a8f99,.4,.5));for(let k=0;k<4;k++)ic(-2.45,.02+k*.38,-3.9,.235,.04,dark);}
 yield 197;
 if(bare){irun([[-3.75,.0,-3.9],[-2.67,.0,-3.9]],.05,gasPipe);irun([[-2.45,1.46,-3.9],[-2.45,2.1,-3.9],[-.9,2.1,-3.9],[-.9,2.1,-2.85],[-.9,.95,-2.85]],.05,gasPipe);}
 yield 198;
 ilabel('BIOGAS HOLDER',-4.3,1.05,-3.88,1.4,'#ffe27a');ilabel('H₂S SCRUBBER',-2.45,2.45,-3.9,1.4,'#ffe27a');
 yield 199;
 const fly=new T.Group();integ.add(fly);if(kit){fly.position.set(2.96,-.09,-3.95);kit.turn('flywheel-D',fly,[2.96,-.09,-3.95])}else{ib(3.2,-.29,-3.95,.7,.45,.5,skid);fly.position.set(2.82,-.02,-3.95);const fw=add(new T.CylinderGeometry(.14,.14,.05,16),dark,0,0,0,fly);fw.rotation.z=Math.PI/2}
 yield 200;
 if(bare){for(let r=0;r<2;r++)for(let c=0;c<3;c++){const c2=ia(new T.CylinderGeometry(.09,.09,1.1,14),white,4.3,-.18+r*.19,-4.15+c*.2);c2.rotation.z=Math.PI/2}}
 yield 201;
 if(bare){ib(4.3,-.29,-3.95,1.2,.06,.7,dark);irun([[-.4,.9,-2.95],[-.4,2.1,-2.95],[-.4,2.1,-3.5],[3.2,2.1,-3.5],[3.2,.16,-3.75]],.035,gasPipe)}ilabel('BioCNG',3.8,1.0,-3.95,.95,'#ffe27a');
 // Stage 4: UF/RO membrane skid between the outlet and the reuse tank.
 yield 203;
 if(bare)ib(6.85,-.29,.15,1.0,.06,.6,dark);if(bare)for(const [x,y] of [[6.55,.0],[6.55,.2],[6.85,.0],[6.85,.2],[7.15,.0],[7.15,.2]]){const v=ia(new T.CylinderGeometry(.07,.07,.56,14),membrane,x,y,.15);v.rotation.x=Math.PI/2}
 yield 204;
 if(bare){for(const x of [6.4,7.3])ib(x,-.29,.15,.04,.6,.58,steel);ic(7.4,-.23,-.25,.08,.2,skid);irun([[6.6,.34,.7],[6.6,.34,.45]],.035,teal)}ilabel('UF / RO',6.85,.85,.15,.85,'#bfe8f0');
 // Links between the recovery units, from the shared route table.
 yield 206;
 if(bare){for(const [k,m] of [['gasStore',gasPipe],['permeate',teal],['reject',mat(0x6f7f77,.5,.4)]])irun(plantLines[k].path,plantLines[k].r,m);}
 yield 207;
 if(bare){irun(plantLines.coolFeed.path.slice(1,4),.045,mat(0x8a5a35,.5,.3));irun([[-.9,2.1,-3.5],[-.4,2.1,-3.5]],.035,gasPipe);}
 yield 208;
 if(bare){for(const y of [2.35])for(const x of [6.4,4.5,2.6])if(x===4.5)ib(x,.09,-.16,.05,2.23,.05,steel);}
 // Red wheels mark the two bypass valves that stay shut in the integrated plant.
 yield 210;
 const shut=mat(0xb8322a,.45,.3);if(bare)for(const [x,y,z,flat] of [[-.46,3.3,-1.55,0],[6.95,.34,.7,1]]){ic(x,y-.06,z,.1,.12,steel);const w=ia(new T.TorusGeometry(.1,.016,8,22),shut,x+(flat?0:.16),y+(flat?.2:0),z);if(flat)w.rotation.x=Math.PI/2;else w.rotation.y=Math.PI/2;ipipe([x,y,z],flat?[x,y+.2,z]:[x+.16,y,z],.014,steel)}
 // Stage 5: screw press and EFB + sludge co-composting windrows.
 yield 212;
 if(bare){ib(5.55,-.29,-3.7,.8,.35,.35,mat(0x8a9c95,.5,.4));const screw=ia(new T.CylinderGeometry(.1,.1,.75,12),steel,5.55,.18,-3.7);screw.rotation.z=Math.PI/2}
 yield 213;
 const compost=mat(0x5e4529,.97),efb=mat(0x8a6a3e,.95);
 yield 214;
 if(bare)for(const z of [-3.45,-4.05]){const w=ia(new T.CylinderGeometry(.34,.34,2.2,14,1,false,0,Math.PI),compost,7.7,-.29,z);w.rotation.z=Math.PI/2;
  for(let k=0;k<9;k++)ia(new T.IcosahedronGeometry(.07,0),efb,6.75+k*.24,.0+(k%2)*.03,z+(k%3-1)*.1)}
 yield 216;
 ilabel('EFB CO-COMPOST',7.7,.75,-3.75,1.6,'#d9f58a');ilabel('SCREW PRESS',5.55,.6,-3.7,1.2,'#d9f58a');
 // Shredded fibre and moisture-darkened pockets, baked once into one tile.
 yield 218;
 const fibre=document.createElement('canvas');fibre.width=fibre.height=256;
 yield 219;
 const ctx=fibre.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#755030';ctx.fillRect(0,0,256,256);
 yield 220;
 let seedF=374;const noise=()=>((seedF=Math.imul(1664525,seedF)+1013904223>>>0)/4294967296);
 yield 221;
 if(bare)for(let i=0;i<4600;i++){
  const u=noise()*256,v=noise()*256;
  ctx.strokeStyle=i%4===0?'#cc9656':i%3?'#402817':'#936544';ctx.lineWidth=.5+noise()*1.8;
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+noise()*11-5,v+noise()*6);ctx.stroke()
 }
 yield 226;
 if(bare){compost.color.setHex(0xffffff);compost.map=texture(fibre,{repeat:[2,3]});compost.bumpMap=compost.map;compost.bumpScale=.021}
 yield 227;
 const compostTex=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(240,240,235,.8)');gr.addColorStop(1,'rgba(240,240,235,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 yield 228;
 const compostPuffs=Array.from({length:6},(_,i)=>{const s2=new T.Sprite(new T.SpriteMaterial({map:compostTex,transparent:true,depthWrite:false,opacity:.35}));s2.userData.o=i/6;integ.add(s2);return s2});
 yield 229;
 for(const [k,x,y,z,w,h,d] of [['heat recovery',-7.5,.3,2.35,1.8,1.3,1.4],['technical cpo',-5.0,.45,-1.25,.7,.8,.7],['biogas holder',-4.3,.1,-3.88,1.3,.9,1.2],['h₂s scrubber',-2.45,.6,-3.9,.5,1.8,.5],['biocng',3.8,.1,-3.95,1.9,.8,.8],['uf / ro',6.85,.05,.15,1.1,.7,.7],['screw press',5.55,.0,-3.7,.9,.5,.5],['efb co-compost',7.7,0,-3.75,2.4,.8,1.3]])integ.add(hitBox(k,x,y,z,w,h,d));
 // Living details: the gas holder breathes, BioCNG cylinders fill one by one, a turner works the compost, the membrane gauge settles.
 yield 231;
 const capMats=[],caps=new T.Group();integ.add(caps);for(let r=0;r<2;r++)for(let c=0;c<3;c++){const m=mat(0x3a4a44,.4,.3,{emissive:0x39ff7a,emissiveIntensity:0});capMats.push(m);const cap=add(new T.CylinderGeometry(.06,.06,.03,14),m,4.87,-.18+r*.19,-4.15+c*.2,caps);cap.rotation.z=Math.PI/2}
 yield 232;
 const turner=new T.Group();turner.position.set(6.8,-.29,-3.45);integ.add(turner);const tY=mat(0xe2b03a,.5,.3);
 yield 233;
 if(kit){for(const n of ['turner-C','turner-D'])kit.turn(n,turner,[6.8,-.29,-3.45])}else{add(new T.BoxGeometry(.34,.34,.86),tY,0,.42,0,turner);add(new T.BoxGeometry(.24,.2,.24),mat(0x9ec6d0,.1,.3,{transparent:true,opacity:.7}),0,.69,.24,turner)}
 yield 234;
 if(bare)for(const z of [-.4,.4])for(const x of [-.14,.14])add(new T.CylinderGeometry(.08,.08,.06,12),dark,x,.08,z,turner).rotation.z=Math.PI/2;
 yield 235;
 const drum=kit?new T.Group():add(new T.CylinderGeometry(.13,.13,.7,12),steel,0,.2,0,turner);if(kit){drum.position.y=.2;turner.add(drum);kit.turn('drum-D',drum,[6.8,-.09,-3.45])}else drum.rotation.x=Math.PI/2;
 yield 236;
 const gauge=new T.Group();gauge.position.set(6.85,.42,.47);integ.add(gauge);add(new T.CylinderGeometry(.07,.07,.02,18),mat(0xf4f1e6,.4),0,0,0,gauge).rotation.x=Math.PI/2;const needle=add(new T.BoxGeometry(.008,.06,.008),mat(0xd8352a,.4),0,.02,.012,gauge);
 yield 237;
 dynamic.push(t=>{if(!integ.visible)return;dome.scale.y=(kit?.92:.72)+(kit?.08:.1)*Math.sin(t*.12);dome.scale.x=dome.scale.z=1+.025*Math.sin(t*.12);
  const fill=(t*.08)%6;capMats.forEach((m,i)=>{m.emissiveIntensity=i<Math.floor(fill)?1.4:i===Math.floor(fill)?.4+.8*Math.abs(Math.sin(t*4)):0});
  const tx=(t*.12)%2;turner.position.x=6.8+.9*(1-Math.cos(tx*Math.PI));turner.rotation.y=Math.PI*T.MathUtils.smoothstep(tx,.91,1.09)*(1-T.MathUtils.smoothstep(tx,1.82,2));if(kit)drum.rotation.z=t*9;else drum.rotation.y=t*9;
  needle.rotation.z=-.8+.15*Math.sin(t*1.3)+.05*Math.sin(t*7);});
 yield 241;
 dynamic.push(t=>{if(!integ.visible)return;coolFan.rotation.y=t*6;fly.rotation.x=t*9;compostPuffs.forEach((p2,i)=>{const f=(p2.userData.o+t*.05)%1;p2.position.set(6.8+i*.36,-.1+f*1.1,-3.75+.3*Math.sin(i*2));const s3=.25+f*.7;p2.scale.set(s3,s3,1);p2.material.opacity=.35*(1-f)})});mergeStatic(integ);
 yield 242;
 /* ---------- lookout tower: climb the stairs for a view over the whole plant ---------- */
 yield 243;
 const TW={x0:12.6,x1:14.4,z0:.2,z1:2.0,top:2.9,sx0:12.65,sx1:13.35,sz0:2.0,sz1:5.0};
 yield 244;
 const timber=mat(0x7a5a3c,.85),rail=mat(0xe8c440,.45,.3);
 yield 245;
 if(bare){for(const [x,z] of [[TW.x0+.08,TW.z0+.08],[TW.x1-.08,TW.z0+.08],[TW.x0+.08,TW.z1-.08],[TW.x1-.08,TW.z1-.08]])box(x,-.29,z,.14,TW.top+.29,.14,timber);}
 yield 246;
 if(bare){for(const [x,z,w,d] of [[(TW.x0+TW.x1)/2,TW.z0+.08,1.8,.08],[(TW.x0+TW.x1)/2,TW.z1-.08,1.8,.08],[TW.x0+.08,(TW.z0+TW.z1)/2,.08,1.8],[TW.x1-.08,(TW.z0+TW.z1)/2,.08,1.8]]){const b=box(x,1.2,z,w,.06,d,timber);b.rotation.y=.0}}
 yield 247;
 if(bare){box((TW.x0+TW.x1)/2,TW.top-.08,(TW.z0+TW.z1)/2,1.9,.08,1.9,timber);}
 yield 248;
 if(bare){for(let k=0;k<9;k++)box(TW.x0+.1+k*.2,TW.top,(TW.z0+TW.z1)/2,.18,.012,1.88,mat(0x8a6a48,.8));}
 yield 249;
 if(bare){for(const [x,z,w,d] of [[(TW.x0+TW.x1)/2,TW.z0,1.9,.04],[TW.x0,(TW.z0+TW.z1)/2,.04,1.9],[TW.x1,(TW.z0+TW.z1)/2,.04,1.9]]){box(x,TW.top+.5,z,w,.04,d,rail);box(x,TW.top+.25,z,w,.03,d,rail)}}
 yield 250;
 if(bare){for(const [x,z] of [[TW.x0,TW.z0],[TW.x1,TW.z0],[TW.x0,TW.z1],[TW.x1,TW.z1]])box(x,TW.top,z,.05,.55,.05,rail);}
 yield 251;
 const steps=16;if(bare)for(let k=0;k<steps;k++){const f=(k+.5)/steps,z=TW.sz0+(TW.sz1-TW.sz0)*f,h=TW.top-(TW.top+.29)*f;box((TW.sx0+TW.sx1)/2,h-.04,z,TW.sx1-TW.sx0,.04,.17,mat(0x8a6a48,.8))}
 yield 252;
 if(bare)for(const sx of [TW.sx0,TW.sx1]){const len=Math.hypot(TW.sz1-TW.sz0,TW.top+.29),ang=Math.atan2(TW.top+.29,TW.sz1-TW.sz0);const st=box(sx,0,(TW.sz0+TW.sz1)/2,.05,.05,len,timber);st.position.y=(TW.top-.29)/2;st.rotation.x=ang;
  const hr=box(sx,0,(TW.sz0+TW.sz1)/2,.03,.03,len,rail);hr.position.y=(TW.top-.29)/2+.55;hr.rotation.x=ang}
 yield 254;
 if(bare)box(13.5,TW.top+.55,TW.z0-.02,.8,.22,.02,mat(0x1f4d3f,.6));label('LOOKOUT TOWER',13.5,TW.top+1.15,1.1,1.6,'#d9f58a');
 yield 255;
 for(const m of [hitBox('lookout tower',13.5,1.4,1.1,2,3,2)])scene.add(m);
 yield 256;
 /* ---------- gate booth for the security guard ---------- */
 yield 257;
 if(bare){box(9.95,-.29,4.85,.7,.95,.6,mat(0xe3e0d4,.7));box(9.95,.66,4.85,.82,.06,.72,dark);box(9.6,.15,4.85,.02,.35,.42,mat(0x9fd8e6,.15,.4,{emissive:0x3a7080,emissiveIntensity:.25}));}
 yield 258;
 scene.add(hitBox('guard booth',9.95,.2,4.85,.72,1,.62));
 yield 259;
 /* ---------- harvest block extras: harvest path and frond stacks between the rows ---------- */
 yield 260;
 const path=plane(1.1,13,new T.MeshStandardMaterial({map:texture(gravel(texSize,'#8a7a5e'),{repeat:[1,10]}),roughness:.95}),-16,-.276,-.8,scene);path.userData.info='harvest path';
 yield 261;
 const frondGeo=new T.BoxGeometry(1,1,1),frondMat=mat(0x6b6a3a,.95);const stacks=new T.InstancedMesh(frondGeo,frondMat,Math.round(60*Math.max(.5,q)));
 yield 262;
 for(let k=0;k<stacks.count;k++){const row=k%6,x=k<12?(row<3?-19.1:-12.9):-24+rnd()*48,z=k<12?-6+Math.floor(k/6)*2.6+(row%3)*3.2:-22+rnd()*44;if(k>=12&&((x>2&&x<13&&z>8.4&&z<17.5)||Math.abs(x)<12&&z>-6&&z<8||z>4&&z<9)){o.scale.set(0,0,0)}else{o.position.set(x,-.25,z);o.rotation.set(0,rnd()*.3+(k<12?0:Math.PI/2*(k%2)),0);o.scale.set(.45,.1,1.8+rnd()*1.2)}o.updateMatrix();stacks.setMatrixAt(k,o.matrix)}
 yield 263;
 stacks.receiveShadow=true;stacks.userData.info='frond stack';
 if(N){const m=new T.Matrix4(),p=new T.Vector3(),rows=[];for(let k=0;k<stacks.count;k++){stacks.getMatrixAt(k,m);if(Math.abs(m.determinant())<1e-9)continue;p.setFromMatrixPosition(m);for(const d of [-.8,.8])rows.push([p.x+(k>=12&&k%2?d:0),-.29,p.z+(k>=12&&k%2?0:d),!(k>=12&&k%2)])}N.stems(scene,rows)}else scene.add(stacks);
 yield 264;
 /* ---------- animals with jobs on the estate ---------- */
 yield 265;
 const animals=fauna(scene,{cattle:{area:[14,26,-16,-6],count:Math.max(3,Math.round(5*q))},egrets:3,owls:[[-21,-9],[19,9],[22,-14]],y:-.29,emit,nature:N});
 yield 266;
 dynamic.push(t=>animals.update(t));
 // Draw opaque ground behind foreground hardware, nearest surface first.
 // Depth rejection saves shading the same pixel repeatedly under the platform.
 yield 269;
 for(const group of [cr,bh,sh,acFan,...fans,coolFan,bike,stat])mergeStatic(group);
 yield 270;
 const floorLayers=stat.children.filter(m=>m.renderOrder>0);
 yield 271;
 for(const layer of floorLayers)scene.add(layer);
 yield 272;
 for(const m of stat.children){m.updateMatrix();m.matrixAutoUpdate=false}
 yield 273;
 function update(t){
  wind.value=t;atmosphere.update(t);
  for(const f of fans)f.rotation.z=-t*18;acFan.rotation.z=t*14;beacon.material.emissiveIntensity=(t%1.6)<.15?3:.2;
  level.scale.y=.78+.12*Math.sin(t*.05);level.position.y=-.25+.7*level.scale.y;
  const dir=.6+.35*Math.sin(t*.11);sock.rotation.y=dir+.12*Math.sin(t*1.7);sock.rotation.z=-.25+.18*Math.sin(t*.9)+.05*Math.sin(t*7);sockBody.scale.y=1+.05*Math.sin(t*9);
  puffs.forEach((p,i)=>{const f=(p.userData.o+t*.035)%1;p.position.set(chimX+MILL.k*f*6*Math.cos(dir),MILL.k*(11.2+f*7),chimZ+MILL.k*f*4*Math.sin(dir));const s=MILL.k*(1.2+f*5.5);p.scale.set(s,s,1);p.material.opacity=.55*(1-f)})
  const cycle=34,ph=(t%cycle)/cycle;const lx=-48+ph*96;lorry.position.set(lx,-.29,6.05);lorry.visible=ph<.98;for(const w of wheels)w.rotation.y=-lx/.24;lorry.position.y=-.29+.008*Math.sin(t*23);
  for(const b of birds){const a=b.a+t*b.s;b.g.position.set(Math.cos(a)*b.R,b.h+.4*Math.sin(t*.6+b.a),-2+Math.sin(a)*b.R*.6);b.g.rotation.y=-a;const flap=.7*Math.sin(t*10+b.a*5);if(b.modelled){b.g.rotation.y=-a+Math.PI;b.l.rotation.z=flap*.75+.1;b.r.rotation.z=-flap*.75-.1}else{b.l.rotation.x=flap;b.r.rotation.x=-flap}}
  for(const f of flies){const k=t*.5+f.ph;f.g.position.set(f.cx+1.2*Math.sin(k*.7)+.3*Math.sin(k*3.1),-.05+.25*Math.abs(Math.sin(k*1.3)),f.cz+.5*Math.sin(k*.9));f.g.rotation.y=k;const flap=1.1*Math.sin(t*28+f.ph);f.l.rotation.y=flap;f.r.rotation.y=Math.PI-flap}
  for(const fn of dynamic)fn(t);
 }
 return {update,atmosphere,palms:palmSets,recovery:integ,farPalms:palmSets[1],setIntegrated(on){integ.visible=on;plainRoute.visible=!on;holdLabel.visible=!on},palmSpots,tower:TW,cows:animals.cows,airMain,reusePipe:[[6.15,.34,.7],[7.25,.34,.7],[7.25,.34,1.75],[7.6,.34,1.75]]};
}
export const reactorScenery=(...a)=>whole(reactorSceneryParts(...a)),reactorSceneryInSteps=(step,...a)=>inParts(reactorSceneryParts(...a),step,'reactorScenery');// One lamp post stood right in front of the laboratory. It stands beside the building instead.
const POST=3.3;
function clearFront(g){if(g.userData.cleared)return;g.userData.cleared=true;const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.abs(x-6)<.12&&z>7.3&&z<8.1)p.setX(i,x+POST-6)}p.needsUpdate=true;g.computeBoundingSphere()}

