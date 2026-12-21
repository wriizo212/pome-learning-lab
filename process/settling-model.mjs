import * as T from './three.module.min.js';

// Coordinates in the reception trolley. One litre spans 20 engraved divisions.
export const axis=-.145, bottom=.62, height=.354;
export const pairAxes=[-.237,.081];
export const level=ml=>bottom+height*ml/1000;
export function columnModel(desk,finish,mats,panel,texture,print){
 const stand=new T.Group();desk.add(stand);stand.visible=false;
 const rack=finish(stand,mats),metal=1;
 rack.box(0x142931,axis,bottom-.018,.018,.315,.026,.206);
 rack.box(0x44c6ae,axis,bottom-.005,.018,.309,.003,.196);
 rack.box(0x133d41,axis-.136,bottom+.175,.018,.012,.372,.063,metal);
 rack.cyl(0x9caeb6,axis,bottom-.003,0,.152,.007,metal);
 for(const x of [-.068,.068])rack.box(0xcdf1e4,axis+x,bottom+.183,.003,.004,.374,.008);
 // A diffusing backplate keeps the boundary legible against changing lab scenery.
 rack.box(0x0e4045,axis,bottom+.177,-.085,.172,.405,.015);
 rack.box(0xc7eae3,axis,bottom+.177,-.075,.153,.39,.006,2);
 rack.box(0x103334,axis-.13,bottom+.18,-.078,.104,.41,.017);
 for(const side of [-1,1]){
  rack.box(0x758e97,axis+side*.082,bottom+.18,-.059,.009,.39,.02,metal);
  rack.box(0x7af0d5,axis+side*.079,bottom+.19,-.046,.003,.35,.002,2)
 }
 // End caps, machined knurl and the rubber feet share the rack batches.
 for(const side of [-1,1]){
  for(let j=0;j<5;j++)rack.box(0x4c6674,axis+side*(.115+j*.007),bottom-.012,.122,.003,.015,.004,metal);
  rack.cyl(0x2a3939,axis+side*.11,bottom-.031,.069,.043,.01);
  for(const y of [bottom+.025,bottom+.35])rack.cyl(0x90b4b4,axis+side*.079,y,-.048,.013,.008,metal,Math.PI/2)
 }
 rack.bake();
 const ring=new T.TorusGeometry(.066,.004,8,48);
 const rim=new T.MeshBasicMaterial({color:0xbce9ec});
 for(const y of [bottom,level(1000)+.022]){
  const o=new T.Mesh(ring,rim);o.position.set(axis,y,0);o.rotation.x=Math.PI/2;stand.add(o)
 }
 const tube=new T.CylinderGeometry(.064,.064,1,56);
 function layer(material,r=1){
  const obj=new T.Mesh(tube,material);stand.add(obj);obj.position.x=axis;
  obj.scale.set(r,1,r);obj.matrixAutoUpdate=true;return obj
 }
 // Cylindrical UVs wrap the floc texture around the liquid rather than
 // projecting all detail onto a flat card. Pigment deepens towards the base.
 const sediment=texture(512,512,c=>{
  const gradient=c.createLinearGradient(0,0,0,512);
  gradient.addColorStop(0,'#bd7a3c');gradient.addColorStop(.28,'#a96131');
  gradient.addColorStop(1,'#4c261c');c.fillStyle=gradient;c.fillRect(0,0,512,512);
  let state=413;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  for(let i=0;i<5100;i++){
   const x=512*rand(),y=512*rand(),r=rand()**2*3+.4;
   c.fillStyle=i%3?'#2d120d44':'#f1b46a74';c.beginPath();c.ellipse(x,y,r,1.3*r,rand(),0,Math.PI*2);c.fill()
  }
 });
 const dark=layer(new T.MeshStandardMaterial({map:sediment,roughness:.55}));
 const amber=layer(new T.MeshBasicMaterial({map:texture(64,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#fff1af');g.addColorStop(.66,'#e0a84d');g.addColorStop(1,'#aa6738');
  c.fillStyle=g;c.fillRect(0,0,64,256)
 }),opacity:.61,transparent:true,depthWrite:false}));
 const glass=layer(new T.MeshStandardMaterial({color:0x9bfff6,transparent:true,opacity:.15,roughness:.12,metalness:.14,depthWrite:false}),1.045);
 glass.position.y=bottom+.188;glass.scale.y=.376;glass.renderOrder=3;
 const meniscus=new T.Mesh(new T.TorusGeometry(.0625,.0018,8,48),
  new T.MeshBasicMaterial({color:0xffedbc,toneMapped:false}));
 meniscus.position.set(axis,level(1000),0);meniscus.rotation.x=Math.PI/2;stand.add(meniscus);
 const rule=texture(240,864,c=>{
  c.fillStyle='#0a2c32';c.fillRect(0,0,240,864);
  for(let j=0;j<=20;j++){
   const y=828-39.6*j;
   c.fillStyle=j%2?'#82bdc4':'#e7fff1';c.fillRect(j%2?203:171,y-2,j%2?37:69,4);
   if(!(j%2)){c.textAlign='right';print(c,String(j*50),153,y+(j?16:1),47,'#e5f8e9',700,'monospace')}
  }
 });
 panel(stand,axis-.125,bottom+height*.5,.069,.102,height*864/792,rule,0);
 const plane=new T.PlaneGeometry(.126,height);
 const specks=new T.Mesh(plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,alphaTest:.04,
  map:texture(210,640,c=>{
   for(let i=1;i<=920;i++){
    c.fillStyle=i%2?'#522f1e66':'#ffbf6270';c.beginPath();
    c.arc((i*149.31)%210,320+316*Math.sin(1.718*i),.9+(i%6)*.38,0,7);c.fill()
   }
   c.fillStyle='#ffffff77';c.fillRect(13,0,5,640);c.fillRect(176,0,2,640)
  })
 }));
 specks.position.set(axis,bottom+height/2,.065);specks.renderOrder=4;stand.add(specks);
 // The particle seeds stay on the GPU. One time uniform animates every
 // particle consistently as the clock advances, pauses or runs backwards.
 const count=310,a=new Float32Array(count*3),geometry=new T.BufferGeometry();
 for(let j=0;j<count;j++){
  const r=.059*Math.sqrt((j*.81831)%1),theta=j*2.4;
  a[3*j]=r*Math.cos(theta);a[3*j+1]=(j*.61803)%1;a[3*j+2]=r*Math.sin(theta)
 }
 geometry.setAttribute('position',new T.BufferAttribute(a,3));
 const clock={value:0},material=new T.PointsMaterial({color:0x643918,size:.0052});
 material.onBeforeCompile=shader=>{
  shader.uniforms.uMinute=clock;
  shader.vertexShader='uniform float uMinute;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
   'float phi = uMinute * 0.036;',
   'float speed = 0.29 + fract(float(gl_VertexID) * 0.273);',
   'vec3 transformed = position;',
   'transformed.xz = mat2(cos(phi),sin(phi),-sin(phi),cos(phi)) * position.xz;',
   'transformed.y = '+bottom+' + '+height+' * max(0.001, position.y - uMinute * speed / 30.0);'
  ].join('\n'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'if(distance(gl_PointCoord,vec2(0.5))>0.5) discard;\n#include <opaque_fragment>')
 };
 const particles=new T.Points(geometry,material);
 particles.position.x=axis;particles.frustumCulled=false;particles.layers.enable(2);stand.add(particles);
 const pin=new T.Mesh(new T.BoxGeometry(.172,.004,.005),new T.MeshBasicMaterial({color:0xffc756,toneMapped:false}));
 stand.add(pin);pin.position.set(axis-.008,0,.075);
 let last=-1;
 function update(ml,time,mark){
  pin.visible=mark!=null;
  if(pin.visible){pin.position.y=level(mark);pin.updateMatrix()}
  if(last===ml&&clock.value===time)return;last=ml;
  const f=ml/1000;
  dark.position.y=bottom+height*f/2;dark.scale.y=height*f;dark.updateMatrix();
  amber.visible=f<1;
  amber.position.y=bottom+height*(1+f)/2;amber.scale.y=Math.max(.0001,height*(1-f));amber.updateMatrix();
  specks.scale.y=f;specks.position.y=bottom+height*f/2;specks.updateMatrix();
  clock.value=time
 }
 return {stand,update}
}
