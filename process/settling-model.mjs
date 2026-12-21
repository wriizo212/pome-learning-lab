import * as T from './three.module.min.js';

// Coordinates in the reception trolley. One litre spans 20 engraved divisions.
export const axis=-.145, bottom=.62, height=.354;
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
 const dark=layer(new T.MeshStandardMaterial({color:0x824622,roughness:.56}));
 const amber=layer(new T.MeshBasicMaterial({color:0xe0a84d,opacity:.53,transparent:true,depthWrite:false}));
 const glass=layer(new T.MeshStandardMaterial({color:0x9bfff6,transparent:true,opacity:.15,roughness:.12,metalness:.14,depthWrite:false}),1.045);
 glass.position.y=bottom+.188;glass.scale.y=.376;glass.renderOrder=3;
 const rule=texture(240,864,c=>{
  c.fillStyle='#0a2c32';c.fillRect(0,0,240,864);
  for(let j=0;j<=20;j++){
   const y=828-39.6*j;
   c.fillStyle=j%2?'#82bdc4':'#e7fff1';c.fillRect(j%2?203:171,y-2,j%2?37:69,4);
   if(!(j%2)){c.textAlign='right';print(c,String(j*50),153,y+16,47,'#e5f8e9',700,'monospace')}
  }
 });
 panel(stand,axis-.125,bottom+height*.5,.069,.102,height*864/792,rule,0);
 const plane=new T.PlaneGeometry(.126,height);
 const specks=new T.Mesh(plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,alphaTest:.04,
  map:texture(210,640,c=>{
   for(let i=1;i<=920;i++){
    c.fillStyle=i%2?'#522f1e99':'#ffbf629c';c.beginPath();
    c.arc((i*149.31)%210,320+316*Math.sin(1.718*i),.9+(i%6)*.38,0,7);c.fill()
   }
   c.fillStyle='#ffffff77';c.fillRect(13,0,5,640);c.fillRect(176,0,2,640)
  })
 }));
 specks.position.set(axis,bottom+height/2,.065);specks.renderOrder=4;stand.add(specks);
 // One batched group of moving flocs. Positions are a pure function of time for scrubbing.
 const count=310,a=new Float32Array(count*3),geometry=new T.BufferGeometry();
 const pos=new T.BufferAttribute(a,3);pos.setUsage(T.DynamicDrawUsage);geometry.setAttribute('position',pos);
 const particles=new T.Points(geometry,new T.PointsMaterial({color:0x643918,size:.0052}));
 particles.position.x=axis;particles.frustumCulled=false;particles.layers.enable(2);stand.add(particles);
 const pin=new T.Mesh(new T.BoxGeometry(.172,.004,.005),new T.MeshBasicMaterial({color:0xffc756,toneMapped:false}));
 stand.add(pin);pin.position.set(axis-.008,0,.075);
 let last=-1;
 function update(ml,time,mark){
  pin.visible=mark!=null;
  if(pin.visible){pin.position.y=level(mark);pin.updateMatrix()}
  if(last===ml)return;last=ml;
  const f=ml/1000;
  dark.position.y=bottom+height*f/2;dark.scale.y=height*f;dark.updateMatrix();
  amber.visible=f<1;
  amber.position.y=bottom+height*(1+f)/2;amber.scale.y=Math.max(.0001,height*(1-f));amber.updateMatrix();
  specks.scale.y=f;specks.position.y=bottom+height*f/2;specks.updateMatrix();
  for(let j=0;j<count;j++){
   const r=.059*Math.sqrt((j*.81831)%1),theta=j*2.4+time*.036;
   const start=(j*.61803)%1,fall=time/30*(.29+((j*.273)%1));
   pos.setXYZ(j,r*Math.cos(theta),bottom+height*Math.max(.001,start-fall),r*Math.sin(theta))
  }
  pos.needsUpdate=true
 }
 return {stand,update}
}
