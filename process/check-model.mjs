import * as T from './three.module.min.js';
import {soft,palette,chassis,sheet,fit,barcode,ease} from './bench-kit.mjs?v=lab55';
import {items} from './check-state.mjs?v=lab55';
import {pick} from './words.mjs?v=lab101';

// Station 12. Four records on a raised bench, with a sloped note pad in front.
export const base=.598;
export const at={label:[-.397,.19],slip1:[-.258,.196],slip2:[-.112,.196],log:[.034,.196]};
export const size={label:[.118,.164],slip1:[.134,.18],slip2:[.134,.18],log:[.134,.18]};
// The note sits in front of Nadia, where she can reach it without crossing a record.
export const pad=[.226,.05,.03],restAt=[.375,.029,.005],handle=.088,slope=.52;
export function checkModel(desk,mats,finish,texture,panel,print){
 const root=new T.Group();root.name='Record checking bench';root.visible=false;desk.add(root);root.position.y=base;
 const b=finish(root,mats);
 soft(b,palette.trim,-.18,.01,0,.584,.02,.2,0,.005);soft(b,palette.case,-.18,.049,-.01,.564,.06,.17,0,.012);
 b.box(palette.mint,-.18,.024,.0765,.52,.0025,.002,2);
 for(let i=0;i<4;i++)b.box(palette.ink,-.18,.034+i*.009,.0752,.3,.0026,.001);
 soft(b,palette.trim,pad[0],pad[1]-.021,pad[2]-.006,.206,.022,.106,0,.006,slope);soft(b,palette.steel,pad[0],pad[1]-.0093,pad[2],.192,.004,.092,1,.0015,slope);
 for(const s of [-1,1])soft(b,palette.trim,pad[0]+s*.08,.016,pad[2]-.022,.03,.032,.05,0,.005);
 // A dish with an ink ring keeps the stamp off the trolley.
 b.cyl(palette.trim,restAt[0],.008,restAt[2],.1,.016);b.cyl(0x0a3a3c,restAt[0],.0165,restAt[2],.086,.003);b.cyl(palette.steel,restAt[0],.013,restAt[2],.104,.004,1);
 for(const k of items){
  const [x,y]=at[k],[w,h]=size[k];
  soft(b,palette.trim,x,.088,-.012,w*.8,.02,.05,0,.004);soft(b,palette.steel,x,.0995,.004,w*.86,.005,.012,1,.002);
  soft(b,k==='log'?0x7b4a26:0x1b444d,x,y,-.017,w+.018,h+.018,.008,0,.003);
  for(const s of [-1,1])b.cyl(palette.steel,x+s*(w/2+.002),y+h/2+.002,-.012,.007,.004,1,Math.PI/2)
 }
 const [lx,ly]=at.log;soft(b,palette.steel,lx,ly+.104,-.004,.062,.02,.012,1,.004);soft(b,palette.trim,lx,ly+.112,.002,.036,.012,.012,0,.004);
 // The bottle neck behind the label ties that card to a real container.
 b.cyl(0x673c21,at.label[0],.19,-.078,.088,.21);b.cyl(0x9ae7e9,at.label[0],.2,-.078,.096,.24,3);b.cyl(palette.steel,at.label[0],.322,-.078,.066,.012,1);b.cyl(palette.teal,at.label[0],.342,-.078,.078,.03);b.cyl(0x2c9c90,at.label[0],.3585,-.078,.066,.003);
 for(let i=0;i<20;i++){const a=i*Math.PI/10;b.box(0x0b4949,at.label[0]+.039*Math.sin(a),.342,-.078+.039*Math.cos(a),.003,.024,.003,0,0,a)}
 b.bake();
 const papers={},lamps={},frames={};
 for(const k of items){
  const [x,y]=at[k],[w,h]=size[k],s=sheet(texture,k==='label'?432:456,k==='label'?574:600);papers[k]=s;panel(root,x,y,-.0115,w,h,s.map,0);
  const lamp=new T.Mesh(new T.BoxGeometry(w*.62,.007,.004),new T.MeshBasicMaterial({color:0x3a5358,toneMapped:false}));lamp.position.set(x,.0875,.0145);root.add(lamp);lamps[k]=lamp;
  const frame=new T.Group();root.add(frame);frame.position.set(x,y,-.009);frame.visible=false;
  const m=new T.MeshBasicMaterial({color:0xffb84a,toneMapped:false});
  for(const [px,py,sx,sy] of [[0,h/2,w+.008,.0045],[0,-h/2,w+.008,.0045],[w/2,0,.0045,h],[-w/2,0,.0045,h]]){const e=new T.Mesh(new T.BoxGeometry(sx,sy,.004),m);e.position.set(px,py,0);frame.add(e)}
  frames[k]=frame
 }
 const beam=new T.Mesh(new T.BoxGeometry(1,.0045,.003),new T.MeshBasicMaterial({color:0xff5a2c,toneMapped:false})),glow=new T.Mesh(new T.PlaneGeometry(1,.04),new T.MeshBasicMaterial({color:0xff7a3c,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 beam.visible=glow.visible=false;glow.renderOrder=5;root.add(beam,glow);
 const note=sheet(texture,576,264),notePlane=panel(root,pad[0],pad[1]-.0068,pad[2]+.0005,.184,.0843,note.map,0);notePlane.rotation.x=slope-Math.PI/2;
 const stamp=new T.Group();root.add(stamp);const s=finish(stamp,mats);
 soft(s,palette.trim,0,.0125,0,.12,.013,.05,0,.004,slope);soft(s,palette.amber,0,.0215,0,.106,.006,.042,0,.002,slope);
 s.cyl(palette.steel,0,.045,0,.02,.05,1);s.cyl(palette.trim,0,.03,0,.034,.012);s.cyl(palette.teal,0,handle,0,.083,.034);s.cyl(0x2c9c90,0,handle+.0175,0,.072,.003);
 for(let i=0;i<26;i++){const a=i*Math.PI/13;s.box(0x0b4949,.0415*Math.sin(a),handle,.0415*Math.cos(a),.003,.028,.003,0,0,a)}
 s.bake();
 const titles={label:'BOTTLE LABEL|LABEL BOTOL',slip1:'REPORT SLIP|SLIP LAPORAN',slip2:'REPORT SLIP|SLIP LAPORAN',log:'TIME LOG|LOG MASA'};
 function line(c,label,value,y,w,big=54){fit(c,pick(label),26,y,30,w-52,'#3d6668',600);fit(c,value,26,y+big+4,big,w-52,'#0b252b',800,'monospace')}
 function drawCard(k,t){
  papers[k].paint((c,w,h)=>{
   c.fillStyle='#fffbed';c.fillRect(0,0,w,h);c.fillStyle={label:'#a9e9ee',slip1:'#d9f3b0',slip2:'#d9f3b0',log:'#ffd998'}[k];c.fillRect(0,0,w,84);
   fit(c,pick(titles[k])+(k==='slip1'?' 1':k==='slip2'?' 2':''),24,56,38,w-44,'#0f3a3e',800);const d=t[k];
   if(k==='label'){line(c,'Sample code|Kod sampel',d.code,140,w,84);line(c,'Taken at|Diambil pada',d.taken,300,w,64);barcode(c,d.code,28,h-150,w-60,96)}
   else if(k==='log'){line(c,'Sample code|Kod sampel',d.code,132,w,62);line(c,'Received|Diterima',d.received,254,w,62);line(c,'Tests ordered|Ujian diminta',d.tests,376,w,62);fit(c,pick('Practice record|Rekod latihan'),26,h-34,28,w-52,'#8a5a22',600)}
   else{
    line(c,'Sample code|Kod sampel',d.code,128,w,56);fit(c,'COD',26,238,32,120,'#3d6668',700);fit(c,d.value,26,330,96,w-52,'#0b252b',800,'monospace');fit(c,d.unit,26,382,44,w-52,'#0b252b',700);
    fit(c,pick('Report no.|No. laporan'),26,438,28,200,'#3d6668',600);fit(c,d.no,26,486,44,200,'#0b252b',800,'monospace');fit(c,pick('Printed|Dicetak'),250,438,28,190,'#3d6668',600);fit(c,d.time,250,486,44,190,'#0b252b',800,'monospace');barcode(c,d.no+d.value,28,h-84,w-60,48)
   }
  })
 }
 let task=null,ink='';
 function drawNote(){
  note.paint((c,w,h)=>{
   c.fillStyle='#fdf8e6';c.fillRect(0,0,w,h);c.strokeStyle='#8aa9a2';c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);
   fit(c,pick('CHECK NOTE|NOTA SEMAKAN')+'  '+(task?.id??''),32,64,42,w-60,'#2d5c5c',800,'monospace');
   if(ink){const ok=ink==='accept',col=ok?'#1f8a48':'#c2590c';c.save();c.translate(w/2,h*.62);c.rotate(-.035);c.strokeStyle=col;c.lineWidth=11;c.beginPath();c.roundRect(-250,-66,500,132,18);c.stroke();c.textAlign='center';fit(c,ok?pick('ACCEPTED|DITERIMA'):pick('CHECK AGAIN|SEMAK SEMULA'),0,30,84,460,col,900);c.restore()}
  })
 }
 const colours={off:0x3a5358,scan:0xff7a3c,done:0x7ceadf,bad:0xffb84a};
 const lamp=(k,state)=>lamps[k].material.color.setHex(colours[state]);
 function mark(k){for(const i of items)frames[i].visible=i===k}
 function reset(t){task=t;ink='';root.visible=true;items.forEach(k=>{drawCard(k,t);lamp(k,'off')});mark(null);drawNote();scan(null);move({carry:0,lift:0})}
 function repaint(){if(task){items.forEach(k=>drawCard(k,task));drawNote()}}
 function scan(k,f=0){
  const on=k!=null&&f<1;beam.visible=glow.visible=on;if(!on)return;
  const [x,y]=at[k],[w,h]=size[k],p=y+h/2-h*ease(f);beam.position.set(x,p,-.006);beam.scale.x=w;beam.updateMatrix();glow.position.set(x,p,-.008);glow.scale.x=w;glow.updateMatrix()
 }
 function move({carry,lift}){
  stamp.position.set(restAt[0]+(pad[0]-restAt[0])*carry,restAt[1]-.009+(pad[1]-.0088-restAt[1]+.009)*carry+.062*lift,restAt[2]+(pad[2]-restAt[2])*carry);return stamp.position
 }
 return {root,reset,repaint,scan,lamp,mark,move,press(kind){ink=kind;drawNote()}}
}
