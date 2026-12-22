import * as T from './three.module.min.js';
// Shared parts for stations 11 to 14. Rounded edges catch the lab lights without
// a separate mesh file, and every static part still joins one batch per finish.
const cache=new Map();
export function softBox(w,h,d,r=.006){
 const key=[w,h,d,r].join();if(cache.has(key))return cache.get(key);
 const n=5,g=new T.BoxGeometry(1,1,1,n,n,n),{position,normal}=g.attributes,p=new T.Vector3(),half=.5/n;
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i);const s=[Math.sign(p.x),Math.sign(p.y),Math.sign(p.z)];
  p.x-=s[0]*half;p.y-=s[1]*half;p.z-=s[2]*half;p.normalize();normal.setXYZ(i,p.x,p.y,p.z);
  position.setXYZ(i,(w/2-r)*s[0]+p.x*r,(h/2-r)*s[1]+p.y*r,(d/2-r)*s[2]+p.z*r)
 }
 cache.set(key,g);return g
}
export const soft=(kit,colour,x,y,z,w,h,d,m=0,r=.006,rx=0,ry=0,rz=0)=>kit.add(softBox(w,h,d,r),colour,x,y,z,1,1,1,m,rx,ry,rz);
export const palette={case:0xe7ede9,trim:0x142e37,ink:0x0c2027,steel:0x93a9b0,teal:0x0b7f77,mint:0x7ceadf,lime:0xc9f27e,amber:0xffb84a,red:0xff7a5c};
// Slotted feet and a lit seam so each instrument sits on the trolley.
export function chassis(kit,x,w,h,d){
 soft(kit,palette.trim,x,.011,0,w+.014,.022,d+.014,0,.005);
 soft(kit,palette.case,x,.02+h/2,0,w,h,d,0,.012);
 kit.box(palette.mint,x,.0235,d/2+.0035,w*.94,.0025,.002,2);
 for(const s of [-1,1]){
  kit.cyl(palette.steel,x+s*(w/2-.02),.02+h*.5,d/2-.001,.011,.004,1,Math.PI/2);
  kit.box(palette.ink,x+s*(w/2-.02),.02+h*.5,d/2+.0014,.007,.0014,.001);
  for(let i=0;i<5;i++)kit.box(palette.ink,x+s*(w/2+.0005),.02+h*.32+i*.009,0,.0016,.0032,d*.5)
 }
}
// A canvas that can be repainted in either language.
export function sheet(texture,w,h){
 const map=texture(w,h,()=>{}),image=document.createElement('canvas');image.width=w;image.height=h;
 // Paint in ordinary memory. A GPU canvas builds its own pipelines on first use and
 // then has to be copied across to WebGL, which held a frame for 40 ms or more.
 const c=image.getContext('2d',{willReadFrequently:true});map.image=image;
 map.anisotropy=8;
 return {map,paint(draw){c.save();c.textAlign='left';c.textBaseline='alphabetic';draw(c,w,h);c.restore();map.needsUpdate=true}}
}
// Shrink the type rather than letting a long word leave the paper.
export function fit(c,text,x,y,size,width,colour,weight=700,font='Arial'){
 text=String(text);c.fillStyle=colour;c.font=`${weight} ${size}px ${font}`;const w=c.measureText(text).width;
 if(w>width)c.font=`${weight} ${Math.floor(size*width/w)}px ${font}`;
 c.fillText(text,x,y)
}
export const barcode=(c,seed,x,y,w,h,colour='#10323c')=>{c.fillStyle=colour;for(let j=0,at=0;at<w;j++){const b=1+(seed.charCodeAt(j%seed.length)*7+j*13)%5;c.fillRect(x+at,y,b,h);at+=b+2+(j*5+seed.length)%4}};
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
