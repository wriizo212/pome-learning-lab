import * as T from './three.module.min.js';
import {housing} from './light-model.mjs?v=lab60';
import {repaint} from './board.mjs?v=lab60';

export const keyX=[.103,.184],paperX=[-.242,-.05],base=.598,keyTop=.157;
const accent=['#96e5ed','#ffd390'];
export function reportPrinter(desk,mats,finish,texture,panel,print,parts){
 const root=new T.Group();root.name='Independent reports';root.visible=false;desk.add(root);root.position.y=base;
 const body=finish(root,mats);housing(parts,body.add,0,0,0,0);body.bake();
 const channels=[];
 const display=texture(768,112,()=>{});display.generateMipmaps=false;display.minFilter=T.LinearFilter;
 panel(root,-.146,.078,.149,.37,.054,display,0);
 const brand=texture(326,100,c=>{
  c.fillStyle='#10232d';c.fillRect(0,0,326,100);
  print(c,'LAB  /  10',22,51,44,'#d9f1eb',800,'monospace');
  print(c,'TWIN   •   QC  02',24,83,24,'#9ee9c5',700,'monospace')
 });
 panel(root,.144,.076,.146,.137,.042,brand,0);
 let shown=['',''];
 function show(label,value){
  shown=[label,value];
  const c=display.image.getContext('2d',{willReadFrequently:true});
  c.fillStyle='#061e25';c.fillRect(0,0,768,112);
  print(c,label,16,71,48,'#90ecdb',700,'monospace');
  c.textAlign='right';print(c,value,748,73,55,'#e1ffa8',700,'monospace');c.textAlign='left';display.needsUpdate=true
 }
 repaint(display,()=>show(...shown)); // the display follows a change of language too
 const length=.204,radius=.012;
 for(let i=0;i<2;i++){
  const key=new T.Group(),roll=new T.Group();root.add(key,roll);
  key.position.set(keyX[i],keyTop,-.007);roll.position.set(paperX[i],.135,.024);
  const cap=finish(key,mats),drum=finish(roll,mats);
  cap.box(i?0xe29339:0x20a1a2,0,-.019,0,.061,.038,.071);
  cap.box(i?0xffd390:0x96e5ed,0,-.003,0,.063,.006,.073);
  for(let j=-2;j<=2;j++)cap.box(0x183843,j*.009,-.012,.036,.003,.009,.002);
  cap.bake();
  drum.cyl(0x263238,0,0,0,radius*2,.17,0,0,Math.PI/2);
  for(let j=-4;j<=4;j++)drum.cyl(0x738786,j*.018,0,0,radius*2+.001,.003,0,0,Math.PI/2);
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3;
   drum.box(0x43565b,0,radius*Math.sin(a),radius*Math.cos(a),.163,.0015,.0015)
  }
  drum.bake();
  const paper=texture(384,464,()=>{}),sheet=panel(root,paperX[i],.128,0,.17,length,paper,0);
  const geo=new T.PlaneGeometry(.17,length,1,16);
  sheet.geometry.dispose();sheet.geometry=geo;sheet.frustumCulled=false;
  const {position,uv}=geo.attributes;
  position.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage);
  let last=-1;
  function feed(f){
   if(last===f)return;last=f;
   sheet.visible=f>0;roll.rotation.x=-length*f/radius;
   if(f===0)return;
   // Reveal the leading edge first. Extend the strip in arc length around
   // a shallow bend without stretching the type or uploading a new texture.
   for(let j=0;j<position.count;j++){
    const u=1-(j>>1)/16,s=length*f*u,a=s/.65;
    position.setXYZ(j,position.getX(j),.65*Math.sin(a),.007-.65*(1-Math.cos(a)));
    uv.setY(j,1-f*(1-u))
   }
   position.needsUpdate=uv.needsUpdate=true
  }
  channels.push({feed,paper,key})
 }
 function reset(task){
  root.visible=true;show('COD ARCHIVE','READY');
  task.rows.forEach((r,i)=>{
   const {feed,paper,key}=channels[i];feed(0);key.position.y=keyTop;
   const c=paper.image.getContext('2d',{willReadFrequently:true});
   c.fillStyle='#fffbed';c.fillRect(0,0,384,464);
   c.fillStyle=accent[i];c.fillRect(0,0,384,92);
   print(c,'SAMPLE '+r.name,22,67,57,'#102e36',800,'monospace');
   print(c,'COD',23,151,47,'#23615e',700,'monospace');
   print(c,String(r.cod),18,266,126,'#0c2933',800,'monospace');
   print(c,'mg O₂/L',24,320,43,'#193b44');
   c.fillStyle='#10323c';
   for(let j=0;j<48;j++)c.fillRect(24+7*j,340,1+((r.cod+7*j)%11)%5,29);
   print(c,'SIMULATED',24,401,31,'#475e61',700,'monospace');paper.needsUpdate=true
  })
 }
 function move(i,pose){
  const channel=channels[i];channel.key.position.y=keyTop-.018*pose.drop;
  channel.feed(pose.feed)
 }
 return {root,reset,show,move}
}
