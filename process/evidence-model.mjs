import * as T from './three.module.min.js';
import {soft,palette,sheet,fit,ease} from './bench-kit.mjs?v=lab55';
import {pick} from './words.mjs?v=lab101';
import {steps,units} from './evidence.mjs?v=lab55';

// The evidence book stands open on a small lectern. x is the spine.
export const spine=-.135,page={w:.222,h:.3},rows=[.093,.018,-.057],flipTime=.85;
const lean=-.3,lift=.198;
export const rowPoint=i=>{const y=rows[i];return [spine+page.w*.99,lift+y*Math.cos(lean),y*Math.sin(lean)+.012]};
const bend=(u,f)=>.026*Math.sin(Math.PI*Math.min(1,u*1.25))*(1-f)+.004;
export function evidenceModel(desk,mats,finish,texture,panel,print){
 const root=new T.Group();root.name='Evidence book';root.visible=false;desk.add(root);root.position.y=.598;
 const base=finish(root,mats);
 soft(base,palette.trim,spine,.012,.02,.42,.024,.2);soft(base,palette.steel,spine,.0265,.02,.4,.005,.18,1,.002);
 soft(base,palette.teal,spine,.034,.05,.47,.014,.03,0,.004);
 for(const s of [-1,1])soft(base,palette.trim,spine+s*.12,.1,-.055,.02,.18,.016,0,.004,-.42);
 base.bake();
 const book=new T.Group();root.add(book);book.position.set(spine,lift,0);book.rotation.x=lean;
 const cover=finish(book,mats);
 for(const s of [-1,1]){
  soft(cover,0x0d5b57,s*(page.w/2+.004),0,-.012,page.w+.014,page.h+.022,.008,0,.003);
  soft(cover,0xf3eedb,s*(page.w/2+.001),0,-.005,page.w-.002,page.h-.004,.009,0,.002);
  for(let i=0;i<4;i++)cover.box(0xd8d0b6,s*(page.w+.0005),0,-.0085+i*.0022,.001,page.h-.008,.0009)
 }
 for(let i=-3;i<=3;i++)cover.cyl(palette.steel,0,i*.041,.002,.017,.005,1,0,0);
 cover.box(0x0a4340,0,0,-.013,.02,page.h+.022,.01);
 cover.box(palette.amber,.045,-page.h/2-.014,.004,.012,.05,.0016);cover.bake();
 // Each page is a gently bowed strip. A turning leaf reuses the same geometry.
 function leaf(side){
  const g=new T.PlaneGeometry(page.w,page.h,14,1);
  return {g,set(turn=0){
   const {position}=g.attributes;
   for(let i=0;i<position.count;i++){
    const k=i%15,u=side>0?k/14:1-k/14,a=Math.PI*turn,curl=.55*Math.sin(Math.PI*turn)*u*u,r=u*page.w;
    const z=bend(u,Math.sin(Math.PI*turn));
    position.setX(i,side*(r*Math.cos(a-curl)));
    position.setZ(i,r*Math.sin(a-curl)+z)
   }
   position.needsUpdate=true;g.computeVertexNormals()
  }}
 }
 const W=666,H=900,left=sheet(texture,W,H),right=sheet(texture,W,H),spareL=sheet(texture,W,H),spareR=sheet(texture,W,H);
 const place=(shape,map,side)=>{const m=new T.Mesh(shape.g,new T.MeshBasicMaterial({map,color:0xf1ede2,side,toneMapped:false}));m.frustumCulled=false;book.add(m);return m};
 const l=leaf(-1),r=leaf(1),over=leaf(1),under=leaf(1);l.set();r.set();over.set();under.set();
 const leftPage=place(l,left.map,T.FrontSide),rightPage=place(r,right.map,T.FrontSide),front=place(over,spareR.map,T.FrontSide),back=place(under,spareL.map,T.BackSide);
 back.material.map.wrapS=T.RepeatWrapping;back.material.map.repeat.x=-1;back.material.map.offset.x=1;
 front.visible=back.visible=false;
 const paper=(c,w,h,flip)=>{
  const g=c.createLinearGradient(flip?w:0,0,flip?0:w,0);g.addColorStop(0,'#d9d2ba');g.addColorStop(.09,'#f7f2e1');g.addColorStop(1,'#fdfaef');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#8fb8ae33';for(let y=150;y<h-40;y+=30)c.fillRect(34,y,w-68,1.5)
 };
 const names={settle:['08','Settled volume|Isi padu enapan'],light:['09','Light through|Cahaya tembus'],cod:['10','COD report|Laporan COD']};
 function drawLeft(c,w,h,v){
  paper(c,w,h,true);c.fillStyle='#0d5b57';c.fillRect(0,0,w,104);
  fit(c,v?v.id??pick('EXAMPLE|CONTOH'):pick('EVIDENCE|BUKTI'),34,70,54,w-80,'#e5ffb5',800,'monospace');
  if(!v){fit(c,pick('No pair yet|Belum ada pasangan'),40,260,44,w-80,'#12343a');fit(c,pick('Start at station 08|Mula di stesen 08'),40,322,36,w-80,'#3c6660',500);return}
  v.names.forEach((n,i)=>{
   const x=40+i*304;c.fillStyle=i?'#ffd998':'#a9e9ee';c.beginPath();c.roundRect(x,146,282,214,18);c.fill();
   fit(c,pick('SAMPLE|SAMPEL'),x+20,190,28,240,'#28545a',700,'monospace');fit(c,n,x+82,332,158,160,'#0d3138',800,'monospace')
  });
  fit(c,pick('My prediction|Ramalan saya'),40,430,36,w-80,'#0d5b57',800);
  [['settle','08'],['cod','10']].forEach(([s,no],i)=>{
   const p=v.items?.[s]?.prediction,y=486+i*56,t=p==null?'—':p==='none'?pick('needs the report|perlu laporan'):pick(`${p} is lower|${p} lebih rendah`);
   fit(c,no+'   '+t,40,y,38,w-80,'#1c3b40',600)
  });
  fit(c,pick('Wrong tries|Cubaan salah'),40,648,36,w-80,'#0d5b57',800);
  steps.forEach((s,i)=>fit(c,names[s][0]+': '+(v.items?.[s]?v.items[s].tries:'—'),40+i*200,704,40,180,'#1c3b40',600,'monospace'));
  fit(c,v.real===false?pick('EXAMPLE, NOT YOUR RESULT|CONTOH, BUKAN HASIL ANDA'):pick('PRACTICE DATA|DATA LATIHAN'),40,h-54,32,w-80,'#a5521d',800,'monospace')
 }
 function drawRight(c,w,h,v,mark){
  paper(c,w,h,false);fit(c,pick('Readings|Bacaan'),64,72,52,w-100,'#0d5b57',800);
  steps.forEach((s,i)=>{
   const y=h/2-rows[i]/page.h*h-82,it=v?.items?.[s],done=it?.done;
   c.fillStyle=mark===s?'#e9ffb9':done?'#ffffffcc':'#e7e2d0';c.beginPath();c.roundRect(28,y,w-56,196,16);c.fill();
   c.lineWidth=mark===s?8:3;c.strokeStyle=mark===s?'#6cae1f':done?'#5fae9f':'#b9b29a';c.stroke();
   fit(c,names[s][0],64,y+50,40,70,'#a5521d',800,'monospace');fit(c,pick(names[s][1]),126,y+50,38,w-240,'#12343a',700);
   if(done){
    v.names.forEach((n,k)=>{fit(c,n,64+k*280,y+134,46,50,k?'#a06a12':'#0c7c84',800,'monospace');fit(c,it.values[k],116+k*280,y+138,68,170,'#0b252b',800,'monospace')});
    fit(c,units[s],64,y+182,31,280,'#2f504e',700);
    c.strokeStyle='#2f9e5b';c.lineWidth=11;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(w-96,y+38);c.lineTo(w-80,y+54);c.lineTo(w-52,y+22);c.stroke()
   }else fit(c,pick('not done yet|belum dibuat'),64,y+128,38,w-150,'#6a654f',600)
  })
 }
 let view=null,mark='',turning=0,dir=1;
 const repaint=()=>{left.paint((c,w,h)=>drawLeft(c,w,h,view));right.paint((c,w,h)=>drawRight(c,w,h,view,mark))};
 function show(next,{highlight='',flip=false}={}){
  if(turning){turning=0;front.visible=back.visible=false}
  if(flip){
   const forward=flip>0;dir=forward?1:-1;
   // Forwards: the old right page turns over and brings the new left page.
   if(forward){spareR.paint((c,w,h)=>drawRight(c,w,h,view,mark));spareL.paint((c,w,h)=>drawLeft(c,w,h,next));view=next;mark=highlight;right.paint((c,w,h)=>drawRight(c,w,h,view,mark))}
   else{spareL.paint((c,w,h)=>drawLeft(c,w,h,view));spareR.paint((c,w,h)=>drawRight(c,w,h,next,highlight));view=next;mark=highlight;left.paint((c,w,h)=>drawLeft(c,w,h,view))}
   turning=1e-4;front.visible=back.visible=true;step(0);return
  }
  view=next;mark=highlight;repaint()
 }
 function step(dt,instant){
  if(!turning)return;turning+=dt/flipTime;
  if(instant||turning>=1){turning=0;front.visible=back.visible=false;repaint();return}
  const t=ease(turning),a=dir>0?t:1-t;over.set(a);under.set(a)
 }
 return {root,show,step,repaint,get turning(){return turning>0},stop(){step(0,true)}}
}
