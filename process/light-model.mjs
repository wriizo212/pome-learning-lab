import * as T from './three.module.min.js';

// The x coordinate is the centre of the lamp in the trolley's frame.
export const lampX=-.115, baseY=.611, pitch=.113, leverX=.207;
export const carriage=slot=>lampX+pitch*(1-slot);
const colours={trim:0x142e37,steel:0x859da7,case:0xe7ede9,accent:0x087b74,light:0x7ceadf};
export function housing(parts,add,x,y,z,angle){
 for(const [k,geo] of parts)add(geo,colours[k],x,y,z,2,2,2,k==='steel'?1:k==='light'?2:0,0,angle)
}

export function opticalMeter(desk,mats,finish,texture,panel,print,parts){
 const root=new T.Group(),rail=new T.Group();root.name='Light transmission bench';
 root.visible=false;desk.add(root);root.position.set(lampX,baseY,0);root.add(rail);
 const body=finish(root,mats);housing(parts,body.add,0,0,0,0);body.bake();
 const shoe=finish(rail,mats);
 shoe.box(0x132730,0,.151,.002,.36,.017,.11);
 shoe.box(0x23998e,0,.16,.002,.358,.005,.11);
 shoe.box(0xb8ccce,.193,.153,0,.069,.017,.034,1);
 shoe.cyl(0x526067,leverX,.186,0,.018,.061,1);
 shoe.cyl(0x134747,leverX,.217,0,.043,.045);
 shoe.cyl(0xf9b555,leverX,.238,0,.042,.009);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  shoe.box(0x233b42,leverX+.021*Math.cos(a),.214,.021*Math.sin(a),.003,.029,.003)
 }
 const fluids=[],tags=[];
 const vial=new T.BoxGeometry(.054,.068,.054);
 for(let i=0;i<3;i++){
  const x=(i-1)*pitch;
  shoe.box(0xc2e1de,x,.203,0,.064,.084,.064,3);
  shoe.box(0xb3dad8,x,.165,0,.069,.006,.069);
  for(const s of [-1,1]){
   shoe.box(0xeafaf7,x+s*.028,.207,.032,.002,.079,.002,2);
   shoe.box(0xcceceb,x,.245,.031*s,.066,.003,.003);
   shoe.box(0xbddddc,x+s*.031,.245,0,.003,.003,.066)
  }
  const sample=new T.Mesh(vial,new T.MeshStandardMaterial({roughness:.24,transparent:true,opacity:.72,depthWrite:false}));
  sample.position.set(x,.201,0);sample.renderOrder=2;rail.add(sample);fluids.push(sample);
  const label=texture(144,72,()=>{});tags.push(label);
  panel(rail,x,.174,.039,.072,.036,label,0)
 }
 shoe.bake();
 const beam=new T.Mesh(new T.CylinderGeometry(.012,.019,.118,24),
  new T.MeshBasicMaterial({color:0x73ffe3,transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 beam.position.set(0,.204,0);beam.renderOrder=5;beam.visible=false;root.add(beam);
 const display=texture(576,120,()=>{});display.generateMipmaps=false;display.minFilter=T.LinearFilter;
 panel(root,0,.073,.149,.32,.067,display,0);
 function show(name,signal){
  const c=display.image.getContext('2d',{willReadFrequently:true});
  c.fillStyle='#031e25';c.fillRect(0,0,576,120);
  print(c,name,20,53,34,'#8cd9c8',700,'monospace');
  print(c,signal==null?'— —':String(signal),380,80,79,'#ebffa3',700,'monospace');
  for(let i=0;i<20;i++){
   c.fillStyle=i<(signal??0)/4?'#77e8c8':'#25474c';c.fillRect(20+i*16,76,12,19)
  }
  display.needsUpdate=true
 }
 function reset(task){
  const tint={REF:0xc1f4fb,A:0x994822,B:0xedc880,C:0xc2833a,D:0x713b29};
  ['REF',...task.samples.map(s=>s.name)].forEach((label,i)=>{
   fluids[i].material.color.setHex(tint[label]);
   const c=tags[i].image.getContext('2d',{willReadFrequently:true});
   c.fillStyle=i===0?'#c8f6ea':i===1?'#aee7f1':'#ffdc9e';c.fillRect(0,0,144,72);
   c.textAlign='center';print(c,label,72,55,52,'#0c3137',800,'monospace');tags[i].needsUpdate=true
  });
  rail.position.x=0;beam.visible=false;show('READY',null)
 }
 function set(x,power,signal){
  rail.position.x=x-lampX;beam.visible=power>0;
  if(beam.visible)beam.material.opacity=power*(.22+.65*signal/80)
 }
 return {root,reset,set,show}
}
